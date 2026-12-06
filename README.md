 <p align="center">
  <img src="client/public/adkart-logo.png" alt="ADKart — Everything You Need, Online" width="400" />
</p>

# ADKart — Full-Stack AI-Powered E-Commerce Marketplace

**Tagline:** *Everything You Need, Online.*

<p align="center">
  <a href="https://adkart-store.onrender.com">🌐 Live Website</a> •
  <a href="https://adkart-api.onrender.com/api/v1/health">⚙️ Backend API</a> •
  <a href="https://github.com/Ambu-2005/ADKart">💻 GitHub Repository</a>
</p>

ADKart is a full-stack MERN e-commerce marketplace featuring **30 shopping categories**, an **AI Shopping Agent** powered by **Google Gemini (`@google/genai`)**, **7-language Indian multilingual and voice shopping**, Razorpay and Cash on Delivery checkout, real-time order tracking, and a role-protected Admin Console.

---

## 🌐 Live Project Deployment

| Component | Live URL |
|---|---|
| 🛒 Frontend Website | https://adkart-store.onrender.com |
| ⚙️ Backend Server | https://adkart-api.onrender.com |
| 💚 Backend Health Check | https://adkart-api.onrender.com/api/v1/health |
| 🔗 API Base URL | https://adkart-api.onrender.com/api/v1 |
| 💻 GitHub Repository | https://github.com/Ambu-2005/ADKart |

### 🚀 Explore ADKart

**Live Website:** https://adkart-store.onrender.com

**Backend Health Check:** https://adkart-api.onrender.com/api/v1/health

**Source Code:** https://github.com/Ambu-2005/ADKart

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Axios, Lucide Icons, Web Speech API (`SpeechRecognition` and `SpeechSynthesis`).
- **Backend:** Node.js, Express.js, Mongoose, Google Gemini SDK (`@google/genai`), JWT, `bcryptjs`, Helmet, Express Rate Limit, Express Validator, Razorpay.
- **Database:** MongoDB Atlas (`adkart`).
- **AI Integration:** Google Gemini API with function calling and database-backed product tools.
- **Payment Integration:** Razorpay and Cash on Delivery.
- **Deployment:** Render.
- **Version Control:** Git and GitHub.

---

## ✨ Key Features Implemented

### 1. Marketplace & 30-Department Catalog

- **Navigation and Discovery:** Two-tier sticky navbar with uploaded ADKart brand logo, responsive Mega Menu, All 30 Categories directory (`/categories`), dedicated department landing pages (`/category/:slug`) with banners and subcategory chips, live autocomplete search, delivery pincode selector, and mobile category/filter drawers.
- **30 Main Categories:** Electronics, Fashion, Home and Kitchen, Grocery, Beauty, Books, Sports, Toys, Accessories, Computers and Accessories, Home Appliances, Furniture, Baby and Kids, Health and Wellness, Pet Supplies, Automotive, Travel and Luggage, Jewellery, Musical Instruments, Industrial and Scientific, Garden and Outdoor, Office Products, Gaming, Home Improvement, Art and Craft, Handicrafts, Food and Gourmet, Smart Home, Educational Products, and Musical and Entertainment Collectibles.
- **Homepage Shelves:** Hero carousel, Shop by Category grid, Trending Departments, Best Sellers, Today's Deals, New Arrivals, Recommended For You, Popular Brands, Recently Viewed products, and Quick View modals.
- **Shopping and Checkout:** Guest and authenticated Cart and Wishlist synchronization, Address Book, verified product reviews, Cash on Delivery (COD) and Razorpay sandbox checkout with server-side price/stock validation, Order History, and Tracking Timeline.

### 2. ADKart AI Shopping Agent (Gemini + Voice + Multilingual)

