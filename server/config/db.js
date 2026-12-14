import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Counter from '../models/Counter.js';
import User from '../models/User.js';

let memoryServer = null;
let databaseMode = 'external';

export function getDatabaseMode() {
  return databaseMode;
}

/**
 * Ensures the single "college-helpdesk" token counter exists in MongoDB.
 * Does not reset currentValue if the counter is already initialized.
 */
export async function initializeCounter() {
  await Counter.findOneAndUpdate(
    { name: 'college-helpdesk' },
    { $setOnInsert: { name: 'college-helpdesk', currentValue: 0 } },
    { upsert: true, returnDocument: 'after' }
  );
}

/**
 * Seeds the configured staff account automatically if STAFF_EMAIL and STAFF_PASSWORD
 * are provided via environment variables and no staff user with that email exists yet.
 */
export async function seedStaffFromEnvIfConfigured() {
  const staffEmail = process.env.STAFF_EMAIL ? process.env.STAFF_EMAIL.trim().toLowerCase() : '';
  const staffPassword = process.env.STAFF_PASSWORD ? process.env.STAFF_PASSWORD.trim() : '';
  const staffName = process.env.STAFF_NAME ? process.env.STAFF_NAME.trim() : 'Help Desk Staff';

  if (!staffEmail || !staffPassword) {
    return;
  }

  const existing = await User.findOne({ email: staffEmail });
  if (!existing) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(staffPassword, salt);
    await User.create({
      name: staffName,
      email: staffEmail,
      password: hashedPassword,
      role: 'staff',
    });
    console.log(`Seeded staff account from environment: ${staffEmail}`);
  }
}

/**
 * Connects Mongoose to MongoDB.
 * Uses MONGODB_URI when configured; otherwise starts an embedded MongoDB instance
 * via mongodb-memory-server so Mongoose runs against a real MongoDB engine out of the box.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const isProduction = process.env.NODE_ENV === 'production';
  let mongoUri = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';

  if (isProduction && !mongoUri) {
    throw new Error('MONGODB_URI is required in production. In-memory fallback is disabled.');
  }

  if (mongoUri) {
    try {
      databaseMode = 'external';
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log(`MongoDB connected: ${mongoose.connection.host}`);
    } catch (error) {
      if (isProduction) {
        throw new Error(`MongoDB connection failed in production: ${error.message}`);
      }
      console.warn(`Could not connect to MONGODB_URI (${error.message}). Falling back to embedded MongoDB.`);
      mongoUri = '';
    }
  }

  if (!mongoUri) {
    if (isProduction) {
      throw new Error('In-memory MongoDB fallback is disabled in production.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memoryUri = memoryServer.getUri('queuelite');
    databaseMode = 'embedded';
    await mongoose.connect(memoryUri);
    console.log('MongoDB connected (embedded local MongoDB instance for development)');
  }

  await initializeCounter();
  await seedStaffFromEnvIfConfigured();

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
