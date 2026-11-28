import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { InventoryModel } from '@/models';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();

    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const item = await InventoryModel.findById(id);
    if (!item) {
      return NextResponse.json({ success: false, error: 'Inventory item not found' }, { status: 404 });
    }

    const actor = body.performedBy || 'Platform Administrator';
    const currentStock = Number(item.quantity ?? item.stockQuantity ?? 0);
    const minThreshold = Number(item.minQuantity ?? item.reorderThreshold ?? 5);

    // 1. Check if this is a dedicated Stock Movement Action
    if (body.stockAction) {
      const actionType = body.stockAction; // 'ADD' | 'REDUCE' | 'ADJUST' | 'TRANSFER' | 'DAMAGED'
      const amount = Math.abs(Number(body.amount) || 0);
      const reason = body.reason?.trim() || `Routine stock ${actionType.toLowerCase()}`;

      let newStock = currentStock;

      if (actionType === 'ADD') {
        newStock = currentStock + amount;
      } else if (actionType === 'REDUCE' || actionType === 'TRANSFER' || actionType === 'DAMAGED') {
        // Prevent negative stock
        newStock = Math.max(0, currentStock - amount);
      } else if (actionType === 'ADJUST') {
        newStock = Math.max(0, Number(body.newExactStock ?? body.amount ?? currentStock));
      }

      const quantityChanged = newStock - currentStock;

      const newStatus = 
        newStock <= 0 ? 'OUT_OF_STOCK' : 
        newStock <= minThreshold ? 'LOW_STOCK' : 'IN_STOCK';

      item.quantity = newStock;
      item.stockQuantity = newStock;
      item.status = newStatus;
      item.lastUpdatedBy = actor;

      if (!Array.isArray(item.movements)) {
        item.movements = [];
      }

      item.movements.unshift({
        action: actionType,
        quantityChanged,
        previousStock: currentStock,
        newStock,
        reason,
        performedBy: actor,
        timestamp: new Date()
      });

      // Keep last 50 movements per item to preserve storage
      if (item.movements.length > 50) {
        item.movements = item.movements.slice(0, 50);
      }

      await item.save();

      return NextResponse.json({
        success: true,
        message: `Stock updated successfully (${actionType}: ${quantityChanged >= 0 ? '+' : ''}${quantityChanged})`,
        item: {
          id: item._id.toString(),
          name: item.name,
          category: item.category,
          brand: item.brand,
          sku: item.sku,
          currentStock: item.quantity,
          minStockLevel: item.minQuantity,
          unit: item.unit,
          packSize: item.packSize,
          purchasePrice: item.costPrice,
          sellingPrice: item.sellingPrice,
          supplier: item.supplier,
          status: item.status,
          lastUpdatedBy: item.lastUpdatedBy,
          updatedAt: item.updatedAt,
          movements: item.movements
        }
      });
    }

    // 2. Standard Product Field Edits
    if (body.name !== undefined) item.name = body.name.trim();
    if (body.category !== undefined) item.category = body.category.trim();
    if (body.brand !== undefined) item.brand = body.brand.trim();
    if (body.sku !== undefined) item.sku = body.sku.trim().toUpperCase();
    if (body.unit !== undefined) item.unit = body.unit.trim();
    if (body.packSize !== undefined) item.packSize = body.packSize.trim();
    if (body.supplier !== undefined) item.supplier = body.supplier.trim();
    if (body.notes !== undefined) item.notes = body.notes.trim();

    if (body.purchasePrice !== undefined) {
      const cost = Math.max(0, Number(body.purchasePrice) || 0);
      item.costPrice = cost;
      item.unitCostINR = cost;
    }

    if (body.sellingPrice !== undefined) {
      const sell = Math.max(0, Number(body.sellingPrice) || 0);
      item.sellingPrice = sell;
      item.unitPriceINR = sell;
    }

    if (body.minStockLevel !== undefined) {
      const minStock = Math.max(0, Number(body.minStockLevel) || 5);
      item.minQuantity = minStock;
      item.reorderThreshold = minStock;
    }

    if (body.currentStock !== undefined) {
      const updatedStock = Math.max(0, Number(body.currentStock) || 0);
      if (updatedStock !== currentStock) {
        if (!Array.isArray(item.movements)) item.movements = [];
        item.movements.unshift({
          action: 'ADJUST',
          quantityChanged: updatedStock - currentStock,
          previousStock: currentStock,
          newStock: updatedStock,
          reason: body.adjustmentReason || 'Direct stock value edit',
          performedBy: actor,
          timestamp: new Date()
        });
      }
      item.quantity = updatedStock;
      item.stockQuantity = updatedStock;
    }

    // Recalculate status
    const finalStock = Number(item.quantity || 0);
    const finalMin = Number(item.minQuantity || 5);
    item.status = 
      finalStock <= 0 ? 'OUT_OF_STOCK' : 
      finalStock <= finalMin ? 'LOW_STOCK' : 'IN_STOCK';

    item.lastUpdatedBy = actor;

    await item.save();

    return NextResponse.json({
      success: true,
      message: 'Product details updated successfully.',
      item: {
        id: item._id.toString(),
        name: item.name,
        category: item.category,
        brand: item.brand,
        sku: item.sku,
        currentStock: item.quantity,
        minStockLevel: item.minQuantity,
        unit: item.unit,
        packSize: item.packSize,
        purchasePrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        supplier: item.supplier,
        status: item.status,
        lastUpdatedBy: item.lastUpdatedBy,
        updatedAt: item.updatedAt,
        movements: item.movements
      }
    });
  } catch (err: any) {
    console.error('Error in PATCH /api/inventory/[id]:', err);
    return NextResponse.json({ success: false, error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const deleted = await InventoryModel.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Item deleted from inventory ledger.' });
  } catch (err: any) {
    console.error('Error in DELETE /api/inventory/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
