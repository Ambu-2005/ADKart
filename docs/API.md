# ADKart REST API Documentation (`/api/v1`)

Base URL (local development): `http://localhost:5000/api/v1`

Authentication uses Bearer JWT (`Authorization: Bearer <token>`) or HTTP-only cookie (`adkart_token`).

---

## 1. Health
- `GET /health` — Returns service status, environment, database connection state, and timestamp.

## 2. Authentication (`/auth`)
- `POST /auth/register` — Register a customer (`name`, `email`, `password`, optional `phone`).
- `POST /auth/login` — Authenticate with `email` and `password`. Returns `token` + `user`.
- `POST /auth/logout` — Clears auth cookie.
- `GET /auth/me` *(Protected)* — Returns authenticated user profile + `defaultAddress`.
- `PATCH /auth/profile` *(Protected)* — Update `name` and `phone`.
- `PATCH /auth/password` *(Protected)* — Update password (`currentPassword`, `newPassword`).
- `POST /auth/forgot-password` — Generate SHA-256-hashed 15-minute password reset token (`email`).
- `POST /auth/reset-password` — Verify reset `token` and set `newPassword`.

## 3. Categories (`/categories`)
- `GET /categories` — List active categories sorted by `displayOrder`. Optional `?includeProductCounts=true`.
- `GET /categories/:slug` — Fetch single active category by slug.

## 4. Products & Reviews (`/products`, `/reviews`)
- `GET /products` — Filterable catalog search.
  - Query params: `q`, `category` (slug or ID), `brand`, `minPrice`, `maxPrice`, `minRating`, `featured`, `trending`, `specialOffer`, `inStock`, `sort` (`bestselling|price_asc|price_desc|rating|discount|newest`), `page`, `limit`.
- `GET /products/suggestions` — Autocomplete suggestions (`?q=...&category=...`).
- `GET /products/recently-viewed` *(Protected)* — Customer's up to 12 recently viewed products.
- `GET /products/:slugOrId` *(Optional Auth)* — Product detail, reviews, related products; records `recentlyViewed` when authenticated.
- `GET /products/:productId/reviews` — Product reviews and 1–5 star rating distribution.
- `POST /products/:productId/reviews` *(Protected)* — Create or update user's review (`rating`, `title`, `comment`). Automatically verifies purchase history.
- `DELETE /reviews/:id` *(Protected: Author or Admin)* — Delete review and recalculate product rating.

## 5. Shopping Kart (`/cart`) *(Protected)*
- `GET /cart` — Live server-calculated cart items, MRP total, discounts, shipping fee, and total payable.
- `POST /cart/items` — Add product (`productId`, `quantity`) with server-side stock validation.
- `PATCH /cart/items/:productId` — Update quantity (`0` removes item) with stock check.
- `DELETE /cart/items/:productId` — Remove item.
- `DELETE /cart` — Clear entire cart.

## 6. Wishlist (`/wishlist`) *(Protected)*
- `GET /wishlist` — List saved wishlist products.
- `POST /wishlist/:productId` — Add product to wishlist.
- `DELETE /wishlist/:productId` — Remove product from wishlist.
- `POST /wishlist/:productId/move-to-cart` — Move item into Kart with stock validation.

## 7. Addresses (`/addresses`) *(Protected)*
- `GET /addresses` — List user's saved addresses.
- `POST /addresses` — Create address (`fullName`, `phone`, `pincode`, `addressLine1`, `city`, `state`, `addressType`, `isDefault`).
- `PATCH /addresses/:id` — Update address.
- `PATCH /addresses/:id/default` — Set address as default.
- `DELETE /addresses/:id` — Delete address.

## 8. Orders (`/orders`) *(Protected)*
- `POST /orders/cod` — Place Cash on Delivery order (`{ addressId }`) with server-side price calculation and atomic stock decrement.
- `GET /orders/my` — List customer's orders newest first.
- `GET /orders/:id` — Get order details and status history (owner or admin).
- `PATCH /orders/:id/cancel` — Cancel `Placed`/`Confirmed` order and restore inventory atomically.

## 9. Payments (`/payments`) *(Protected + Payment Rate Limiter)*
- `POST /payments/razorpay/order` — Create Razorpay sandbox order from server-computed cart total (`{ addressId }`).
- `POST /payments/razorpay/verify` — Verify `razorpay_order_id|razorpay_payment_id` HMAC-SHA256 signature (`razorpay_signature`) before creating confirmed paid order.

## 10. Admin (`/admin`) *(Protected + `role === 'admin'`)*
- `GET /admin/analytics` — Total customers, products, orders, revenue, paid revenue, low-stock alerts, status breakdown, recent orders.
- `GET /admin/products` — List/search all products (`?q=...&lowStock=true`).
- `POST /admin/products` — Create product.
- `PATCH /admin/products/:id` — Update product details or inventory stock.
- `DELETE /admin/products/:id` — Delete product.
- `GET /admin/categories`, `POST /admin/categories`, `PATCH /admin/categories/:id`, `DELETE /admin/categories/:id`
- `GET /admin/orders` — List all orders (`?status=...`).
- `PATCH /admin/orders/:id/status` — Advance/update order status (`Placed`, `Confirmed`, `Packed`, `Shipped`, `Out for Delivery`, `Delivered`, `Cancelled`).
- `GET /admin/customers` — List customers with aggregated order count and total spend.
- `PATCH /admin/customers/:id/status` — Activate or suspend customer account.

## 11. AI Shopping Agent (`/ai` and `/v1/ai`) *(Rate-limited via `aiLimiter`)*
- `GET /ai/status` — Public AI health/language capabilities (exposes 7 supported Indian languages and fallback/SDK mode, never API keys).
- `POST /ai/chat` *(Optional Auth)* — Conversational Gemini AI agent with allowlisted MongoDB function calling, multilingual detection (`en-IN`, `hi-IN`, `kn-IN`, `te-IN`, `ta-IN`, `ml-IN`, `mr-IN`), product cards, comparisons, cart action confirmation proposals, and persisted conversation history for signed-in users.
- `POST /ai/product-search` *(Optional Auth)* — Natural language and filtered product search against MongoDB.
- `POST /ai/recommendations` *(Optional Auth)* — Budget, use-case, and rating-ranked product recommendations.
- `POST /ai/compare` *(Optional Auth)* — Side-by-side comparison across 2–4 real ADKart products using live database specifications.
- `GET /ai/history`, `GET /ai/history/:id`, `PATCH /ai/history/:id`, `DELETE /ai/history/:id` *(Protected)* — Owner-scoped conversation history management and renaming.
- `POST /ai/feedback` *(Optional Auth)* — Thumbs up/down ratings and optional comment logging.
- `GET /v1/admin/ai-analytics` *(Protected + `role === 'admin'`)* — Conversation counts, daily breakdown, popular questions, top categories/products, unanswered queries, feedback totals, failure/fallback counts, and API latency stats.
