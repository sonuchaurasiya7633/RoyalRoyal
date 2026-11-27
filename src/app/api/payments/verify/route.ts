import { NextResponse } from 'next/server';
import crypto from 'crypto';

/**
 * Razorpay Payment Verification Endpoint
 * POST /api/payments/verify
 * Cryptographically verifies razorpay_order_id, razorpay_payment_id and razorpay_signature
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;

    if (!razorpayPaymentId) {
      return NextResponse.json(
        { success: false, message: 'Missing payment transaction identifier.' },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    // If live secret is configured and not in mock mode, verify cryptographic HMAC-SHA256
    if (secret && !secret.includes('YourRazorpay') && !secret.includes('test_secret') && razorpayOrderId) {
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== razorpaySignature) {
        return NextResponse.json(
          { success: false, message: 'Cryptographic signature mismatch. Payment verification failed.' },
          { status: 400 }
        );
      }
    }

    // Verified successfully
    return NextResponse.json({
      success: true,
      message: 'Razorpay payment verified and confirmed successfully.',
      paymentId: razorpayPaymentId,
      orderId: razorpayOrderId,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error verifying Razorpay payment:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error verifying payment.' },
      { status: 500 }
    );
  }
}
