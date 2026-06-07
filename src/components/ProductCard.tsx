/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Eye, AlertCircle } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  // Calculate total stock available across all sizes
  const totalStock = (Object.values(product.sizes) as number[]).reduce((sum, count) => sum + count, 0);
  const isOutOfStock = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 10;

  return (
    <div 
      className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer hover:-translate-y-1"
      onClick={() => onSelect(product)}
      id={`prod-card-${product.id}`}
    >
      {/* Product Image Frame */}
      <div className="relative aspect-5/6 bg-gray-50 overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />

        {/* Categories / Tag overlays */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="bg-black text-white px-2.5 py-1 rounded-md text-[10px] font-mono tracking-wider uppercase font-bold">
            {product.category}
          </span>
          <span className="bg-white/90 backdrop-blur-xs text-gray-800 px-2.5 py-1 rounded-md text-[10px] font-bold shadow-xs">
            {product.subcategory}
          </span>
        </div>

        {/* Out of Stock banner overlay */}
        {isOutOfStock ? (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-red-600 text-white font-extrabold text-sm px-4 py-2 rounded-lg uppercase tracking-widest shadow-lg">
              Sold Out
            </span>
          </div>
        ) : isLowStock ? (
          <div className="absolute bottom-3 left-3 bg-orange-600/90 backdrop-blur-xs text-white px-2 py-1 rounded-md text-[10px] font-bold flex items-center space-x-1 shadow-md">
            <AlertCircle className="w-3 h-3 animate-pulse" />
            <span>Only {totalStock} Left!</span>
          </div>
        ) : (
          <div className="absolute bottom-3 left-3 bg-slate-900/95 backdrop-blur-xs text-white px-2 py-1 rounded-md text-[10px] font-bold">
            ⚡ Ready Stock
          </div>
        )}

        {/* Quick View Action button hover overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button className="bg-white text-black font-semibold text-xs px-4 py-2.5 rounded-full shadow-lg flex items-center space-x-2 transform translate-y-3 group-hover:translate-y-0 transition-all duration-300">
            <Eye className="w-4 h-4" />
            <span>Quick View & Buy</span>
          </button>
        </div>
      </div>

      {/* Details Area */}
      <div className="p-4.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-1 text-amber-500 mb-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <span className="text-xs font-bold text-gray-700">{product.rating}</span>
            <span className="text-[10px] text-gray-400 font-mono">({product.sku})</span>
          </div>
          <h3 className="font-bold text-gray-900 text-sm line-clamp-1 group-hover:text-black transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 line-clamp-2 mt-1 font-sans">
            {product.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 block font-mono h-3">PRICE</span>
            <div className="flex items-baseline space-x-1 mt-0.5">
              <span className="text-lg font-black text-orange-600">₹{product.price}</span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-[10px] text-gray-400 font-mono line-through">₹{product.mrp}</span>
              )}
            </div>
          </div>
          
          {/* Sizing Preview indicators */}
          <div className="flex space-x-0.5" title="Sizing availability">
            {(Object.entries(product.sizes) as [string, number][]).map(([size, count]) => (
              <span 
                key={size} 
                className={`w-5 h-5 text-[9px] font-bold rounded-sm flex items-center justify-center font-mono ${
                  count > 0 
                    ? 'bg-gray-100 text-gray-800' 
                    : 'bg-gray-50 text-gray-300 line-through'
                }`}
              >
                {size}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
