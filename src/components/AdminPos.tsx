/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, Minus, Trash2, Printer, CheckCircle, 
  User, DollarSign, CreditCard, Smartphone, ShieldAlert, ShoppingBag
} from 'lucide-react';
import { Product, Transaction, TransactionItem } from '../types';
import ssLogo from '../assets/images/ss_logo_1780817132445.png';
import { SS_CONFIG } from '../config';

interface AdminPosProps {
  products: Product[];
  onUpdateProducts: (updated: Product[]) => void;
  onAddTransaction: (txn: Transaction) => void;
}

interface PosCartItem {
  product: Product;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quantity: number;
}

export const AdminPos: React.FC<AdminPosProps> = ({
  products,
  onUpdateProducts,
  onAddTransaction,
}) => {
  // POS States
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | 'L' | 'XL' | 'XXL'>('M');
  const [quantity, setQuantity] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash' | 'Card'>('Cash');
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  const selectedProduct = products.find(p => p.id === selectedProductId);

  // Add Item to POS Cart
  const handleAddToCart = () => {
    if (!selectedProduct) return;
    
    // Check stock limit for that size
    const availableStock = selectedProduct.sizes[selectedSize];
    if (availableStock <= 0) {
      alert(`⚠️ Sold Out: Size ${selectedSize} of this item is out of stock!`);
      return;
    }

    // Check if quantity is within limit
    const existingInCart = cart.find(item => item.product.id === selectedProduct.id && item.size === selectedSize);
    const existingQty = existingInCart ? existingInCart.quantity : 0;
    
    if (existingQty + quantity > availableStock) {
      alert(`⚠️ Overlimit: Only ${availableStock} units are available offline, you already have ${existingQty} in POS draft!`);
      return;
    }

    if (existingInCart) {
      setCart(prev => prev.map(item => 
        (item.product.id === selectedProduct.id && item.size === selectedSize)
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      setCart(prev => [...prev, { product: selectedProduct, size: selectedSize, quantity }]);
    }

    // Reset picker quantities and id
    setQuantity(1);
  };

  // Remove item from Cart
  const handleRemoveItem = (prodId: string, size: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === prodId && item.size === size)));
  };

  // Cart financial summary
  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const total = Math.max(0, subtotal - discount);

  // checkout completed sale & affect stock levels instantly
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('⚠️ Cart is empty! Add clothes first.');
      return;
    }

    // Double-verify stock updates
    const updatedProducts = products.map(p => {
      const copyProduct = { ...p, sizes: { ...p.sizes } };
      const cartMatches = cart.filter(item => item.product.id === p.id);
      
      cartMatches.forEach(item => {
        copyProduct.sizes[item.size] = Math.max(0, copyProduct.sizes[item.size] - item.quantity);
      });
      return copyProduct;
    });

    const txnItems: TransactionItem[] = cart.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      size: item.size,
      quantity: item.quantity,
      price: item.product.price
    }));

    const newTxn: Transaction = {
      id: `SS-POS-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      type: 'offline_pos',
      items: txnItems,
      totalAmount: total,
      discount: discount,
      paymentMethod,
      customerPhone: customerPhone || undefined
    };

    // Propagate state
    onUpdateProducts(updatedProducts);
    onAddTransaction(newTxn);

    // Save as current receipt popup printable layout
    setActiveReceipt(newTxn);

    // Clear register cart
    setCart([]);
    setDiscount(0);
    setCustomerPhone('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="owner-pos-panel">
      
      {/* Selector & draft table (8 columns) */}
      <div className="lg:col-span-7 flex flex-col space-y-6">
        
        {/* Quick select item box */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-md">
          <h3 className="font-extrabold text-gray-900 text-sm mb-4">🏪 Physical Cash Register Scanner</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            
            {/* Clothing dropdown */}
            <div className="sm:col-span-5 flex flex-col space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold pb-0.5 tracking-wider uppercase font-mono">Select Clothing Item</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 h-11.5 rounded-xl focus:outline-none focus:border-black"
                id="pos-select-product"
              >
                <option value="">-- Click to Scan/Pick apparel --</option>
                {products.map(p => {
                  const qtyLeft = (Object.values(p.sizes) as number[]).reduce((sum, q) => sum + q, 0);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} [{p.id}] (Stock: {qtyLeft})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Sizes selector */}
            <div className="sm:col-span-3 flex flex-col space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold pb-0.5 tracking-wider uppercase font-mono">Size Option</label>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 h-11.5 rounded-xl focus:outline-none focus:border-black"
                id="pos-select-size"
              >
                <option value="S">S Sizing</option>
                <option value="M">M Sizing</option>
                <option value="L">L Sizing</option>
                <option value="XL">XL Sizing</option>
                <option value="XXL">XXL Sizing</option>
              </select>
            </div>

            {/* Qty count */}
            <div className="sm:col-span-2 flex flex-col space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold pb-0.5 tracking-wider uppercase font-mono">Billing Qty</label>
              <input
                type="number"
                min="1"
                max={selectedProduct ? selectedProduct.sizes[selectedSize] : 99}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 h-11.5 rounded-xl text-center focus:outline-none focus:border-black"
                id="pos-qty-input"
              />
            </div>

            {/* Quick Add button */}
            <div className="sm:col-span-2">
              <button
                onClick={handleAddToCart}
                disabled={!selectedProductId}
                className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white font-bold h-11.5 rounded-xl flex items-center justify-center transition-transform hover:scale-103 cursor-pointer"
                id="pos-add-to-cart-btn"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

          </div>

          {/* Quick Real-Time feedback showing exact stock count on current size */}
          {selectedProduct && (
            <div className="mt-4 p-3 bg-gray-50 border border-gray-200/50 rounded-xl flex items-center justify-between text-xs">
              <span className="text-gray-500 font-medium">
                Live Stock Status for <strong className="text-black">{selectedProduct.name} (Size {selectedSize})</strong>:
              </span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded-md ${
                selectedProduct.sizes[selectedSize] > 0 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                  : 'bg-red-50 text-red-700 border border-red-100 animate-pulse'
              }`}>
                {selectedProduct.sizes[selectedSize]} Pcs Available
              </span>
            </div>
          )}

        </div>

        {/* Draft POS Billing list */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-md flex-1 flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="font-extrabold text-gray-900 text-sm mb-4">🧾 Active POS Cash Receipt Draft</h3>
            
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400 space-y-2">
                <ShoppingBag className="w-8 h-8 opacity-40 animate-bounce" />
                <span className="text-xs">No garments added to active ticket. Use scanner above.</span>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 max-h-[290px] overflow-y-auto pr-1">
                {cart.map((item, index) => (
                  <div key={`${item.product.id}-${item.size}`} className="py-3 flex items-center justify-between text-xs items-center">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-gray-900 truncate block">{item.product.name}</span>
                        <span className="px-1.5 py-0.5 bg-black text-white rounded text-[8px] font-mono shrink-0">{item.size}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">Price: ₹{item.product.price} | Sku: {item.product.sku}</span>
                    </div>

                    <div className="flex items-center space-x-4">
                      {/* Subtotal line of item */}
                      <span className="font-bold text-gray-800 font-mono">
                        ₹{item.product.price * item.quantity}
                      </span>

                      {/* Display count and removal lock symbol */}
                      <span className="text-gray-400 text-[10px] font-mono bg-gray-100 px-2 py-1 rounded-md">
                        {item.quantity} Qty
                      </span>

                      <button
                        onClick={() => handleRemoveItem(item.product.id, item.size)}
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg p-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 pt-4 mt-6">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>POS Subtotal (Excl. Tax)</span>
              <span className="font-mono font-medium">₹{subtotal}</span>
            </div>
          </div>

        </div>

      </div>

      {/* Bill summary and POS config (4 columns) */}
      <div className="lg:col-span-5 flex flex-col space-y-6">
        
        {/* Cash out checkout settings card */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-md">
          <h3 className="font-extrabold text-gray-900 text-sm mb-4">🛒 Cash Out Billing Config</h3>
          
          <div className="space-y-4">
            
            {/* Flat Discount Input */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold pb-0.5 tracking-wider uppercase font-mono">Apply Flat Invoice Discount (₹)</label>
              <input
                type="number"
                min="0"
                max={subtotal}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value) || 0))}
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 rounded-xl focus:outline-none focus:border-black font-semibold font-mono"
                id="pos-discount-input"
              />
            </div>

            {/* Customer Phone */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-400 font-extrabold pb-0.5 tracking-wider uppercase font-mono">Customer Mobile Number</label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={10}
                  placeholder={`e.g. ${SS_CONFIG.phone}`}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-gray-50 border border-gray-200 text-xs text-gray-850 p-3 pl-10 rounded-xl focus:outline-none focus:border-black font-semibold"
                  id="pos-cust-phone"
                />
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

            {/* Payment options */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-400 font-extrabold pb-0.5 tracking-wider uppercase font-mono">Payment Channel</label>
              <div className="grid grid-cols-3 gap-2">
                
                <button
                  onClick={() => setPaymentMethod('Cash')}
                  className={`py-3.5 rounded-xl border font-bold text-[10px] flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                    paymentMethod === 'Cash' 
                      ? 'bg-orange-600 text-white border-orange-600 shadow-md' 
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                  <span>CASH</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('UPI')}
                  className={`py-3.5 rounded-xl border font-bold text-[10px] flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                    paymentMethod === 'UPI' 
                      ? 'bg-orange-600 text-white border-orange-600 shadow-md' 
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>UPI SCANNER</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('Card')}
                  className={`py-3.5 rounded-xl border font-bold text-[10px] flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                    paymentMethod === 'Card' 
                      ? 'bg-orange-600 text-white border-orange-600 shadow-md' 
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>SWIPE CARD</span>
                </button>

              </div>
            </div>

          </div>

          <div className="border-t border-gray-150 pt-5 mt-6 space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-[10px] text-gray-400 font-black tracking-widest block font-mono">GRAND TOTAL DUE</span>
                <span className="text-3xl font-black text-black font-mono">₹{total}</span>
              </div>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2.5 py-1 rounded-md mb-1 font-mono">
                Tax Inclusive
              </span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-45 text-white font-extrabold text-sm py-4 rounded-xl flex items-center justify-center space-x-2 transition-transform hover:scale-[1.02] shadow-lg cursor-pointer"
              id="pos-complete-billing-btn"
            >
              <CheckCircle className="w-5 h-5" />
              <span>Complete POS Checkout</span>
            </button>
          </div>

        </div>

        {/* Real-time sync guarantee card badge */}
        <div className="bg-amber-50/50 p-4.5 rounded-3xl border border-amber-200 flex items-start space-x-3.5 text-xs text-amber-900">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 animate-pulse" />
          <div className="space-y-1.5">
            <h4 className="font-bold">Seamless Multi-Channel Sync Active</h4>
            <p className="text-amber-850 leading-relaxed text-[11px]">
              Confirming a POS sale immediately decreases physical inventory quantities of that size from our central core. Digital customers shopping on the eCommerce site will see the updated counts instantly!
            </p>
          </div>
        </div>

      </div>

      {/* Printer Thermal Receipt Mockup Modal Drawer */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" id="pos-receipt-modal">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-gray-150 max-h-[90vh] flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-150 mb-3">
                <span className="text-xs font-extrabold text-orange-600 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  <span>Completed Sale Sync</span>
                </span>
                <button 
                  onClick={() => setActiveReceipt(null)}
                  className="bg-gray-100 text-gray-500 rounded-lg text-[10px] font-bold px-2.5 py-1.5 hover:bg-gray-200"
                >
                  Close Receipt
                </button>
              </div>

              {/* Thermal Invoice Paper mock container */}
              <div 
                className="bg-neutral-50 px-4 py-6 border border-gray-200 rounded-xl font-mono text-[11px] text-gray-800 space-y-4 max-h-[50vh] overflow-y-auto"
                id="thermal-invoice-layout"
              >
                <div className="text-center space-y-1 flex flex-col items-center">
                  <img 
                    src={ssLogo} 
                    alt={SS_CONFIG.storeName} 
                    className="w-12 h-12 object-contain mb-1" 
                    referrerPolicy="no-referrer"
                  />
                  <h4 className="font-black text-md text-black tracking-widest">{SS_CONFIG.storeName.toUpperCase()}</h4>
                  <p className="text-[9px] text-gray-400">Affordable | Trendy | High Quality精品</p>
                  <p className="text-[9px] text-gray-500">Koppal Main Road, Karnataka, India</p>
                  <p className="text-[9px] text-gray-400">Ph: {SS_CONFIG.phone}</p>
                </div>

                <div className="border-t border-dashed border-gray-300 pt-2 space-y-1">
                  <p className="flex justify-between"><span>TICKET NO:</span> <span className="font-bold text-black">{activeReceipt.id}</span></p>
                  <p className="flex justify-between"><span>DATE:</span> <span>{new Date(activeReceipt.date).toLocaleString()}</span></p>
                  <p className="flex justify-between"><span>OPERATOR:</span> <span>Owner POS (Abhi)</span></p>
                  {activeReceipt.customerPhone && (
                    <p className="flex justify-between"><span>CUST PHONE:</span> <span>+91 {activeReceipt.customerPhone}</span></p>
                  )}
                </div>

                <div className="border-t border-dashed border-gray-300 pt-2 pb-2">
                  <p className="font-bold pb-2 text-[9px] text-gray-500">ITEMS LIST</p>
                  <div className="space-y-1.5">
                    {activeReceipt.items.map((it) => (
                      <div key={`${it.productId}-${it.size}`} className="flex justify-between items-start">
                        <span className="truncate max-w-[140px] block">{it.productName} ({it.size})</span>
                        <span>{it.quantity}x ₹{it.price} = ₹{it.quantity * it.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-300 pt-2.5 space-y-1">
                  <p className="flex justify-between"><span>SUBTOTAL:</span> <span>₹{activeReceipt.items.reduce((s, x) => s + (x.price * x.quantity), 0)}</span></p>
                  {activeReceipt.discount > 0 && (
                    <p className="flex justify-between text-red-600"><span>DISCOUNT:</span> <span>-₹{activeReceipt.discount}</span></p>
                  )}
                  <p className="flex justify-between font-black text-black pt-1 border-t border-dashed border-gray-200">
                    <span>GRAND TOTAL:</span> <span>₹{activeReceipt.totalAmount}</span>
                  </p>
                  <p className="flex justify-between font-bold text-gray-900"><span>METHOD:</span> <span>{activeReceipt.paymentMethod}</span></p>
                </div>

                <div className="border-t border-dashed border-gray-300 pt-3 text-center space-y-1.5 text-[9px]">
                  <p className="font-bold text-black uppercase">*** Thank You! Visit {SS_CONFIG.storeName} Again ***</p>
                  <p className="text-gray-400">Inventory synchronized real-time & backup saved successfully.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 bg-orange-600 text-white hover:bg-orange-700 text-xs font-bold py-3 rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Physical Receipt</span>
              </button>
              <button
                onClick={() => setActiveReceipt(null)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-4 rounded-xl cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
