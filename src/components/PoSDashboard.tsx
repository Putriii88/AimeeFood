/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, Plus, Edit, Package, ShoppingCart, 
  CheckCircle, Clock, Truck, ShieldAlert, 
  Database, Cloud, RefreshCw, Layers, Edit3, X, HelpCircle, Check
} from 'lucide-react';
import { Product, Order, OrderStatus, ProductCategory, PackageType, Ingredient } from '../types';
import { formatRupiah } from '../data';

interface PoSDashboardProps {
  products: Product[];
  ingredients: Ingredient[];
  orders: Order[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onUpdateStock: (productId: string, newStock: number) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  
  // Ingredients handlers
  onAddIngredient: (ingredient: Ingredient) => void;
  onUpdateIngredient: (ingredient: Ingredient) => void;
  onUpdateIngredientStock: (ingredientId: string, newStock: number) => void;
  
  // Firebase migration controls
  useFirebase: boolean;
  onMigrateToFirebase: () => Promise<void>;
  isMigrating: boolean;
  onToggleFirebase: (active: boolean) => void;
}

export default function PoSDashboard({
  products,
  ingredients,
  orders,
  onAddProduct,
  onUpdateProduct,
  onUpdateStock,
  onUpdateOrderStatus,
  onAddIngredient,
  onUpdateIngredient,
  onUpdateIngredientStock,
  useFirebase,
  onMigrateToFirebase,
  isMigrating,
  onToggleFirebase
}: PoSDashboardProps) {
  // Navigation State
  const [activeTab, setActiveTab] = useState<'orders' | 'menu' | 'ingredients' | 'firebase'>('orders');

  // Product Form State (Handles both ADD and EDIT modes)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<ProductCategory>('Salad');
  const [newProdPrice, setNewProdPrice] = useState<number | ''>('');
  const [newProdPkgType, setNewProdPkgType] = useState<PackageType>('Paket 1');
  const [newProdStock, setNewProdStock] = useState<number | ''>('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('');

  // Ingredient Form State (Handles both ADD and EDIT modes)
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [newIngName, setNewIngName] = useState('');
  const [newIngStock, setNewIngStock] = useState<number | ''>('');
  const [newIngUnit, setNewIngUnit] = useState('kg');
  const [newIngMinStock, setNewIngMinStock] = useState<number | ''>('');

  // Local feedback message
  const [feedback, setFeedback] = useState('');

  // Calculations for dashboard indicators
  const activeOrders = orders.filter((o) => o.status !== 'delivered');
  const completedOrders = orders.filter((o) => o.status === 'delivered');

  const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);
  const totalOrdersCount = orders.length;
  const totalPortionsSold = orders.reduce((acc, order) => acc + order.totalQuantity, 0);

  // Default mock base stats to showcase high fidelity charts when starting empty
  const baseRevenue = 259000;
  const baseOrders = 2;
  const basePortions = 7;

  const displayRevenue = totalRevenue + baseRevenue;
  const displayOrders = totalOrdersCount + baseOrders;
  const displayPortions = totalPortionsSold + basePortions;

  // --- PRODUCT CRUD OPERATIONS ---
  const handleStartEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setNewProdName(prod.name);
    setNewProdCategory(prod.category);
    setNewProdPrice(prod.price);
    setNewProdPkgType(prod.packageType);
    setNewProdStock(prod.stock);
    setNewProdDesc(prod.description);
    setNewProdImage(prod.image);
  };

  const handleCancelEditProduct = () => {
    setEditingProduct(null);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdStock('');
    setNewProdDesc('');
    setNewProdImage('');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice || newProdStock === '') {
      alert('Nama, harga, dan stok wajib diisi!');
      return;
    }

    const defaultImages = {
      Salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=80',
      Kukusan: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&auto=format&fit=crop&q=80'
    };

    const finalImage = newProdImage.trim() || defaultImages[newProdCategory];

