
import express from 'express';
import { updateProfile } from '../controllers/user.controller.js';
import { verifyUser } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/profile', verifyUser, updateProfile);

export default router;
