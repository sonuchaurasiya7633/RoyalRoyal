import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models';

const SEED_USERS = [
  { name: 'Master Rohit', email: 'admin@rohitroyal.com', phone: '+91 98765 43210', role: 'SUPER_ADMIN', status: 'ACTIVE' },
  { name: 'Vikram Singh', email: 'vikram.salon@rohitroyal.com', phone: '+91 98111 22334', role: 'SHOP_ADMIN', status: 'ACTIVE' },
  { name: 'Rahul Sharma', email: 'rahul.fade@rohitroyal.com', phone: '+91 99887 76655', role: 'FREELANCER', status: 'ACTIVE' },
  { name: 'Amit Verma', email: 'amit.v@gmail.com', phone: '+91 91234 56789', role: 'CUSTOMER', status: 'ACTIVE' },
  { name: 'Sameer Sheikh', email: 'sameer.s@gmail.com', phone: '+91 97777 88888', role: 'CUSTOMER', status: 'SUSPENDED' },
];

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    if (!UserModel) {
      return NextResponse.json({ success: false, error: 'UserModel unavailable' }, { status: 500 });
    }

    let users = await UserModel.find({}).sort({ createdAt: -1 }).lean();

    if (users.length === 0) {
      // Seed initial accounts
      for (const u of SEED_USERS) {
        await UserModel.create(u);
      }
      users = await UserModel.find({}).sort({ createdAt: -1 }).lean();
    }

    const formatted = users.map(u => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      role: u.role,
      status: u.status || 'ACTIVE',
      loyaltyPoints: u.loyaltyPoints || 0,
      joinedDate: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '2024-01-01',
    }));

    return NextResponse.json({ success: true, count: formatted.length, users: formatted });
  } catch (err: any) {
    console.error('Error in GET /api/cms/users:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, role = 'CUSTOMER', status = 'ACTIVE' } = body;

    if (!name || !email) {
      return NextResponse.json({ success: false, error: 'Name and Email are required' }, { status: 400 });
    }

    await connectDB();
    if (!UserModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const existing = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json({ success: false, error: 'An account with this email already exists' }, { status: 409 });
    }

    const newUser = await UserModel.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim() || '',
      role,
      status,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        status: newUser.status,
        joinedDate: new Date(newUser.createdAt).toISOString().split('T')[0]
      }
    }, { status: 201 });
  } catch (err: any) {
    console.error('Error in POST /api/cms/users:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
