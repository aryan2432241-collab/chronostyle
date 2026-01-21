
import express from 'express';
import { getCategories, updateCategories } from '../controllers/content.controller.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route
router.get('/home-categories', getCategories);

// Admin protected route
router.post('/home-categories', verifyAdmin, updateCategories);

export default router;
