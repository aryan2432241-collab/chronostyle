
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import PDFDocument from 'pdfkit';
import { generateAIResponse } from './services/deepseekClient.js';
import paymentRoutes from './routes/payment.routes.js';
import adminRoutes from './routes/admin.routes.js';
import addressRoutes from './routes/address.routes.js';
import orderRoutes from './routes/order.routes.js';
import emailRoutes from './routes/email.routes.js';
import contentRoutes from './routes/content.routes.js';
import couponRoutes from './routes/coupon.routes.js';
import './config/firebase.js';
import { ENV } from './config/env.js';
import {
  getAllProducts,
  getAllOrders,
  getSystemSettings,
  getUserOrders,
  getUserWishlist,
  setUserWishlist,
  getProductReviews,
  upsertReview
} from './services/db.js';
import { verifyEmailConnection } from './services/emailService.js';
import { initScheduler } from './services/schedulerService.js';
import { verifyUser, type AuthRequest } from './middleware/authMiddleware.js';
import { optionalAuth } from './middleware/optionalAuth.js';
import { maintenanceMiddleware } from './middleware/maintenanceMiddleware.js';

const PORT = parseInt(ENV.PORT) || 5000;
const app = express();

// Verify Email Connection on Startup
verifyEmailConnection();
initScheduler();

// Enable CORS for all origins (Simplest for production separation)
app.set('trust proxy', 1); // Trust first proxy (Render/Heroku load balancer)
app.use(cors());
app.use(express.json());

// Global Middleware
app.use(optionalAuth); // Populate req.user if token exists
app.use(maintenanceMiddleware); // Block non-admins if maintenance mode is ON

// --- ROUTES ---
app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/address', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/coupons', couponRoutes);
import userRoutes from './routes/user.routes.js';
app.use('/api/users', userRoutes);

// Public System Settings
app.get('/api/system/settings', async (req, res) => {
  try {
    const settings = await getSystemSettings();
    res.json(settings);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch system settings" });
  }
});

// Public Routes
app.get('/api/products', async (req, res) => {
  try {
    const products = await getAllProducts();
    res.json(products);
  } catch (e) {
    console.error("Error fetching products:", e);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

app.get('/api/products/:id', async (req, res) => {
  const products = await getAllProducts();
  const product = products.find(p => p.id === req.params.id);
  if (product) res.json(product);
  else res.status(404).json({ message: 'Product not found' });
});

app.get('/api/products/:id/reviews', async (req, res) => {
  try {
    const productId = req.params.id;
    const reviews = await getProductReviews(productId);
    res.json(reviews);
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

app.post('/api/products/:id/reviews', verifyUser, async (req, res) => {
  try {
    const productId = req.params.id;
    const authReq = req as AuthRequest;
    const user = authReq.user;

    if (!user?.uid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { rating, comment } = req.body as { rating?: number; comment?: string };

    if (!rating || rating < 1 || rating > 5 || !comment || !comment.trim()) {
      return res.status(400).json({ message: 'Invalid review payload' });
    }

    const orders = await getUserOrders(user.uid);
    const hasPurchased = orders.some(order =>
      Array.isArray(order.items) &&
      order.items.some((item: any) => item.id === productId)
    );

    await upsertReview(
      productId,
      user.uid,
      user.email || 'Customer',
      rating,
      comment.trim(),
      hasPurchased
    );

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ message: 'Failed to submit review' });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await getAllOrders();
    res.json(orders);
  } catch (e) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

app.get('/api/wishlist', verifyUser, async (req, res) => {
  try {
    const authReq = req as AuthRequest;
    const user = authReq.user;

    if (!user?.uid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const productIds = await getUserWishlist(user.uid);
    if (productIds.length === 0) {
      return res.json([]);
    }

    const products = await getAllProducts();
    const wishlistProducts = products.filter(p => productIds.includes(p.id));
    res.json(wishlistProducts);
  } catch (e) {
    res.status(500).json({ message: 'Failed to fetch wishlist' });
  }
});

app.post('/api/wishlist/toggle', verifyUser, async (req, res) => {
  try {
    const authReq = req as AuthRequest;
    const user = authReq.user;

    if (!user?.uid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { productId } = req.body as { productId?: string };

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const current = await getUserWishlist(user.uid);
    const exists = current.includes(productId);
    const updated = exists ? current.filter(id => id !== productId) : [...current, productId];

    await setUserWishlist(user.uid, updated);

    res.json({ success: true, productIds: updated });
  } catch (e) {
    res.status(500).json({ message: 'Failed to update wishlist' });
  }
});

app.get('/api/config', async (req, res) => {
  try {
    const config = await getSystemSettings();
    res.json(config);
  } catch (e) {
    res.json({ maintenanceMode: false });
  }
});

// AI Chat
app.post('/api/chat', async (req, res) => {
  const { message, context } = req.body;
  try {
    const config = await getSystemSettings();
    if (!config.aiEnabled) {
      return res.json({ reply: "AI Assistant is currently offline." });
    }
    const reply = await generateAIResponse(message, context || 'general');
    res.json({ reply: reply || "I'm having trouble connecting right now." });
  } catch (error) {
    res.json({ reply: "System busy. Please try again." });
  }
});

// PDF Cert Gen
app.post('/api/certificate', async (req, res) => {
  const { name, certId } = req.body;
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=OptiStyle_Certificate_${certId}.pdf`);
  doc.pipe(res);
  doc.fontSize(20).text('OptiStyle Vision Certificate', { align: 'center' });
  doc.fontSize(12).text(`Name: ${name}`);
  doc.text(`Ref: ${certId}`);
  doc.end();
});

// Health Check
app.get('/api/health', (req, res) => {
  res.send('OptiStyle API is Running');
});

// Serve Static Frontend (Production Only)
const __dirname = path.resolve();
if (process.env.NODE_ENV === 'production' || process.env.SERVE_STATIC === 'true') {
  const distPath = path.join(__dirname, 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
    console.log(`📂 [Server] Serving static files from ${distPath}`);
  } else {
    // Fallback if dist doesn't exist (e.g. backend-only deploy)
    app.get('/', (req, res) => res.send('OptiStyle API Running (Frontend not built)'));
  }
} else {
  app.get('/', (req, res) => {
    res.send('OptiStyle API is Running (Dev Mode)');
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running on port ${PORT}`);
});

