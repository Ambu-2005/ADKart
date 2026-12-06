# ADKart — Full-Stack E-Commerce Marketplace

**Tagline:** *Everything You Need, One Kart Away.*

ADKart is an Amazon-inspired, full-stack MERN e-commerce marketplace featuring product discovery, faceted search, cart & wishlist management, address book, Cash on Delivery & Razorpay sandbox checkout, order tracking, and a role-protected Admin Dashboard.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Helmet, Express Rate Limit, Express Validator, Razorpay
- **Database:** MongoDB Atlas

## Features Implemented
- **Homepage:** Two-tier sticky navbar, ADKart SVG branding, category-scoped search with live suggestions, delivery pincode selector, account menu, live cart & wishlist badges, hero carousel, 9-department bento grid, Featured / Best Sellers / Trending / Special Offers / Recently Viewed shelves, and multi-column footer.
- **Customer Experience:** JWT auth (register, login, logout, profile & password management), browse/search with category, price, rating, brand & stock filters, sorting & pagination, Product Detail Page with multi-image gallery & verified reviews, Cart, Wishlist, Saved Addresses, Checkout, Order Confirmation, Order History & Order Tracking timeline.
- **Admin Console (`/admin`):** Role-protected analytics (customers, products, orders, revenue, low-stock alerts), product & inventory CRUD, category management, order status updates, and customer account status controls.
- **Security:** `bcryptjs` password hashing, JWT authentication, RBAC (`protect` / `authorize('admin')`), Helmet headers, CORS allowlist, API/Auth/Payment rate limiting, `express-validator` input validation, server-side pricing & atomic stock locking, and HMAC-SHA256 Razorpay payment signature verification.

## Quick Start
1. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then set your `MONGO_URI`, `JWT_SECRET`, and Razorpay test keys.
2. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
3. Seed sample catalog (9 categories, 36 products):
   ```bash
   npm --prefix server run seed
   ```
4. Start development servers:
   ```bash
   npm --prefix server run dev
   npm --prefix client run dev
   ```

## Documentation
- [API Documentation](docs/API.md)
- [Database Schemas](docs/SCHEMAS.md)
- [Setup & Deployment Guide](docs/DEPLOYMENT.md)
- [QA Testing Report](docs/TESTING_REPORT.md)
