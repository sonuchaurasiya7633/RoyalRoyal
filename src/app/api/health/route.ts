import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function GET() {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      api: 'operational',
      database: mongoStatus,
      realtimeSSE: 'operational',
      razorpayIntegration: 'ready',
      cloudinaryCDN: 'ready'
    },
    version: '2.0.0-production'
  });
}
