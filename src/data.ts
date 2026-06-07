/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Transaction } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "PROD-101",
    name: "Classic Over-Sized Dropshoulder Tee",
    description: "Premium heavy-knit 240 GSM cotton dropshoulder t-shirt. Breathable design, double-stitched sleeves, comfortable streetwear silhouette.",
    price: 699,
    costPrice: 280,
    category: "Men",
    subcategory: "Casual",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 15, M: 25, L: 20, XL: 12, XXL: 5 },
    sku: "SS-MEN-TEE-01",
    rating: 4.8,
    mrp: 999
  },
  {
    id: "PROD-102",
    name: "Linen-Blend Breathable Resort Shirt",
    description: "Ultra-comfortable, summer-friendly Cuban collar shirt in soft pastel linen and organic cotton blend. Perfect for breezy casual styles.",
    price: 1199,
    costPrice: 480,
    category: "Men",
    subcategory: "Trendy",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 10, M: 18, L: 15, XL: 8, XXL: 4 },
    sku: "SS-MEN-LNN-02",
    rating: 4.6,
    mrp: 1799
  },
  {
    id: "PROD-103",
    name: "Women's Meadow Floral Tiered Dress",
    description: "Crafted in lightweight pleated crepe, featuring an elegant tie-back neck details and soft summer blooms. Extremely popular, stylish casual wear.",
    price: 1499,
    costPrice: 550,
    category: "Women",
    subcategory: "Ethnic",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 8, M: 14, L: 12, XL: 6, XXL: 2 },
    sku: "SS-WOM-FLR-03",
    rating: 4.9,
    mrp: 2199
  },
  {
    id: "PROD-104",
    name: "Retro Distress Vintage Trucker Jacket",
    description: "Heavy-duty distressed denim jacket with vintage washes, sturdy brass buttons, and robust double breast pockets. Relentless aesthetic.",
    price: 2499,
    costPrice: 1100,
    category: "Unisex",
    subcategory: "Trendy",
    image: "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 6, M: 12, L: 10, XL: 8, XXL: 3 },
    sku: "SS-UNI-DNM-04",
    rating: 4.7,
    mrp: 3499
  },
  {
    id: "PROD-105",
    name: "Women's Parisian Knit Soft Cardigan",
    description: "Beautifully woven high-quality wool-blend ribbed cardigan with mother-of-pearl accent buttons. Warm, stylish, and cozy.",
    price: 1299,
    costPrice: 500,
    category: "Women",
    subcategory: "Casual",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 12, M: 16, L: 14, XL: 5, XXL: 1 },
    sku: "SS-WOM-KNT-05",
    rating: 4.5,
    mrp: 1999
  },
  {
    id: "PROD-106",
    name: "Athletic-Fit Comfort Utility Cargos",
    description: "Tough ripstop stretch woven cotton with water-repellent finish, six-pocket utility setup, and adjustable toggles at the leg openings.",
    price: 1599,
    costPrice: 620,
    category: "Men",
    subcategory: "Casual",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 10, M: 15, L: 15, XL: 9, XXL: 4 },
    sku: "SS-MEN-CRG-06",
    rating: 4.4,
    mrp: 2499
  },
  {
    id: "PROD-107",
    name: "Women's Pastel Crop-Top & Palazzo Set",
    description: "High-contrast minimalist coordinate set. Light linen texture top with breathable high-waisted wide-leg flowing palazzo pants.",
    price: 1799,
    costPrice: 700,
    category: "Women",
    subcategory: "Trendy",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 10, M: 12, L: 10, XL: 7, XXL: 3 },
    sku: "SS-WOM-SET-07",
    rating: 4.8,
    mrp: 2699
  },
  {
    id: "PROD-108",
    name: "Women's Regal Chiffon Semi-Formal Blouse",
    description: "Breathable airy premium tailored sleeve blouse featuring a luxurious neckline drape. Elegant formal wear suitable for special evenings.",
    price: 999,
    costPrice: 380,
    category: "Women",
    subcategory: "Formal",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
    sizes: { S: 15, M: 15, L: 12, XL: 8, XXL: 4 },
    sku: "SS-WOM-BLS-08",
    rating: 4.3,
    mrp: 1499
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "TXN-9001",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    type: "offline_pos",
    items: [
      { productId: "PROD-101", productName: "Classic Over-Sized Dropshoulder Tee", size: "M", quantity: 2, price: 699 },
      { productId: "PROD-106", productName: "Athletic-Fit Comfort Utility Cargos", size: "L", quantity: 1, price: 1599 }
    ],
    totalAmount: 2997,
    discount: 0,
    paymentMethod: "Cash",
    customerPhone: "9875462103"
  },
  {
    id: "TXN-9002",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    type: "online",
    items: [
      { productId: "PROD-103", productName: "Women's Meadow Floral Tiered Dress", size: "M", quantity: 1, price: 1499 }
    ],
    totalAmount: 1499,
    discount: 0,
    paymentMethod: "WhatsApp Direct",
    customerPhone: "7795788223"
  },
  {
    id: "TXN-9003",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    type: "offline_pos",
    items: [
      { productId: "PROD-102", productName: "Linen-Blend Breathable Resort Shirt", size: "XL", quantity: 1, price: 1199 },
      { productId: "PROD-105", productName: "Women's Parisian Knit Soft Cardigan", size: "L", quantity: 1, price: 1299 }
    ],
    totalAmount: 2248, // With 250 promo discount
    discount: 250,
    paymentMethod: "UPI",
    customerPhone: "9007654321"
  },
  {
    id: "TXN-9004",
    date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    type: "online",
    items: [
      { productId: "PROD-107", productName: "Women's Pastel Crop-Top & Palazzo Set", size: "S", quantity: 1, price: 1799 }
    ],
    totalAmount: 1799,
    discount: 0,
    paymentMethod: "UPI"
  },
  {
    id: "TXN-9005",
    date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    type: "offline_pos",
    items: [
      { productId: "PROD-101", productName: "Classic Over-Sized Dropshoulder Tee", size: "XL", quantity: 1, price: 699 }
    ],
    totalAmount: 699,
    discount: 0,
    paymentMethod: "Cash",
    customerPhone: "8899887766"
  }
];

export const syncStorage = {
  getProducts: (): Product[] => {
    const raw = localStorage.getItem('ss_clothing_products');
    if (!raw) {
      localStorage.setItem('ss_clothing_products', JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw);
  },

  saveProducts: (products: Product[]) => {
    localStorage.setItem('ss_clothing_products', JSON.stringify(products));
  },

  getTransactions: (): Transaction[] => {
    const raw = localStorage.getItem('ss_clothing_transactions');
    if (!raw) {
      localStorage.setItem('ss_clothing_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
      return INITIAL_TRANSACTIONS;
    }
    return JSON.parse(raw);
  },

  saveTransactions: (txns: Transaction[]) => {
    localStorage.setItem('ss_clothing_transactions', JSON.stringify(txns));
  },

  resetData: () => {
    localStorage.setItem('ss_clothing_products', JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem('ss_clothing_transactions', JSON.stringify(INITIAL_TRANSACTIONS));
    window.location.reload();
  }
};
