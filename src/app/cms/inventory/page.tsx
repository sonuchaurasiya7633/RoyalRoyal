'use client';

import React, { useState } from 'react';
import { 
  Package, Plus, Search, AlertTriangle, CheckCircle2, 
  Trash2, Edit2, TrendingDown, RefreshCw, DollarSign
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
}

export default function CMSInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([
    {
      id: 'inv_01',
      name: 'Organic Moroccan Argan Beard Oil',
      category: 'Beard Care',
      brand: 'Royal Elements',
      sku: 'RO-BRD-001',
      currentStock: 18,
      minStockLevel: 5,
      unit: 'bottles (50ml)',
      purchasePrice: 350,
      sellingPrice: 799,
      supplier: 'Luxury Barber Supplies Pvt Ltd'
    },
    {
      id: 'inv_02',
      name: 'Activated Bamboo Charcoal Clay Mask',
      category: 'Facial & Skin',
      brand: 'PureCraft',
      sku: 'RO-FAC-002',
      currentStock: 3,
      minStockLevel: 6,
      unit: 'tubs (500g)',
      purchasePrice: 600,
      sellingPrice: 1299,
      supplier: 'DermaPro India'
    },
    {
      id: 'inv_03',
      name: 'Matte Clay High-Hold Hair Pomade',
      category: 'Styling',
      brand: 'BarberTech',
      sku: 'RO-STY-003',
      currentStock: 24,
      minStockLevel: 8,
      unit: 'jars (100g)',
      purchasePrice: 280,
      sellingPrice: 649,
      supplier: 'Luxury Barber Supplies Pvt Ltd'
    },
    {
      id: 'inv_04',
      name: 'Single-Use Platinum Razor Blades',
      category: 'Consumables',
      brand: 'Feather Japan',
      sku: 'RO-BLD-004',
      currentStock: 4,
      minStockLevel: 10,
      unit: 'boxes (100 pcs)',
      purchasePrice: 420,
      sellingPrice: 0,
      supplier: 'Precision Cut Co.'
    }
  ]);

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load from MongoDB / LocalStorage
  React.useEffect(() => {
    try {
      const cached = localStorage.getItem('rr_cms_inventory');
      if (cached) setItems(JSON.parse(cached));
    } catch (e) {}

    fetch('/api/cms/content?key=rr_cms_inventory')
      .then(res => res.json())
      .then(resData => {
        if (resData.success && resData.data && Array.isArray(resData.data)) {
          setItems(resData.data);
          try {
            localStorage.setItem('rr_cms_inventory', JSON.stringify(resData.data));
          } catch (e) {}
        }
      })
      .catch(() => {});
  }, []);

  const persistInventory = (updated: InventoryItem[]) => {
    setItems(updated);
    try {
      localStorage.setItem('rr_cms_inventory', JSON.stringify(updated));
    } catch (e) {}

    fetch('/api/cms/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: 'rr_cms_inventory',
        data: updated,
        value: updated,
        updatedBy: 'CMS_ADMIN'
      })
    }).catch(() => {});
  };

  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Styling',
    brand: '',
    sku: '',
    currentStock: 10,
    minStockLevel: 5,
    unit: 'units',
    purchasePrice: 200,
    sellingPrice: 450,
    supplier: 'Main Supplier'
  });

  const lowStockItems = items.filter(i => i.currentStock <= i.minStockLevel);

  const filtered = items.filter(i => 
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.sku.toLowerCase().includes(search.toLowerCase()) ||
    i.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdjustStock = (id: string, delta: number) => {
    const updated = items.map(i => {
      if (i.id === id) {
        return { ...i, currentStock: Math.max(0, i.currentStock + delta) };
      }
      return i;
    });
    persistInventory(updated);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name) return;

    const created: InventoryItem = {
      id: `inv_${Date.now().toString().slice(-4)}`,
      ...newItem,
      sku: newItem.sku || `SKU-${Date.now().toString().slice(-4)}`
    };

    const updated = [created, ...items];
    persistInventory(updated);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#161616] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-500" /> Salon Inventory & Consumables
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Track salon products, grooming clays, single-use blades, suppliers and low-stock alerts
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold rounded-xl text-sm transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product / Stock
        </button>
      </div>

      {/* Low Stock Warning Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-xl flex items-center justify-between gap-4 text-xs text-rose-600 dark:text-rose-400">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>Low Stock Alert: <strong>{lowStockItems.length} product(s)</strong> are below minimum threshold. Please reorder from suppliers.</span>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-[#161616] p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-neutral-400" />
        <input
          type="text"
          placeholder="Search by product name, SKU or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-transparent border-none text-sm text-neutral-900 dark:text-white focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#161616] rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Product Details</th>
                <th className="px-6 py-4">SKU & Category</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Cost / Retail</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4 text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/60">
              {filtered.map(item => {
                const isLow = item.currentStock <= item.minStockLevel;

                return (
                  <tr key={item.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-neutral-900 dark:text-white">{item.name}</div>
                      <div className="text-xs text-neutral-400">{item.brand}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-neutral-700 dark:text-neutral-300">{item.sku}</div>
                      <div className="text-xs text-amber-600 dark:text-amber-400">{item.category}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-base font-bold ${isLow ? 'text-rose-500' : 'text-neutral-900 dark:text-white'}`}>
                          {item.currentStock}
                        </span>
                        <span className="text-xs text-neutral-400">{item.unit}</span>
                      </div>
                      {isLow && (
                        <span className="text-[10px] text-rose-500 font-bold block mt-0.5">Below Min ({item.minStockLevel})</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div>Buy: ₹{item.purchasePrice}</div>
                      <div className="font-semibold text-neutral-900 dark:text-white">Sell: ₹{item.sellingPrice}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-500">
                      {item.supplier}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-lg">
                        <button
                          onClick={() => handleAdjustStock(item.id, -1)}
                          className="w-6 h-6 rounded bg-neutral-200 dark:bg-neutral-700 font-bold text-xs hover:bg-rose-500 hover:text-white transition-colors"
                        >
                          -
                        </button>
                        <button
                          onClick={() => handleAdjustStock(item.id, +1)}
                          className="w-6 h-6 rounded bg-neutral-200 dark:bg-neutral-700 font-bold text-xs hover:bg-emerald-500 hover:text-white transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
