# NovaMart — Full-Stack E-Commerce Web Application

NovaMart is a complete e-commerce web application built as a university software engineering project.
It pairs a React single-page storefront with a REST API on Node/Express and a PostgreSQL database
accessed through Prisma. Customers browse a catalog, manage a persistent cart, check out with cash on
delivery or a simulated card payment, track their orders and review products. Administrators manage
products, categories, orders and users from a separate admin console.

| | |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS 4, React Router 7, Axios, lucide-react |
| **Backend** | Node.js, Express 4, Zod validation, Multer uploads, JWT auth, bcryptjs, Helmet, CORS |
| **Database** | PostgreSQL with Prisma ORM (migrations + seed script) |
| **Deployment** | Frontend on Vercel, API on Render (`render.yaml` blueprint included) |

---

## Screenshots

| Storefront | Catalog |
| :---: | :---: |
| ![Home page](docs/screenshots/01-home.png) | ![Product catalog with filters](docs/screenshots/02-products.png) |

| Product detail & reviews | Cart |
| :---: | :---: |
| ![Product detail page](docs/screenshots/03-product-detail.png) | ![Shopping cart](docs/screenshots/04-cart.png) |

| Checkout | Order confirmation & tracking |
| :---: | :---: |
| ![Checkout](docs/screenshots/05-checkout.png) | ![Order confirmation](docs/screenshots/06-order-confirmation.png) |

| Order history | Admin dashboard |
| :---: | :---: |
| ![Order history](docs/screenshots/07-orders.png) | ![Admin dashboard](docs/screenshots/09-admin-dashboard.png) |

| Admin products | Admin orders |
| :---: | :---: |
| ![Admin products](docs/screenshots/10-admin-products.png) | ![Admin order management](docs/screenshots/12-admin-orders.png) |

| Admin categories | Admin users |
| :---: | :---: |
| ![Admin categories](docs/screenshots/11-admin-categories.png) | ![Admin users](docs/screenshots/13-admin-users.png) |

| Sign in | Mobile layout |
| :---: | :---: |
| ![Login page](docs/screenshots/14-login.png) | ![Mobile home page](docs/screenshots/15-mobile-home.png) |

---

## Features

### Customer
- **Accounts** — register, log in, log out, edit profile and shipping details, change password.
- **Catalog** — browse categories, search by keyword, filter by category and price range, sort by
  newest / price / rating, paginated results.
- **Product details** — image gallery, stock status, average rating and full review list.
- **Cart** — server-side cart tied to the account, quantity changes, remove, clear, live shipping
  estimate and free-shipping progress (free over `FREE_SHIPPING_THRESHOLD`).
- **Checkout** — validated shipping form, cash on delivery or a simulated card payment, stock
  re-checked and decremented atomically inside a database transaction.
- **Orders** — order history, order detail with a status timeline, self-service cancellation of
  `PENDING` orders (which restores stock).
- **Reviews** — one review per product per customer, editable and deletable.

### Administrator
- **Dashboard** — revenue, order/user/product counts, order status breakdown, low-stock alerts and
  recent orders.
- **Products** — create, edit, delete, mark featured, with image upload (up to 5 images, 5 MB each).
- **Categories** — create, edit, delete (blocked while products are still assigned), image upload.
- **Orders** — search and filter every order, move it through `PENDING → SHIPPED → DELIVERED`
  or `CANCELLED`; cancelling restores stock and delivering a COD order marks it paid.
- **Users** — directory of registered accounts with role and order/review counts.

### Cross-cutting
- JWT authentication with `CUSTOMER` and `ADMIN` roles, enforced on the API **and** in the router
  (`ProtectedRoute`, `AdminRoute`).
- Zod validation on every write endpoint, with field-level error messages surfaced in the UI.
- Consistent JSON error envelope, Prisma error mapping (`P2002`, `P2003`, `P2025`) and 404 handler.
- Loading spinners, empty states, toasts and inline validation messages on every screen.
- Responsive layout (mobile drawer navigation, responsive tables).

---

## Architecture

```
Browser (React SPA)
   │  Axios instance with JWT header  (frontend/src/services/api.js)
   ▼
Express API  ── routes ── middleware (auth, Zod validation, Multer, errors) ── controllers
   │
   ▼
Prisma Client ──► PostgreSQL
```

