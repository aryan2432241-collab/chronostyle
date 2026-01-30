import React, { useEffect, useState } from 'react';
import { useNotification } from '../context/NotificationContext';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const context = useNotification();
  const { notifications } = context;
  const [visible, setVisible] = useState(false);
  const [currentNotification, setCurrentNotification] = useState<any>(null);
  const [lastProcessedId, setLastProcessedId] = useState<string | null>(null);

  useEffect(() => {
    // Prioritize client-side toasts (transient)
    if (context.clientNotification) {
      setCurrentNotification({
        title: context.clientNotification.type === 'success' ? 'Success' : context.clientNotification.type === 'error' ? 'Error' : 'Notification',
        message: context.clientNotification.message,
        id: context.clientNotification.id
      });
      setVisible(true);

      const timer = setTimeout(() => setVisible(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [context.clientNotification]);

  useEffect(() => {
    if (context.notifications.length > 0) {
      const latest = context.notifications[0];

      // Only show if it's a new notification we haven't shown yet
      if (latest.id !== lastProcessedId && !latest.read) {
        // Check if it's recent (created in last 1 minute)
        const isRecent = (Date.now() - new Date(latest.createdAt).getTime()) < 60000;

        if (isRecent) {
          setCurrentNotification(latest);
          setLastProcessedId(latest.id);
          setVisible(true);

          // Auto hide after 6 seconds
          const timer = setTimeout(() => {
            setVisible(false);
          }, 6000);

          return () => clearTimeout(timer);
        }
      }
    }
  }, [notifications, lastProcessedId]);

  if (!visible || !currentNotification) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -50, x: '-50%' }}
          className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[100] bg-white dark:bg-slate-900 border-l-4 border-brand-600 shadow-2xl rounded-r-lg p-4 w-[90%] max-w-md flex items-start gap-4"
        >
          <div className="bg-brand-50 dark:bg-brand-900/20 p-2 rounded-full text-brand-600 dark:text-brand-400 flex-shrink-0">
            <Bell className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{currentNotification.title}</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{currentNotification.message}</p>
            <p className="text-[10px] text-slate-400 mt-1">Just now</p>
          </div>
          <button
            onClick={() => setVisible(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
