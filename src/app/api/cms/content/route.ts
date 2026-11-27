import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/mongodb';
import { CMSContentModel } from '@/models';
import { realtimeBus } from '@/lib/realtime';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key');

    await connectDB();

    if (CMSContentModel) {
      if (key) {
        const item = await CMSContentModel.findOne({ key }).lean();
        const content = item?.data !== undefined ? item?.data : item?.value;
        return NextResponse.json({ 
          success: true, 
          data: content ?? null,
          updatedAt: item?.updatedAt || null,
          updatedBy: item?.updatedBy || null,
        });
      }
      const all = await CMSContentModel.find({}).lean();
      const dict: Record<string, any> = {};
      const timestamps: Record<string, any> = {};
      all.forEach((doc: any) => {
        dict[doc.key] = doc.data !== undefined ? doc.data : doc.value;
        timestamps[doc.key] = doc.updatedAt || doc.createdAt || null;
      });
      return NextResponse.json({ success: true, all: dict, timestamps });
    }

    return NextResponse.json({ success: true, data: null, all: {}, timestamps: {} });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { key, data, value, updatedBy = 'CMS_ADMIN' } = body;
    const payload = data !== undefined ? data : value;

    if (!key || payload === undefined) {
      return NextResponse.json({ error: 'Key and data are required' }, { status: 400 });
    }

    await connectDB();

    if (CMSContentModel) {
      const now = new Date();
      const saved = await CMSContentModel.findOneAndUpdate(
        { key },
        {
          $set: {
            key,
            data: payload,
            value: payload,
            updatedBy,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          }
        },
        { upsert: true, new: true, timestamps: true }
      );

      // Broadcast real-time update to all active public & admin clients
      try {
        realtimeBus.emitCMSUpdate(key, payload, 'CMS_CONTENT_UPDATED');
        revalidatePath('/', 'layout');
        revalidatePath('/services');
        revalidatePath('/about');
        revalidatePath('/freelancers');
      } catch (e) {}

      return NextResponse.json({ 
        success: true, 
        key, 
        data: saved?.data ?? payload,
        updatedAt: saved?.updatedAt ?? now,
      });
    }

    return NextResponse.json({ success: true, key, data: payload, updatedAt: new Date() });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
