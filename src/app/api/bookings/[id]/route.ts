import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { BookingModel, NotificationModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';
import { sendStaffPushNotification } from '@/lib/firebaseAdmin';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();

    if (BookingModel) {
      const booking = await BookingModel.findOne({
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingReference: id }, { bookingId: id }]
      }).lean();

      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, booking });
    }

    return NextResponse.json({ error: 'Database model not initialized' }, { status: 500 });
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
    const {
      status,
      paymentStatus,
      stylist,
      assignedStaffName,
      assignedStaffId,
      extendedMinutes,
      isViewedByAdmin,
      scheduledDate,
      date,
      timeSlot,
      time,
      note,
      performedBy = 'ADMIN'
    } = body;

    await connectDB();

    if (BookingModel) {
      const updateData: any = {};

      if (status) {
        updateData.status = status;
        updateData.bookingStatus = status;
      }
      if (paymentStatus) {
        updateData.paymentStatus = paymentStatus;
      }
      if (stylist || assignedStaffName) {
        updateData.stylist = stylist || assignedStaffName;
        updateData.assignedStaffName = assignedStaffName || stylist;
      }
      if (assignedStaffId) {
        updateData.assignedStaffId = assignedStaffId;
      }
      if (extendedMinutes !== undefined) {
        updateData.$inc = { extendedMinutes: Number(extendedMinutes) };
      }
      if (isViewedByAdmin !== undefined) {
        updateData.isViewedByAdmin = Boolean(isViewedByAdmin);
      }
      if (scheduledDate || date) {
        updateData.scheduledDate = scheduledDate || date;
        updateData.date = scheduledDate || date;
      }
      if (timeSlot || time) {
        updateData.timeSlot = timeSlot || time;
        updateData.time = timeSlot || time;
      }

      // Add timeline event
      const timelineEntry = {
        status: status || 'UPDATED',
        timestamp: new Date(),
        note: note || (status ? `Status changed to ${status}` : 'Booking updated by admin'),
        performedBy
      };

      const updated = await BookingModel.findOneAndUpdate(
        { $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { bookingReference: id }, { bookingId: id }] },
        {
          ...updateData,
          $push: { timeline: timelineEntry }
        },
        { new: true }
      );

      if (!updated) {
        return NextResponse.json({ error: 'Booking not found for update' }, { status: 404 });
      }

      const activeRef = updated.bookingReference || updated.bookingId || id;

      // 1. Create persistent Customer Notification in MongoDB
      if (NotificationModel) {
        try {
          const recipientId = updated.userId || updated.customerEmail || 'guest';
          await NotificationModel.create({
            recipientId,
            recipientRole: 'CUSTOMER',
            title: status === 'CONFIRMED' ? '🎉 Appointment Accepted & Confirmed!' : status === 'REJECTED' ? '❌ Booking Request Declined' : status ? `Appointment ${status}` : 'Booking Details Updated',
            message: status === 'CONFIRMED'
              ? `Your booking ${activeRef} for ${updated.date || updated.scheduledDate} at ${updated.time || updated.timeSlot} has been accepted and confirmed by the Salon Master.`
              : status === 'REJECTED'
              ? `Your booking request ${activeRef} was declined due to slot unavailability. Please pick another available time.`
              : `Your booking ${activeRef} status is now: ${status || 'Updated'}.`,
            type: 'BOOKING',
            link: `/booking-confirmation?ref=${activeRef}`,
            read: false,
          });
        } catch (e) {}
      }

      // 2. Broadcast real-time SSE event
      realtimeBus.emitBookingUpdate(activeRef, status || 'BOOKING_UPDATED', {
        booking: updated
      });

      return NextResponse.json({ success: true, booking: updated });
    }

    return NextResponse.json({ error: 'Database model not initialized' }, { status: 500 });
  } catch (error: any) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
