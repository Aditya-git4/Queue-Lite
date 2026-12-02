import express from 'express';
import {
  createTicket,
  getMyTickets,
  getTicketById,
  cancelTicket,
  completeTicket,
} from '../controllers/ticketController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireStaff, requireStudent } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post('/', protect, requireStudent, createTicket);
router.get('/my', protect, requireStudent, getMyTickets);
router.get('/:id', protect, getTicketById);
router.delete('/:id', protect, requireStudent, cancelTicket);
router.put('/:id/complete', protect, requireStaff, completeTicket);

export default router;
