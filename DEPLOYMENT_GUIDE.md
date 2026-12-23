# Deployment Guide for chronostyle

This logical application consists of a **React Frontend** and a **Node.js/Express Backend**.
It is configured to act as a "Monolith" where the backend serves the frontend static files in production.

## 1. Prerequisites
- **Node.js** (v18 or v20 recommended)
- **Firebase Project**: You need a project with Firestore and Auth enabled.
- **SendGrid Account**: For sending automatic emails (replacing the previous mocked email system).
- **Razorpay Account**: For payment processing.

## 2. Environment Setup
1. Duplicate the `.env.example` file in the root directory and rename it to `.env`.
2. Fill in the required values:
   - **FIREBASE_***: Get these from your Firebase Console (Service Accounts).
   - **RAZORPAY_***: Get these from Razorpay Dashboard.
   - **SENDGRID_API_KEY**: Get this from SendGrid API Keys.
   - **VITE_API_URL**: Set this to your production URL (e.g. `https://chronostyle.onrender.com`).

## 3. Build for Production
Run the following commands in the root directory:

```bash
# 1. Install dependencies (Root + Backend)
npm install
cd backend && npm install && cd ..

# 2. Build Frontend and Backend
# This compiles React to /dist and TypeScript Backend to /dist/backend
npm run build
# (The backend build is included in the root 'server' script logic usually, but running explicitly is safer)
npm run build:backend
```

## 4. Deploying (Options)

### Option A: Monolith (Recommended for Render / DigitalOcean / Heroku)
In this mode, you deploy ONE server. The Node.js backend serves the API at `/api` and the React frontend at `/`.

1. **Start Command**: Use the following start command in your cloud provider:
   ```bash
   node --experimental-specifier-resolution=node dist/backend/server.js
   ```
   *Note: Ensure you set the environment variable `NODE_ENV=production`.*

   **Render Build Command**:
   ```bash
   npm install && npm run build:all
   ```
   - `dist/` (The frontend build)
   - `dist/backend/` (The backend build)
   - `package.json`
   - `node_modules`

### Option B: Split (Vercel + Render)
1. **Frontend**: Deploy the root directory to Vercel/Netlify.
   - Build Command: `npm run build`
   - Output Directory: `dist`
2. **Backend**: Deploy the `backend` directory to Render/Heroku.
   - You might need to adjust the `backend/package.json` to be the root if deploying purely from the backend folder.

## 5. Verification
After deployment, visit:
- `https://your-domain.com/` -> Should load the website.
- `https://your-domain.com/api/health` -> Should return "chronostyle API is Running".
- **Scheduler**: The email automation runs daily at **09:10 PM IST**. You can check the server logs around this time to verify execution.

## 6. Troubleshooting
- **Build Fails with "Cannot find module node-cron"**: This happens because the backend dependencies weren't installed in the root context. We have now added `node-cron` to the root `package.json` to fix this.
- **Runtime Crash "Missing parameter name at index 1: *"**: This is due to using Express v5, which changes wildcard syntax. We have downgraded the root `package.json` to Express v4 to match the backend code logic. Ensure `package.json` has `"express": "^4.x"`.
- **Scheduler says "Skipped: Email automation is disabled"**: The feature is enabled by default in code, but if your database has an old setting, you can enable it instantly by sending a POST request to `/api/admin/system/automation` with body `{"force": true}` (if you want to run it once) or update the settings in DB via POST `/api/admin/system/settings` with `{"emailAutomation": {"enabled": true}}`.
