
import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { updateUser, getUsersCol, getSystemSettings } from '../services/db.js';
import { processUserWishes } from '../services/schedulerService.js';
import { logger } from '../utils/logger.js';

export const updateProfile = async (req: Request, res: Response) => {
    try {
        const user = (req as AuthRequest).user;
        if (!user) return res.status(401).json({ message: 'Unauthorized' });

        const { age, gender, dob, anniversary } = req.body;

        // Construct updates object (only allow specific fields)
        const updates: any = {};
        if (age !== undefined) updates.age = age;
        if (gender !== undefined) updates.gender = gender;
        if (dob !== undefined) updates.dob = dob;
        if (anniversary !== undefined) updates.anniversary = anniversary;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        // 1. Update Database
        await updateUser(user.uid, updates);

        // 2. Trigger Real-time Wish Check
        // We need the full user object merged with updates
        const fullUser = {
            ...user, // Auth token user might be stale, but has basic info
            id: user.uid,
            email: user.email,
            ...updates
            // Note: we might need current db state for lastWishYear, 
            // but processUserWishes usually fetches fresh or relies on passed obj.
            // Re-fetching user to be safe and get lastWishYear data.
        };

        const userDoc = await getUsersCol().doc(user.uid).get();
        const currentUserData = { id: user.uid, ...userDoc.data() } as any;

        const settings = await getSystemSettings();
        if (settings.emailAutomation?.enabled) {
            await processUserWishes(currentUserData, settings);
        }

        res.json({ success: true, message: 'Profile updated successfully' });
    } catch (error) {
        logger.error('Profile Update Error:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
};
