import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import QueueRefreshBar from '../components/QueueRefreshBar.jsx';
import QueueStatsCards from '../components/QueueStatsCards.jsx';
import TicketCard from '../components/TicketCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  extractErrorMessage,
  formatDateTime,
  formatTokenNumber,
} from '../utils/formatters.js';

export default function StudentDashboardPage({ queueTitle = 'College Help Desk' }) {
  const { user } = useAuth();

  const [queueData, setQueueData] = useState(null);
  const [myTickets, setMyTickets] = useState([]);
  const [activeTicket, setActiveTicket] = useState(null);
  const [activeMetrics, setActiveMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  // Unit 2 Demonstration: useCallback memoizes the queue-refresh function passed to QueueRefreshBar
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [queueResponse, myTicketsResponse] = await Promise.all([
        api.get('/queue'),
        api.get('/tickets/my'),
      ]);

      setQueueData(queueResponse.data);
      setMyTickets(myTicketsResponse.data.tickets || []);
      setActiveTicket(myTicketsResponse.data.activeTicket || null);
      setActiveMetrics(myTicketsResponse.data.activeMetrics || null);
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load student dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Unit 2 Demonstration: useMemo computes derived dashboard statistics from ticket & queue state
  const summaryStats = useMemo(() => {
    const currentlyServing = queueData?.currentlyServing
      ? formatTokenNumber(queueData.currentlyServing.tokenNumber)
      : 'None';

    const peopleAhead = activeTicket
      ? activeMetrics?.peopleAhead ?? 0
      : queueData?.totalWaiting ?? 0;

    const estimatedWait = activeTicket
      ? activeMetrics?.estimatedWaitMinutes ?? 0
      : queueData?.estimatedWaitForNewTicket ?? 0;

    const completedPersonalCount = myTickets.filter((t) => t.status === 'completed').length;

    return [
      {
        label: 'Currently Serving',
        value: currentlyServing,
        helper: 'Help Desk Counter 1',
        mono: true,
      },
      {
        label: activeTicket ? 'People Ahead of You' : 'Students Waiting',
        value: peopleAhead,
        helper: activeTicket ? 'In FIFO queue order' : 'Currently in queue',
      },
      {
        label: 'Estimated Wait',
        value: `~${estimatedWait} min`,
        helper: 'Estimate, not a guarantee',
      },
      {
        label: 'Your Completed Visits',
        value: completedPersonalCount,
        helper: `${myTickets.length} total tickets issued`,
      },
    ];
  }, [queueData, activeTicket, activeMetrics, myTickets]);

  const recentHistory = useMemo(() => {
    return myTickets.filter((t) => t.status === 'completed' || t.status === 'cancelled').slice(0, 5);
  }, [myTickets]);

  async function handleGenerateToken() {
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const response = await api.post('/tickets');
      setFeedback(response.data.message || 'Digital token generated successfully.');
      await loadDashboardData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not generate a new token.'));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCancelToken(ticketId) {
    setActionLoading(true);
    setError('');
    setFeedback('');
    try {
      const response = await api.delete(`/tickets/${ticketId}`);
      setFeedback(response.data.message || 'Token cancelled.');
      await loadDashboardData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not cancel the token.'));
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div>
      <QueueRefreshBar
        title={`Welcome, ${user?.name || 'Student'}`}
        subtitle={`${queueTitle} · Digital Queue Dashboard`}
        lastUpdated={lastUpdated}
        onRefresh={loadDashboardData}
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
        <QueueStatsCards stats={summaryStats} />
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 fw-semibold mb-0">Your Active Token</h2>
            <Link to="/dashboard/queue" className="small fw-semibold text-decoration-none">
              View Live Queue &rarr;
            </Link>
          </div>

          {loading && !queueData ? (
            <div className="ql-card p-4 text-secondary small">
              <div className="spinner-border spinner-border-sm me-2" role="status" />
              Loading your active ticket...
            </div>
          ) : activeTicket ? (
            <TicketCard
              ticket={activeTicket}
              waitMetrics={activeMetrics}
              currentlyServingToken={queueData?.currentlyServing?.tokenNumber}
              onCancel={handleCancelToken}
              isActionLoading={actionLoading}
            />
          ) : (
            <div className="ql-card p-4">
              <h3 className="h6 fw-semibold mb-2">No Active Token Right Now</h3>
              <p className="text-secondary small mb-3">
                You do not currently hold a waiting or serving token for the {queueTitle}. Generate
                a digital token to join the queue without standing in line.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGenerateToken}
                disabled={actionLoading}
              >
                {actionLoading ? 'Generating Token...' : 'Generate Token'}
              </button>
            </div>
          )}
        </div>

        <div className="col-lg-5">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="h5 fw-semibold mb-0">Recent Ticket History</h2>
            <Link to="/dashboard/history" className="small fw-semibold text-decoration-none">
              Full History &rarr;
            </Link>
          </div>

          <div className="ql-card overflow-hidden">
            {recentHistory.length === 0 ? (
              <div className="p-4 text-secondary small">
                Completed and cancelled tokens will appear here after your visits.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table ql-table mb-0">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Status</th>
                      <th>Issued</th>
                      <th className="text-end">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentHistory.map((ticket) => (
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
      </div>
    </div>
  );
}
