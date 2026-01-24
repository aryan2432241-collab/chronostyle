import { db, auth } from '../config/firebase.js';
import { logger } from '../utils/logger.js';
import admin from 'firebase-admin';

export interface Notification {
  id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'order_status' | 'general' | 'promo' | 'stock_alert';
  read: boolean;
  createdAt: string;
  metadata?: any;
}

const getNotificationsCol = () => db.collection('notifications');

// Send Push Notification via FCM
const sendPushNotification = async (userId: string, title: string, body: string, data?: any) => {
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) return;
        
        const userData = userDoc.data();
        const tokens = userData?.fcmTokens as string[];

        if (!tokens || tokens.length === 0) {
            logger.info(`No FCM tokens found for user ${userId}, skipping push notification.`);
            return;
        }

        const message: admin.messaging.MulticastMessage = {
            notification: {
                title,
                body,
            },
            data: {
                ...data,
                click_action: 'FLUTTER_NOTIFICATION_CLICK', // Common default
                url: '/orders' // Custom data for frontend handling
            },
            tokens: tokens
        };

        const response = await admin.messaging().sendEachForMulticast(message);
        
        // Cleanup invalid tokens
        if (response.failureCount > 0) {
            const failedTokens: string[] = [];
            response.responses.forEach((resp, idx) => {
                if (!resp.success) {
                    failedTokens.push(tokens[idx]);
                }
            });
            
            if (failedTokens.length > 0) {
                 await db.collection('users').doc(userId).update({
                     fcmTokens: admin.firestore.FieldValue.arrayRemove(...failedTokens)
                 });
                 logger.info(`Removed ${failedTokens.length} invalid FCM tokens for user ${userId}`);
            }
        }

        logger.info(`Push notification sent to user ${userId}: ${response.successCount} success, ${response.failureCount} failed.`);

    } catch (error) {
        logger.error('Error sending push notification:', error);
    }
};

export const createNotification = async (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
  try {
    const newNotif: Notification = {
      ...notification,
      read: false,
      createdAt: new Date().toISOString(),
    };
    
    const docRef = await getNotificationsCol().add(newNotif);
    
    // Also trigger Push Notification
    await sendPushNotification(notification.userId, notification.title, notification.message, notification.metadata);

    logger.info(`Notification created for user ${notification.userId}: ${notification.title}`);
    return docRef.id;
  } catch (error) {
    logger.error('Error creating notification:', error);
    return null;
  }
};

export const sendOrderStatusNotification = async (userId: string, orderId: string, status: string) => {
  const statusMessages: Record<string, string> = {
    pending: 'Your order is pending confirmation.',
    processing: 'Your order is now being processed.',
    shipped: 'Your order has been shipped! Track it now.',
    delivered: 'Your order has been delivered. Enjoy!',
    cancelled: 'Your order has been cancelled.',
  };
  const message = statusMessages[status] || `Your order status has been updated to ${status}.`;
  const title = `Order Update: ${status.charAt(0).toUpperCase() + status.slice(1)}`;
  
  await createNotification({
    userId,
    title,
    message,
    type: 'order_status',
    metadata: { orderId, status }
  });
};

export const notifyAdmins = async (title: string, message: string, type: 'general' | 'stock_alert' = 'general', metadata?: any) => {
    try {
        const adminSnapshot = await db.collection('users').where('role', '==', 'admin').get();
        if (adminSnapshot.empty) {
            logger.warn('No admins found to notify.');
            return;
        }

        const promises = adminSnapshot.docs.map(doc => 
            createNotification({
                userId: doc.id,
                title,
                message,
                type,
                metadata
            })
        );

        await Promise.all(promises);
        logger.info(`Notified ${adminSnapshot.size} admins: ${title}`);
    } catch (error) {
        logger.error('Error notifying admins:', error);
    }
};

export const sendAdminStockNotification = async (productName: string, productId: string) => {
    const title = "⚠️ Stock Alert: Out of Stock";
    const message = `Product "${productName}" is now out of stock. Please restock immediately.`;
    
    await notifyAdmins(title, message, 'stock_alert', { productId, productName });
};
