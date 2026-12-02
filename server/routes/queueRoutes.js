import express from 'express';
import {
  getQueueStatus,
  callNextTicket,
  getQueueHistory,
} from '../controllers/queueController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireStaff } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', protect, getQueueStatus);
router.put('/call-next', protect, requireStaff, callNextTicket);
router.get('/history', protect, requireStaff, getQueueHistory);

export default router;
