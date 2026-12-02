import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  extractErrorMessage,
  formatDateTime,
  formatTokenNumber,
} from '../utils/formatters.js';

const FILTER_OPTIONS = [
  { value: '', label: 'All History' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

/**
 * Unit 2 Demonstration:
 * 1. Lazily loaded via React.lazy() and Suspense in App.jsx
 * 2. Uses useSearchParams() to synchronize ?status=completed / ?status=cancelled with API queries
 */
export default function StudentHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || '';

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = statusFilter ? `/tickets/my?status=${statusFilter}` : '/tickets/my';
      const response = await api.get(endpoint);
      const fetched = response.data.tickets || [];

      // When "All History" is selected, display completed and cancelled tickets
      const historyItems = statusFilter
        ? fetched
        : fetched.filter((t) => t.status === 'completed' || t.status === 'cancelled');

      setTickets(historyItems);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load your ticket history.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  function handleFilterChange(nextStatus) {
    if (nextStatus) {
      setSearchParams({ status: nextStatus });
    } else {
      setSearchParams({});
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold mb-1">Ticket History</h1>
          <p className="text-secondary small mb-0">
            Review your past College Help Desk tokens and filter by completion status.
          </p>
        </div>

        <div className="ql-filter-group" role="group" aria-label="Filter ticket history">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              className={`ql-filter-btn ${statusFilter === option.value ? 'active' : ''}`}
              onClick={() => handleFilterChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-danger small" role="alert">
          {error}
        </div>
      )}

      <div className="ql-card overflow-hidden">
        {loading ? (
          <div className="p-4 text-secondary small">
            <div className="spinner-border spinner-border-sm me-2" role="status" />
            Loading ticket history...
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-4 text-secondary small">
            No {statusFilter || 'past'} tickets found yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table ql-table mb-0">
              <thead>
                <tr>
                  <th>Token Number</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Called At</th>
                  <th>Completed At</th>
                  <th className="text-end">Details</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="ql-mono fw-semibold">
                      {formatTokenNumber(ticket.tokenNumber)}
                    </td>
                    <td>
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="small text-secondary ql-num">
                      {formatDateTime(ticket.createdAt)}
                    </td>
                    <td className="small text-secondary ql-num">
                      {formatDateTime(ticket.calledAt)}
                    </td>
                    <td className="small text-secondary ql-num">
                      {formatDateTime(ticket.completedAt)}
                    </td>
                    <td className="text-end">
                      <Link
                        to={`/tickets/${ticket._id}`}
                        className="small fw-semibold text-decoration-none"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