- **Gemini Function Calling (`@google/genai`):** Configurable backend AI service (`gemini-3.5-flash-lite` default with automatic model failover and database-backed fallback) executing 10 allowlisted MongoDB and store tools:
  - `searchProducts`
  - `getProductDetails`
  - `getCategoryProducts`
  - `getRecommendations`
  - `compareProducts`
  - `getMyCart`
  - `getMyOrders`
  - `getOrderStatus`
  - `getStorePolicies`
  - `proposeCartAction`
- **Smart Search, Recommendations and Comparisons:** Budget/use-case product matching (e.g., laptops under ₹50,000 for coding) with interactive product cards and side-by-side comparison tables rendered from database specifications.
- **7 Indian Languages:** Native support and script detection for:
  - English (`en-IN`)
  - Hindi (`hi-IN`)
  - Kannada (`kn-IN`)
  - Telugu (`te-IN`)
  - Tamil (`ta-IN`)
  - Malayalam (`ml-IN`)
  - Marathi (`mr-IN`)
- **Voice Shopping and Speech Output:** Microphone speech-to-text input, live transcript display, error/permission fallback, browser `SpeechSynthesis` voice playback with Pause/Resume/Stop and voice selector, plus a modular `voiceLiveAdapter` interface prepared for future Gemini Live integration.
- **Smart Cart Confirmation, Orders and Support:** Requires explicit user confirmation before adding/updating cart items, restricts order tracking to verified JWT owners, answers shipping/returns/refund/cancellation/payment FAQs from grounded policies, and supports support escalation.
- **Saved Chat History and Feedback:** Persistent MongoDB conversations (view, rename, delete) for signed-in shoppers, temporary guest chat mode, and thumbs-up/down response feedback.

### 3. Admin Console (`/admin`)

- **Analytics and AI Insights:** Store revenue, orders, low-stock alerts, and dedicated AI Shopping Analytics (`/admin/ai-analytics`) showing total/daily conversations, popular questions, top categories/products, unanswered queries, feedback metrics, failures/fallbacks, and API latency.
- **Catalog and Order Management:** Add/edit/reorder/deactivate categories and subcategories with dependency checks, product and multi-image/stock management, order status updates, and customer account controls.

### 4. Security Architecture

- `bcryptjs` password hashing (supporting both `passwordHash` and legacy records safely).
- JWT authentication (`protect`, `optionalAuth`, `authorize('admin')`).
- Helmet security headers.
- CORS origin allowlist.
- `apiLimiter`, `authLimiter`, `paymentLimiter`, and `aiLimiter`.
- `express-validator` request validation.
- Prompt-injection sanitization for untrusted catalog descriptions.
- Strict order/history ownership checks.
- HMAC-SHA256 Razorpay verification.
- Zero API key exposure to the browser.

---

## 📁 Project Structure

```text
ADKart/
│
├── client/
│   ├── public/
│   │   └── images/
│   │       └── cadbury/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── assets/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── seed/
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── API.md
│   ├── SCHEMAS.md
│   ├── DEPLOYMENT.md
│   └── TESTING_REPORT.md
│
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start – Local Development

### 1. Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas account
- Git
- Google Gemini API key
- Razorpay account (for payment integration)

### 2. Clone Repository

```bash
git clone https://github.com/Ambu-2005/ADKart.git

cd ADKart
```

### 3. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`.

Configure the following variables.

**Backend (`server/.env`):**

```env
NODE_ENV=development
PORT=5000

MONGO_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_secure_jwt_secret

CLIENT_URL=http://localhost:5173

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
AI_CHAT_ENABLED=true
AI_MAX_HISTORY=12
AI_REQUEST_TIMEOUT_MS=30000
```

**Frontend (`client/.env`):**

```env
VITE_API_URL=http://localhost:5000/api/v1

VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

Never upload actual `.env` files, passwords, API keys, or database credentials to GitHub.

### 4. Install Dependencies

```bash
npm --prefix server install

npm --prefix client install
```

### 5. Seed Catalog and Categories

The seed process is designed to be idempotent.

```bash
npm --prefix server run seed
```

### 6. Start Backend and Frontend

Open two separate terminals.

**Terminal 1 – Backend:**

```bash
cd server

