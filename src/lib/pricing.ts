import type { DeliveryArea } from "./constants";
import type { CouponDTO, SettingsDTO } from "./types";

export function deliveryCharge(settings: Pick<SettingsDTO, "deliveryDhaka" | "deliveryOutside" | "freeDeliveryMin">, area: DeliveryArea, subtotal: number) {
  if (settings.freeDeliveryMin > 0 && subtotal >= settings.freeDeliveryMin) return 0;
  return area === "dhaka" ? settings.deliveryDhaka : settings.deliveryOutside;
}

type CouponCheck = { ok: true; discount: number } | { ok: false; error: string };

export function checkCoupon(coupon: Pick<CouponDTO, "type" | "value" | "minOrder" | "maxDiscount" | "usageLimit" | "used" | "expiresAt" | "active"> | null, subtotal: number): CouponCheck {
  if (!coupon || !coupon.active) return { ok: false, error: "This coupon code is not valid." };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) return { ok: false, error: "This coupon has expired." };
  if (coupon.usageLimit > 0 && coupon.used >= coupon.usageLimit) return { ok: false, error: "This coupon has reached its usage limit." };
  if (subtotal < coupon.minOrder) return { ok: false, error: `Minimum order ৳${coupon.minOrder} for this coupon.` };
  let discount = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.type === "percent" && coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  return { ok: true, discount: Math.min(discount, subtotal) };
}
