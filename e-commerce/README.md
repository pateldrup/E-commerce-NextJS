# Storefront — Full-Stack Next.js E-Commerce Application

A complete, full-stack Next.js (App Router) e-commerce storefront and admin management portal built with TypeScript, Tailwind CSS, MongoDB with Mongoose, Auth.js v5, Zustand, React Hook Form, and Zod.

- **Deployed App:** https://storefront-ecommerce-tawny.vercel.app
- **Test Admin Account:** `admin@example.com` / `Admin@12345` (override via `SEED_ADMIN_PASSWORD` before seeding)
- **Test Customer Account:** `user@example.com` / `User@12345` (override via `SEED_USER_PASSWORD` before seeding)

---

## Features

### Storefront (User Side)
- **Catalog & Discovery:** Home page with hero, categories, featured products, and new arrivals; `/products` with server-side search, sorting (`newest`, `price_asc`, `price_desc`, `rating`), sidebar filters (category, subcategory, brand, price range), and pagination; nested `/categories/[...slug]` browsing.
- **Product Details (`/products/[id]`):** Gallery, brand/stock status, variant selector, quantity selector (clamped to stock), Add to Cart (disabled when out of stock), Wishlist toggle, Suspense-streamed verified-purchase reviews, and related products.
- **Guest & Synced Cart (`/cart`):** Persisted in `localStorage` for guests via Zustand; automatically merged with the MongoDB `Cart` upon login (`CartSync`) and persisted to DB on every authenticated edit.
- **Wishlist (`/wishlist`):** Persisted wishlist toggle on cards and product details with `/wishlist` management page.
- **Cash on Delivery Checkout (`/checkout`):** Protected checkout using React Hook Form + Zod; server-side price, active-status, and atomic stock verification before creating a `PENDING` order.
- **Order Tracking & Self-Service (`/orders`, `/orders/[id]`):** Status filter tabs, status timeline from `statusHistory`, Cancel Order (`PENDING`/`CONFIRMED`), and 7-day Request Return (`DELIVERED`) with confirmation and reason.
- **Verified Purchase Reviews:** Only users with a `DELIVERED` order containing a product may submit, edit, or delete a review; product average rating and review count recalculate automatically via MongoDB aggregation.

