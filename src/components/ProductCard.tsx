/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingCart, Flame, Sparkles, Check, Plus } from 'lucide-react';
import { Product } from '../types';
import { formatRupiah } from '../data';

interface ProductCardProps {
  key?: string;
  product: Product;
  onAddToCart: (product: Product) => void;
  isInCart: boolean;
}

export default function ProductCard({ product, onAddToCart, isInCart }: ProductCardProps) {
  // Color presets for Packages
  const getPackageBadgeStyles = (pkg: string) => {
    switch (pkg) {
      case 'Paket 1':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Paket 2':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Paket 3':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-emerald-50 text-emerald-800 border-emerald-100';
    }
  };

  // Estimate calorie count based on ID/Price for a fun aesthetic health touch
  const getCalories = () => {
    if (product.category === 'Salad') {
      return product.price > 40000 ? '380 kkal' : '220 kkal';
    } else {
      return product.price > 35000 ? '420 kkal' : '290 kkal';
    }
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded border border-slate-200 bg-white shadow-xs hover:border-emerald-300 transition-colors cursor-pointer"
    >
      {/* Category & Package Tag */}
      <div className="absolute top-2 left-2 z-10 flex flex-col space-y-1 items-start">
        <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-xs">
          {product.category}
        </span>
        <span className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${getPackageBadgeStyles(product.packageType)}`}>
          {product.packageType}
        </span>
      </div>

      {/* Product Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-50 border-b border-slate-100">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-102"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        {/* Subtle Colored Overlay */}
        <div className="absolute inset-0 bg-emerald-600/5 mix-blend-multiply" />
        
        {/* Calorie Indicator */}
        <div className="absolute bottom-2 right-2 flex items-center space-x-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur-xs">
          <Flame className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
          <span>{getCalories()}</span>
        </div>
      </div>

      {/* Product Content */}
      <div className="flex flex-1 flex-col p-2.5">
        <h3 className="font-sans text-xs font-bold truncate uppercase tracking-wide text-slate-800 group-hover:text-emerald-700 transition-colors" title={product.name}>
          {product.name}
        </h3>
        
        <p className="mt-1 font-sans text-[11px] text-slate-500 line-clamp-2 flex-1 leading-normal">
          {product.description}
        </p>

        {/* Stock & Recommendation */}
        <div className="mt-2 flex items-center justify-between text-[10px] font-bold">
          <span className={product.stock <= 5 ? 'text-rose-600' : 'text-slate-400'}>
            STOK: {product.stock > 0 ? `${product.stock} PORSI` : 'HABIS'}
          </span>
          {product.price > 35000 && (
            <span className="flex items-center text-teal-600 font-bold uppercase text-[9px]">
              <Sparkles className="mr-0.5 h-2.5 w-2.5" /> REKOMENDASI DIET
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="my-2 h-px bg-slate-100" />

        {/* Price & Action Button */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">Harga</span>
            <span className="text-emerald-600 font-mono font-bold text-sm underline decoration-emerald-200 decoration-2">
              {formatRupiah(product.price)}
            </span>
          </div>

          <button
            id={`add-to-cart-btn-${product.id}`}
            onClick={() => product.stock > 0 && onAddToCart(product)}
            disabled={product.stock === 0}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              product.stock === 0
                ? 'bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100'
                : isInCart
                ? 'bg-emerald-600 text-white shadow-xs cursor-pointer hover:bg-emerald-700'
                : 'bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-600 cursor-pointer'
            }`}
            title={isInCart ? 'Sudah ditambahkan' : 'Tambah ke Keranjang'}
          >
            {isInCart ? (
              <Check className="h-3.5 w-3.5 stroke-[3px]" />
            ) : (
              <Plus className="h-3.5 w-3.5 stroke-[3px]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
