import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  extractErrorMessage,
  formatDateTime,
  formatTokenNumber,
} from '../utils/formatters.js';

const STAFF_FILTERS = [
  { value: '', label: 'All Processed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function StaffHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || '';

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = statusFilter ? `/queue/history?status=${statusFilter}` : '/queue/history';
      const response = await api.get(endpoint);
      setTickets(response.data.tickets || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load queue history.'));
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
          <h1 className="h4 fw-bold mb-1">Queue History</h1>
          <p className="text-secondary small mb-0">
            Complete audit record of completed and cancelled College Help Desk tokens.
          </p>
        </div>

        <div className="ql-filter-group" role="group" aria-label="Filter queue history">
          {STAFF_FILTERS.map((option) => (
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
            Loading queue history...
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-4 text-secondary small">
            No {statusFilter || 'processed'} tickets found yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table ql-table mb-0">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Student</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Called</th>
                  <th>Completed</th>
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
                      <div className="fw-medium">{ticket.userId?.name || 'Student'}</div>
                      <div className="small text-secondary">{ticket.userId?.email || ''}</div>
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
                        View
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
