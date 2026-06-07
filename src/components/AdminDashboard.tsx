/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, ShoppingCart, IndianRupee, Activity, 
  Sparkles, RotateCcw, AlertTriangle, Send, RefreshCw, Layers 
} from 'lucide-react';
import { Product, Transaction } from '../types';

interface AdminDashboardProps {
  products: Product[];
  transactions: Transaction[];
  onReset: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  transactions,
  onReset,
}) => {
  const [aiPrompt, setAiPrompt] = useState('Write a high-converting trendy Instagram caption for our oversized dropshoulder t-shirt.');
  const [aiResponse, setAiResponse] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  // 1. Calculate general financial details
  const totalRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
  
  // Calculate Cost Goods Sold (COGS) to show real retail profit metrics
  const totalCostOfGoods = transactions.reduce((sum, t) => {
    return sum + t.items.reduce((itemSum, item) => {
      const prod = products.find(p => p.id === item.productId);
      const costPrice = prod ? prod.costPrice : Math.round(item.price * 0.4); // fallback 40%
      return itemSum + (costPrice * item.quantity);
    }, 0);
  }, 0);

  const netProfit = totalRevenue - totalCostOfGoods;

  // 2. Count online vs offline operations
  const offlineSalesCount = transactions.filter(t => t.type === 'offline_pos').length;
  const onlineSalesCount = transactions.filter(t => t.type === 'online').length;

  const offlineRevenue = transactions.filter(t => t.type === 'offline_pos').reduce((sum, t) => sum + t.totalAmount, 0);
  const onlineRevenue = transactions.filter(t => t.type === 'online').reduce((sum, t) => sum + t.totalAmount, 0);

  // 3. Flag low stocks items
  const lowStockItems = products.filter(p => {
    const totalQty = (Object.values(p.sizes) as number[]).reduce((sum, q) => sum + q, 0);
    return totalQty <= 15;
  });

  // 4. Generate dynamic chart data for the last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const label = d.toLocaleDateString('en-US', { weekday: 'short' }); // "Mon", "Tue" etc.
    const fullDateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const isToday = d.toDateString() === new Date().toDateString();

    const dayTransactions = transactions.filter(t => {
      try {
        const tDate = new Date(t.date);
        const tY = tDate.getFullYear();
        const tM = String(tDate.getMonth() + 1).padStart(2, '0');
        const tD = String(tDate.getDate()).padStart(2, '0');
        return `${tY}-${tM}-${tD}` === dateStr;
      } catch {
        return false;
      }
    });

    const offline = dayTransactions
      .filter(t => t.type === 'offline_pos')
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const online = dayTransactions
      .filter(t => t.type === 'online')
      .reduce((sum, t) => sum + t.totalAmount, 0);

    return {
      dateStr,
      label: isToday ? 'Today' : label,
      fullDateLabel,
      offline,
      online,
      isToday,
    };
  });

  const maxVal = Math.max(...chartData.map(d => Math.max(d.offline, d.online)), 100);

  const handleAiAnalyze = async () => {
    setLoadingAi(true);
    setAiResponse('');
    try {
      const response = await fetch('/api/gemini/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          context: {
            totalRevenue,
            netProfit,
            offlineRevenue,
            onlineRevenue,
            lowStockItemsCount: lowStockItems.length,
            topLowStocks: lowStockItems.map(p => ({ name: p.name, sizes: p.sizes }))
          }
        })
      });
      const data = await response.json();
      setAiResponse(data.text || 'Analysis model responded successfully.');
    } catch (e: any) {
      setAiResponse(`Failed to contact Gemini Analyst: ${e.message || 'connection test resting'}`);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-8" id="admin-dashboard-root">
      
      {/* Analytics widgets grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Revenue */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Gross Sales Revenue</span>
            <div className="flex items-center space-x-1.5 pt-1">
              <IndianRupee className="w-5 h-5 text-gray-800" />
              <span className="text-2xl font-black text-gray-900">₹{totalRevenue.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Net Profit */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Net Retail Profit Margin</span>
            <div className="flex items-center space-x-1.5 pt-1">
              <IndianRupee className="w-5 h-5 text-gray-800" />
              <span className="text-2xl font-black text-gray-950">₹{netProfit.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="bg-indigo-50 text-indigo-600 p-3 rounded-2xl">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Total orders */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Total Transactions</span>
            <h3 className="text-2xl font-black text-gray-900 pt-1">
              {transactions.length} Purchases
            </h3>
          </div>
          <div className="bg-amber-50 text-amber-600 p-3 rounded-2xl">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Channel Split */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">POS / Online Split</span>
            <h4 className="text-xs font-bold text-gray-800 pt-1 flex flex-col gap-1">
              <span>🏪 POS Billing: {offlineSalesCount} (₹{offlineRevenue})</span>
              <span>🌐 Online Cart: {onlineSalesCount} (₹{onlineRevenue})</span>
            </h4>
          </div>
          <div className="bg-teal-50 text-teal-600 p-3 rounded-2xl">
            <Activity className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Visual Charts & Low Stock Warn Panel Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sales Multi-Channel graphics widget (8 columns) */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm">Synchronized Sales Channel Velocity</h3>
                <p className="text-xs text-gray-400 mt-0.5">Dual Platform inventory & invoice synchronization analyzer</p>
              </div>
              <div className="flex items-center space-x-4 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-emerald-600">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Physical Store POS</span>
                </span>
                <span className="flex items-center gap-1 text-indigo-500">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span>Online Catalog</span>
                </span>
              </div>
            </div>
            
            {/* Visual HTML/SVG graph representing historical sales nicely */}
            <div className="relative w-full h-[180px] bg-gray-50 rounded-2xl border border-gray-100/50 p-4 flex flex-col justify-between">
              <div className="relative flex-1 flex items-end justify-around gap-2 px-1 sm:px-4 pb-2 pt-6">
                
                {chartData.map((day) => {
                  const offlineHeight = maxVal > 0 ? (day.offline / maxVal) * 100 : 0;
                  const onlineHeight = maxVal > 0 ? (day.online / maxVal) * 100 : 0;
                  
                  return (
                    <div key={day.dateStr} className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                      <div className="flex gap-1.5 items-end h-[100px] w-full justify-center relative group">
                        
                        {/* Elegant Tooltip on group hover */}
                        <div className="absolute bottom-full mb-2 bg-neutral-900 text-white rounded-xl px-3 py-2 text-[10px] opacity-0 group-hover:opacity-100 transition-all duration-150 pointer-events-none shadow-xl z-20 flex flex-col gap-0.5 whitespace-nowrap scale-95 group-hover:scale-100">
                          <span className="font-extrabold text-gray-400 font-mono text-[9px] mb-0.5 block">{day.fullDateLabel} {day.isToday && "(Today)"}</span>
                          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            🏪 POS Store: ₹{day.offline.toLocaleString('en-IN')}
                          </span>
                          <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                            🌐 Online Web: ₹{day.online.toLocaleString('en-IN')}
                          </span>
                          <div className="border-t border-neutral-800 mt-1 pt-1 font-black text-white flex justify-between gap-4">
                            <span>Total Revenue:</span>
                            <span>₹{(day.offline + day.online).toLocaleString('en-IN')}</span>
                          </div>
                        </div>

                        {/* Physical Store POS bar */}
                        <div 
                          className="w-3.5 sm:w-5 bg-emerald-500 rounded-t-sm transition-all duration-300 hover:brightness-105" 
                          style={{ height: `${offlineHeight}%` }}
                        ></div>

                        {/* Online Catalog bar */}
                        <div 
                          className="w-3.5 sm:w-5 bg-indigo-500 rounded-t-sm transition-all duration-300 hover:brightness-105" 
                          style={{ height: `${onlineHeight}%` }}
                        ></div>

                      </div>
                      
                      {/* Day Label */}
                      <span className={`text-[9px] font-bold font-mono tracking-wider truncate max-w-full text-center ${day.isToday ? 'text-gray-900 underline decoration-orange-500 decoration-2' : 'text-gray-400'}`}>
                        {day.label}
                      </span>
                    </div>
                  );
                })}

              </div>
              <div className="border-t border-gray-200/50 pt-2 flex items-center justify-between text-[9px] text-gray-400 font-mono">
                <span>Real-time POS connection speed: 100% synchronized</span>
                <span>Active Database: Memory-Buffered Client DB</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-6 pt-4 border-t border-gray-150">
            <div className="text-xs text-gray-500 flex-1">
              Need to clear test purchase history or refresh stock numbers to perfect standard defaults?
            </div>
            <button
              onClick={onReset}
              className="bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 text-xs px-4 py-2 rounded-xl transition-all flex items-center space-x-1.5 font-bold cursor-pointer border border-gray-200/50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Store Back To Defaults</span>
            </button>
          </div>

        </div>

        {/* Low inventory alert listing (4 columns) */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-1.5">
              <AlertTriangle className="text-amber-500 w-4 h-4" />
              <span>Low Stock Sync Warnings</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Deducted locally or during checkout. Reorder soon!</p>
            
            <div className="space-y-2 mt-4 max-h-[160px] overflow-y-auto pr-1">
              {lowStockItems.length === 0 ? (
                <div className="text-xs text-gray-400 py-6 text-center">
                  ✅ All clothes stock counts look healthy!
                </div>
              ) : (
                lowStockItems.map(p => {
                  const qtyTotal = (Object.values(p.sizes) as number[]).reduce((sum, q) => sum + q, 0);
                  return (
                    <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/50 border border-amber-100 text-xs">
                      <div className="truncate pr-2">
                        <span className="font-bold text-gray-900 block truncate">{p.name}</span>
                        <span className="text-[10px] text-gray-400 font-mono">{p.sku}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md font-bold font-mono text-[10px] shrink-0 ${
                        qtyTotal === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {qtyTotal === 0 ? 'SOLD OUT' : `${qtyTotal} Pcs`}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-neutral-50/60 p-3 rounded-xl border border-gray-100 text-[10px] text-gray-400 font-mono mt-4">
            *Offline store counter bills update stock instantly, preventing digital buyers from purchasing sold-out outfits.
          </div>
        </div>

      </div>

      {/* Advanced AI Inventory advisor panel with @google/genai proxy */}
      <div className="bg-gradient-to-r from-neutral-900 via-gray-950 to-neutral-900 text-white rounded-3xl p-6.5 shadow-xl border border-gray-800">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-orange-600 flex items-center justify-center text-white shadow-lg">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-md text-orange-400">Owner's AI Business Assistant</h3>
            <span className="text-[10px] text-gray-400 font-mono block">Powered by Gemini 2.5 Flash Client Bridge</span>
          </div>
        </div>

        <p className="text-xs text-gray-300 leading-relaxed mb-4 leading-relaxed">
          Draft high-impact clothing captions, formulate reorder predictions, write sales summaries, or plan matching suggestions based on active counts of top low-stock sizes in real time.
        </p>

        <div className="flex flex-col md:flex-row items-stretch gap-3">
          <input
            type="text"
            className="flex-1 bg-neutral-900/90 border border-neutral-700 focus:outline-none focus:ring-1 focus:ring-orange-500 text-xs px-4 py-3 rounded-xl text-white placeholder:text-gray-500"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            disabled={loadingAi}
            placeholder="Type your strategic query here (e.g., 'How to clear low items soon?')"
          />
          <button 
            onClick={handleAiAnalyze}
            disabled={loadingAi}
            className="bg-orange-600 hover:bg-orange-700 active:scale-97 text-white font-extrabold text-xs px-6 py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 shrink-0 cursor-pointer disabled:opacity-40"
          >
            {loadingAi ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Ask Analyst</span>
          </button>
        </div>

        {aiResponse && (
          <div className="mt-5 p-4 bg-neutral-900 border border-neutral-800 rounded-2xl text-xs text-orange-100/90 leading-relaxed font-sans whitespace-pre-line">
            <BotTag />
            {aiResponse}
          </div>
        )}
      </div>

    </div>
  );
};

const BotTag = () => (
  <span className="inline-flex items-center space-x-1.5 bg-neutral-800 text-orange-400 px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase mb-2">
    <Sparkles className="w-3.5 h-3.5" />
    <span>Gemini Analyst report</span>
  </span>
);
