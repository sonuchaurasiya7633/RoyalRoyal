import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, ServiceModel } from '@/models';
import { createRazorpayOrder } from '@/lib/razorpayServer';

/**
 * Razorpay Order Creation Endpoint
 * POST /api/payments/create-order
 * Validates service pricing against DB/catalog and creates a Razorpay Order
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      amount,
      serviceIds = [],
      customerName = 'Guest Customer',
      customerEmail = 'guest@rohitroyal.com',
      customerPhone = '+919999999999',
      bookingReference,
      userId = 'guest',
    } = body;

    let finalAmount = Number(amount);

    await connectDB();

    // If serviceIds provided, verify pricing against MongoDB to prevent client price tampering
    if (Array.isArray(serviceIds) && serviceIds.length > 0 && ServiceModel) {
      try {
        const dbServices = await ServiceModel.find({
          $or: [
            { id: { $in: serviceIds } },
            { _id: { $in: serviceIds.filter((id: string) => id.match(/^[0-9a-fA-F]{24}$/)) } }
          ]
        });

        if (dbServices.length > 0) {
          const verifiedTotal = dbServices.reduce((sum: number, s: any) => sum + (s.price || 0), 0);
          if (verifiedTotal > 0) {
            finalAmount = verifiedTotal;
          }
        }
      } catch (err) {
        console.warn('Could not verify service prices against DB, using requested amount:', err);
      }
    }

    if (!finalAmount || finalAmount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid payment amount specified.' },
        { status: 400 }
      );
    }

    const receipt = bookingReference ? `rcpt_${bookingReference}` : `rcpt_${Date.now().toString(36)}`;

    // Create Razorpay order via official SDK
    const orderResult = await createRazorpayOrder({
      amount: finalAmount,
      currency: 'INR',
      receipt,
      notes: {
        customerName,
        customerEmail,
        customerPhone,
        bookingReference: bookingReference || 'PENDING',
      },
    });

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

    // Record initial order state in MongoDB
    if (PaymentModel) {
      try {
        await PaymentModel.create({
          paymentId: `pending_${orderResult.orderId}`,
          bookingReference: bookingReference || orderResult.orderId,
          userId,
          amount: finalAmount,
          currency: 'INR',
          status: 'PENDING',
          razorpayOrderId: orderResult.orderId,
          paymentMethod: 'ONLINE_RAZORPAY',
          receiptNumber: receipt,
        });
      } catch (dbErr) {
        console.warn('Could not persist pending payment record to MongoDB:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      orderId: orderResult.orderId,
      amount: orderResult.amount, // in paise
      currency: orderResult.currency,
      keyId,
      bookingReference,
      mode: orderResult.mode,
    });
  } catch (error: any) {
    console.error('Error in /api/payments/create-order:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create payment order.' },
      { status: 500 }
    );
  }
}
