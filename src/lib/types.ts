import type { DeliveryArea, OrderStatus, PaymentMethod, PaymentStatus } from "./constants";

export type CategoryDTO = {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  image?: string;
  description?: string;
  sortOrder: number;
  active: boolean;
};

export type ProductOption = { name: string; values: string[] };

export type ProductVariant = {
  _id: string;
  options: string[];
  price: number;
  comparePrice?: number;
  stock: number;
  sku?: string;
  image?: string;
};

export type ProductDTO = {
  _id: string;
  name: string;
  nameBn?: string;
  slug: string;
  category?: Pick<CategoryDTO, "_id" | "name" | "slug"> | null;
  brand?: string;
  size?: string;
  sku?: string;
  price: number;
  comparePrice?: number;
  stock: number;
  images: string[];
  options?: ProductOption[];
  variants?: ProductVariant[];
  shortDescription?: string;
  description?: string;
  howToUse?: string;
  ingredients?: string;
  videoUrl?: string;
  skinTypes: string[];
  tags: string[];
  featured: boolean;
  active: boolean;
  sold: number;
  createdAt: string;
};

export type OrderItemDTO = {
  product: string;
  name: string;
  slug: string;
  image?: string;
  size?: string;
  variantId?: string;
  variant?: string;
  price: number;
  qty: number;
};

export type OrderDTO = {
  _id: string;
  orderNo: string;
  customer: { name: string; phone: string; address: string; area: DeliveryArea; email?: string; note?: string };
  items: OrderItemDTO[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  couponCode?: string;
  total: number;
  payment: { method: PaymentMethod; status: PaymentStatus; trxId?: string; senderNumber?: string };
  status: OrderStatus;
  history: { status: OrderStatus; note?: string; at: string }[];
  adminNote?: string;
  stockRestored: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CouponDTO = {
  _id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  used: number;
  expiresAt?: string;
  active: boolean;
};

export type SettingsDTO = {
  storeName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  announcement: string;
  deliveryDhaka: number;
  deliveryOutside: number;
  freeDeliveryMin: number;
  codEnabled: boolean;
  bkashEnabled: boolean;
  bkashNumber: string;
  nagadEnabled: boolean;
  nagadNumber: string;
  bkashQr?: string;
  nagadQr?: string;
  logo?: string;
  showStoreNameWithLogo?: boolean;
  heroImage?: string;
};
