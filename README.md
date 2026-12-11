# NovaMart — Full-Stack E-Commerce Web Application

A complete, university-grade full-stack E-commerce web application built with **React + Vite + Tailwind CSS**, **Node.js + Express**, and **PostgreSQL via Prisma ORM**, featuring JWT authentication, role-based access control (`CUSTOMER` vs `ADMIN`), persistent user shopping carts, simulated checkout, order tracking, product reviews, and an admin management panel with image uploads.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router (deployable to **Vercel**)
- **Backend:** Node.js, Express, Zod validation, Multer (image upload) (deployable to **Render**)
- **Database:** PostgreSQL with Prisma ORM
- **Auth & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`

---

## Project Structure

```text
E-commerce/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/
│   └── .env.example
├── frontend/
│   ├── src/
│   └── .env.example
├── package.json
└── README.md
```

---

## Setup & Run Instructions

### 1. Prerequisites
- Node.js 18+ (tested with Node 24) and npm
- PostgreSQL 14+ database (local instance, Docker, or cloud PostgreSQL such as Render / Neon / Supabase)

### 2. Backend Setup
```bash
cd backend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Edit backend/.env and set DATABASE_URL to your PostgreSQL connection string
npm install
npx prisma migrate deploy
npm run seed
npm run dev
```
The backend API runs at `http://localhost:5000`.

You can also run the seed command from the repository root:
```bash
npm run seed
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# For local development, leave VITE_API_URL blank in frontend/.env so Vite proxies /api and /uploads to localhost:5000
npm install
npm run dev
```
The frontend runs at `http://localhost:5173` (with `/api` and `/uploads` proxied to `http://localhost:5000` in Vite dev mode; set `VITE_API_URL` in production).

To create a production build:
```bash
npm run build
npm run preview
```

### 4. Key Frontend Routes
- **Customer:** `/` (Home), `/products` (Catalog & Filters), `/products/:idOrSlug` (Details & Reviews), `/cart`, `/checkout`, `/orders`, `/orders/:id`, `/profile`, `/login`, `/register`
- **Admin:** `/admin` (Dashboard), `/admin/products` (CRUD + Image Upload), `/admin/categories` (CRUD + Image Upload), `/admin/orders` (Status Management), `/admin/users` (User Directory)

### 5. Default Seed Accounts
- **Admin:** `admin@novamart.com` / `Admin123!`
- **Customer:** `customer@novamart.com` / `Customer123!`

---

## Deployment (Backend on Render + Frontend on Vercel)

### 1. Database (PostgreSQL on Render)
1. In the Render dashboard, create a new **PostgreSQL** instance.
2. Copy the **Internal Database URL** (for Render Web Service) or **External Database URL** (if seeding from your local machine).

### 2. Backend on Render (Web Service)
1. Create a new **Web Service** connected to this repository.
2. Configure the service settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build` *(runs `prisma generate && prisma migrate deploy`)*
   - **Start Command:** `npm start` *(runs `node src/server.js`)*
3. Add **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = `<your-render-postgres-internal-url>`
   - `JWT_SECRET` = `<long-random-secret-string>`
   - `JWT_EXPIRES_IN` = `7d`
   - `FRONTEND_URL` = `https://<your-app>.vercel.app` *(exact Vercel origin, comma-separated if multiple)*
   - `SHIPPING_FEE` = `9.99`
   - `FREE_SHIPPING_THRESHOLD` = `100`
