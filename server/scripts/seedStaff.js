import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB, initializeCounter } from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

/**
 * Staff & Counter Seed Script
 * Run with: npm run seed (from root or /server)
 *
 * Reads STAFF_NAME, STAFF_EMAIL, and STAFF_PASSWORD from environment variables
 * so credentials are never hardcoded in source files.
 */
async function seedStaffAndCounter() {
  const staffName = (process.env.STAFF_NAME || 'Help Desk Coordinator').trim();
  const staffEmail = (process.env.STAFF_EMAIL || '').trim().toLowerCase();
  const staffPassword = (process.env.STAFF_PASSWORD || '').trim();

  try {
    await connectDB();
    await initializeCounter();
    console.log('Counter "college-helpdesk" is ready.');

    if (!staffEmail || !staffPassword) {
      console.log(
        'STAFF_EMAIL or STAFF_PASSWORD is not set in .env. Set both variables to seed a staff user via CLI.'
      );
      await disconnectDB();
      process.exit(0);
    }

    if (staffPassword.length < 6) {
      console.error('STAFF_PASSWORD must be at least 6 characters long.');
      await disconnectDB();
      process.exit(1);
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(staffPassword, salt);

    const existingStaff = await User.findOne({ email: staffEmail });

    if (existingStaff) {
      existingStaff.name = staffName;
      existingStaff.password = hashedPassword;
      existingStaff.role = 'staff';
      await existingStaff.save();
      console.log(`Updated existing staff account: ${staffEmail}`);
    } else {
      await User.create({
        name: staffName,
        email: staffEmail,
        password: hashedPassword,
        role: 'staff',
      });
      console.log(`Created new staff account: ${staffEmail}`);
    }

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed script failed:', error.message);
    await disconnectDB();
    process.exit(1);
  }
}

seedStaffAndCounter();
