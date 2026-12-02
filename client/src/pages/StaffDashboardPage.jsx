import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import QueueRefreshBar from '../components/QueueRefreshBar.jsx';
import QueueStatsCards from '../components/QueueStatsCards.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  extractErrorMessage,
  formatDateTime,
  formatTimeOnly,
  formatTokenNumber,
} from '../utils/formatters.js';

export default function StaffDashboardPage({ queueTitle = 'College Help Desk' }) {
  const [queueData, setQueueData] = useState(null);
  const [recentHistory, setRecentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  // Unit 2 Demonstration: useCallback memoized queue-refresh function passed to QueueRefreshBar
  const loadStaffQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [queueRes, historyRes] = await Promise.all([
        api.get('/queue'),
        api.get('/queue/history'),
      ]);
      setQueueData(queueRes.data);
      setRecentHistory((historyRes.data.tickets || []).slice(0, 5));
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load queue operations data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStaffQueue();
  }, [loadStaffQueue]);

  // Unit 2 Demonstration: useMemo computes derived queue statistics from live backend data
  const staffStats = useMemo(() => {
    const waitingList = queueData?.waitingTickets || [];
    const nextWaiting = waitingList.length > 0 ? waitingList[0] : null;

    return [
      {
        label: 'Currently Serving',
        value: queueData?.currentlyServing
          ? formatTokenNumber(queueData.currentlyServing.tokenNumber)
          : 'Idle',
        helper: queueData?.currentlyServing?.userId?.name || 'No active student',
        mono: true,
      },
      {
        label: 'Waiting Tickets',
        value: queueData?.totalWaiting ?? 0,
        helper: `Avg ${queueData?.averageServiceTime ?? 5} min service time`,
      },
      {
        label: 'Next Waiting Token',
        value: nextWaiting ? formatTokenNumber(nextWaiting.tokenNumber) : 'None',
        helper: nextWaiting?.userId?.name || 'Queue empty',
        mono: true,
      },
      {
        label: 'Completed Tickets',
        value: queueData?.completedCount ?? 0,
        helper: `${queueData?.cancelledCount ?? 0} cancelled`,
      },
    ];
  }, [queueData]);

  async function handleCallNext() {
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const response = await api.put('/queue/call-next');
      setFeedback(response.data.message || 'Called the next student in the queue.');
      await loadStaffQueue();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to call the next ticket.'));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCompleteCurrent() {
    if (!queueData?.currentlyServing) return;
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const response = await api.put(`/tickets/${queueData.currentlyServing._id}/complete`);
      setFeedback(response.data.message || 'Ticket marked as completed.');
      await loadStaffQueue();
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to complete the currently serving ticket.'));
    } finally {
      setActionLoading(false);
    }
  }

  const currentlyServing = queueData?.currentlyServing || null;
  const waitingTickets = queueData?.waitingTickets || [];

  return (
    <div>
      <QueueRefreshBar
        title={`${queueTitle} · Counter Control`}
        subtitle="Call students in strict FIFO order and complete active counter sessions"
        lastUpdated={lastUpdated}
        onRefresh={loadStaffQueue}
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

      <div className="mb-4">
        <QueueStatsCards stats={staffStats} />
      </div>

      {/* Counter Action Panel */}
      <div className="ql-card p-4 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <div className="ql-stat-label">Active Counter Session (Help Desk Counter 1)</div>
            {currentlyServing ? (
              <div className="mt-2">
                <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
                  <span className="ql-token-display">
                    {formatTokenNumber(currentlyServing.tokenNumber)}
                  </span>
                  <StatusBadge status="serving" />
                </div>
                <div className="small text-secondary">
                  Student:{' '}
                  <strong className="text-dark">
                    {currentlyServing.userId?.name || 'Student'}
                  </strong>{' '}
                  ({currentlyServing.userId?.email || '—'}) · Called at{' '}
                  <span className="ql-num">{formatTimeOnly(currentlyServing.calledAt)}</span>
                </div>
              </div>
            ) : (
              <div className="mt-2">
                <div className="h5 fw-bold mb-1">Counter Ready for Next Student</div>
                <p className="text-secondary small mb-0">
                  {waitingTickets.length > 0
                    ? `Next in line: ${formatTokenNumber(waitingTickets[0].tokenNumber)} (${waitingTickets[0].userId?.name || 'Student'}).`
                    : 'There are currently no waiting students in the queue.'}
                </p>
              </div>
            )}
          </div>

          <div className="col-lg-5 d-flex flex-wrap justify-content-lg-end gap-2">
            <button
              type="button"
              className="btn btn-primary text-nowrap"
              onClick={handleCallNext}
              disabled={actionLoading || Boolean(currentlyServing) || waitingTickets.length === 0}
            >
              {actionLoading && !currentlyServing ? 'Calling Next...' : 'Call Next Student'}
            </button>

            <button
              type="button"
              className="btn btn-success text-nowrap"
              onClick={handleCompleteCurrent}
              disabled={actionLoading || !currentlyServing}
            >
              {actionLoading && currentlyServing ? 'Completing...' : 'Complete Current Ticket'}
            </button>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ql-card overflow-hidden">
            <div className="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h2 className="h6 fw-semibold mb-0">Waiting Queue (FIFO Order)</h2>
              <span className="small text-secondary ql-num">{waitingTickets.length} waiting</span>
            </div>

            {loading && !queueData ? (
              <div className="p-4 text-secondary small">Loading waiting queue...</div>
            ) : waitingTickets.length === 0 ? (
              <div className="p-4 text-secondary small">
                The waiting queue is empty. New student tokens will appear here automatically on
                refresh.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table ql-table mb-0">
                  <thead>
                    <tr>
                      <th>Pos.</th>
                      <th>Token</th>
                      <th>Student</th>
                      <th>Issued</th>
                      <th className="text-end">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {waitingTickets.map((ticket, index) => (
                      <tr key={ticket._id} className={index === 0 ? 'ql-row-highlight' : ''}>
                        <td className="ql-num fw-semibold">{index + 1}</td>
                        <td className="ql-mono fw-semibold">
                          {formatTokenNumber(ticket.tokenNumber)}
                        </td>
                        <td>
                          <div className="fw-medium">{ticket.userId?.name || 'Student'}</div>
                          <div className="small text-secondary">{ticket.userId?.email || ''}</div>
                        </td>
                        <td className="small text-secondary ql-num">
                          {formatTimeOnly(ticket.createdAt)}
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

        <div className="col-lg-5">
          <div className="ql-card overflow-hidden">
            <div className="p-3 px-4 border-bottom d-flex align-items-center justify-content-between">
              <h2 className="h6 fw-semibold mb-0">Recent Processed Tickets</h2>
              <Link to="/staff/history" className="small fw-semibold text-decoration-none">
                All History &rarr;
              </Link>
            </div>

            {recentHistory.length === 0 ? (
              <div className="p-4 text-secondary small">
                Completed and cancelled tickets will appear here.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table ql-table mb-0">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Student</th>
                      <th>Status</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentHistory.map((ticket) => (
                      <tr key={ticket._id}>
                        <td className="ql-mono fw-semibold">
                          <Link
                            to={`/tickets/${ticket._id}`}
                            className="text-decoration-none text-dark"
                          >
                            {formatTokenNumber(ticket.tokenNumber)}
                          </Link>
                        </td>
                        <td className="small">{ticket.userId?.name || 'Student'}</td>
                        <td>
                          <StatusBadge status={ticket.status} />
                        </td>
                        <td className="small text-secondary ql-num">
                          {formatDateTime(ticket.completedAt || ticket.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
