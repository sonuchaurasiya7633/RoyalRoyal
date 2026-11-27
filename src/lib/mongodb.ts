// ==============================================================================
// RRB SALON — MONGODB / MONGOOSE CONNECTION MANAGER
// ==============================================================================
import mongoose from 'mongoose';

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export async function connectToDatabase(): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI;

  // Graceful fallback for build & environments without active MongoDB
  if (!uri || uri.includes('YourMongoUriHere') || uri.trim() === '') {
    if (process.env.NODE_ENV !== 'production') {
      // In development or build mode without URI, return null gracefully
      return null;
    }
  }

  if (cached?.conn) {
    return cached.conn;
  }

  if (!cached?.promise && uri) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      dbName: process.env.MONGODB_DB_NAME || 'rohitroyal_db',
    };

    cached!.promise = mongoose.connect(uri, opts).then((mongooseInstance) => {
      console.log('✅ Connected to MongoDB database successfully.');
      return mongooseInstance;
    }).catch((err) => {
      console.warn('⚠️ MongoDB connection could not be established:', err.message);
      cached!.promise = null;
      return null as any;
    });
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    return null;
  }

  return cached?.conn || null;
}

export const connectDB = connectToDatabase;
