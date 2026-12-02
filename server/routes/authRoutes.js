import express from 'express';
import {
  registerStudent,
  loginUser,
  getMe,
  getStaffSetupStatus,
  setupInitialStaff,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerStudent);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.get('/staff-setup-status', getStaffSetupStatus);
router.post('/setup-staff', setupInitialStaff);

export default router;
