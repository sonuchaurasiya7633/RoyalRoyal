import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, BookingModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';
import { sendStaffPushNotification } from '@/lib/firebaseAdmin';

/**
 * POST /api/cms/payments/confirm-manual
 * Authorized in-salon desk manual payment confirmation (Cash / Desk POS / QR Code)
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, paymentMethod = 'CASH', amount, collectedBy = 'Salon Reception' } = body;

    if (!bookingId) {
      return NextResponse.json({ success: false, message: 'Booking ID is required' }, { status: 400 });
    }

    await connectDB();

    const deskPaymentId = `pay_desk_${Date.now().toString(36).toUpperCase()}`;

    // 1. Update Booking
    if (BookingModel) {
      await BookingModel.findOneAndUpdate(
        { bookingId },
        {
          paymentStatus: 'PAID',
          paymentMethod: paymentMethod === 'DESK_UPI' ? 'DESK_UPI' : 'PAY_AT_SALON_PAID',
          razorpayPaymentId: deskPaymentId,
        }
      );
    }

    // 2. Persist in PaymentModel
    if (PaymentModel) {
      await PaymentModel.create({
        paymentId: deskPaymentId,
        bookingReference: bookingId,
        userId: 'salon-desk',
        amount: Number(amount) || 750,
        currency: 'INR',
        status: 'PAID',
        razorpayOrderId: `desk_order_${bookingId}`,
        razorpayPaymentId: deskPaymentId,
        paymentMethod: paymentMethod,
        receiptNumber: `rcpt_desk_${bookingId}`,
        rawWebhookData: { collectedBy, manualConfirmation: true, timestamp: new Date().toISOString() },
      });
    }

    // 3. Emit alert
    realtimeBus.emitBookingUpdate(bookingId, 'MANUAL_PAYMENT_CONFIRMED', {
      paymentStatus: 'PAID',
      method: paymentMethod,
    });

    sendStaffPushNotification(
      '💵 Desk Payment Received',
      `Booking ${bookingId} has been confirmed as paid at the salon desk (${paymentMethod}).`,
      { bookingId, url: '/cms/payments' }
    ).catch(() => {});

    return NextResponse.json({
      success: true,
      message: `Payment confirmed for ${bookingId} via ${paymentMethod}.`,
      paymentId: deskPaymentId,
    });
  } catch (error: any) {
    console.error('Error confirming manual payment:', error);
    return NextResponse.json({ success: false, message: error.message || 'Server error' }, { status: 500 });
  }
}
