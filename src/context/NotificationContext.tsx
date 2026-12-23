import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import {
  localGetNotifications,
  localMarkNotificationRead,
  localMarkAllNotificationsRead,
  subscribeStore,
  LocalNotification,
} from '../services/localStore';

export type Notification = LocalNotification;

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
      timestamp: Date.now(),
    });
  };

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }

    const load = () => setNotifications(localGetNotifications(user.id));
    load();

    return subscribeStore((collection) => {
      if (!collection || collection === 'notifications') {
        load();
      }
    });
  }, [user]);

  const markAsRead = async (id: string) => {
    localMarkNotificationRead(id);
  };

  const markAllAsRead = async () => {
    if (!user) return;
    localMarkAllNotificationsRead(user.id);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        addNotification,
        clientNotification,
      }}
    >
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
