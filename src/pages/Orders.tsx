import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { Package, Clock, Download, Undo2, AlertTriangle, CheckCircle, MapPin, ArrowRight } from 'lucide-react';
import { requestOrderRefund, downloadOrderInvoice } from '../services/api';
import { Order } from '../types';
import { Button } from '../components/Button';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/PageTransition';

export const Orders: React.FC = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const location = useLocation();

    useEffect(() => {
        if (!user) return;

        // Real-time listener using onSnapshot (Optimized: Single Listener)
        const q = query(
            collection(db, 'orders'),
            where('userId', '==', user.id)
            // orderBy('date', 'desc') // Requires composite index, doing client-side sort for safety
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[];
            // Client-side sort to avoid index requirements
            ordersData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

            setOrders(ordersData);
            setLoading(false);
            setError(null);
        }, (err) => {
            console.error("Failed to subscribe to orders", err);
            setError("Could not load live updates.");
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    useEffect(() => {
        if (location.hash && orders.length > 0) {
            const id = location.hash.replace('#', '');
            const element = document.getElementById(id);
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    element.classList.add('ring-2', 'ring-brand-500', 'ring-offset-2');
                    setTimeout(() => element.classList.remove('ring-2', 'ring-brand-500', 'ring-offset-2'), 2000);
                }, 100);
            }
        }
    }, [location, orders]);

    const handleRefund = async (orderId: string) => {
        const reason = prompt("Please enter a reason for the refund:");
        if (!reason) return;

        try {
            await requestOrderRefund(orderId, reason);
            alert("Refund request submitted for approval.");
            // fetchOrders(true); // Handled by onSnapshot
        } catch (e) {
            alert("Failed to request refund.");
        }
    };

    if (!user) return <Navigate to="/login" />;

    return (
        <PageTransition className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-3xl font-serif font-bold mb-8 text-slate-900 dark:text-white">Order History</h1>
            <div className="space-y-4">
                {loading ? (
                    <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading orders...</div>
                ) : error ? (
                    <div className="p-8 text-center bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-xl">
                        {error}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-xl text-slate-600 dark:text-slate-400">No orders found.</div>
                ) : (
                    orders.map((order) => (
                        <div key={order.id} id={`order-${order.id}`} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col gap-6 transition-colors">
                            {/* Header Section */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
                                        <Package className="w-6 h-6 text-slate-600 dark:text-slate-300" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 dark:text-white">Order #{order.id}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">Placed on {new Date(order.date).toLocaleDateString()}</p>
                                        {order.invoiceNumber && <p className="text-xs text-brand-600 dark:text-brand-400 font-medium mt-1">Inv: {order.invoiceNumber}</p>}
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row items-end md:items-center gap-4 w-full md:w-auto">
                                    <div className="flex items-center gap-2">
                                        {order.refundStatus === 'REFUNDED' ? (
                                            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full text-sm font-bold">
                                                <Undo2 className="w-4 h-4" /> Refunded
                                            </span>
                                        ) : order.refundStatus === 'REQUESTED' ? (
                                            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-3 py-1 rounded-full text-sm font-bold border border-amber-200 dark:border-amber-800">
                                                <Clock className="w-4 h-4" /> Refund Pending
                                            </span>
                                        ) : (
                                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold ${order.status === 'delivered'
                                                ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
                                                : 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                                                }`}>
                                                <CheckCircle className="w-4 h-4" /> {order.status.replace('_', ' ')}
                                            </div>
                                        )}
                                    </div>

                                    <span className="font-bold text-lg text-slate-900 dark:text-white">₹{order.total}</span>

                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => downloadOrderInvoice(order.id)}
                                            className="flex items-center gap-2 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                                        >
                                            <Download className="w-4 h-4" /> Invoice
                                        </Button>

                                        {(order.status === 'delivered' || order.status === 'processing') && order.refundStatus === 'NONE' && (
                                            <Button variant="ghost" size="sm" onClick={() => handleRefund(order.id)} className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20">
                                                Request Refund
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Details Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Shipping Address */}
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-brand-600 dark:text-brand-400" /> Shipping Details
                                    </h4>
                                    <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg text-sm text-slate-600 dark:text-slate-300 leading-relaxed border border-slate-100 dark:border-slate-700">
                                        <p className="font-bold text-slate-900 dark:text-white mb-1">{order.user.name}</p>
                                        <p>{order.user.address}</p>
                                        <p>{order.user.city}, {order.user.state} - {order.user.zip}</p>
                                        {order.user.phone && <p className="mt-2 text-slate-500 dark:text-slate-400 flex items-center gap-1"><span className="w-1 h-1 bg-slate-400 rounded-full"></span> {order.user.phone}</p>}
                                        {order.invoiceNumber && (
                                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Invoice #: <span className="font-mono text-slate-700 dark:text-slate-200">{order.invoiceNumber}</span></p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider flex items-center gap-2">
                                        <Package className="w-4 h-4 text-brand-600 dark:text-brand-400" /> Items
                                    </h4>
                                    <div className="space-y-3">
                                        {order.items.map((item, idx) => (
                                            <Link
                                                to={`/product/${item.id}`}
                                                key={`${order.id}-item-${idx}`}
                                                className="flex items-start gap-4 group p-3 bg-slate-50 dark:bg-slate-700/30 rounded-lg border border-slate-100 dark:border-slate-700/50 transition-colors"
                                            >
                                                <div className="w-16 h-16 bg-white dark:bg-slate-700 rounded border border-slate-200 dark:border-slate-600 overflow-hidden shrink-0">
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                        Qty: {item.quantity} × ₹{item.price}
                                                    </p>
                                                    <div className="mt-auto pt-2 flex items-center gap-2 text-xs font-bold text-brand-600 dark:text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <span>View Product</span>
                                                        <ArrowRight className="w-3 h-3" />
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </PageTransition>
    );
};