- **Frontend** is a Vite SPA. In development, Vite proxies `/api` and `/uploads` to
  `http://localhost:5000`, so no CORS configuration is needed locally. In production the SPA calls
  the API origin from `VITE_API_URL`.
- **Auth** is stateless: the API returns a signed JWT, the client stores it in `localStorage`, and an
  Axios interceptor attaches it to every request and clears the session on `401`.
- **Cart** lives in the database (`Cart` / `CartItem`), so it survives logout and devices.
- **Checkout** runs in a `prisma.$transaction`: stock is decremented with a conditional update
  (`stock: { gte: quantity }`) to avoid overselling under concurrency, the order and its line items
  are created with a price snapshot, and the cart is cleared.
- **Uploads** are written to `backend/uploads/` by Multer and served statically from `/uploads`.
  Seeded demo images live in `backend/uploads/seed/` and are tracked in Git.

### Data model

| Model | Purpose | Key relations |
| :--- | :--- | :--- |
| `User` | accounts, profile and shipping defaults, role | 1–1 `Cart`, 1–N `Order`, 1–N `Review` |
| `Category` | catalog grouping | 1–N `Product` (delete restricted while in use) |
| `Product` | catalog item, price, stock, images (JSON), featured flag | N–1 `Category`, 1–N `CartItem`, `OrderItem`, `Review` |
| `Cart` / `CartItem` | persistent per-user cart, unique per product | cascade delete with user/product |
| `Order` / `OrderItem` | order header with shipping and payment snapshot, line items keep product name/price/image after product deletion | N–1 `User` |
| `Review` | rating 1–5 + comment, unique per (`userId`, `productId`) | N–1 `User`, `Product` |

Enums: `Role` (`CUSTOMER`, `ADMIN`), `OrderStatus` (`PENDING`, `SHIPPED`, `DELIVERED`, `CANCELLED`),
`PaymentMethod` (`COD`, `CARD`), `PaymentStatus` (`PENDING`, `PAID`).

### Project structure

```text
novamart/
├── backend/
│   ├── prisma/
│   │   ├── migrations/          # SQL migrations applied with prisma migrate
│   │   ├── schema.prisma        # data model
│   │   └── seed.js              # demo categories, products, orders, reviews, users
│   ├── src/
│   │   ├── config/              # env loading, Prisma client
│   │   ├── controllers/         # auth, products, categories, cart, orders, reviews, admin
│   │   ├── middleware/          # JWT auth, Zod validation, Multer upload, error handler
│   │   ├── routes/              # Express routers per resource
│   │   ├── utils/               # ApiError, asyncHandler, slugify, serializers
│   │   ├── app.js               # Express app (CORS, helmet, static uploads, routes)
│   │   └── server.js            # HTTP server + graceful shutdown
│   ├── uploads/                 # runtime uploads + tracked seed images
│   └── .env.example
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/          # layout, product, routing guards, common UI
│   │   ├── context/             # Auth, Cart, Toast providers
│   │   ├── pages/customer/      # storefront screens
│   │   ├── pages/admin/         # admin console screens
│   │   ├── services/api.js      # Axios instance, token handling, asset URLs
│   │   ├── utils/format.js      # currency/date formatting, status metadata
│   │   ├── App.jsx              # routes
│   │   └── main.jsx
│   ├── vercel.json              # SPA rewrites for Vercel
│   └── .env.example
├── docs/screenshots/
├── render.yaml                  # Render blueprint for the API + database
├── package.json                 # convenience scripts
└── README.md
```

---

## Getting started

### 1. Prerequisites
- Node.js 18 or newer and npm (tested with Node 22 and Node 24)
- PostgreSQL 14 or newer — a local install, Docker, or a hosted instance
  (Render, Neon, Supabase, Railway)

### 2. Create the database

With a local PostgreSQL running:

```bash
psql -U postgres -c "CREATE DATABASE novamart;"
```

(Any user/password/host works — just put the matching URL in `backend/.env`.)

### 3. Backend

```bash
cd backend
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
# edit .env and set DATABASE_URL to your PostgreSQL connection string
npm install
npx prisma migrate deploy     # creates the tables
npm run seed                  # loads demo categories, products, orders and accounts
npm run dev                   # http://localhost:5000
```

Check it is alive:

```bash
curl http://localhost:5000/api/health
# {"success":true,"status":"ok","timestamp":"..."}
```

