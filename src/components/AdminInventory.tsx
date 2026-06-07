/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Minus, Search, Trash2, Edit3, Image, Shirt, Tag, Check, RefreshCcw } from 'lucide-react';
import { Product } from '../types';

interface AdminInventoryProps {
  products: Product[];
  onUpdateProducts: (updated: Product[]) => void;
}

export const AdminInventory: React.FC<AdminInventoryProps> = ({
  products,
  onUpdateProducts,
}) => {
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  
  // New product form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState(899);
  const [newCostPrice, setNewCostPrice] = useState(350);
  const [newCategory, setNewCategory] = useState<'Men' | 'Women' | 'Unisex'>('Men');
  const [newSubcategory, setNewSubcategory] = useState<'Casual' | 'Formal' | 'Ethnic' | 'Trendy'>('Casual');
  const [newImage, setNewImage] = useState('');
  
  // Sizes stocks form state
  const [sizeS, setSizeS] = useState(15);
  const [sizeM, setSizeM] = useState(20);
  const [sizeL, setSizeL] = useState(15);
  const [sizeXL, setSizeXL] = useState(10);
  const [sizeXXL, setSizeXXL] = useState(5);

  // Quick size adjust controls
  const adjustSizeStock = (prodId: string, size: 'S' | 'M' | 'L' | 'XL' | 'XXL', delta: number) => {
    const updated = products.map(p => {
      if (p.id === prodId) {
        const value = Math.max(0, p.sizes[size] + delta);
        return {
          ...p,
          sizes: {
            ...p.sizes,
            [size]: value
          }
        };
      }
      return p;
    });
    onUpdateProducts(updated);
  };

  // Add Product Submit
  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newProdId = `PROD-${Math.floor(110 + Math.random() * 900)}`;
    const newSku = `SS-${newCategory.substring(0,3).toUpperCase()}-${newSubcategory.substring(0,3).toUpperCase()}-${Math.floor(10 + Math.random() * 90)}`;
    
    // Choose Unsplash fallback depending on Category
    const fallbacks = {
      Men: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80",
      Women: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
      Unisex: "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&w=600&q=80"
    };

    const newProduct: Product = {
      id: newProdId,
      name: newName,
      description: newDesc || `${newSubcategory} Stylish clothing for all occasions. Premium quality fabric.`,
      price: newPrice,
      costPrice: newCostPrice,
      category: newCategory,
      subcategory: newSubcategory,
      image: newImage.trim() || fallbacks[newCategory],
      sizes: {
        S: sizeS,
        M: sizeM,
        L: sizeL,
        XL: sizeXL,
        XXL: sizeXXL
      },
      sku: newSku,
      rating: 4.5 + Math.random() * 0.5
    };

    onUpdateProducts([...products, newProduct]);

    // reset fields
    setNewName('');
    setNewDesc('');
    setNewPrice(899);
    setNewCostPrice(350);
    setNewImage('');
    setSizeS(15);
    setSizeM(20);
    setSizeL(15);
    setSizeXL(10);
    setSizeXXL(5);
    setShowAddForm(false);
  };

  // Delete product
  const handleDeleteProduct = (prodId: string) => {
    if (confirm('⚠️ Are you sure you want to delete this clothing item from the system catalog completely?')) {
      onUpdateProducts(products.filter(p => p.id !== prodId));
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8" id="owner-inventory-panel">
      
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        
        {/* Search bar */}
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            className="w-full bg-white border border-gray-200 focus:outline-none focus:border-black text-xs px-4 py-3 pl-10 rounded-xl"
            placeholder="Search catalog by Sku, Name, or Product ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
        </div>

        {/* Add clothing button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl transition-all shadow-md flex items-center justify-center space-x-1.5 cursor-pointer"
          id="toggle-add-stock-form"
        >
          <span>{showAddForm ? 'Cancel Form' : '✨ Add New Clothes Stock'}</span>
        </button>

      </div>

      {/* Adding Clothing stock item layout */}
      {showAddForm && (
        <form 
          onSubmit={handleAddProductSubmit} 
          className="bg-white p-6.5 rounded-3xl border border-gray-100 shadow-md space-y-6"
          id="add-stock-form-body"
        >
          <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
            <Shirt className="w-5 h-5 text-gray-800" />
            <h3 className="font-extrabold text-gray-900 text-sm">Create New Apparel Entry</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Name */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-450 font-black tracking-wider uppercase font-mono">Apparel Title / Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Men's Cotton Knit Polo Shirt"
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 rounded-xl focus:outline-none focus:border-black"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>

            {/* Category Option */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-455 font-black tracking-wider uppercase font-mono">Department Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 h-11.5 rounded-xl focus:outline-none focus:border-black"
              >
                <option value="Men">Men's Apparel</option>
                <option value="Women">Women's Stylish Wear</option>
                <option value="Unisex">Unisex Streetwear</option>
              </select>
            </div>

            {/* Subcategory */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-455 font-black tracking-wider uppercase font-mono">Style Mood Tag</label>
              <select
                value={newSubcategory}
                onChange={(e) => setNewSubcategory(e.target.value as any)}
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 h-11.5 rounded-xl focus:outline-none focus:border-black"
              >
                <option value="Casual">Casual wear</option>
                <option value="Formal">Formal Suit/Blouse</option>
                <option value="Ethnic">Ethnic/Floral Collection</option>
                <option value="Trendy">Trendy Designer Series</option>
              </select>
            </div>

            {/* Retail Customer Price */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-450 font-black tracking-wider uppercase font-mono">eCommerce Selling Price (₹)</label>
              <input
                type="number"
                min="1"
                required
                placeholder="e.g. 799"
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 rounded-xl focus:outline-none focus:border-black font-semibold font-mono"
                value={newPrice}
                onChange={(e) => setNewPrice(parseInt(e.target.value) || 0)}
              />
            </div>

            {/* Wholesale cost price */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-450 font-black tracking-wider uppercase font-mono">Wholesale Purchase Cost Price (₹)</label>
              <input
                type="number"
                min="1"
                required
                placeholder="e.g. 300"
                className="bg-gray-50 border border-gray-200 text-xs text-gray-800 p-3 rounded-xl focus:outline-none focus:border-black font-semibold font-mono"
                value={newCostPrice}
                onChange={(e) => setNewCostPrice(parseInt(e.target.value) || 0)}
              />
            </div>

            {/* Poster clothing link */}
            <div className="flex flex-col space-y-1">
              <label className="text-[10px] text-gray-450 font-black tracking-wider uppercase font-mono">Fashion Stock Photo URL (Optional)</label>
              <div className="relative">
                <input
                  type="url"
                  placeholder="Leave empty for fallback visual"
                  className="w-full bg-gray-50 border border-gray-200 text-xs text-gray-850 p-3 pl-10 rounded-xl focus:outline-none focus:border-black"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                />
                <Image className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              </div>
            </div>

          </div>

          <div className="flex flex-col space-y-3">
            <span className="text-[10px] text-gray-450 font-black tracking-wider uppercase font-mono block">Initial Sizing Stock Quantities Matrix</span>
            <div className="grid grid-cols-5 gap-3">
              
              <div className="flex flex-col items-center p-3 bg-gray-50 border border-gray-200/50 rounded-xl">
                <span className="text-[11px] font-bold text-gray-500 font-mono">S Size</span>
                <input
                  type="number"
                  min="0"
                  className="w-14 bg-white border border-gray-200 rounded-lg text-center p-1.5 focus:outline-none focus:border-black text-xs font-bold font-mono mt-2"
                  value={sizeS}
                  onChange={(e) => setSizeS(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>

              <div className="flex flex-col items-center p-3 bg-gray-50 border border-gray-200/50 rounded-xl">
                <span className="text-[11px] font-bold text-gray-500 font-mono">M Size</span>
                <input
                  type="number"
                  min="0"
                  className="w-14 bg-white border border-gray-200 rounded-lg text-center p-1.5 focus:outline-none focus:border-black text-xs font-bold font-mono mt-2"
                  value={sizeM}
                  onChange={(e) => setSizeM(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>

              <div className="flex flex-col items-center p-3 bg-gray-50 border border-gray-200/50 rounded-xl">
                <span className="text-[11px] font-bold text-gray-500 font-mono">L Size</span>
                <input
                  type="number"
                  min="0"
                  className="w-14 bg-white border border-gray-200 rounded-lg text-center p-1.5 focus:outline-none focus:border-black text-xs font-bold font-mono mt-2"
                  value={sizeL}
                  onChange={(e) => setSizeL(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>

              <div className="flex flex-col items-center p-3 bg-gray-50 border border-gray-200/50 rounded-xl">
                <span className="text-[11px] font-bold text-gray-500 font-mono">XL Size</span>
                <input
                  type="number"
                  min="0"
                  className="w-14 bg-white border border-gray-200 rounded-lg text-center p-1.5 focus:outline-none focus:border-black text-xs font-bold font-mono mt-2"
                  value={sizeXL}
                  onChange={(e) => setSizeXL(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>

              <div className="flex flex-col items-center p-3 bg-gray-50 border border-gray-200/50 rounded-xl">
                <span className="text-[11px] font-bold text-gray-500 font-mono">XXL Size</span>
                <input
                  type="number"
                  min="0"
                  className="w-14 bg-white border border-gray-200 rounded-lg text-center p-1.5 focus:outline-none focus:border-black text-xs font-bold font-mono mt-2"
                  value={sizeXXL}
                  onChange={(e) => setSizeXXL(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>

            </div>
          </div>

          <div>
            <label className="text-[10px] text-gray-450 font-black tracking-wider uppercase font-mono block pb-1.5">Short Dress Description</label>
            <textarea
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-black focus:border-black placeholder:text-gray-400 min-h-[70px]"
              placeholder="e.g. Soft cotton blend dropshoulder top featuring a comfortable wide hem cut."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>

          <div className="flex justify-end p-2 border-t border-gray-50 pt-4">
            <button
              type="submit"
              className="bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs px-6 py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
            >
              Confirm & Spawn New Stock
            </button>
          </div>

        </form>
      )}

      {/* Core Inventory spreadsheet grid representation */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="owner-inventory-table">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-500 font-mono tracking-wider uppercase">
                <th className="py-4 px-6">Apparel Product</th>
                <th className="py-4 px-6 text-center">SKU Code</th>
                <th className="py-4 px-6 text-right">Wholesale (Cost)</th>
                <th className="py-4 px-6 text-right">Selling Price</th>
                <th className="py-4 px-6 text-center z-10">Active Size Stock Matrix (On-the-fly Adjustment)</th>
                <th className="py-4 px-6 text-center">Stock Sum</th>
                <th className="py-4 px-6 text-center">Settings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    No garments found. Clear constraints or add a new piece of stock above!
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => {
                  const sumQty = (Object.values(p.sizes) as number[]).reduce((sum, q) => sum + q, 0);
                  return (
                    <tr key={p.id} className="hover:bg-neutral-50/40 transition-colors">
                      
                      {/* Product details */}
                      <td className="py-4.5 px-6 max-w-sm">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={p.image} 
                            alt={p.name} 
                            className="w-10 h-11 object-cover rounded-lg border border-gray-100 shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="truncate">
                            <span className="font-extrabold text-gray-900 block truncate">{p.name}</span>
                            <span className="inline-flex items-center space-x-1.5 mt-0.5 text-[9px] uppercase tracking-wider font-mono bg-gray-100 font-bold text-gray-500 px-1.5 py-0.5 rounded">
                              {p.category} • {p.subcategory}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU Code */}
                      <td className="py-4.5 px-6 font-mono text-center text-[11px] text-gray-400">
                        {p.sku}
                      </td>

                      {/* Cost price for owner margin */}
                      <td className="py-4.5 px-6 text-right font-mono text-gray-500">
                        ₹{p.costPrice}
                      </td>

                      {/* Retail Selling price */}
                      <td className="py-4.5 px-6 text-right font-mono font-bold text-gray-900">
                        ₹{p.price}
                      </td>

                      {/* Dynamic Sizing Matrix directly adjustable! */}
                      <td className="py-4.5 px-6">
                        <div className="flex items-center justify-center space-x-2">
                          {Object.entries(p.sizes).map(([sz, val]) => (
                            <div 
                              key={sz} 
                              className="bg-gray-100 p-1.5 rounded-xl border border-gray-200/50 flex flex-col items-center gap-1 min-w-[50px]"
                              title={`Size ${sz} current stock count`}
                            >
                              <span className="font-mono text-[9px] font-black text-gray-400">{sz}</span>
                              <span className="font-mono font-extrabold text-xs text-gray-800">{val}</span>
                              <div className="flex items-center gap-0.5 mt-0.5">
                                <button
                                  type="button"
                                  onClick={() => adjustSizeStock(p.id, sz as any, -1)}
                                  className="p-0.5 bg-white border border-gray-250 text-gray-500 rounded-sm hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => adjustSizeStock(p.id, sz as any, 1)}
                                  className="p-0.5 bg-white border border-gray-250 text-gray-500 rounded-sm hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* Stock sum */}
                      <td className="py-4.5 px-6 text-center">
                        <span className={`px-2 py-1 rounded-md font-extrabold font-mono text-[10px] ${
                          sumQty === 0 
                            ? 'bg-red-50 text-red-650 tracking-wider' 
                            : sumQty <= 15 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-emerald-50 text-emerald-850'
                        }`}>
                          {sumQty === 0 ? 'SOLD OUT' : `${sumQty} Pcs`}
                        </span>
                      </td>

                      {/* Options */}
                      <td className="py-4.5 px-6 text-center">
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2.5 rounded-xl transition-colors cursor-pointer"
                          title="Delete Dress Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
