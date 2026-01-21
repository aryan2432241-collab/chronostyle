
import type { Request, Response } from 'express';
import { getHomeCategories, updateHomeCategories } from '../services/db.js';
import { logAdminAction } from '../services/db.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await getHomeCategories();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
};

export const updateCategories = async (req: Request, res: Response) => {
  try {
    const categories = req.body;
    const adminId = (req as AuthRequest).user?.uid || 'system';
    
    await updateHomeCategories(categories);
    await logAdminAction(adminId, 'UPDATE_HOME_CATEGORIES', 'Updated home page categories');
    
    res.json({ success: true, message: 'Categories updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update categories' });
  }
};