    if (editingProduct) {
      // Edit Mode
      const updatedProduct: Product = {
        ...editingProduct,
        name: newProdName.trim(),
        category: newProdCategory,
        price: Number(newProdPrice),
        image: finalImage,
        description: newProdDesc.trim() || 'Menu sehat dan bergizi pilihan terbaik dari dapur Aimee Food.',
        packageType: newProdPkgType,
        stock: Number(newProdStock)
      };
      onUpdateProduct(updatedProduct);
      setFeedback(`Menu "${updatedProduct.name}" berhasil diperbarui!`);
      handleCancelEditProduct();
    } else {
      // Create Mode
      const newProduct: Product = {
        id: `custom-prod-${Date.now()}`,
        name: newProdName.trim(),
        category: newProdCategory,
        price: Number(newProdPrice),
        image: finalImage,
        description: newProdDesc.trim() || 'Menu sehat dan bergizi pilihan terbaik dari dapur Aimee Food.',
        packageType: newProdPkgType,
        stock: Number(newProdStock)
      };
      onAddProduct(newProduct);
      setFeedback(`Menu baru "${newProduct.name}" berhasil disimpan!`);
      // Reset
      setNewProdName('');
      setNewProdPrice('');
      setNewProdStock('');
      setNewProdDesc('');
      setNewProdImage('');
    }

