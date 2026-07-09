/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, Key, Lock, ArrowRight, Eye, Sparkles } from 'lucide-react';
import { Order } from '../types';

interface PrivateAccessLockProps {
  orders: Order[];
  demoOrderIds: string[]; // e.g. ['AIMEE-772912', 'AIMEE-382901']
  onUnlockSuccess: (orderId: string) => void;
  title: string;
  description: string;
}

export default function PrivateAccessLock({ 
  orders, 
  demoOrderIds, 
  onUnlockSuccess, 
  title, 
  description 
}: PrivateAccessLockProps) {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedId = orderIdInput.trim().toUpperCase();
    const trimmedCode = accessCodeInput.trim().toUpperCase();

    if (!trimmedId || !trimmedCode) {
      setErrorMessage('ID Pesanan dan Kode Autentikasi wajib diisi.');
      return;
    }

    // 1. Check if it matches demo order
    const isDemoId = demoOrderIds.some(id => id.toUpperCase() === trimmedId);
    if (isDemoId && (trimmedCode === 'DEMO' || trimmedCode === 'AIMEE')) {
      setSuccessMessage('Akses demo berhasil dibuka!');
      setTimeout(() => {
        onUnlockSuccess(trimmedId);
      }, 1000);
      return;
    }

    // 2. Check if it matches real orders in State
    const matchedOrder = orders.find(
      o => o.id.toUpperCase() === trimmedId && o.accessCode.toUpperCase() === trimmedCode
    );

    if (matchedOrder) {
      setSuccessMessage(`Akses untuk ${matchedOrder.customerName} berhasil dibuka!`);
      setTimeout(() => {
        onUnlockSuccess(matchedOrder.id);
      }, 1000);
    } else {
      setErrorMessage('ID Pesanan atau Kode Autentikasi tidak cocok. Silakan periksa kembali.');
    }
  };

  const handleFillDemo = (id: string) => {
    setOrderIdInput(id);
    setAccessCodeInput('DEMO');
    setErrorMessage('');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 font-sans">
      
      <div className="bg-white rounded border border-slate-200 p-6 shadow-sm text-center relative overflow-hidden">
        
        {/* Visual Lock Icon badge */}
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-800 mb-4">
          {successMessage ? (
            <ShieldCheck className="h-6 w-6 text-emerald-600 animate-bounce" />
          ) : (
            <Lock className="h-5 w-5 text-slate-700" />
          )}
        </div>

        {/* Title & Desc */}
        <h2 className="text-base font-bold text-slate-900 uppercase tracking-tight">{title}</h2>
        <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed px-2">
          {description}
        </p>

        {/* Form Body */}
        <form onSubmit={handleUnlockSubmit} className="mt-5 text-left space-y-3">
          
          {/* Feedbacks */}
          {errorMessage && (
            <div className="rounded bg-rose-50 border border-rose-200 p-2.5 text-[10px] text-rose-700 font-bold flex items-start gap-1.5 leading-normal">
              <ShieldAlert className="h-3.5 w-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="rounded bg-emerald-50 border border-emerald-200 p-2.5 text-[10px] text-emerald-800 font-bold flex items-start gap-1.5 leading-normal">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ID Input */}
          <div className="space-y-1">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID PESANAN</label>
            <input
              type="text"
              required
              placeholder="Contoh: AIMEE-123456"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              className="block w-full rounded border border-slate-200 px-3 py-1.5 text-xs font-mono font-bold uppercase focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Password / Access Code Input */}
          <div className="space-y-1">
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Key className="h-3 w-3 text-slate-400" />
              <span>KODE AUTENTIKASI</span>
            </label>
            <input
              type="password"
              required
              placeholder="Masukkan 6 digit kode otomatis"
              value={accessCodeInput}
              onChange={(e) => setAccessCodeInput(e.target.value)}
              className="block w-full rounded border border-slate-200 px-3 py-1.5 text-xs font-mono font-bold focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Unlock Button */}
          <button
            type="submit"
            className="w-full rounded bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 text-xs uppercase tracking-wider text-center flex items-center justify-center space-x-1 transition cursor-pointer"
          >
            <span>Buka Akses Private</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {/* Helper review panel */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-left">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-emerald-600" />
            <span>Petunjuk Review / Demo:</span>
          </p>
          <p className="text-[10px] text-slate-500 leading-relaxed mb-3">
            Gunakan data pengiriman simulasi berikut untuk menguji sistem private ini secara instan:
          </p>
          
          <div className="space-y-1.5">
            {demoOrderIds.map((id) => (
              <div 
                key={id}
                onClick={() => handleFillDemo(id)}
                className="bg-slate-50 hover:bg-slate-100 p-2 rounded border border-slate-200/60 cursor-pointer transition text-[10px] flex justify-between items-center"
              >
                <div>
                  <p className="font-mono font-bold text-slate-700">{id}</p>
                  <p className="text-slate-400 text-[9px]">Sandi: <strong className="font-mono text-emerald-600">DEMO</strong></p>
                </div>
                <span className="text-[8px] font-bold text-emerald-700 uppercase bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 flex items-center gap-0.5">
                  <Eye className="h-2.5 w-2.5" /> Pakai
                </span>
              </div>
            ))}
          </div>

          <p className="text-[9px] text-slate-400 italic mt-3 leading-normal">
            *Atau lakukan simulasi belanja baru di Webstore untuk menerima Kode Autentikasi otomatis yang baru.
          </p>
        </div>

      </div>

    </div>
  );
}
