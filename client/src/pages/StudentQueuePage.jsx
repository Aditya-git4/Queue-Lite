import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import QueueRefreshBar from '../components/QueueRefreshBar.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  extractErrorMessage,
  formatTimeOnly,
  formatTokenNumber,
} from '../utils/formatters.js';

export default function StudentQueuePage({ queueTitle = 'College Help Desk' }) {
  const [queueData, setQueueData] = useState(null);
  const [activeTicket, setActiveTicket] = useState(null);
  const [activeMetrics, setActiveMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [queueRes, myRes] = await Promise.all([api.get('/queue'), api.get('/tickets/my')]);
      setQueueData(queueRes.data);
      setActiveTicket(myRes.data.activeTicket || null);
      setActiveMetrics(myRes.data.activeMetrics || null);
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load the live queue.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  async function handleCancelWaitingTicket() {
    if (!activeTicket) return;
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.delete(`/tickets/${activeTicket._id}`);
      setFeedback(res.data.message || 'Your waiting token was cancelled.');
      await loadQueue();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not cancel your ticket.'));
    } finally {
      setActionLoading(false);
    }
  }

  const waitingTickets = queueData?.waitingTickets || [];
  const studentPosition = activeTicket
    ? waitingTickets.findIndex((t) => t._id === activeTicket._id) + 1
    : 0;

  return (
    <div>
      <QueueRefreshBar
        title={`${queueTitle} Live Queue`}
        subtitle="Real-time FIFO token order for Help Desk Counter 1"
        lastUpdated={lastUpdated}
        onRefresh={loadQueue}
        isRefreshing={loading}
      />

      {error && (
        <div className="alert alert-danger small" role="alert">
          {error}
        </div>
      )}

      {feedback && (
        <div className="alert alert-success small" role="status">
          {feedback}
        </div>
      )}

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <div className="ql-card p-4 h-100">
            <div className="ql-stat-label">Currently Serving at Counter 1</div>
            {queueData?.currentlyServing ? (
              <div className="d-flex align-items-center justify-content-between mt-2">
                <div>
                  <div className="ql-token-display">
                    {formatTokenNumber(queueData.currentlyServing.tokenNumber)}
                  </div>
                  <div className="small text-secondary mt-1">
                    Called at {formatTimeOnly(queueData.currentlyServing.calledAt)}
                  </div>
                </div>
                <StatusBadge status="serving" />
              </div>
            ) : (
              <div className="mt-2">
                <div className="h4 fw-bold text-secondary mb-1">Counter Idle</div>
                <div className="small text-secondary">
                  No student is currently being served at the counter.
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="ql-card p-4 h-100">
            <div className="ql-stat-label">Your Queue Status</div>
            {activeTicket ? (
              <div className="mt-2">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                  <span className="h4 fw-bold ql-mono mb-0">
                    {formatTokenNumber(activeTicket.tokenNumber)}
                  </span>
                  <StatusBadge status={activeTicket.status} />
                </div>

                {activeTicket.status === 'waiting' ? (
                  <div className="small text-secondary mb-3">
                    Position in waiting list:{' '}
                    <strong className="text-dark ql-num">#{studentPosition || '—'}</strong> ·
                    Estimated wait:{' '}
                    <strong className="text-dark ql-num">
                      ~{activeMetrics?.estimatedWaitMinutes ?? 0} min
                    </strong>{' '}
                    (estimate only)
                  </div>
                ) : (
                  <div className="small text-primary fw-semibold mb-3">
                    Your token is now being served at Help Desk Counter 1.
                  </div>
                )}

                <div className="d-flex flex-wrap gap-2">
                  <Link
                    to={`/tickets/${activeTicket._id}`}
                    className="btn btn-outline-secondary btn-sm"
                  >
                    Ticket Details
                  </Link>
                  {activeTicket.status === 'waiting' && (
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={handleCancelWaitingTicket}
                      disabled={actionLoading}
                    >
                      {actionLoading ? 'Cancelling...' : 'Cancel Waiting Token'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-2">
                <p className="small text-secondary mb-3">
                  You do not have an active ticket in the queue.
                </p>
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  Go to Dashboard to Generate Token
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="ql-card overflow-hidden">
        <div className="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
          <h2 className="h6 fw-semibold mb-0">Waiting Tokens (FIFO Order)</h2>
          <span className="small text-secondary ql-num">
            {waitingTickets.length} waiting · Avg {queueData?.averageServiceTime ?? 5} min/student
          </span>
        </div>

        {loading && !queueData ? (
          <div className="p-4 text-secondary small">Loading queue list...</div>
        ) : waitingTickets.length === 0 ? (
          <div className="p-4 text-secondary small">
            No students are currently waiting in the queue.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table ql-table mb-0">
              <thead>
                <tr>
                  <th>Queue Pos.</th>
                  <th>Token Number</th>
                  <th>Status</th>
                  <th>Issued Time</th>
                </tr>
              </thead>
              <tbody>
                {waitingTickets.map((ticket, index) => {
                  const isMine = activeTicket && ticket._id === activeTicket._id;
                  return (
                    <tr key={ticket._id} className={isMine ? 'ql-row-highlight' : ''}>
                      <td className="ql-num fw-semibold">{index + 1}</td>
                      <td className="ql-mono fw-semibold">
                        {formatTokenNumber(ticket.tokenNumber)}
                        {isMine && (
                          <span className="ms-2 small text-primary fw-semibold">(Your Token)</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="small text-secondary ql-num">
                        {formatTimeOnly(ticket.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
