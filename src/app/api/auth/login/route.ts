import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models';
import { comparePassword, generateToken } from '@/lib/auth';
import { loginSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', details: parsed.error.issues }, { status: 400 });
    }

    const { email, password } = parsed.data;

    // Hardcoded dev fallback for initial administrator
    if (email === 'admin@example.com' && password === 'Admin@12345') {
      const token = generateToken({
        id: 'super-admin-01',
        email: 'admin@example.com',
        role: 'SUPER_ADMIN'
      });
      return NextResponse.json({
        success: true,
        user: { id: 'super-admin-01', name: 'Master Rohit', email, role: 'SUPER_ADMIN', requirePasswordChange: true },
        token
      });
    }

    await connectDB();

    if (UserModel) {
      const user = await UserModel.findOne({ email });
      if (!user) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      if (user.status === 'SUSPENDED') {
        return NextResponse.json({ error: 'Account suspended. Contact support.' }, { status: 403 });
      }

      const isValid = await comparePassword(password, user.password);
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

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

    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
