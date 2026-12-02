import Ticket from '../models/Ticket.js';
import { calculateAverageServiceTime } from './ticketController.js';

const HISTORY_STATUSES = ['completed', 'cancelled'];

/**
 * GET /api/queue
 * Returns the live state of the College Help Desk queue:
 * currently serving ticket, FIFO waiting tickets, counts, and average service time.
 */
export async function getQueueStatus(req, res, next) {
  try {
    const userFields = req.user && req.user.role === 'staff' ? 'name email role' : 'name';

    const [currentlyServing, waitingTickets, completedCount, cancelledCount, averageServiceTime] =
      await Promise.all([
        Ticket.findOne({ status: 'serving' }).populate('userId', userFields),
        Ticket.find({ status: 'waiting' })
          .sort({ createdAt: 1, tokenNumber: 1 })
          .populate('userId', userFields),
        Ticket.countDocuments({ status: 'completed' }),
        Ticket.countDocuments({ status: 'cancelled' }),
        calculateAverageServiceTime(),
      ]);

    const totalWaiting = waitingTickets.length;
    const currentlyServingCount = currentlyServing ? 1 : 0;
    const estimatedWaitForNewTicket = (totalWaiting + currentlyServingCount) * averageServiceTime;

    return res.status(200).json({
      queueName: 'College Help Desk',
      counterName: 'Help Desk Counter 1',
      currentlyServing,
      waitingTickets,
      totalWaiting,
      completedCount,
      cancelledCount,
      averageServiceTime,
      estimatedWaitForNewTicket,
      isEstimate: true,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/queue/call-next
 * Staff-only endpoint to call the oldest waiting ticket in FIFO order.
 * Enforces the rule that only ONE ticket may be serving at a time.
 */
export async function callNextTicket(req, res, next) {
  try {
    const currentlyServing = await Ticket.findOne({ status: 'serving' });
    if (currentlyServing) {
      return res.status(409).json({
        message: `Token #${currentlyServing.tokenNumber} is already being served. Complete it before calling the next student.`,
        currentlyServing,
      });
    }

    const nextWaitingTicket = await Ticket.findOne({ status: 'waiting' }).sort({
      createdAt: 1,
      tokenNumber: 1,
    });

    if (!nextWaitingTicket) {
      return res.status(404).json({
        message: 'There are no waiting tickets in the queue right now.',
      });
    }

    nextWaitingTicket.status = 'serving';
    nextWaitingTicket.calledAt = new Date();
    await nextWaitingTicket.save();

    const populatedTicket = await Ticket.findById(nextWaitingTicket._id).populate(
      'userId',
      'name email role'
    );

    return res.status(200).json({
      message: `Now serving Token #${populatedTicket.tokenNumber}.`,
      ticket: populatedTicket,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/queue/history
 * Staff-only endpoint returning completed and cancelled tickets with optional ?status filter.
 */
export async function getQueueHistory(req, res, next) {
  try {
    const { status } = req.query;
    const filter = { status: { $in: HISTORY_STATUSES } };

    if (status !== undefined && status !== '') {
      if (typeof status !== 'string' || !HISTORY_STATUSES.includes(status)) {
        return res.status(400).json({
          message: 'Invalid status filter. Use completed or cancelled.',
        });
      }
      filter.status = status;
    }

    const tickets = await Ticket.find(filter)
      .sort({ completedAt: -1, createdAt: -1 })
      .populate('userId', 'name email role');

    return res.status(200).json({
      tickets,
    });
  } catch (error) {
    next(error);
  }
}
