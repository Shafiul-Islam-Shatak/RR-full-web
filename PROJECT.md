# Ruper Rahossho (রূপের রহস্য) — project context for AI assistants

Read this first. It explains what the project is, how it is built, and the rules that are easy to break.
`README.md` is the owner-facing setup guide; this file is the developer/AI map.

## What it is

Online shop for authentic **skincare & cosmetics in Bangladesh** (Dhaka), plus an admin panel for the owner.
English UI with Bangla accents (Bangla product/category names, `font-bn`). Prices in Taka (৳, whole numbers).

- **Live:** https://ruper-rahossho.vercel.app (Vercel Hobby, project `ruper-rahossho`)
- **Admin:** `/admin` (single admin role; login creates the first admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` only if none exists)
- **Payments:** Cash on Delivery, and manual **bKash / Nagad** (customer sends money, enters TrxID + sender number; admin verifies). No payment gateway.
- **Delivery:** flat charge Inside Dhaka / Outside Dhaka (defaults ৳70 / ৳130, editable in Settings), optional free-delivery threshold.

## Stack

| | |
|---|---|
| Framework | **Next.js 16.5 App Router**, React 19, TypeScript, Turbopack |
| Next config | `cacheComponents: true`, `partialPrefetching: true` (see rules below) |
| Database | MongoDB Atlas (Mumbai, AWS ap-south-1) via **Mongoose 9** |
| Styling | Tailwind CSS 4 (theme tokens in `src/app/globals.css`), lucide-react icons |
| Client state | zustand (cart in localStorage key `rr-cart`; product-page variant selection) |
| Validation | zod 4 |
| Auth | JWT (jose, HS256) in httpOnly cookie `rr_admin`, bcryptjs password hashes |
| Images | `next/image` via `components/ui/ProductImage.tsx`; uploads go to **imgBB** |
| Hosting | Vercel, functions pinned to `bom1` (Mumbai) in `vercel.json` to sit next to the DB |

## Commands

```bash
npm run dev          # localhost:3000
npm run build        # production build (also type-checks)
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run seed         # demo data, only if no products exist. NEVER use --force on the real DB.
npm run import-products -- data/products.json [--dry-run]   # upsert products by slug
npx vercel deploy --prod --yes                              # deploy (see Deploy notes)
```

There are no automated tests. Verify with `npm run typecheck`, `npx eslint src`, `npx next build`, then exercise pages.

## Layout

```
src/app/(store)/            storefront: / , /shop, /product/[slug], /cart, /checkout, /order/[orderNo], /track
src/app/admin/login/        admin login
src/app/admin/(panel)/      dashboard, orders(/[id]), products(/new, /[id]), categories, coupons, settings
                            every folder has loading.tsx (needed for instant navigation, see rules)
src/app/admin/actions.ts    ALL admin server actions (auth, products, duplicate, featured toggle, categories,
                            coupons, orders, settings, password)
src/app/api/orders          POST place order (public, rate-limited)
src/app/api/coupons/validate POST check coupon (public, rate-limited)
src/app/api/admin/upload    POST image upload (admin cookie required)
src/app/uploads/[file]      serves legacy local uploads (dev / self-hosted only)
src/proxy.ts                (Next 16 name for middleware) redirects signed-out users away from /admin
src/components/store|admin|ui
src/lib/
  db.ts            dbConnect (cached), toPlain() (JSON round-trip → plain DTOs), DB name resolution
  data.ts          public read queries (each calls connection() first)
  admin-data.ts    admin read queries (each calls requireAdmin() first)
  orders.ts        checkout zod schema, placeOrder(), stock reserve/rollback, applyStatusStockChange()
  pricing.ts       deliveryCharge(), checkCoupon()
  variants.ts      variant helpers shared by client and server
  cart-store.ts    zustand cart; lineKey() = productId or productId:variantId
  product-view-store.ts  picked variant on product page (drives price + gallery)
  auth.ts / session.ts   requireAdmin(), JWT create/verify
  constants.ts     order/payment statuses & labels, delivery areas, skin types (client-safe)
  types.ts         DTO types (ProductDTO, OrderDTO, …)
src/models/        Product, Category, Order, Coupon, Setting (single doc key "store"), Admin
scripts/           seed.ts, import-products.ts, generate-demo-art.mjs
public/demo/       SVG demo product/category art used by seed data
```

## Data model essentials

- **Product**: name, nameBn, slug (unique), category ref, brand, size, sku, price, comparePrice ("regular price",
  shown struck-through only if > price), stock, sold, images[] (first = main), descriptions, skinTypes[], tags[],
  featured, active (visible in store), videoUrl (optional YouTube link, stored as a normal watch URL;
  parsed by `lib/youtube.ts`, shown on the product page as a click-to-play `ProductVideo`).
- **Variants** (optional): `options: [{name, values[]}]` (max 3, e.g. Size, Color) and `variants: [{_id, options[],
  price, comparePrice, stock, sku, image}]`, one per combination, `options[i]` aligned with `product.options[i]`.
  When variants exist, the product's own `price`/`comparePrice`/`stock` are **summaries** (cheapest variant price,
  total stock) kept in sync on save and on every stock change, so listing, sorting and "sold out" keep working.
  Variant `_id`s must stay stable across edits (orders reference them); the save action re-matches by option combo.
- **Order**: orderNo `RR<yymmdd><4 hex>`, customer {name, phone (normalised 01XXXXXXXXX), address, area, …},
  items [{product, name, slug, image, size, variantId, variant ("M / Blue"), price, qty}] (snapshot at order time),
  subtotal, deliveryCharge, discount, couponCode, total, payment {method, status unpaid|verifying|paid, trxId,
  senderNumber}, status, history[], adminNote, stockRestored.
- **Order statuses**: pending → confirmed → processing ("Packing") → shipped → delivered; cancelled / returned put
  stock back (`RESTOCK_STATUSES`), and moving out of them takes it again.

## Rules that are easy to break

1. **Next.js 16 is not the version you know.** Read `node_modules/next/dist/docs/` before using an API
   (see `AGENTS.md`). Middleware is `src/proxy.ts`. Page props use the global `PageProps<"/route">` /
   `LayoutProps` types; `params` and `searchParams` are Promises.
2. **Cache Components is on.** Uncached data (DB calls, `cookies()`) must sit inside `<Suspense>` or a segment
   `loading.tsx`, otherwise dev shows "uncached data during prerendering". Public reads call `connection()`;
   admin pages each have their own `loading.tsx`. Keep fallbacks deterministic (no `Date.now()`/`Math.random()`).
3. **Never trust the browser for money.** `placeOrder()` re-reads prices from the DB, recomputes delivery and coupon,
   and reserves stock with conditional atomic `$inc` (per variant via `variants.$.stock`), rolling back on failure.
4. **Every admin read/action calls `requireAdmin()`.** `proxy.ts` is only an optimistic redirect.
5. **Database safety.** Default DB is `ruper-rahossho` (never Atlas's `test` DB, which belongs to another project).
   Local dev and the live site use the **same** database: changes made locally are live. Never run
   `npm run seed -- --force` or bulk writes without the owner's explicit OK.
6. **Env files.** Secrets live in `.env` (owner's file). Don't create `.env.local`: it overrides `.env`.
   `vercel link`/`vercel env pull` create one; delete it afterwards.
7. **Image uploads** (`api/admin/upload/route.ts`) pick the first available store: **imgBB** (`IMGBB_API_KEY`) →
   Vercel Blob (`BLOB_READ_WRITE_TOKEN`, store `ruper-rahossho-images`) → local `UPLOAD_DIR`. Vercel's disk is not
   persistent and its request body limit is 4.5 MB, so the uploader sends **one file per request, max 4 MB**.
   `next.config.ts` allows remote images from any https host.
8. **Admin forms** use `useActionForm` (`components/admin/ui.tsx`), which submits via `onSubmit` so React 19 does not
   reset fields on validation errors. Server actions return `ActionState` `{ ok, message, errors }`.
9. **Cart lines** are keyed by `lineKey()` (product + variant). Old saved carts without `variantId` must keep working.
10. **UI conventions:** utility classes `btn-primary`, `btn-outline`, `btn-ghost`, `btn-dark`, `field`, `label`,
    `card`, `container-x`, `eyebrow`; colour tokens `rose`, `ink`, `ink-soft`, `cream`, `blush`, `line`, `gold`,
    `success|warning|danger`. Touch targets ≥ 44px (`min-h-11`), visible labels, `aria-*` on icon buttons.
    Fonts: Inter for everything (`font-display` is Inter too; the owner wants plain fonts, no serif),
    Hind Siliguri (Bangla).

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `MONGODB_URI` | .env, Vercel | Atlas connection string (Atlas Network Access allows 0.0.0.0/0 for Vercel) |
| `MONGODB_DB` | optional | DB name if not in the URI (default `ruper-rahossho`) |
| `AUTH_SECRET` | .env, Vercel | JWT signing secret (min 16 chars); production uses its own random value |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | .env | first-admin bootstrap only |
| `IMGBB_API_KEY` | .env, Vercel | image uploads to the owner's imgBB account |
| `BLOB_READ_WRITE_TOKEN` | Vercel | fallback image store |
| `NEXT_PUBLIC_SITE_URL` | optional | metadata base URL; on Vercel falls back to `VERCEL_PROJECT_PRODUCTION_URL` |
| `UPLOAD_DIR` | .env | local upload folder (default `uploads`) |

## Deploy notes

- `npx vercel deploy --prod --yes` from the project root (project is linked in `.vercel/`).
- The owner's `~/.npm` cache has permission problems; if `npx` fails with EACCES/EEXIST, run with
  `npm_config_cache=<some temp dir>`.
- Keep `vercel.json` `"regions": ["bom1"]`: the DB is in Mumbai, and other regions add ~1s per page.
- Vercel Hobby is for non-commercial use; move to Pro once the shop takes real orders.

## Feature history (Dec 2026)

- Initial build: storefront, checkout (COD/bKash/Nagad), tracking, admin (dashboard, orders, products, categories,
  coupons, settings), seed + product import scripts.
- Per-page `loading.tsx` in admin to fix the instant-navigation error.
- Product **variants** (size/colour options with own price, stock, SKU, photo), end to end.
- Products list: **Featured** switch, **Edit**, **Duplicate** (hidden copy, `-copy` slug).
- Deployed to Vercel; uploads moved to imgBB (Blob/local fallbacks).
- Optional **YouTube video** per product (admin field, product page player).
- Categories reordered by **drag and drop** (`CategoryList`, @dnd-kit, `reorderCategoriesAction` writes sortOrder 1..n);
  the numeric Order field was removed, new categories go to the end.
- Category image upload (shared `ImageUploader`, max=1); bKash/Nagad **QR codes** in Settings (`bkashQr`, `nagadQr`),
  shown at checkout beside the wallet number.
- Settings → Logo & home page: uploaded `logo` (+ `showStoreNameWithLogo`) and `heroImage`. Header gets the logo as a
  slot (`SiteLogo` in Suspense, from the store layout); `getSettings` is wrapped in React `cache()` (one read per request).
- Product page gallery is sticky on desktop (`pin:` custom variant in globals.css).
- Dev: `models/define.ts` `freshModelInDev()` rebuilds Mongoose models on HMR so new schema fields are not dropped.

## Known gaps / ideas

- No automated tests; no customer accounts; single admin role.
- Rate limiting is in memory (per server instance), so it is weak on serverless.
- Low-stock dashboard uses the product total, not per-variant stock.
- Saving a product overwrites stock with the form values (a concurrent order in between can be lost).
