import React, { useEffect, useState } from 'react';
import { updateOrderStatus } from '../../services/adminService';
import { exportAdminData } from '../../services/api';
import { Order } from '../../types';
import { Search, Eye, Filter, Download, FileSpreadsheet, Package, Truck, CheckCircle, Clock, X, MapPin, Phone, Mail, CreditCard, User } from 'lucide-react';
import { Button } from '../Button';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    setLoading(true);
    // Optimization: Limit to last 50 orders to prevent quota exhaustion
    // Real-time listener for live updates
    const q = query(
        collection(db, 'orders'),
        orderBy('date', 'desc'),
        limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
        setOrders(ordersData);
        setLoading(false);
    }, (error) => {
        console.error("Admin orders listener error", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (id: string, newStatus: Order['status']) => {
    await updateOrderStatus(id, newStatus);
    // onSnapshot will automatically update the UI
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
      case 'cancelled': return 'bg-red-950/30 text-red-400 border-red-900';
      default: return 'bg-amber-950/30 text-amber-400 border-amber-900';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="w-3.5 h-3.5" />;
      case 'shipped': return <Truck className="w-3.5 h-3.5" />;
      case 'processing': return <Package className="w-3.5 h-3.5" />;
      case 'cancelled': return <X className="w-3.5 h-3.5" />;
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
                    <option value="cancelled">Cancelled</option>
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

      <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[800px]">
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
                                <option value="cancelled" className="bg-slate-800 text-slate-200">Cancelled</option>
                             </select>
                          </div>
                       </td>
                       <td className="p-4 text-right">
                          <button 
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors" 
                            title="View Details"
                            onClick={() => setSelectedOrder(order)}
                          >
                             <Eye className="w-4 h-4" />
                          </button>
                       </td>
                    </tr>
                 ))
              )}
           </tbody>
        </table>
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}>
          <div className="bg-slate-900 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-slate-800" onClick={e => e.stopPropagation()}>
            
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                  Order #{selectedOrder.id.substring(0, 8)}
                  <span className={`px-3 py-1 rounded-full text-xs border ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status.toUpperCase()}
                  </span>
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                   Placed on {new Date(selectedOrder.date).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
               
               {/* Left Column: Items */}
               <div className="lg:col-span-2 space-y-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Items ({selectedOrder.items.length})</h3>
                  <div className="space-y-4">
                    {selectedOrder.items.map((item, index) => (
                      <div key={index} className="flex gap-4 p-4 bg-slate-950/50 rounded-xl border border-slate-800">
                        <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-contain p-2" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-slate-200">{item.name}</h4>
                              <p className="text-sm text-slate-400 capitalize">{item.type} • {item.shape}</p>
                            </div>
                            <p className="font-semibold text-slate-200">₹{item.price.toLocaleString()}</p>
                          </div>
                          
                          {/* Lens Details */}
                          {item.selectedLens && (
                            <div className="mt-3 text-sm bg-slate-900 p-2 rounded border border-slate-800/50">
                              <p className="text-slate-300"><span className="text-slate-500">Lens:</span> {item.selectedLens.name} (+₹{item.selectedLens.price})</p>
                            </div>
                          )}

                          {/* Prescription Details */}
                          {(item.prescriptionFile || item.manualPrescription) && (
                            <div className="mt-2 text-xs text-brand-400 flex items-center gap-1">
                                <FileSpreadsheet className="w-3 h-3" />
                                Prescription Attached
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
               </div>

               {/* Right Column: Customer & Payment */}
               <div className="space-y-6">
                  
                  {/* Customer Info */}
                  <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800 space-y-4">
                     <h3 className="font-semibold text-white flex items-center gap-2">
                        <User className="w-4 h-4 text-brand-500" /> Customer Details
                     </h3>
                     <div className="space-y-3 text-sm">
                        <div className="flex items-start gap-3">
                           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                              <User className="w-4 h-4" />
                           </div>
                           <div>
                              <p className="text-slate-200 font-medium">{selectedOrder.user.name}</p>
                              <p className="text-slate-500 text-xs">ID: {selectedOrder.userId}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400">
                           <Mail className="w-4 h-4" />
                           <span>{selectedOrder.user.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-400">
                           <Phone className="w-4 h-4" />
                           <span>{selectedOrder.user.phone || 'N/A'}</span>
                        </div>
                     </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800 space-y-4">
                     <h3 className="font-semibold text-white flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-brand-500" /> Shipping Address
                     </h3>
                     <p className="text-sm text-slate-400 leading-relaxed">
                        {selectedOrder.user.address}<br/>
                        {selectedOrder.user.city}, {selectedOrder.user.state} {selectedOrder.user.zip}
                     </p>
                  </div>

                  {/* Payment Summary */}
                  <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800 space-y-4">
                     <h3 className="font-semibold text-white flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-brand-500" /> Payment Summary
                     </h3>
                     <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-slate-400">
                           <span>Subtotal</span>
                           <span>₹{selectedOrder.total.toLocaleString()}</span>
                        </div>
                        {selectedOrder.taxBreakdown && (
                           <div className="flex justify-between text-slate-400">
                              <span>GST ({selectedOrder.taxBreakdown.rate}%)</span>
                              <span>₹{selectedOrder.taxBreakdown.gstAmount.toLocaleString()}</span>
                           </div>
                        )}
                        <div className="border-t border-slate-800 pt-2 mt-2 flex justify-between font-bold text-white text-base">
                           <span>Total</span>
                           <span>₹{selectedOrder.total.toLocaleString()}</span>
                        </div>
                        <div className="pt-2 text-xs text-center text-slate-500 uppercase tracking-wider font-bold">
                           Paid via {selectedOrder.paymentMethod}
                        </div>
                     </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-3">
                     <select 
                        className="bg-slate-800 text-white text-sm p-3 rounded-lg border border-slate-700 outline-none focus:border-brand-500"
                        value={selectedOrder.status}
                        onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as any)}
                     >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                     </select>
                     <Button variant="outline" className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs">
                        Download Invoice
                     </Button>
                  </div>

               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
