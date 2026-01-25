
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  Settings, 
  Package, 
  LogOut, 
  Menu,
  X,
  Bell,
  Undo2,
  ShieldAlert,
  Activity,
  ArrowLeft,
  LayoutTemplate,
  Ticket
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminOverview } from '../components/admin/AdminOverview';
import { AdminProducts } from '../components/admin/AdminProducts';
import { AdminOrders } from '../components/admin/AdminOrders';
import { AdminUsers } from '../components/admin/AdminUsers';
import { AdminSystem } from '../components/admin/AdminSystem'; 
import { AdminRefunds } from '../components/admin/AdminRefunds';
import { AdminLogs } from '../components/admin/AdminLogs';
import { AdminNotifications } from '../components/admin/AdminNotifications';
import { AdminApprovals } from '../components/admin/AdminApprovals';
import { AdminContent } from '../components/admin/AdminContent';
import { AdminCoupons } from '../components/admin/AdminCoupons';
import { Logo } from '../components/Logo';
import { SEO } from '../components/SEO';

type View = 'overview' | 'products' | 'orders' | 'refunds' | 'users' | 'system' | 'logs' | 'approvals' | 'content' | 'coupons';

export const AdminDashboard: React.FC = () => {
  const { logout, user } = useAuth();
  const [currentView, setCurrentView] = useState<View>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // --- NAVIGATION CONFIG ---
  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: ShoppingBag },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'refunds', label: 'Refund Requests', icon: Undo2 },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'content', label: 'Home Content', icon: LayoutTemplate },
    { id: 'approvals', label: 'Approvals', icon: ShieldAlert },
    { id: 'system', label: 'System Control', icon: Settings },
    { id: 'logs', label: 'Audit Logs', icon: Activity },
  ] as const;

  const renderView = () => {
    switch (currentView) {
      case 'overview': return <AdminOverview onViewChange={setCurrentView} />;
      case 'products': return <AdminProducts />;
      case 'coupons': return <AdminCoupons />;
      case 'orders': return <AdminOrders />;
      case 'refunds': return <AdminRefunds />;
      case 'users': return <AdminUsers />;
      case 'content': return <AdminContent />;
      case 'system': return <AdminSystem />;
      case 'logs': return <AdminLogs />;
      case 'approvals': return <AdminApprovals />;
      default: return <AdminOverview onViewChange={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans text-slate-900 dark:text-slate-100 selection:bg-brand-500/30">
      <SEO title="Admin Dashboard" noIndex={true} />
      
      {/* SIDEBAR */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:relative lg:translate-x-0 flex flex-col`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <Logo variant="full" color="light" size="md" />
          <button className="lg:hidden ml-auto text-slate-400 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setCurrentView(item.id); if(window.innerWidth < 1024) setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-brand-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <Link to="/" className="w-full flex items-center justify-center gap-2 py-2 mb-3 rounded-lg bg-slate-800 hover:bg-brand-600 text-slate-300 hover:text-white text-xs font-medium transition-all border border-slate-700 hover:border-brand-500 hover:shadow-md group">
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Website
          </Link>

          <div className="flex items-center gap-3 mb-4">
             <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                {user?.name.charAt(0)}
             </div>
             <div className="overflow-hidden">
                <p className="text-sm font-semibold text-slate-200 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">Administrator</p>
             </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-slate-800 hover:bg-red-900/20 text-slate-300 hover:text-red-400 text-xs font-medium transition-all border border-slate-700 hover:border-red-900/30"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
        
        {/* Top Header */}
        <header className="h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-8 z-10 sticky top-0">
          <div className="flex items-center gap-4">
             <button className="lg:hidden p-2 text-slate-400 hover:bg-slate-800 rounded-md transition-colors" onClick={() => setIsSidebarOpen(true)}>
                <Menu className="w-6 h-6" />
             </button>
             <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 capitalize">{currentView.replace('-', ' ')}</h2>
             </div>
          </div>
          
          <div className="flex items-center gap-4 relative">
             <div className="px-3 py-1 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-xs font-medium rounded-full border border-brand-200 dark:border-brand-900/30 hidden sm:block">
                Admin Console
             </div>
             <button 
               className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white relative transition-colors"
               onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
             >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
             </button>
             <AdminNotifications isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
          </div>
        </header>

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-8">
           {renderView()}
        </main>

      </div>
    </div>
  );
};
