import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BookingModel, NotificationModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';
import { sendStaffPushNotification } from '@/lib/firebaseAdmin';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const date = searchParams.get('date');

    await connectDB();
    if (BookingModel) {
      const filter: any = {};
      if (status && status !== 'ALL') {
        filter.$or = [{ status }, { bookingStatus: status }];
      }
      if (date) {
        filter.$or = [{ date }, { scheduledDate: date }];
      }

      const bookings = await BookingModel.find(filter).sort({ createdAt: -1 }).limit(200).lean();
      return NextResponse.json({ success: true, bookings, count: bookings.length });
    }
    return NextResponse.json({ success: true, bookings: [], count: 0 });
  } catch (error: any) {
    console.error('Error fetching bookings from MongoDB:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const customerName = body.customerName?.trim();
    const customerEmail = body.customerEmail?.trim();
    const customerPhone = body.customerPhone?.trim();
    const bookingDate = body.date || body.scheduledDate;
    const bookingTime = body.time || body.timeSlot;

    if (!customerName || !customerPhone || !bookingDate || !bookingTime) {
      return NextResponse.json(
        { error: 'Missing required booking fields (name, phone, date, time)' },
        { status: 400 }
      );
    }

    await connectDB();

    const bookingRef = body.bookingReference || body.bookingId || `RR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    if (BookingModel) {
      // Idempotency check: if this bookingReference already exists, safely return it
      const existingByRef = await BookingModel.findOne({
        $or: [{ bookingReference: bookingRef }, { bookingId: bookingRef }]
      });
      if (existingByRef) {
        return NextResponse.json({ success: true, booking: existingByRef });
      }

      // Slot collision check: prevent double booking by other bookings on the same date and slot
      const collision = await BookingModel.findOne({
        bookingReference: { $ne: bookingRef },
        $or: [
          { date: bookingDate, time: bookingTime },
          { scheduledDate: bookingDate, timeSlot: bookingTime }
        ],
        status: { $in: ['PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'CHECKED_IN'] }
      });

      if (collision) {
        return NextResponse.json(
          { error: `The slot ${bookingTime} on ${bookingDate} is already reserved. Please select another slot.` },
          { status: 409 }
        );
      }

      const price = Number(body.price || body.totalAmount || 750);
      const isOnline = body.paymentMethod === 'ONLINE_RAZORPAY';
      // System Rule: Every new customer booking strictly begins in PENDING status regardless of payment method
      const initialStatus = 'PENDING';
      const initialPaymentStatus = body.paymentStatus || (isOnline ? 'PAID' : 'UNPAID');

      const booking = await BookingModel.create({
        bookingReference: bookingRef,
        bookingId: bookingRef,
        userId: body.userId || 'guest-user',
        customerName,
        customerEmail: customerEmail || 'guest@rohitroyal.com',
        customerPhone,
        salonId: body.salonId || 'salon-cp-1',
        salonName: body.salonName || 'RohitRoyal Connaught Sanctuary',
        salonAddress: body.salonAddress || 'Inner Circle, Block C, Connaught Place, New Delhi',
        scheduledDate: bookingDate,
        date: bookingDate,
        timeSlot: bookingTime,
        time: bookingTime,
        serviceName: body.serviceName || (Array.isArray(body.services) ? body.services.map((s: any) => s.name).join(' + ') : 'Precision Haircut'),
        services: Array.isArray(body.services) && body.services.length > 0 ? body.services : [{
          serviceId: 'srv-standard',
          name: body.serviceName || 'Precision Haircut',
          price,
          durationMinutes: 45
        }],
        price,
        totalAmount: price,
        finalPayable: price,
        balanceDue: isOnline && body.paymentStatus === 'PAID' ? 0 : price,
        paymentMethod: body.paymentMethod || 'PAY_AT_SALON',
        paymentStatus: initialPaymentStatus,
        status: initialStatus,
        bookingStatus: initialStatus,
        stylist: body.stylist || 'Rohit Sharma (Master Artisan)',
        assignedStaffName: body.stylist || 'Rohit Sharma (Master Artisan)',
        customerNotes: body.customerNotes || body.specialNotes || '',
        razorpayOrderId: body.razorpayOrderId || null,
        razorpayPaymentId: body.razorpayPaymentId || null,
        timeline: [{
          status: initialStatus,
          note: `Booking created via ${body.paymentMethod || 'PAY_AT_SALON'}`,
          performedBy: customerName,
          timestamp: new Date()
        }]
      });

      // 1. Create persistent Admin Notification in MongoDB
      if (NotificationModel) {
        try {
          await NotificationModel.create({
            recipientId: 'all-admin',
            recipientRole: 'ADMIN',
            title: '🔔 New Booking Received!',
            message: `${customerName} booked ${booking.serviceName} for ${bookingDate} at ${bookingTime} (${formatMethod(body.paymentMethod)}).`,
            type: 'BOOKING',
            link: '/cms/bookings',
            read: false,
          });
        } catch (notifErr) {
          console.warn('Could not persist notification to MongoDB:', notifErr);
        }
      }

      // 2. Broadcast real-time SSE event
      realtimeBus.emitBookingUpdate(bookingRef, 'NEW_BOOKING_ALERT', {
        bookingId: bookingRef,
        bookingReference: bookingRef,
        customerName,
        serviceName: booking.serviceName,
        time: bookingTime,
        date: bookingDate,
        price,
        paymentStatus: initialPaymentStatus,
        paymentMethod: body.paymentMethod,
        status: initialStatus,
      });

      // 3. Dispatch Firebase Push Notification to registered staff devices
      sendStaffPushNotification(
        '🔔 New Booking Received!',
        `${customerName} booked ${booking.serviceName} on ${bookingDate} at ${bookingTime}.`,
        { bookingId: bookingRef, url: '/cms/bookings' }
      ).catch(() => {});

      return NextResponse.json({ success: true, booking });
    }

    return NextResponse.json({
      success: true,
      booking: {
        bookingReference: bookingRef,
        bookingId: bookingRef,
        customerName,
        customerEmail,
        customerPhone,
        date: bookingDate,
        time: bookingTime,
        status: 'PENDING',
        paymentStatus: 'UNPAID'
      }
    });
  } catch (error: any) {
    console.error('Error creating booking in MongoDB:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

function formatMethod(method?: string) {
  if (method === 'ONLINE_RAZORPAY') return 'Online Paid';
  if (method === 'PAY_AT_SALON') return 'Pay After Service';
  return method || 'Standard';
}
