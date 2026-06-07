/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, X, RefreshCw } from 'lucide-react';
import { Product, ChatMessage } from '../types';
import { SS_CONFIG } from '../config';

interface AiAdvisorProps {
  catalog: Product[];
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({ catalog }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-style-01',
      sender: 'ai',
      text: `✨ Namaste! Welcome to ${SS_CONFIG.storeName} style studio! I'm your virtual fashion stylist.\n\nTell me: What occasion are you dressing up for? Wedding, college streetwear, casual date, or office meeting? I can recommend you the perfect outfits directly from our active stock!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Suggested prompt list for customers
  const SUGGESTIONS = [
    "Recommend a trendy weekend outfit",
    "Show me stylish Women's wear",
    "What should I wear for a fancy evening?",
    "Do you have high-quality heavy tees?"
  ];

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.map(m => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text
          })),
          catalog: catalog
        })
      });

      const data = await response.json();
      
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.text || "I apologize, custom sync was briefly interrupted. Take a look at our over-sized dropshoulder shirt, it looks trendy paired with utility cargoes!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      console.error(e);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: "My styling core is recharging. ⚡ However, you'll love our Casual Over-Sized Dropshoulder Tee coupled with Ripstop Cargos - a hot-selling combination this hour!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating AI Bubble Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        id="ai-stylist-trigger-bubble"
        className="fixed bottom-6 right-6 z-40 bg-orange-600 hover:bg-orange-700 text-white rounded-full p-4.5 shadow-2xl flex items-center space-x-2 transition-transform hover:scale-110 active:scale-95 group border border-orange-500 cursor-pointer"
      >
        <Sparkles className="w-5.5 h-5.5 text-amber-300 animate-pulse group-hover:rotate-12 transition-transform duration-300" />
        <span className="text-xs font-black tracking-wide pr-1">AI Style Advisor</span>
        <span className="absolute top-0 right-0 w-3 h-3 bg-red-400 rounded-full border-2 border-orange-600 animate-ping"></span>
      </button>

      {/* Slide-out Sidebar Chat Layout */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
          id="ai-panel-overlay"
          onClick={() => setIsOpen(false)}
        >
          <div 
            className="w-full max-w-md bg-white h-full relative shadow-2xl flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
            id="ai-chat-body"
          >
            {/* Header frame */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-gray-800 rounded-bl-3xl">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-500 via-amber-500 to-yellow-300 p-0.5 flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-none flex items-center gap-1.5 text-amber-200">
                    SS Style AI Consultant
                  </h3>
                  <span className="text-[10px] text-green-400 tracking-wider flex items-center gap-1 mt-0.5 font-mono">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                    Gemini-2.5-Flash Core
                  </span>
                </div>
              </div>

              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chats Container */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/50"
              style={{ contentVisibility: 'auto' }}
            >
              {messages.map((m) => (
                <div 
                  key={m.id}
                  className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                    m.sender === 'user' ? 'bg-orange-600 text-white' : 'bg-neutral-200 text-black'
                  }`}>
                    {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-gray-800" />}
                  </div>

                  <div className="space-y-1">
                    <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs whitespace-pre-wrap ${
                      m.sender === 'user' 
                        ? 'bg-orange-600 text-white rounded-tr-none' 
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                    }`}>
                      {m.text}
                    </div>
                    <span className={`text-[9px] text-gray-400 block font-mono ${m.sender === 'user' ? 'text-right' : 'text-left'}`}>
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-3 max-w-[80%] items-center animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center text-black">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-gray-500 flex items-center space-x-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                    <span>Stylist is studying our collections...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick suggestions pills */}
            <div className="px-5 py-3 bg-white border-t border-gray-100">
              <span className="text-[10px] text-gray-400 font-bold block mb-1.5 font-mono uppercase">Quick Prompts</span>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="text-[10px] bg-gray-100 hover:bg-black hover:text-white text-gray-700 font-medium px-2.5 py-1.5 rounded-full transition-colors truncate max-w-full cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form Footer */}
            <div className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(inputVal)}
                placeholder="Ask about design, matching, or fit..."
                className="flex-1 bg-gray-50 hover:bg-gray-100/70 border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-black placeholder:text-gray-400"
              />
              <button
                onClick={() => handleSend(inputVal)}
                disabled={!inputVal.trim() || loading}
                className="bg-black hover:bg-neutral-800 text-white rounded-xl p-3 shadow-md hover:scale-105 active:scale-95 transition-all text-sm cursor-pointer disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
