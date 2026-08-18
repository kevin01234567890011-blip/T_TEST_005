# MiniShop — Next.js + Supabase e-commerce

A small full-stack e-commerce application implemented only for the requested scope.

## Stack

- Next.js 16.2.12 App Router
- React 19.2.0 + TypeScript 7.0.2
- Tailwind CSS 4.3.3
- Supabase PostgreSQL + Supabase Auth
- `@supabase/ssr` + `@supabase/supabase-js`
- React Hook Form + Zod
- Vercel/GitHub compatible

## Environment

Copy `.env.example` to `.env.local` and set:

```text
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

No credentials are stored in the repository.

## Database assumptions

The application expects the supplied Supabase schema and its existing `products` rows to already exist. It does not seed or hardcode products.

For authorization to work, the supplied database/RLS policies must allow:

- public reads from `products`
- authenticated users to read/update their own `profiles`
- authenticated customers to read their own `orders` and `order_items`
- authenticated customers to insert their own `orders` and `order_items`
- authenticated customers to update/cancel their own pending orders
- authenticated admins to read/update all required admin records

The predefined ADMIN account should already exist in `profiles` as specified by the database setup.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run start
```

## Routes

- `/` — product store
- `/product/[id]` — product detail
- `/login` — customer registration/login
- `/user/[id]` — own profile (`/user/me` is the application link)
- `/orders` — current user's orders
- `/checkout` — authenticated checkout
- `/admin` — ADMIN-only dashboard

The cart is stored in the `shop_cart` browser cookie and has no database table.
