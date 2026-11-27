import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models';

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, name, email, phone, avatar } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    await connectDB();
    if (UserModel) {
      const updated = await UserModel.findOneAndUpdate(
        { $or: [{ _id: userId }, { firebaseUid: userId }, { email: email?.toLowerCase() }] },
        { 
          ...(name && { name }),
          ...(phone && { phone }),
          ...(avatar !== undefined && { avatar })
        },
        { new: true }
      );
      return NextResponse.json({ success: true, user: updated });
    }

    return NextResponse.json({ success: true, user: { userId, name, email, phone, avatar } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    await connectDB();
    if (UserModel) {
      await UserModel.findOneAndDelete({
        $or: [{ _id: userId }, { firebaseUid: userId }]
      });
    }

    return NextResponse.json({ success: true, message: 'Account permanently deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
