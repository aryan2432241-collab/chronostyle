
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { CartItem, Product, LensOption, ManualPrescription } from '../types';
import { useAuth } from './AuthContext';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  total: number;
}

type Action = 
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'TOGGLE_CART' }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartState };

const CartContext = createContext<{
  state: CartState;
  dispatch: React.Dispatch<Action>;
  addToCart: (product: Product, lens: LensOption, prescriptionFile?: File | null, manualPrescription?: ManualPrescription | null) => void;
} | undefined>(undefined);

const cartReducer = (state: CartState, action: Action): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      // Find item with same ID AND same lens type
      const existing = state.items.find(item => 
        item.id === action.payload.id && 
        item.selectedLens?.id === action.payload.selectedLens?.id
      );
      
      let newItems;
      if (existing) {
        newItems = state.items.map(item => 
          (item.id === action.payload.id && item.selectedLens?.id === action.payload.selectedLens?.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, action.payload];
      }
      return { ...state, items: newItems, isOpen: true, total: calculateTotal(newItems) };
    }
    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => item.id !== action.payload);
      return { ...state, items: newItems, total: calculateTotal(newItems) };
    }
    case 'UPDATE_QUANTITY': {
      const newItems = state.items.map(item => 
        item.id === action.payload.id ? { ...item, quantity: Math.max(0, action.payload.quantity) } : item
      ).filter(item => item.quantity > 0);
      return { ...state, items: newItems, total: calculateTotal(newItems) };
    }
    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen };
    case 'CLEAR_CART':
      return { ...state, items: [], total: 0 };
    case 'LOAD_CART':
      return action.payload;
    default:
      return state;
  }
};

const calculateTotal = (items: CartItem[]) => {
  return items.reduce((acc, item) => acc + ((item.price + (item.selectedLens?.price || 0)) * item.quantity), 0);
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  // Helper to get storage key
  const getStorageKey = (uid?: string | null) => `optistyle_cart_${uid || 'guest'}`;

  const [state, dispatch] = useReducer(cartReducer, { items: [], isOpen: false, total: 0 }, (initial) => {
    try {
      // Initial load: Try to load guest cart first if no user, or user cart if user exists (though user might be null initially)
      // Since useAuth might take a moment, we default to 'guest' initially, and the Effect will handle the switch.
      const stored = localStorage.getItem('optistyle_cart_guest'); 
      return stored ? JSON.parse(stored) : initial;
    } catch (e) {
      return initial;
    }
  });

  // Effect: Switch cart when user changes
  useEffect(() => {
    const key = getStorageKey(user?.id);
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        dispatch({ type: 'LOAD_CART', payload: JSON.parse(stored) });
      } else {
        // If no saved cart for this user, start empty (or optionally merge guest cart?)
        // For now, let's keep them separate to avoid confusion.
        dispatch({ type: 'CLEAR_CART' });
      }
    } catch (e) {
      console.error("Failed to load cart", e);
    }
  }, [user]); // Runs when user logs in/out

  // Effect: Save cart to localStorage whenever state changes
  useEffect(() => {
    const key = getStorageKey(user?.id);
    localStorage.setItem(key, JSON.stringify(state));
  }, [state, user]);

  const addToCart = (product: Product, lens: LensOption, prescriptionFile?: File | null, manualPrescription?: ManualPrescription | null) => {
    if (product.stock <= 0) {
      console.warn("Cannot add out of stock product to cart");
      return;
    }
    dispatch({ 
      type: 'ADD_ITEM', 
      payload: { 
        ...product, 
        quantity: 1, 
        selectedLens: lens,
        prescriptionFile,
        manualPrescription
      } 
    });
  };

  return (
    <CartContext.Provider value={{ state, dispatch, addToCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