4. After the first successful deploy, seed the PostgreSQL database once using Render's **Shell** (`npm run seed`) or locally by temporarily setting `DATABASE_URL` to the External Database URL and running `npm run seed`.
5. **Seeded images:** All seeded category/product SVG assets in `backend/uploads/seed/` are tracked in Git and served statically at `/uploads/seed/...`. *(Note: Render's free filesystem is ephemeral for new runtime uploads; for persistent user uploads in production, attach a Render Persistent Disk mounted at `backend/uploads` or switch Multer to S3/Cloudinary.)*

### 3. Frontend on Vercel
1. Import the same repository in **Vercel**.
2. Configure Project Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variables** in Vercel:
   - `VITE_API_URL` = `https://<your-render-backend>.onrender.com` *(origin without trailing slash)*
4. Deploy. `frontend/vercel.json` rewrites all routes (`/(.*)`) to `/index.html` so refreshing nested React Router URLs (like `/products` or `/admin/orders`) works without 404s.

---

## API Documentation

Base URL: `http://localhost:5000/api`

Protected routes require the header:
`Authorization: Bearer <jwt_token>`

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new customer (`name`, `email`, `password`, optional `phone`) |
| `POST` | `/auth/login` | Public | Log in (`email`, `password`) and receive JWT + user profile |
| `POST` | `/auth/logout` | Auth | Stateless logout acknowledgement |
| `GET` | `/auth/me` | Auth | Get current authenticated user profile |
| `PUT` | `/auth/profile` | Auth | Update profile (`name`, `phone`, `address`, `city`, `postalCode`, `country`) |
| `PUT` | `/auth/password` | Auth | Change password (`currentPassword`, `newPassword`) |

### Categories (`/api/categories`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | List all categories with product counts |
| `GET` | `/categories/:idOrSlug` | Public | Get single category by ID or slug |
| `POST` | `/categories` | Admin | Create category (`multipart/form-data`, optional `image` file) |
| `PUT` | `/categories/:id` | Admin | Update category and optional `image` file |
| `DELETE` | `/categories/:id` | Admin | Delete empty category |

### Products & Reviews (`/api/products`, `/api/reviews`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public | List products (`search`, `category`, `minPrice`, `maxPrice`, `featured`, `sort`, `page`, `limit`) |
| `GET` | `/products/:idOrSlug` | Public | Get product details, rating stats, and reviews |
| `POST` | `/products` | Admin | Create product (`multipart/form-data` with `images` files) |
| `PUT` | `/products/:id` | Admin | Update product (`multipart/form-data` with optional `images` files) |
| `DELETE` | `/products/:id` | Admin | Delete product |
| `GET` | `/products/:productId/reviews` | Public | Get reviews for a product |
| `POST` | `/products/:productId/reviews` | Auth | Create or update your review (`rating` 1–5, `comment`) |
| `DELETE` | `/reviews/:id` | Auth | Delete review (review owner or admin) |

### Shopping Cart (`/api/cart`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/cart` | Auth | Get current user's cart with items, subtotal, shipping fee, and total |
| `POST` | `/cart/items` | Auth | Add item to cart (`productId`, `quantity`) |
| `PATCH` | `/cart/items/:itemId` | Auth | Update cart item quantity (`0` removes the item) |
| `DELETE` | `/cart/items/:itemId` | Auth | Remove item from cart |
| `DELETE` | `/cart` | Auth | Clear all items from cart |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders` | Auth | Checkout cart (`shippingName`, `shippingPhone`, `shippingAddress`, `shippingCity`, `shippingPostalCode`, `shippingCountry`, `paymentMethod`: `COD` \| `CARD`, plus card fields if `CARD`) |
| `GET` | `/orders/my` | Auth | List authenticated user's orders |
| `GET` | `/orders/:id` | Auth | Get order details (order owner or admin) |
| `PATCH` | `/orders/:id/cancel` | Auth | Cancel own `PENDING` order and restore product stock |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/stats` | Admin | Store KPIs (total sales, orders, users, products, status breakdown, low-stock items, recent orders) |
| `GET` | `/admin/orders` | Admin | List all orders with `status`, `search`, `page`, and `limit` |
| `PATCH` | `/admin/orders/:id/status` | Admin | Update order status (`PENDING`, `SHIPPED`, `DELIVERED`, `CANCELLED`) |
| `GET` | `/admin/users` | Admin | List registered users with role and order counts |
