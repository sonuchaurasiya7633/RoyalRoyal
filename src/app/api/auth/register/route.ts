import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models';
import { hashPassword, generateToken } from '@/lib/auth';
import { registerSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
    }

    const { name, email, password, phone, role } = parsed.data;

    await connectDB();

    if (UserModel) {
      const existing = await UserModel.findOne({ email });
      if (existing) {
        return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
      }

      const hashedPassword = await hashPassword(password);
      const user = await UserModel.create({
        name,
        email,
        password: hashedPassword,
        phone,
        role: role || 'CUSTOMER',
        status: 'ACTIVE'
      });

      const token = generateToken({
        id: user._id.toString(),
        email: user.email,
        role: user.role
      });

      return NextResponse.json({
        success: true,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        token
      });
    }

    // Fallback in-memory response when MongoDB is not connected
    const token = generateToken({
      id: 'demo-user-id',
      email,
      role: role || 'CUSTOMER'
    });

    return NextResponse.json({
      success: true,
      user: { id: 'demo-user-id', name, email, role: role || 'CUSTOMER' },
      token
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
