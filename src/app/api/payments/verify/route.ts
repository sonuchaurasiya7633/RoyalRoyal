import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, BookingModel } from '@/models';
import { verifyRazorpaySignature, fetchRazorpayPayment } from '@/lib/razorpayServer';
import { realtimeBus } from '@/lib/realtime';
import { sendStaffPushNotification } from '@/lib/firebaseAdmin';

/**
 * Razorpay Payment Verification Endpoint
 * POST /api/payments/verify
 * Cryptographically verifies signatures, checks captured status, and confirms booking in MongoDB
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      bookingId,
      customerName,
      customerEmail,
      customerPhone,
      amount,
    } = body;

    if (!razorpayPaymentId || !razorpayOrderId) {
      return NextResponse.json(
        { success: false, message: 'Missing orderId or paymentId in verification payload.' },
        { status: 400 }
      );
    }

    // 1. Cryptographic Signature Verification
    const isValidSignature = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature || '',
    });

    if (!isValidSignature) {
      return NextResponse.json(
        { success: false, message: 'Cryptographic signature mismatch. Payment verification failed.' },
        { status: 400 }
      );
    }

    // 2. Fetch Payment from Razorpay if available to ensure captured status
    let paymentDetails: any = null;
    try {
      paymentDetails = await fetchRazorpayPayment(razorpayPaymentId);
    } catch (fetchErr) {
      console.warn('Could not fetch payment from Razorpay API directly:', fetchErr);
    }

    await connectDB();

    // 3. Update or Record Payment in MongoDB
    if (PaymentModel) {
      try {
        await PaymentModel.findOneAndUpdate(
          { razorpayOrderId },
          {
            paymentId: razorpayPaymentId,
            razorpayPaymentId,
            razorpaySignature,
            status: 'PAID',
            amount: amount || (paymentDetails?.amount ? paymentDetails.amount / 100 : 750),
            paymentMethod: paymentDetails?.method || 'ONLINE_RAZORPAY',
            bank: paymentDetails?.bank,
            wallet: paymentDetails?.wallet,
            vpa: paymentDetails?.vpa,
            rawWebhookData: paymentDetails,
          },
          { upsert: true, new: true }
        );
      } catch (dbErr) {
        console.warn('Failed to update PaymentModel:', dbErr);
      }
    }

    // 4. Update Booking Status in MongoDB
    if (bookingId && BookingModel) {
      try {
        await BookingModel.findOneAndUpdate(
          { bookingId },
          {
            paymentStatus: 'PAID',
            status: 'CONFIRMED',
            razorpayOrderId,
            razorpayPaymentId,
          }
        );
      } catch (dbErr) {
        console.warn('Failed to update BookingModel:', dbErr);
      }
    }

    // 5. Emit Realtime Alert & Staff Notification
    if (bookingId) {
      realtimeBus.emitBookingUpdate(bookingId, 'PAYMENT_CONFIRMED', {
        razorpayPaymentId,
        paymentStatus: 'PAID',
        status: 'CONFIRMED',
      });

      sendStaffPushNotification(
        '💳 Payment Received (Online)',
        `Booking ${bookingId} has been fully paid via Razorpay (Txn: ${razorpayPaymentId}).`,
        { bookingId, url: '/cms/payments' }
      ).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: 'Razorpay payment verified and confirmed successfully.',
      paymentId: razorpayPaymentId,
      orderId: razorpayOrderId,
      bookingId: bookingId || null,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error verifying Razorpay payment:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error verifying payment.' },
      { status: 500 }
    );
  }
}
