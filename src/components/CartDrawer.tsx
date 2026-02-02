import React from 'react';
import { useCart } from '../context/CartContext';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

export const CartDrawer: React.FC = () => {
  const { state, dispatch } = useCart();

  return (
    <AnimatePresence>
      {state.isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch({ type: 'TOGGLE_CART' })}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 w-full sm:max-w-md bg-white dark:bg-slate-900 shadow-2xl z-[100] flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">Your Bag</h2>
              <button
                onClick={() => dispatch({ type: 'TOGGLE_CART' })}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 p-2 -mr-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close Cart"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {state.items.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-slate-500 dark:text-slate-400 mb-4">Your bag is empty.</p>
                  <Button variant="outline" onClick={() => dispatch({ type: 'TOGGLE_CART' })}>
                    Continue Shopping
                  </Button>
                </div>
              ) : (
                state.items.map((item) => {
                  const lensPrice = item.selectedLensPackage ? item.selectedLensPackage.price : (item.selectedLens?.price || 0);
                  const lensName = item.selectedLensPackage ? item.selectedLensPackage.name : item.selectedLens?.name;

                  return (
                    <div key={`${item.id}-${item.selectedLens?.id}-${item.selectedLensPackage?.id}`} className="flex gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-24 h-24 object-cover rounded-lg bg-slate-50 dark:bg-slate-800"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-medium text-slate-900 dark:text-slate-200">{item.name}</h3>
                          <button
                            onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item.id })}
                            className="text-slate-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Lens Details */}
                        <p className="text-sm font-medium text-brand-600 dark:text-brand-400 mb-0.5">
                          {lensName}
                        </p>
                        {item.selectedLensPackage && item.selectedLensPackage.features && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 line-clamp-1">
                            {item.selectedLensPackage.features.join(' • ')}
                          </p>
                        )}

                        {item.prescriptionFile && (
                          <p className="text-xs text-green-600 dark:text-green-400 mb-2 flex items-center gap-1">
                            ✓ Prescription Uploaded
                          </p>
                        )}
                        {item.manualPrescription && (
                          <p className="text-xs text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1">
                            ✓ Manual Prescription
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg">
                            <button
                              className="p-1 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-slate-300"
                              onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: item.quantity - 1 } })}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center text-sm font-medium dark:text-slate-200">{item.quantity}</span>
                            <button
                              className="p-1 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-slate-300"
                              onClick={() => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: item.id, quantity: item.quantity + 1 } })}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="font-medium text-slate-900 dark:text-white">₹{(item.price + lensPrice) * item.quantity}</p>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {state.items.length > 0 && (
              <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <div className="flex justify-between mb-4">
                  <span className="text-slate-600 dark:text-slate-400">Subtotal</span>
                  <span className="text-xl font-bold font-serif dark:text-white">₹{state.total}</span>
                </div>
                <Link to="/checkout" onClick={() => dispatch({ type: 'TOGGLE_CART' })}>
                  <Button className="w-full" size="lg">
                    Checkout
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};