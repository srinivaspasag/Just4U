# Microservices — Migration Plan

## Current State

The app uses **Supabase** directly for all backend operations (auth, database, storage, realtime). These 10 microservices are scaffolded but **not yet deployed**:

| Service | Purpose | Tech |
|---------|---------|------|
| auth-service | JWT auth, bcrypt password hashing | Express + TypeScript |
| cart-service | Cart management with caching | Express + Redis |
| order-service | Order processing + fulfillment | Express + TypeScript |
| product-service | Product catalog with caching | Express + Redis |
| payment-service | Razorpay integration | Express + TypeScript |
| notification-service | Push notifications | Express + TypeScript |
| storage-service | File/image storage | Express + TypeScript |
| review-service | Product reviews + ratings | Express + TypeScript |
| coupon-service | Coupons + discount codes | Express + TypeScript |
| wishlist-service | User wishlists | Express + TypeScript |

## Architecture

```
Mobile App (React Native / Expo)
  |
  v
api/ layer (abstraction)
  |
  +-- Today: Supabase direct calls
  +-- Future: HTTP calls to microservices
        |
        v
  API Gateway (future)
    +-- Rate limiting, auth, routing
    |
    v
  Microservices (Express + Docker)
    +-- Can swap Postgres for any DB
    +-- Can scale services independently
    +-- Can add Redis caching per service
```

## Migration Path

The `api/` directory in the app root is the bridge layer. Each file wraps Supabase queries today. When microservices are deployed:

1. Deploy services behind an API gateway
2. Update `api/client.ts` to export an HTTP client instead of Supabase
3. Update each `api/*.ts` file to call HTTP endpoints instead of `supabase.from()`
4. Zero changes needed in screens, contexts, or components

Example — `api/products.ts` today:
```ts
const { data } = await supabase.from('products').select('*').eq('id', id);
```

After migration:
```ts
const { data } = await apiClient.get(`/products/${id}`);
```

## When to Migrate

- When you need independent scaling per service
- When you want to swap the database (Postgres -> MongoDB, etc.)
- When you need service-level caching (Redis is already scaffolded in cart + product services)
- When you need stricter API rate limiting or access control
