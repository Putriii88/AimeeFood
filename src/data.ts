/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, OrderStatus, Ingredient } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // --- SALAD CATEGORY ---
  {
    id: 'salad-pkg-1',
    name: 'Aimee Salad Sayur Organik (Paket 1)',
    category: 'Salad',
    price: 35000,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=80',
    description: 'Campuran selada segar, tomat ceri, mentimun Jepang, wortel organik, jagung manis, dilengkapi dressing lemon olive oil rendah lemak. Sempurna untuk detoks harian.',
    packageType: 'Paket 1',
    stock: 25
  },
  {
    id: 'salad-pkg-2',
    name: 'Aimee Salad Buah & Yogurt Honey (Paket 2)',
    category: 'Salad',
    price: 40000,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=80',
    description: 'Paduan buah apel segar, anggur merah, kiwi, stroberi, buah naga dengan siraman Greek Yogurt premium dan madu alami hutan liar. Sangat segar dan kaya serat.',
    packageType: 'Paket 2',
    stock: 20
  },
  {
    id: 'salad-pkg-3',
    name: 'Aimee Salad Dada Ayam Panggang (Paket 3)',
    category: 'Salad',
    price: 48000,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
    description: 'Fillet dada ayam panggang rendah garam di atas hamparan kale, romaine lettuce, telur rebus organic, edamame, ditaburi wijen sangrai khas Jepang.',
    packageType: 'Paket 3',
    stock: 15
  },
  {
    id: 'salad-alacarte-1',
    name: 'Salad Tempe & Tahu Panggang Wijen',
    category: 'Salad',
    price: 25000,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=80&q=50',
    description: 'Pilihan protein lokal nabati sehat: tempe dan tahu panggang bumbu wijen disajikan di atas sayuran krispi segar.',
    packageType: 'Ala Carte',
    stock: 30
  },

  // --- KUKUSAN CATEGORY ---
  {
    id: 'kukus-pkg-1',
    name: 'Dimsum Ayam Udang Kukus Aimee (Paket 1)',
    category: 'Kukusan',
    price: 30000,
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500&auto=format&fit=crop&q=80',
    description: '5 pcs Dimsum kukus premium buatan sendiri dari dada ayam segar dan udang kupas utuh tanpa tambahan MSG, dibalut kulit tipis lembut. Disajikan dengan saus asam manis sehat.',
    packageType: 'Paket 1',
    stock: 40
  },
  {
    id: 'kukus-pkg-2',
    name: 'Bento Kukus Dada Ayam & Brokoli (Paket 2)',
    category: 'Kukusan',
    price: 38000,
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&auto=format&fit=crop&q=80',
    description: 'Nasi merah pulen dengan dada ayam kukus bumbu bawang putih jahe, tahu sutera kukus, brokoli segar, wortel, dan kembang kol kukus hangat.',
    packageType: 'Paket 2',
    stock: 18
  },
  {
    id: 'kukus-pkg-3',
    name: 'Aimee Gyoza Kukus Diet Rendah Kalori (Paket 3)',
    category: 'Kukusan',
    price: 32000,
    image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500&auto=format&fit=crop&q=80',
    description: '6 pcs Gyoza isi ayam cincang dan kol kubis organik, dikukus empuk dengan cocolan saus kecap asin wijen rendah natrium.',
    packageType: 'Paket 3',
    stock: 22
  },
  {
    id: 'kukus-alacarte-1',
    name: 'Ubi & Jagung Manis Kukus Wangi Pandan',
    category: 'Kukusan',
    price: 18000,
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500&auto=format&fit=crop&q=80&q=50',
    description: 'Karbohidrat kompleks yang menyehatkan: ubi madu cilembu kukus dan jagung manis segar kukus wangi daun pandan segar.',
    packageType: 'Ala Carte',
    stock: 35
  }
];

export const BANK_ACCOUNTS = {
  Mandiri: { bankName: 'Bank Mandiri', accountNumber: '137-00-12345-678', accountHolder: 'AIMEE FOOD INDONESIA' },
  BNI: { bankName: 'Bank BNI', accountNumber: '085-1234-567', accountHolder: 'AIMEE FOOD INDONESIA' },
  BCA: { bankName: 'Bank BCA', accountNumber: '801-4567-890', accountHolder: 'AIMEE FOOD INDONESIA' },
  BRI: { bankName: 'Bank BRI', accountNumber: '0023-01-000456-50-8', accountHolder: 'AIMEE FOOD INDONESIA' },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, { text: string; color: string; description: string }> = {
  packing: {
    text: 'Sedang dikemas',
    color: 'bg-amber-100 text-amber-800 border-amber-300',
    description: 'Pesanan Anda sedang dipersiapkan dan dikemas dengan higienis di dapur sehat Aimee.'
  },
  shipping: {
    text: 'Pesanan sedang diantar',
    color: 'bg-blue-100 text-blue-800 border-blue-300',
    description: 'Kurir khusus Aimee sedang membawa pesanan Anda menuju alamat tujuan.'
  },
  delivered: {
    text: 'Pesanan Tiba di alamat tujuan',
    color: 'bg-green-100 text-green-800 border-green-300',
    description: 'Pesanan telah sampai di alamat tujuan Anda. Selamat menikmati!'
  }
};

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
}

export const INITIAL_INGREDIENTS: Ingredient[] = [
  { id: 'ing-1', name: 'Selada Romaine Organik', stock: 12, unit: 'kg', minStock: 3 },
  { id: 'ing-2', name: 'Dada Ayam Fillet Segar', stock: 18, unit: 'kg', minStock: 4 },
  { id: 'ing-3', name: 'Greek Yogurt Premium', stock: 10, unit: 'liter', minStock: 2 },
  { id: 'ing-4', name: 'Brokoli Organik Segar', stock: 15, unit: 'kg', minStock: 3 },
  { id: 'ing-5', name: 'Kulit Gyoza & Dimsum', stock: 250, unit: 'pcs', minStock: 50 },
  { id: 'ing-6', name: 'Jagung Manis Segar', stock: 20, unit: 'kg', minStock: 5 },
  { id: 'ing-7', name: 'Jeruk Lemon Import', stock: 8, unit: 'kg', minStock: 2 },
  { id: 'ing-8', name: 'Madu Alami Hutan', stock: 5, unit: 'liter', minStock: 1.5 }
];

