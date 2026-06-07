/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Trash2, X, Plus, Minus, ChevronRight, 
  MapPin, Phone, Instagram, Send, Star, AlertCircle, 
  Sparkles, SlidersHorizontal, BarChart3, ReceiptCent, Shirt,
  CheckCircle, MessageSquare, Lock, ShieldCheck, Loader2
} from 'lucide-react';

import { Product, CartItem, Transaction } from './types';
import { syncStorage } from './data';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { AiAdvisor } from './components/AiAdvisor';
import { MapSection } from './components/MapSection';
import { SS_CONFIG } from './config';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminPos } from './components/AdminPos';
import { AdminInventory } from './components/AdminInventory';

export default function App() {
  // Sync core database state with localStorage
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Application general UI views
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState<'dashboard' | 'pos' | 'inventory'>('dashboard');

  // Admin PIN Passcode Protection states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return sessionStorage.getItem('isAdminAuthenticated') === 'true';
  });
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const handleAdminToggleClick = () => {
    if (isAdmin) {
      // Toggle back to customer view
      setIsAdmin(false);
    } else {
      if (isAdminAuthenticated) {
        setIsAdmin(true);
      } else {
        setShowPinModal(true);
        setPinInput('');
        setPinError('');
      }
    }
  };

  const handleVerifyPin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const correctPin = import.meta.env.VITE_ADMIN_PIN || SS_CONFIG.adminPin;
    if (pinInput === correctPin) {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      setIsAdmin(true);
      setShowPinModal(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError("❌ Incorrect PIN. Access Denied.");
    }
  };

  const handleLogoutAdmin = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('isAdminAuthenticated');
    setIsAdmin(false);
  };

  // Customer facing shopping states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailSize, setDetailSize] = useState<'S' | 'M' | 'L' | 'XL' | 'XXL'>('M');
  const [detailQty, setDetailQty] = useState(1);

  // Filter controllers
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Men' | 'Women' | 'Unisex'>('All');

  // Cart & checkout controllers
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [orderCompleteTxn, setOrderCompleteTxn] = useState<Transaction | null>(null);

  // Initialize stock datasets
  useEffect(() => {
    setProducts(syncStorage.getProducts());
    setTransactions(syncStorage.getTransactions());
  }, []);

  // Update Products Helper
  const handleUpdateProducts = (updatedProds: Product[]) => {
    setProducts(updatedProds);
    syncStorage.saveProducts(updatedProds);
  };

  // Add Transaction Helper
  const handleAddTransaction = (newTxn: Transaction) => {
    const updatedTxns = [newTxn, ...transactions];
    setTransactions(updatedTxns);
    syncStorage.saveTransactions(updatedTxns);
  };

  // Reset Storage back to stock presets
  const handleResetStorage = () => {
    if (confirm(`Reset ${SS_CONFIG.storeName} datasets back to factory defaults? All sales and custom apparel will be updated.`)) {
      syncStorage.resetData();
    }
  };

  // Filtered Products List
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Calculate cart subtotal
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Add to eCommerce Cart
  const handleAddToCart = (product: Product, size: 'S' | 'M' | 'L' | 'XL' | 'XXL', quantity: number) => {
    // Validate live stock limit or sold-outs
    const liveAvailable = product.sizes[size];
    if (liveAvailable <= 0) {
      alert(`⚠️ Sold Out: Size ${size} is currently out of stock. Visit our shop or chat on WhatsApp!`);
      return;
    }

    const existingIndex = cart.findIndex(item => item.product.id === product.id && item.selectedSize === size);
    let updatedCart = [...cart];

    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty + quantity > liveAvailable) {
        alert(`⚠️ Only ${liveAvailable} units of Size ${size} are in stock. You already have ${currentQty} in your basket!`);
        return;
      }
      updatedCart[existingIndex].quantity += quantity;
    } else {
      updatedCart.push({ product, selectedSize: size, quantity });
    }

    setCart(updatedCart);
    setSelectedProduct(null); // close details modal
    setDetailQty(1);
    setIsCartOpen(true); // open side drawer
  };

  const handleUpdateCartQty = (prodId: string, size: string, delta: number) => {
    const matchedIdx = cart.findIndex(item => item.product.id === prodId && item.selectedSize === size);
    if (matchedIdx === -1) return;

    const item = cart[matchedIdx];
    // locate current inventory limit
    const p = products.find(x => x.id === prodId);
    const maxLimit = p ? p.sizes[item.selectedSize] : 99;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      setCart(prev => prev.filter(x => !(x.product.id === prodId && x.selectedSize === size)));
    } else if (newQty > maxLimit) {
      alert(`⚠️ Only ${maxLimit} units of Size ${item.selectedSize} are in stock.`);
    } else {
      const updated = [...cart];
      updated[matchedIdx].quantity = newQty;
      setCart(updated);
    }
  };

  const handleRemoveCartItem = (prodId: string, size: string) => {
    setCart(prev => prev.filter(x => !(x.product.id === prodId && x.selectedSize === size)));
  };

  // Formulate text template to prefill direct orders on WhatsApp
  const generateWhatsAppOrderText = () => {
    let text = `🛒 *NEW ORDER - ${SS_CONFIG.storeName.toUpperCase()}*\n\n`;
    text += `👤 *Client Name:* ${custName || 'Guest'}\n`;
    text += `📞 *Mobile:* ${custPhone || 'N/A'}\n`;
    if (custAddress) text += `📍 *Delivery Address:* ${custAddress}\n`;
    text += `\n*📦 DRESS BILLING SUMMARY:*\n`;
    
    cart.forEach((item, i) => {
      text += `${i + 1}. ${item.product.name} (Size: ${item.selectedSize}) - ${item.quantity} Qty @ ₹${item.product.price}\n`;
    });

    text += `\n*💰 GRAND TOTAL:* ₹${cartSubtotal}\n\n`;
    text += `🚀 Please confirm this order & share UPI details for payment! Thank you.`;
    return encodeURIComponent(text);
  };

  // Confirm Online Checkouts
  const handleOnlineCheckoutConfirm = () => {
    if (!custName.trim() || !custPhone.trim() || !custAddress.trim()) {
      alert('⚠️ Please fill out all required shipping details!');
      return;
    }

    setIsSubmitting(true);
    try {
      // Process stock deduction in-app
      const updatedProducts = products.map(p => {
        const copyProduct = { ...p, sizes: { ...p.sizes } };
        const cartMatches = cart.filter(item => item.product.id === p.id);
        
        cartMatches.forEach(item => {
          const sizeKey = item.selectedSize;
          copyProduct.sizes[sizeKey] = Math.max(0, copyProduct.sizes[sizeKey] - item.quantity);
        });
        return copyProduct;
      });

      const newTxn: Transaction = {
        id: `SS-ONL-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString(),
        type: 'online',
        items: cart.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          size: item.selectedSize,
          quantity: item.quantity,
          price: item.product.price
        })),
        totalAmount: cartSubtotal,
        discount: 0,
        paymentMethod: 'WhatsApp Direct',
        customerPhone: custPhone
      };

      // Commit changes
      handleUpdateProducts(updatedProducts);
      handleAddTransaction(newTxn);

      // Save success checkout state
      setOrderCompleteTxn(newTxn);

      // Deep link redirect to checkout WhatsApp!
      const waUrl = `https://wa.me/${SS_CONFIG.whatsappNumber}?text=${generateWhatsAppOrderText()}`;
      window.open(waUrl, '_blank');

      // reset states
      setCart([]);
      setCustName('');
      setCustPhone('');
      setCustAddress('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col font-sans" id="ss-clothing-shop-wrap">
      
      {/* Top Brand Navbar Header */}
      <Navbar 
        cartCount={cartCount} 
        onCartToggle={() => setIsCartOpen(!isCartOpen)} 
        isAdmin={isAdmin}
        onAdminToggle={handleAdminToggleClick}
      />

      {/* Main Container Core */}
      <main className="flex-1 pb-16">
        <AnimatePresence mode="wait">
          {!isAdmin ? (
            
            // ------------------- CUSTOMER FRONTEND SITE VIEW -------------------
            <motion.div
              key="customer-site"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-12"
            >
              
              {/* Animated Carousel Banner Frame */}
              <div className="relative bg-teal-950/20 border border-slate-200 text-slate-800 overflow-hidden py-16 sm:py-20 px-4 sm:px-6 lg:px-8 rounded-3xl" id="hero-carousel">
                {/* Background decorative visual glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-orange-50 to-slate-50 opacity-100"></div>
                
                <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <span className="inline-flex items-center space-x-1.5 bg-orange-600 text-white font-black text-[10px] uppercase tracking-widest px-3.5 py-1.5 rounded-full shadow-md font-mono animate-pulse">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AFFORDABLE • TRENDY • HIGH QUALITY</span>
                    </span>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-slate-900 font-sans">
                      Unveiling Elegant <br />
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600">
                        Stylish Wear
                      </span>
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
                      {SS_CONFIG.storeName} brings you the absolute best collections of Men’s & Women’s wear crafted from high-grade cotton and linen weaves. Beautiful and affordable.
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button 
                        onClick={() => {
                          const target = document.getElementById('garments-grid-section');
                          target?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="bg-slate-900 hover:bg-slate-800 hover:scale-103 text-white font-black text-xs px-6 py-3.5 rounded-xl transition-all shadow-lg flex items-center space-x-1.5 cursor-pointer"
                      >
                        <span>Explore Premium Catalog</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <a 
                        href={`https://wa.me/${SS_CONFIG.whatsappNumber}`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="bg-orange-600 hover:bg-orange-700 hover:scale-103 text-white font-bold text-xs px-5 py-3.5 rounded-xl transition-all flex items-center space-x-1.5"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Direct Booking Chat</span>
                      </a>
                    </div>
                  </div>

                  {/* Aesthetic multi-collage visual banner panel */}
                  <div className="hidden md:grid grid-cols-2 gap-4 relative">
                    <div className="space-y-4">
                      <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl relative group">
                        <img 
                          src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80" 
                          alt="Men's wear banner" 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                          <span className="text-xs font-bold text-amber-200 tracking-wider">MEN'S DROPSHOULDER</span>
                        </div>
                      </div>
                      <div className="aspect-square rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl relative group">
                        <img 
                          src="https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80" 
                          alt="Men's accessory" 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                          <span className="text-xs font-bold text-amber-200 tracking-wider">UTILITY CARGOS</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4 pt-8">
                      <div className="aspect-square rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl relative group">
                        <img 
                          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=80" 
                          alt="Palazzo coordinate set banner" 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                          <span className="text-xs font-bold text-rose-200 tracking-wider">WOMEN'S MOD STYLE</span>
                        </div>
                      </div>
                      <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-neutral-800 shadow-2xl relative group">
                        <img 
                          src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=400&q=80" 
                          alt="Floral dress banner" 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                          <span className="text-xs font-bold text-rose-200 tracking-wider">MEADOW FLORAL DRESS</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Browse Catalog Filter section */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" id="garments-grid-section">
                
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-100 pb-5">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Active Outfit Stock</h2>
                    <p className="text-xs text-gray-500">Live quantities synced automatically with physical storefront sales.</p>
                  </div>

                  {/* Filter elements controller */}
                  <div className="flex flex-wrap items-center gap-3">
                    
                    {/* Category selectors */}
                    <div className="flex items-center bg-gray-100 p-1 rounded-xl">
                      {(['All', 'Men', 'Women', 'Unisex'] as const).map(cat => (
                        <button
                          key={cat}
                          onClick={() => setCategoryFilter(cat)}
                          className={`px-4 py-2 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                            categoryFilter === cat 
                              ? 'bg-orange-600 text-white shadow-xs' 
                              : 'text-gray-500 hover:text-black'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    {/* Desktop search bar */}
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search garments..."
                        className="bg-gray-100 border border-gray-100 rounded-xl px-4 py-2.5 pl-9 text-xs focus:outline-none focus:ring-1 focus:ring-black placeholder:text-gray-400 w-48 sm:w-64"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3.5" />
                    </div>

                  </div>
                </div>

                {/* Grid listing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {filteredProducts.map(p => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onSelect={(prod) => {
                        setSelectedProduct(prod);
                        // pre-select first sizing structure that has positive stock count
                        const positiveSize = Object.keys(prod.sizes).find(s => prod.sizes[s as any] > 0);
                        setDetailSize((positiveSize as any) || 'M');
                        setDetailQty(1);
                      }}
                    />
                  ))}
                </div>

              </div>

              {/* Floating AI chat assistant box */}
              <AiAdvisor catalog={products} />

              {/* Directions Map details section */}
              <MapSection />

            </motion.div>
          ) : (
            
            // ------------------- OWNER'S ADMIN PORTAL & POS BILLING VIEW -------------------
            <motion.div
              key="admin-portal"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10"
            >
              
              {/* Core admin header info bar */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-gray-100 pb-6">
                <div>
                  <div className="inline-flex items-center space-x-1.5 bg-gray-150 text-gray-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 font-mono">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    <span>Owner POS Console Connected</span>
                  </div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight leading-none flex items-center gap-1.5">
                    <span>{SS_CONFIG.storeName} Boutique Portal</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-1 leading-none font-mono">
                    ONLINE DISPATCH & PHYSICAL CASH COUNTER HARMONIZED CORE
                  </p>
                </div>

                {/* Sub Tab selection & Logout controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center bg-gray-100 p-1.5 rounded-2xl shadow-xs">
                    
                    <button
                      onClick={() => setAdminTab('dashboard')}
                      className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
                        adminTab === 'dashboard'
                          ? 'bg-black text-white shadow-md'
                          : 'text-gray-600 hover:text-black'
                      }`}
                    >
                      <BarChart3 className="w-4 h-4" />
                      <span>Business Stats</span>
                    </button>

                    <button
                      onClick={() => setAdminTab('pos')}
                      className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
                        adminTab === 'pos'
                          ? 'bg-black text-white shadow-md'
                          : 'text-gray-600 hover:text-black'
                      }`}
                    >
                      <ReceiptCent className="w-4 h-4" />
                      <span>Billing POS</span>
                    </button>

                    <button
                      onClick={() => setAdminTab('inventory')}
                      className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
                        adminTab === 'inventory'
                          ? 'bg-black text-white shadow-md'
                          : 'text-gray-600 hover:text-black'
                      }`}
                    >
                      <Shirt className="w-4 h-4" />
                      <span>Spreads Inventory</span>
                    </button>

                  </div>

                  <button
                    onClick={handleLogoutAdmin}
                    className="bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 border border-red-100 font-extrabold text-xs px-4.5 py-3 rounded-2xl transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer shrink-0"
                    id="admin-logout-btn"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Logout Admin</span>
                  </button>
                </div>
              </div>

              {/* Render Selected View Tab */}
              <div>
                {adminTab === 'dashboard' && (
                  <AdminDashboard 
                    products={products} 
                    transactions={transactions} 
                    onReset={handleResetStorage} 
                  />
                )}
                
                {adminTab === 'pos' && (
                  <AdminPos 
                    products={products} 
                    onUpdateProducts={handleUpdateProducts}
                    onAddTransaction={handleAddTransaction}
                  />
                )}

                {adminTab === 'inventory' && (
                  <AdminInventory 
                    products={products}
                    onUpdateProducts={handleUpdateProducts}
                  />
                )}
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ------------------- CORE SIDEBAR SHOPPING BASKET DRAWER ------------------- */}
      <AnimatePresence>
        {isCartOpen && (
          <div 
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
            id="shopping-basket-drawer"
            onClick={() => setIsCartOpen(false)}
          >
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="bg-white w-full max-w-md h-full relative p-6 flex flex-col justify-between shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              
              <div>
                {/* Drawer header */}
                <div className="flex items-center justify-between border-b border-gray-100 pb-5">
                  <div className="flex items-center space-x-2">
                    <ShoppingBag className="w-5.5 h-5.5 text-black" />
                    <h3 className="font-extrabold text-sm text-gray-900 uppercase tracking-widest leading-none">Your Basket</h3>
                    <span className="bg-black text-[10px] text-white px-2 py-0.5 rounded-md font-mono">{cartCount} Items</span>
                  </div>
                  <button 
                    onClick={() => setIsCartOpen(false)} 
                    className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-black transition-colors"
                  >
                    <X className="w-5.5 h-5.5" />
                  </button>
                </div>

                {/* Items listing */}
                <div className="mt-6 divide-y divide-gray-100 max-h-[60vh] overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <div className="text-center py-16 text-gray-400 space-y-4">
                      <ShoppingBag className="w-10 h-10 mx-auto opacity-30 animate-pulse" />
                      <p className="text-xs font-medium">Your basket is resting empty. Explore stylish items!</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={`${item.product.id}-${item.selectedSize}`} className="py-4 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-3.5 pr-2 truncate">
                          <img 
                            src={item.product.image} 
                            alt={item.product.name} 
                            className="w-11 h-14 object-cover rounded-lg border border-gray-100 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="truncate">
                            <span className="font-extrabold text-gray-950 block truncate leading-tight">{item.product.name}</span>
                            <span className="text-[10px] text-gray-400 font-mono block mt-0.5">Size Option: <strong className="text-black font-extrabold">{item.selectedSize}</strong></span>
                            <span className="text-xs font-extrabold text-gray-900 block mt-1 font-mono">₹{item.product.price}</span>
                          </div>
                        </div>

                        {/* Adjust details */}
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1.5 bg-gray-100 rounded-lg p-0.5 font-mono">
                            <button 
                              onClick={() => handleUpdateCartQty(item.product.id, item.selectedSize, -1)}
                              className="w-5 h-5 rounded-md bg-white hover:bg-neutral-800 hover:text-white flex items-center justify-center font-bold"
                            >
                              <Minus className="w-2.5 h-2.5" />
                            </button>
                            <span className="text-xs font-bold text-gray-800 w-5 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => handleUpdateCartQty(item.product.id, item.selectedSize, 1)}
                              className="w-5 h-5 rounded-md bg-white hover:bg-neutral-800 hover:text-white flex items-center justify-center font-bold"
                            >
                              <Plus className="w-2.5 h-2.5" />
                            </button>
                          </div>

                          <button 
                            onClick={() => handleRemoveCartItem(item.product.id, item.selectedSize)}
                            className="text-gray-400 hover:text-red-500 rounded-lg p-1.5 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Drawer checkout summary */}
              {cart.length > 0 && (
                <div className="border-t border-gray-150 pt-5 mt-4 space-y-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Subtotal Due</span>
                    <span className="text-2xl font-black text-black font-mono">₹{cartSubtotal}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-mono leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                    📋 Sizing stocks reserved dynamically. Secure direct ordering via WhatsApp chat. Free delivery eligible!
                  </p>
                  
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setShowCheckoutModal(true);
                    }}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs py-4 rounded-xl shadow-lg transition-transform hover:scale-103 cursor-pointer"
                  >
                    Proceed To WhatsApp Checkout
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ------------------- DETAILS INSPECTION VIEW POPUP ------------------- */}
      <AnimatePresence>
        {selectedProduct && (
          <div 
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
            id="details-modal-wrapper"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col md:flex-row relative max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button badge */}
              <button 
                onClick={() => setSelectedProduct(null)} 
                className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-xs p-2 rounded-full border border-gray-100 text-gray-400 hover:text-black hover:scale-105 close-details-modal-btn"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Product Poster banner */}
              <div className="w-full md:w-1/2 bg-gray-50 relative h-64 md:h-auto shrink-0">
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-4 left-4 bg-black text-amber-200 px-3 py-1 rounded-md text-[9px] font-bold tracking-widest uppercase font-mono">
                  {selectedProduct.sku}
                </span>
              </div>

              {/* Specifications picker details */}
              <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto flex-1 min-h-0">
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold tracking-widest uppercase font-mono block mb-1">
                      {selectedProduct.category} Department • {selectedProduct.subcategory}
                    </span>
                    <h3 className="text-xl font-black text-gray-900 leading-snug">
                      {selectedProduct.name}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-1.5 text-amber-500 text-xs">
                    <Star className="w-4 h-4 fill-amber-500" />
                    <span className="font-bold text-gray-800">{selectedProduct.rating} / 5.0 Rating</span>
                  </div>

                  <div className="flex items-baseline space-x-2 border-y border-gray-50 py-3">
                    <span className="text-2xl font-black text-orange-600 font-mono">₹{selectedProduct.price}</span>
                    {selectedProduct.mrp && selectedProduct.mrp > selectedProduct.price && (
                      <>
                        <span className="text-xs text-gray-400 line-through font-mono">₹{selectedProduct.mrp}</span>
                        <span className="text-[10px] bg-orange-50 text-orange-600 font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                          {Math.round((1 - selectedProduct.price / selectedProduct.mrp) * 100)}% OFF
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed font-sans mt-2">
                    {selectedProduct.description}
                  </p>

                  {/* Sizes chooser section */}
                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 font-mono">
                      <span>CHOOSE SIZE</span>
                      <span className="text-slate-400 font-normal">Select variant</span>
                    </div>
                    <div className="flex gap-2">
                      {(Object.entries(selectedProduct.sizes) as [string, number][]).map(([sz, stockCount]) => {
                        const hasStock = stockCount > 0;
                        const isSelected = detailSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            disabled={!hasStock}
                            onClick={() => {
                              setDetailSize(sz as any);
                              setDetailQty(1);
                            }}
                            className={`flex-1 py-3 border font-mono text-center text-xs font-extrabold rounded-xl transition-all relative cursor-pointer ${
                              isSelected 
                                ? 'bg-orange-600 text-white border-orange-600' 
                                : hasStock 
                                  ? 'bg-white text-gray-800 border-gray-200 hover:border-orange-600' 
                                  : 'bg-gray-50 text-gray-300 border-gray-150 line-through cursor-not-allowed'
                            }`}
                          >
                            <span>{sz}</span>
                            {/* Stock Indicator dot overlay */}
                            {hasStock && stockCount <= 5 && (
                              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {/* Selected size quantity left readout */}
                    <div className="text-[10px] text-slate-500 font-mono text-right font-medium">
                      Live sizes stock remaining: <strong className="text-black font-bold">{selectedProduct.sizes[detailSize]} Pcs</strong>
                    </div>
                  </div>

                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-4">
                  <div className="flex items-center bg-gray-100 rounded-xl p-1 font-mono shrink-0">
                    <button 
                      onClick={() => setDetailQty(Math.max(1, detailQty - 1))}
                      className="w-7 h-7 rounded-lg bg-white text-black hover:bg-neutral-800 hover:text-white flex items-center justify-center font-bold"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold text-gray-800 w-8 text-center">{detailQty}</span>
                    <button 
                      onClick={() => {
                        const stockMax = selectedProduct.sizes[detailSize];
                        if (detailQty >= stockMax) {
                          alert(`⚠️ Limited Stock: Cannot add more than ${stockMax} units of Size ${detailSize}.`);
                          return;
                        }
                        setDetailQty(detailQty + 1);
                      }}
                      className="w-7 h-7 rounded-lg bg-white text-black hover:bg-neutral-800 hover:text-white flex items-center justify-center font-bold"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <button 
                    onClick={() => handleAddToCart(selectedProduct, detailSize, detailQty)}
                    className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs py-4.5 rounded-xl transition-all shadow-lg flex items-center justify-center space-x-1.5 cursor-pointer hover:scale-[1.01]"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Confirm Add To Basket</span>
                  </button>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ------------------- SECURE CHECKOUT SHIELD MODAL ------------------- */}
      <AnimatePresence>
        {showCheckoutModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4" id="checkout-modal">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-50 flex flex-col justify-between max-h-[92vh]">
              <div>
                
                <div className="flex justify-between items-center pb-3 border-b border-gray-150 mb-4">
                  <h3 className="font-extrabold text-sm text-gray-900 uppercase tracking-widest flex items-center gap-1.5">
                    <MessageSquare className="w-5 h-5 text-emerald-500 animate-pulse" />
                    <span>WhatsApp Order Checkout</span>
                  </h3>
                  <button 
                    onClick={() => {
                      setShowCheckoutModal(false);
                      setOrderCompleteTxn(null);
                    }} 
                    className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-black"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {!orderCompleteTxn ? (
                  <div className="space-y-4">
                    <p className="text-xs text-gray-500">
                      Submit your shipping details to reserve sizing shares of stocks. We pre-fill a checkout template and redirect you directly to {SS_CONFIG.storeName}'s customer booking agent on WhatsApp!
                    </p>

                    <div className="space-y-3.5">
                      
                      {/* Name input */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[10px] text-gray-400 font-extrabold font-mono uppercase tracking-wider">Your Full Name *</label>
                        <input
                          type="text"
                          required
                          value={custName}
                          onChange={(e) => setCustName(e.target.value)}
                          placeholder="e.g. Ramesh Kumar"
                          className="bg-gray-50 border border-gray-200 text-xs p-3 rounded-xl focus:outline-none focus:border-black font-semibold text-gray-800"
                        />
                      </div>

                      {/* Phone input */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[10px] text-gray-400 font-extrabold font-mono uppercase tracking-wider">Active Phone Number *</label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          value={custPhone}
                          onChange={(e) => setCustPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder={`e.g. ${SS_CONFIG.phone}`}
                          className="bg-gray-50 border border-gray-200 text-xs p-3 rounded-xl focus:outline-none focus:border-black font-semibold text-gray-800 font-mono"
                        />
                      </div>

                      {/* Address input */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-[10px] text-gray-400 font-extrabold font-mono uppercase tracking-wider">Shipping/Delivery Address *</label>
                        <textarea
                          required
                          value={custAddress}
                          onChange={(e) => setCustAddress(e.target.value)}
                          placeholder="Type complete street, landmark & pincode details for reliable delivery."
                          className="bg-gray-50 border border-gray-200 text-xs p-3 rounded-xl focus:outline-none focus:border-black font-medium text-gray-800 min-h-[60px]"
                        />
                      </div>

                    </div>

                    <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-150 flex justify-between items-baseline text-xs mt-4">
                      <span className="text-gray-400 font-bold block">Grand total incl. shipping</span>
                      <span className="text-xl font-black text-black font-mono">₹{cartSubtotal}</span>
                    </div>

                  </div>
                ) : (
                  // Success dialog readout
                  <div className="py-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-green-50 text-green-500 flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="font-extrabold text-gray-900 text-sm">Order Logged Successfully!</h4>
                      <p className="text-xs text-gray-400 leading-normal">
                        WhatsApp Link created for ticket <strong className="text-black font-bold font-mono">{orderCompleteTxn.id}</strong>. {SS_CONFIG.storeName} has synchronized stocks: live inventory counts subtracted online instantly.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              <div className="pt-5 border-t border-gray-100 flex gap-2">
                {!orderCompleteTxn ? (
                  <>
                    <button
                      onClick={() => setShowCheckoutModal(false)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-750 text-xs font-bold px-4 py-3.5 rounded-xl cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleOnlineCheckoutConfirm}
                      disabled={isSubmitting}
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-green-500 disabled:opacity-50 text-white font-extrabold text-xs py-3.5 rounded-xl flex items-center justify-center space-x-2 shadow-md cursor-pointer hover:scale-[1.01]"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <MessageSquare className="w-4 h-4" />
                      )}
                      <span>{isSubmitting ? 'Processing...' : 'Confirm & Open WhatsApp'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setShowCheckoutModal(false);
                      setOrderCompleteTxn(null);
                    }}
                    className="w-full bg-black hover:bg-neutral-800 text-white text-xs font-bold py-3.5 rounded-xl cursor-pointer"
                  >
                    Return to Catalog
                  </button>
                )}
              </div>

            </div>
          </div>
        )}

        {showPinModal && (
          <div 
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 shadow-2xl"
            id="admin-pin-modal-overlay"
            onClick={() => setShowPinModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl max-w-sm w-full p-6 border border-gray-150 flex flex-col space-y-5"
              onClick={(e) => e.stopPropagation()}
              id="admin-pin-modal-card"
            >
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-md text-gray-900 uppercase tracking-widest font-sans">Owner Entrance</h3>
                <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                  Enter the secure admin PIN code to log in to billing reports & inventory tools.
                </p>
              </div>

              <form onSubmit={handleVerifyPin} className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-bold text-gray-400 uppercase font-mono tracking-wider block">
                    {SS_CONFIG.storeName.toUpperCase()} PIN CODE *
                  </label>
                  <input 
                    type="password"
                    placeholder="••••••••••••"
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value);
                      if (pinError) setPinError('');
                    }}
                    className="w-full bg-gray-50 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500 text-center text-sm font-bold tracking-widest h-12 rounded-xl transition-all font-mono"
                    autoFocus
                    id="admin-pin-input-field"
                  />
                </div>

                {pinError && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 py-2 px-3 rounded-xl border border-red-100 text-center" id="pin-error-alert">
                    {pinError}
                  </p>
                )}

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPinModal(false)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs h-11.5 rounded-xl transition-all cursor-pointer"
                    id="admin-pin-cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs h-11.5 rounded-xl transition-all shadow-md cursor-pointer"
                    id="admin-pin-confirm-btn"
                  >
                    Confirm Access
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
