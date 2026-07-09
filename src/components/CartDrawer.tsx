/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShieldCheck, CreditCard, ShoppingBag, Truck, Check } from 'lucide-react';
import { CartItem, Order } from '../types';
import { formatRupiah, BANK_ACCOUNTS } from '../data';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckoutInitiate: (order: Order) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutInitiate
}: CartDrawerProps) {
  // Form State
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Mandiri' | 'BNI' | 'BCA' | 'BRI'>('COD');
  
  // Validation State
  const [errors, setErrors] = useState<{ name?: string; address?: string; phone?: string }>({});

  if (!isOpen) return null;

  // Calculations
  const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const itemsPrice = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shippingFee = itemsPrice > 100000 ? 0 : 8000; // Free shipping over 100k
  const grandTotal = itemsPrice + shippingFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};

    if (!name.trim()) newErrors.name = 'Nama lengkap wajib diisi';
    if (!address.trim()) newErrors.address = 'Alamat lengkap wajib diisi';
    if (!phone.trim()) {
      newErrors.phone = 'Nomor telepon wajib diisi';
    } else if (phone.length < 9) {
      newErrors.phone = 'Nomor telepon tidak valid';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    // Generate simulated order
    const orderId = `AIMEE-${Date.now().toString().slice(-6)}`;
    const accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const bankDetails = paymentMethod !== 'COD' ? BANK_ACCOUNTS[paymentMethod] : undefined;

    const newOrder: Order = {
      id: orderId,
      customerName: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      items: [...cartItems],
      totalPrice: grandTotal,
      totalQuantity: totalQuantity,
      paymentMethod,
      status: 'packing',
      createdAt: new Date().toISOString(),
      accessCode,
      bankAccountDetails: bankDetails
    };

    onCheckoutInitiate(newOrder);
    
    // Reset Form
    setName('');
    setAddress('');
    setPhone('');
    setPaymentMethod('COD');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      {/* Background overlay */}
      <div 
        className="absolute inset-0 bg-gray-900/60 transition-opacity backdrop-blur-xs" 
        onClick={onClose}
        id="cart-overlay-dismiss"
      />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md transform bg-white shadow-2xl transition-all duration-500 flex flex-col h-full border-l border-emerald-100">
          
          {/* Cart Header */}
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-emerald-50/50">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-5 w-5 text-emerald-700" />
              <h2 className="text-base font-extrabold text-emerald-950" id="slide-over-title">
                Keranjang Belanja <span className="text-emerald-600 font-medium">({totalQuantity})</span>
              </h2>
            </div>
            <button
              id="close-cart-drawer"
              type="button"
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-500 transition-colors"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
            
            {/* List of Items */}
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="h-16 w-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Keranjang masih kosong</h3>
                <p className="text-xs text-gray-500 max-w-xs mt-1">
                  Tambahkan beberapa salad segar atau makanan kukusan dari menu Aimee Food untuk mulai hidup sehat!
                </p>
                <button
                  id="empty-cart-back-btn"
                  onClick={onClose}
                  className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                >
                  Mulai Belanja
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Item Pesanan</h3>
                <div className="divide-y divide-gray-100">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex py-3 first:pt-0 last:pb-0 items-center">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-14 w-14 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex justify-between">
                          <h4 className="text-xs font-bold text-gray-900 line-clamp-1">{item.product.name}</h4>
                          <span className="font-mono text-xs font-bold text-gray-900 ml-2">
                            {formatRupiah(item.product.price * item.quantity)}
                          </span>
                        </div>
                        <p className="text-[10px] text-teal-600 font-semibold">{item.product.packageType}</p>
                        
                        {/* Quantity Counter & Delete Button */}
                        <div className="flex items-center justify-between mt-1.5">
                          <div className="flex items-center space-x-1 border border-gray-200 rounded-md p-0.5 bg-gray-50">
                            <button
                              id={`cart-decrease-${item.product.id}`}
                              onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                              className="p-1 text-gray-500 hover:text-emerald-700 hover:bg-white rounded transition"
                              aria-label="Kurangi jumlah"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-mono text-xs font-bold text-gray-800 w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              id={`cart-increase-${item.product.id}`}
                              onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                              className="p-1 text-gray-500 hover:text-emerald-700 hover:bg-white rounded transition"
                              aria-label="Tambah jumlah"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            id={`cart-delete-${item.product.id}`}
                            onClick={() => onRemoveItem(item.product.id)}
                            className="text-gray-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition"
                            title="Hapus item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Checkout Form */}
            {cartItems.length > 0 && (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 pt-4 border-t border-slate-200" id="checkout-form">
                <h3 className="font-bold text-xs uppercase tracking-widest text-slate-500">Data Pembeli & Pembayaran</h3>
                
                {/* Full Name */}
                <div className="space-y-1">
                  <label htmlFor="checkout-name" className="text-[10px] font-bold text-slate-400 uppercase block">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    id="checkout-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Lengkap Pembeli"
                    className={`w-full text-sm border-b py-1 focus:outline-none bg-transparent rounded-none transition-colors ${
                      errors.name 
                        ? 'border-rose-300 focus:border-rose-500' 
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {errors.name && <p className="text-[10px] text-rose-500 font-medium">{errors.name}</p>}
                </div>

                {/* WhatsApp / Phone */}
                <div className="space-y-1">
                  <label htmlFor="checkout-phone" className="text-[10px] font-bold text-slate-400 uppercase block">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    id="checkout-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Contoh: 081234567890"
                    className={`w-full text-sm border-b py-1 focus:outline-none bg-transparent rounded-none transition-colors ${
                      errors.phone 
                        ? 'border-rose-300 focus:border-rose-500' 
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {errors.phone && <p className="text-[10px] text-rose-500 font-medium">{errors.phone}</p>}
                </div>

                {/* Shipping Address */}
                <div className="space-y-1">
                  <label htmlFor="checkout-address" className="text-[10px] font-bold text-slate-400 uppercase block">
                    Alamat Pengiriman
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Jl. Melati No. 45, Kebayoran Baru, Jakarta Selatan, 12110"
                    className={`w-full text-sm border-b py-1 focus:outline-none h-16 resize-none bg-transparent rounded-none transition-colors ${
                      errors.address 
                        ? 'border-rose-300 focus:border-rose-500' 
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {errors.address && <p className="text-[10px] text-rose-500 font-medium">{errors.address}</p>}
                </div>

                {/* Payment Method Option Selector */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-2">
                    {/* COD Option */}
                    <div
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-2 rounded text-xs cursor-pointer transition-all flex flex-col items-center justify-center ${
                        paymentMethod === 'COD'
                          ? 'border-2 border-emerald-500 bg-emerald-50 font-bold text-emerald-700'
                          : 'border border-slate-200 font-medium text-slate-500 grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
                      }`}
                      id="pay-method-cod"
                    >
                      <span className="font-bold">COD</span>
                      <span className="text-[9px]">Bayar di Tempat</span>
                    </div>

                    {/* Bank BCA Option */}
                    <div
                      onClick={() => setPaymentMethod('BCA')}
                      className={`p-2 rounded text-xs cursor-pointer transition-all flex flex-col items-center justify-center ${
                        paymentMethod === 'BCA'
                          ? 'border-2 border-emerald-500 bg-emerald-50 font-bold text-emerald-700'
                          : 'border border-slate-200 font-medium text-slate-500 grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
                      }`}
                      id="pay-method-bca"
                    >
                      <span className="font-bold">Bank BCA</span>
                      <span className="text-[9px]">Transfer BCA</span>
                    </div>

                    {/* Bank Mandiri Option */}
                    <div
                      onClick={() => setPaymentMethod('Mandiri')}
                      className={`p-2 rounded text-xs cursor-pointer transition-all flex flex-col items-center justify-center ${
                        paymentMethod === 'Mandiri'
                          ? 'border-2 border-emerald-500 bg-emerald-50 font-bold text-emerald-700'
                          : 'border border-slate-200 font-medium text-slate-500 grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
                      }`}
                      id="pay-method-mandiri"
                    >
                      <span className="font-bold">Bank Mandiri</span>
                      <span className="text-[9px]">Transfer Mandiri</span>
                    </div>

                    {/* Bank BRI Option */}
                    <div
                      onClick={() => setPaymentMethod('BRI')}
                      className={`p-2 rounded text-xs cursor-pointer transition-all flex flex-col items-center justify-center ${
                        paymentMethod === 'BRI'
                          ? 'border-2 border-emerald-500 bg-emerald-50 font-bold text-emerald-700'
                          : 'border border-slate-200 font-medium text-slate-500 grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
                      }`}
                      id="pay-method-bri"
                    >
                      <span className="font-bold">Bank BRI</span>
                      <span className="text-[9px]">Transfer BRI</span>
                    </div>

                    {/* Bank BNI Option */}
                    <div
                      onClick={() => setPaymentMethod('BNI')}
                      className={`col-span-2 p-2 rounded text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 ${
                        paymentMethod === 'BNI'
                          ? 'border-2 border-emerald-500 bg-emerald-50 font-bold text-emerald-700'
                          : 'border border-slate-200 font-medium text-slate-500 grayscale opacity-60 hover:grayscale-0 hover:opacity-100'
                      }`}
                      id="pay-method-bni"
                    >
                      <span className="font-bold">Bank BNI</span>
                      <span className="text-[9px]">(Transfer Bank)</span>
                    </div>
                  </div>
                </div>

                {/* Instructions for Transfer Bank */}
                {paymentMethod !== 'COD' && (
                  <div className="rounded border border-slate-200 bg-slate-50 p-2 text-[11px] space-y-0.5">
                    <p className="font-bold text-slate-700">Tujuan Transfer:</p>
                    <p className="font-semibold text-slate-600">{BANK_ACCOUNTS[paymentMethod].bankName}</p>
                    <p className="font-mono font-bold text-emerald-700 text-xs">
                      {BANK_ACCOUNTS[paymentMethod].accountNumber}
                    </p>
                    <p className="text-slate-500">a.n. {BANK_ACCOUNTS[paymentMethod].accountHolder}</p>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Cart Footer */}
          {cartItems.length > 0 && (
            <div className="border-t border-slate-200 px-5 py-4 bg-white space-y-4">
              <div className="bg-slate-50 p-3 rounded border border-dashed border-slate-300 font-sans">
                <div className="flex justify-between text-xs mb-1 text-slate-600">
                  <span>Total Produk ({totalQuantity} Item)</span>
                  <span className="font-mono">{formatRupiah(itemsPrice)}</span>
                </div>
                <div className="flex justify-between text-xs mb-1 text-slate-600">
                  <span>Ongkir</span>
                  <span className="font-mono">
                    {shippingFee === 0 ? 'Gratis' : formatRupiah(shippingFee)}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <div className="text-[10px] text-emerald-600 text-right mb-1">
                    *Tambah Rp {formatRupiah(100000 - itemsPrice)} lagi untuk Gratis Ongkir!
                  </div>
                )}
                <div className="flex justify-between font-bold text-emerald-700 pt-2 border-t border-slate-200 mt-2">
                  <span>Grand Total</span>
                  <span className="font-mono">{formatRupiah(grandTotal)}</span>
                </div>
              </div>

              {/* Submit Checkout Button */}
              <button
                id="cart-submit-checkout-btn"
                onClick={handleCheckoutSubmit}
                className="w-full bg-emerald-600 text-white font-bold py-3 rounded shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-colors cursor-pointer uppercase text-xs tracking-wider text-center flex items-center justify-center space-x-2"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>LANJUT KE CHECK OUT</span>
              </button>

              <div className="flex items-center justify-center space-x-1.5 text-[10px] text-gray-400 font-medium">
                <span>Dikelola aman oleh Aimee Food PoS</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
