// TypeScript Type Definitions for SILKWAY E-Commerce Platform
// API javoblari: backend/src/lib/serializers.js

export interface ProductColor {
  name: string;
  hex?: string;
  bg?: string;
}

export interface ProductSpecs {
  [key: string]: string;
}

export interface Product {
  id: number;
  sku?: string;
  name: string;
  category: string;
  subCategory?: string;
  /** Do'kon nomi (sotuvchi yoki Silkway) */
  storeName: string;
  sellerId: string | null;
  warehouseId: string;
  warehouseName: string;
  stock: number;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews?: number;
  reviewsCount?: number;
  image?: string;
  images: string[];
  colors?: ProductColor[];
  variants?: string[];
  description?: string;
  specs?: ProductSpecs;
  discount?: number | string;
  isNew?: boolean;
  badge?: string;
  deliveryDays?: string;
}

export interface CartItem {
  cartItemId?: string;
  id: number;
  name: string;
  price: number;
  quantity: number;
  color: string;
  variant: string;
  image: string;
  storeName: string;
  deliveryDays?: string;
  stock: number;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'customer' | 'seller' | 'manager' | 'boss';
  city?: string;
  address?: string;
  createdAt?: string;
}

export interface OrderItem {
  id?: number;
  name: string;
  price: number;
  quantity: number;
  color?: string;
  variant?: string;
  img?: string;
  storeName?: string;
}

export type OrderStatus =
  | 'New Order'
  | 'Confirmed'
  | 'Packed at Warehouse'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  date: string;
  createdAt?: string;
  status: OrderStatus;
  statusColor?: string;
  trackingCode?: string;
  total: number;
  subtotal?: number;
  deliveryFee?: number;
  advancePayment?: number;
  remainingBalance?: number;
  itemsCount: number;
  items: OrderItem[];
  deliveryType?: 'courier' | 'pickup';
  paymentMethod?: 'payme' | 'click' | 'uzum' | 'cash';
  paymentPlan: 'half' | 'full';
  paymentStatus?: string;
  recipient?: string;
  phone?: string;
  address?: string;
}

export interface QueryProductsParams {
  category?: string;
  search?: string;
  sellerId?: string;
  warehouseId?: string;
  inStockOnly?: boolean;
  sortBy?: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'new';
  limit?: number;
  page?: number;
}

export interface Review {
  id: string;
  rating: number;
  text: string;
  createdAt: string;
  author: string;
}
