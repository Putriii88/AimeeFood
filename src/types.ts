/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ProductCategory = 'Salad' | 'Kukusan';

export type PackageType = 'Paket 1' | 'Paket 2' | 'Paket 3' | 'Ala Carte';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  costPrice?: number;
  image: string;
  description: string;
  packageType: PackageType;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'packing' | 'shipping' | 'delivered';

export interface Order {
  id: string;
  customerName: string;
  address: string;
  phone: string;
  items: CartItem[];
  totalPrice: number;
  totalQuantity: number;
  paymentMethod: 'COD' | 'Mandiri' | 'BNI' | 'BCA' | 'BRI';
  status: OrderStatus;
  createdAt: string;
  accessCode: string;
  estimatedDeliveryTime?: string;
  bankAccountDetails?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
}

export type AppView = 'webstore' | 'tracking' | 'pos-dashboard' | 'invoice-viewer' | 'checkout-review' | 'checkout-success';

export interface Ingredient {
  id: string;
  name: string;
  stock: number;
  unit: string;
  minStock: number;
}

