
import cron from 'node-cron';
import { getAllUsers, getSystemSettings, updateUser, createCouponInDB } from './db.js';
import { sendBirthdayEmail, sendAnniversaryEmail } from './emailService.js';
import { logger } from '../utils/logger.js';

// Helper to check if a date string matches today (Day & Month)
const isToday = (dateStr?: string): boolean => {
    if (!dateStr) return false;

    try {
        const today = new Date();
        const d = new Date(dateStr);

        // Check if valid date
        if (isNaN(d.getTime())) return false;

        return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
    } catch (e) {
        return false;
    }
};

// Coupon Helpers
const generateCode = (prefix: string) => `${prefix}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

// Coupon Configuration
const BIRTHDAY_DISCOUNT = 15; // 15%
const ANNIVERSARY_DISCOUNT = 10; // 10%
const VALIDITY_DAYS = 14;

export const processUserWishes = async (user: any, settings: any) => {
    if (!user.email || user.isDisabled) return 0;

    const today = new Date();
    const currentYear = today.getFullYear();
    let sentCount = 0;
    const { birthdayEnabled = true, anniversaryEnabled = true } = settings.emailAutomation || {};

    try {
        // 1. Birthday Check
        if (birthdayEnabled && isToday(user.dob)) {
            if (user.lastBirthdayWishYear !== currentYear) {
                logger.info(`[Scheduler] 🎂 Sending Birthday Wish to ${user.email}`);

                // Generate Coupon
                const code = generateCode('OPTI-BDAY');
                const expiryDate = new Date();
                expiryDate.setDate(expiryDate.getDate() + VALIDITY_DAYS);

                await createCouponInDB({
                    code,
                    type: 'percentage',
                    value: BIRTHDAY_DISCOUNT,
                    minOrderValue: 0,
                    usageCount: 0,
                    maxUsage: 1,
                    isActive: true,
                    createdAt: new Date().toISOString(),
                    expiresAt: expiryDate.toISOString(),
                    userId: user.id // Link to user
                });

                await sendBirthdayEmail({ name: user.name, email: user.email }, {
                    code,
                    discountValue: `${BIRTHDAY_DISCOUNT}%`,
                    expiryDate: expiryDate.toLocaleDateString('en-IN')
                });

                // Update User
                await updateUser(user.id, { lastBirthdayWishYear: currentYear });
                sentCount++;
            }
        }

        // 2. Anniversary Check
        if (anniversaryEnabled && isToday(user.anniversary)) {
            if (user.lastAnniversaryWishYear !== currentYear) {
                logger.info(`[Scheduler] 💐 Sending Anniversary Wish to ${user.email}`);

                // Generate Coupon
                const code = generateCode('OPTI-ANNIV');
                const expiryDate = new Date();
                expiryDate.setDate(expiryDate.getDate() + VALIDITY_DAYS);

                await createCouponInDB({
                    code,
                    type: 'percentage',
                    value: ANNIVERSARY_DISCOUNT,
                    minOrderValue: 0,
                    usageCount: 0,
                    maxUsage: 1,
                    isActive: true,
                    createdAt: new Date().toISOString(),
                    expiresAt: expiryDate.toISOString(),
                    userId: user.id // Link to user
                });

                await sendAnniversaryEmail({ name: user.name, email: user.email }, {
                    code,
                    discountValue: `${ANNIVERSARY_DISCOUNT}%`,
                    expiryDate: expiryDate.toLocaleDateString('en-IN')
                });

                // Update User
                await updateUser(user.id, { lastAnniversaryWishYear: currentYear });
                sentCount++;
            }
        }
    } catch (err) {
        logger.error(`Error processing wishes for user ${user.id}:`, err);
    }

    return sentCount;
};

export const checkAndSendWishes = async (manualTrigger = false) => {
    logger.info(`[Scheduler] 🎂 Checking for birthdays and anniversaries...`);

    try {
        const settings = await getSystemSettings();
        if (!manualTrigger && (!settings.emailAutomation || !settings.emailAutomation.enabled)) {
            logger.info(`[Scheduler] Skipped: Email automation is disabled.`);
            return { success: true, message: 'Automation Disabled', sentCount: 0 };
        }

        const users = await getAllUsers();

        let sentCount = 0;

        for (const user of users) {
            sentCount += await processUserWishes(user, settings);
        }

        logger.info(`[Scheduler] ✅ Completed. Sent ${sentCount} emails.`);
        return { success: true, sentCount };
    } catch (error) {
        logger.error(`[Scheduler] ❌ Error:`, error);
        return { success: false, error };
    }
};

export const initScheduler = () => {
    // Schedule task for 09:10 PM IST daily
    cron.schedule('10 21 * * *', async () => {
        logger.info('⏰ [Scheduler] Running Daily Email Automation Check...');
        await checkAndSendWishes();
    }, {
        timezone: "Asia/Kolkata"
    });

    logger.info('⏰ [Scheduler] Email Automation Scheduled (Daily 09:10 PM IST)');
};
