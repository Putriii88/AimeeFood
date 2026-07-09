/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Lock, ArrowRight, Sparkles, KeyRound } from 'lucide-react';

interface AdminAccessLockProps {
  onUnlockSuccess: () => void;
  onBackToWebstore: () => void;
}

export default function AdminAccessLock({
  onUnlockSuccess,
  onBackToWebstore
}: AdminAccessLockProps) {
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedCode = adminCodeInput.trim().toUpperCase();

    if (!trimmedCode) {
      setErrorMessage('Kode Admin wajib diisi.');
      return;
    }

    // Supported admin codes: ADMIN123 or AIMEE123 or 123456
    if (trimmedCode === 'ADMIN123' || trimmedCode === 'AIMEE123' || trimmedCode === '123456') {
      setSuccessMessage('Akses Merchant POS Admin berhasil dibuka!');
      setTimeout(() => {
        onUnlockSuccess();
      }, 1000);
    } else {
      setErrorMessage('Kode Admin salah. Silakan coba lagi.');
    }
  };

  const handleFillDemo = () => {
    setAdminCodeInput('ADMIN123');
    setErrorMessage('');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 font-sans">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xl text-center relative overflow-hidden">
        
        {/* Background decorative blur */}
        <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-100/40 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
        
        {/* Visual Lock Icon badge */}
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-800 mb-5 shadow-xs">
          {successMessage ? (
            <ShieldCheck className="h-7 w-7 text-emerald-600 animate-bounce" />
          ) : (
            <Lock className="h-6 w-6 text-emerald-700" />
          )}
        </div>

        {/* Title & Desc */}
        <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Merchant POS Admin Login</h2>
        <p className="mt-2 text-xs text-slate-500 leading-relaxed px-2">
          Halaman ini dilindungi. Masukkan kode otorisasi administrator Anda untuk mengakses POS dan manajemen inventaris.
        </p>

        {/* Form Body */}
        <form onSubmit={handleUnlockSubmit} className="mt-6 text-left space-y-4">
          
          {/* Feedbacks */}
          {errorMessage && (
            <div className="rounded-xl bg-rose-50 border border-rose-100 p-3 text-xs text-rose-700 font-bold flex items-center gap-2 animate-shake">
              <span className="text-sm">⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs text-emerald-800 font-bold flex items-center gap-2">
              <span className="text-sm">✅</span>
              <span>{successMessage}</span>
            </div>
          )}

          {/* Password / Access Code Input */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-slate-400" />
              <span>KODE AKSES ADMIN</span>
            </label>
            <input
              type="password"
              required
              placeholder="Masukkan kode otorisasi admin"
              value={adminCodeInput}
              onChange={(e) => setAdminCodeInput(e.target.value)}
              className="block w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono font-bold text-slate-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 focus:outline-none transition-all placeholder:text-slate-300"
            />
          </div>

          {/* Buttons */}
          <div className="space-y-2 pt-2">
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 text-xs uppercase tracking-wider text-center flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md shadow-emerald-100/50"
            >
              <span>Masuk POS Admin</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onBackToWebstore}
              className="w-full rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2.5 text-xs uppercase tracking-wider text-center transition-all cursor-pointer"
            >
              Kembali ke Webstore
            </button>
          </div>
        </form>

        {/* Helper review panel */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-left">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>Petunjuk Otorisasi:</span>
          </p>
          <p className="text-[10px] text-slate-500 leading-relaxed mb-3">
            Untuk keperluan peninjauan dan pengujian fitur Merchant POS Admin secara instan, Anda dapat menggunakan kode demo berikut:
          </p>
          
          <div 
            onClick={handleFillDemo}
            className="bg-slate-50 hover:bg-slate-100 p-3 rounded-xl border border-slate-200/60 cursor-pointer transition text-[10px] flex justify-between items-center"
          >
            <div>
              <p className="text-slate-400 text-[9px] uppercase font-bold tracking-wider">KODE AKSES DEFAULT</p>
              <p className="font-mono font-bold text-slate-700 mt-0.5">ADMIN123</p>
            </div>
            <span className="text-[8px] font-bold text-emerald-700 uppercase bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 flex items-center gap-1">
              🔑 Klik untuk Mengisi
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
