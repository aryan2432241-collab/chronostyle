import type { Request, Response, NextFunction } from 'express';
import { getSystemSettings } from '../services/db.js';
import type { AuthRequest } from './authMiddleware.js';

export const maintenanceMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Allow critical system endpoints always
    if (req.path.includes('/system/settings')) {
      return next();
    }

    const settings = await getSystemSettings();
    
    // If maintenance mode is OFF, proceed
    if (!settings.maintenanceMode) {
      return next();
    }

    // If maintenance mode is ON:
    
    // 2. Allow Admin Access
    // Note: optionalAuth middleware must run BEFORE this to populate req.user
    const user = (req as AuthRequest).user;
    if (user && user.role === 'admin') {
      return next();
    }

    // 3. Block everyone else
    return res.status(503).json({ 
      message: 'Service Unavailable: Site is currently in maintenance mode.',
      maintenance: true
    });

  } catch (error) {
    console.error('Maintenance Check Failed:', error);
    next();
  }
};
