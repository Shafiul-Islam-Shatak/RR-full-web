import mongoose from "mongoose";

type MongooseCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as unknown as { _mongoose?: MongooseCache };
const cached: MongooseCache = globalForMongoose._mongoose ?? { conn: null, promise: null };
globalForMongoose._mongoose = cached;

export const DEFAULT_DB_NAME = "ruper-rahossho";

/**
 * Database to use: the one named in the connection string, else MONGODB_DB, else "ruper-rahossho".
 * This stops the shop from writing into MongoDB's default "test" database next to other projects.
 */
export function resolveDbName(uri: string) {
  const fromUri = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/)?.[1];
  return fromUri ? decodeURIComponent(fromUri) : process.env.MONGODB_DB || DEFAULT_DB_NAME;
}

/** Reuses one MongoDB connection across hot reloads and requests. */
export async function dbConnect() {
  if (cached.conn) return cached.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Copy .env.example to .env and add your MongoDB connection string.");
  }
  cached.promise ??= mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 10000, dbName: resolveDbName(uri) });
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}

/** Converts Mongoose docs (ObjectIds, Dates) into plain JSON-safe objects for React components. */
export function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
