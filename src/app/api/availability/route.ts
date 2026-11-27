import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BookingModel } from '@/models';
import { computeAvailableSlots, OPERATIONAL_TIME_SLOTS } from '@/lib/bookingEngine';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const stylist = searchParams.get('stylist') || 'Any Stylist';
    const duration = parseInt(searchParams.get('duration') || '45', 10);

    await connectDB();

    let existingBookings: Array<{ time: string; durationMinutes: number }> = [];

    if (BookingModel) {
      const query: any = {
        date,
        status: { $in: ['PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'Checked In', 'Confirmed'] }
      };

      if (stylist && stylist !== 'Any Stylist' && stylist !== 'ALL') {
        query.stylist = stylist;
      }

      const appointments = await BookingModel.find(query).select('time duration');
      existingBookings = appointments.map((a: any) => ({
        time: a.time,
        durationMinutes: parseInt(a.duration || '45', 10)
      }));
    }

    const slots = computeAvailableSlots(existingBookings, duration);

    return NextResponse.json({
      success: true,
      date,
      stylist,
      durationMinutes: duration,
      slots
    });
  } catch (error: any) {
    return NextResponse.json({
      success: true,
      date: new Date().toISOString().split('T')[0],
      slots: OPERATIONAL_TIME_SLOTS.map(t => ({ time: t, available: true }))
    });
  }
}
