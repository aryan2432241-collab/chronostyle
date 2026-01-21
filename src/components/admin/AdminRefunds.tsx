import React, { useEffect, useState } from 'react';
import { processAdminRefund } from '../../services/api';
import { Order } from '../../types';
import { CheckCircle, XCircle, AlertTriangle, RefreshCw, CreditCard, Banknote } from 'lucide-react';
import { Button } from '../Button';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';

export const AdminRefunds: React.FC = () => {
  const [refunds, setRefunds] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // Real-time listener for pending refunds
    const q = query(
        collection(db, 'orders'),
        where('refundStatus', '==', 'REQUESTED')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
        // Client-side sort
        data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setRefunds(data);
        setLoading(false);
    }, (error) => {
        console.error("Admin refunds listener error", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDecision = async (id: string, decision: 'APPROVE' | 'REJECT') => {
      if(!window.confirm(`Are you sure you want to ${decision} this refund?`)) return;
      await processAdminRefund(id, decision);
      // Listener handles update
  };

  return (
    <div className="space-y-6">
       <div className="bg-amber-950/20 rounded-xl shadow-sm border border-amber-900/50 p-6 flex items-center gap-4">
         <div className="p-3 bg-amber-900/40 rounded-full text-amber-400">
            <AlertTriangle className="w-6 h-6" />
         </div>
         <div>
            <h3 className="font-bold text-amber-400">Refund Requests</h3>
            <p className="text-sm text-amber-300/80">Approving a refund will instantly trigger the payment reversal process.</p>
         </div>
      </div>

      <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[800px]">
           <thead className="bg-slate-950/50 border-b border-slate-800 text-slate-400">
              <tr>
                 <th className="p-4 font-medium">Order ID</th>
                 <th className="p-4 font-medium">Amount</th>
                 <th className="p-4 font-medium">Method</th>
                 <th className="p-4 font-medium">Status</th>
                 <th className="p-4 text-right font-medium">Actions</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-slate-800">
              {loading ? (
                   <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading requests...</td></tr>
              ) : refunds.length === 0 ? (
                 <tr><td colSpan={5} className="p-8 text-center text-slate-500">No pending refund requests.</td></tr>
              ) : (
                 refunds.map(order => (
                    <tr key={order.id} className="hover:bg-slate-800/50 group transition-colors">
                       <td className="p-4">
                           <p className="font-mono text-slate-200">{order.id}</p>
                           <p className="text-xs text-slate-500 mt-1">{new Date(order.date).toLocaleDateString()}</p>
                       </td>
                       <td className="p-4 font-bold text-slate-100">₹{order.total.toLocaleString()}</td>
                       <td className="p-4">
                           <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                               order.paymentMethod === 'COD' 
                               ? 'bg-orange-950/30 border-orange-900 text-orange-400' 
                               : 'bg-blue-950/30 border-blue-900 text-blue-400'
                           }`}>
                               {order.paymentMethod === 'COD' ? <Banknote className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                               {order.paymentMethod}
                           </span>
                       </td>
                       <td className="p-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-950/30 border border-red-900 text-red-400 animate-pulse">
                              Requested
                          </span>
                       </td>
                       <td className="p-4 text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <Button size="sm" onClick={() => handleDecision(order.id, 'APPROVE')} className="bg-emerald-600 hover:bg-emerald-700 text-white border-none">
                                 <CheckCircle className="w-4 h-4 mr-1" /> Approve
                             </Button>
                             <Button size="sm" variant="outline" onClick={() => handleDecision(order.id, 'REJECT')} className="text-red-400 border-red-900/50 hover:bg-red-950/30 hover:text-red-300">
                                 <XCircle className="w-4 h-4 mr-1" /> Reject
                             </Button>
                          </div>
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
