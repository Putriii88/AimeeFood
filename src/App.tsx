/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShoppingBag, ChevronRight, Sparkles, Plus, AlertCircle, Heart, Star, ArrowRight, MapPin, FileText } from 'lucide-react';
import { Product, CartItem, Order, AppView, OrderStatus, ProductCategory, PackageType, Ingredient } from './types';
import { INITIAL_PRODUCTS, INITIAL_INGREDIENTS } from './data';
import { db, handleFirestoreError, OperationType, collection, doc, setDoc, updateDoc, onSnapshot } from './lib/firebase';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import InvoiceViewer from './components/InvoiceViewer';
import OrderTracking from './components/OrderTracking';
import PoSDashboard from './components/PoSDashboard';
import AdminAccessLock from './components/AdminAccessLock';
import CheckoutReview from './components/CheckoutReview';
import CheckoutSuccess from './components/CheckoutSuccess';

export default function App() {
  // State management
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('aimee_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>(() => {
    const saved = localStorage.getItem('aimee_ingredients');
    return saved ? JSON.parse(saved) : INITIAL_INGREDIENTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('aimee_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('aimee_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);

  const [currentView, setView] = useState<AppView>('webstore');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | 'Salad' | 'Kukusan'>('Semua');
  const [packageFilter, setPackageFilter] = useState<'Semua' | PackageType>('Semua');

  const [unlockedOrderIds, setUnlockedOrderIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('aimee_unlocked_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string>('');
  const [activeInvoiceOrderId, setActiveInvoiceOrderId] = useState<string>('');
  
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('aimee_admin_unlocked') === 'true';
  });

  const handleUnlockAdmin = () => {
    setIsAdminUnlocked(true);
    localStorage.setItem('aimee_admin_unlocked', 'true');
  };
  
  // Firebase configuration/integration states
  const [useFirebase, setUseFirebase] = useState<boolean>(() => {
    return localStorage.getItem('aimee_use_firebase') === 'true';
  });
  const [isMigrating, setIsMigrating] = useState(false);

  // Notification banner state
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('aimee_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('aimee_ingredients', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem('aimee_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('aimee_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('aimee_unlocked_orders', JSON.stringify(unlockedOrderIds));
  }, [unlockedOrderIds]);

  // Listen for storage events from other tabs/clients (offline real-time synchronization)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'aimee_products' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          // Only update if different
          if (JSON.stringify(parsed) !== JSON.stringify(products)) {
            setProducts(parsed);
          }
        } catch (err) {
          console.error('Error parsing synced products:', err);
        }
      }
      if (e.key === 'aimee_ingredients' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (JSON.stringify(parsed) !== JSON.stringify(ingredients)) {
            setIngredients(parsed);
          }
        } catch (err) {
          console.error('Error parsing synced ingredients:', err);
        }
      }
      if (e.key === 'aimee_orders' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (JSON.stringify(parsed) !== JSON.stringify(orders)) {
            setOrders(parsed);
          }
        } catch (err) {
          console.error('Error parsing synced orders:', err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [products, ingredients, orders]);

  // Helper to run any Firestore operations safely with automatic fallback
  const runFirebaseOp = async (
    op: () => Promise<void>,
    operationType: OperationType,
    path: string
  ) => {
    if (!useFirebase) return;
    try {
      await op();
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Log the exact Firestore Error in the required standard JSON format
      const errInfo = {
        error: errorMessage,
        authInfo: {
          userId: null,
          email: null,
          emailVerified: null,
          isAnonymous: null,
          tenantId: null,
          providerInfo: []
        },
        operationType,
        path
      };
      console.error('Firestore Error: ', JSON.stringify(errInfo));

      // Gracefully deactivate Firebase sync and fall back to Local Storage
      setUseFirebase(false);
      localStorage.setItem('aimee_use_firebase', 'false');
      
      triggerNotification(
        `Koneksi Cloud Firestore gagal (${errorMessage}). Beralih otomatis ke mode offline (Local Storage).`,
        'info'
      );
    }
  };

  // Real-time Firebase Sync listeners with automatic offline fallback
  useEffect(() => {
    if (!useFirebase) return;

    let active = true;

    const handleSyncError = (error: any, path: string) => {
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Log the exact Firestore Error in the required standard JSON format
      const errInfo = {
        error: errorMessage,
        authInfo: {
          userId: null,
          email: null,
          emailVerified: null,
          isAnonymous: null,
          tenantId: null,
          providerInfo: []
        },
        operationType: OperationType.GET,
        path
      };
      console.error('Firestore Error: ', JSON.stringify(errInfo));

      if (active) {
        setUseFirebase(false);
        localStorage.setItem('aimee_use_firebase', 'false');
        triggerNotification(
          `Koneksi Cloud Firestore gagal (${errorMessage}). Beralih otomatis ke mode offline (Local Storage).`,
          'info'
        );
      }
    };

    // 1. Listen to products
    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Product);
      });
      if (items.length > 0) {
        setProducts(items);
      }
    }, (error) => {
      handleSyncError(error, 'products');
    });

    // 2. Listen to ingredients
    const unsubIngredients = onSnapshot(collection(db, 'ingredients'), (snapshot) => {
      const items: Ingredient[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Ingredient);
      });
      if (items.length > 0) {
        setIngredients(items);
      }
    }, (error) => {
      handleSyncError(error, 'ingredients');
    });

    // 3. Listen to orders
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const items: Order[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Order);
      });
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(items);
    }, (error) => {
      handleSyncError(error, 'orders');
    });

    return () => {
      active = false;
      unsubProducts();
      unsubIngredients();
      unsubOrders();
    };
  }, [useFirebase]);

  const handleUnlockOrder = (orderId: string) => {
    setUnlockedOrderIds((prev) => {
      if (prev.includes(orderId)) return prev;
      return [...prev, orderId];
    });
  };

  // Cart operations
  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(product.stock, item.quantity + 1) }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });

    triggerNotification(`"${product.name}" ditambahkan ke keranjang!`, 'success');
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }

    const finalQuantity = Math.min(product.stock, quantity);
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: finalQuantity } : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Checkout initiation (redirect to review page with pending order details)
  const handleCheckoutInitiate = (provisionalOrder: Order) => {
    setPendingOrder(provisionalOrder);
    setIsCartOpen(false);
    setView('checkout-review');
  };

  const handleCancelReview = () => {
    setPendingOrder(null);
    setView('webstore');
    setIsCartOpen(true);
  };

  // Checkout process completion
  const handleCheckoutComplete = async (newOrder: Order) => {
    // 1. Add order to state
    setOrders((prevOrders) => [newOrder, ...prevOrders]);
    
    await runFirebaseOp(
      async () => {
        await setDoc(doc(db, 'orders', newOrder.id), newOrder);
      },
      OperationType.WRITE,
      `orders/${newOrder.id}`
    );

    // 2. Decrement inventory stock of purchased products in real time
    setProducts((prevProducts) =>
      prevProducts.map((prod) => {
        const cartItem = newOrder.items.find((item) => item.product.id === prod.id);
        if (cartItem) {
          const nextStock = Math.max(0, prod.stock - cartItem.quantity);
          runFirebaseOp(
            async () => {
              await updateDoc(doc(db, 'products', prod.id), { stock: nextStock });
            },
            OperationType.UPDATE,
            `products/${prod.id}`
          );
          return { ...prod, stock: nextStock };
        }
        return prod;
      })
    );

    // 3. Clear shopping cart, close drawer, and clear pending order
    setCart([]);
    setIsCartOpen(false);
    setPendingOrder(null);

    // 4. Auto-unlock this order for the buyer (secure and seamless UX)
    setUnlockedOrderIds((prev) => {
      if (prev.includes(newOrder.id)) return prev;
      return [...prev, newOrder.id];
    });
    setActiveTrackingOrderId(newOrder.id);
    setActiveInvoiceOrderId(newOrder.id);

    // 5. Set beautiful success notification
    triggerNotification(`Kwitansi checkout dibuat! ID: ${newOrder.id}. Pengiriman langsung dikemas.`, 'success');

    // 6. Instantly redirect client to success view so they can see their access code
    setView('checkout-success');
  };

  // Merchant administrative functions
  const handleAddProduct = async (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    await runFirebaseOp(
      async () => {
        await setDoc(doc(db, 'products', newProduct.id), newProduct);
      },
      OperationType.WRITE,
      `products/${newProduct.id}`
    );
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    setProducts((prev) => prev.map((p) => p.id === updatedProduct.id ? updatedProduct : p));
    await runFirebaseOp(
      async () => {
        await setDoc(doc(db, 'products', updatedProduct.id), updatedProduct);
      },
      OperationType.WRITE,
      `products/${updatedProduct.id}`
    );
  };

  const handleUpdateStock = async (productId: string, newStock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: newStock } : p))
    );
    await runFirebaseOp(
      async () => {
        await updateDoc(doc(db, 'products', productId), { stock: newStock });
      },
      OperationType.UPDATE,
      `products/${productId}`
    );
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setOrders((prevOrders) =>
      prevOrders.map((ord) => (ord.id === orderId ? { ...ord, status } : ord))
    );
    await runFirebaseOp(
      async () => {
        await updateDoc(doc(db, 'orders', orderId), { status });
      },
      OperationType.UPDATE,
      `orders/${orderId}`
    );
  };

  // Raw Ingredients CRUD functions
  const handleAddIngredient = async (newIng: Ingredient) => {
    setIngredients((prev) => [newIng, ...prev]);
    await runFirebaseOp(
      async () => {
        await setDoc(doc(db, 'ingredients', newIng.id), newIng);
      },
      OperationType.WRITE,
      `ingredients/${newIng.id}`
    );
  };

  const handleUpdateIngredient = async (updatedIng: Ingredient) => {
    setIngredients((prev) => prev.map((ing) => ing.id === updatedIng.id ? updatedIng : ing));
    await runFirebaseOp(
      async () => {
        await setDoc(doc(db, 'ingredients', updatedIng.id), updatedIng);
      },
      OperationType.WRITE,
      `ingredients/${updatedIng.id}`
    );
  };

  const handleUpdateIngredientStock = async (ingId: string, newStock: number) => {
    setIngredients((prev) =>
      prev.map((ing) => (ing.id === ingId ? { ...ing, stock: newStock } : ing))
    );
    await runFirebaseOp(
      async () => {
        await updateDoc(doc(db, 'ingredients', ingId), { stock: newStock });
      },
      OperationType.UPDATE,
      `ingredients/${ingId}`
    );
  };

  // Firebase integration helper functions
  const handleMigrateToFirebase = async () => {
    setIsMigrating(true);
    try {
      // 1. Write all products
      for (const prod of products) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }
      // 2. Write all ingredients
      for (const ing of ingredients) {
        await setDoc(doc(db, 'ingredients', ing.id), ing);
      }
      // 3. Write all current orders
      for (const ord of orders) {
        await setDoc(doc(db, 'orders', ord.id), ord);
      }
      setUseFirebase(true);
      localStorage.setItem('aimee_use_firebase', 'true');
      triggerNotification("Migrasi data & Aktivasi Cloud Firestore real-time berhasil!", "success");
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      const errInfo = {
        error: errorMessage,
        authInfo: {
          userId: null,
          email: null,
          emailVerified: null,
          isAnonymous: null,
          tenantId: null,
          providerInfo: []
        },
        operationType: OperationType.WRITE,
        path: 'migration'
      };
      console.error('Firestore Error: ', JSON.stringify(errInfo));
      triggerNotification(`Gagal migrasi ke Firebase: ${errorMessage}`, "info");
    } finally {
      setIsMigrating(false);
    }
  };

  const handleToggleFirebase = (active: boolean) => {
    setUseFirebase(active);
    localStorage.setItem('aimee_use_firebase', active ? 'true' : 'false');
    triggerNotification(
      active 
        ? "Berhasil terhubung ke database Cloud Firestore real-time!" 
        : "Beralih kembali ke mode offline (Local Storage).", 
      "info"
    );
  };

  // Helper notification trigger
  const triggerNotification = (text: string, type: 'success' | 'info') => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 5000);
  };

  // Calculated variables
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered').length;

  // Filter products for displaying on the webstore
  const filteredProducts = products.filter((prod) => {
    const matchesCategory = categoryFilter === 'Semua' || prod.category === categoryFilter;
    const matchesPackage = packageFilter === 'Semua' || prod.packageType === packageFilter;
    return matchesCategory && matchesPackage;
  });

  return (
    <div className="min-h-screen bg-slate-50/65 font-sans text-gray-800 antialiased selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Dynamic Pop-up Notification Bar */}
      {notification && (
        <div className="fixed bottom-6 left-6 z-50 max-w-sm rounded-2xl bg-slate-900 px-4 py-3.5 text-xs text-white shadow-xl flex items-center justify-between gap-3 animate-slide-in border border-slate-800">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <p className="font-semibold">{notification.text}</p>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-gray-400 hover:text-white font-bold"
          >
            OK
          </button>
        </div>
      )}

      {/* Main Brand Navigation Header */}
      <Header
        currentView={currentView}
        setView={setView}
        cartCount={cartCount}
        openCart={() => setIsCartOpen(true)}
        activeOrderCount={activeOrdersCount}
      />

      {/* MAIN CONTAINER CONTENT */}
      <main className="pb-16">
        
        {/* VIEW 1: WEBSTORE (PELANGGAN) */}
        {currentView === 'webstore' && (
          <div>
            
            {/* HERO BANNER SECTION */}
            <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/70 to-white pt-10 pb-8 sm:pt-16 sm:pb-12 border-b border-emerald-50">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-center">
                  
                  {/* Hero Left Content */}
                  <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
                    <div className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-50 border border-emerald-100/50 px-3 py-1 text-xs font-semibold text-emerald-800">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600 animate-spin" />
                      <span>100% Organik & Kukusan Rendah Kalori</span>
                    </div>

                    <h1 className="mt-4 text-3xl font-black tracking-tight text-emerald-950 sm:text-5xl leading-tight">
                      Catering Makanan Sehat <br />
                      <span className="text-emerald-600">Aimee Food</span> Untuk Dietmu
                    </h1>

                    <p className="mt-3.5 text-sm sm:text-base text-gray-500 leading-relaxed font-medium">
                      Nikmati salad premium segar dari kebun hidroponik lokal dan aneka dimsum serta bento kukus nikmat tanpa tambahan MSG, pengawet, atau minyak jenuh berlebih. Diantar higienis langsung ke depan rumah!
                    </p>

                    {/* Quick trust metrics */}
                    <div className="mt-6 flex flex-wrap gap-4 items-center justify-center lg:justify-start text-xs font-bold text-gray-500">
                      <span className="flex items-center text-emerald-700">
                        <Heart className="mr-1 h-4 w-4 text-rose-500 fill-rose-500" /> Rendah Kolesterol
                      </span>
                      <span className="flex items-center text-emerald-700">
                        <Star className="mr-1 h-4 w-4 text-amber-500 fill-amber-500" /> Rating 4.9/5 Toko
                      </span>
                      <span className="flex items-center text-emerald-700">
                        <ShoppingBag className="mr-1 h-4 w-4" /> Pengiriman Higienis
                      </span>
                    </div>

                    {/* Quick navigation CTA buttons */}
                    <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                      <a
                        href="#daftar-menu"
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm px-6 py-3.5 shadow-md shadow-emerald-100 flex items-center justify-center space-x-2 transition"
                      >
                        <span>Lihat Menu Lengkap</span>
                        <ArrowRight className="h-4 w-4" />
                      </a>
                      <button
                        onClick={() => setView('tracking')}
                        className="rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-extrabold text-sm px-6 py-3.5 transition"
                      >
                        Lacak Pesanan Saya
                      </button>
                    </div>
                  </div>

                  {/* Hero Right Visual Collage */}
                  <div className="mt-12 sm:mt-16 lg:mt-0 lg:col-span-6 relative flex justify-center">
                    <div className="relative h-64 w-64 sm:h-80 sm:w-80 overflow-hidden rounded-full border-8 border-emerald-50 shadow-2xl">
                      <img
                        src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80"
                        alt="Aimee Food Fresh Salad bowl"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    {/* Tiny Floating Badges */}
                    <div className="absolute top-4 right-10 bg-white rounded-2xl shadow-lg border border-gray-50 p-3 text-xs flex items-center space-x-2 animate-bounce">
                      <span className="text-xl">🥗</span>
                      <div>
                        <p className="font-extrabold text-gray-900">Salad Organik</p>
                        <p className="text-[10px] text-gray-400">Serat tinggi</p>
                      </div>
                    </div>

                    <div className="absolute bottom-4 left-10 bg-white rounded-2xl shadow-lg border border-gray-50 p-3 text-xs flex items-center space-x-2">
                      <span className="text-xl">🥟</span>
                      <div>
                        <p className="font-extrabold text-gray-900">Aneka Dimsum</p>
                        <p className="text-[10px] text-gray-400">Kukusan Sehat</p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* QUICK ACCESS SECTION FOR TRACKING & INVOICES */}
            <section className="mx-auto max-w-7xl px-4 pt-10 pb-2 sm:px-6 lg:px-8">
              <div className="bg-emerald-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 h-40 w-40 bg-emerald-800/30 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
                <div className="lg:flex lg:items-center lg:justify-between gap-8 relative z-10">
                  <div className="space-y-2 lg:max-w-xl">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-900/50 text-emerald-300 text-xs font-extrabold uppercase tracking-widest border border-emerald-800/50">
                      Layanan Pengiriman & Transaksi
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                      Lacak Pengiriman & Lihat Invoice Pesanan
                    </h3>
                    <p className="text-sm text-emerald-200/80 leading-relaxed font-medium">
                      Lacak kurir pengantaran Aimee Food secara langsung menuju alamat tujuan Anda, atau periksa rincian tagihan belanja (Invoice) transaksi private Anda di sini. Hanya bisa diakses oleh pembeli dan admin.
                    </p>
                  </div>
                  <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3.5 shrink-0">
                    <button
                      id="quick-track-btn"
                      onClick={() => setView('tracking')}
                      className="inline-flex items-center justify-center space-x-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-emerald-950 font-black text-sm uppercase tracking-wider px-6 py-4 shadow-lg cursor-pointer transition active:scale-95"
                    >
                      <MapPin className="h-4 w-4" />
                      <span>Lacak Pengiriman</span>
                    </button>
                    <button
                      id="quick-invoice-btn"
                      onClick={() => setView('invoice-viewer')}
                      className="inline-flex items-center justify-center space-x-2 rounded-xl border border-emerald-800 bg-emerald-900/40 hover:bg-emerald-900/60 text-white font-bold text-sm uppercase tracking-wider px-6 py-4 cursor-pointer transition active:scale-95"
                    >
                      <FileText className="h-4 w-4 text-emerald-300" />
                      <span>Lihat Invoice</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* PRODUCT CATALOG SECTIONS WITH DYNAMIC FILTERS */}
            <section id="daftar-menu" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
              
              {/* Section Header */}
              <div className="md:flex md:items-end md:justify-between mb-8">
                <div>
                  <span className="text-xs font-bold text-teal-600 uppercase tracking-widest block">AIMEE SEHAT CATALOG</span>
                  <h2 className="text-2xl font-black tracking-tight text-emerald-950 mt-1">
                    Silakan Pilih Menu Sehat Favorit Anda
                  </h2>
                </div>
                
                {/* Category selectors */}
                <div className="mt-4 md:mt-0 flex flex-wrap gap-2">
                  {(['Semua', 'Salad', 'Kukusan'] as const).map((cat) => (
                    <button
                      key={cat}
                      id={`filter-cat-${cat}`}
                      onClick={() => setCategoryFilter(cat)}
                      className={`rounded-xl px-4 py-2 text-xs font-bold border transition ${
                        categoryFilter === cat
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
                      }`}
                    >
                      {cat === 'Semua' ? 'Semua Makanan' : cat === 'Salad' ? '🥗 Makanan Sehat Salad' : '🥟 Makanan Kukus-an'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Package category selectors requested by the user */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-6 scrollbar-none border-b border-gray-100">
                <span className="text-xs text-gray-400 font-extrabold uppercase mr-2 whitespace-nowrap">Pilihan Paket:</span>
                {(['Semua', 'Paket 1', 'Paket 2', 'Paket 3', 'Ala Carte'] as const).map((pkg) => (
                  <button
                    key={pkg}
                    id={`filter-pkg-${pkg.replace(' ', '')}`}
                    onClick={() => setPackageFilter(pkg)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                      packageFilter === pkg
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold'
                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-transparent'
                    }`}
                  >
                    {pkg}
                  </button>
                ))}
              </div>

              {/* Products Display Grid */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8">
                  <p className="text-sm font-bold text-gray-500">Menu tidak ditemukan</p>
                  <p className="text-xs text-gray-400 mt-1">Silakan ganti kategori atau tipe paket filter di atas.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      isInCart={cart.some((item) => item.product.id === product.id)}
                    />
                  ))}
                </div>
              )}
            </section>

          </div>
        )}

        {/* VIEW 2: REAL-TIME TRACKING */}
        {currentView === 'tracking' && (
          <OrderTracking
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            unlockedOrderIds={unlockedOrderIds}
            onUnlockOrder={handleUnlockOrder}
            initialOrderId={activeTrackingOrderId}
            onBackToWebstore={() => setView('webstore')}
          />
        )}

        {/* VIEW 3: INVOICE TRANSACTION VIEWER */}
        {currentView === 'invoice-viewer' && (
          <InvoiceViewer 
            orders={orders} 
            unlockedOrderIds={unlockedOrderIds}
            onUnlockOrder={handleUnlockOrder}
            initialOrderId={activeInvoiceOrderId}
            onBackToWebstore={() => setView('webstore')}
          />
        )}

        {/* VIEW 4: MERCHANT POS DASHBOARD */}
        {currentView === 'pos-dashboard' && (
          isAdminUnlocked ? (
            <PoSDashboard
              products={products}
              ingredients={ingredients}
              orders={orders}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onUpdateStock={handleUpdateStock}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onAddIngredient={handleAddIngredient}
              onUpdateIngredient={handleUpdateIngredient}
              onUpdateIngredientStock={handleUpdateIngredientStock}
              useFirebase={useFirebase}
              onMigrateToFirebase={handleMigrateToFirebase}
              isMigrating={isMigrating}
              onToggleFirebase={handleToggleFirebase}
            />
          ) : (
            <AdminAccessLock
              onUnlockSuccess={handleUnlockAdmin}
              onBackToWebstore={() => setView('webstore')}
            />
          )
        )}

        {/* VIEW 5: CHECKOUT REVIEW */}
        {currentView === 'checkout-review' && pendingOrder && (
          <CheckoutReview
            pendingOrder={pendingOrder}
            onConfirm={handleCheckoutComplete}
            onCancel={handleCancelReview}
          />
        )}

        {/* VIEW 6: CHECKOUT SUCCESS */}
        {currentView === 'checkout-success' && orders.length > 0 && (
          <CheckoutSuccess
            order={orders[0]}
            onGoToTracking={() => {
              setActiveTrackingOrderId(orders[0].id);
              setView('tracking');
            }}
            onGoToInvoice={() => {
              setActiveInvoiceOrderId(orders[0].id);
              setView('invoice-viewer');
            }}
            onBackToWebstore={() => setView('webstore')}
          />
        )}

      </main>

      {/* SHOPPING CART OVERLAY DRAWER */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckoutInitiate={handleCheckoutInitiate}
      />

      {/* FOOTER BAR */}
      <footer className="bg-emerald-950 text-emerald-200 py-10 border-t border-emerald-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <p className="font-sans font-black tracking-tight text-white text-base">
            Aimee <span className="text-emerald-400 font-medium">food</span>
          </p>
          <p className="text-xs text-emerald-300 max-w-md mx-auto leading-relaxed font-medium">
            Aplikasi Point of Sale (PoS) & Webstore Catering Sehat Terpercaya. Menyediakan menu diet segar tinggi protein dan rendah garam untuk kebaikan tubuh Anda.
          </p>
          <div className="h-px bg-emerald-900 w-24 mx-auto" />
          <p className="text-[10px] text-emerald-400 font-semibold">
            © 2026 Aimee Food. Dibuat dengan penuh dedikasi oleh Pengembang AI Studio.
          </p>
        </div>
      </footer>

    </div>
  );
}
