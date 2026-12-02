import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import Counter from '../models/Counter.js';

const VALID_STATUSES = ['waiting', 'serving', 'completed', 'cancelled'];
const DEFAULT_AVERAGE_SERVICE_MINUTES = 5;

/**
 * Calculates the average service time (in minutes) based on completed tickets.
 * Falls back to 5 minutes when no completed tickets with duration exist yet.
 */
export async function calculateAverageServiceTime() {
  const completedTickets = await Ticket.find({
    status: 'completed',
    calledAt: { $ne: null },
    completedAt: { $ne: null },
  })
    .sort({ completedAt: -1 })
    .limit(20)
    .select('calledAt completedAt');

  if (completedTickets.length === 0) {
    return DEFAULT_AVERAGE_SERVICE_MINUTES;
  }

  let totalMinutes = 0;
  let validCount = 0;

  for (const ticket of completedTickets) {
    const durationMs = new Date(ticket.completedAt).getTime() - new Date(ticket.calledAt).getTime();
    if (durationMs > 0) {
      totalMinutes += durationMs / 60000;
      validCount += 1;
    }
  }

  if (validCount === 0) {
    return DEFAULT_AVERAGE_SERVICE_MINUTES;
  }

  // Keep estimate practical (at least 1 minute) and rounded to 1 decimal or whole minute
  const average = Math.round(totalMinutes / validCount);
  return Math.max(1, average);
}

/**
 * Computes waiting-time estimate for a specific ticket.
 * Formula: (number of waiting tickets ahead + currently serving count) * averageServiceTime
 */
export async function buildTicketQueueMetrics(ticket, averageServiceTime) {
  const avgTime = averageServiceTime ?? (await calculateAverageServiceTime());

  if (ticket.status === 'serving') {
    return {
      peopleAhead: 0,
      currentlyServingCount: 1,
      averageServiceTime: avgTime,
      estimatedWaitMinutes: 0,
      isEstimate: true,
    };
  }

  if (ticket.status !== 'waiting') {
    return {
      peopleAhead: 0,
      currentlyServingCount: 0,
      averageServiceTime: avgTime,
      estimatedWaitMinutes: 0,
      isEstimate: true,
    };
  }

  // Count waiting tickets created earlier (FIFO order using createdAt, then tokenNumber tie-breaker)
  const peopleAhead = await Ticket.countDocuments({
    status: 'waiting',
    $or: [
      { createdAt: { $lt: ticket.createdAt } },
      { createdAt: ticket.createdAt, tokenNumber: { $lt: ticket.tokenNumber } },
    ],
  });

  const currentlyServingCount = await Ticket.countDocuments({ status: 'serving' });
  const estimatedWaitMinutes = (peopleAhead + currentlyServingCount) * avgTime;

  return {
    peopleAhead,
    currentlyServingCount,
    averageServiceTime: avgTime,
    estimatedWaitMinutes,
    isEstimate: true,
  };
}

/**
 * POST /api/tickets
 * Generates a new sequential digital token for an authenticated student.
 * Prevents duplicate active tickets (waiting or serving) for the same student.
 */
export async function createTicket(req, res, next) {
  try {
    const existingActiveTicket = await Ticket.findOne({
      userId: req.user._id,
      status: { $in: ['waiting', 'serving'] },
    });

    if (existingActiveTicket) {
      return res.status(409).json({
        message: `You already have an active ticket (Token #${existingActiveTicket.tokenNumber}, status: ${existingActiveTicket.status}).`,
        activeTicket: existingActiveTicket,
      });
    }

    // Atomic MongoDB increment ensures sequential, unique token numbers even under concurrent requests.
    const counter = await Counter.findOneAndUpdate(
      { name: 'college-helpdesk' },
      { $inc: { currentValue: 1 } },
      { returnDocument: 'after', upsert: true }
    );

    const ticket = await Ticket.create({
      userId: req.user._id,
      tokenNumber: counter.currentValue,
      status: 'waiting',
    });

    const populatedTicket = await Ticket.findById(ticket._id).populate('userId', 'name email role');
    const waitMetrics = await buildTicketQueueMetrics(populatedTicket);

    return res.status(201).json({
      message: `Token #${populatedTicket.tokenNumber} generated successfully.`,
      ticket: populatedTicket,
      waitMetrics,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/tickets/my
 * Returns tickets belonging to the logged-in student.
 * Supports optional ?status=completed|cancelled|waiting|serving query parameter.
 */
export async function getMyTickets(req, res, next) {
  try {
    const { status } = req.query;
    const filter = { userId: req.user._id };

    if (status !== undefined && status !== '') {
      if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          message: 'Invalid status filter. Use waiting, serving, completed, or cancelled.',
        });
      }
      filter.status = status;
    }

    const tickets = await Ticket.find(filter)
      .sort({ createdAt: -1 })
      .populate('userId', 'name email role');

    const activeTicket = await Ticket.findOne({
      userId: req.user._id,
      status: { $in: ['waiting', 'serving'] },
    }).populate('userId', 'name email role');

    const averageServiceTime = await calculateAverageServiceTime();
    const activeMetrics = activeTicket
      ? await buildTicketQueueMetrics(activeTicket, averageServiceTime)
      : null;

    return res.status(200).json({
      tickets,
      activeTicket,
      activeMetrics,
      averageServiceTime,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/tickets/:id
 * Returns full ticket details.
 * Students can only inspect their own tickets; staff can inspect any ticket.
 */
export async function getTicketById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid ticket ID format.',
      });
    }

    const ticket = await Ticket.findById(id).populate('userId', 'name email role');
    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found.',
      });
    }

    const isOwner = ticket.userId._id.toString() === req.user._id.toString();
    const isStaff = req.user.role === 'staff';

    if (!isOwner && !isStaff) {
      return res.status(403).json({
        message: 'You are not authorized to view this ticket.',
      });
    }

    const waitMetrics = await buildTicketQueueMetrics(ticket);

    return res.status(200).json({
      ticket,
      waitMetrics,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/tickets/:id
 * Logically cancels a student's own waiting ticket (sets status to "cancelled").
 * Does not permanently remove the ticket record from MongoDB.
 */
export async function cancelTicket(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid ticket ID format.',
      });
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found.',
      });
    }

    if (ticket.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You can only cancel your own tickets.',
      });
    }

    if (ticket.status !== 'waiting') {
      return res.status(409).json({
        message: `Cannot cancel this ticket because its current status is "${ticket.status}". Only waiting tickets can be cancelled.`,
      });
    }

    ticket.status = 'cancelled';
    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id).populate('userId', 'name email role');

    return res.status(200).json({
      message: `Token #${updatedTicket.tokenNumber} has been cancelled.`,
      ticket: updatedTicket,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/tickets/:id/complete
 * Staff-only endpoint to mark a currently serving ticket as completed.
 */
export async function completeTicket(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid ticket ID format.',
      });
    }

    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found.',
      });
    }

    if (ticket.status !== 'serving') {
      return res.status(409).json({
        message: `Only a currently serving ticket can be marked as completed. Current status: "${ticket.status}".`,
      });
    }

    ticket.status = 'completed';
    ticket.completedAt = new Date();
    await ticket.save();

    const updatedTicket = await Ticket.findById(ticket._id).populate('userId', 'name email role');

    return res.status(200).json({
      message: `Token #${updatedTicket.tokenNumber} marked as completed.`,
      ticket: updatedTicket,
    });
  } catch (error) {
    next(error);
  }
}
