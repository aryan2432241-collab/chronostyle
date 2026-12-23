# 👓 chronostyle - Affordable Eyewear Platform

**chronostyle** is a modern, full-stack e-commerce platform for affordable eyewear. It features a sleek, responsive frontend built with React and a robust backend powered by Node.js and Express, integrated with Firebase for authentication/database and Razorpay for payments.

---

## 🛠️ Tech Stack

**Frontend:**
- **React** (Vite)
- **Tailwind CSS** (Styling)
- **Framer Motion** (Animations)
- **React Router** (Navigation)
- **Lucide React** (Icons)

**Backend:**
- **Node.js & Express**
- **Firebase Admin SDK** (Auth & Firestore)
- **Razorpay** (Payment Gateway)
- **Nodemailer** (Email Notifications)
- **PDFKit** (Invoice Generation)

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** v18+ installed.
- **Firebase Project** set up (Authentication & Firestore enabled).
- **Razorpay Account** (Test mode keys).

### 1. Installation
Clone the repository and install dependencies for both frontend and backend:

```bash
git clone <repository-url>
cd chronostyle
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory. You can use `.env.example` as a template.

**Required Variables:**

```env
# Frontend (Vite)
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_RAZORPAY_KEY_ID=...

# Backend
PORT=5000
FIREBASE_SERVICE_ACCOUNT_KEY=... # JSON string of service account
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
EMAIL_USER=... # For Nodemailer
EMAIL_PASS=...
ADMIN_EMAIL=...
JWT_SECRET=...
CLIENT_URL=http://localhost:5173
```

### 3. Run Locally

**Start Backend:**
Open a terminal and run:
```bash
npm run server
```
*Runs on `http://localhost:5000`*

**Start Frontend:**
Open a second terminal and run:
```bash
npm run dev
```
*Runs on `http://localhost:5173`*

---

## 🌐 Deployment Guide

This project is a monorepo. You must deploy the **Frontend** and **Backend** separately.

### 1. Backend Deployment (Render / Railway)
The backend provides the API and handles database interactions.

1.  **Create a Web Service** on Render or Railway.
2.  **Connect Repository:** Link your GitHub repo.
3.  **Build Command:** `npm install && npm run build:backend`
4.  **Start Command:** `npm run start:backend`
5.  **Environment Variables:** Add all backend variables from your `.env` file (excluding `VITE_` variables).
    - *Note:* For `FIREBASE_SERVICE_ACCOUNT_KEY`, ensure the JSON string is correctly formatted without line breaks if the platform requires it.
6.  **Deploy:** Once live, copy your backend URL (e.g., `https://chronostyle-api.onrender.com`).

### 2. Frontend Deployment (Vercel / Netlify)
The frontend serves the user interface.

1.  **Create a New Site** on Vercel or Netlify.
2.  **Connect Repository:** Link your GitHub repo.
3.  **Build Settings:**
    - **Build Command:** `npm run build`
    - **Output Directory:** `dist`
4.  **Environment Variables:** Add all `VITE_` variables from your `.env` file.
    - **Crucial:** Update `VITE_API_URL` to your **deployed backend URL** (e.g., `https://chronostyle-api.onrender.com/api`).
5.  **Deploy:** Your site is now live!

---

## 👑 Admin & Management Guide

chronostyle includes a hidden Admin Dashboard for managing the store.

### 1. How to Access Admin Panel
By default, all new users are "Customers". To become an Admin:

1.  **Register:** Sign up as a normal user on your deployed (or local) site.
2.  **Access Database:** Go to your **Firebase Console > Firestore Database**.
3.  **Find User:** Locate your user document in the `users` collection.
4.  **Update Role:** Change the `role` field from `"user"` to `"admin"`.
5.  **Refresh:** Reload the website. You will now see the **"Admin Panel"** link in the profile menu or footer.

### 2. Admin Features
- **Dashboard Overview:** View total revenue, recent orders, and active user counts.
- **Order Management:**
    - View all customer orders.
    - Update order status (Pending → Shipped → Delivered).
    - Download Tax Invoices for orders.
- **Product Management:**
    - Add, edit, or delete eyewear products.
    - Manage stock status and pricing.
- **User Management:**
    - View registered users.
    - Ban/Unban users to restrict access.
    - Promote other users to Admin.
- **System Controls:**
    - **Maintenance Mode:** Temporarily disable the public site for updates.
    - **Checkout Toggle:** Disable payments during high load or inventory checks.

### 3. Managing Refunds
1.  Navigate to **"Refund Requests"** in the Admin Panel.
2.  Review the customer’s reason for the refund.
3.  **Action:**
    - **Approve:**
        - *Online Payment:* Automatically refunded via Razorpay.
        - *COD:* Mark as approved; you must manually transfer funds.
    - **Reject:** Updates order status to "Refund Rejected".
    - *Note:* Once approved, online refunds cannot be reversed.

---

## ❓ Troubleshooting

**Q: Frontend shows a blank screen on deploy?**
- Check browser console. If you see `import.meta.env` errors, ensure you added all Environment Variables in your deployment settings (Netlify/Vercel).

**Q: Backend crashes with "Firebase Init Error"?**
- Your `FIREBASE_SERVICE_ACCOUNT_KEY` might be malformatted. Ensure it's a valid JSON string. If using Render, try removing newlines or wrapping it in quotes if necessary.

**Q: API requests fail with CORS errors?**
- Ensure your Backend `CLIENT_URL` or `CORS_ORIGIN` variable matches your Frontend URL (e.g., `https://your-chronostyle.netlify.app`).

**Q: Images are not loading?**
- Check if your Cloudinary or Firebase Storage bucket permissions allow public read access.

**Q: "Command not found" during build?**
- Ensure you are running `npm install` before build commands. For backend, use `npm run build:backend`.
