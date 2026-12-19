/**
 * Fills the database with demo categories, products and a WELCOME10 coupon.
 *   npm run seed            → only if there are no products yet
 *   npm run seed -- --force → wipes categories/products/coupons first (orders are kept)
 * Demo prices and texts are placeholders: edit or delete them from the admin panel.
 */
import mongoose from "mongoose";
import { Category } from "../src/models/Category";
import { Product } from "../src/models/Product";
import { Coupon } from "../src/models/Coupon";
import { Setting } from "../src/models/Setting";
import { resolveDbName } from "../src/lib/db";

const force = process.argv.includes("--force");

const categories = [
  { name: "Skin Care", nameBn: "ত্বকের যত্ন", slug: "skin-care", image: "/demo/cat-skincare.svg", sortOrder: 1 },
  { name: "Makeup", nameBn: "মেকআপ", slug: "makeup", image: "/demo/cat-makeup.svg", sortOrder: 2 },
  { name: "Hair Care", nameBn: "চুলের যত্ন", slug: "hair-care", image: "/demo/cat-haircare.svg", sortOrder: 3 },
  { name: "Body Care", nameBn: "শরীরের যত্ন", slug: "body-care", image: "/demo/cat-bodycare.svg", sortOrder: 4 },
  { name: "Sun Care", nameBn: "সান কেয়ার", slug: "sun-care", image: "/demo/cat-sun.svg", sortOrder: 5 },
];

type Demo = {
  name: string; nameBn: string; cat: string; img: string; brand: string; size: string;
  price: number; comparePrice?: number; stock: number; skin: string[]; featured?: boolean; sold?: number; short: string;
};

const products: Demo[] = [
  { name: "Vitamin C Brightening Serum", nameBn: "ভিটামিন সি ব্রাইটেনিং সিরাম", cat: "skin-care", img: "vitamin-c-serum", brand: "Glow Lab", size: "30ml", price: 950, comparePrice: 1200, stock: 40, skin: ["Normal", "Combination", "Oily"], featured: true, sold: 120, short: "Fades dark spots and evens skin tone for a brighter, healthier glow." },
  { name: "Niacinamide 10% + Zinc Serum", nameBn: "নিয়াসিনামাইড সিরাম", cat: "skin-care", img: "niacinamide-serum", brand: "Pure Derm", size: "30ml", price: 780, comparePrice: 950, stock: 55, skin: ["Oily", "Acne-prone", "Combination"], featured: true, sold: 210, short: "Controls oil, minimises pores and calms breakouts." },
  { name: "Hyaluronic Acid Hydrating Serum", nameBn: "হায়ালুরোনিক অ্যাসিড সিরাম", cat: "skin-care", img: "hyaluronic-serum", brand: "Pure Derm", size: "30ml", price: 850, stock: 30, skin: ["Dry", "Normal", "Sensitive"], sold: 80, short: "Deep hydration that plumps and smooths thirsty skin." },
  { name: "Aloe Vera Soothing Gel", nameBn: "অ্যালোভেরা জেল", cat: "body-care", img: "aloe-gel", brand: "Green Leaf", size: "300ml", price: 450, comparePrice: 550, stock: 70, skin: ["Sensitive", "Oily", "Normal", "Dry"], featured: true, sold: 160, short: "Cools sunburn and calms irritated skin. Face, body and hair." },
  { name: "Overnight Repair Night Cream", nameBn: "নাইট ক্রিম", cat: "skin-care", img: "night-cream", brand: "Glow Lab", size: "50g", price: 1150, comparePrice: 1400, stock: 18, skin: ["Dry", "Normal"], sold: 45, short: "Rich night cream that repairs and nourishes while you sleep." },
  { name: "Daily Light Moisturizer", nameBn: "ময়েশ্চারাইজার", cat: "skin-care", img: "moisturizer", brand: "Pure Derm", size: "50ml", price: 690, stock: 45, skin: ["Oily", "Combination", "Normal"], sold: 95, short: "Lightweight gel-cream that hydrates without feeling greasy." },
  { name: "Sunscreen SPF 50 PA++++", nameBn: "সানস্ক্রিন এসপিএফ ৫০", cat: "sun-care", img: "sunscreen", brand: "Sun Shield", size: "50ml", price: 890, comparePrice: 1100, stock: 60, skin: ["Oily", "Normal", "Combination", "Sensitive"], featured: true, sold: 260, short: "No white cast, matte finish. Made for humid Bangladeshi weather." },
  { name: "Gentle Foaming Face Wash", nameBn: "ফেস ওয়াশ", cat: "skin-care", img: "face-wash", brand: "Green Leaf", size: "150ml", price: 420, stock: 80, skin: ["Oily", "Acne-prone", "Normal"], featured: true, sold: 300, short: "Removes oil and dirt without stripping the skin." },
  { name: "Rose Water Hydrating Toner", nameBn: "গোলাপ জলের টোনার", cat: "skin-care", img: "toner", brand: "Green Leaf", size: "200ml", price: 380, comparePrice: 450, stock: 50, skin: ["Dry", "Sensitive", "Normal"], sold: 110, short: "Refreshes, balances and preps skin for serums." },
  { name: "Herbal Hair Growth Oil", nameBn: "হারবাল হেয়ার অয়েল", cat: "hair-care", img: "hair-oil", brand: "Herbal Roots", size: "200ml", price: 550, comparePrice: 650, stock: 35, skin: [], featured: true, sold: 140, short: "Onion, amla and bhringraj blend to reduce hair fall." },
  { name: "Oil Control Compact Powder", nameBn: "কমপ্যাক্ট পাউডার", cat: "makeup", img: "compact-powder", brand: "Rouge Co.", size: "9g", price: 650, stock: 4, skin: ["Oily", "Combination"], sold: 60, short: "Long-lasting matte finish that keeps shine away all day." },
  { name: "Velvet Matte Lipstick", nameBn: "ম্যাট লিপস্টিক", cat: "makeup", img: "matte-lipstick", brand: "Rouge Co.", size: "3.5g", price: 520, comparePrice: 650, stock: 25, skin: [], featured: true, sold: 180, short: "Rich colour in one swipe, comfortable all-day wear." },
];

