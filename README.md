# 3Riq. Quality. Defined.

Premium Egyptian hoodies and sweatpants. A NestJS API, a Next.js storefront and PostgreSQL, all running on your own machine.

```
3riq/
├── backend/                 NestJS 11 + Prisma 6 + PostgreSQL REST API (OpenAPI docs at /api/docs)
│   ├── prisma/              schema, migrations, seed
│   ├── src/
│   │   ├── admin/           admin endpoints (stats, products, stock, orders, shipping, uploads)
│   │   ├── auth/            register / login / me, JWT strategy
│   │   ├── cart/            saved cart for signed-in customers
│   │   ├── common/          guards + roles, pagination, exception filter, request logger
│   │   ├── config/          environment validation (fails fast on a bad .env)
│   │   ├── health/          GET /api/health (used by the Docker healthcheck)
│   │   ├── notifications/   WhatsApp order messages (log / cloud / off)
│   │   ├── orders/          order creation, status rules, cancel
│   │   ├── payments/        payment providers (cash on delivery)
│   │   ├── prisma/          Prisma client module
│   │   ├── products/        catalogue, filters, variants
│   │   ├── shipping/        rate per governorate (cached in memory)
│   │   └── uploads/         product photo uploads
│   └── test/                unit + e2e tests (Jest, supertest)
├── frontend/                Next.js 16 storefront (Arabic default + English, RTL, next-auth, React Query)
│   └── src/
│       ├── app/[locale]/    routes: home, shop, category, collections, search, product, cart, checkout,
│       │                    account (orders, addresses, settings), wishlist, info pages, admin
│       ├── components/      ui/, layout/, home/, shop/, product/, cart/, account/, admin/
│       ├── lib/             API client (service layer), catalogue helpers, formatting, storage
│       ├── providers/       cart, session sync, React Query, toasts
│       ├── i18n/ messages/  next-intl routing and the ar / en copy
├── docker/
│   ├── Dockerfile.backend   multi-stage, production dependencies only, non-root, healthcheck
│   ├── Dockerfile.frontend  multi-stage, Next standalone output, non-root, healthcheck
│   └── setup-env.mjs        creates the .env files with random secrets
├── docker-compose.yml       db + api + web
├── .env.example             settings for Docker (copy to .env)
├── .dockerignore  .gitignore
```

## Run everything in Docker

```bash
node docker/setup-env.mjs   # once: writes .env with random secrets and an admin password
docker compose up --build
```

- Website: http://localhost:3000 (Arabic at `/ar`, English at `/en`)
- API docs: http://localhost:4000/api/docs, health: http://localhost:4000/api/health
- On start the API applies migrations and seeds 4 products, 27 governorate shipping rates and the admin user from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env`.
- Data lives in the `pgdata` and `uploads` volumes. `docker compose down` stops everything, `down -v` also wipes them.

Every secret comes from `.env` (git-ignored). Compose refuses to start and names the variable if one is missing. Nothing secret is written in the compose file, the Dockerfiles or the source.

## Develop with hot reload

```bash
node docker/setup-env.mjs                 # .env, backend/.env, frontend/.env.local (never overwrites)
docker compose up -d db                   # PostgreSQL only
cd backend  && npm install && npx prisma migrate deploy && npm run seed && npm run start:dev   # API on :4000
cd frontend && npm install && npm run dev                                                      # website on :3000
```

| In | Command | What it does |
|---|---|---|
| backend | `npm run build` / `npm start` | compile and run the API |
| backend | `npm test` | unit + e2e tests. The e2e suites write to the database (they change stock), so point `DATABASE_URL` at a separate, migrated and seeded test database |
| frontend | `npm run build` / `npm start` | production build and server |
| frontend | `npm run lint` | ESLint |

## Configuration

| File | Used by | Holds |
|---|---|---|
| `.env` | docker compose | DB password, JWT + next-auth secrets, admin login, site URL, WhatsApp settings |
| `backend/.env` | API outside Docker | `DATABASE_URL`, `JWT_SECRET`, admin login, upload folder, WhatsApp settings |
| `frontend/.env.local` | website outside Docker | `API_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, optional contact details |

Each has a committed `*.env.example` with placeholders only.

## How it works

**API.** Prices are whole EGP integers and there is no discount or compare-at field. Stock is decremented atomically inside the order transaction, so concurrent orders cannot oversell. Cancelling restores stock, and orders move only through valid steps: pending → confirmed → shipped → delivered, or cancelled. Customers can cancel only pending orders. Cash on delivery is the only payment method. The `PaymentProvider` interface is where a gateway such as Paymob would plug in.

All errors leave through one exception filter. It returns Nest's `{ statusCode, message, error }` shape and maps known database errors: duplicates become 409, missing records 404. Every request is logged with its status and duration. Shipping rates are cached in memory and refreshed when an admin changes one. Public rate and payment-method responses carry `Cache-Control`.

**Website.** Server components fetch through `src/lib/api.ts` (the service layer), and the catalogue is cached per request and revalidated every 30 seconds. The cart lives in the browser and syncs to the saved server cart (`/api/cart`) when the customer signs in. The search panel and cart drawer are only downloaded when first opened.

**Admin.** Sign in with the seeded admin account and an **Admin** link appears in the menu:
- **Overview**: today's orders, pending orders, delivered revenue, low stock and the WhatsApp log.
- **Orders**: filter by status and move orders along.
- **Products**: create, edit, hide, change stock per size and colour, add variants and upload photos (JPG, PNG or WebP up to 5 MB, served from `/uploads`).

**WhatsApp order messages** (`WHATSAPP_MODE`):
- `log` (default): written to the database only.
- `off`: nothing is sent or written.
- `cloud`: sent through the Meta WhatsApp Cloud API. Needs `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and approved templates named `order_received`, `order_confirmed`, `order_shipped`, `order_delivered` and `order_cancelled`. Each template takes two variables: customer name and order number.

A failed send never blocks an order.

## Endpoints

| Area | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Products | `GET /api/products?category&q&size&color&minPrice&maxPrice&sort&page&pageSize`, `GET /api/products/:slug` |
| Cart | `GET /api/cart`, `PUT /api/cart/items`, `DELETE /api/cart/items/:variantId` |
| Orders | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/cancel` |
| Shipping / payments | `GET /api/shipping/rates`, `GET /api/payments/methods` |
| Admin | `GET /api/admin/stats`, `GET /api/admin/notifications`, `POST /api/admin/uploads`, products CRUD, `POST /api/admin/products/:id/variants`, `PATCH /api/admin/variants/:id/stock`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`, `PUT/DELETE /api/admin/shipping` |

## Not supported by the API yet

The storefront does not fake these:
- **Coupons and discounts.** There are none, which matches the no-discount pricing policy.
- **Product reviews.** The product page says reviews are not open yet.
- **Wishlist, recently viewed and saved addresses.** These are kept in the browser, per device.
- **Password reset and profile editing.** Customers are sent to support.
- **Online payments** (Paymob), newsletter sign-up, guest checkout and order emails.
