import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { dbConnect, toPlain } from "@/lib/db";
import { checkCoupon } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import type { CouponDTO } from "@/lib/types";
import { Coupon } from "@/models/Coupon";

const schema = z.object({ code: z.string().trim().min(1).max(30), subtotal: z.number().min(0) });

export async function POST(req: NextRequest) {
  if (!rateLimit(`coupon:${clientIp(req.headers)}`, 20, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a coupon code." }, { status: 422 });

  await dbConnect();
  const coupon = await Coupon.findOne({ code: parsed.data.code.toUpperCase() }).lean();
  const check = checkCoupon(coupon ? toPlain<CouponDTO>(coupon) : null, parsed.data.subtotal);
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
  return NextResponse.json({ code: coupon!.code, discount: check.discount });
}
