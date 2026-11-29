'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useToast } from '@/context/ToastContext';
import { formatCurrencyINR } from '@/lib/utils';
import { 
  Package, Plus, Search, AlertTriangle, CheckCircle2, 
  Trash2, Edit3, RefreshCw, DollarSign, X, ArrowUpRight,
  ArrowDownRight, Sliders, History, Download, Filter, 
  ShieldAlert, Box, Layers, ArrowRightLeft, TrendingUp,
  Tag, Clock, UserCheck, AlertCircle
} from 'lucide-react';

export interface StockMovement {
  action: 'ADD' | 'REDUCE' | 'ADJUST' | 'TRANSFER' | 'DAMAGED' | 'INITIAL';
  quantityChanged: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: string;
  timestamp: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  brand: string;
  sku: string;
  currentStock: number;
  minStockLevel: number;
  unit: string;
  packSize: string;
  purchasePrice: number;
  sellingPrice: number;
  supplier: string;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'ARCHIVED';
  lastUpdatedBy?: string;
  notes?: string;
  updatedAt?: string;
  movements?: StockMovement[];
}

export default function CMSInventoryPage() {
  const toast = useToast();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [supplierFilter, setSupplierFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'stock_asc' | 'stock_desc' | 'price_desc'>('stock_asc');

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stock Adjustment Modal state
  const [stockActionModalItem, setStockActionModalItem] = useState<InventoryItem | null>(null);
  const [stockActionType, setStockActionType] = useState<'ADD' | 'REDUCE' | 'ADJUST' | 'TRANSFER' | 'DAMAGED'>('ADD');
  const [stockActionAmount, setStockActionAmount] = useState<number>(5);
  const [stockActionReason, setStockActionReason] = useState<string>('Stock replenishment from supplier');
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);

  // History Modal state
  const [historyModalItem, setHistoryModalItem] = useState<InventoryItem | null>(null);

  // Product Form state
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Facial & Skin',
    brand: 'Royal Elements',
    sku: '',
    currentStock: 10,
    minStockLevel: 5,
    unit: 'tubs (500g)',
    packSize: '500g Tub',
    purchasePrice: 400,
    sellingPrice: 850,
    supplier: 'DermaPro India',
    notes: ''
  });

  // Fetch Inventory from Database
  const fetchInventory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/inventory');
      const data = await res.json();
      if (data.success && Array.isArray(data.inventory)) {
        setItems(data.inventory);
      } else {
        toast.error('Inventory Error', data.error || 'Failed to load inventory.');
      }
    } catch {
      toast.error('Network Error', 'Failed to retrieve inventory records from database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Compute live summary statistics
  const summary = useMemo(() => {
    const total = items.length;
    const inStock = items.filter(i => i.status === 'IN_STOCK').length;
    const lowStock = items.filter(i => i.status === 'LOW_STOCK').length;
    const outOfStock = items.filter(i => i.status === 'OUT_OF_STOCK').length;
    const totalCost = items.reduce((acc, i) => acc + (Number(i.currentStock || 0) * Number(i.purchasePrice || 0)), 0);
    const totalRetail = items.reduce((acc, i) => acc + (Number(i.currentStock || 0) * Number(i.sellingPrice || 0)), 0);
    return { total, inStock, lowStock, outOfStock, totalCost, totalRetail };
  }, [items]);

  // Unique categories and suppliers for filter dropdowns
  const categories = useMemo(() => {
    return Array.from(new Set(items.map(i => i.category).filter(Boolean)));
  }, [items]);

  const suppliers = useMemo(() => {
    return Array.from(new Set(items.map(i => i.supplier).filter(Boolean)));
  }, [items]);

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    let result = [...items];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(i => 
        i.name.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.supplier.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'ALL') {
      result = result.filter(i => i.status === statusFilter);
    }

    if (categoryFilter !== 'ALL') {
      result = result.filter(i => i.category === categoryFilter);
    }

    if (supplierFilter !== 'ALL') {
      result = result.filter(i => i.supplier === supplierFilter);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'stock_asc') return a.currentStock - b.currentStock;
      if (sortBy === 'stock_desc') return b.currentStock - a.currentStock;
      if (sortBy === 'price_desc') return b.sellingPrice - a.sellingPrice;
      return 0;
    });

    return result;
  }, [items, search, statusFilter, categoryFilter, supplierFilter, sortBy]);

  // Quick Inline Stock Adjust (e.g. +1, +5, -1)
  const handleQuickAdjust = async (item: InventoryItem, delta: number) => {
    const action = delta > 0 ? 'ADD' : 'REDUCE';
    const amount = Math.abs(delta);
    const reason = delta > 0 ? `Quick restock (+${amount})` : `Quick salon usage (-${amount})`;

    try {
      const res = await fetch(`/api/inventory/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stockAction: action,
          amount,
          reason,
          performedBy: 'Platform Administrator'
        })
      });
      const data = await res.json();
      if (data.success && data.item) {
        setItems(prev => prev.map(it => it.id === item.id ? data.item : it));
        toast.success('Stock Updated', `${item.name}: ${data.item.currentStock} ${item.unit} available`);
      } else {
        toast.error('Update Failed', data.error || 'Could not update stock.');
      }
    } catch {
      toast.error('Network Error', 'Failed to communicate with inventory API.');
    }
  };

  // Open Detailed Stock Action Modal
  const openStockActionModal = (item: InventoryItem, defaultAction: 'ADD' | 'REDUCE' | 'ADJUST' | 'TRANSFER' | 'DAMAGED' = 'ADD') => {
    setStockActionModalItem(item);
    setStockActionType(defaultAction);
    setStockActionAmount(defaultAction === 'ADJUST' ? item.currentStock : 5);
    setStockActionReason(
      defaultAction === 'ADD' ? 'Restock arrival from supplier' :
      defaultAction === 'REDUCE' ? 'Utilized in salon treatment rituals' :
      defaultAction === 'DAMAGED' ? 'Broken/expired during storage' :
      defaultAction === 'TRANSFER' ? 'Transfer to Connaught Place VIP Suite' :
      'Physical inventory audit calibration'
    );
  };

  // Submit Stock Action
  const submitStockAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockActionModalItem) return;

    setIsActionSubmitting(true);
    try {
      const res = await fetch(`/api/inventory/${stockActionModalItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stockAction: stockActionType,
          amount: Number(stockActionAmount) || 0,
          newExactStock: Number(stockActionAmount) || 0,
          reason: stockActionReason,
          performedBy: 'Platform Administrator'
        })
      });
      const data = await res.json();
      if (data.success && data.item) {
        setItems(prev => prev.map(it => it.id === stockActionModalItem.id ? data.item : it));
        toast.success('Stock Action Confirmed', data.message || 'Stock ledger updated.');
        setStockActionModalItem(null);
      } else {
        toast.error('Action Failed', data.error || 'Failed to execute stock action.');
      }
    } catch {
      toast.error('Network Error', 'Failed to update stock action.');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  // Open Add Product Modal
  const openAddModal = () => {
    setEditingItem(null);
    setProductForm({
      name: '',
      category: 'Facial & Skin',
      brand: 'Royal Elements',
      sku: `RO-SKU-${Math.floor(100 + Math.random() * 900)}`,
      currentStock: 10,
      minStockLevel: 5,
      unit: 'tubs (500g)',
      packSize: '500g Tub',
      purchasePrice: 400,
      sellingPrice: 850,
      supplier: 'DermaPro India',
      notes: ''
    });
    setIsProductModalOpen(true);
  };

  // Open Edit Product Modal
  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setProductForm({
      name: item.name,
      category: item.category,
      brand: item.brand,
      sku: item.sku,
      currentStock: item.currentStock,
      minStockLevel: item.minStockLevel,
      unit: item.unit,
      packSize: item.packSize || 'Standard',
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      supplier: item.supplier,
      notes: item.notes || ''
    });
    setIsProductModalOpen(true);
  };

  // Submit Product Form (Create / Edit)
  const submitProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.sku.trim()) {
      toast.validation('Validation Error', 'Product Name and SKU are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingItem) {
        // Edit existing product
        const res = await fetch(`/api/inventory/${editingItem.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productForm)
        });
        const data = await res.json();
        if (data.success && data.item) {
          setItems(prev => prev.map(it => it.id === editingItem.id ? data.item : it));
          toast.success('Product Updated', `${data.item.name} has been updated.`);
          setIsProductModalOpen(false);
        } else {
          toast.error('Update Failed', data.error || 'Failed to update item.');
        }
      } else {
        // Create new product
        const res = await fetch('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productForm)
        });
        const data = await res.json();
        if (data.success && data.item) {
          setItems(prev => [data.item, ...prev]);
          toast.success('Product Added', `${data.item.name} registered into inventory ledger.`);
          setIsProductModalOpen(false);
        } else {
          toast.error('Creation Failed', data.error || 'Failed to add item.');
        }
      }
    } catch {
      toast.error('Network Error', 'Failed to communicate with inventory API.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Item
  const handleDeleteItem = async (item: InventoryItem) => {
    if (!confirm(`Are you sure you want to permanently delete "${item.name}" (${item.sku})?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/inventory/${item.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setItems(prev => prev.filter(it => it.id !== item.id));
        toast.success('Product Removed', `${item.name} deleted from inventory.`);
      } else {
        toast.error('Delete Failed', data.error || 'Could not delete item.');
      }
    } catch {
      toast.error('Network Error', 'Failed to delete item.');
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (items.length === 0) {
      toast.error('No Data', 'No inventory items available to export.');
      return;
    }

    const headers = ['Item Name', 'SKU', 'Category', 'Brand', 'Supplier', 'Unit', 'Pack Size', 'Available Stock', 'Reorder Level', 'Cost Price (INR)', 'Sell Price (INR)', 'Total Value (INR)', 'Status'];
    const rows = items.map(i => [
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.sku}"`,
      `"${i.category}"`,
      `"${i.brand}"`,
      `"${i.supplier}"`,
      `"${i.unit}"`,
      `"${i.packSize}"`,
      i.currentStock,
      i.minStockLevel,
      i.purchasePrice,
      i.sellingPrice,
      (i.currentStock * i.purchasePrice),
      i.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rohitroyal-inventory-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Report Exported', 'Inventory ledger downloaded as CSV.');
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2C0F27] light:border-pink-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#180B1B] text-[#E0F2FE] border border-[#C2185B]/40 text-[11px] font-bold uppercase tracking-wider mb-2">
            <Package className="w-3.5 h-3.5 text-[#C2185B]" />
            <span>Master Inventory Ledger</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-white light:text-slate-900 tracking-tight">
            Inventory & Stock Control
          </h1>
          <p className="text-xs text-gray-400 light:text-slate-600 mt-1 max-w-2xl font-light">
            Real-time stock monitoring, supplier replenishment, ritual usage deductions, and asset valuation with verified database synchronization.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchInventory}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-[#180B1B] light:bg-white hover:bg-[#230C28] light:hover:bg-slate-100 text-gray-300 light:text-slate-700 hover:text-white light:hover:text-black border border-[#2C0F27] light:border-slate-300 shadow-sm transition-all"
            title="Refresh Stock Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#C2185B]' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-[#180B1B] light:bg-white hover:bg-[#230C28] light:hover:bg-slate-100 text-white light:text-slate-800 border border-[#2C0F27] light:border-slate-300 text-xs font-bold transition-all shadow-sm flex items-center gap-2"
          >
            <Download className="w-3.5 h-3.5 text-[#E0F2FE] light:text-[#C2185B]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-[#C2185B]/30 hover:opacity-90 flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* 2. Critical Alert Banner if Low Stock Items Exist */}
      {summary.lowStock > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 light:bg-amber-50 border border-amber-500/40 light:border-amber-300 text-amber-300 light:text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-amber-500/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 light:bg-amber-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-400 light:text-amber-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-300 light:text-amber-900 uppercase tracking-wide">
                Critical Reorder Threshold Alert
              </h4>
              <p className="text-xs text-amber-300/80 light:text-amber-800 font-light mt-0.5">
                <strong>{summary.lowStock} products</strong> have reached or dipped below minimum salon safety stock. Replenish immediately.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('LOW_STOCK')}
            className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 light:bg-amber-200 hover:bg-amber-500/30 light:hover:bg-amber-300 text-amber-200 light:text-amber-900 border border-amber-500/30 light:border-amber-300 text-[11px] font-bold uppercase tracking-wider shrink-0 transition-colors self-start sm:self-auto"
          >
            Filter Low Stock
          </button>
        </div>
      )}

      {/* 3. Dashboard KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Items */}
        <div className="biz-glass-panel p-4 rounded-2xl border border-[#C2185B]/30 space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total SKUs</span>
            <Box className="w-4 h-4 text-[#E0F2FE]" />
          </div>
          <div className="text-2xl font-serif font-black text-white light:text-slate-900">
            {summary.total}
          </div>
          <div className="text-[10px] text-gray-400">Registered Products</div>
        </div>

        {/* In Stock */}
        <div className="biz-glass-panel p-4 rounded-2xl border border-emerald-500/30 space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">In Stock</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-serif font-black text-emerald-400">
            {summary.inStock}
          </div>
          <div className="text-[10px] text-gray-400">Healthy stock levels</div>
        </div>

        {/* Low Stock */}
        <div className="biz-glass-panel p-4 rounded-2xl border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Low Stock</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-serif font-black text-amber-400">
            {summary.lowStock}
          </div>
          <div className="text-[10px] text-gray-400">Below safety threshold</div>
        </div>

        {/* Out of Stock */}
        <div className="biz-glass-panel p-4 rounded-2xl border border-rose-500/30 space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Out of Stock</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-serif font-black text-rose-400">
            {summary.outOfStock}
          </div>
          <div className="text-[10px] text-gray-400">Zero inventory</div>
        </div>

        {/* Cost Value */}
        <div className="biz-glass-panel p-4 rounded-2xl border border-[#2C0F27] space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300 light:text-slate-600">Total Cost</span>
            <DollarSign className="w-4 h-4 text-gray-400 light:text-slate-500" />
          </div>
          <div className="text-xl font-serif font-black text-white light:text-slate-900 truncate">
            {formatCurrencyINR(summary.totalCost)}
          </div>
          <div className="text-[10px] text-gray-400 light:text-slate-500">Asset acquisition cost</div>
        </div>

        {/* Retail Potential Value */}
        <div className="biz-glass-panel p-4 rounded-2xl border border-[#C2185B]/40 space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E0F2FE] light:text-[#C2185B]">Retail Value</span>
            <TrendingUp className="w-4 h-4 text-[#C2185B]" />
          </div>
          <div className="text-xl font-serif font-black text-[#E0F2FE] light:text-[#C2185B] truncate">
            {formatCurrencyINR(summary.totalRetail)}
          </div>
          <div className="text-[10px] text-gray-400 light:text-slate-500">Potential sales revenue</div>
        </div>
      </div>

      {/* 4. Search & Filter Bar */}
      <div className="biz-glass-panel p-4 rounded-2xl border border-[#2C0F27] light:border-slate-200 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          
          {/* Search Box */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-gray-400 light:text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by product name, SKU, category, or supplier..."
              className="w-full pl-10 pr-4 py-2 bg-[#120715] light:bg-slate-50 border border-[#2C0F27] light:border-slate-300 rounded-xl text-xs text-white light:text-slate-900 placeholder-gray-500 light:placeholder-slate-400 focus:outline-none focus:border-[#C2185B] transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-2.5 text-gray-400 light:text-slate-500 hover:text-white light:hover:text-black">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-[#120715] light:bg-slate-50 border border-[#2C0F27] light:border-slate-300 rounded-xl text-xs text-gray-300 light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
            >
              <option value="ALL">All Categories ({items.length})</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Sort Selector */}
          <div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 bg-[#120715] light:bg-slate-50 border border-[#2C0F27] light:border-slate-300 rounded-xl text-xs text-gray-300 light:text-slate-900 focus:outline-none focus:border-[#C2185B]"
            >
              <option value="stock_asc">Sort: Stock Level (Lowest First)</option>
              <option value="stock_desc">Sort: Stock Level (Highest First)</option>
              <option value="name">Sort: Product Name (A to Z)</option>
              <option value="price_desc">Sort: Sell Price (Highest First)</option>
            </select>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#2C0F27]/60 light:border-slate-200">
          <span className="text-[11px] text-gray-400 light:text-slate-600 font-semibold mr-1">Status Filter:</span>
          {(['ALL', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                statusFilter === st
                  ? 'bg-[#C2185B] text-white shadow-md'
                  : 'bg-[#180B1B] light:bg-slate-100 text-gray-400 light:text-slate-700 hover:text-white light:hover:text-black border border-[#2C0F27] light:border-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All Products' : st.replace('_', ' ')}
            </button>
          ))}

          {supplierFilter !== 'ALL' && (
            <button
              onClick={() => setSupplierFilter('ALL')}
              className="ml-auto text-[11px] text-rose-400 light:text-rose-600 hover:underline flex items-center gap-1"
            >
              <span>Reset Supplier Filter ({supplierFilter})</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* 5. Inventory Table */}
      <div className="biz-glass-panel rounded-2xl border border-[#2C0F27] light:border-slate-200 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#120516] light:bg-slate-100 border-b border-[#2C0F27] light:border-slate-200 text-gray-400 light:text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                <th className="px-5 py-3.5">Product & SKU</th>
                <th className="px-5 py-3.5">Category & Pack</th>
                <th className="px-5 py-3.5 text-center">Available Stock</th>
                <th className="px-5 py-3.5">Financials (INR)</th>
                <th className="px-5 py-3.5">Supplier & Brand</th>
                <th className="px-5 py-3.5 text-center">Stock Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C0F27]/60 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-gray-400 space-y-3">
                    <RefreshCw className="w-7 h-7 animate-spin mx-auto text-[#C2185B]" />
                    <p className="font-serif">Connecting to MongoDB & Loading Inventory Ledger...</p>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                    <Package className="w-8 h-8 mx-auto text-gray-500 mb-2" />
                    <p className="font-semibold text-white">No products match your search or filter.</p>
                    <p className="text-[11px] text-gray-500 mt-1">Try resetting search keywords or status filters.</p>
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const marginPercent = item.sellingPrice > 0 
                    ? Math.round(((item.sellingPrice - item.purchasePrice) / item.sellingPrice) * 100)
                    : 0;

                  return (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-[#1C0A1F]/60 transition-colors ${
                        item.status === 'LOW_STOCK' ? 'bg-amber-950/10' : item.status === 'OUT_OF_STOCK' ? 'bg-rose-950/15' : ''
                      }`}
                    >
                      {/* Product Name & SKU */}
                      <td className="px-5 py-4">
                        <div className="font-serif font-bold text-sm text-white light:text-slate-900 leading-snug">
                          {item.name}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-mono text-[11px] font-bold text-[#E0F2FE] bg-black/40 px-2 py-0.5 rounded border border-[#C2185B]/30">
                            {item.sku}
                          </span>
                          <span className="text-[10px] text-gray-400">
                            • {item.brand}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-[10px] text-gray-400 italic mt-1 truncate max-w-xs font-light">
                            {item.notes}
                          </p>
                        )}
                      </td>

                      {/* Category & Pack */}
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#180B1B] border border-[#2C0F27] text-gray-300 text-[11px] font-medium">
                          {item.category}
                        </span>
                        <div className="text-[11px] text-gray-400 mt-1.5 font-light">
                          Pack: <strong className="text-gray-200">{item.packSize || 'Standard'}</strong>
                        </div>
                      </td>

                      {/* Available Stock & Units */}
                      <td className="px-5 py-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <div className="flex items-baseline gap-1.5">
                            <span className={`text-xl font-serif font-black ${
                              item.currentStock <= 0 ? 'text-rose-400' :
                              item.currentStock <= item.minStockLevel ? 'text-amber-400' : 'text-emerald-400'
                            }`}>
                              {item.currentStock}
                            </span>
                            <span className="text-xs text-gray-300 font-medium">
                              {item.unit}
                            </span>
                          </div>

                          <div className="text-[10px] text-gray-400 mt-0.5">
                            Min Safety: <strong className="text-gray-300">{item.minStockLevel}</strong>
                          </div>

                          {/* Quick Increment/Decrement Buttons */}
                          <div className="flex items-center gap-1.5 mt-2">
                            <button
                              type="button"
                              onClick={() => handleQuickAdjust(item, -1)}
                              disabled={item.currentStock <= 0}
                              className="px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/50 text-[11px] font-black transition-all shadow-sm disabled:opacity-30 disabled:pointer-events-none"
                              title="Deduct 1 unit"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickAdjust(item, 1)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/50 text-[11px] font-black transition-all shadow-sm"
                              title="Add 1 unit"
                            >
                              +1
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickAdjust(item, 5)}
                              className="px-2.5 py-1 rounded-lg bg-[#2D0D2E] hover:bg-[#C2185B] text-pink-300 hover:text-white border border-[#C2185B]/70 text-[11px] font-black transition-all shadow-sm shadow-[#C2185B]/20"
                              title="Restock +5 units"
                            >
                              +5
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Pricing & Margin */}
                      <td className="px-5 py-4">
                        <div className="space-y-0.5">
                          <div className="text-sm font-bold text-white light:text-slate-900">
                            Sell: <span className="text-amber-300 font-mono">{formatCurrencyINR(item.sellingPrice)}</span>
                          </div>
                          <div className="text-xs text-gray-400">
                            Cost: <span className="text-gray-300 font-mono">{formatCurrencyINR(item.purchasePrice)}</span>
                          </div>
                          <div className="text-[10px] text-emerald-400 font-medium">
                            Margin: +{marginPercent}%
                          </div>
                        </div>
                      </td>

                      {/* Supplier */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-200 truncate max-w-[170px]" title={item.supplier}>
                          {item.supplier}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 font-light">
                          <Clock className="w-3 h-3 text-[#C2185B]" />
                          <span>{new Date(item.updatedAt || Date.now()).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                        </div>
                      </td>

                      {/* Stock Status Badge */}
                      <td className="px-5 py-4 text-center">
                        <span className={`px-3 py-1 text-[11px] font-extrabold rounded-full inline-flex items-center gap-1.5 shadow-sm ${
                          item.status === 'IN_STOCK'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-emerald-500/10'
                            : item.status === 'LOW_STOCK'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-amber-500/10'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/40 shadow-rose-500/10'
                        }`}>
                          {item.status === 'IN_STOCK' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>{item.status.replace('_', ' ')}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Stock Action (Restock / Adjust / Transfer) */}
                          <button
                            type="button"
                            onClick={() => openStockActionModal(item, 'ADD')}
                            className="p-2 rounded-xl bg-[#C2185B]/25 hover:bg-[#C2185B] text-pink-300 hover:text-white border border-[#C2185B]/60 shadow-sm shadow-[#C2185B]/25 transition-all hover:scale-105 active:scale-95 group"
                            title="Adjust / Restock / Transfer Stock"
                          >
                            <Sliders className="w-4 h-4 text-pink-300 group-hover:text-white stroke-[2.2]" />
                          </button>

                          {/* View Movement History */}
                          <button
                            type="button"
                            onClick={() => setHistoryModalItem(item)}
                            className="p-2 rounded-xl bg-amber-500/25 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/60 shadow-sm shadow-amber-500/25 transition-all hover:scale-105 active:scale-95 group"
                            title="View Stock Movement Audit History"
                          >
                            <History className="w-4 h-4 text-amber-300 group-hover:text-black stroke-[2.2]" />
                          </button>

                          {/* Edit Item Details */}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-2 rounded-xl bg-sky-500/25 hover:bg-sky-500 text-sky-300 hover:text-black border border-sky-500/60 shadow-sm shadow-sky-500/25 transition-all hover:scale-105 active:scale-95 group"
                            title="Edit Product Details"
                          >
                            <Edit3 className="w-4 h-4 text-sky-300 group-hover:text-black stroke-[2.2]" />
                          </button>

                          {/* Delete Item */}
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item)}
                            className="p-2 rounded-xl bg-rose-500/25 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/60 shadow-sm shadow-rose-500/25 transition-all hover:scale-105 active:scale-95 group"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4 text-rose-300 group-hover:text-white stroke-[2.2]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          MODAL 1: STOCK MOVEMENT ACTION MODAL (Add / Reduce / Adjust / Transfer / Damage)
          ======================================================== */}
      {stockActionModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="biz-glass-panel w-full max-w-lg rounded-3xl border border-[#C2185B]/50 p-6 shadow-2xl space-y-6">
            
            <div className="flex items-center justify-between border-b border-[#2C0F27] pb-3">
              <div>
                <span className="text-[10px] text-[#E0F2FE] font-bold uppercase tracking-widest block">
                  Inventory Action
                </span>
                <h3 className="text-lg font-serif font-bold text-white">
                  Stock Movement: {stockActionModalItem.name}
                </h3>
              </div>
              <button
                onClick={() => setStockActionModalItem(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitStockAction} className="space-y-4 text-xs">
              
              {/* Current Stock Snapshot */}
              <div className="p-3.5 rounded-2xl bg-[#120516] border border-[#2C0F27] flex items-center justify-between">
                <div>
                  <div className="text-gray-400 text-[11px]">Current Available Stock:</div>
                  <div className="text-lg font-serif font-black text-white">
                    {stockActionModalItem.currentStock} {stockActionModalItem.unit}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 block">SKU Code:</span>
                  <span className="font-mono text-xs text-[#E0F2FE] font-bold">{stockActionModalItem.sku}</span>
                </div>
              </div>

              {/* Action Type Tabs */}
              <div>
                <label className="block text-gray-300 font-semibold mb-2">Select Stock Action Type:</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'ADD', label: '+ Add Stock', desc: 'Supplier arrival' },
                    { id: 'REDUCE', label: '- Reduce Stock', desc: 'Used in treatment' },
                    { id: 'ADJUST', label: 'Set Exact Count', desc: 'Physical audit' },
                    { id: 'TRANSFER', label: 'Transfer Out', desc: 'Move to salon/suite' },
                    { id: 'DAMAGED', label: 'Mark Damaged', desc: 'Broken/expired' },
                  ].map(act => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setStockActionType(act.id as any)}
                      className={`p-2.5 rounded-xl text-left border transition-all ${
                        stockActionType === act.id
                          ? 'bg-[#C2185B] text-white border-[#E0F2FE]/50 shadow-md'
                          : 'bg-[#180B1B] text-gray-300 border-[#2C0F27] hover:border-gray-500'
                      }`}
                    >
                      <div className="font-bold text-[11px]">{act.label}</div>
                      <div className="text-[9px] opacity-80">{act.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Input */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1.5">
                  {stockActionType === 'ADJUST' ? 'New Exact Stock Count:' : 'Quantity to Apply:'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={stockActionType === 'ADJUST' ? 0 : 1}
                    required
                    value={stockActionAmount}
                    onChange={e => setStockActionAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-4 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-sm font-mono text-white focus:outline-none focus:border-[#C2185B]"
                  />
                  <span className="absolute right-3.5 top-2.5 text-xs text-gray-400 font-medium">
                    {stockActionModalItem.unit}
                  </span>
                </div>
              </div>

              {/* Dynamic Preview Calculation */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span className="text-gray-400">Projected Result:</span>
                <span className="font-bold text-white">
                  {stockActionType === 'ADD' && `${stockActionModalItem.currentStock} + ${stockActionAmount} = ${stockActionModalItem.currentStock + stockActionAmount} ${stockActionModalItem.unit}`}
                  {stockActionType === 'REDUCE' && `${stockActionModalItem.currentStock} - ${stockActionAmount} = ${Math.max(0, stockActionModalItem.currentStock - stockActionAmount)} ${stockActionModalItem.unit}`}
                  {stockActionType === 'ADJUST' && `Calibrated to exactly ${stockActionAmount} ${stockActionModalItem.unit}`}
                  {stockActionType === 'TRANSFER' && `${stockActionModalItem.currentStock} - ${stockActionAmount} = ${Math.max(0, stockActionModalItem.currentStock - stockActionAmount)} ${stockActionModalItem.unit}`}
                  {stockActionType === 'DAMAGED' && `${stockActionModalItem.currentStock} - ${stockActionAmount} = ${Math.max(0, stockActionModalItem.currentStock - stockActionAmount)} ${stockActionModalItem.unit}`}
                </span>
              </div>

              {/* Reason / Remarks */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1.5">Movement Reason / Note:</label>
                <input
                  type="text"
                  required
                  value={stockActionReason}
                  onChange={e => setStockActionReason(e.target.value)}
                  placeholder="e.g. PO #1084 delivery from DermaPro, client damaged in station..."
                  className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2C0F27]">
                <button
                  type="button"
                  onClick={() => setStockActionModalItem(null)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isActionSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] text-white font-bold uppercase tracking-wider transition-all shadow-md hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
                >
                  {isActionSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Movement</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: PRODUCT AUDIT & MOVEMENT HISTORY MODAL
          ======================================================== */}
      {historyModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="biz-glass-panel w-full max-w-2xl rounded-3xl border border-[#2C0F27] p-6 shadow-2xl space-y-6 max-h-[85vh] flex flex-col">
            
            <div className="flex items-center justify-between border-b border-[#2C0F27] pb-3 shrink-0">
              <div>
                <span className="text-[10px] text-[#E0F2FE] font-bold uppercase tracking-widest block">
                  Audit Trail
                </span>
                <h3 className="text-lg font-serif font-bold text-white">
                  Stock Movements: {historyModalItem.name}
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  SKU: <strong className="text-white font-mono">{historyModalItem.sku}</strong> • Current Stock: <strong className="text-emerald-400">{historyModalItem.currentStock} {historyModalItem.unit}</strong>
                </p>
              </div>
              <button
                onClick={() => setHistoryModalItem(null)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Movement Ledger List */}
            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {!historyModalItem.movements || historyModalItem.movements.length === 0 ? (
                <div className="py-12 text-center text-gray-400 space-y-2">
                  <History className="w-8 h-8 mx-auto text-gray-500" />
                  <p>No historical movements recorded yet.</p>
                  <p className="text-[11px]">Movements will be logged automatically on every restock, reduction, or adjustment.</p>
                </div>
              ) : (
                historyModalItem.movements.map((m, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-[#120516] border border-[#2C0F27] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          m.action === 'ADD' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                          m.action === 'INITIAL' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' :
                          m.action === 'DAMAGED' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                          m.action === 'TRANSFER' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                          'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}>
                          {m.action}
                        </span>
                        <span className="text-xs font-mono font-bold text-white">
                          {m.quantityChanged > 0 ? `+${m.quantityChanged}` : m.quantityChanged} {historyModalItem.unit}
                        </span>
                      </div>

                      <div className="text-[10px] text-gray-400 flex items-center gap-1 font-light">
                        <Clock className="w-3 h-3 text-[#C2185B]" />
                        <span>{new Date(m.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-200 font-light">
                      {m.reason}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-[#2C0F27]/60">
                      <span>Ledger Change: {m.previousStock} → <strong className="text-white">{m.newStock} {historyModalItem.unit}</strong></span>
                      <span>By: <strong className="text-gray-300">{m.performedBy || 'Platform Administrator'}</strong></span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-[#2C0F27] text-right shrink-0">
              <button
                type="button"
                onClick={() => setHistoryModalItem(null)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3: ADD / EDIT PRODUCT MODAL
          ======================================================== */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="biz-glass-panel w-full max-w-xl rounded-3xl border border-[#C2185B]/50 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-[#2C0F27] pb-3">
              <div>
                <span className="text-[10px] text-[#E0F2FE] font-bold uppercase tracking-widest block">
                  Catalog Management
                </span>
                <h3 className="text-lg font-serif font-bold text-white">
                  {editingItem ? `Edit Product: ${editingItem.name}` : 'Register New Inventory Product'}
                </h3>
              </div>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitProductForm} className="space-y-4 text-xs">
              
              {/* Product Name */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g. 24K Gold Micro-Exfoliating Scrub"
                  className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                />
              </div>

              {/* SKU & Brand Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={productForm.sku}
                    onChange={e => setProductForm({ ...productForm, sku: e.target.value.toUpperCase() })}
                    placeholder="RO-SKU-101"
                    className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={productForm.brand}
                    onChange={e => setProductForm({ ...productForm, brand: e.target.value })}
                    placeholder="Royal Elements"
                    className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
              </div>

              {/* Category & Supplier Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    value={productForm.category}
                    onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                    placeholder="Facial & Skin, Styling, Beard Care..."
                    className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Supplier / Vendor</label>
                  <input
                    type="text"
                    value={productForm.supplier}
                    onChange={e => setProductForm({ ...productForm, supplier: e.target.value })}
                    placeholder="DermaPro India, Luxury Barber Supplies..."
                    className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
              </div>

              {/* Unit Type & Pack Size Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Unit Type (tubs, jars, bottles, boxes)</label>
                  <input
                    type="text"
                    value={productForm.unit}
                    onChange={e => setProductForm({ ...productForm, unit: e.target.value })}
                    placeholder="tubs (500g), jars (100g), bottles (50ml)..."
                    className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Packaging Description</label>
                  <input
                    type="text"
                    value={productForm.packSize}
                    onChange={e => setProductForm({ ...productForm, packSize: e.target.value })}
                    placeholder="500g Glass Tub, 100 pcs foil box..."
                    className="w-full px-3.5 py-2.5 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
              </div>

              {/* Quantities Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#120516] border border-[#2C0F27]">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Opening / Available Stock *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.currentStock}
                    onChange={e => setProductForm({ ...productForm, currentStock: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full px-3.5 py-2 bg-black/40 border border-[#2C0F27] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Reorder Safety Level *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.minStockLevel}
                    onChange={e => setProductForm({ ...productForm, minStockLevel: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-full px-3.5 py-2 bg-black/40 border border-[#2C0F27] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
              </div>

              {/* Pricing Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#120516] border border-[#2C0F27]">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Cost Price (INR ₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.purchasePrice}
                    onChange={e => setProductForm({ ...productForm, purchasePrice: Math.max(0, parseFloat(e.target.value) || 0) })}
                    className="w-full px-3.5 py-2 bg-black/40 border border-[#2C0F27] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-semibold mb-1">Selling / Retail Price (INR ₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.sellingPrice}
                    onChange={e => setProductForm({ ...productForm, sellingPrice: Math.max(0, parseFloat(e.target.value) || 0) })}
                    className="w-full px-3.5 py-2 bg-black/40 border border-[#2C0F27] rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#C2185B]"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1">Storage / Usage Instructions</label>
                <textarea
                  rows={2}
                  value={productForm.notes}
                  onChange={e => setProductForm({ ...productForm, notes: e.target.value })}
                  placeholder="e.g. Store below 25C, used for VIP Gold Facials..."
                  className="w-full px-3.5 py-2 bg-[#120516] border border-[#2C0F27] rounded-xl text-xs text-white focus:outline-none focus:border-[#C2185B]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2C0F27]">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E63] via-[#C2185B] to-[#880E4F] text-white font-bold uppercase tracking-wider transition-all shadow-md hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Save Changes' : 'Register Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