npm run dev
```

Backend URL:

`http://localhost:5000`

**Terminal 2 – Frontend:**

```bash
cd client

npm run dev
```

Frontend URL:

`http://localhost:5173`

API Base URL:

`http://localhost:5000/api/v1`

AI routes are also aliased at `/api/ai`.

### 7. Run Tests and Production Build

**Backend tests:**

```bash
npm --prefix server test
```

**Frontend production build:**

```bash
npm --prefix client run build
```

---

## ☁️ Production Deployment – Render

ADKart uses two separate Render services:

1. Frontend – Render Static Site.
2. Backend – Render Web Service.

### 1. Backend Web Service

**Service Name:** `adkart-api`

| Setting | Configuration |
|---|---|
| Service Type | Web Service |
| Root Directory | `server` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Runtime | Node.js |

**Production Environment Variables:**

```env
NODE_ENV=production

MONGO_URI=your_mongodb_atlas_connection_string

JWT_SECRET=your_secure_production_secret

CLIENT_URL=https://adkart-store.onrender.com

RAZORPAY_KEY_ID=your_razorpay_key_id

RAZORPAY_KEY_SECRET=your_razorpay_key_secret

GEMINI_API_KEY=your_gemini_api_key

GEMINI_MODEL=gemini-3.5-flash-lite

AI_CHAT_ENABLED=true
```

Render automatically provides the `PORT` environment variable.

**Backend URL:**

https://adkart-api.onrender.com

**Health Check:**

https://adkart-api.onrender.com/api/v1/health

### 2. Frontend Static Site

**Service Name:** `adkart-store`

| Setting | Configuration |
|---|---|
| Service Type | Static Site |
| Root Directory | `client` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

**Frontend Environment Variables:**

```env
VITE_API_URL=https://adkart-api.onrender.com/api/v1

VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

**Rewrite Rule:**

```text
Source: /*
Destination: /index.html
Action: Rewrite
```

**Live Website:**

https://adkart-store.onrender.com

### 3. MongoDB Atlas Configuration

- Database Provider: MongoDB Atlas.
- Database Name: `adkart`.
- Configure your database user and password.
- Add the appropriate Render outbound IP access configuration or use an appropriate network access policy.
- Verify that the backend connects successfully.

### 4. Verify Deployment

Check the following URLs after deployment:

| Test | URL |
|---|---|
| Frontend | https://adkart-store.onrender.com |
| Backend Health | https://adkart-api.onrender.com/api/v1/health |
| Products API | https://adkart-api.onrender.com/api/v1/products/home |

**Note:** Render free instances may spin down after inactivity, causing a delay on the first request.

---

## 📚 Documentation

- [API Documentation](docs/API.md)
- [Database Schemas](docs/SCHEMAS.md)
- [Setup and Deployment Guide](docs/DEPLOYMENT.md)
- [QA Testing Report](docs/TESTING_REPORT.md)

---

## 🔮 Future Enhancements

- Advanced AI-powered personalized shopping.
- Improved product recommendation engine.
- Enhanced multilingual voice interaction.
- Real-time delivery partner integration.
- Advanced sales forecasting and analytics.
- Mobile application integration.
- Production payment gateway activation.

---

## 👨‍💻 Developer

**Project:** ADKart – Full-Stack AI-Powered E-Commerce Marketplace

**Developer:** Ambadas Kamainor

**GitHub:** https://github.com/Ambu-2005

**Repository:** https://github.com/Ambu-2005/ADKart

---

## 📜 License

This project is developed for educational and portfolio purposes. All rights reserved by the respective owners of third-party assets and services.

---

<p align="center">
  <b>ADKart – Everything You Need, Online.</b>
  <br />
  Built with ❤️ using MERN Stack and Google Gemini AI.
  <br /><br />
  <a href="https://adkart-store.onrender.com">Visit ADKart</a>
</p>