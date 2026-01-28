import express from 'express';
import rateLimit from 'express-rate-limit';
import { sendWelcome, sendEyeTestCertificate } from '../controllers/email.controller.js';

const router = express.Router();

// Rate limiter: 10 requests per hour per IP for emails to prevent abuse
const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 10, // Limit each IP to 10 requests per windowMs
  message: { message: 'Too many email requests from this IP, please try again after an hour' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/welcome', emailLimiter, sendWelcome);
router.post('/eye-test', emailLimiter, sendEyeTestCertificate);
import { sendTestEmail } from '../controllers/email.controller.js';
router.post('/test', emailLimiter, sendTestEmail);

export default router;
