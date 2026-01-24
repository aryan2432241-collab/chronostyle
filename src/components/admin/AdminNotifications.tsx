import React, { useEffect, useState } from 'react';
import { Bell, Package, AlertTriangle, User, X } from 'lucide-react';
import { getAdminProducts } from '../../services/adminService';
import { Product } from '../../types';

interface Notification {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface AdminNotificationsProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminNotifications: React.FC<AdminNotificationsProps> = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    setLoading(true);
    const newNotifications: Notification[] = [];

    try {
      // 1. Check Low Stock
      const products = await getAdminProducts();
      const lowStockProducts = products.filter(p => p.stock < 5);
      
      lowStockProducts.forEach(p => {
        newNotifications.push({
          id: `stock-${p.id}`,
          type: p.stock === 0 ? 'error' : 'warning',
          title: p.stock === 0 ? 'Out of Stock' : 'Low Stock Alert',
          message: `${p.name} has ${p.stock} units left.`,
          time: 'Just now',
          read: false
        });
      });

      // 2. Add some dummy notifications for other events (since we don't have real-time events yet)
      newNotifications.push({
        id: 'welcome',
        type: 'info',
        title: 'Welcome Back',
        message: 'System is running smoothly.',
        time: '1 hour ago',
        read: true
      });

    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }

    setNotifications(newNotifications);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40" 
        onClick={onClose}
      />
      
      <div className="fixed inset-x-4 top-20 bottom-20 md:absolute md:inset-auto md:top-16 md:right-4 md:bottom-auto md:w-96 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden animate-in fade-in slide-in-from-top-5 duration-200 flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 shrink-0">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Bell className="w-4 h-4 text-brand-500" /> Notifications
            <span className="px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs">
              {notifications.length}
            </span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1">
            <X className="w-5 h-5 md:w-4 md:h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto md:max-h-[400px]">
          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm">Loading...</div>
          ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No new notifications</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((note) => (
              <div key={note.id} className={`p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${!note.read ? 'bg-brand-50/30 dark:bg-brand-900/5' : ''}`}>
                <div className="flex gap-3">
                  <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    note.type === 'error' ? 'bg-red-100 text-red-500 dark:bg-red-900/20' :
                    note.type === 'warning' ? 'bg-amber-100 text-amber-500 dark:bg-amber-900/20' :
                    note.type === 'success' ? 'bg-green-100 text-green-500 dark:bg-green-900/20' :
                    'bg-blue-100 text-blue-500 dark:bg-blue-900/20'
                  }`}>
                    {note.type === 'error' || note.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                     note.title.includes('Stock') ? <Package className="w-4 h-4" /> :
                     <User className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-slate-900 dark:text-slate-200">{note.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{note.message}</p>
                    <p className="text-[10px] text-slate-400 mt-2">{note.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center">
        <button className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 transition-colors">
          Mark all as read
        </button>
      </div>
    </div>
    </>
  );
};
