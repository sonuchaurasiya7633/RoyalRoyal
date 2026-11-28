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

    const updateFields: any = {};
    if (body.name !== undefined) updateFields.name = body.name.trim();
    if (body.category !== undefined) updateFields.category = body.category.trim();
    if (body.brand !== undefined) updateFields.brand = body.brand.trim();
    if (body.currentStock !== undefined) {
      updateFields.stockQuantity = Number(body.currentStock);
      const min = body.minStockLevel !== undefined ? Number(body.minStockLevel) : 5;
      updateFields.status = updateFields.stockQuantity <= 0 ? 'OUT_OF_STOCK' : updateFields.stockQuantity <= min ? 'LOW_STOCK' : 'IN_STOCK';
    }
    if (body.minStockLevel !== undefined) updateFields.reorderThreshold = Number(body.minStockLevel);
    if (body.unit !== undefined) updateFields.unit = body.unit.trim();
    if (body.purchasePrice !== undefined) updateFields.unitCostINR = Number(body.purchasePrice);
    if (body.sellingPrice !== undefined) updateFields.unitPriceINR = Number(body.sellingPrice);
    if (body.supplier !== undefined) updateFields.supplier = body.supplier.trim();

    const updated = await InventoryModel.findByIdAndUpdate(id, { $set: updateFields }, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Inventory item not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, item: updated });
  } catch (err: any) {
    console.error('Error in PATCH /api/inventory/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    await connectDB();
    if (!InventoryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    await InventoryModel.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Item deleted' });
  } catch (err: any) {
    console.error('Error in DELETE /api/inventory/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
