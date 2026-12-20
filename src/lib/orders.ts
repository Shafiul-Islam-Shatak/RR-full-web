import { randomBytes } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { DELIVERY_AREAS, PAYMENT_METHODS, RESTOCK_STATUSES, type OrderStatus } from "./constants";
import { normalizeBdPhone } from "./format";
import { checkCoupon, deliveryCharge } from "./pricing";
import { toPlain } from "./db";
import { variantLabel } from "./variants";
import type { CouponDTO, SettingsDTO } from "./types";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { Order, type OrderDoc } from "@/models/Order";

export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name").max(80),
    phone: z.string().trim().transform((v, ctx) => {
      const p = normalizeBdPhone(v);
      if (!p) {
        ctx.addIssue({ code: "custom", message: "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)" });
        return z.NEVER;
      }
      return p;
    }),
    email: z.union([z.literal(""), z.email("Enter a valid email")]).optional(),
    address: z.string().trim().min(8, "Please enter your full address (house, road, area, district)").max(300),
    area: z.enum(DELIVERY_AREAS),
    note: z.string().trim().max(300).optional(),
    paymentMethod: z.enum(PAYMENT_METHODS),
    trxId: z.string().trim().max(40).optional(),
    senderNumber: z.string().trim().max(20).optional(),
    couponCode: z.string().trim().max(30).optional(),
    items: z
      .array(z.object({ productId: z.string(), variantId: z.string().optional(), qty: z.number().int().min(1).max(20) }))
      .min(1, "Your cart is empty")
      .max(30),
    website: z.string().max(0).optional(), // honeypot: bots fill this, humans never see it
  })
  .superRefine((v, ctx) => {
    // bKash/Nagad: the sender number OR the TrxID is enough for the admin to find the payment.
    // Whichever is filled in must still look right.
    if (v.paymentMethod !== "cod") {
      const trx = v.trxId?.trim() ?? "";
      const sender = v.senderNumber?.trim() ?? "";
      if (!trx && !sender)
        ctx.addIssue({ code: "custom", path: ["senderNumber"], message: "Enter the number you sent money from, or the Transaction ID" });
      if (trx && trx.length < 6)
        ctx.addIssue({ code: "custom", path: ["trxId"], message: "This Transaction ID looks too short. Check your payment SMS" });
      if (sender && !normalizeBdPhone(sender))
        ctx.addIssue({ code: "custom", path: ["senderNumber"], message: "Enter a valid number, e.g. 01XXXXXXXXX" });
    }
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export class OrderError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function newOrderNo() {
  const d = new Date(Date.now() + 6 * 3600_000); // Asia/Dhaka date
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, "");
  const rand = randomBytes(3).toString("hex").toUpperCase().slice(0, 4);
  return `RR${ymd}${rand}`;
}

/**
 * Creates an order. Prices always come from the database (never from the browser).
 * Stock is reserved atomically per item and rolled back if anything fails.
 */
export async function placeOrder(input: CheckoutInput, settings: SettingsDTO) {
  const method = input.paymentMethod;
  if (
    (method === "cod" && !settings.codEnabled) ||
    (method === "bkash" && (!settings.bkashEnabled || !settings.bkashNumber)) ||
    (method === "nagad" && (!settings.nagadEnabled || !settings.nagadNumber))
  ) {
    throw new OrderError("This payment method is not available right now.");
  }

  // Merge duplicate lines (same product + same variant)
  const lines = new Map<string, { productId: string; variantId?: string; qty: number }>();
  for (const it of input.items) {
    if (!isValidObjectId(it.productId) || (it.variantId && !isValidObjectId(it.variantId))) {
      throw new OrderError("Your cart has an invalid item. Please refresh the page.");
    }
    const key = `${it.productId}:${it.variantId ?? ""}`;
    const prev = lines.get(key);
    lines.set(key, { productId: it.productId, variantId: it.variantId, qty: Math.min(20, (prev?.qty ?? 0) + it.qty) });
  }

  const productIds = [...new Set([...lines.values()].map((l) => l.productId))];
  const products = await Product.find({ _id: { $in: productIds }, active: true }).lean();
  if (products.length !== productIds.length) {
    throw new OrderError("Some items in your cart are no longer available. Please review your cart.", 409);
  }
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const items = [...lines.values()].map((line) => {
    const p = byId.get(line.productId)!;
    const base = { product: p._id, name: p.name, slug: p.slug, size: p.size ?? undefined, qty: line.qty };
    if (!p.variants?.length) {
      if (line.variantId) throw new OrderError(`"${p.name}" has changed. Please remove it from your cart and add it again.`, 409);
      return { ...base, variantId: undefined, variant: undefined, image: p.images?.[0], price: p.price };
    }
    const v = p.variants.find((x) => String(x._id) === line.variantId);
    if (!v) {
      throw new OrderError(
        line.variantId
          ? `The option you chose for "${p.name}" is no longer available. Please choose again.`
          : `Please choose ${p.options.map((o) => o.name.toLowerCase()).join(" and ")} for "${p.name}".`,
        409
      );
    }
    return { ...base, variantId: v._id, variant: variantLabel(v.options), image: v.image || p.images?.[0], price: v.price };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);

  let discount = 0;
  let couponId: unknown = null;
  let couponCode: string | undefined;
  if (input.couponCode) {
    const coupon = await Coupon.findOne({ code: input.couponCode.toUpperCase() }).lean();
    const check = checkCoupon(coupon ? toPlain<CouponDTO>(coupon) : null, subtotal);
    if (!check.ok) throw new OrderError(check.error);
    discount = check.discount;
    couponId = coupon!._id;
    couponCode = coupon!.code;
  }

  const delivery = deliveryCharge(settings, input.area, subtotal);
  const total = Math.max(0, subtotal - discount + delivery);

  // Reserve stock (per variant when the item has one; the product total is kept in step)
  const reserved: typeof items = [];
  const rollback = async () => {
    await Promise.all(reserved.map((r) => moveStock(r, r.qty)));
  };
  for (const item of items) {
    const res = await Product.updateOne(
      item.variantId
        ? { _id: item.product, active: true, variants: { $elemMatch: { _id: item.variantId, stock: { $gte: item.qty } } } }
        : { _id: item.product, active: true, stock: { $gte: item.qty } },
      item.variantId
        ? { $inc: { "variants.$.stock": -item.qty, stock: -item.qty, sold: item.qty } }
        : { $inc: { stock: -item.qty, sold: item.qty } }
    );
    if (res.modifiedCount !== 1) {
      await rollback();
      const what = item.variant ? `${item.name} (${item.variant})` : item.name;
      throw new OrderError(`Sorry, "${what}" doesn't have enough stock. Please reduce the quantity.`, 409);
    }
    reserved.push(item);
  }

  let couponUsed = false;
  try {
    if (couponId) {
      const res = await Coupon.updateOne(
        { _id: couponId, $or: [{ usageLimit: 0 }, { $expr: { $lt: ["$used", "$usageLimit"] } }] },
        { $inc: { used: 1 } }
      );
      if (res.modifiedCount !== 1) throw new OrderError("This coupon has reached its usage limit.");
      couponUsed = true;
    }

    for (let attempt = 0; ; attempt++) {
      try {
        const order = await Order.create({
          orderNo: newOrderNo(),
          customer: {
            name: input.name,
            phone: input.phone,
            email: input.email || undefined,
            address: input.address,
            area: input.area,
            note: input.note || undefined,
          },
          items,
          subtotal,
          deliveryCharge: delivery,
          discount,
          couponCode,
          total,
          payment: {
            method,
            status: method === "cod" ? "unpaid" : "verifying",
            trxId: method === "cod" ? undefined : input.trxId?.trim().toUpperCase() || undefined,
            senderNumber: method === "cod" ? undefined : normalizeBdPhone(input.senderNumber ?? "") ?? undefined,
          },
          status: "pending",
          history: [{ status: "pending", note: "Order placed", at: new Date() }],
        });
        return { orderNo: order.orderNo, phone: input.phone, total };
      } catch (err) {
        // Retry on the (very unlikely) duplicate order number
        if ((err as { code?: number }).code === 11000 && attempt < 3) continue;
        throw err;
      }
    }
  } catch (err) {
    await rollback();
    if (couponUsed) await Coupon.updateOne({ _id: couponId }, { $inc: { used: -1 } });
    throw err;
  }
}

type StockLine = { product: unknown; variantId?: unknown; qty: number };

/** Adds `delta` to stock (and removes it from "sold"), on the variant too when the line has one. */
async function moveStock(line: StockLine, delta: number) {
  if (line.variantId) {
    const res = await Product.updateOne(
      { _id: line.product, "variants._id": line.variantId },
      { $inc: { "variants.$.stock": delta, stock: delta, sold: -delta } }
    );
    if (res.matchedCount === 1) return;
    // The variant was deleted since the order; adjust the product total only.
  }
  await Product.updateOne({ _id: line.product }, { $inc: { stock: delta, sold: -delta } });
}

/** Moves stock back/out when an order enters or leaves a cancelled/returned state. */
export async function applyStatusStockChange(order: Pick<OrderDoc, "items" | "stockRestored">, next: OrderStatus) {
  const shouldBeRestored = RESTOCK_STATUSES.includes(next);
  if (shouldBeRestored === order.stockRestored) return order.stockRestored;
  const sign = shouldBeRestored ? 1 : -1;
  await Promise.all(order.items.map((i) => moveStock(i, sign * i.qty)));
  return shouldBeRestored;
}
