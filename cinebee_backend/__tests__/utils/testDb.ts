import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';

export async function setupTestDb(): Promise<void> {
  await connectDB();
  // Mongoose builds indexes (e.g. unique constraints) asynchronously after
  // connecting. Without waiting for them, tests that rely on a unique index
  // rejecting a duplicate can race ahead of the index actually existing.
  await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).init()));
}

export async function clearTestDb(): Promise<void> {
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
}

export async function teardownTestDb(): Promise<void> {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}