### Admin Panel (`/admin` — `ADMIN` Role Only)
- **Dashboard (`/admin`):** Server-aggregated order statistics (Total, Pending, Confirmed/Shipped, Delivered, Cancelled/Rejected, Return Requests), Suspense-streamed ledger revenue cards (Today, Yesterday, This Week, Last Week, This Month, Total, plus 7-day `Asia/Kolkata` breakdown), recent 10 orders, and low-stock inventory alerts (`stock <= 5`).
- **Orders Management (`/admin/orders`, `/admin/orders/[id]`):** Opens on `PENDING` by default with status tabs, search by order number or customer email, pagination, full order timeline, and state-machine-constrained transition buttons with confirmation + reason dialogs.
- **Products Management (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`):** Searchable/filterable table, React Hook Form + Zod add/edit forms (managing image URLs, variants, stock, and active flag), soft-delete (`isActive: false`) when historical orders exist, and on-demand cache revalidation.
- **Users & Reviews (`/admin/users`, `/admin/reviews`):** Customer list with joined date and order count; review moderation with delete and rating recalculation.

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Cache Components), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** MongoDB with Mongoose
- **Authentication:** Auth.js v5 (`next-auth@beta`) — Credentials (`bcryptjs`) with JWT sessions
- **Client State:** Zustand (`persist` middleware)
- **Forms & Validation:** React Hook Form, `@hookform/resolvers`, Zod (shared client/server schemas)
- **Backend:** Next.js Server Actions + App Router Route Handlers (`/api/*`)

---

## Setup Instructions

### 1. Install Dependencies
```bash
cd e-commerce
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values (never prefix server secrets with `NEXT_PUBLIC_`):

```bash
cp .env.example .env.local
```

Variables in [`.env.example`](.env.example):
- `MONGODB_URI` — MongoDB Atlas or local MongoDB connection string
- `AUTH_SECRET` — Random secret for Auth.js JWT signing (e.g. `npx auth secret`)
- `AUTH_URL` — Base URL (e.g. `http://localhost:3000`)

### 3. Seed the Database
Populate MongoDB with products from `scripts/data/product.json`, an admin account (`admin@example.com`), and a test user account (`user@example.com`):

```bash
npm run seed
```

### 4. Run Locally or Build for Production
```bash
npm run dev
# or
npm run lint
npm run build
npm run start
```

---

## Order Status Transition Table

All transitions are enforced by the single shared state machine in `src/lib/order-status.ts`:

| From | To | Allowed Role(s) | Reason Required | Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores stock, appends `statusHistory` |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`, creates `SALE` `RevenueEntry` (`+total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days of `deliveredAt`) | Yes | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | Confirmation + reason in UI | Restores stock, creates `REFUND` `RevenueEntry` (`-total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Appends `statusHistory` |

Terminal statuses (no further transitions allowed): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

Revenue is tracked via immutable `RevenueEntry` ledger documents rather than inferred from mutable order statuses:
- **`DELIVERED`** → inserts `{ type: "SALE", amount: +order.total }` (COD payment collected on delivery).
- **`RETURNED`** → inserts `{ type: "REFUND", amount: -order.total }`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do not affect revenue.
- Dashboard ranges are computed consistently in **`Asia/Kolkata` (`UTC+05:30`)** via `src/lib/date-ranges.ts`:
  - **Today:** `00:00:00 IST` today to `now`
  - **Yesterday:** `00:00:00 IST` yesterday to `00:00:00 IST` today
  - **This Week:** Monday `00:00:00 IST` of the current week to `now`
  - **Last Week:** Previous Monday `00:00:00 IST` through Sunday `23:59:59.999 IST`

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist:** Cart and wishlist items need lightweight, persistent client state that survives full-page refreshes for guest shoppers (`zustand/middleware` `persist` backed by `localStorage`) and stays synchronized across Navbar badges, product cards, product details, and `/cart`. A custom `useHydrated` hook (`useSyncExternalStore`) prevents SSR/client hydration mismatches on initial render.
- **Why Local UI State Stays Local:** Ephemeral interactions—such as selected product variant, quantity draft before clicking Add to Cart, filter drawers, user dropdown open state, confirmation modals, and form input errors—remain local to their components via `useState`, `useActionState`, or React Hook Form so unrelated components do not re-render.
- **Why No Provider Is Needed:** Zustand stores live outside the React component tree and expose selector hooks directly (`useCartStore((s) => s.items)`), avoiding global React Context wrappers and unnecessary subtree re-renders.
- **Why Backend Product Data Is Not the Source of Truth in the Store (and How Cart Sync Works):** Product prices, stock counts, and active status live in MongoDB and are queried directly by Server Components, never duplicated as an authoritative client cache. `localStorage` serves solely as the guest cart and local mirror. Whenever a user signs in (via `CartSync` in the root layout), local items are pushed to the server (`syncCartAfterLogin` / `mergeCart`), combined with the user's saved MongoDB `Cart` (summing quantities for matching `(productId, variant)` pairs, capping at live DB stock, and dropping inactive/deleted products), and written back via `setItems`. Subsequent edits while logged in sync to MongoDB, logout clears only the local store while preserving the database cart, and checkout always reads items and current prices strictly from the database.

---

## Screenshots

- **Storefront Home & Catalog:** _[Add screenshot placeholder]_
- **Product Details & Reviews:** _[Add screenshot placeholder]_
- **Cart & COD Checkout:** _[Add screenshot placeholder]_
- **Admin Dashboard & Order Management:** _[Add screenshot placeholder]_
