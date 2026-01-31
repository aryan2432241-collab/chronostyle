import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Eye, Heart } from 'lucide-react';
import { Product } from '../types';
import { LENS_OPTIONS } from '../constants';
import { useCart } from '../context/CartContext';
import { Image } from './Image';

interface ProductCardProps {
  product: Product;
  wishlistIds?: string[];
  onToggleWishlist?: (e: React.MouseEvent, id: string) => void;
  className?: string;
  priority?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  wishlistIds = [],
  onToggleWishlist,
  className = '',
  priority = false
}) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const isWishlisted = wishlistIds.includes(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (product.stock === 0) return;

    if (product.type === 'contact-lenses') {
      navigate(`/product/${product.id}`);
    } else {
      addToCart(product, LENS_OPTIONS[0], null);
    }
  };

  return (
    <div className={`group bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-800 border-b-[6px] hover:border-b-[6px] hover:border-brand-600 dark:hover:border-brand-500 hover:-translate-y-1 active:border-b-2 active:translate-y-[2px] shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col h-full overflow-hidden ${className}`}>
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <Image
            src={(product.images && product.images[0]) || product.image}
            alt={product.name}
            className={`w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ${product.stock === 0 ? 'opacity-50 grayscale' : ''}`}
            loading={priority ? "eager" : "lazy"}
            // @ts-ignore - React Types update pending for fetchPriority
            fetchpriority={priority ? "high" : "auto"}
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2 pointer-events-none">
          {product.stock === 0 && (
            <span className="bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shadow-sm">
              Out of Stock
            </span>
          )}
          {product.stock > 0 && product.stock < 5 && (
            <span className="bg-red-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shadow-sm">
              Only {product.stock} Left
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        {onToggleWishlist && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleWishlist(e, product.id);
            }}
            className="absolute top-3 right-3 p-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-full text-slate-400 hover:text-red-500 dark:hover:text-red-400 shadow-sm transition-all hover:scale-110 z-10 active:scale-90"
            title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <Link to={`/product/${product.id}`} className="block mb-2">
          <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
            {product.shape} · {product.category}
          </p>
        </Link>

        <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="font-bold text-lg text-brand-900 dark:text-brand-400">
            ₹{product.price}
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`mt-4 w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${product.stock === 0
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            : 'bg-slate-900 dark:bg-brand-600/20 dark:text-brand-200 dark:border dark:border-brand-500/30 dark:hover:bg-brand-600 dark:hover:text-white dark:hover:border-transparent text-white hover:bg-brand-600 hover:text-white hover:shadow-lg hover:shadow-brand-500/20 active:scale-95'
            } py-3 md:py-2.5 touch-manipulation`}
        >
          {product.stock === 0 ? (
            'Out of Stock'
          ) : product.type === 'contact-lenses' ? (
            <>
              <Eye className="w-4 h-4" />
              <span>Select Power</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
