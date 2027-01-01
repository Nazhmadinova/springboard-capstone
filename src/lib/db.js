import mongoose from 'mongoose';

// Next.js reloads files while you develop. Keeping the connection on "globalThis"
// means a reload reuses it instead of opening a new one every time.
export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Add it to .env.local');
  }

  if (!globalThis.mongooseConnection) {
    globalThis.mongooseConnection = mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.DB_NAME || 'word-explorer-local',
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    await globalThis.mongooseConnection;
  } catch (err) {
    globalThis.mongooseConnection = null; // let the next request try again
    throw err;
  }
}
