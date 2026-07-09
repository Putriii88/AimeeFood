/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MapPin, Box, Truck, CheckCircle, Navigation, Play, Pause, RotateCcw, AlertCircle, ShoppingBag, Lock, ArrowLeft } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { formatRupiah, ORDER_STATUS_LABELS } from '../data';
import PrivateAccessLock from './PrivateAccessLock';

interface OrderTrackingProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  unlockedOrderIds: string[];
  onUnlockOrder: (orderId: string) => void;
  initialOrderId?: string;
  onBackToWebstore: () => void;
}

export default function OrderTracking({ 
  orders, 
  onUpdateOrderStatus,
  unlockedOrderIds,
  onUnlockOrder,
  initialOrderId,
  onBackToWebstore
}: OrderTrackingProps) {
  // If there are no real orders, we track a preloaded demo order to make the applet fully alive.
  const demoOrder: Order = {
    id: 'AIMEE-772912',
    customerName: 'Aditya Pratama',
    address: 'Apartemen Green Pramuka, Tower Faggio Lantai 12 No. 8, Cempaka Putih, Jakarta Pusat',
    phone: '081344556677',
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
        quantity: 1
      },
      {
        product: {
          id: 'kukus-pkg-2',
          name: 'Bento Kukus Dada Ayam & Brokoli (Paket 2)',
          category: 'Kukusan',
          price: 38000,
          image: '',
          description: '',
          packageType: 'Paket 2',
          stock: 10
        },
        quantity: 2
      }
    ],
    totalPrice: 111000,
    totalQuantity: 3,
    paymentMethod: 'COD',
    status: 'packing',
    createdAt: new Date().toISOString(),
    accessCode: 'DEMO'
  };

  const unlockedOrders = orders.filter(o => unlockedOrderIds.includes(o.id));

  const getInitialSelectedId = () => {
    if (initialOrderId && unlockedOrderIds.includes(initialOrderId)) {
      return initialOrderId;
    }
    if (unlockedOrders.length > 0) {
      return unlockedOrders[0].id;
    }
    if (unlockedOrderIds.includes('AIMEE-772912')) {
      return 'AIMEE-772912';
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

  const activeOrder = orders.find(o => o.id === selectedOrderId) || (selectedOrderId === 'AIMEE-772912' ? demoOrder : demoOrder);

  // Simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState<number>(0); // 0: packing, 1: shipping, 2: delivered

  // Set initial simulation step based on the actual status of the active order
  useEffect(() => {
    if (activeOrder.status === 'packing') setSimulationStep(0);
    else if (activeOrder.status === 'shipping') setSimulationStep(1);
    else if (activeOrder.status === 'delivered') setSimulationStep(2);
  }, [activeOrder.id, activeOrder.status]);

  // Automatically trigger the real-time simulation if a non-delivered order is loaded
  useEffect(() => {
    if (activeOrder && activeOrder.status !== 'delivered') {
      setIsSimulating(true);
    }
  }, [activeOrder.id]);

  // Automated Real-Time Simulation logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isSimulating) {
      timer = setTimeout(() => {
        const nextStep = (simulationStep + 1) % 3;
        let nextStatus: OrderStatus = 'packing';
        if (nextStep === 1) nextStatus = 'shipping';
        if (nextStep === 2) nextStatus = 'delivered';
        
        setSimulationStep(nextStep);
        onUpdateOrderStatus(activeOrder.id, nextStatus);
        
        if (nextStep === 2) {
          setIsSimulating(false);
        }
      }, 6000); // Advance state every 6 seconds to show dynamic progress
    }
    return () => clearTimeout(timer);
  }, [isSimulating, simulationStep, activeOrder.id, onUpdateOrderStatus]);

  const handleStartSimulation = () => {
    if (activeOrder.status === 'delivered') {
      // Reset first
      onUpdateOrderStatus(activeOrder.id, 'packing');
      setSimulationStep(0);
    }
    setIsSimulating(true);
  };

  const handlePauseSimulation = () => {
    setIsSimulating(false);
  };

  const handleResetOrder = () => {
    setIsSimulating(false);
    onUpdateOrderStatus(activeOrder.id, 'packing');
    setSimulationStep(0);
  };

  // Define the stages
  const stages = [
    {
      key: 'packing',
      title: 'Sedang dikemas',
      subtitle: 'Dapur Aimee Food',
      icon: Box,
      description: 'Makanan segar sedang diolah higienis dan dikemas rapi.',
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      borderColor: 'border-amber-300'
    },
    {
      key: 'shipping',
      title: 'Pesanan sedang diantar',
      subtitle: 'Kurir Sedang Berjalan',
      icon: Truck,
      description: 'Pesanan dibawa kurir handal Aimee menuju lokasi Anda.',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      borderColor: 'border-blue-300'
    },
    {
      key: 'delivered',
      title: 'Pesanan Tiba di alamat tujuan',
      subtitle: 'Selesai / Diterima',
      icon: CheckCircle,
      description: 'Makanan sehat telah tiba dengan selamat di alamat tujuan Anda.',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      borderColor: 'border-green-300'
    }
  ];

  // Helper values for progress bars
  const progressPercent = simulationStep === 0 ? 15 : simulationStep === 1 ? 60 : 100;

  const isUnlocked = !!(selectedOrderId && (
    unlockedOrderIds.includes(selectedOrderId) ||
    (selectedOrderId === 'AIMEE-772912' && unlockedOrderIds.includes('AIMEE-772912'))
  ));

  const handleUnlockSuccess = (unlockedId: string) => {
    onUnlockOrder(unlockedId);
    setSelectedOrderId(unlockedId);
  };

  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 font-sans">
        <div className="md:flex md:items-center md:justify-between mb-6">
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
              <Navigation className="h-5 w-5 text-emerald-600 animate-pulse" />
              <span>Pelacakan Pengiriman Real-time</span>
            </h1>
            <p className="mt-1 text-xs text-slate-500 font-sans">
              Pantau pergerakan pesanan makanan sehat salad & kukusan Aimee secara real-time dari dapur sampai depan rumah.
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
          demoOrderIds={['AIMEE-772912']}
          onUnlockSuccess={handleUnlockSuccess}
          title="Lacak Pengiriman Private"
          description="Sistem pelacakan kurir Aimee Food dilindungi sandi otomatis demi keamanan data. Masukkan ID Pesanan Anda dan Kode Autentikasi untuk memulai pelacakan real-time."
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 font-sans">
      
      {/* Visual Banner Introduction */}
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
            <Navigation className="h-5 w-5 text-emerald-600 animate-pulse" />
            <span>Pelacakan Pengiriman Real-time</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Pantau pergerakan pesanan makanan sehat salad & kukusan Aimee secara real-time dari dapur sampai depan rumah.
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Selector of Active Orders to Track */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded border border-slate-200 p-3 shadow-xs">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Pilih Pesanan Yang Dilacak
            </h2>
            <div className="space-y-1.5">
              {unlockedOrders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => {
                    setSelectedOrderId(ord.id);
                    setIsSimulating(false);
                  }}
                  className={`p-2.5 rounded border text-left cursor-pointer transition-all ${
                    selectedOrderId === ord.id
                      ? 'border-emerald-600 bg-emerald-50/40'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                  id={`track-select-${ord.id}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs font-bold text-slate-800">{ord.id}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      ord.status === 'delivered'
                        ? 'text-slate-500 bg-slate-100'
                        : 'text-emerald-700 bg-emerald-50'
                    }`}>
                      {ord.status === 'delivered' ? 'Selesai' : 'Aktif'}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 mt-1 uppercase">{ord.customerName}</p>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{ord.address}</p>
                </div>
              ))}

              {unlockedOrderIds.includes('AIMEE-772912') && (
                <div
                  onClick={() => {
                    setSelectedOrderId('AIMEE-772912');
                    setIsSimulating(false);
                  }}
                  className={`p-2.5 rounded border text-left cursor-pointer transition-all ${
                    selectedOrderId === 'AIMEE-772912'
                      ? 'border-emerald-600 bg-emerald-50/40'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                  id="track-select-demo"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs font-bold text-slate-500">AIMEE-772912 (Demo)</span>
                    <span className="text-[9px] text-orange-600 font-bold bg-orange-50 px-1.5 py-0.5 rounded uppercase">
                      Contoh Lacak
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 mt-1 uppercase">{demoOrder.customerName}</p>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{demoOrder.address}</p>
                </div>
              )}

              {/* Add track another order button */}
              <button
                onClick={() => setSelectedOrderId('')}
                className="w-full p-2.5 rounded border border-dashed text-left font-bold text-xs uppercase flex items-center justify-center space-x-1.5 transition-all border-slate-300 text-slate-500 hover:bg-slate-50"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>+ Lacak Pesanan Lain</span>
              </button>
            </div>
          </div>

          {/* Active Order Brief Metrics */}
          <div className="bg-white rounded border border-slate-200 p-4 shadow-xs space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Rangkuman Pesanan
            </h3>
            <div className="space-y-2.5">
              <div className="flex items-center space-x-2.5 text-xs">
                <div className="h-7 w-7 rounded bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">{activeOrder.totalQuantity} PORSI MAKANAN</p>
                  <p className="text-slate-400 text-[11px]">TOTAL: <span className="font-mono font-bold text-slate-700">{formatRupiah(activeOrder.totalPrice)}</span></p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 text-[11px] border-t border-slate-100 pt-2.5">
                <div className="h-7 w-7 rounded bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800">ALAMAT PENGIRIMAN</p>
                  <p className="text-slate-500 leading-normal mt-0.5">{activeOrder.address}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Main Interactive Real-time Timeline */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-slate-900 text-white border border-slate-800 rounded p-6 shadow-md">
            
            {/* Header: Simulator controller console */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 mb-4 gap-3">
              <div>
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 block">STATUS PENGIRIMAN</span>
                <span className="text-base font-bold text-emerald-400 uppercase tracking-tight block mt-0.5">
                  {ORDER_STATUS_LABELS[activeOrder.status].text}
                </span>
              </div>

              {/* Simulation Action Panel */}
              <div className="flex items-center space-x-1.5 bg-white/5 p-1 rounded border border-white/10 self-stretch sm:self-auto">
                {isSimulating ? (
                  <button
                    id="pause-simulation-btn"
                    onClick={handlePauseSimulation}
                    className="flex-1 sm:flex-initial flex items-center justify-center space-x-1 rounded bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Pause className="h-3 w-3" />
                    <span>JEDA</span>
                  </button>
                ) : (
                  <button
                    id="start-simulation-btn"
                    onClick={handleStartSimulation}
                    className="flex-1 sm:flex-initial flex items-center justify-center space-x-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Play className="h-3 w-3" />
                    <span>SIMULASI</span>
                  </button>
                )}

                <button
                  id="reset-simulation-btn"
                  onClick={handleResetOrder}
                  className="rounded bg-white/10 hover:bg-white/20 text-slate-300 p-1.5 text-xs transition cursor-pointer"
                  title="Reset Pengiriman"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Simulated Live Alert Banner */}
            {isSimulating && (
              <div className="mb-4 rounded bg-amber-950/40 border border-amber-900/50 p-2.5 text-[11px] text-amber-300 flex items-center space-x-2 animate-pulse">
                <div className="h-2 w-2 rounded-full bg-amber-500 animate-ping flex-shrink-0" />
                <span className="font-semibold leading-normal">
                  SISTEM AKTIF: Status pengantaran diperbarui otomatis setiap 6 detik untuk demonstrasi.
                </span>
              </div>
            )}

            {/* VISUAL TIMELINE COMPONENT */}
            <div className="relative mt-8 mb-6 px-2">
              
              {/* Timeline Connector Line Background */}
              <div className="absolute top-6 bottom-6 left-8 w-0.5 bg-slate-700 -translate-x-1/2" />
              
              {/* Timeline Progress Bar Accent */}
              <div 
                className="absolute top-6 left-8 w-0.5 bg-emerald-500 -translate-x-1/2 transition-all duration-1000 ease-in-out" 
                style={{ height: `calc(${progressPercent}% - 24px)` }}
              />

              {/* Three Timeline Nodes */}
              <div className="space-y-8 relative">
                {stages.map((stage, idx) => {
                  const Icon = stage.icon;
                  const isCompleted = simulationStep >= idx;
                  const isActive = simulationStep === idx;

                  return (
                    <div 
                      key={stage.key} 
                      className={`flex items-start transition-opacity duration-300 ${
                        isCompleted ? 'opacity-100' : 'opacity-40'
                      }`}
                      id={`timeline-node-${stage.key}`}
                    >
                      {/* Left icon wrapper */}
                      <div className="relative z-10 flex-shrink-0">
                        <div 
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-300 ${
                            isActive
                              ? 'bg-emerald-500 border-emerald-500 text-slate-950 ring-4 ring-emerald-500/20'
                              : isCompleted
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-slate-800 border-slate-700 text-slate-500'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>

                      {/* Right Text Content */}
                      <div className="ml-4 flex-1 pt-0.5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                          <h3 className={`text-xs font-bold uppercase tracking-wide ${isActive ? 'text-emerald-400 font-bold' : 'text-white'}`}>
                            {stage.title}
                          </h3>
                          <span className={`text-[9px] font-bold uppercase tracking-wider self-start sm:self-auto px-1.5 py-0.5 rounded ${
                            isActive ? 'bg-emerald-950 text-emerald-400 animate-pulse' : isCompleted ? 'bg-white/10 text-slate-400' : 'bg-transparent text-slate-600'
                          }`}>
                            {stage.subtitle}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400 leading-relaxed font-sans">
                          {stage.description}
                        </p>
                        
                        {/* Sub-steps / Meta logs specific to active stages */}
                        {isActive && stage.key === 'packing' && (
                          <div className="mt-1.5 text-[10px] text-amber-300 font-mono bg-amber-950/20 p-2 rounded border border-amber-900/30 flex items-center space-x-1.5">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                            </span>
                            <span>Chef Aimee sedang mempersiapkan bahan dan memproses bento hangat di dapur sehat.</span>
                          </div>
                        )}

                        {isActive && stage.key === 'shipping' && (
                          <div className="mt-2 bg-blue-950/20 rounded border border-blue-900/30 p-2 text-[10px] space-y-1 text-blue-300 font-mono">
                            <div className="flex justify-between items-center text-[9px] text-blue-400 font-bold uppercase">
                              <span>PROSES ANTAR</span>
                              <span>PLAT MOTOR</span>
                            </div>
                            <div className="flex justify-between items-center font-bold">
                              <span>Suryono (Aimee Courier)</span>
                              <span className="bg-blue-900/40 px-1.5 py-0.5 rounded text-[10px]">B 4912 SLH</span>
                            </div>
                            <p className="text-[10px] text-blue-400">
                              • Estimasi 2 km dari alamat tujuan (Kec. Kebayoran Baru)
                            </p>
                          </div>
                        )}

                        {isCompleted && stage.key === 'delivered' && (
                          <div className="mt-1.5 text-[10px] text-emerald-300 font-mono bg-emerald-950/20 p-2 rounded border border-emerald-900/30 flex items-center space-x-1.5">
                            <CheckCircle className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0" />
                            <span>Pesanan berhasil diserahkan. Konfirmasi penerimaan selesai.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FOOTER METADATA */}
            <div className="border-t border-white/10 pt-4 flex items-center justify-between text-[10px] text-slate-500 font-semibold font-mono">
              <span className="flex items-center space-x-1">
                <AlertCircle className="h-3 w-3" />
                <span>CS: 0812-3456-7890</span>
              </span>
              <span>AIMEE_POS_TRACKER_V1</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
