/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Phone, Instagram, Send, Sparkles, MessageSquare, Clock, ShieldCheck } from 'lucide-react';
import { SS_CONFIG } from '../config';

export const MapSection: React.FC = () => {
  return (
    <section className="bg-gray-50 py-16 px-4 sm:px-6 lg:px-8 border-t border-gray-100" id="store-map-contact-section">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
          
          {/* Detailed Contact Infocard */}
          <div className="flex flex-col justify-between space-y-8">
            <div>
              <div className="inline-flex items-center space-x-1.5 bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4 font-mono">
                <MapPin className="w-3 h-3" />
                <span>Visit Us Offline</span>
              </div>
              <h2 className="text-3xl font-black tracking-tight text-black sm:text-4xl">
                Boutique Showroom
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                Step into <strong className="text-black text-xs font-black">{SS_CONFIG.storeName.toUpperCase()}</strong> to experience affordable premium elegance. Feel the high-quality textures, try on stylish fits, and purchase directly at our store!
              </p>
            </div>

            {/* Address List Details */}
            <div className="space-y-4">
              <div className="flex items-start space-x-4 bg-white p-4.5 rounded-2xl border border-gray-100 shadow-xs">
                <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Store Address</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {SS_CONFIG.storeName}, Main Road Near Bus Stand,<br />
                    Koppal District, Karnataka - 583231, India
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 bg-white p-4.5 rounded-2xl border border-gray-100 shadow-xs">
                <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                  <Instagram className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Social Handles</h4>
                  <div className="flex flex-col gap-1.5 mt-1.5">
                    <a 
                      href={SS_CONFIG.instagramUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-xs font-medium text-pink-600 hover:underline flex items-center space-x-1"
                      id="instagram-link-footer"
                    >
                      <span>👉 Store Page: @{SS_CONFIG.instagramHandle}</span>
                    </a>
                    <span className="text-xs text-gray-400 font-mono">
                      Official Admin: @abhi_kannadiga06
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start space-x-4 bg-white p-4.5 rounded-2xl border border-gray-100 shadow-xs">
                <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Boutique Timings</h4>
                  <p className="text-xs text-gray-500 mt-1 text-xs">
                    Monday – Sunday: 10:00 AM – 9:30 PM (Open Holidays)
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Action Whatsapp Trigger Box */}
            <div className="bg-gradient-to-r from-emerald-600 to-green-500 text-white rounded-3xl p-6 shadow-lg flex flex-col space-y-4">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-6 h-6 animate-pulse" />
                <h3 className="font-black text-md">Direct WhatsApp Booking</h3>
              </div>
              <p className="text-xs text-green-50/90 leading-relaxed">
                Have specific stylish wear custom request or want to pre-book a dress before visiting? Send us a message instantly. We deliver straight of the shelf!
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href={`https://wa.me/${SS_CONFIG.whatsappNumber}?text=Hi%20${encodeURIComponent(SS_CONFIG.storeName)}%2C%20I%20am%20viewing%20your%20Online%20eCommerce%20collection%20and%20want%20to%20place%20a%20custom%20order!`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white hover:bg-neutral-100 hover:scale-103 text-emerald-850 font-extrabold text-xs text-center px-5 py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer shrink-0"
                  id="whatsapp-chat-button"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  <span className="text-green-800">Order/Enquire via WhatsApp</span>
                </a>
                <a 
                  href={`tel:${SS_CONFIG.phone}`}
                  className="bg-emerald-700/50 hover:bg-emerald-700 hover:scale-103 text-white font-extrabold text-xs text-center px-4 py-3 rounded-xl transition-all border border-emerald-400/30 flex items-center justify-center space-x-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call: {SS_CONFIG.phone}</span>
                </a>
              </div>
            </div>

          </div>

          {/* Interactive Visually-Beautiful schematic store locator Map card */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-md flex flex-col justify-between min-h-[450px]">
            <div>
              <h3 className="font-bold text-gray-900 text-md flex items-center gap-1.5">
                <MapPin className="text-orange-500 w-5 h-5" />
                <span>Physical Store Locator Map</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1 font-mono">
                {SS_CONFIG.storeName.toUpperCase()} BOUTIQUE • LAT/LNG: 15.3524° N, 76.1554° E
              </p>
            </div>

            {/* Custom Interactive map mockup rendering or simple embed */}
            <div className="relative bg-teal-50/20 border border-teal-100 rounded-2xl my-4 overflow-hidden flex-1 min-h-[250px] flex flex-col items-center justify-center p-4">
              {/* Custom SVG stylized map interface */}
              <svg className="absolute inset-0 w-full h-full opacity-65" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#e2f0ee" strokeWidth="0.8"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                {/* Roads */}
                <path d="M-20 180 L500 180" stroke="#cbdad6" strokeWidth="18" fill="none" />
                <path d="M220 -20 L220 400" stroke="#cbdad6" strokeWidth="16" fill="none" />
                <path d="M60 120 C180 120, 240 240, 420 240" stroke="#d5e4df" strokeWidth="10" fill="none" />
                {/* River/Gardens details */}
                <rect x="250" y="20" width="120" height="70" rx="10" fill="#f0fff4" stroke="#d4fce1" strokeWidth="1"/>
                <text x="310" y="55" fill="#48bb78" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="monospace">Boutique Garden</text>
              </svg>

              {/* Landmark Elements */}
              <div className="absolute top-[21%] left-[30%] bg-white/90 backdrop-blur-xs px-2.5 py-1.5 rounded-lg border border-gray-100 shadow-xs flex items-center space-x-1">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider font-mono">Main Bus Stand</span>
              </div>

              <div className="absolute bottom-[23%] right-[42%] bg-white/95 backdrop-blur-xs px-2.5 py-1.5 rounded-lg border border-gray-100 shadow-xs flex items-center space-x-1">
                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider font-mono">Police Chowk</span>
              </div>

              {/* Glowing Real SS CLOTHING Store Pointer */}
              <div className="z-10 bg-black text-white px-4 py-3 rounded-2xl shadow-xl border border-neutral-700 flex flex-col items-center space-y-1 transform hover:scale-110 transition-transform duration-300">
                <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center animate-bounce shadow-md">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <div className="text-center">
                  <span className="text-[10px] text-amber-300 font-extrabold tracking-widest font-mono">{SS_CONFIG.storeName.toUpperCase()}</span>
                  <span className="text-[8px] block text-gray-300 font-medium">✨ Look for our Gold Signboard</span>
                </div>
              </div>

              {/* Search Grounding / Map navigation helper block */}
              <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-gray-100 shadow-xs flex items-center justify-between">
                <div>
                  <h5 className="text-[10px] font-black text-gray-800 uppercase tracking-wider">Exact Location Coordinates</h5>
                  <p className="text-[9px] text-gray-400 mt-0.5">Koppal Main Road, directly opposite Central State Bank</p>
                </div>
                <button 
                  onClick={() => window.open(`https://maps.google.com/?q=Koppal+Karnataka+Clothing+Store`, '_blank')} 
                  className="bg-black text-[9px] font-bold text-white px-3 py-1.5 rounded-lg hover:bg-neutral-800 transition-colors"
                >
                  Open in Google Maps
                </button>
              </div>
            </div>

            {/* Quality Guarantee Banner */}
            <div className="border-t border-gray-100 pt-3 mt-1 flex items-center justify-between text-[11px] text-gray-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Authorized {SS_CONFIG.storeName} Outlet</span>
              </span>
              <span className="font-mono">Est. 2024</span>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
