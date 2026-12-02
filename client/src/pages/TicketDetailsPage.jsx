import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  extractErrorMessage,
  formatDateTime,
  formatTokenNumber,
} from '../utils/formatters.js';

/**
 * Unit 2 Demonstration: Dynamic Route (/tickets/:ticketId) reading ticketId via useParams.
 */
export default function TicketDetailsPage() {
  const { ticketId } = useParams();
  const { user } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [waitMetrics, setWaitMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchTicketDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/tickets/${ticketId}`);
      setTicket(response.data.ticket);
      setWaitMetrics(response.data.waitMetrics);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load ticket details.'));
      setTicket(null);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    fetchTicketDetails();
  }, [fetchTicketDetails]);

  async function handleCancel() {
    if (!ticket) return;
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const response = await api.delete(`/tickets/${ticket._id}`);
      setTicket(response.data.ticket);
      setWaitMetrics(null);
      setFeedback(response.data.message || 'Ticket cancelled successfully.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to cancel this ticket.'));
    } finally {
      setActionLoading(false);
    }
  }

  const backLink = user?.role === 'staff' ? '/staff' : '/dashboard';
  const backLabel = user?.role === 'staff' ? 'Back to Staff Counter' : 'Back to Student Dashboard';

  return (
    <div className="container py-4" style={{ maxWidth: '780px' }}>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <Link to={backLink} className="btn btn-outline-secondary btn-sm text-nowrap">
          &larr; {backLabel}
        </Link>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm text-nowrap"
          onClick={fetchTicketDetails}
          disabled={loading}
        >
          Refresh Details
        </button>
      </div>

      {loading && (
        <div className="ql-card p-5 text-center text-secondary">
          <div className="spinner-border spinner-border-sm me-2" role="status" />
          Loading ticket details...
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!loading && feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}

      {!loading && ticket && (
        <div className="ql-card p-4 p-md-5">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 pb-4 mb-4 border-bottom">
            <div>
              <div className="small text-secondary mb-1">College Help Desk · Ticket Record</div>
              <div className="ql-token-display">{formatTokenNumber(ticket.tokenNumber)}</div>
            </div>
            <StatusBadge status={ticket.status} />
          </div>

          <dl className="row mb-0">
            <dt className="col-sm-4 text-secondary small py-2 border-bottom">Ticket ID</dt>
            <dd className="col-sm-8 ql-mono small py-2 mb-0 border-bottom text-break">
              {ticket._id}
            </dd>

            <dt className="col-sm-4 text-secondary small py-2 border-bottom">Student Name</dt>
            <dd className="col-sm-8 fw-semibold py-2 mb-0 border-bottom">
              {ticket.userId?.name || 'Student'}
            </dd>

            <dt className="col-sm-4 text-secondary small py-2 border-bottom">Student Email</dt>
            <dd className="col-sm-8 py-2 mb-0 border-bottom">{ticket.userId?.email || '—'}</dd>

            <dt className="col-sm-4 text-secondary small py-2 border-bottom">Created At</dt>
            <dd className="col-sm-8 ql-num py-2 mb-0 border-bottom">
              {formatDateTime(ticket.createdAt)}
            </dd>

            <dt className="col-sm-4 text-secondary small py-2 border-bottom">Called At</dt>
            <dd className="col-sm-8 ql-num py-2 mb-0 border-bottom">
              {formatDateTime(ticket.calledAt)}
            </dd>

            <dt className="col-sm-4 text-secondary small py-2 border-bottom">Completed At</dt>
            <dd className="col-sm-8 ql-num py-2 mb-0 border-bottom">
              {formatDateTime(ticket.completedAt)}
            </dd>

            {ticket.status === 'waiting' && waitMetrics && (
              <>
                <dt className="col-sm-4 text-secondary small py-2 border-bottom">People Ahead</dt>
                <dd className="col-sm-8 fw-semibold ql-num py-2 mb-0 border-bottom">
                  {waitMetrics.peopleAhead}
                </dd>

                <dt className="col-sm-4 text-secondary small pt-2">Estimated Waiting Time</dt>
                <dd className="col-sm-8 pt-2 mb-0">
                  <span className="fw-semibold ql-num">
                    ~{waitMetrics.estimatedWaitMinutes} minutes
                  </span>
                  <div className="small text-secondary">
                    This is an estimate based on average counter service time (
                    {waitMetrics.averageServiceTime} min), not a guaranteed time.
                  </div>
                </dd>
              </>
            )}
          </dl>

          {user?.role === 'student' && ticket.status === 'waiting' && (
            <div className="mt-4 pt-3 border-top d-flex justify-content-end">
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={handleCancel}
                disabled={actionLoading}
              >
                {actionLoading ? 'Cancelling...' : 'Cancel This Token'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
