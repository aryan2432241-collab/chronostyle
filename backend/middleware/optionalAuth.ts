import type { Request, Response, NextFunction } from 'express';
import { auth, db } from '../config/firebase.js';
import type { AuthRequest } from './authMiddleware.js';

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(); // No token, proceed as guest
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedToken = await auth.verifyIdToken(token);

    let role = 'user';

    try {
      const userDoc = await db.collection('users').doc(decodedToken.uid).get();
      if (userDoc.exists) {
        const data = userDoc.data();
        if (data?.role) {
          role = data.role;
        }
      }
    } catch (e) {
      console.warn('[Optional Auth] Failed to fetch user role, defaulting to user');
    }

    (req as AuthRequest).user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      role
    };

    next();
  } catch (error) {
    console.error('[Optional Auth] Token Verification Failed:', error);
    // Invalid token? We could treat as guest, or return 401. 
    // Usually better to treat as guest if token is expired/invalid for optional auth, 
    // but for security, maybe 401 is better if they TRIED to send a token.
    // For now, let's treat as guest to avoid blocking if token is stale.
    next(); 
  }
};
