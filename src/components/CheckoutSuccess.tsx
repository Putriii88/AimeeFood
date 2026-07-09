/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CheckCircle, 
  Key, 
  Copy, 
  Check, 
  Navigation, 
  FileText, 
  ShoppingBag, 
  ArrowRight,
  ShieldCheck,
  User,
  MapPin,
  Calendar
} from 'lucide-react';
import { Order } from '../types';
import { formatRupiah } from '../data';

interface CheckoutSuccessProps {
  order: Order;
  onGoToTracking: () => void;
  onGoToInvoice: () => void;
  onBackToWebstore: () => void;
}

export default function CheckoutSuccess({ order, onGoToTracking, onGoToInvoice, onBackToWebstore }: CheckoutSuccessProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const copyToClipboard = (text: string, type: 'code' | 'id') => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 font-sans">
      
      {/* Success Hero */}
      <div className="text-center mb-8">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4 border-2 border-emerald-500/20">
          <CheckCircle className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Pesanan Berhasil Dibuat!</h1>
        <p className="mt-1.5 text-xs text-slate-500 max-w-md mx-auto">
          Terima kasih telah berbelanja makanan sehat di Aimee Food. Pesanan Anda telah masuk antrean dapur sehat kami.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Side: Secure Key Card */}
        <div className="md:col-span-5 space-y-4">
          
          {/* PRIVATE ACCESS CODE BOARD */}
          <div className="bg-slate-900 text-white rounded border border-slate-800 p-5 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 bg-emerald-500/10 rounded-full blur-xl" />
            
            <div className="flex items-center space-x-1.5 mb-3 border-b border-white/10 pb-2.5">
              <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Akses Private Aktif</span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
              Demi keamanan data Anda, sistem pelacakan pengiriman dan invoice saat ini bersifat <strong className="text-white">PRIVATE</strong>. Gunakan kode otomatis berikut untuk mengaksesnya nanti:
            </p>

            {/* Order ID display */}
            <div className="space-y-1 mb-3.5">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">ID PESANAN</label>
              <div className="flex items-center justify-between bg-white/5 rounded border border-white/10 p-2 font-mono">
                <span className="text-xs font-bold text-white">{order.id}</span>
                <button 
                  onClick={() => copyToClipboard(order.id, 'id')}
                  className="text-slate-400 hover:text-white transition cursor-pointer"
                  title="Salin ID Pesanan"
                >
                  {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Access Code display */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                <Key className="h-3 w-3" />
                <span>KODE AUTENTIKASI OTOMATIS</span>
              </label>
              <div className="flex items-center justify-between bg-emerald-950/40 rounded border border-emerald-500/20 p-2.5 font-mono">
                <span className="text-sm font-black text-emerald-400 tracking-wider">{order.accessCode}</span>
                <button 
                  onClick={() => copyToClipboard(order.accessCode, 'code')}
                  className="text-emerald-500 hover:text-emerald-400 transition cursor-pointer"
                  title="Salin Kode Autentikasi"
                >
                  {copiedCode ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <p className="text-[9px] text-slate-400 italic mt-3.5 leading-normal">
              *Catat atau salin kode ini. Kode ini dibuat secara otomatis dan unik hanya untuk Anda demi perlindungan privasi alamat dan nomor WhatsApp.
            </p>
          </div>

          {/* Quick Info Box */}
          <div className="rounded border border-slate-200 bg-white p-4 text-xs space-y-2">
            <h4 className="font-bold text-slate-800 uppercase text-[10px] tracking-wider flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>Estimasi Pengiriman</span>
            </h4>
            <p className="text-slate-600 font-medium leading-relaxed font-sans text-[11px]">
              Kurir kami akan langsung mengemas hidangan Anda. Pengantaran diperkirakan selesai dalam waktu <strong className="text-slate-800 font-bold">30 - 45 Menit</strong> dari sekarang.
            </p>
          </div>

        </div>

        {/* Right Side: Order Summary Review */}
        <div className="md:col-span-7 space-y-4">
          
          {/* Order Details Panel */}
          <div className="bg-white rounded border border-slate-200 p-4 shadow-xs">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3">
              Rincian Pengiriman & Menu
            </h3>

            {/* Recipient details */}
            <div className="grid grid-cols-2 gap-4 text-xs mb-3.5">
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Penerima</p>
                <p className="font-bold text-slate-800 uppercase mt-0.5">{order.customerName}</p>
                <p className="font-mono text-slate-500 text-[11px] mt-0.5">{order.phone}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Metode Bayar</p>
                <p className="font-bold text-slate-800 uppercase mt-0.5">{order.paymentMethod}</p>
                <p className="text-emerald-600 text-[10px] font-bold mt-0.5">
                  {order.paymentMethod === 'COD' ? 'Bayar Di Tempat' : 'Lunas (E-Transfer)'}
                </p>
              </div>
            </div>

            <div className="mb-3.5">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Alamat Rumah</p>
              <p className="text-slate-600 font-medium text-[11px] leading-relaxed mt-0.5">{order.address}</p>
            </div>

            {/* Purchased Items */}
            <div className="border-t border-slate-100 pt-3">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Menu Makanan Sehat</p>
              <div className="space-y-1 text-xs">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1 border-b border-slate-50 last:border-0 font-medium">
                    <span className="text-slate-700">{item.product.name} ({item.product.packageType})</span>
                    <div className="space-x-3 text-right">
                      <span className="text-slate-400">x{item.quantity}</span>
                      <span className="font-mono font-bold text-slate-800">{formatRupiah(item.product.price * item.quantity)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grand Total */}
            <div className="border-t border-slate-100 pt-2.5 mt-2.5 flex justify-between items-center text-xs font-bold text-slate-800">
              <span className="uppercase text-[10px] tracking-wider text-slate-400">Grand Total</span>
              <span className="font-mono text-emerald-700 text-sm">{formatRupiah(order.totalPrice)}</span>
            </div>
          </div>

          {/* Action Buttons to direct pages */}
          <div className="space-y-2">
            <button
              onClick={onGoToTracking}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded shadow-xs transition-all cursor-pointer uppercase text-xs tracking-wider flex items-center justify-center space-x-1.5"
            >
              <Navigation className="h-4 w-4" />
              <span>Lacak Pengiriman Real-Time</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onGoToInvoice}
                className="bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-slate-700 font-bold py-2.5 rounded transition cursor-pointer uppercase text-[10px] tracking-wider flex items-center justify-center space-x-1"
              >
                <FileText className="h-3.5 w-3.5 text-emerald-600" />
                <span>Lihat Invoice</span>
              </button>

              <button
                onClick={onBackToWebstore}
                className="bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold py-2.5 rounded transition cursor-pointer uppercase text-[10px] tracking-wider flex items-center justify-center space-x-1"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Belanja Lagi</span>
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
