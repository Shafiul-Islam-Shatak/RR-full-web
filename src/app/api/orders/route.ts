import { NextResponse, type NextRequest } from "next/server";
import { dbConnect } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { checkoutSchema, OrderError, placeOrder } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);
  if (!rateLimit(`order:${ip}`, 6, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many orders from this device. Please call us to order." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return NextResponse.json({ error: "Please check the highlighted fields.", fieldErrors }, { status: 422 });
  }

  try {
    await dbConnect();
    const settings = await getSettings();
    const result = await placeOrder(parsed.data, settings);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("Order failed", err);
    return NextResponse.json({ error: "Something went wrong. Please try again or call us." }, { status: 500 });
  }
}
