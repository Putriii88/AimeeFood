/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingBasket, ShieldCheck, MapPin, Notebook, ShoppingBag, TrendingUp } from 'lucide-react';
import { AppView } from '../types';

interface HeaderProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  cartCount: number;
  openCart: () => void;
  activeOrderCount: number;
}

export default function Header({
  currentView,
  setView,
  cartCount,
  openCart,
  activeOrderCount
}: HeaderProps) {
  const isHomeOrServiceView = currentView === 'webstore' || currentView === 'tracking' || currentView === 'invoice-viewer';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-xs">
      <div className="mx-auto flex max-w-7xl h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo & Name */}
        <div 
          onClick={() => setView('webstore')} 
          className="flex cursor-pointer items-center space-x-3 transition active:scale-95"
          id="brand-logo-trigger"
        >
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
            A
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-emerald-950">
              Aimee Food <span className="text-emerald-500 font-normal italic text-xs hidden sm:inline">Healthy & Steamed</span>
            </h1>
            <p className="font-mono text-[9px] text-slate-400 uppercase tracking-wider block sm:hidden">POS-ACTIVE</p>
          </div>
        </div>

        {/* Navigation Menus */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            id="nav-webstore-btn"
            onClick={() => setView('webstore')}
            className={`flex items-center space-x-1.5 rounded border px-3 py-1 text-xs font-bold uppercase tracking-wider transition-all ${
              currentView === 'webstore'
                ? 'bg-slate-50 border-slate-300 text-emerald-800'
                : 'bg-white border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 text-emerald-600" />
            <span>Webstore</span>
          </button>

          {isHomeOrServiceView && (
            <>
              <button
                id="nav-tracking-btn"
                onClick={() => setView('tracking')}
                className={`flex items-center space-x-1.5 rounded border px-3 py-1 text-xs font-bold uppercase tracking-wider transition-all relative ${
                  currentView === 'tracking'
                    ? 'bg-slate-50 border-slate-300 text-emerald-800'
                    : 'bg-white border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                <span>Lacak Pengiriman</span>
                {activeOrderCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-orange-600 text-[8px] font-bold text-white animate-pulse">
                    {activeOrderCount}
                  </span>
                )}
              </button>

              <button
                id="nav-invoice-btn"
                onClick={() => setView('invoice-viewer')}
                className={`flex items-center space-x-1.5 rounded border px-3 py-1 text-xs font-bold uppercase tracking-wider transition-all ${
                  currentView === 'invoice-viewer'
                    ? 'bg-slate-50 border-slate-300 text-emerald-800'
                    : 'bg-white border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Notebook className="h-3.5 w-3.5 text-emerald-600" />
                <span>Lihat Invoice</span>
              </button>
            </>
          )}

          <div className="h-4 w-px bg-slate-200 mx-2" />

          <button
            id="nav-pos-btn"
            onClick={() => setView('pos-dashboard')}
            className={`flex items-center space-x-1.5 rounded border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
              currentView === 'pos-dashboard'
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                : 'border-slate-200 bg-white text-emerald-800 hover:bg-emerald-50'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Merchant PoS Admin</span>
          </button>
        </nav>

        {/* Right Actions: Cart and Mobile Burger / Info */}
        <div className="flex items-center space-x-3">
          {/* Active Storefront status label in the header of Design HTML */}
          <span className="hidden lg:inline-block px-2.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-bold uppercase text-[10px] tracking-wider shrink-0">
            Active Storefront
          </span>

          {/* Shopping Cart Button */}
          <button
            id="header-cart-btn"
            onClick={openCart}
            className="group relative flex h-9 w-9 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-600 transition-all cursor-pointer shadow-xs"
            aria-label="Buka Keranjang Belanja"
          >
            <ShoppingBag className="h-4.5 w-4.5 transition-transform group-hover:scale-105" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white shadow-xs ring-1 ring-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sticky Secondary Navigation */}
      <div className="flex md:hidden border-t border-gray-100 bg-gray-50/90 px-2 py-1.5 justify-around text-center">
        <button
          onClick={() => setView('webstore')}
          className={`flex flex-col items-center py-1 text-[11px] font-semibold ${
            isHomeOrServiceView ? 'w-1/4' : 'w-1/2'
          } ${currentView === 'webstore' ? 'text-emerald-700' : 'text-gray-500'}`}
        >
          <ShoppingBag className="h-4.5 w-4.5 mb-0.5" />
          <span>Webstore</span>
        </button>
        {isHomeOrServiceView && (
          <>
            <button
              onClick={() => setView('tracking')}
              className={`flex flex-col items-center py-1 text-[11px] font-semibold w-1/4 relative ${
                currentView === 'tracking' ? 'text-emerald-700' : 'text-gray-500'
              }`}
            >
              <MapPin className="h-4.5 w-4.5 mb-0.5" />
              <span>Lacak</span>
              {activeOrderCount > 0 && (
                <span className="absolute top-0.5 right-4 h-3.5 w-3.5 flex items-center justify-center rounded-full bg-orange-500 text-[8px] font-bold text-white">
                  {activeOrderCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setView('invoice-viewer')}
              className={`flex flex-col items-center py-1 text-[11px] font-semibold w-1/4 ${
                currentView === 'invoice-viewer' ? 'text-emerald-700' : 'text-gray-500'
              }`}
            >
              <Notebook className="h-4.5 w-4.5 mb-0.5" />
              <span>Invoice</span>
            </button>
          </>
        )}
        <button
          onClick={() => setView('pos-dashboard')}
          className={`flex flex-col items-center py-1 text-[11px] font-semibold ${
            isHomeOrServiceView ? 'w-1/4' : 'w-1/2'
          } ${currentView === 'pos-dashboard' ? 'text-emerald-600' : 'text-emerald-800/60'}`}
        >
          <TrendingUp className="h-4.5 w-4.5 mb-0.5" />
          <span>PoS Admin</span>
        </button>
      </div>
    </header>
  );
}