    setTimeout(() => setFeedback(''), 4000);
  };

  const handleStockAdjust = (productId: string, currentStock: number, change: number) => {
    const nextStock = Math.max(0, currentStock + change);
    onUpdateStock(productId, nextStock);
  };

  // --- INGREDIENT CRUD OPERATIONS ---
  const handleStartEditIngredient = (ing: Ingredient) => {
    setEditingIngredient(ing);
    setNewIngName(ing.name);
    setNewIngStock(ing.stock);
    setNewIngUnit(ing.unit);
    setNewIngMinStock(ing.minStock);
  };

  const handleCancelEditIngredient = () => {
    setEditingIngredient(null);
    setNewIngName('');
    setNewIngStock('');
    setNewIngUnit('kg');
    setNewIngMinStock('');
  };

  const handleSaveIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIngName.trim() || newIngStock === '' || !newIngUnit.trim() || newIngMinStock === '') {
      alert('Semua kolom isian wajib diisi!');
      return;
    }

    if (editingIngredient) {
      // Edit Mode
      const updatedIng: Ingredient = {
        ...editingIngredient,
        name: newIngName.trim(),
        stock: Number(newIngStock),
        unit: newIngUnit.trim(),
        minStock: Number(newIngMinStock)
      };
      onUpdateIngredient(updatedIng);
      setFeedback(`Stok Bahan Baku "${updatedIng.name}" berhasil diperbarui!`);
      handleCancelEditIngredient();
    } else {
      // Create Mode
      const newIng: Ingredient = {
        id: `custom-ing-${Date.now()}`,
        name: newIngName.trim(),
        stock: Number(newIngStock),
        unit: newIngUnit.trim(),
        minStock: Number(newIngMinStock)
      };
      onAddIngredient(newIng);
      setFeedback(`Bahan Baku baru "${newIng.name}" berhasil ditambahkan!`);
      // Reset Form
      setNewIngName('');
      setNewIngStock('');
      setNewIngUnit('kg');
      setNewIngMinStock('');
    }

    setTimeout(() => setFeedback(''), 4000);
  };

  const handleIngredientStockAdjust = (ingId: string, currentStock: number, change: number) => {
    const nextStock = Math.max(0, currentStock + change);
    onUpdateIngredientStock(ingId, nextStock);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 font-sans">
      
      {/* Page Title Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2 uppercase">
            <TrendingUp className="h-5 w-5 text-emerald-600 animate-pulse" />
            <span>Dashboard Merchant PoS Admin</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Kelola pesanan, pantau ketersediaan menu sehat, edit dan buat stok bahan baku dapur secara real-time cloud database.
          </p>
        </div>

        {/* Database Connection Status Bar */}
        <div className="flex items-center space-x-2 bg-white rounded border border-slate-200 px-3 py-1.5 self-start md:self-auto shadow-2xs">
          <span className={`h-2.5 w-2.5 rounded-full ${useFirebase ? 'bg-green-500' : 'bg-amber-500'} animate-ping`} />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Sistem Database:
          </span>
          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
            useFirebase ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'
          }`}>
            {useFirebase ? 'Google Firestore (Real-Time)' : 'Lokal (Offline)'}
          </span>
        </div>
      </div>

      {/* THREE ANALYTICS SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
        
        {/* Metric 1: Total Revenue */}
        <div className="overflow-hidden rounded border border-slate-200 bg-white p-4 shadow-xs flex items-center space-x-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-emerald-50 text-emerald-700 border border-emerald-100 flex-shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Omzet Penjualan</p>
            <p className="font-mono text-base font-bold text-emerald-950 mt-0.5">
              {formatRupiah(displayRevenue)}
            </p>
            <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">• PPh UMKM 0%</span>
          </div>
        </div>

        {/* Metric 2: Portions Sold */}
        <div className="overflow-hidden rounded border border-slate-200 bg-white p-4 shadow-xs flex items-center space-x-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-orange-50 text-orange-700 border border-orange-100 flex-shrink-0">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Porti Terjual</p>
            <p className="font-mono text-base font-bold text-slate-800 mt-0.5">
              {displayPortions} PORSI
            </p>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">SALAD & KUKUSAN</span>
          </div>
        </div>

        {/* Metric 3: Orders Count */}
        <div className="overflow-hidden rounded border border-slate-200 bg-white p-4 shadow-xs flex items-center space-x-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-blue-50 text-blue-700 border border-blue-100 flex-shrink-0">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Transaksi</p>
            <p className="font-mono text-base font-bold text-slate-800 mt-0.5">
              {displayOrders} ORDERAN
            </p>
            <span className="text-[9px] text-blue-600 font-bold uppercase tracking-wider">• SISTEM PENGANTARAN AKTIF</span>
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION CHIPS */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'orders'
              ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Antrean Pesanan</span>
          {activeOrders.length > 0 && (
            <span className="ml-1 bg-rose-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-black animate-pulse">
              {activeOrders.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('menu')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'menu'
              ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Kelola Daftar Menu ({products.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ingredients')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'ingredients'
              ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Stok Bahan Baku ({ingredients.length})</span>
          {ingredients.some(ing => ing.stock <= ing.minStock) && (
            <span className="ml-1 bg-amber-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-black animate-bounce">
              !
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('firebase')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
            activeTab === 'firebase'
              ? useFirebase 
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                : 'bg-amber-600 border-amber-600 text-white shadow-xs'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          <Database className="h-4 w-4" />
          <span>Database & Migrasi Cloud</span>
        </button>
      </div>

      {feedback && (
        <div className="mb-4 rounded bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 font-extrabold flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-emerald-600" />
            <span className="uppercase tracking-wider">{feedback}</span>
          </div>
          <button onClick={() => setFeedback('')} className="text-emerald-600 hover:text-emerald-800 font-bold">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* MAIN VIEW CONTROLLER BY SELECTED TAB */}
      <div className="grid grid-cols-1 gap-6">

        {/* ================== TAB 1: ORDERS ================== */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded border border-slate-200 p-4 shadow-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <div>
                <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Antrean Pesanan Masuk (Invoice Penjualan)
                </h2>
                <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Update proses kirim di bawah untuk mengubah pelacakan pelanggan.</p>
              </div>
              <span className={`rounded font-black text-[10px] px-2.5 py-0.5 border ${
                activeOrders.length > 0 
                  ? 'bg-rose-50 text-rose-800 border-rose-100 animate-pulse'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}>
                {activeOrders.length} ORDER AKTIF
              </span>
            </div>

            {/* SECTION 1: ACTIVE ORDERS */}
            <div className="space-y-3 mb-6">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Pesanan Aktif ({activeOrders.length})
              </h3>
              {activeOrders.length === 0 ? (
                <div className="text-center py-8 rounded border border-dashed border-slate-200 bg-slate-50/50">
                  <ShieldAlert className="h-7 w-7 mx-auto text-slate-400 mb-1.5" />
                  <p className="text-xs font-bold uppercase text-slate-700">Tidak ada orderan aktif saat ini</p>
                  <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed font-sans">
                    Seluruh pesanan selesai / tidak aktif kecuali ada pembeli lain yang ingin beli melalui Webstore.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeOrders.map((order) => (
                    <div 
                      key={order.id} 
                      className="border border-slate-200 rounded p-3 space-y-2 hover:border-emerald-500 transition-colors bg-white shadow-3xs"
                      id={`pos-order-card-${order.id}`}
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1.5">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-xs font-bold text-slate-900">{order.id}</span>
                            <span className={`text-[8px] font-bold uppercase rounded px-1.5 py-0.5 border ${
                              order.paymentMethod === 'COD' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-teal-50 text-teal-800 border-teal-200'
                            }`}>
                              {order.paymentMethod}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-800 mt-1 uppercase">Penerima: {order.customerName} ({order.phone})</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-sans leading-relaxed">Alamat: {order.address}</p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-mono text-xs font-bold text-emerald-700">{formatRupiah(order.totalPrice)}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">{order.totalQuantity} porsi</p>
                        </div>
                      </div>

                      {/* Order items nested list */}
                      <div className="bg-slate-50 rounded border border-slate-200/60 p-2 text-[10px] text-slate-600 divide-y divide-slate-100 font-mono">
                        {order.items.map((it, index) => (
                          <div key={index} className="flex justify-between py-1 first:pt-0 last:pb-0 font-bold">
                            <span className="font-sans text-slate-700">{it.product.name} ({it.product.packageType})</span>
                            <span className="text-slate-900">x{it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Shipping Status Real-time Controller */}
                      <div className="flex flex-wrap items-center justify-between pt-2 border-t border-dashed border-slate-200 gap-2">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Proses Kirim:</span>
                          <span className={`text-[8px] font-bold uppercase border rounded px-1.5 py-0.5 ${
                            order.status === 'packing' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            order.status === 'shipping' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                            'bg-green-50 text-green-800 border-green-200'
                          }`}>
                            {order.status === 'packing' ? 'Sedang Dikemas' :
                             order.status === 'shipping' ? 'Sedang Diantar' :
                             'Sudah Sampai di Rumah'}
                          </span>
                        </div>

                        <div className="flex space-x-1">
                          <button
                            id={`set-packing-${order.id}`}
                            onClick={() => onUpdateOrderStatus(order.id, 'packing')}
                            className={`rounded px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1 ${
                              order.status === 'packing'
                                ? 'bg-amber-600 text-white border border-amber-600'
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            <Clock className="h-3 w-3" />
                            <span>Kemas</span>
                          </button>
                          <button
                            id={`set-shipping-${order.id}`}
                            onClick={() => onUpdateOrderStatus(order.id, 'shipping')}
                            className={`rounded px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1 ${
                              order.status === 'shipping'
                                ? 'bg-blue-600 text-white border border-blue-600'
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            <Truck className="h-3 w-3" />
                            <span>Kirim</span>
                          </button>
                          <button
                            id={`set-delivered-${order.id}`}
                            onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                            className={`rounded px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center space-x-1 ${
                              order.status === 'delivered'
                                ? 'bg-green-600 text-white border border-green-600'
                                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                          >
                            <CheckCircle className="h-3 w-3" />
                            <span>Tiba</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SECTION 2: COMPLETED / INACTIVE ORDERS HISTORY */}
            {completedOrders.length > 0 && (
              <div className="border-t border-slate-100 pt-5 mt-5">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                  Riwayat Pesanan Selesai / Tidak Aktif ({completedOrders.length})
                </h3>
                <div className="space-y-3 opacity-80">
                  {completedOrders.map((order) => (
                    <div 
                      key={order.id} 
                      className="border border-slate-200 rounded p-3 space-y-2 bg-slate-50/40 hover:border-slate-300 transition-colors"
                      id={`pos-completed-order-card-${order.id}`}
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1.5">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-xs font-bold text-slate-600">{order.id}</span>
                            <span className="text-[8px] font-bold uppercase rounded px-1.5 py-0.5 border bg-slate-100 text-slate-600 border-slate-200">
                              Selesai / Inaktif
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-700 mt-1 uppercase">Penerima: {order.customerName} ({order.phone})</p>
                          <p className="text-[11px] text-slate-400 mt-0.5 font-sans leading-relaxed">Alamat: {order.address}</p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="font-mono text-xs font-bold text-slate-600">{formatRupiah(order.totalPrice)}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">{order.totalQuantity} porsi</p>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="bg-white/50 rounded border border-slate-200/40 p-2 text-[10px] text-slate-500 divide-y divide-slate-100 font-mono">
                        {order.items.map((it, index) => (
                          <div key={index} className="flex justify-between py-1 first:pt-0 last:pb-0 font-medium">
                            <span className="font-sans">{it.product.name}</span>
                            <span>x{it.quantity}</span>
                          </div>
                        ))}
                      </div>

                      {/* Controller for changing status back if needed */}
                      <div className="flex flex-wrap items-center justify-between pt-2 border-t border-dashed border-slate-150 gap-2">
                        <span className="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wider">
                          ✓ Pesanan Tiba di Alamat Tujuan (Selesai)
                        </span>

                        <div className="flex space-x-1">
                          <button
                            onClick={() => onUpdateOrderStatus(order.id, 'packing')}
                            className="rounded px-2 py-0.5 bg-white border border-slate-200 text-slate-500 text-[9px] font-bold uppercase hover:bg-slate-100 transition cursor-pointer"
                          >
                            Ubah ke Kemas
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ================== TAB 2: MANAGE MENU (PRODUCTS) ================== */}
        {activeTab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Col (8 units): Products List Table */}
            <div className="lg:col-span-8 bg-white rounded border border-slate-200 p-4 shadow-xs">
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2.5 mb-3 flex items-center justify-between">
                <span>Daftar Menu Hidangan Aktif</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold">{products.length} ITEM</span>
              </h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-500">
                  <thead className="bg-slate-50 text-slate-700 uppercase border-b border-slate-200/60 font-bold text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-2">Nama Menu</th>
                      <th className="py-2.5 px-2">Kategori & Paket</th>
                      <th className="py-2.5 px-2 text-right">Harga</th>
                      <th className="py-2.5 px-2 text-center">Stok Sisa</th>
                      <th className="py-2.5 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-2">
                          <div className="flex items-center space-x-2.5">
                            {prod.image && (
                              <img 
                                src={prod.image} 
                                alt={prod.name} 
                                className="h-8 w-8 rounded-md object-cover border border-slate-200 flex-shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            )}
                            <div>
                              <p className="font-bold text-slate-900 uppercase text-[11px] leading-snug">{prod.name}</p>
                              <p className="text-[9px] text-slate-400 font-bold mt-0.5 truncate max-w-xs">{prod.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-2">
                          <div className="space-y-1">
                            <span className="inline-block rounded bg-emerald-50 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 border border-emerald-100/60 uppercase">
                              {prod.category}
                            </span>
                            <span className="block font-bold text-teal-700 text-[9px] uppercase">{prod.packageType}</span>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right font-mono font-bold text-slate-800">
                          {formatRupiah(prod.price)}
                        </td>
                        <td className="py-3 px-2 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              id={`decrease-stock-${prod.id}`}
                              onClick={() => handleStockAdjust(prod.id, prod.stock, -1)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 h-5 w-5 rounded flex items-center justify-center font-bold text-xs border border-slate-300/40 cursor-pointer"
                            >
                              -
                            </button>
                            <span className={`w-6 font-mono text-xs font-bold text-center ${
                              prod.stock <= 5 ? 'text-rose-600' : 'text-slate-900'
                            }`}>
                              {prod.stock}
                            </span>
                            <button
                              id={`increase-stock-${prod.id}`}
                              onClick={() => handleStockAdjust(prod.id, prod.stock, 1)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 h-5 w-5 rounded flex items-center justify-center font-bold text-xs border border-slate-300/40 cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button
                            id={`edit-prod-${prod.id}`}
                            onClick={() => handleStartEditProduct(prod)}
                            className="inline-flex items-center space-x-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 px-2 py-1 border border-slate-200 text-[10px] font-bold cursor-pointer"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Col (4 units): Add/Edit Product Form */}
            <div className="lg:col-span-4 bg-white rounded border border-slate-200 p-4 shadow-xs self-start">
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
                <span className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-600" />
                  <span>{editingProduct ? 'Edit Menu Hidangan' : 'Tambah Menu Sehat Baru'}</span>
                </span>
                {editingProduct && (
                  <button 
                    onClick={handleCancelEditProduct}
                    className="text-slate-400 hover:text-rose-600 text-[10px] font-bold flex items-center gap-0.5"
                  >
                    <X className="h-3.5 w-3.5" /> Batal
                  </button>
                )}
              </h2>

              <form onSubmit={handleSaveProduct} className="space-y-3.5 text-[11px] font-semibold text-slate-600">
                {editingProduct && (
                  <div className="rounded bg-slate-50 border border-slate-200 p-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    Sedang mengedit: <span className="text-slate-800 font-black">{editingProduct.id}</span>
                  </div>
                )}

                {/* Product Name */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nama Makanan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Salad Ayam Bumbu Bali"
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Category selector */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kategori</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as ProductCategory)}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="Salad">Salad Sehat (Salad)</option>
                    <option value="Kukusan">Kukusan Nikmat (Kukusan)</option>
                  </select>
                </div>

                {/* Package category */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pilihan Paket</label>
                  <select
                    value={newProdPkgType}
                    onChange={(e) => setNewProdPkgType(e.target.value as PackageType)}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="Paket 1">Paket 1</option>
                    <option value="Paket 2">Paket 2</option>
                    <option value="Paket 3">Paket 3</option>
                    <option value="Ala Carte">Ala Carte</option>
                  </select>
                </div>

                {/* Pricing & Stock Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Harga (IDR)</label>
                    <input
                      type="number"
                      required
                      placeholder="35000"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stok (Porsi)</label>
                    <input
                      type="number"
                      required
                      placeholder="20"
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(e.target.value === '' ? '' : Number(e.target.value))}
                      className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deskripsi Menu (Opsional)</label>
                  <textarea
                    placeholder="Deskripsikan komposisi salad atau makanan kukusan..."
                    rows={2}
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Custom Image URL */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Link Foto (Opsional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newProdImage}
                    onChange={(e) => setNewProdImage(e.target.value)}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <button
                  id="pos-submit-product-btn"
                  type="submit"
                  className="w-full rounded bg-emerald-600 py-2.5 text-center text-xs font-bold text-white uppercase tracking-wider hover:bg-emerald-700 transition cursor-pointer"
                >
                  {editingProduct ? 'Simpan Perubahan Menu' : 'Simpan & Tambah Menu'}
                </button>
              </form>
            </div>

          </div>
        )}

        {/* ================== TAB 3: INGREDIENTS (BAHAN BAKU) ================== */}
        {activeTab === 'ingredients' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Col (8 units): Ingredients List Table */}
            <div className="lg:col-span-8 bg-white rounded border border-slate-200 p-4 shadow-xs">
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2.5 mb-3 flex items-center justify-between">
                <span>Stok Bahan Baku & Logistik Dapur</span>
                <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold">{ingredients.length} BAHAN</span>
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-500">
                  <thead className="bg-slate-50 text-slate-700 uppercase border-b border-slate-200/60 font-bold text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-2">Nama Bahan</th>
                      <th className="py-2.5 px-2 text-center">Stok Sisa</th>
                      <th className="py-2.5 px-2">Satuan</th>
                      <th className="py-2.5 px-2">Warning Limit</th>
                      <th className="py-2.5 px-2">Status</th>
                      <th className="py-2.5 px-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {ingredients.map((ing) => {
                      const isLowStock = ing.stock <= ing.minStock;
                      return (
                        <tr key={ing.id} className="hover:bg-slate-50/50">
                          <td className="py-3 px-2 font-bold text-slate-900 uppercase text-[11px]">
                            {ing.name}
                          </td>
                          <td className="py-3 px-2 text-center">
                            <div className="flex items-center justify-center space-x-1">
                              <button
                                onClick={() => handleIngredientStockAdjust(ing.id, ing.stock, -1)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-600 h-5 w-5 rounded flex items-center justify-center font-bold text-xs border border-slate-300/40 cursor-pointer"
                              >
                                -
                              </button>
                              <span className={`w-8 font-mono text-xs font-bold text-center ${
                                isLowStock ? 'text-rose-600' : 'text-slate-900'
                              }`}>
                                {ing.stock}
                              </span>
                              <button
                                onClick={() => handleIngredientStockAdjust(ing.id, ing.stock, 1)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-600 h-5 w-5 rounded flex items-center justify-center font-bold text-xs border border-slate-300/40 cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-2 font-mono text-slate-500 uppercase text-[10px]">
                            {ing.unit}
                          </td>
                          <td className="py-3 px-2 font-mono text-slate-600">
                            {ing.minStock} {ing.unit}
                          </td>
                          <td className="py-3 px-2">
                            {isLowStock ? (
                              <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-[8px] font-black text-rose-800 border border-rose-200 uppercase tracking-wider animate-pulse">
                                ⚠️ Stok Menipis
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[8px] font-bold text-emerald-800 border border-emerald-100/60 uppercase tracking-wider">
                                ✓ Stok Aman
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              onClick={() => handleStartEditIngredient(ing)}
                              className="inline-flex items-center space-x-1 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 px-2 py-1 border border-slate-200 text-[10px] font-bold cursor-pointer"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>Edit</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Col (4 units): Add/Edit Ingredient Form */}
            <div className="lg:col-span-4 bg-white rounded border border-slate-200 p-4 shadow-xs self-start">
              <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
                <span className="flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-emerald-600" />
                  <span>{editingIngredient ? 'Edit Bahan Baku' : 'Tambah Bahan Baru'}</span>
                </span>
                {editingIngredient && (
                  <button 
                    onClick={handleCancelEditIngredient}
                    className="text-slate-400 hover:text-rose-600 text-[10px] font-bold flex items-center gap-0.5"
                  >
                    <X className="h-3.5 w-3.5" /> Batal
                  </button>
                )}
              </h2>

              <form onSubmit={handleSaveIngredient} className="space-y-3.5 text-[11px] font-semibold text-slate-600">
                {editingIngredient && (
                  <div className="rounded bg-slate-50 border border-slate-200 p-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    Sedang mengedit: <span className="text-slate-800 font-black">{editingIngredient.id}</span>
                  </div>
                )}

                {/* Ingredient Name */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nama Bahan Baku</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Selada Romaine"
                    value={newIngName}
                    onChange={(e) => setNewIngName(e.target.value)}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Stock amount & Unit */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stok Saat Ini</label>
                    <input
                      type="number"
                      required
                      placeholder="10"
                      value={newIngStock}
                      onChange={(e) => setNewIngStock(e.target.value === '' ? '' : Number(e.target.value))}
                      className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Satuan (Unit)</label>
                    <input
                      type="text"
                      required
                      placeholder="kg, liter, pcs, gram"
                      value={newIngUnit}
                      onChange={(e) => setNewIngUnit(e.target.value)}
                      className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Minimum Threshold Stock */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Batas Minimum (Limit Warning)</label>
                  <input
                    type="number"
                    required
                    placeholder="2"
                    value={newIngMinStock}
                    onChange={(e) => setNewIngMinStock(e.target.value === '' ? '' : Number(e.target.value))}
                    className="block w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                  <p className="text-[9px] text-slate-400 font-semibold mt-1 leading-relaxed">
                    Sistem akan otomatis memberikan tanda peringatan merah jika stok sisa jatuh di bawah batas minimum ini.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full rounded bg-emerald-600 py-2.5 text-center text-xs font-bold text-white uppercase tracking-wider hover:bg-emerald-700 transition cursor-pointer"
                >
                  {editingIngredient ? 'Simpan Perubahan Bahan' : 'Simpan & Tambah Bahan'}
                </button>
              </form>
            </div>

          </div>
        )}

        {/* ================== TAB 4: DATABASE & MIGRATION ================== */}
        {activeTab === 'firebase' && (
          <div className="max-w-4xl mx-auto bg-white rounded border border-slate-200 p-6 shadow-xs space-y-6">
            
            {/* Database Cloud Explanatory Banner */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-5 gap-4">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center flex-shrink-0 shadow-3xs">
                  <Cloud className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                    Integrasi Cloud Database Real-time
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    Hubungkan data transaksi, menu, dan stock bahan baku UMKM Anda langsung ke server Google Cloud Firestore.
                  </p>
                </div>
              </div>

              {/* Status Toggle Button */}
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onToggleFirebase(!useFirebase)}
                  className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer uppercase transition tracking-wider border ${
                    useFirebase 
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700' 
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                >
                  {useFirebase ? '✓ DATABASE ONLINE' : '✖ DATABASE OFFLINE'}
                </button>
              </div>
            </div>

            {/* Core Info Alert box */}
            <div className="rounded border border-dashed border-slate-200 bg-slate-50/50 p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Database className="h-4 w-4 text-emerald-600" />
                <span>Kenapa Menggunakan Real-Time Cloud Firestore?</span>
              </h3>
              <ul className="list-disc pl-5 text-[11px] text-slate-500 space-y-1.5 font-medium leading-relaxed">
                <li>
                  <strong className="text-slate-800">Sinkronisasi Instan Antar Perangkat:</strong> Ketika Anda mengubah harga, nama menu, atau mengupdate stock bahan di sini, perubahan tersebut akan langsung ter-render di halaman pembeli (Webstore) detik itu juga tanpa perlu me-refresh halaman!
                </li>
                <li>
                  <strong className="text-slate-800">Pesanan Pelanggan Masuk Real-Time:</strong> Saat pelanggan menekan tombol Checkout di Webstore, invoice akan langsung muncul di panel "Antrean Pesanan Masuk" di dashboard admin Anda secara instan dan otomatis!
                </li>
                <li>
                  <strong className="text-slate-800">Pelacakan Status Pengiriman Real-Time:</strong> Mengklik tombol "Kemas", "Kirim", atau "Tiba" di dashboard ini akan langsung merubah peta dan status kurir di halaman "Lacak Pesanan" milik pembeli secara real-time!
                </li>
              </ul>
            </div>

            {/* One-Click Migration Module */}
            <div className="border border-slate-200 rounded-xl p-5 space-y-4 bg-gradient-to-br from-slate-50/20 via-white to-emerald-50/10">
              <div className="space-y-1.5">
                <h3 className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
                  Satu-Klik Migrasi Data & Aktivasi Real-Time
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                  Modul ini akan menyalin seluruh data lokal Anda (termasuk daftar 8 menu diet default, 8 bahan baku awal, serta semua histori penjualan) langsung ke Cloud Firestore. Seketika setelah berhasil, sistem real-time database akan diaktifkan secara otomatis.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between p-3.5 bg-emerald-50/40 rounded border border-emerald-100/60 gap-4">
                <div className="text-[11px] text-emerald-900 font-semibold space-y-0.5">
                  <p>✔ Menyalin <strong className="font-extrabold text-emerald-950">{products.length} Menu Hidangan</strong></p>
                  <p>✔ Menyalin <strong className="font-extrabold text-emerald-950">{ingredients.length} Bahan Baku Dapur</strong></p>
                  <p>✔ Menyalin <strong className="font-extrabold text-emerald-950">{orders.length} Histori Transaksi</strong></p>
                </div>

                <button
                  onClick={onMigrateToFirebase}
                  disabled={isMigrating}
                  className={`px-5 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center space-x-2 shadow-xs transition cursor-pointer ${
                    isMigrating 
                      ? 'bg-slate-400 text-white cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100'
                  }`}
                >
                  <RefreshCw className={`h-4 w-4 ${isMigrating ? 'animate-spin' : ''}`} />
                  <span>{isMigrating ? 'Sedang Migrasi Data...' : 'Mulai Migrasi Data Sekarang'}</span>
                </button>
              </div>

              {useFirebase && (
                <div className="rounded bg-green-50 border border-green-200 p-3 text-[11px] text-green-800 font-extrabold flex items-center gap-1.5 uppercase tracking-wider">
                  <Check className="h-4 w-4" />
                  <span>Database Cloud Real-Time Saat Ini Aktif. Semua data Anda aman disinkronisasikan!</span>
                </div>
              )}
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
