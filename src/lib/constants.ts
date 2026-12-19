// Client-safe constants and types (no database imports here).

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Packing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

/** Statuses where the items are back in stock (not counted as sold). */
export const RESTOCK_STATUSES: OrderStatus[] = ["cancelled", "returned"];

export const PAYMENT_METHODS = ["cod", "bkash", "nagad"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  bkash: "bKash",
  nagad: "Nagad",
};

export const PAYMENT_STATUSES = ["unpaid", "verifying", "paid"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  verifying: "Verifying",
  paid: "Paid",
};

export const DELIVERY_AREAS = ["dhaka", "outside"] as const;
export type DeliveryArea = (typeof DELIVERY_AREAS)[number];
export const DELIVERY_AREA_LABEL: Record<DeliveryArea, string> = {
  dhaka: "Inside Dhaka",
  outside: "Outside Dhaka",
};

export const SKIN_TYPES = ["Oily", "Dry", "Combination", "Sensitive", "Normal", "Acne-prone"] as const;

export const SKIN_CONCERNS = [
  { key: "Acne-prone", label: "Acne & Pimples", bn: "ব্রণ" },
  { key: "Oily", label: "Oily Skin", bn: "তৈলাক্ত ত্বক" },
  { key: "Dry", label: "Dry Skin", bn: "শুষ্ক ত্বক" },
  { key: "Sensitive", label: "Sensitive Skin", bn: "সংবেদনশীল ত্বক" },
] as const;

export const PRODUCTS_PER_PAGE = 12;
