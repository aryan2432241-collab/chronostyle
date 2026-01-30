import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { db } from '../firebase';
import { collection, query, where, orderBy, limit, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order_status' | 'general' | 'promo';
  read: boolean;
  createdAt: string;
  metadata?: any;
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (type: 'success' | 'error' | 'info', message: string) => void;
  clientNotification: ClientNotification | null;
}

interface ClientNotification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  timestamp: number;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [clientNotification, setClientNotification] = useState<ClientNotification | null>(null);

  const addNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setClientNotification({
      id: Date.now().toString(),
      type,
      message,
      timestamp: Date.now()
    });
  };

  const playNotificationSound = () => {
    try {
      // Short pleasant notification sound
      const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio play blocked (requires user interaction first):', e));
    } catch (e) {
      console.error("Error playing sound", e);
    }
  };

  useEffect(() => {
    if (!user || !db) {
      setNotifications([]);
      return;
    }

    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', user.id),
        orderBy('createdAt', 'desc'),
        limit(20)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const newNotifications: Notification[] = [];
        let hasNewUnread = false;

        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added') {
            const data = change.doc.data() as Notification;
            // Check if notification is very recent (created in last 30 seconds)
            // to avoid playing sound for old notifications on page load
            const createdTime = new Date(data.createdAt).getTime();
            const isRecent = (Date.now() - createdTime) < 30000;

            if (!data.read && isRecent) {
              hasNewUnread = true;
            }
          }
        });

        snapshot.forEach((doc) => {
          newNotifications.push({ id: doc.id, ...doc.data() } as Notification);
        });

        setNotifications(newNotifications);

        if (hasNewUnread) {
          playNotificationSound();
        }
      });

      return () => unsubscribe();
    } catch (error) {
      console.error("Error setting up notification listener:", error);
    }
  }, [user]);

  const markAsRead = async (id: string) => {
    if (!db) return;
    try {
      const notifRef = doc(db, 'notifications', id);
      await updateDoc(notifRef, { read: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!db) return;
    const unread = notifications.filter(n => !n.read);
    // Process in parallel
    await Promise.all(unread.map(n => markAsRead(n.id)));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, addNotification, clientNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
