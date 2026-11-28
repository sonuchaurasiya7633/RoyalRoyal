import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { EnquiryModel } from '@/models';

const SEED_ENQUIRIES = [
  {
    name: 'Aditya Oberoi',
    email: 'aditya@example.com',
    phone: '+91 98200 11223',
    subject: 'Wedding Groom Package Booking Enquiry',
    message: 'Looking for a complete groom + 5 groomsmen package for December 14th morning. Do you provide dedicated on-location bridal/groom suites?',
    status: 'UNREAD',
  },
  {
    name: 'Manish Chawla',
    email: 'manish.c@example.com',
    phone: '+91 97111 88990',
    subject: 'Corporate Membership Question',
    message: 'Can our company purchase monthly executive grooming passes for 20 team members?',
    status: 'REPLIED',
  }
];

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    if (!EnquiryModel) {
      return NextResponse.json({ success: false, error: 'EnquiryModel unavailable' }, { status: 500 });
    }

    let items = await EnquiryModel.find({}).sort({ createdAt: -1 }).lean();

    if (items.length === 0) {
      for (const s of SEED_ENQUIRIES) {
        await EnquiryModel.create(s);
      }
      items = await EnquiryModel.find({}).sort({ createdAt: -1 }).lean();
    }

    const formatted = items.map(item => ({
      id: item._id.toString(),
      name: item.name,
      email: item.email,
      phone: item.phone || '',
      subject: item.subject || 'VIP Consultation Request',
      message: item.message,
      status: item.status || 'UNREAD',
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString().replace('T', ' ').slice(0, 16) : '2026-11-20 15:40'
    }));

    return NextResponse.json({ success: true, count: formatted.length, enquiries: formatted });
  } catch (err: any) {
    console.error('Error in GET /api/enquiries:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json({ success: false, error: 'Name, email, and message are required' }, { status: 400 });
    }

    await connectDB();
    if (!EnquiryModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const created = await EnquiryModel.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim() || '',
      subject: subject?.trim() || 'General Customer Consultation',
      message: message.trim(),
      status: 'UNREAD'
    });

    return NextResponse.json({
      success: true,
      enquiry: {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
        phone: created.phone,
        subject: created.subject,
        message: created.message,
        status: created.status,
        createdAt: new Date(created.createdAt).toISOString().replace('T', ' ').slice(0, 16)
      }
    }, { status: 201 });
  } catch (err: any) {
    console.error('Error in POST /api/enquiries:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
