import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, BookingModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';

export async function POST(req: NextRequest) {
  try {
    const bodyText = await req.text();
    const signature = req.headers.get('x-razorpay-signature');
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'dev_webhook_secret_key';

    if (signature && process.env.RAZORPAY_WEBHOOK_SECRET) {
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(bodyText)
        .digest('hex');

      if (expectedSignature !== signature) {
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    const payload = JSON.parse(bodyText);
    const event = payload.event;

    await connectDB();

    if (event === 'payment.captured') {
      const paymentEntity = payload.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const bookingId = paymentEntity?.notes?.bookingId;

      if (PaymentModel && paymentEntity) {
        await PaymentModel.create({
          orderId,
          paymentId: paymentEntity.id,
          bookingId: bookingId || 'N/A',
          amount: paymentEntity.amount / 100,
          currency: paymentEntity.currency || 'INR',
          status: 'CAPTURED',
          method: paymentEntity.method,
          rawPayload: paymentEntity
        });
      }

      if (bookingId) {
        if (BookingModel) {
          await BookingModel.findOneAndUpdate(
            { bookingId },
            { status: 'CONFIRMED', paymentStatus: 'PAID' }
          );
        }
        realtimeBus.emitBookingUpdate(bookingId, 'CONFIRMED');
      }
    }

    return NextResponse.json({ status: 'ok', received: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Webhook processing failed' }, { status: 500 });
  }
}
