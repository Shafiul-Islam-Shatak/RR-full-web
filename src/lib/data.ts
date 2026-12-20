// Read-only data access for pages and API routes.
// Every function waits for a real request (connection()) so nothing hits the database at build time.
import { cache } from "react";
import { connection } from "next/server";
import { isValidObjectId, type SortOrder } from "mongoose";
import { dbConnect, toPlain } from "./db";
import { PRODUCTS_PER_PAGE } from "./constants";
import type { CategoryDTO, OrderDTO, ProductDTO, SettingsDTO } from "./types";
import { Setting } from "@/models/Setting";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";

export function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function ready() {
  await connection();
  await dbConnect();
}

/** Store settings; read once per request (header logo, footer, announcement bar and page share it). */
export const getSettings = cache(async function getSettings(): Promise<SettingsDTO> {
  await ready();
  const doc = await Setting.findOneAndUpdate(
    { key: "store" },
    { $setOnInsert: { key: "store" } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).lean();
  return toPlain<SettingsDTO>(doc);
});

export async function getCategories(activeOnly = true): Promise<CategoryDTO[]> {
  await ready();
  const docs = await Category.find(activeOnly ? { active: true } : {})
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  return toPlain<CategoryDTO[]>(docs);
}

export type ProductQuery = {
  q?: string;
  category?: string; // slug
  skin?: string;
  sort?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
  includeInactive?: boolean;
};

const SORTS: Record<string, Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  popular: { sold: -1, createdAt: -1 },
};

export async function getProducts(query: ProductQuery = {}) {
  await ready();
  const filter: Record<string, unknown> = {};
  if (!query.includeInactive) filter.active = true;
  if (query.featured) filter.featured = true;
  if (query.skin) filter.skinTypes = query.skin;
  if (query.q?.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), "i");
    filter.$or = [{ name: rx }, { nameBn: rx }, { brand: rx }, { tags: rx }, { sku: rx }];
  }
  if (query.category) {
    const cat = await Category.findOne({ slug: query.category }).select("_id").lean();
    if (!cat) return { items: [] as ProductDTO[], total: 0, page: 1, pages: 0 };
    filter.category = cat._id;
  }
  const limit = Math.min(query.limit ?? PRODUCTS_PER_PAGE, 100);
  const page = Math.max(1, query.page ?? 1);
  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[query.sort ?? "newest"] ?? SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("category", "name slug")
      .lean(),
    Product.countDocuments(filter),
  ]);
  return { items: toPlain<ProductDTO[]>(docs), total, page, pages: Math.ceil(total / limit) };
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  await ready();
  const doc = await Product.findOne({ slug, active: true }).populate("category", "name slug").lean();
  return doc ? toPlain<ProductDTO>(doc) : null;
}

export async function getProductById(id: string): Promise<ProductDTO | null> {
  await ready();
  if (!isValidObjectId(id)) return null;
  const doc = await Product.findById(id).populate("category", "name slug").lean();
  return doc ? toPlain<ProductDTO>(doc) : null;
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  await ready();
  const docs = await Product.find({
    _id: { $ne: product._id },
    active: true,
    ...(product.category ? { category: product.category._id } : {}),
  })
    .sort({ sold: -1 })
    .limit(limit)
    .populate("category", "name slug")
    .lean();
  return toPlain<ProductDTO[]>(docs);
}

export async function getOrderForCustomer(orderNo: string, phone: string): Promise<OrderDTO | null> {
  await ready();
  const doc = await Order.findOne({ orderNo: orderNo.trim().toUpperCase(), "customer.phone": phone }).lean();
  return doc ? toPlain<OrderDTO>(doc) : null;
}