`npm run seed` is idempotent — it upserts by unique keys, so you can re-run it safely.
From the repository root you can also use `npm run seed` and `npm run prisma:deploy`.

### 4. Frontend

```bash
cd frontend
cp .env.example .env          # VITE_API_URL stays empty for local development
npm install
npm run dev                   # http://localhost:5173
```

Open <http://localhost:5173>. In dev, `/api` and `/uploads` are proxied to `localhost:5000`, so the
frontend and API can be started in either order.

Production build:

```bash
npm run build      # outputs frontend/dist
npm run preview    # serves the built app locally
```

### 5. Demo accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Administrator | `admin@novamart.com` | `Admin123!` |
| Customer | `customer@novamart.com` | `Customer123!` |

The login page has "Fill Customer" / "Fill Admin" buttons so a marker or examiner can sign in without
typing. Registering a new account also works end to end.

---

## API reference

Base URL: `http://localhost:5000/api`

Protected routes need `Authorization: Bearer <jwt_token>`. Errors use
`{ "success": false, "message": "...", "details": [{ "field": "...", "message": "..." }] }`.

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Liveness probe used by Render's health check |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a customer (`name`, `email`, `password`, optional `phone`) |
| `POST` | `/auth/login` | Public | Log in (`email`, `password`) and receive a JWT + profile |
| `POST` | `/auth/logout` | Auth | Stateless logout acknowledgement |
| `GET` | `/auth/me` | Auth | Current user profile |
| `PUT` | `/auth/profile` | Auth | Update `name`, `phone`, `address`, `city`, `postalCode`, `country` |
| `PUT` | `/auth/password` | Auth | Change password (`currentPassword`, `newPassword`) |

### Categories (`/api/categories`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | List categories with product counts |
| `GET` | `/categories/:idOrSlug` | Public | Single category by ID or slug |
| `POST` | `/categories` | Admin | Create (`multipart/form-data`, optional `image`) |
| `PUT` | `/categories/:id` | Admin | Update, optional `image` |
| `DELETE` | `/categories/:id` | Admin | Delete an empty category |

### Products & reviews (`/api/products`, `/api/reviews`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public | List with `search`, `category`, `minPrice`, `maxPrice`, `featured`, `sort`, `page`, `limit` |
| `GET` | `/products/:idOrSlug` | Public | Details with rating stats and reviews |
| `POST` | `/products` | Admin | Create (`multipart/form-data`, `images` up to 5) |
| `PUT` | `/products/:id` | Admin | Update, optional `images` |
| `DELETE` | `/products/:id` | Admin | Delete |
| `GET` | `/products/:productId/reviews` | Public | Reviews for a product |
| `POST` | `/products/:productId/reviews` | Auth | Create or update your review (`rating` 1–5, `comment`) |
| `DELETE` | `/reviews/:id` | Auth | Delete a review (owner or admin) |

