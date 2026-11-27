import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BookingModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();

    if (BookingModel) {
      const booking = await BookingModel.findOne({ $or: [{ _id: id }, { bookingId: id }] });
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, booking });
    }

    return NextResponse.json({
      success: true,
      booking: {
        id,
        bookingId: id,
        customerName: 'Demo Client',
        serviceName: 'Royal Fade Haircut',
        date: '2024-11-25',
        time: '04:00 PM',
        status: 'CONFIRMED'
      }
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, stylist } = body;

    await connectDB();

    if (BookingModel) {
      const updated = await BookingModel.findOneAndUpdate(
        { $or: [{ _id: id }, { bookingId: id }] },
        { ...(status && { status }), ...(stylist && { stylist }) },
        { new: true }
      );

      if (updated && status) {
        realtimeBus.emitBookingUpdate(updated.bookingId || id, status);
      }

      return NextResponse.json({ success: true, booking: updated });
    }

    if (status) {
      realtimeBus.emitBookingUpdate(id, status);
    }

    return NextResponse.json({ success: true, booking: { id, status, stylist } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