const description = (p: Demo) =>
  `${p.short}\n\nThis is demo text. Replace it with the real product description from Admin → Products.\n\n• 100% authentic\n• Suitable for Bangladeshi weather\n• Dermatologically tested`;

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing. Add it to .env first.");
  const dbName = resolveDbName(uri);
  await mongoose.connect(uri, { dbName });
  console.log(`Using database "${dbName}"`);

  await Setting.updateOne({ key: "store" }, { $setOnInsert: { key: "store" } }, { upsert: true });

  if (force) {
    await Promise.all([Category.deleteMany({}), Product.deleteMany({}), Coupon.deleteMany({})]);
    console.log("Cleared categories, products and coupons.");
  } else if ((await Product.estimatedDocumentCount()) > 0) {
    console.log("Products already exist — skipping demo data. Use `npm run seed -- --force` to replace them.");
    await mongoose.disconnect();
    return;
  }

  const cats = await Category.insertMany(categories);
  const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c._id]));

  const now = Date.now();
  await Product.insertMany(
    products.map((p, i) => ({
      name: p.name,
      nameBn: p.nameBn,
      slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      category: bySlug[p.cat],
      brand: p.brand,
      size: p.size,
      sku: `RR-${String(i + 1).padStart(3, "0")}`,
      price: p.price,
      comparePrice: p.comparePrice,
      stock: p.stock,
      images: [`/demo/${p.img}.svg`],
      shortDescription: p.short,
      description: description(p),
      howToUse: "Apply on clean skin morning and night. Patch test before first use.",
      ingredients: "Demo ingredients list. Replace with the real list from the packaging.",
      skinTypes: p.skin,
      tags: [p.cat.replace("-", " "), p.brand.toLowerCase()],
      featured: !!p.featured,
      active: true,
      sold: p.sold ?? 0,
      createdAt: new Date(now - i * 3600_000),
    }))
  );

  await Coupon.updateOne(
    { code: "WELCOME10" },
    { $setOnInsert: { code: "WELCOME10", type: "percent", value: 10, minOrder: 500, maxDiscount: 200, usageLimit: 0, active: true } },
    { upsert: true }
  );

  console.log(`Seeded ${cats.length} categories, ${products.length} products and coupon WELCOME10.`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
