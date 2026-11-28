'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { formatCurrencyINR } from '@/lib/utils';
import { 
  Package, Plus, Search, AlertTriangle, CheckCircle2, 
  Trash2, Edit2, TrendingDown, RefreshCw, DollarSign, X
} from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  brand: string;
  sku: string;
  currentStock: number;
  minStockLevel: number;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  supplier: string;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

export default function CMSInventoryPage() {
  const toast = useToast();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: '',
    category: 'Hair Care',
    brand: 'Royal Elements',
    sku: '',
    currentStock: 10,
    minStockLevel: 5,
    unit: 'bottles (100ml)',
    purchasePrice: 300,
    sellingPrice: 650,
    supplier: 'Luxury Barber Supplies Pvt Ltd'
  });

  const fetchInventory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/inventory');
      const data = await res.json();
      if (data.success && Array.isArray(data.inventory)) {
        setItems(data.inventory);
      }
    } catch {
      toast.error('Network Error', 'Failed to retrieve inventory.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      name: '',
      category: 'Hair Care',
      brand: 'Royal Elements',
      sku: `RO-SKU-${Math.floor(100 + Math.random() * 900)}`,
      currentStock: 10,
      minStockLevel: 5,
      unit: 'bottles (100ml)',
      purchasePrice: 300,
      sellingPrice: 650,
      supplier: 'Luxury Barber Supplies Pvt Ltd'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      brand: item.brand,
      sku: item.sku,
      currentStock: item.currentStock,
      minStockLevel: item.minStockLevel,
      unit: item.unit,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      supplier: item.supplier
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.sku) {
      toast.validation('Required Fields', 'Product Name and SKU are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingItem) {
        // Edit existing
        const res = await fetch(`/api/inventory/${editingItem.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update item');

        toast.success('Updated', `${form.name} updated successfully.`);
      } else {
        // Create new
        const res = await fetch('/api/inventory', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create item');

        toast.success('Product Added', `${form.name} registered in salon inventory.`);
      }

      setIsModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      toast.error('Inventory Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');

      setItems(prev => prev.filter(i => i.id !== id));
      toast.success('Item Deleted', 'Stock item removed from database.');
    } catch (err: any) {
      toast.error('Delete Error', err.message);
    }
  };

  const handleStockAdjust = async (id: string, delta: number) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    const newStock = Math.max(0, item.currentStock + delta);

    try {
      await fetch(`/api/inventory/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentStock: newStock })
      });
      setItems(prev => prev.map(i => i.id === id ? {
        ...i,
        currentStock: newStock,
        status: newStock <= 0 ? 'OUT_OF_STOCK' : newStock <= i.minStockLevel ? 'LOW_STOCK' : 'IN_STOCK'
      } : i));
    } catch {
      toast.error('Adjustment Failed', 'Could not update stock levels');
    }
  };

  const filtered = items.filter(i => 
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.sku.toLowerCase().includes(search.toLowerCase()) ||
    i.category.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockCount = items.filter(i => i.currentStock <= i.minStockLevel).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-500" /> Salon Inventory & Stock Control
          </h1>
          <p className="text-neutral-500 text-sm mt-1">Track salon backbar consumables, retail styling products, and supplier reorders</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchInventory}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-white transition-colors"
            title="Refresh Stock"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      {/* Warning banner if low stock items */}
      {lowStockCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          <p className="text-xs text-amber-400 font-medium">
            Attention: <strong>{lowStockCount} items</strong> have reached or fallen below critical reorder threshold. Replenish from registered suppliers.
          </p>
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-3.5" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by product name, SKU or category..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#0D1214] border border-[#1A2426] rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Item & SKU</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Stock Level</th>
                <th className="px-6 py-4">Pricing</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-neutral-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" />
                    <span>Loading inventory ledger...</span>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-neutral-400">
                    No items found.
                  </td>
                </tr>
              ) : (
                filtered.map(item => (
                  <tr key={item.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-neutral-900 dark:text-white">{item.name}</div>
                      <div className="text-xs text-neutral-400 font-mono">{item.sku} • {item.brand}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-600 dark:text-neutral-300">
                      {item.category}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-neutral-900 dark:text-white text-sm">{item.currentStock}</span>
                        <span className="text-xs text-neutral-500">{item.unit}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <button
                          onClick={() => handleStockAdjust(item.id, -1)}
                          className="px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-bold"
                          title="Decrease 1"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => handleStockAdjust(item.id, 1)}
                          className="px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-bold"
                          title="Increase 1"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleStockAdjust(item.id, 5)}
                          className="px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-xs font-bold"
                          title="Restock +5"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="text-neutral-900 dark:text-white font-semibold">Sell: {formatCurrencyINR(item.sellingPrice)}</div>
                      <div className="text-neutral-500">Cost: {formatCurrencyINR(item.purchasePrice)}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-500 truncate max-w-[150px]">
                      {item.supplier}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-full inline-flex items-center gap-1 ${
                        item.status === 'IN_STOCK'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : item.status === 'LOW_STOCK'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                      }`}>
                        {item.status === 'IN_STOCK' ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 text-neutral-400 hover:text-white transition-colors"
                        title="Edit Item"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-rose-400 hover:text-rose-300 transition-colors"
                        title="Delete Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c1c1c] w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800 mb-4">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                {editingItem ? 'Edit Inventory Item' : 'Register New Salon Product'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Product Title</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Organic Argan Beard Elixir"
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={e => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Current Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={form.currentStock}
                    onChange={e => setForm({ ...form, currentStock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Reorder Alert Level</label>
                  <input
                    type="number"
                    min="1"
                    value={form.minStockLevel}
                    onChange={e => setForm({ ...form, minStockLevel: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Purchase Cost (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.purchasePrice}
                    onChange={e => setForm({ ...form, purchasePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Retail Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.sellingPrice}
                    onChange={e => setForm({ ...form, sellingPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Supplier Name</label>
                  <input
                    type="text"
                    value={form.supplier}
                    onChange={e => setForm({ ...form, supplier: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-xs disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
