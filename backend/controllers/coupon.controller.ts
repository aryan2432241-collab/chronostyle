import type { Request, Response } from 'express';
import {
  getAllCoupons,
  createCouponInDB,
  deleteCouponFromDB,
  getCouponByCode
} from '../services/db.js';

export const getCoupons = async (req: Request, res: Response) => {
  try {
    const coupons = await getAllCoupons();
    res.json(coupons);
  } catch (error) {
    console.error("Get Coupons Error:", error);
    res.status(500).json({ message: "Failed to fetch coupons" });
  }
};

export const createCoupon = async (req: Request, res: Response) => {
  try {
    const { code, type, value, minOrderValue, maxDiscount, maxUsage, expiresAt } = req.body;

    // Check if coupon already exists
    const existing = await getCouponByCode(code);
    if (existing) {
      return res.status(400).json({ message: "Coupon code already exists" });
    }

    const newCoupon = {
      code,
      type,
      value,
      minOrderValue: minOrderValue || 0,
      maxDiscount: maxDiscount || null,
      maxUsage: maxUsage || null,
      usageCount: 0,
      expiresAt: expiresAt || null,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    const created = await createCouponInDB(newCoupon);
    res.status(201).json(created);
  } catch (error) {
    console.error("Create Coupon Error:", error);
    res.status(500).json({ message: "Failed to create coupon" });
  }
};

export const deleteCoupon = async (req: Request, res: Response) => {
  try {
    await deleteCouponFromDB(req.params.id);
    res.json({ message: "Coupon deleted" });
  } catch (error) {
    console.error("Delete Coupon Error:", error);
    res.status(500).json({ message: "Failed to delete coupon" });
  }
};

export const validateCoupon = async (req: Request, res: Response) => {
  try {
    const { code, orderAmount } = req.body;
    const coupon = await getCouponByCode(code);

    if (!coupon) {
      return res.status(404).json({ message: "Invalid coupon code" });
    }

    if (!coupon.isActive) {
      return res.status(400).json({ message: "Coupon is inactive" });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ message: "Coupon has expired" });
    }

    if (coupon.maxUsage && coupon.usageCount >= coupon.maxUsage) {
      return res.status(400).json({ message: "Coupon usage limit reached" });
    }

    if (coupon.minOrderValue && orderAmount < coupon.minOrderValue) {
      return res.status(400).json({ message: `Minimum order amount of ₹${coupon.minOrderValue} required` });
    }

    // Check Ownership (for automated specific user coupons)
    if (coupon.userId) {
      // Need to verify if the requesting user matches
      const user = (req as any).user;
      if (!user || user.uid !== coupon.userId) {
        return res.status(403).json({ message: "This coupon is linked to another account." });
      }
    }

    // Calculate discount
    let discount = 0;
    if (coupon.type === 'fixed') {
      discount = coupon.value;
    } else {
      discount = (orderAmount * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    }

    res.json({
      valid: true,
      discount,
      coupon
    });

  } catch (error) {
    console.error("Validate Coupon Error:", error);
    res.status(500).json({ message: "Failed to validate coupon" });
  }
};
