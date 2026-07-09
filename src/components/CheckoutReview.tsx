/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, 
  MapPin, 
  Phone, 
  CreditCard, 
  FileText, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  ShoppingBag,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { Order, CartItem } from '../types';
import { formatRupiah, BANK_ACCOUNTS } from '../data';

interface CheckoutReviewProps {
  pendingOrder: Order;
  onConfirm: (finalOrder: Order) => void;
  onCancel: () => void;
}

export default function CheckoutReview({ pendingOrder, onConfirm, onCancel }: CheckoutReviewProps) {
  // Allow user to change payment method during review if they desire
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'Mandiri' | 'BNI' | 'BCA' | 'BRI'>(pendingOrder.paymentMethod);

  const subtotal = pendingOrder.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shippingFee = subtotal > 100000 ? 0 : 8000;
  const grandTotal = subtotal + shippingFee;

  const handleConfirmOrder = () => {
    // Construct final order
    const finalOrder: Order = {
      ...pendingOrder,
      paymentMethod,
      totalPrice: grandTotal,
      bankAccountDetails: paymentMethod !== 'COD' ? BANK_ACCOUNTS[paymentMethod] : undefined
    };
    onConfirm(finalOrder);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 font-sans">
      
      {/* Header Back Link */}
      <button 
        onClick={onCancel}
        className="flex items-center space-x-1 text-slate-500 hover:text-slate-800 font-bold uppercase text-[10px] tracking-wider mb-4 transition"
        id="review-back-btn"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Kembali ke Webstore / Keranjang</span>
      </button>

      {/* Page Title & Context */}
      <div className="mb-6">
        <h1 className="text-xl font-black text-slate-900 flex items-center gap-2 uppercase tracking-wide">
          <ShieldCheck className="h-5.5 w-5.5 text-emerald-600 animate-pulse" />
          <span>Tinjau & Konfirmasi Pesanan</span>
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Silakan tinjau kembali data pengiriman, rincian produk, dan metode pembayaran Anda sebelum melakukan konfirmasi pesanan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column (5 units wide): Customer details & Payment Options */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Data Diri (Penerima) */}
          <div className="bg-white rounded border border-slate-200 p-4 shadow-xs">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-emerald-600" />
              <span>Data Diri Penerima</span>
            </h2>
            <div className="space-y-2 text-xs">
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Nama Penerima</p>
                <p className="font-bold text-slate-800 uppercase text-xs mt-0.5">{pendingOrder.customerName}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Nomor WhatsApp</p>
                <p className="font-mono font-semibold text-slate-700 mt-0.5 flex items-center gap-1">
                  <Phone className="h-3 w-3 text-slate-400" /> {pendingOrder.phone}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Alamat Rumah</p>
                <p className="text-slate-600 font-medium leading-relaxed mt-0.5 flex items-start gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                  <span>{pendingOrder.address}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Metode Pembayaran COD & Bank */}
          <div className="bg-white rounded border border-slate-200 p-4 shadow-xs">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2 mb-3 flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
              <span>Pilihan Metode Pembayaran</span>
            </h2>
            <p className="text-[10px] text-slate-400 font-medium mb-3">
              Anda dapat mengubah pilihan metode pembayaran yang tertera di bawah sebelum konfirmasi:
            </p>

            <div className="space-y-2">
              {/* COD Option */}
              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-2.5 rounded border text-left cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'COD'
                    ? 'border-emerald-600 bg-emerald-50/40 font-bold text-emerald-800'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
                id="review-pay-cod"
              >
                <div>
                  <p className="text-xs font-bold">COD (Cash on Delivery)</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Bayar tunai di tempat saat makanan sehat Anda sampai.</p>
                </div>
                {paymentMethod === 'COD' && <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />}
              </div>

              {/* Bank Mandiri */}
              <div
                onClick={() => setPaymentMethod('Mandiri')}
                className={`p-2.5 rounded border text-left cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'Mandiri'
                    ? 'border-emerald-600 bg-emerald-50/40 font-bold text-emerald-800'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
                id="review-pay-mandiri"
              >
                <div>
                  <p className="text-xs font-bold">Bank Mandiri</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Transfer Bank Mandiri Virtual Account.</p>
                </div>
                {paymentMethod === 'Mandiri' && <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />}
              </div>

              {/* Bank BRI */}
              <div
                onClick={() => setPaymentMethod('BRI')}
                className={`p-2.5 rounded border text-left cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'BRI'
                    ? 'border-emerald-600 bg-emerald-50/40 font-bold text-emerald-800'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
                id="review-pay-bri"
              >
                <div>
                  <p className="text-xs font-bold">Bank BRI</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Transfer ke Virtual Account Bank BRI.</p>
                </div>
                {paymentMethod === 'BRI' && <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />}
              </div>

              {/* Bank BCA */}
              <div
                onClick={() => setPaymentMethod('BCA')}
                className={`p-2.5 rounded border text-left cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'BCA'
                    ? 'border-emerald-600 bg-emerald-50/40 font-bold text-emerald-800'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
                id="review-pay-bca"
              >
                <div>
                  <p className="text-xs font-bold">Bank BCA</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Transfer ke Virtual Account Bank BCA.</p>
                </div>
                {paymentMethod === 'BCA' && <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />}
              </div>

              {/* Bank BNI */}
              <div
                onClick={() => setPaymentMethod('BNI')}
                className={`p-2.5 rounded border text-left cursor-pointer transition-all flex items-center justify-between ${
                  paymentMethod === 'BNI'
                    ? 'border-emerald-600 bg-emerald-50/40 font-bold text-emerald-800'
                    : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
                id="review-pay-bni"
              >
                <div>
                  <p className="text-xs font-bold">Bank BNI</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Transfer ke Virtual Account Bank BNI.</p>
                </div>
                {paymentMethod === 'BNI' && <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />}
              </div>
            </div>

            {/* Display Transfer Info if Bank is chosen */}
            {paymentMethod !== 'COD' && (
              <div className="mt-3 rounded border border-slate-200 bg-slate-50 p-2 text-[10px] space-y-1">
                <p className="font-bold text-slate-700">Tujuan Transfer:</p>
                <p className="font-semibold text-slate-600">{BANK_ACCOUNTS[paymentMethod].bankName}</p>
                <p className="font-mono font-bold text-emerald-700 text-xs">
                  {BANK_ACCOUNTS[paymentMethod].accountNumber}
                </p>
                <p className="text-slate-500">a.n. {BANK_ACCOUNTS[paymentMethod].accountHolder}</p>
                <p className="text-[9px] text-slate-400 italic font-medium leading-normal">
                  *Silakan transfer sesuai nominal Grand Total agar pembayaran dapat segera diverifikasi oleh sistem Aimee Food.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* Right column (7 units wide): Purchase Invoice and Action Button */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          
          {/* Tampilan Invoice Pembelian */}
          <div 
            id="review-invoice-preview"
            className="bg-slate-900 text-white border border-slate-800 rounded p-5 sm:p-6 font-sans shadow-md"
          >
            {/* Invoice Header */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-6.5 h-6.5 bg-emerald-600 rounded flex items-center justify-center text-white text-xs font-bold">
                    A
                  </div>
                  <span className="font-bold text-xs uppercase tracking-tight text-emerald-400">Aimee food</span>
                </div>
                <div className="mt-1 text-[9px] text-slate-400 leading-normal font-medium">
                  <p>DKI Jakarta, Indonesia</p>
                  <p>WhatsApp: 0812-3456-7890</p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-slate-400 block">
                  INVOICE PEMBELIAN
                </span>
                <span className="text-[8px] font-mono font-bold text-emerald-400 block mt-0.5">
                  ID: {pendingOrder.id}
                </span>
              </div>
            </div>

            {/* Recipient Overview inside Invoice */}
            <div className="my-3.5 grid grid-cols-2 gap-4 text-[10px] text-slate-400 leading-normal">
              <div>
                <p className="font-bold text-slate-500 uppercase tracking-wider">Dikirim Kepada:</p>
                <p className="font-bold text-white uppercase">{pendingOrder.customerName}</p>
                <p className="font-mono text-slate-300">{pendingOrder.phone}</p>
                <p className="text-[9px] line-clamp-1">{pendingOrder.address}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-500 uppercase tracking-wider">Sistem Pembayaran:</p>
                <p className="font-bold text-white uppercase">
                  {paymentMethod === 'COD' ? 'COD' : `TRANSFER ${paymentMethod}`}
                </p>
                <p className={`font-bold ${paymentMethod === 'COD' ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {paymentMethod === 'COD' ? 'Bayar di Tempat' : 'LUNAS (Sistem)'}
                </p>
              </div>
            </div>

            {/* List of Products (Nama Produk, Jumlah, Harga) */}
            <div className="my-4">
              <p className="font-bold text-slate-400 uppercase tracking-widest text-[9px] mb-2">Rincian Menu Makanan</p>
              <div className="space-y-1.5 divide-y divide-white/5 font-mono text-[11px] text-slate-300">
                {pendingOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start py-1.5 first:pt-0">
                    <div className="flex-1 pr-4">
                      <p className="font-sans font-bold text-white uppercase text-[11px]">{item.product.name}</p>
                      <p className="text-[9px] text-teal-500 uppercase font-sans font-medium">{item.product.packageType}</p>
                    </div>
                    <div className="flex items-center space-x-6 text-right flex-shrink-0">
                      <span>x{item.quantity}</span>
                      <span className="text-slate-400">{formatRupiah(item.product.price)}</span>
                      <span className="font-bold text-white min-w-[70px]">
                        {formatRupiah(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Price Blocks */}
            <div className="border-t border-white/10 pt-3 space-y-1 text-[11px] font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal Pesanan</span>
                <span className="text-white">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Biaya Kirim (Kurir Aimee)</span>
                <span className="text-white">
                  {shippingFee === 0 ? 'Gratis Ongkir' : formatRupiah(shippingFee)}
                </span>
              </div>
              <div className="border-t border-dashed border-white/25 pt-2 flex justify-between text-xs font-bold text-white">
                <span className="font-sans">Grand Total Belanja</span>
                <span className="text-emerald-400 text-sm">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            {/* Signature Block */}
            <div className="mt-4 pt-3 border-t border-dashed border-white/5 flex justify-between items-center text-[9px] text-slate-500">
              <p>Diterbitkan tanggal {new Date().toLocaleDateString('id-ID')}</p>
              <p className="font-sans text-[8px] font-bold bg-white/5 text-slate-400 px-1.5 py-0.5 rounded">
                DOKUMEN ASLI
              </p>
            </div>
          </div>

          {/* Confirm Button */}
          <button
            id="review-confirm-order-btn"
            onClick={handleConfirmOrder}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded shadow-lg shadow-emerald-950/20 transition-all cursor-pointer uppercase text-xs tracking-wider text-center flex items-center justify-center space-x-2"
          >
            <ShieldCheck className="h-4.5 w-4.5" />
            <span>KONFIRMASI & PROSES PESANAN SEKARANG</span>
          </button>

          <p className="text-[10px] text-slate-400 text-center font-medium font-sans">
            Dengan mengonfirmasi pesanan, Anda setuju untuk memesan catering sehat dari Aimee Food dan pesanan Anda akan segera diproses pengirimannya.
          </p>

        </div>

      </div>
      
    </div>
  );
}
