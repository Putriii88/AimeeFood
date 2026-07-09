/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { FileText, Printer, CheckCircle2, ShoppingBag, ShieldCheck, User, Calendar, MapPin, Phone, CreditCard, ChevronRight, Lock, ArrowLeft } from 'lucide-react';
import { Order } from '../types';
import { formatRupiah, ORDER_STATUS_LABELS } from '../data';
import PrivateAccessLock from './PrivateAccessLock';

interface InvoiceViewerProps {
  orders: Order[];
  onPrint?: () => void;
  unlockedOrderIds: string[];
  onUnlockOrder: (orderId: string) => void;
  initialOrderId?: string;
  onBackToWebstore: () => void;
}

export default function InvoiceViewer({ 
  orders, 
  unlockedOrderIds, 
  onUnlockOrder, 
  initialOrderId,
  onBackToWebstore
}: InvoiceViewerProps) {
  const sampleOrder: Order = {
    id: 'AIMEE-382901',
    customerName: 'Siti Rahmawati',
    address: 'Komp. Melati Indah Blok C3 No. 12, Kel. Jatibening, Kec. Pondok Gede, Kota Bekasi, Jawa Barat 17412',
    phone: '081298765432',
    items: [
      {
        product: {
          id: 'salad-pkg-1',
          name: 'Aimee Salad Sayur Organik (Paket 1)',
          category: 'Salad',
          price: 35000,
          image: '',
          description: '',
          packageType: 'Paket 1',
          stock: 10
        },
        quantity: 2
      },
      {
        product: {
          id: 'kukus-pkg-1',
          name: 'Dimsum Ayam Udang Kukus Aimee (Paket 1)',
          category: 'Kukusan',
          price: 30000,
          image: '',
          description: '',
          packageType: 'Paket 1',
          stock: 10
        },
        quantity: 1
      },
      {
        product: {
          id: 'salad-pkg-3',
          name: 'Aimee Salad Dada Ayam Panggang (Paket 3)',
          category: 'Salad',
          price: 48000,
          image: '',
          description: '',
          packageType: 'Paket 3',
          stock: 10
        },
        quantity: 1
      }
    ],
    totalPrice: 148000,
    totalQuantity: 4,
    paymentMethod: 'BCA',
    status: 'shipping',
    createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    accessCode: 'DEMO',
    bankAccountDetails: {
      bankName: 'Bank BCA',
      accountNumber: '801-4567-890',
      accountHolder: 'AIMEE FOOD INDONESIA'
    }
  };

  const unlockedOrders = orders.filter(o => unlockedOrderIds.includes(o.id));

  const getInitialSelectedId = () => {
    if (initialOrderId && unlockedOrderIds.includes(initialOrderId)) {
      return initialOrderId;
    }
    if (unlockedOrders.length > 0) {
      return unlockedOrders[0].id;
    }
    if (unlockedOrderIds.includes('AIMEE-382901')) {
      return 'AIMEE-382901';
    }
    return '';
  };

  const [selectedOrderId, setSelectedOrderId] = useState<string>(getInitialSelectedId);

  // Sync selectedOrderId if initialOrderId is passed and unlocked
  useEffect(() => {
    if (initialOrderId && unlockedOrderIds.includes(initialOrderId)) {
      setSelectedOrderId(initialOrderId);
    }
  }, [initialOrderId, unlockedOrderIds]);

  // Sync if selectedOrderId is empty but unlocked orders exist
  useEffect(() => {
    if (!selectedOrderId) {
      const initId = getInitialSelectedId();
      if (initId) {
        setSelectedOrderId(initId);
      }
    }
  }, [unlockedOrderIds]);

  // Toggle between Invoice Pembelian (Customer Copy) and Invoice Penjualan (Merchant Copy)
  const [invoiceType, setInvoiceType] = useState<'pembelian' | 'penjualan'>('pembelian');

  const activeOrder = orders.find(o => o.id === selectedOrderId) || (selectedOrderId === 'SAMPLE-99' ? sampleOrder : orders[0] || sampleOrder);

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'packing':
        return { text: 'Sedang Dikemas', color: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'shipping':
        return { text: 'Sedang Diantar', color: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'delivered':
        return { text: 'Sudah Diterima', color: 'bg-green-100 text-green-800 border-green-200' };
      default:
        return { text: 'Diproses', color: 'bg-gray-100 text-gray-800 border-gray-200' };
    }
  };

  // Safe subtotal calculation
  const subtotal = activeOrder.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const calculatedShipping = activeOrder.totalPrice - subtotal;

  const isUnlocked = !!(selectedOrderId && (
    unlockedOrderIds.includes(selectedOrderId) ||
    (selectedOrderId === 'AIMEE-382901' && unlockedOrderIds.includes('AIMEE-382901'))
  ));

  const handleUnlockSuccess = (unlockedId: string) => {
    onUnlockOrder(unlockedId);
    setSelectedOrderId(unlockedId);
  };

  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
              <FileText className="h-5 w-5 text-emerald-600" />
              <span>Sistem Invoice Transaksi</span>
            </h1>
            <p className="mt-1 text-xs text-slate-500 font-sans">
              Cetak dan kelola tagihan belanja (pembelian) untuk pelanggan & rekap omzet (penjualan) untuk merchant UMKM.
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              onClick={onBackToWebstore}
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 shadow-3xs transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-emerald-600" />
              <span>Kembali ke Webstore</span>
            </button>
          </div>
        </div>
        <PrivateAccessLock
          orders={orders}
          demoOrderIds={['AIMEE-382901']}
          onUnlockSuccess={handleUnlockSuccess}
          title="Buka Invoice Transaksi Private"
          description="Rincian tagihan (Invoice) di Aimee Food dilindungi secara aman. Silakan masukkan ID Pesanan dan Kode Autentikasi otomatis Anda untuk mencetak kwitansi pembelian Anda."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Page Title & Visual Headers */}
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
            <FileText className="h-5 w-5 text-emerald-600" />
            <span>Sistem Invoice Transaksi</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500 font-sans">
            Cetak dan kelola tagihan belanja (pembelian) untuk pelanggan & rekap omzet (penjualan) untuk merchant UMKM.
          </p>
        </div>
        <div className="mt-4 flex md:mt-0 md:ml-4 space-x-2">
          <button
            onClick={onBackToWebstore}
            className="inline-flex items-center space-x-1.5 px-4 py-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 shadow-3xs transition cursor-pointer mr-2"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-emerald-600" />
            <span>Kembali</span>
          </button>
          <button
            id="print-invoice-action-btn"
            onClick={handlePrint}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-500 hover:text-emerald-700 px-3 py-1.5 text-xs font-bold uppercase tracking-wider shadow-xs cursor-pointer transition active:scale-95"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Cetak Invoice</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Order Selector List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded border border-slate-200 p-3 shadow-xs">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Daftar Transaksi ({unlockedOrders.length + (unlockedOrderIds.includes('AIMEE-382901') ? 1 : 0)} item)
            </h2>
            
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
              {/* Show actual unlocked orders if any */}
              {unlockedOrders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => setSelectedOrderId(ord.id)}
                  className={`p-2.5 rounded border text-left cursor-pointer transition-all ${
                    selectedOrderId === ord.id
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                  id={`invoice-item-select-${ord.id}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs font-bold text-slate-800">{ord.id}</span>
                    <span className={`text-[8px] font-bold border rounded px-1.5 py-0.5 ${getStatusBadge(ord.status).color}`}>
                      {getStatusBadge(ord.status).text}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 mt-1 line-clamp-1 uppercase">{ord.customerName}</p>
                  <div className="flex justify-between items-center mt-1.5 text-[9px] text-slate-400 font-bold font-sans">
                    <span>{new Date(ord.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }).toUpperCase()}</span>
                    <span className="font-mono text-emerald-700">{formatRupiah(ord.totalPrice)}</span>
                  </div>
                </div>
              ))}

              {/* Sample Order representation if unlocked */}
              {unlockedOrderIds.includes('AIMEE-382901') && (
                <div
                  onClick={() => setSelectedOrderId('AIMEE-382901')}
                  className={`p-2.5 rounded border text-left cursor-pointer transition-all ${
                    selectedOrderId === 'AIMEE-382901'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-xs'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                  id="invoice-item-select-sample"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs font-bold text-slate-400">{sampleOrder.id} (Contoh)</span>
                    <span className="text-[8px] font-bold border rounded px-1.5 py-0.5 bg-blue-100 text-blue-800 border-blue-200">
                      Sedang Diantar
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 mt-1 line-clamp-1 uppercase">{sampleOrder.customerName}</p>
                  <div className="flex justify-between items-center mt-1.5 text-[9px] text-slate-400 font-bold font-sans">
                    <span>{new Date(sampleOrder.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }).toUpperCase()}</span>
                    <span className="font-mono text-teal-700">{formatRupiah(sampleOrder.totalPrice)}</span>
                  </div>
                </div>
              )}

              {/* Add lihat invoice lain button */}
              <button
                onClick={() => setSelectedOrderId('')}
                className="w-full p-2.5 rounded border border-dashed text-left font-bold text-xs uppercase flex items-center justify-center space-x-1.5 transition-all border-slate-300 text-slate-500 hover:bg-slate-50"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>+ Lihat Invoice Lain</span>
              </button>
            </div>
          </div>

          {/* Quick Notice Card */}
          <div className="rounded border border-slate-200 bg-white p-4 space-y-2">
            <h3 className="font-bold text-xs uppercase tracking-wider flex items-center space-x-1.5 text-slate-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Verifikasi Keaslian UMKM</span>
            </h3>
            <p className="text-[11px] leading-relaxed text-slate-500 font-sans">
              Setiap invoice yang diterbitkan oleh sistem **Aimee Food** telah terdaftar di database internal kami. Invoice pembelian berfungsi sebagai kwitansi klaim garansi kesegaran produk dalam 24 jam.
            </p>
          </div>
        </div>

        {/* Right Side: High-fidelity Invoice sheet layout */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          
          {/* Invoice Type Selection Switcher */}
          <div className="flex rounded bg-slate-100 p-1 self-start border border-slate-200">
            <button
              id="switch-invoice-pembelian-btn"
              onClick={() => setInvoiceType('pembelian')}
              className={`flex items-center space-x-1 px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all rounded-sm ${
                invoiceType === 'pembelian'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>Invoice Pembelian (Pelanggan)</span>
            </button>
            <button
              id="switch-invoice-penjualan-btn"
              onClick={() => setInvoiceType('penjualan')}
              className={`flex items-center space-x-1 px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all rounded-sm ${
                invoiceType === 'penjualan'
                  ? 'bg-white text-emerald-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>Invoice Penjualan (Rekap Toko)</span>
            </button>
          </div>

          {/* Core Printable Sheet Frame */}
          <div 
            id="printable-invoice-sheet"
            className="bg-slate-900 text-white border border-slate-800 rounded overflow-hidden p-6 sm:p-8 font-sans shadow-lg"
          >
            {/* INVOICE HEADER SECTION */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-white/10 pb-6">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center text-white text-sm font-bold">
                    A
                  </div>
                  <span className="font-bold text-base uppercase tracking-tight text-emerald-400">Aimee food</span>
                </div>
                <div className="mt-2 text-[11px] text-slate-400 space-y-0.5">
                  <p>Kawasan Dapur Sehat UMKM Blok B-7</p>
                  <p>DKI Jakarta, Indonesia</p>
                  <p>WhatsApp: 0812-3456-7890</p>
                </div>
              </div>

              <div className="sm:text-right">
                <span className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 block">
                  {invoiceType === 'pembelian' ? 'INVOICE PEMBELIAN' : 'INVOICE PENJUALAN'}
                </span>
                <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block mt-0.5">
                  Original Document (Copy #{invoiceType === 'pembelian' ? '1' : '2'})
                </span>
                <div className="mt-3 text-[10px] text-slate-400 space-y-0.5 sm:text-right font-medium">
                  <p>
                    <span className="text-slate-500">Nomor Invoice:</span>{' '}
                    <span className="font-mono font-bold text-white">{activeOrder.id}</span>
                  </p>
                  <p>
                    <span className="text-slate-500">Tanggal Transaksi:</span>{' '}
                    <span className="text-white font-bold">
                      {new Date(activeOrder.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* CUSTOMER & DELIVER TO DETAILS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6 text-[11px]">
              <div>
                <h4 className="font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  <User className="h-3 w-3 text-emerald-400" />
                  <span>Detail Penerima (Pelanggan)</span>
                </h4>
                <p className="font-bold text-xs text-white uppercase">{activeOrder.customerName}</p>
                <p className="text-slate-300 font-medium mt-0.5 flex items-center gap-1">
                  <Phone className="h-3 w-3 text-slate-500" /> {activeOrder.phone}
                </p>
                <div className="text-slate-400 font-medium mt-1 flex items-start gap-1 leading-relaxed">
                  <MapPin className="h-3 w-3 text-slate-500 flex-shrink-0 mt-0.5" />
                  <span>{activeOrder.address}</span>
                </div>
              </div>

              <div className="sm:text-right sm:border-l sm:border-white/10 sm:pl-6">
                <h4 className="font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1 sm:justify-end">
                  <CreditCard className="h-3 w-3 text-emerald-400" />
                  <span>Metode Pembayaran</span>
                </h4>
                <p className="font-bold text-white text-xs">
                  {activeOrder.paymentMethod === 'COD' ? 'COD (Cash On Delivery)' : `Transfer Bank ${activeOrder.paymentMethod}`}
                </p>
                <p className="text-slate-400 font-medium mt-0.5">
                  Status Pembayaran:{' '}
                  <span className={`font-bold uppercase ${activeOrder.paymentMethod === 'COD' ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {activeOrder.paymentMethod === 'COD' ? 'Bayar Saat Tiba' : 'LUNAS (Verifikasi Sistem)'}
                  </span>
                </p>
                {activeOrder.bankAccountDetails && (
                  <div className="mt-1.5 text-right text-[10px]">
                    <p className="text-slate-500">Telah ditransfer ke rekening toko:</p>
                    <p className="font-mono font-bold text-slate-300">
                      {activeOrder.bankAccountDetails.bankName} - {activeOrder.bankAccountDetails.accountNumber}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ITEMIZED TRANSACTIONS TABLE */}
            <div className="my-6">
              <h4 className="font-bold text-slate-400 uppercase tracking-widest mb-2 text-[11px]">Rincian Menu Yang Dipesan</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300 font-mono">
                  <thead className="bg-white/5 text-slate-200 font-bold uppercase border-b border-white/10">
                    <tr>
                      <th className="py-2 px-3">Nama Produk / Porsi</th>
                      <th className="py-2 px-3 text-center">Jumlah</th>
                      <th className="py-2 px-3 text-right">Harga</th>
                      <th className="py-2 px-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {activeOrder.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-white/5">
                        <td className="py-2.5 px-3 font-sans font-bold text-white uppercase">{item.product.name}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-white">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right">{formatRupiah(item.product.price)}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-white">
                          {formatRupiah(item.product.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* FINANCIAL BREAKDOWNS & SEAL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end pt-5 border-t border-white/10">
              
              {/* Note / Terms */}
              <div className="text-[11px]">
                {invoiceType === 'pembelian' ? (
                  <div className="rounded bg-white/5 p-3 border border-white/5 space-y-1">
                    <p className="font-bold text-emerald-400">Terima kasih atas pesanan Anda!</p>
                    <p className="text-slate-400 leading-normal">
                      Makanan sehat Aimee dimasak segar tanpa pengawet. Segera konsumsi atau masukkan lemari pendingin jika tidak langsung dimakan.
                    </p>
                  </div>
                ) : (
                  <div className="rounded bg-emerald-900/10 p-3 border border-emerald-800/20 relative overflow-hidden">
                    <p className="font-bold text-emerald-400 flex items-center space-x-1 uppercase text-[10px] tracking-wider">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Catatan Pembukuan Toko (PoS)</span>
                    </p>
                    <div className="text-slate-400 leading-normal mt-1 space-y-0.5">
                      <p>• Estimasi margin keuntungan bersih: **35% - 40%**</p>
                      <p>• Order terdaftar di log server Aimee Food PoS v1.0</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Invoicing Prices */}
              <div className="space-y-1.5 text-xs font-mono text-slate-400 md:pl-6">
                <div className="flex justify-between">
                  <span>Subtotal Belanja</span>
                  <span className="text-white">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Biaya Pengiriman</span>
                  <span className="text-white">
                    {calculatedShipping === 0 ? 'Gratis' : formatRupiah(calculatedShipping)}
                  </span>
                </div>
                <div className="border-t border-dashed border-white/20 pt-1.5 flex justify-between text-sm font-bold">
                  <span className="font-sans text-slate-200">Total Tagihan</span>
                  <span className="text-emerald-400 underline decoration-double font-bold">{formatRupiah(activeOrder.totalPrice)}</span>
                </div>
              </div>
            </div>

            {/* PRINT SIGNATURE FOOTER */}
            <div className="mt-8 pt-6 border-t border-dashed border-white/10 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 font-semibold gap-4">
              <div>
                Dibuat otomatis oleh sistem PoS Aimee Food Indonesia • {new Date().toLocaleDateString('id-ID')}
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-center w-24">
                  <p className="text-slate-500 mb-8 uppercase tracking-wider">Hormat Kami,</p>
                  <p className="text-white font-bold border-t border-white/10 pt-1">Admin Aimee</p>
                </div>
                <div className="text-center w-24">
                  <p className="text-slate-500 mb-8 uppercase tracking-wider">Penerima,</p>
                  <p className="text-white font-bold border-t border-white/10 pt-1">{activeOrder.customerName}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
