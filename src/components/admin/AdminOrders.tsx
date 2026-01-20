import React, { useEffect, useState } from 'react';
import { getAdminOrders, updateOrderStatus } from '../../services/adminService';
import { exportAdminData } from '../../services/api';
import { Order } from '../../types';
import { Search, Eye, Filter, Download, FileSpreadsheet, Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { Button } from '../Button';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const data = await getAdminOrders();
    setOrders(data);
    setLoading(false);
  };

  const handleStatusChange = async (id: string, newStatus: Order['status']) => {
    await updateOrderStatus(id, newStatus);
    const updated = await getAdminOrders();
    setOrders(updated);
  };

  const filteredOrders = orders.filter(o => {
     const matchesSearch = o.id.toLowerCase().includes(searchTerm.toLowerCase()) || o.userId.toLowerCase().includes(searchTerm.toLowerCase());
     const matchesFilter = filterStatus === 'all' || o.status === filterStatus;
     return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-emerald-950/30 text-emerald-400 border-emerald-900';
      case 'shipped': return 'bg-purple-950/30 text-purple-400 border-purple-900';
      case 'processing': return 'bg-blue-950/30 text-blue-400 border-blue-900';
      default: return 'bg-amber-950/30 text-amber-400 border-amber-900';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'shipped': return <Truck className="w-3.5 h-3.5" />;
      case 'processing': return <Package className="w-3.5 h-3.5" />;
      default: return <Clock className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="space-y-6">
       
       <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                className="w-full pl-10 pr-4 py-2 border border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500/50 outline-none text-sm bg-slate-800 text-slate-200 placeholder-slate-500 transition-all focus:border-brand-500"
                placeholder="Search Order ID or Customer..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-2">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  className="pl-9 pr-8 py-2 border border-slate-700 rounded-lg text-sm outline-none bg-slate-800 text-slate-200 focus:border-brand-500 appearance-none cursor-pointer"
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                </select>
              </div>
            </div>
          </div>
          
          {/* Export Buttons */}
          <div className="flex gap-2 w-full lg:w-auto">
             <Button variant="outline" onClick={() => exportAdminData('orders')} className="flex items-center gap-2 text-sm border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
                 <FileSpreadsheet className="w-4 h-4" /> Export Sales
             </Button>
             <Button variant="outline" onClick={() => exportAdminData('refunds')} className="flex items-center gap-2 text-sm border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
                 <FileSpreadsheet className="w-4 h-4" /> Export Refunds
             </Button>
          </div>
       </div>

      <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-hidden">
        <table className="w-full text-left text-sm">
           <thead className="bg-slate-950/50 border-b border-slate-800 text-slate-400">
              <tr>
                 <th className="p-4 font-medium">Order ID</th>
                 <th className="p-4 font-medium">Customer</th>
                 <th className="p-4 font-medium">Items</th>
                 <th className="p-4 font-medium">Total</th>
                 <th className="p-4 font-medium">Date</th>
                 <th className="p-4 font-medium">Status</th>
                 <th className="p-4 text-right font-medium">Actions</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-slate-800">
              {loading ? (
                 <tr><td colSpan={7} className="p-8 text-center text-slate-500">Loading orders...</td></tr>
              ) : filteredOrders.length === 0 ? (
                 <tr><td colSpan={7} className="p-8 text-center text-slate-500">No orders found.</td></tr>
              ) : (
                 filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-800/50 group transition-colors">
                       <td className="p-4 font-mono text-slate-300">{order.id.substring(0, 8)}...</td>
                       <td className="p-4 font-medium text-slate-200">{order.userId}</td>
                       <td className="p-4 text-slate-400">{order.items.length} items</td>
                       <td className="p-4 font-semibold text-slate-100">₹{order.total.toLocaleString()}</td>
                       <td className="p-4 text-slate-500">{new Date(order.date).toLocaleDateString()}</td>
                       <td className="p-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium ${getStatusColor(order.status)}`}>
                             {getStatusIcon(order.status)}
                             <select 
                                className="bg-transparent border-none outline-none cursor-pointer appearance-none font-medium w-full focus:ring-0 p-0"
                                value={order.status}
                                onChange={(e) => handleStatusChange(order.id, e.target.value as any)}
                             >
                                <option value="pending" className="bg-slate-800 text-slate-200">Pending</option>
                                <option value="processing" className="bg-slate-800 text-slate-200">Processing</option>
                                <option value="shipped" className="bg-slate-800 text-slate-200">Shipped</option>
                                <option value="delivered" className="bg-slate-800 text-slate-200">Delivered</option>
                             </select>
                          </div>
                       </td>
                       <td className="p-4 text-right">
                          <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors" title="View Details">
                             <Eye className="w-4 h-4" />
                          </button>
                       </td>
                    </tr>
                 ))
              )}
           </tbody>
        </table>
      </div>
    </div>
  );
};
