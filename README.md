# CommerceCom — Full-Stack Next.js E-Commerce Web App

CommerceCom is a full-stack Next.js App Router e-commerce application combining a public storefront, customer account portal, persistent cart/wishlist state, Cash on Delivery checkout, order workflow state machine, verified-purchase reviews, and a dedicated Admin Console backed by MongoDB & Mongoose.

---

## Features

### Storefront (User Side)
- **Catalog & Discovery**: ISR-powered Home (`/`) and Products (`/products`) with server-side filtering (`category`, `subCategory`, `brand`, `minPrice`, `maxPrice`, `search`, `sort`, `page`), interactive client-side filtering, and dynamic category routes (`/categories/[...slug]`).
- **Product Details (`/products/[id]`)**: SSG + ISR product pages with variant selection, live stock awareness, Add to Cart, Wishlist toggle, live API sync check (`GET /api/products/[id]`), `<Suspense>`-streamed verified-purchase reviews, and related products.
- **Persistent Cart & Wishlist**: Guest cart and wishlist persisted in `localStorage` via Zustand (`persist`), automatically merged into MongoDB on login (`PUT /api/cart`) and cleared locally on logout while staying saved in MongoDB.
- **Cash on Delivery Checkout (`/checkout`)**: React Hook Form + Zod shipping form; server-side price & stock verification, atomic stock decrement, `PENDING` order creation, and cart clearing.
- **Orders & Returns (`/orders`, `/orders/[id]`)**: Filterable order list, status timeline (`statusHistory`), customer order cancellation (`PENDING` / `CONFIRMED`), and 7-day return requests (`DELIVERED`).
- **Verified Buyer Reviews**: Only customers with a `DELIVERED` order containing the product can publish, edit, or delete a review; product `rating` and `numReviews` recalculate automatically.

### Admin Panel (Admin Side — `/admin`)
- **Dashboard (`/admin`)**: MongoDB aggregations for order counts (`Total`, `Pending`, `In Progress`, `Delivered`, `Cancelled / Rejected`, `Return Requests`), `RevenueEntry` ledger totals (`Today`, `Yesterday`, `This Week`, `Last Week`, `This Month`, `Total`), 7-day revenue chart, recent orders, and low-stock inventory alerts.
- **Orders Management (`/admin/orders`, `/admin/orders/[id]`)**: Opens on `PENDING` by default with status tabs, search by order number or customer email, pagination, and transition buttons strictly filtered by the shared state machine.
- **Product Management (`/admin/products`)**: Searchable/filterable inventory table, React Hook Form + Zod Add Product (`/admin/products/new`), Edit Product (`/admin/products/[id]/edit`), soft delete (`isActive: false`) when referenced by existing orders, and REST API console.
- **Users & Reviews Moderation (`/admin/users`, `/admin/reviews`)**: Customer directory with order counts and review moderation with automatic rating recalculation.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Database**: MongoDB with Mongoose
- **Authentication**: Auth.js (`next-auth` v5) — Credentials (bcrypt) + Google OAuth
- **Client State**: Zustand (`persist` middleware)
- **Forms & Validation**: React Hook Form, `@hookform/resolvers`, Zod, Server Actions, Route Handlers

---

## Setup & Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and provide values for:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/commercecom
AUTH_SECRET=your-random-auth-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SEED_ADMIN_EMAIL=admin@commercecom.local
SEED_ADMIN_PASSWORD=Admin@12345
SEED_USER_EMAIL=user@commercecom.local
SEED_USER_PASSWORD=User@12345
```

> Never expose secrets via `NEXT_PUBLIC_*` variables and never commit `.env.local`.

### 3. Seed the Database
Imports `backend/product.json` into MongoDB (when empty) and creates the seeded Admin and Customer accounts plus a sample delivered order:

```bash
npm run seed
```

### 4. Run Development or Production Server
```bash
npm run dev
# or production build:
npm run build
npm run start
```

### Test Accounts (Seeded)
- **Admin**: `admin@commercecom.local` / `Admin@12345`
- **Customer**: `user@commercecom.local` / `User@12345`

---

## Order Status Transition Table

Enforced on both the server and UI from `src/lib/order-status.ts`:

| From               | To                 | Allowed Role(s) | Notes / Rules |
| ------------------ | ------------------ | --------------- | ------------- |
| `PENDING`          | `CONFIRMED`        | `ADMIN`         | Confirms order for fulfillment |
| `PENDING`          | `REJECTED`         | `ADMIN`         | Requires reason; restores stock |
| `PENDING`          | `CANCELLED`        | `USER`, `ADMIN` | Requires reason; restores stock |
| `CONFIRMED`        | `SHIPPED`          | `ADMIN`         | Handed to courier |
| `CONFIRMED`        | `REJECTED`         | `ADMIN`         | Requires reason; restores stock |
| `CONFIRMED`        | `CANCELLED`        | `USER`, `ADMIN` | Requires reason; restores stock |
| `SHIPPED`          | `DELIVERED`        | `ADMIN`         | Sets `deliveredAt`; records `+total` `SALE` |
| `DELIVERED`        | `RETURN_REQUESTED` | `USER`          | Requires reason; within 7 days of `deliveredAt` |
| `RETURN_REQUESTED` | `RETURNED`         | `ADMIN`         | Requires reason; restores stock; records `-total` `REFUND` |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | `ADMIN`         | Requires reason |

Terminal statuses (no further transitions allowed): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Rules

Revenue is tracked via an immutable `RevenueEntry` ledger rather than inferred from current order status:
- `DELIVERED` creates a `SALE` entry with `+order.total`.
- `RETURNED` creates a `REFUND` entry with `-order.total`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do not contribute to revenue (Cash on Delivery).
- Dashboard cards (`Today`, `Yesterday`, `This Week`, `Last Week`, `This Month`, `Total`) aggregate `RevenueEntry` amounts within server-local date boundaries defined in `src/lib/date-ranges.ts` (weeks begin on Monday `00:00`).

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: `src/lib/stores/cart.store.ts` and `src/lib/stores/wishlist.store.ts` use Zustand with `persist` (`localStorage`) so cart and wishlist selections survive refreshes across routes for guest shoppers without triggering unnecessary tree-wide re-renders.
- **No React Context Provider Needed for Stores**: Zustand stores live outside the React component tree and expose selector hooks (`useCartStore((s) => s.items)`), keeping layouts as Server Components while isolating hydration checks (`hasHydrated`) to small Client Components.
- **Why Local UI State Stays Local**: Ephemeral UI concerns (variant selection, quantity steppers before adding, collapsible panels, form pending/error states, confirmation prompts) stay in local `useState` / `useActionState` / React Hook Form inside their Client Components.
- **Why Product Catalog Data Is Not Sourced from Zustand**: Product catalog records, stock counts, prices, and order totals live in MongoDB and are fetched on the server via Server Components and Route Handlers (`GET /api/products`).
- **Cart Sync on Login & Logout**: For guests, `localStorage` holds the cart. Upon login, `CartAuthSync` sends local items to `PUT /api/cart` (`mode: "merge"`), which merges quantities with the user's saved MongoDB `Cart` (capping at live stock and dropping inactive items) and updates Zustand (`setItems`). While logged in, cart mutations persist to MongoDB. On logout, the local Zustand cache clears while the database cart stays intact for the next login.
