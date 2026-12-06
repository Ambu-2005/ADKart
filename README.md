<p align="center">
  <img src="client/public/adkart-logo.png" alt="ADKart — Everything You Need, Online" width="400" />
</p>

# ADKart — Full-Stack AI-Powered E-Commerce Marketplace

**Tagline:** *Everything You Need, Online.*

ADKart is an  full-stack MERN e-commerce marketplace featuring **30 shopping categories**, an **AI Shopping Agent** powered by **Google Gemini (`@google/genai`)**, **7-language Indian multilingual & voice shopping**, verified Razorpay & COD checkout, real-time order tracking, and a role-protected Admin Console.

---

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Axios, Lucide Icons, Web Speech API (`SpeechRecognition` & `SpeechSynthesis`)
- **Backend:** Node.js, Express.js, Mongoose, Google Gemini SDK (`@google/genai`), JWT, `bcryptjs`, Helmet, Express Rate Limit, Express Validator, Razorpay
- **Database:** MongoDB Atlas (`adkart`)

---

## Key Features Implemented

### 1. Marketplace & 30-Department Catalog
- **Navigation & Discovery:** Two-tier sticky navbar with uploaded ADKart brand logo, responsive Mega Menu, All 30 Categories directory (`/categories`), dedicated department landing pages (`/category/:slug`) with banners and subcategory chips, live autocomplete search, delivery pincode selector, and mobile category/filter drawers.
- **30 Main Categories + Subcategories:** Covers Electronics, Fashion, Home and Kitchen, Grocery, Beauty, Books, Sports, Toys, Accessories, Computers and Accessories, Home Appliances, Furniture, Baby and Kids, Health and Wellness, Pet Supplies, Automotive, Travel and Luggage, Jewellery, Musical Instruments, Industrial and Scientific, Garden and Outdoor, Office Products, Gaming, Home Improvement, Art and Craft, Handicrafts, Food and Gourmet, Smart Home, Educational Products, and Musical and Entertainment Collectibles.
- **Homepage Shelves:** Hero carousel, Shop by Category grid, Trending Departments, Best Sellers, Today’s Deals, New Arrivals, Recommended For You, Popular Brands, Recently Viewed products, and Quick View modals.
- **Shopping & Checkout:** Guest + authenticated Kart & Wishlist synchronization, Address Book, verified product reviews, Cash on Delivery (COD) & Razorpay sandbox checkout with server-side price/stock validation, Order History, and Tracking Timeline.

### 2. ADKart AI Shopping Agent (Gemini + Voice + Multilingual)
- **Gemini Function Calling (`@google/genai`):** Configurable backend AI service (`gemini-3.5-flash-lite` default with automatic model failover and database-backed fallback) executing 10 allowlisted MongoDB & store tools (`searchProducts`, `getProductDetails`, `getCategoryProducts`, `getRecommendations`, `compareProducts`, `getMyCart`, `getMyOrders`, `getOrderStatus`, `getStorePolicies`, `proposeCartAction`).
- **Smart Search, Recommendations & Comparisons:** Budget/use-case product matching (e.g., laptops under ₹50,000 for coding) with interactive product cards and side-by-side comparison tables rendered strictly from database specifications.
- **7 Indian Languages:** Native support and script detection for **English (`en-IN`)**, **Hindi (`hi-IN`)**, **Kannada (`kn-IN`)**, **Telugu (`te-IN`)**, **Tamil (`ta-IN`)**, **Malayalam (`ml-IN`)**, and **Marathi (`mr-IN`)**.
- **Voice Shopping & Speech Output:** Microphone speech-to-text input, live transcript display, error/permission fallback, browser `SpeechSynthesis` voice playback with Pause/Resume/Stop and voice selector, plus a modular `voiceLiveAdapter` interface prepared for future Gemini Live integration.
- **Smart Cart Confirmation, Orders & Support:** Requires explicit user confirmation before adding/updating cart items, restricts order tracking to verified JWT owners, answers shipping/returns/refund/cancellation/payment FAQs from grounded policies, and supports support escalation.
- **Saved Chat History & Feedback:** Persistent MongoDB conversations (view, rename, delete) for signed-in shoppers, temporary guest chat mode, and thumbs-up/down response feedback.

### 3. Admin Console (`/admin`)
- **Analytics & AI Insights:** Store revenue, orders, low-stock alerts, and dedicated **AI Shopping Analytics (`/admin/ai-analytics`)** showing total/daily conversations, popular questions, top categories/products, unanswered queries, feedback metrics, failures/fallbacks, and API latency.
- **Catalog & Order Management:** Add/edit/reorder/deactivate categories and subcategories with dependency checks, product & multi-image/stock management, order status updates, and customer account controls.

### 4. Security Architecture
- `bcryptjs` password hashing (supporting both `passwordHash` and legacy records safely), JWT auth (`protect`, `optionalAuth`, `authorize('admin')`), Helmet security headers, CORS origin allowlist, `apiLimiter` / `authLimiter` / `paymentLimiter` / `aiLimiter`, `express-validator` request validation, prompt-injection sanitization for untrusted catalog descriptions, strict order/history ownership checks, HMAC-SHA256 Razorpay verification, and zero API key exposure to the browser.

---

## Quick Start

1. **Configure Environment Variables:**
   Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then set:
   - `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (and `VITE_RAZORPAY_KEY_ID` in `client/.env`)
   - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `AI_CHAT_ENABLED=true`, `AI_MAX_HISTORY=12`, `AI_REQUEST_TIMEOUT_MS=30000`

2. **Install Dependencies:**
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```

3. **Seed Catalog & Categories (Idempotent):**
   ```bash
   npm --prefix server run seed
   ```

4. **Start Backend & Frontend:**
   ```bash
   npm --prefix server run dev
   npm --prefix client run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/v1` (AI routes also aliased at `/api/ai`)

5. **Run Tests & Production Build:**
   ```bash
   npm --prefix server test
   npm --prefix client run build
   ```

---

## Production Deployment (Render)

- **Frontend URL:** `https://adkart-store.onrender.com`
- **Backend URL:** `https://adkart-api.onrender.com` (API base: `https://adkart-api.onrender.com/api/v1`)

### Backend Web Service (`server`)
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start` *(runs `node src/server.js` using Render's injected `PORT`)*
- **Required Environment Variables:**
  - `NODE_ENV=production`
  - `MONGO_URI=<your MongoDB Atlas connection string>`
  - `JWT_SECRET=<minimum 32-character random production secret>`
  - `CLIENT_URL=https://adkart-store.onrender.com`
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
  - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `AI_CHAT_ENABLED=true`

### Frontend Static Site (`client`)
- **Root Directory:** `client`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Rewrite Rule:** `/*` -> `/index.html` *(Rewrite)*
- **Required Environment Variables:**
  - `VITE_API_URL=https://adkart-api.onrender.com/api/v1`
  - `VITE_RAZORPAY_KEY_ID=<your Razorpay key id>`

---

## Documentation
- [API Documentation](docs/API.md)
- [Database Schemas](docs/SCHEMAS.md)
- [Setup & Deployment Guide](docs/DEPLOYMENT.md)
- [QA Testing Report](docs/TESTING_REPORT.md)
