import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { NotificationModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';

/**
 * GET /api/notifications
 * Returns notifications for current user or admin role
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role');
    const recipientId = searchParams.get('recipientId');

    await connectDB();

    if (NotificationModel) {
      const filter: any = {};
      if (role && role !== 'ALL') {
        filter.$or = [
          { recipientRole: role },
          { recipientRole: 'ALL' },
          { recipientId: 'all-admin' }
        ];
      }
      if (recipientId) {
        if (!filter.$or) filter.$or = [];
        filter.$or.push({ recipientId });
      }

      const notifications = await NotificationModel.find(filter)
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      const unreadCount = notifications.filter((n: any) => !n.read).length;

      return NextResponse.json({
        success: true,
        notifications,
        unreadCount
      });
    }

    return NextResponse.json({ success: true, notifications: [], unreadCount: 0 });
  } catch (error: any) {
    console.error('Error in GET /api/notifications:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

/**
 * POST /api/notifications
 * Creates a persistent notification in MongoDB
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recipientId = 'all-admin', recipientRole = 'ADMIN', title, message, type = 'BOOKING', link } = body;

    if (!title || !message) {
      return NextResponse.json({ error: 'Title and message are required' }, { status: 400 });
    }

    await connectDB();

    if (NotificationModel) {
      const notif = await NotificationModel.create({
        recipientId,
        recipientRole,
        title,
        message,
        type,
        link: link || '/cms/bookings',
        read: false,
      });

      realtimeBus.emitNotification(recipientRole, {
        id: notif._id.toString(),
        title,
        message,
        type,
        link,
        createdAt: notif.createdAt
      });

      return NextResponse.json({ success: true, notification: notif });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

/**
 * PATCH /api/notifications
 * Marks notifications as read
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, markAllRead, role } = body;

    await connectDB();

    if (NotificationModel) {
      if (markAllRead) {
        const filter: any = {};
        if (role && role !== 'ALL') {
          filter.$or = [{ recipientRole: role }, { recipientRole: 'ALL' }];
        }
        await NotificationModel.updateMany(filter, { $set: { read: true } });
        return NextResponse.json({ success: true, message: 'All notifications marked as read' });
      }

      if (id) {
        await NotificationModel.findByIdAndUpdate(id, { $set: { read: true } });
        return NextResponse.json({ success: true, message: 'Notification marked as read' });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
