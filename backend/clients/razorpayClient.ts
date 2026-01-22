
import Razorpay from 'razorpay';
import { ENV } from '../config/env.js';
import { logger } from '../utils/logger.js';

let razorpayInstance: Razorpay | null = null;

if (!ENV.RAZORPAY.KEY_ID || !ENV.RAZORPAY.KEY_SECRET) {
  logger.warn("⚠️ [Razorpay] Missing API Keys in .env. Payment features will fail.");
} else {
  try {
    razorpayInstance = new Razorpay({
      key_id: ENV.RAZORPAY.KEY_ID,
      key_secret: ENV.RAZORPAY.KEY_SECRET,
    });
    logger.info("✅ Razorpay Client Initialized");
  } catch (error) {
    console.error("❌ Razorpay Client Init Failed:", error);
  }
}

export const getRazorpayClient = () => {
  if (!razorpayInstance) {
    throw new Error("Razorpay client is not initialized. Missing API Keys.");
  }
  return razorpayInstance;
};

export const RAZORPAY_CONFIG = {
  key_id: ENV.RAZORPAY.KEY_ID,
  key_secret: ENV.RAZORPAY.KEY_SECRET
};
