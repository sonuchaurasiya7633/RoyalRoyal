import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { InventoryModel } from '@/models';

const SEED_INVENTORY = [
  {
    name: 'Organic Moroccan Argan Beard Oil',
    category: 'Beard Care',
    brand: 'Royal Elements',
    sku: 'RO-BRD-001',
    stockQuantity: 18,
    reorderThreshold: 5,
    unit: 'bottles (50ml)',
    unitCostINR: 350,
    unitPriceINR: 799,
    supplier: 'Luxury Barber Supplies Pvt Ltd',
    status: 'IN_STOCK'
  },
  {
    name: 'Activated Bamboo Charcoal Clay Mask',
    category: 'Facial & Skin',
    brand: 'PureCraft',
    sku: 'RO-FAC-002',
    stockQuantity: 3,
    reorderThreshold: 6,
    unit: 'tubs (500g)',
    unitCostINR: 600,
    unitPriceINR: 1299,
    supplier: 'DermaPro India',
    status: 'LOW_STOCK'
  },
  {
    name: 'Matte Clay High-Hold Hair Pomade',
    category: 'Styling',
    brand: 'BarberTech',
    sku: 'RO-STY-003',
    stockQuantity: 24,
    reorderThreshold: 8,
    unit: 'jars (100g)',
    unitCostINR: 280,
    unitPriceINR: 649,
    supplier: 'Luxury Barber Supplies Pvt Ltd',
    status: 'IN_STOCK'
  },
  {
    name: 'Single-Use Platinum Razor Blades',
    category: 'Consumables',
    brand: 'Feather Japan',
    sku: 'RO-BLD-004',
    stockQuantity: 4,
    reorderThreshold: 10,
    unit: 'boxes (100 pcs)',
    unitCostINR: 420,
    unitPriceINR: 0,
    supplier: 'Precision Cut Co.',
    status: 'LOW_STOCK'
  }
];

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'InventoryModel unavailable' }, { status: 500 });
    }

    let items = await InventoryModel.find({}).sort({ name: 1 }).lean();

    if (items.length === 0) {
      for (const s of SEED_INVENTORY) {
        await InventoryModel.create(s);
      }
      items = await InventoryModel.find({}).sort({ name: 1 }).lean();
    }

    const formatted = items.map(i => ({
      id: i._id.toString(),
      name: i.name,
      category: i.category,
      brand: i.brand || 'Royal Elements',
      sku: i.sku,
      currentStock: i.stockQuantity,
      minStockLevel: i.reorderThreshold,
      unit: i.unit || 'units',
      purchasePrice: i.unitCostINR,
      sellingPrice: i.unitPriceINR,
      supplier: i.supplier || '',
      status: i.status || (i.stockQuantity <= 0 ? 'OUT_OF_STOCK' : i.stockQuantity <= i.reorderThreshold ? 'LOW_STOCK' : 'IN_STOCK')
    }));

    return NextResponse.json({ success: true, count: formatted.length, inventory: formatted });
  } catch (err: any) {
    console.error('Error in GET /api/inventory:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, category, brand, sku, currentStock, minStockLevel, unit, purchasePrice, sellingPrice, supplier } = body;

    if (!name || !sku) {
      return NextResponse.json({ success: false, error: 'Product name and SKU are required' }, { status: 400 });
    }

    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const stock = Number(currentStock) || 0;
    const minStock = Number(minStockLevel) || 5;
    const status = stock <= 0 ? 'OUT_OF_STOCK' : stock <= minStock ? 'LOW_STOCK' : 'IN_STOCK';

    const created = await InventoryModel.create({
      name: name.trim(),
      category: category?.trim() || 'General',
      brand: brand?.trim() || 'Royal Elements',
      sku: sku.trim().toUpperCase(),
      stockQuantity: stock,
      reorderThreshold: minStock,
      unit: unit?.trim() || 'units',
      unitCostINR: Number(purchasePrice) || 0,
      unitPriceINR: Number(sellingPrice) || 0,
      supplier: supplier?.trim() || '',
      status
    });

    return NextResponse.json({
      success: true,
      item: {
        id: created._id.toString(),
        name: created.name,
        category: created.category,
        brand: created.brand,
        sku: created.sku,
        currentStock: created.stockQuantity,
        minStockLevel: created.reorderThreshold,
        unit: created.unit,
        purchasePrice: created.unitCostINR,
        sellingPrice: created.unitPriceINR,
        supplier: created.supplier,
        status: created.status
      }
    }, { status: 201 });
  } catch (err: any) {
    console.error('Error in POST /api/inventory:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
