import express from 'express';
import { 
  getCoupons, 
  createCoupon, 
  deleteCoupon, 
  validateCoupon 
} from '../controllers/coupon.controller.js';
import { verifyAdmin, verifyUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (or User protected)
router.post('/validate', verifyUser, validateCoupon);

// Admin routes
router.get('/', verifyAdmin, getCoupons);
router.post('/', verifyAdmin, createCoupon);
router.delete('/:id', verifyAdmin, deleteCoupon);

export default router;
