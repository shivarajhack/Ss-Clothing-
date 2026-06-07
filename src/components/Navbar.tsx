/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingBag, ShieldCheck, Store, Instagram, Phone, MessageSquare } from 'lucide-react';
import ssLogo from '../assets/images/ss_logo_1780817132445.png';
import { SS_CONFIG } from '../config';

interface NavbarProps {
  cartCount: number;
  onCartToggle: () => void;
  isAdmin: boolean;
  onAdminToggle: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onCartToggle,
  isAdmin,
  onAdminToggle,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-xs" id="main-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo Brand Frame */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-xs border border-gray-100 overflow-hidden p-0.5 shrink-0">
              <img 
                src={ssLogo} 
                alt={`${SS_CONFIG.storeName} Logo`}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-widest text-black leading-none">{SS_CONFIG.storeName.toUpperCase()}</h1>
              <span className="text-[10px] tracking-wider text-gray-500 uppercase font-mono">Premium Fashion Store</span>
            </div>
          </div>

          {/* Social / Direct Quick Contacts (Top row) */}
          <div className="hidden md:flex space-x-6 text-xs text-gray-500 font-medium">
            <a 
              href={SS_CONFIG.instagramUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center space-x-1 hover:text-pink-600 transition-colors"
              id="instalink-top"
            >
              <Instagram className="w-3.5 h-3.5 text-pink-500" />
              <span>@{SS_CONFIG.instagramHandle}</span>
            </a>
            <a 
              href={`https://wa.me/${SS_CONFIG.whatsappNumber}?text=Hi%2520${encodeURIComponent(SS_CONFIG.storeName)}!%2520I'd%2520like%2520to%2520enquire%2520about%252520stylish%2520wear.`} 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center space-x-1 hover:text-green-600 transition-colors"
              id="waplink-top"
            >
              <MessageSquare className="w-3.5 h-3.5 text-green-500" />
              <span>WhatsApp Chat</span>
            </a>
            <a 
              href={`tel:${SS_CONFIG.phone}`} 
              className="flex items-center space-x-1 hover:text-blue-600 transition-colors"
              id="phonelink-top"
            >
              <Phone className="w-3.5 h-3.5 text-blue-500" />
              <span>{SS_CONFIG.phone}</span>
            </a>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-4">
            
            {/* Admin Console Switcher */}
            <button
              onClick={onAdminToggle}
              id="admin-panel-toggle"
              className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-bold transition-all shadow-xs shrink-0 ${
                isAdmin 
                  ? 'bg-orange-50 text-orange-600 border border-orange-200 hover:bg-orange-100' 
                  : 'bg-orange-600 text-white hover:bg-orange-700'
              }`}
            >
              {isAdmin ? (
                <>
                  <Store className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Go to Customer Site</span>
                  <span className="sm:hidden">Store</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Owner's Admin POS & Stock</span>
                  <span className="sm:hidden">Admin</span>
                </>
              )}
            </button>

            {/* Shopping Basket Button (Only shows for Customer mode) */}
            {!isAdmin && (
              <button
                onClick={onCartToggle}
                id="cart-trigger-btn"
                className="relative p-2.5 rounded-full bg-gray-100 hover:bg-gray-200 transition-all text-black hover:scale-105"
              >
                <ShoppingBag className="w-5.5 h-5.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white font-bold text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
};
