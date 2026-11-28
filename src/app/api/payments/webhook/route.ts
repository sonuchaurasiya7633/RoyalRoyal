import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, BookingModel, RefundModel } from '@/models';
import { verifyWebhookSignature } from '@/lib/razorpayServer';
import { realtimeBus } from '@/lib/realtime';
import { sendStaffPushNotification } from '@/lib/firebaseAdmin';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    // 1. Verify Raw Body Webhook Signature
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      console.warn('Unauthorized webhook signature attempt on /api/payments/webhook');
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const paymentEntity = payload.payload?.payment?.entity;
    const orderEntity = payload.payload?.order?.entity;
    const refundEntity = payload.payload?.refund?.entity;

    await connectDB();

    // 2. Handle Event: payment.captured or order.paid
    if (event === 'payment.captured' || event === 'order.paid') {
      const paymentId = paymentEntity?.id || orderEntity?.id;
      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const bookingId = paymentEntity?.notes?.bookingReference || paymentEntity?.notes?.bookingId || orderEntity?.notes?.bookingReference;

      if (PaymentModel && paymentId) {
        // Idempotency check: if payment already recorded as PAID, avoid duplicate alerts
        const existing = await PaymentModel.findOne({ razorpayPaymentId: paymentId });
        if (existing && existing.status === 'PAID') {
          return NextResponse.json({ status: 'ok', message: 'Already processed' });
        }

        await PaymentModel.findOneAndUpdate(
          { razorpayOrderId: orderId },
          {
            paymentId,
            razorpayPaymentId: paymentId,
            bookingReference: bookingId || 'N/A',
            amount: (paymentEntity?.amount || orderEntity?.amount || 0) / 100,
            currency: paymentEntity?.currency || 'INR',
            status: 'PAID',
            paymentMethod: paymentEntity?.method || 'ONLINE_RAZORPAY',
            bank: paymentEntity?.bank,
            wallet: paymentEntity?.wallet,
            vpa: paymentEntity?.vpa,
            rawWebhookData: payload,
          },
          { upsert: true, new: true }
        );
      }

      if (bookingId && BookingModel) {
        await BookingModel.findOneAndUpdate(
          { bookingId },
          {
            status: 'CONFIRMED',
            paymentStatus: 'PAID',
            razorpayPaymentId: paymentId,
            razorpayOrderId: orderId,
          }
        );
        realtimeBus.emitBookingUpdate(bookingId, 'PAYMENT_CAPTURED');
      }
    }

    // 3. Handle Event: payment.failed
    else if (event === 'payment.failed') {
      const paymentId = paymentEntity?.id;
      const orderId = paymentEntity?.order_id;
      const bookingId = paymentEntity?.notes?.bookingReference || paymentEntity?.notes?.bookingId;

      if (PaymentModel && orderId) {
        await PaymentModel.findOneAndUpdate(
          { razorpayOrderId: orderId },
          {
            paymentId: paymentId || `failed_${Date.now()}`,
            status: 'FAILED',
            rawWebhookData: payload,
          },
          { upsert: true }
        );
      }

      if (bookingId && BookingModel) {
        await BookingModel.findOneAndUpdate(
          { bookingId },
          { paymentStatus: 'FAILED' }
        );
        realtimeBus.emitBookingUpdate(bookingId, 'PAYMENT_FAILED');
      }
    }

    // 4. Handle Event: refund.processed
    else if (event === 'refund.processed') {
      const refundId = refundEntity?.id;
      const paymentId = refundEntity?.payment_id;

      if (RefundModel && refundId) {
        await RefundModel.findOneAndUpdate(
          { razorpayRefundId: refundId },
          {
            status: 'PROCESSED',
            amount: (refundEntity?.amount || 0) / 100,
            paymentId,
          },
          { upsert: true }
        );
      }

      if (PaymentModel && paymentId) {
        const updatedPayment = await PaymentModel.findOneAndUpdate(
          { razorpayPaymentId: paymentId },
          { status: 'REFUNDED' },
          { new: true }
        );

        if (updatedPayment?.bookingReference && BookingModel) {
          await BookingModel.findOneAndUpdate(
            { bookingId: updatedPayment.bookingReference },
            { paymentStatus: 'REFUNDED', status: 'CANCELLED' }
          );
          realtimeBus.emitBookingUpdate(updatedPayment.bookingReference, 'REFUND_PROCESSED');
        }
      }
    }

    // 5. Handle Event: refund.failed
    else if (event === 'refund.failed') {
      const refundId = refundEntity?.id;
      if (RefundModel && refundId) {
        await RefundModel.findOneAndUpdate(
          { razorpayRefundId: refundId },
          { status: 'FAILED' }
        );
      }
    }

    return NextResponse.json({ status: 'ok', received: true, event });
  } catch (error: any) {
    console.error('Error handling Razorpay webhook:', error);
    return NextResponse.json({ error: error.message || 'Webhook processing failed' }, { status: 500 });
  }
}
