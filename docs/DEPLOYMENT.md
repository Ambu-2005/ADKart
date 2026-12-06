# ADKart Setup & Production Deployment Guide

## 1. MongoDB Atlas Setup
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with `readWriteAnyDatabase` (or `readWrite` on the `adkart` database).
3. Under **Network Access**, add your development IP (or `0.0.0.0/0` for cloud PaaS deployments).
4. Copy the connection string (`mongodb+srv://...`) into `server/.env` as `MONGO_URI`.

## 2. Razorpay Sandbox Setup
1. Sign in to the [Razorpay Dashboard](https://dashboard.razorpay.com/) and switch to **Test Mode**.
2. Generate Test API Keys (`Key ID` starting with `rzp_test_` and `Key Secret`).
3. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env`, and `VITE_RAZORPAY_KEY_ID` in `client/.env`.

## 3. Local Development Commands
```bash
# Install dependencies
npm --prefix server install
npm --prefix client install

# Copy environment templates
cp server/.env.example server/.env
cp client/.env.example client/.env

# Seed 9 categories, 36 sample products, and demo accounts
npm --prefix server run seed

# Run backend (http://localhost:5000) and frontend (http://localhost:5173)
npm --prefix server run dev
npm --prefix client run dev

# Run backend test suite & frontend production build
npm --prefix server test
npm --prefix client run build
```

## 4. Production Deployment
### Backend (Render / Railway / Fly.io / VPS)
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Required env vars: `NODE_ENV=production`, `PORT=5000`, `MONGO_URI`, `JWT_SECRET` (min 32 random chars), `CLIENT_URL=https://adkart-store.onrender.com` (comma-separated if multiple HTTPS origins, no trailing slash needed), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `AI_CHAT_ENABLED=true`, `AI_MAX_HISTORY=12`, `AI_REQUEST_TIMEOUT_MS=30000`.
- Note on Voice Shopping: Browser `SpeechRecognition` requires HTTPS (or `http://localhost` during local development) and user microphone permission.

### Frontend (Render Static Site / Vercel / Netlify / Cloudflare Pages)
- Root directory: `client`
- Build command: `npm install && npm run build`
- Publish / Output directory: `dist`
- Required env vars: `VITE_API_URL=https://adkart-api.onrender.com/api/v1`, `VITE_RAZORPAY_KEY_ID=rzp_test_...`
- Ensure SPA fallback rewrites (`/* -> /index.html`) are enabled on your host.