### Cart (`/api/cart`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/cart` | Auth | Cart with items, subtotal, shipping fee and total |
| `POST` | `/cart/items` | Auth | Add item (`productId`, `quantity`) |
| `PATCH` | `/cart/items/:itemId` | Auth | Change quantity (`0` removes) |
| `DELETE` | `/cart/items/:itemId` | Auth | Remove item |
| `DELETE` | `/cart` | Auth | Clear the cart |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders` | Auth | Checkout the cart (`shipping*` fields, `paymentMethod`: `COD` \| `CARD`, plus card fields for `CARD`) |
| `GET` | `/orders/my` | Auth | Current user's orders |
| `GET` | `/orders/:id` | Auth | Order detail (owner or admin) |
| `PATCH` | `/orders/:id/cancel` | Auth | Cancel your own `PENDING` order and restore stock |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/stats` | Admin | KPIs, status breakdown, low stock, recent orders |
| `GET` | `/admin/orders` | Admin | All orders with `status`, `search`, `page`, `limit` |
| `PATCH` | `/admin/orders/:id/status` | Admin | Set status (`PENDING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |
| `GET` | `/admin/users` | Admin | Users with role and order/review counts |

---

## Manual test checklist

These are the flows to walk through when demonstrating the project (all of them were run against a
local PostgreSQL instance during development):

1. **Register** a new account → redirected to the storefront with the name in the navbar.
2. **Log in** as the seeded customer (or use "Fill Customer") → cart badge appears.
3. **Browse** `/products`, search `keyboard`, filter by category and price, sort by price, page 2.
4. **Product detail** → gallery, stock count, add to cart with a quantity.
5. **Cart** → change quantity, remove an item, see free-shipping progress.
6. **Checkout** with cash on delivery → order confirmation page with order number and timeline.
7. **Checkout** with the simulated card (`4242 4242 4242 4242`, any future `MM/YY`, any CVC) → order
   marked paid with the last four digits shown.
8. **Orders** → history list, open an order, cancel a pending one and watch stock return.
9. **Review** a product, edit it, delete it.
10. **Profile** → update address, then change the password and log in again with the new one.
11. **Admin** (seeded admin): dashboard numbers, create a category, create a product with an uploaded
    image, edit its price, delete it, delete the category, change an order's status, browse users.
12. **Guards**: a customer visiting `/admin` is redirected home; an anonymous visitor opening
    `/checkout` is sent to `/login`; a sold-out product cannot be added to the cart.

---

## Deployment

### 1. Database
Create a PostgreSQL instance (Render, Neon, Supabase…). Copy its connection string.

### 2. Backend on Render
Either use the included blueprint — **New + → Blueprint**, pick this repository, then fill in the
`FRONTEND_URL` value in the dashboard — or configure a Web Service manually:

- **Root Directory:** `backend`
- **Build Command:** `npm install && npm run build` *(runs `prisma generate && prisma migrate deploy`)*
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment variables:** `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` (long random
  string), `JWT_EXPIRES_IN=7d`, `FRONTEND_URL` (the Vercel origin, comma-separated for several),
  `SHIPPING_FEE=9.99`, `FREE_SHIPPING_THRESHOLD=100`.

Seed the hosted database once from Render's shell (`npm run seed`) or locally by pointing
`DATABASE_URL` at the external URL and running `npm run seed`.

**Uploads:** Render's filesystem is ephemeral, so images uploaded through the admin panel disappear on
redeploy. Attach a persistent disk mounted at `backend/uploads`, or switch Multer to S3/Cloudinary for
a real deployment. Seeded demo images are committed under `backend/uploads/seed/` and are unaffected.

### 3. Frontend on Vercel
- **Root Directory:** `frontend`, **Framework:** Vite, **Build:** `npm run build`, **Output:** `dist`
- **Environment variable:** `VITE_API_URL` = your Render URL, no trailing slash
  (e.g. `https://novamart-api.onrender.com`)
- `frontend/vercel.json` rewrites every path to `/index.html` so deep links like `/admin/orders`
  survive a refresh.

---

## Troubleshooting

| Symptom | Cause and fix |
| :--- | :--- |
| `Environment variable not found: DATABASE_URL` | `backend/.env` is missing or was not copied from `.env.example`. |
| `Can't reach database server` | PostgreSQL is not running, or the host/port in `DATABASE_URL` is wrong. |
| Frontend shows "Failed to load storefront data" | The API is not running on port 5000, or `VITE_API_URL` in `frontend/.env` points somewhere else. Delete the value and restart Vite for local development. |
| `npm run seed` says tables do not exist | Run `npx prisma migrate deploy` first. |
| Images 404 after a redeploy in production | Expected on Render's ephemeral disk: admin uploads do not survive a deploy. See "Known limitations". |
| Port 5000 or 5173 already in use | Stop the other process, or change `PORT` / Vite's `server.port`. |

---

## Known limitations

- Payments are simulated: card numbers are validated by shape only, no card data is stored beyond the
  last four digits, and no money moves.
- There is no email verification, password reset, or refresh-token rotation.
- **Uploaded images are not persistent in production.** Uploads are written to `backend/uploads/`
  on local disk. Render's filesystem is ephemeral, so any product or category image added through the
  admin panel disappears on the next deploy or restart, and the product then shows "No Image". The
  seeded demo images are committed under `backend/uploads/seed/` and are not affected. For a real
  deployment, attach a Render persistent disk mounted at `backend/uploads` or switch Multer to
  S3/Cloudinary.
- Prices are stored as `Float` for simplicity; a real store would use `Decimal`.
- The admin console lists users without pagination (fine at demo scale).

---

## Credits

Built as a university project with React, Express, Prisma and PostgreSQL. Product and category
artwork in `backend/uploads/seed/` is generated SVG placeholder art.
