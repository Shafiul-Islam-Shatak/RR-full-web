// Admin-only reads. Every function checks the admin session first.
import { isValidObjectId } from "mongoose";
import { requireAdmin } from "./auth";
import { dbConnect, toPlain } from "./db";
import { escapeRegex } from "./data";
import { ORDER_STATUSES, type OrderStatus } from "./constants";
import type { CategoryDTO, CouponDTO, OrderDTO, ProductDTO } from "./types";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Coupon } from "@/models/Coupon";

async function ready() {
  await requireAdmin();
  await dbConnect();
}

const DHAKA_OFFSET = 6 * 3600_000;
function startOfDhakaDay(daysAgo = 0) {
  const now = new Date(Date.now() + DHAKA_OFFSET);
  now.setUTCHours(0, 0, 0, 0);
  return new Date(now.getTime() - DHAKA_OFFSET - daysAgo * 86400_000);
}

export async function getDashboard() {
  await ready();
  const today = startOfDhakaDay(0);
  const since14 = startOfDhakaDay(13);
  const since30 = startOfDhakaDay(29);
  const notCancelled = { status: { $nin: ["cancelled", "returned"] } };

  const [statusCounts, todayAgg, monthAgg, daily, recent, lowStock, verifying] = await Promise.all([
    Order.aggregate<{ _id: OrderStatus; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate<{ count: number; sales: number }>([
      { $match: { createdAt: { $gte: today }, ...notCancelled } },
      { $group: { _id: null, count: { $sum: 1 }, sales: { $sum: "$total" } } },
    ]),
    Order.aggregate<{ count: number; sales: number }>([
      { $match: { createdAt: { $gte: since30 }, ...notCancelled } },
      { $group: { _id: null, count: { $sum: 1 }, sales: { $sum: "$total" } } },
    ]),
    Order.aggregate<{ _id: string; count: number; sales: number }>([
      { $match: { createdAt: { $gte: since14 }, ...notCancelled } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Dhaka" } },
          count: { $sum: 1 },
          sales: { $sum: "$total" },
        },
      },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(8).lean(),
    Product.find({ active: true, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(8).select("name slug stock").lean(),
    Order.countDocuments({ "payment.status": "verifying" }),
  ]);

  const counts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const c of statusCounts) counts[c._id] = c.count;

  const days: { date: string; count: number; sales: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(startOfDhakaDay(i).getTime() + DHAKA_OFFSET).toISOString().slice(0, 10);
    const hit = daily.find((x) => x._id === d);
    days.push({ date: d, count: hit?.count ?? 0, sales: hit?.sales ?? 0 });
  }

  return {
    counts,
    today: { count: todayAgg[0]?.count ?? 0, sales: todayAgg[0]?.sales ?? 0 },
    month: { count: monthAgg[0]?.count ?? 0, sales: monthAgg[0]?.sales ?? 0 },
    days,
    recent: toPlain<OrderDTO[]>(recent),
    lowStock: toPlain<{ _id: string; name: string; slug: string; stock: number }[]>(lowStock),
    verifying,
  };
}

export async function listOrders(opts: { status?: string; q?: string; page?: number }) {
  await ready();
  const filter: Record<string, unknown> = {};
  if (opts.status && (ORDER_STATUSES as readonly string[]).includes(opts.status)) filter.status = opts.status;
  if (opts.status === "verifying") filter["payment.status"] = "verifying";
  if (opts.q?.trim()) {
    const rx = new RegExp(escapeRegex(opts.q.trim()), "i");
    filter.$or = [{ orderNo: rx }, { "customer.phone": rx }, { "customer.name": rx }];
  }
  const limit = 25;
  const page = Math.max(1, opts.page ?? 1);
  const [docs, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  return { items: toPlain<OrderDTO[]>(docs), total, page, pages: Math.ceil(total / limit) };
}

export async function getOrderAdmin(id: string) {
  await ready();
  if (!isValidObjectId(id)) return null;
  const doc = await Order.findById(id).lean();
  if (!doc) return null;
  const order = toPlain<OrderDTO>(doc);
  const previousOrders = await Order.countDocuments({ "customer.phone": order.customer.phone, _id: { $ne: doc._id } });
  return { order, previousOrders };
}

export async function listProductsAdmin(opts: { q?: string; page?: number }) {
  await ready();
  const filter: Record<string, unknown> = {};
  if (opts.q?.trim()) {
    const rx = new RegExp(escapeRegex(opts.q.trim()), "i");
    filter.$or = [{ name: rx }, { brand: rx }, { sku: rx }, { "variants.sku": rx }];
  }
  const limit = 30;
  const page = Math.max(1, opts.page ?? 1);
  const [docs, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate("category", "name slug").lean(),
    Product.countDocuments(filter),
  ]);
  return { items: toPlain<ProductDTO[]>(docs), total, page, pages: Math.ceil(total / limit) };
}

export async function getProductAdmin(id: string) {
  await ready();
  if (!isValidObjectId(id)) return null;
  const doc = await Product.findById(id).lean();
  return doc ? toPlain<Omit<ProductDTO, "category"> & { category?: string | null }>(doc) : null;
}

export async function listCategoriesAdmin() {
  await ready();
  const [cats, counts] = await Promise.all([
    Category.find().sort({ sortOrder: 1, name: 1 }).lean(),
    Product.aggregate<{ _id: unknown; count: number }>([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  return toPlain<CategoryDTO[]>(cats).map((c) => ({
    ...c,
    productCount: counts.find((x) => String(x._id) === c._id)?.count ?? 0,
  }));
}

export async function listCouponsAdmin() {
  await ready();
  return toPlain<CouponDTO[]>(await Coupon.find().sort({ createdAt: -1 }).lean());
}
