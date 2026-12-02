import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatUserResponse(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 * Registers a new student account. Public registration ALWAYS assigns role "student".
 */
export async function registerStudent(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        message: 'Name, email, and password are required.',
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({
        message: 'Name must be at least 2 characters long.',
      });
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email address already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: 'student',
    });

    const token = generateToken(newUser);

    return res.status(201).json({
      message: 'Student account registered successfully.',
      token,
      user: formatUserResponse(newUser),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates a student or staff member using email and bcrypt-verified password.
 */
export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return res.status(400).json({
        message: 'Please enter both email and password.',
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns basic profile details for the authenticated user.
 */
export async function getMe(req, res) {
  return res.status(200).json({
    user: formatUserResponse(req.user),
  });
}

/**
 * GET /api/auth/staff-setup-status
 * Checks whether an initial staff account needs to be claimed in a fresh environment
 * when no staff account has been seeded yet.
 */
export async function getStaffSetupStatus(req, res, next) {
  try {
    const staffCount = await User.countDocuments({ role: 'staff' });
    return res.status(200).json({
      needsStaffSetup: staffCount === 0,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/setup-staff
 * One-time bootstrap route for claiming the first staff account when no staff account
 * exists yet in MongoDB (and STAFF_EMAIL was not preconfigured).
 * Immediately locks itself permanently once any staff account exists.
 */
export async function setupInitialStaff(req, res, next) {
  try {
    const existingStaffCount = await User.countDocuments({ role: 'staff' });
    if (existingStaffCount > 0) {
      return res.status(403).json({
        message: 'A staff account has already been configured. Please log in with your staff credentials.',
      });
    }

    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        message: 'Name, email, and password are required.',
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({
        message: 'Name must be at least 2 characters long.',
      });
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({
        message: 'This email is already registered. Please choose a dedicated staff email.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const staffUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: 'staff',
    });

    const token = generateToken(staffUser);

    return res.status(201).json({
      message: 'Initial staff account created successfully.',
      token,
      user: formatUserResponse(staffUser),
    });
  } catch (error) {
    next(error);
  }
}
