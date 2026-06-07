/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  costPrice: number; // For professional profit margin charts
  category: 'Men' | 'Women' | 'Unisex';
  subcategory: 'Casual' | 'Formal' | 'Ethnic' | 'Trendy';
  image: string;
  sizes: {
    S: number;
    M: number;
    L: number;
    XL: number;
    XXL: number;
  };
  sku: string;
  rating: number;
  mrp?: number;
}

export interface CartItem {
  product: Product;
  selectedSize: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quantity: number;
}

export interface TransactionItem {
  productId: string;
  productName: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quantity: number;
  price: number;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'online' | 'offline_pos';
  items: TransactionItem[];
  totalAmount: number;
  discount: number;
  paymentMethod: 'UPI' | 'Cash' | 'Card' | 'WhatsApp Direct';
  customerPhone?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
