# Ruper Rahossho — রূপের রহস্য

Online shop for authentic skincare & cosmetics in Bangladesh.
**Next.js 16 (App Router) + MongoDB (Mongoose) + React 19 + Tailwind CSS 4.**

## Features

**Storefront**
- Home page: hero, categories, featured, new arrivals, best sellers, shop-by-skin-concern
- Shop with search, category / skin-type filters, sorting, pagination
- Product page: gallery, Bangla name, price + discount, stock, delivery info, description / how-to-use / ingredients, related products, SEO (JSON-LD)
- Cart (saved in the browser), slide-out cart drawer, Buy now
- Checkout: Bangladeshi mobile validation, Inside / Outside Dhaka delivery charge, coupon codes,
  **Cash on Delivery** and **bKash / Nagad (Send Money + TrxID)**
- Order confirmation page and **order tracking** (order number + phone)

**Admin panel** (`/admin`)
- Dashboard: today's orders, 30-day sales, 14-day chart, status counts, low stock, payments to verify
- Orders: filter by status, search by phone/order no, change status (with history), verify bKash/Nagad payments, internal notes, print
- Products: add/edit/delete, image upload or image links, stock, featured, visible/hidden
- Categories, Coupons (percent/fixed, min order, cap, usage limit, expiry)
- Settings: contact info, Facebook link, announcement bar, delivery charges, free-delivery threshold, payment methods & numbers, change password

**Safety built in:** prices are always recalculated on the server; stock is reserved atomically and rolled back if an order fails;
cancelling/returning an order puts stock back; rate limits on orders, coupons and admin login; honeypot against bots.

## 1. Set up

Requires **Node.js 20.9+**.

```bash
npm install
cp .env.example .env      # then fill in the values
```

| Variable | What it is |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string. Put the database name after `.net/`, e.g. `…mongodb.net/ruper-rahossho?…`. If you leave it out, the app uses a database called `ruper-rahossho` (never MongoDB's default `test`). |
| `AUTH_SECRET` | Long random string for admin sessions: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Your first admin login. The account is created the first time you log in, if no admin exists yet. Change the password afterwards in Settings. |
| `NEXT_PUBLIC_SITE_URL` | Your live domain, e.g. `https://ruperrahossho.com` |
| `IMGBB_API_KEY` | Your imgBB API key (https://api.imgbb.com/). Uploaded photos are stored there. |
| `UPLOAD_DIR` | Fallback folder for uploaded photos when no imgBB key is set (default `uploads`) |

In MongoDB Atlas → **Network Access**, allow your computer's and your server's IP address.

## 2. Run

```bash
npm run seed     # optional: demo categories, 12 demo products, coupon WELCOME10
npm run dev      # http://localhost:3000   admin: http://localhost:3000/admin
```

`npm run seed -- --force` replaces categories/products/coupons with the demo set (orders are kept).
Demo products use illustrated images from `public/demo/`. Replace them with real photos from the admin panel.

## 3. Go live

The shop runs on **Vercel**: https://ruper-rahossho.vercel.app

```bash
npx vercel deploy --prod --yes
```

- Settings for the live site (MONGODB_URI, AUTH_SECRET, IMGBB_API_KEY) are in Vercel → Project → Settings → Environment Variables.
- Uploaded product photos go to your **imgBB** account (`IMGBB_API_KEY`), so they work locally and live.
- `vercel.json` runs the site in Mumbai, next to the database. Keep it.
- MongoDB Atlas → Network Access must allow `0.0.0.0/0` (Vercel has no fixed IP on the free plan).
- Your computer and the live site use the **same database**: what you change locally is live.

## Daily workflow

1. A new order arrives as **Pending** (dashboard shows it).
2. Call the customer → set **Confirmed**. For bKash/Nagad, check the TrxID in your statement → set payment to **Paid**.
3. **Packing** → **Shipped** (add the courier tracking number as a note) → **Delivered**.
4. **Cancelled** / **Returned** put the items back in stock automatically.

## Project structure

```
src/app/(store)/        storefront pages
src/app/admin/          admin panel (login + (panel) pages, server actions)
src/app/api/            REST endpoints: orders, coupon check, image upload
src/components/         store/, admin/, ui/
src/lib/                db, data access, pricing, orders, auth, formatting
src/models/             Mongoose models: Product, Category, Order, Coupon, Setting, Admin
src/proxy.ts            protects /admin
scripts/                seed, product import, demo artwork generator
```

Developer / AI overview: see [PROJECT.md](PROJECT.md).
