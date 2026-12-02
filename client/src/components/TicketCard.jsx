import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import { formatDateTime, formatTokenNumber } from '../utils/formatters.js';

/**
 * Unit 1 Demonstration: Reusable TicketCard component receiving ticket data
 * and event handlers (onCancel) as props, with conditional rendering by status.
 */
export default function TicketCard({
  ticket,
  waitMetrics,
  currentlyServingToken,
  onCancel,
  isActionLoading = false,
  showDetailsLink = true,
}) {
  if (!ticket) {
    return null;
  }

  const isWaiting = ticket.status === 'waiting';
  const isServing = ticket.status === 'serving';

  return (
    <div className="ql-card p-4">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
        <div>
          <div className="text-secondary small mb-1">College Help Desk Token</div>
          <div className="ql-token-display">{formatTokenNumber(ticket.tokenNumber)}</div>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      {isServing && (
        <div className="alert alert-primary py-2 px-3 mb-3 small" role="status">
          Your token is currently being served at Help Desk Counter 1. Please proceed to the desk.
        </div>
      )}

      {isWaiting && waitMetrics && (
        <div className="row g-3 mb-3 pt-2 border-top">
          <div className="col-sm-4">
            <div className="ql-stat-label">Currently Serving</div>
            <div className="fw-semibold fs-5 ql-mono">
              {currentlyServingToken ? formatTokenNumber(currentlyServingToken) : 'None'}
            </div>
          </div>
          <div className="col-sm-4">
            <div className="ql-stat-label">People Ahead</div>
            <div className="fw-semibold fs-5 ql-num">{waitMetrics.peopleAhead}</div>
          </div>
          <div className="col-sm-4">
            <div className="ql-stat-label">Estimated Wait</div>
            <div className="fw-semibold fs-5 ql-num">
              ~{waitMetrics.estimatedWaitMinutes} min
            </div>
            <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
              Estimate only (avg {waitMetrics.averageServiceTime} min/student)
            </div>
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top text-secondary small">
        <span className="ql-num">Issued: {formatDateTime(ticket.createdAt)}</span>

        <div className="d-flex flex-wrap align-items-center gap-2">
          {showDetailsLink && (
            <Link
              to={`/tickets/${ticket._id}`}
              className="btn btn-outline-secondary btn-sm text-nowrap"
            >
              View Details
            </Link>
          )}

          {isWaiting && typeof onCancel === 'function' && (
            <button
              type="button"
              className="btn btn-outline-danger btn-sm text-nowrap"
              onClick={() => onCancel(ticket._id)}
              disabled={isActionLoading}
            >
              {isActionLoading ? 'Cancelling...' : 'Cancel Token'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
