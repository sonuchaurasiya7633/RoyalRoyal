import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { EnquiryModel } from '@/models';
import mongoose from 'mongoose';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { status } = body;

    await connectDB();
    if (!EnquiryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { _id: id };
    const updated = await EnquiryModel.findByIdAndUpdate(id, { $set: { status } }, { new: true });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Enquiry not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, enquiry: updated });
  } catch (err: any) {
    console.error('Error in PATCH /api/enquiries/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    await connectDB();
    if (!EnquiryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    await EnquiryModel.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Enquiry deleted' });
  } catch (err: any) {
    console.error('Error in DELETE /api/enquiries/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
