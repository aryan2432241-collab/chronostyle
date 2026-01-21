import React, { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, AlertTriangle, TrendingUp, Clock, CreditCard, Banknote } from 'lucide-react';
import { getDashboardStats, getAdminOrders } from '../../services/adminService';
import { Order } from '../../types';

export const AdminOverview: React.FC<{ onViewChange: (view: any) => void }> = ({ onViewChange }) => {
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    getDashboardStats().then(setStats);
    getAdminOrders().then(orders => setRecentOrders(orders.slice(-5).reverse())); // Show newest first
  }, []);

  if (!stats) return <div className="p-8 text-center animate-pulse text-slate-500 font-medium">Loading Analytics...</div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`₹${stats.totalRevenue.toLocaleString()}`} 
          icon={DollarSign} 
          trend="Gross Volume"
          color="bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
          onClick={() => onViewChange('orders')}
        />
        <StatCard 
          title="Pending COD" 
          value={`₹${stats.pendingCODRevenue.toLocaleString()}`} 
          icon={Banknote} 
          trend="To be collected"
          color="bg-amber-500/10 text-amber-500 border-amber-500/20"
          onClick={() => onViewChange('orders')}
        />
        <StatCard 
          title="Total Orders" 
          value={stats.totalOrders} 
          icon={ShoppingBag} 
          trend={`${stats.paymentSplit.online} Online / ${stats.paymentSplit.cod} COD`}
          color="bg-blue-500/10 text-blue-500 border-blue-500/20"
          onClick={() => onViewChange('orders')}
        />
        <StatCard 
          title="Total Customers" 
          value={stats.totalUsers} 
          icon={Users} 
          trend="Active Accounts"
          color="bg-indigo-500/10 text-indigo-500 border-indigo-500/20"
          onClick={() => onViewChange('users')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-slate-900 rounded-xl shadow-sm border border-slate-800 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-100 flex items-center gap-2">
              Recent Transactions
            </h3>
            <button onClick={() => onViewChange('orders')} className="text-sm text-brand-400 font-medium hover:text-brand-300 hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[600px]">
              <thead className="bg-slate-950/50 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3 font-medium">Order ID</th>
                  <th className="p-3 font-medium">Mode</th>
                  <th className="p-3 font-medium">Total</th>
                  <th className="p-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {recentOrders.map(order => {
                  const status = order.status || 'unknown';
                  return (
                    <tr key={order.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3 font-medium text-slate-200">{order.id.slice(0,8)}...</td>
                      <td className="p-3">
                          <span className={`flex items-center gap-1.5 font-medium ${order.paymentMethod === 'COD' ? 'text-amber-500' : 'text-blue-400'}`}>
                              {order.paymentMethod === 'COD' ? <Banknote className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                              {order.paymentMethod}
                          </span>
                      </td>
                      <td className="p-3 font-semibold text-slate-200">₹{order.total}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                          status === 'delivered' ? 'bg-emerald-950/30 border-emerald-900 text-emerald-400' :
                          status === 'cod_pending' ? 'bg-amber-950/30 border-amber-900 text-amber-400' :
                          status === 'processing' ? 'bg-blue-950/30 border-blue-900 text-blue-400' :
                          status === 'cancelled' ? 'bg-red-950/30 border-red-900 text-red-400' :
                          'bg-slate-800 border-slate-700 text-slate-400'
                        }`}>
                          {status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Analytics */}
        <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 p-6">
           <h3 className="font-semibold text-slate-100 mb-6">Payment Analytics</h3>
           
           <div className="space-y-6">
              {/* COD vs Online Bar */}
              <div>
                  <div className="flex justify-between text-xs font-medium text-slate-400 mb-2">
                      <span>Online ({stats.paymentSplit.online})</span>
                      <span>COD ({stats.paymentSplit.cod})</span>
                  </div>
                  <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
                      <div 
                        className="bg-brand-500 h-full rounded-full" 
                        style={{ width: `${(stats.paymentSplit.online / (stats.totalOrders || 1)) * 100}%` }}
                      ></div>
                      <div 
                        className="bg-amber-500 h-full rounded-full -ml-1" 
                        style={{ width: `${(stats.paymentSplit.cod / (stats.totalOrders || 1)) * 100}%` }}
                      ></div>
                  </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-800">
                  <div className="flex items-start gap-3 p-3 bg-slate-950/50 text-slate-300 rounded-lg border border-slate-800">
                    <TrendingUp className="w-5 h-5 shrink-0 text-brand-500" />
                    <div>
                        <p className="font-medium text-sm">Conversion Rate</p>
                        <p className="text-xs text-slate-500">3.2% (Target: 2.5%)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-slate-950/50 text-slate-300 rounded-lg border border-slate-800">
                    <AlertTriangle className="w-5 h-5 shrink-0 text-red-500" />
                    <div>
                        <p className="font-medium text-sm">Failed Payments</p>
                        <p className="text-xs text-slate-500">{stats.failedOrders} errors detected.</p>
                    </div>
                  </div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

const StatCard: React.FC<{ 
  title: string, 
  value: string | number, 
  icon: any, 
  trend: string, 
  color: string,
  onClick?: () => void 
}> = ({ title, value, icon: Icon, trend, color, onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-start justify-between transition-all hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md group ${onClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50' : ''}`}
  >
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</h3>
      <p className="text-xs text-slate-400 mt-2">{trend}</p>
    </div>
    <div className={`p-3 rounded-lg border ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
  </div>
);
