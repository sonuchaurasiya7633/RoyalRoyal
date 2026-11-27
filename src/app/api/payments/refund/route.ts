import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { RefundModel, PaymentModel, BookingModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { paymentId, bookingId, amount, reason } = body;

    if (!paymentId || !amount) {
      return NextResponse.json({ error: 'Payment ID and amount are required' }, { status: 400 });
    }

    await connectDB();

    const refundId = `ref_${Date.now().toString().slice(-6)}`;

    if (RefundModel) {
      await RefundModel.create({
        refundId,
        paymentId,
        bookingId: bookingId || 'N/A',
        amount: Number(amount),
        reason: reason || 'Customer requested cancellation',
        status: 'PROCESSED'
      });
    }

    if (BookingModel && bookingId) {
      await BookingModel.findOneAndUpdate(
        { bookingId },
        { status: 'CANCELLED', paymentStatus: 'REFUNDED' }
      );
      realtimeBus.emitBookingUpdate(bookingId, 'CANCELLED');
    }

    return NextResponse.json({
      success: true,
      refundId,
      status: 'PROCESSED',
      message: 'Refund successfully initiated and logged.'
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Refund initiation failed' }, { status: 500 });
  }
}
