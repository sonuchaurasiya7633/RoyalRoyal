import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { UserModel } from '@/models';
import mongoose from 'mongoose';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { role, status, name, phone } = body;

    await connectDB();
    if (!UserModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { email: id };
    const user = await UserModel.findOne(query);

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Protection rule: Cannot suspend or demote the last SUPER_ADMIN
    if (user.role === 'SUPER_ADMIN') {
      if ((status && status !== 'ACTIVE') || (role && role !== 'SUPER_ADMIN')) {
        const superAdminsCount = await UserModel.countDocuments({ role: 'SUPER_ADMIN', status: 'ACTIVE' });
        if (superAdminsCount <= 1) {
          return NextResponse.json({
            success: false,
            error: 'Security Constraint: Cannot suspend or alter the sole Super Administrator account.'
          }, { status: 403 });
        }
      }
    }

    const updateFields: any = {};
    if (role) updateFields.role = role;
    if (status) updateFields.status = status;
    if (name) updateFields.name = name.trim();
    if (phone !== undefined) updateFields.phone = phone.trim();

    const updated = await UserModel.findOneAndUpdate(query, { $set: updateFields }, { new: true });

    return NextResponse.json({
      success: true,
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        role: updated.role,
        status: updated.status,
      }
    });
  } catch (err: any) {
    console.error('Error in PATCH /api/cms/users/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    await connectDB();
    if (!UserModel) {
      return NextResponse.json({ success: false, error: 'Database model error' }, { status: 500 });
    }

    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { email: id };
    const user = await UserModel.findOne(query);

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    if (user.role === 'SUPER_ADMIN') {
      const superAdminsCount = await UserModel.countDocuments({ role: 'SUPER_ADMIN' });
      if (superAdminsCount <= 1) {
        return NextResponse.json({
          success: false,
          error: 'Security Constraint: Cannot delete the primary Super Administrator.'
        }, { status: 403 });
      }
    }

    await UserModel.findOneAndDelete(query);
    return NextResponse.json({ success: true, message: 'User deleted successfully' });
  } catch (err: any) {
    console.error('Error in DELETE /api/cms/users/[id]:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
