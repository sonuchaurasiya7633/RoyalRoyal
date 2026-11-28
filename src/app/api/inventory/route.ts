import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { InventoryModel } from '@/models';

const SEED_INVENTORY_ITEMS = [
  {
    name: 'Activated Bamboo Charcoal Clay Mask',
    category: 'Facial & Skin',
    brand: 'Royal Elements',
    sku: 'RO-FAC-002',
    quantity: 14,
    stockQuantity: 14,
    minQuantity: 6,
    reorderThreshold: 6,
    unit: 'tubs (500g)',
    packSize: '500g Tub',
    costPrice: 600,
    unitCostINR: 600,
    sellingPrice: 1299,
    unitPriceINR: 1299,
    supplier: 'DermaPro India',
    status: 'IN_STOCK',
    lastUpdatedBy: 'Platform Administrator',
    notes: 'Premium detox mask for facial rituals',
    movements: [
      {
        action: 'INITIAL',
        quantityChanged: 14,
        previousStock: 0,
        newStock: 14,
        reason: 'Initial stock intake from DermaPro India',
        performedBy: 'Platform Administrator',
        timestamp: new Date()
      }
    ]
  },
  {
    name: 'Matte Clay High-Hold Hair Pomade',
    category: 'Styling',
    brand: 'Royal Elements',
    sku: 'RO-STY-003',
    quantity: 24,
    stockQuantity: 24,
    minQuantity: 8,
    reorderThreshold: 8,
    unit: 'jars (100g)',
    packSize: '100g Glass Jar',
    costPrice: 280,
    unitCostINR: 280,
    sellingPrice: 649,
    unitPriceINR: 649,
    supplier: 'Luxury Barber Supplies Pvt Ltd',
    status: 'IN_STOCK',
    lastUpdatedBy: 'Platform Administrator',
    notes: 'Matte finish with water-soluble formula',
    movements: [
      {
        action: 'INITIAL',
        quantityChanged: 24,
        previousStock: 0,
        newStock: 24,
        reason: 'Opening stock count',
        performedBy: 'Platform Administrator',
        timestamp: new Date()
      }
    ]
  },
  {
    name: 'Organic Moroccan Argan Beard Oil',
    category: 'Beard Care',
    brand: 'Royal Elements',
    sku: 'RO-BRD-001',
    quantity: 18,
    stockQuantity: 18,
    minQuantity: 5,
    reorderThreshold: 5,
    unit: 'bottles (50ml)',
    packSize: '50ml Dropper Bottle',
    costPrice: 350,
    unitCostINR: 350,
    sellingPrice: 799,
    unitPriceINR: 799,
    supplier: 'Luxury Barber Supplies Pvt Ltd',
    status: 'IN_STOCK',
    lastUpdatedBy: 'Platform Administrator',
    notes: 'Pure cold-pressed Moroccan argan oil',
    movements: [
      {
        action: 'INITIAL',
        quantityChanged: 18,
        previousStock: 0,
        newStock: 18,
        reason: 'Opening stock count',
        performedBy: 'Platform Administrator',
        timestamp: new Date()
      }
    ]
  },
  {
    name: 'Single-Use Platinum Razor Blades',
    category: 'Consumables',
    brand: 'Royal Elements',
    sku: 'RO-BLD-004',
    quantity: 4,
    stockQuantity: 4,
    minQuantity: 10,
    reorderThreshold: 10,
    unit: 'boxes (100 pcs)',
    packSize: 'Box of 100 Individual Foiled Blades',
    costPrice: 420,
    unitCostINR: 420,
    sellingPrice: 850,
    unitPriceINR: 850,
    supplier: 'Precision Cut Co.',
    status: 'LOW_STOCK',
    lastUpdatedBy: 'Platform Administrator',
    notes: 'Critical consumable - reorder needed immediately',
    movements: [
      {
        action: 'INITIAL',
        quantityChanged: 4,
        previousStock: 0,
        newStock: 4,
        reason: 'Batch received from Precision Cut Co.',
        performedBy: 'Platform Administrator',
        timestamp: new Date()
      }
    ]
  },
  {
    name: '24K Gold Micro-Exfoliating Scrub',
    category: 'Facial & Skin',
    brand: 'Royal Elements',
    sku: 'RO-GLD-005',
    quantity: 8,
    stockQuantity: 8,
    minQuantity: 4,
    reorderThreshold: 4,
    unit: 'jars (250g)',
    packSize: '250g Luxury Jar',
    costPrice: 850,
    unitCostINR: 850,
    sellingPrice: 1850,
    unitPriceINR: 1850,
    supplier: 'DermaPro India',
    status: 'IN_STOCK',
    lastUpdatedBy: 'Platform Administrator',
    notes: 'Used in 24K Gold Radiance Facial Rituals',
    movements: [
      {
        action: 'INITIAL',
        quantityChanged: 8,
        previousStock: 0,
        newStock: 8,
        reason: 'Salon treatment stock allotment',
        performedBy: 'Platform Administrator',
        timestamp: new Date()
      }
    ]
  },
  {
    name: 'Tea Tree Antiseptic Aftershave Tonic',
    category: 'Shaving & Beard',
    brand: 'Royal Elements',
    sku: 'RO-SHV-006',
    quantity: 0,
    stockQuantity: 0,
    minQuantity: 5,
    reorderThreshold: 5,
    unit: 'bottles (250ml)',
    packSize: '250ml Amber Bottle',
    costPrice: 220,
    unitCostINR: 220,
    sellingPrice: 499,
    unitPriceINR: 499,
    supplier: 'Luxury Barber Supplies Pvt Ltd',
    status: 'OUT_OF_STOCK',
    lastUpdatedBy: 'Platform Administrator',
    notes: 'Awaiting PO delivery from supplier',
    movements: [
      {
        action: 'INITIAL',
        quantityChanged: 0,
        previousStock: 0,
        newStock: 0,
        reason: 'Item registered, awaiting supplier dispatch',
        performedBy: 'Platform Administrator',
        timestamp: new Date()
      }
    ]
  }
];

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'Database model unavailable' }, { status: 500 });
    }

    let items = await InventoryModel.find({}).sort({ updatedAt: -1, name: 1 }).lean();

    // Check if items are missing or corrupted with NaN/undefined values from previous schema bug
    const hasCorruptedData = items.length > 0 && items.some((i: any) => 
      i.costPrice === undefined || i.sellingPrice === undefined || 
      isNaN(Number(i.quantity ?? i.stockQuantity)) ||
      (i.quantity === 0 && i.stockQuantity === undefined && i.costPrice === 0)
    );

    if (items.length === 0 || hasCorruptedData) {
      // Clean up legacy corrupted documents and seed with accurate real data
      if (hasCorruptedData) {
        await InventoryModel.deleteMany({});
      }
      for (const item of SEED_INVENTORY_ITEMS) {
        await InventoryModel.create(item);
      }
      items = await InventoryModel.find({}).sort({ updatedAt: -1, name: 1 }).lean();
    }

    // Format all items with strictly validated numbers — GUARANTEED zero NaN values!
    const formatted = items.map((i: any) => {
      const stock = Number(i.quantity ?? i.stockQuantity ?? 0);
      const minStock = Number(i.minQuantity ?? i.reorderThreshold ?? 5);
      const cost = Number(i.costPrice ?? i.unitCostINR ?? 0);
      const sell = Number(i.sellingPrice ?? i.unitPriceINR ?? 0);

      const calculatedStatus = 
        stock <= 0 ? 'OUT_OF_STOCK' : 
        stock <= minStock ? 'LOW_STOCK' : 'IN_STOCK';

      return {
        id: i._id.toString(),
        name: i.name || 'Unnamed Product',
        category: i.category || 'General',
        brand: i.brand || 'Royal Elements',
        sku: (i.sku || 'RO-SKU-000').toUpperCase(),
        currentStock: isNaN(stock) ? 0 : stock,
        minStockLevel: isNaN(minStock) ? 5 : minStock,
        unit: i.unit || 'units',
        packSize: i.packSize || 'Standard',
        purchasePrice: isNaN(cost) ? 0 : cost,
        sellingPrice: isNaN(sell) ? 0 : sell,
        supplier: i.supplier || 'Standard Salon Supplier',
        status: i.status || calculatedStatus,
        lastUpdatedBy: i.lastUpdatedBy || 'Platform Administrator',
        notes: i.notes || '',
        updatedAt: i.updatedAt || new Date().toISOString(),
        movements: Array.isArray(i.movements) ? i.movements : []
      };
    });

    // Compute live summary statistics
    const totalItems = formatted.length;
    const inStockCount = formatted.filter(i => i.status === 'IN_STOCK').length;
    const lowStockCount = formatted.filter(i => i.status === 'LOW_STOCK').length;
    const outOfStockCount = formatted.filter(i => i.status === 'OUT_OF_STOCK').length;
    const totalCostValue = formatted.reduce((acc, i) => acc + (i.currentStock * i.purchasePrice), 0);
    const totalRetailValue = formatted.reduce((acc, i) => acc + (i.currentStock * i.sellingPrice), 0);

    // Extract all recent movements across products
    const recentMovements: any[] = [];
    formatted.forEach(item => {
      if (item.movements && item.movements.length > 0) {
        item.movements.forEach((m: any) => {
          recentMovements.push({
            ...m,
            itemId: item.id,
            itemName: item.name,
            sku: item.sku,
            unit: item.unit
          });
        });
      }
    });
    recentMovements.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json({
      success: true,
      count: totalItems,
      inventory: formatted,
      summary: {
        totalItems,
        inStockCount,
        lowStockCount,
        outOfStockCount,
        totalCostValue,
        totalRetailValue,
        recentMovements: recentMovements.slice(0, 10)
      }
    });
  } catch (err: any) {
    console.error('Error in GET /api/inventory:', err);
    return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      name, category, brand, sku, currentStock, minStockLevel, 
      unit, packSize, purchasePrice, sellingPrice, supplier, notes, performedBy 
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: 'Product name is required.' }, { status: 400 });
    }
    if (!sku || !sku.trim()) {
      return NextResponse.json({ success: false, error: 'Product SKU is required.' }, { status: 400 });
    }

    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'Database model unavailable' }, { status: 500 });
    }

    const cleanSku = sku.trim().toUpperCase();

    // Check if SKU already exists
    const existing = await InventoryModel.findOne({ sku: cleanSku }).lean();
    if (existing) {
      return NextResponse.json({ success: false, error: `SKU "${cleanSku}" is already registered.` }, { status: 409 });
    }

    const stock = Math.max(0, Number(currentStock) || 0);
    const minStock = Math.max(0, Number(minStockLevel) || 5);
    const cost = Math.max(0, Number(purchasePrice) || 0);
    const sell = Math.max(0, Number(sellingPrice) || 0);
    const userWhoAdded = performedBy || 'Platform Administrator';

    const status = stock <= 0 ? 'OUT_OF_STOCK' : stock <= minStock ? 'LOW_STOCK' : 'IN_STOCK';

    const created = await InventoryModel.create({
      name: name.trim(),
      category: category?.trim() || 'General',
      brand: brand?.trim() || 'Royal Elements',
      sku: cleanSku,
      quantity: stock,
      stockQuantity: stock,
      minQuantity: minStock,
      reorderThreshold: minStock,
      unit: unit?.trim() || 'pcs',
      packSize: packSize?.trim() || 'Standard',
      costPrice: cost,
      unitCostINR: cost,
      sellingPrice: sell,
      unitPriceINR: sell,
      supplier: supplier?.trim() || 'Standard Salon Supplier',
      status,
      lastUpdatedBy: userWhoAdded,
      notes: notes?.trim() || '',
      movements: [
        {
          action: 'INITIAL',
          quantityChanged: stock,
          previousStock: 0,
          newStock: stock,
          reason: 'Initial product registration in inventory ledger',
          performedBy: userWhoAdded,
          timestamp: new Date()
        }
      ]
    });

    return NextResponse.json({
      success: true,
      item: {
        id: created._id.toString(),
        name: created.name,
        category: created.category,
        brand: created.brand,
        sku: created.sku,
        currentStock: created.quantity,
        minStockLevel: created.minQuantity,
        unit: created.unit,
        packSize: created.packSize,
        purchasePrice: created.costPrice,
        sellingPrice: created.sellingPrice,
        supplier: created.supplier,
        status: created.status,
        lastUpdatedBy: created.lastUpdatedBy,
        updatedAt: created.updatedAt,
        movements: created.movements
      }
    }, { status: 201 });
  } catch (err: any) {
    console.error('Error in POST /api/inventory:', err);
    return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}
