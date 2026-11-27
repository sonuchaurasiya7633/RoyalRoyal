import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BookingModel } from '@/models';
import { bookingSchema } from '@/lib/validations';
import { realtimeBus } from '@/lib/realtime';
import { sendStaffPushNotification } from '@/lib/firebaseAdmin';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    if (BookingModel) {
      const bookings = await BookingModel.find().sort({ createdAt: -1 }).limit(100);
      return NextResponse.json({ success: true, bookings });
    }
    return NextResponse.json({ success: true, bookings: [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
    }

    const bookingData = parsed.data;
    await connectDB();

    const bookingId = `BK-${Date.now().toString().slice(-4)}`;

    if (BookingModel) {
      // Check for slot collision
      const collision = await BookingModel.findOne({
        date: bookingData.date,
        time: bookingData.time,
        stylist: bookingData.stylist,
        status: { $in: ['PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS'] }
      });

      if (collision) {
        return NextResponse.json({ error: 'This time slot is already reserved for this stylist. Please pick another slot.' }, { status: 409 });
      }

      const booking = await BookingModel.create({
        ...bookingData,
        bookingId,
        status: 'PENDING',
        paymentStatus: 'AWAITING_PAYMENT'
      });

      // Emit real-time alert for continuous notification bell chime
      realtimeBus.emitBookingUpdate(bookingId, 'NEW_BOOKING_ALERT', {
        customerName: bookingData.customerName,
        serviceName: bookingData.serviceName,
        time: bookingData.time,
        date: bookingData.date,
        price: bookingData.price
      });

      // Dispatch Firebase push notification
      await sendStaffPushNotification(
        '🔔 New Booking Received!',
        `${bookingData.customerName} reserved ${bookingData.serviceName} on ${bookingData.date} at ${bookingData.time}.`,
        { bookingId, url: '/cms/bookings' }
      );

      return NextResponse.json({ success: true, booking });
    }

    // Mock fallback when offline
    realtimeBus.emitBookingUpdate(bookingId, 'NEW_BOOKING_ALERT', {
      customerName: bookingData.customerName,
      serviceName: bookingData.serviceName,
      time: bookingData.time,
      date: bookingData.date,
      price: bookingData.price
    });

    await sendStaffPushNotification(
      '🔔 New Booking Received!',
      `${bookingData.customerName} reserved ${bookingData.serviceName} on ${bookingData.date} at ${bookingData.time}.`,
      { bookingId, url: '/cms/bookings' }
    );

    return NextResponse.json({
      success: true,
      booking: {
        id: bookingId,
        bookingId,
        ...bookingData,
        status: 'PENDING',
        paymentStatus: 'AWAITING_PAYMENT'
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
