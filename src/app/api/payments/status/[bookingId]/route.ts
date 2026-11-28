import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, BookingModel } from '@/models';

/**
 * GET /api/payments/status/[bookingId]
 * Retrieves comprehensive payment, booking, and transaction status
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;

    if (!bookingId) {
      return NextResponse.json(
        { success: false, message: 'Booking ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    let booking = null;
    let payment = null;

    if (BookingModel) {
      booking = await BookingModel.findOne({ bookingId }).lean();
    }

    if (PaymentModel) {
      payment = await PaymentModel.findOne({
        $or: [
          { bookingReference: bookingId },
          { razorpayOrderId: booking?.razorpayOrderId },
          { paymentId: booking?.razorpayPaymentId },
        ],
      }).sort({ createdAt: -1 }).lean();
    }

    if (!booking && !payment) {
      return NextResponse.json(
        { success: false, message: 'No payment or booking record found for this identifier' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      bookingId,
      status: payment?.status || (booking?.paymentStatus === 'PAID' ? 'PAID' : 'PENDING'),
      paymentMethod: payment?.paymentMethod || booking?.paymentMethod || 'PAY_AT_SALON',
      amount: payment?.amount || booking?.price || booking?.totalAmount || 0,
      currency: payment?.currency || 'INR',
      razorpayOrderId: payment?.razorpayOrderId || booking?.razorpayOrderId || null,
      razorpayPaymentId: payment?.razorpayPaymentId || booking?.razorpayPaymentId || null,
      customerName: booking?.customerName || null,
      scheduledDate: booking?.date || booking?.scheduledDate || null,
      timeSlot: booking?.time || booking?.timeSlot || null,
      updatedAt: payment?.updatedAt || booking?.updatedAt || new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error in /api/payments/status/[bookingId]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error retrieving payment status' },
      { status: 500 }
    );
  }
}
