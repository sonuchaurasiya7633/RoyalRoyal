import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { PaymentModel, BookingModel, RefundModel } from '@/models';

/**
 * GET /api/cms/payments
 * Aggregates all payments, Pay After Service bookings, and transactions from MongoDB
 */
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    let dbPayments: any[] = [];
    let dbBookings: any[] = [];
    let dbRefunds: any[] = [];

    if (PaymentModel) {
      dbPayments = await PaymentModel.find().sort({ createdAt: -1 }).limit(100).lean();
    }
    if (BookingModel) {
      dbBookings = await BookingModel.find().sort({ createdAt: -1 }).limit(100).lean();
    }
    if (RefundModel) {
      dbRefunds = await RefundModel.find().sort({ createdAt: -1 }).limit(50).lean();
    }

    // Merge payments with booking customer details
    const recordsMap = new Map<string, any>();

    // 1. Process online payments
    for (const p of dbPayments) {
      const key = p.bookingReference || p.razorpayOrderId || p._id.toString();
      recordsMap.set(key, {
        id: p.razorpayPaymentId || p.paymentId || p._id.toString(),
        orderId: p.razorpayOrderId || 'N/A',
        bookingId: p.bookingReference || 'N/A',
        customerName: p.rawWebhookData?.notes?.customerName || 'Online Client',
        customerEmail: p.rawWebhookData?.notes?.customerEmail || '',
        customerPhone: p.rawWebhookData?.notes?.customerPhone || '',
        amount: p.amount || 0,
        method: p.paymentMethod || 'ONLINE_RAZORPAY',
        status: p.status || 'PAID',
        date: p.createdAt ? new Date(p.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN'),
        rawPaymentId: p.razorpayPaymentId || p.paymentId,
      });
    }

    // 2. Process bookings (especially Pay After Service and any unrecorded bookings)
    for (const b of dbBookings) {
      const bRef = b.bookingId || b.id || b._id.toString();
      const existing = recordsMap.get(bRef);

      if (existing) {
        existing.customerName = b.customerName || existing.customerName;
        existing.customerEmail = b.customerEmail || existing.customerEmail;
        existing.customerPhone = b.customerPhone || existing.customerPhone;
        existing.bookingId = b.bookingId;
      } else {
        const isPaid = b.paymentStatus === 'PAID';
        recordsMap.set(bRef, {
          id: b.razorpayPaymentId || `desk_${bRef}`,
          orderId: b.razorpayOrderId || 'SALON_DESK',
          bookingId: b.bookingId || bRef,
          customerName: b.customerName || 'Salon Guest',
          customerEmail: b.customerEmail || '',
          customerPhone: b.customerPhone || '',
          amount: b.price || b.totalAmount || 750,
          method: b.paymentMethod || 'PAY_AT_SALON',
          status: isPaid ? 'PAID' : (b.paymentStatus || 'UNPAID'),
          date: b.createdAt ? new Date(b.createdAt).toLocaleString('en-IN') : new Date().toLocaleString('en-IN'),
          rawPaymentId: b.razorpayPaymentId || null,
        });
      }
    }

    const allRecords = Array.from(recordsMap.values());

    // Calculate aggregated financial metrics
    const totalRevenue = allRecords
      .filter(r => r.status === 'PAID' || r.status === 'CAPTURED')
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);

    const successfulCount = allRecords.filter(r => r.status === 'PAID' || r.status === 'CAPTURED').length;
    const pendingUnpaidCount = allRecords.filter(r => r.status === 'PENDING' || r.status === 'UNPAID' || r.status === 'AWAITING_PAYMENT').length;
    const payAfterServiceCount = allRecords.filter(r => r.method === 'PAY_AT_SALON').length;
    const refundedCount = allRecords.filter(r => r.status === 'REFUNDED').length;
    const refundedAmount = allRecords
      .filter(r => r.status === 'REFUNDED')
      .reduce((sum, r) => sum + Number(r.amount || 0), 0);

    return NextResponse.json({
      success: true,
      records: allRecords,
      metrics: {
        totalRevenue,
        successfulCount,
        pendingUnpaidCount,
        payAfterServiceCount,
        refundedCount,
        refundedAmount,
        totalTransactions: allRecords.length,
      },
    });
  } catch (error: any) {
    console.error('Error in /api/cms/payments:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch payment records' },
      { status: 500 }
    );
  }
}
