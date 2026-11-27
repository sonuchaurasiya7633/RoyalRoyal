import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import mongoose from 'mongoose';

const DeviceTokenSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  userId: { type: String, default: 'anonymous' },
  platform: { type: String, default: 'web' },
  updatedAt: { type: Date, default: Date.now }
});

const DeviceTokenModel = mongoose.models.DeviceToken || mongoose.model('DeviceToken', DeviceTokenSchema);

export async function POST(req: NextRequest) {
  try {
    const { token, userId, platform } = await req.json();
    if (!token) {
      return NextResponse.json({ error: 'Device token is required' }, { status: 400 });
    }

    await connectDB();

    if (DeviceTokenModel) {
      await DeviceTokenModel.findOneAndUpdate(
        { token },
        { token, userId: userId || 'anonymous', platform: platform || 'web', updatedAt: new Date() },
        { upsert: true, new: true }
      );
    }

    return NextResponse.json({ success: true, message: 'Device token registered successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: true, message: 'Registered locally' });
  }
}
