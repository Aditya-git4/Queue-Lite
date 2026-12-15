import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchBackendHealth } from '../services/healthService.js';
import { useAuth } from '../hooks/useAuth.js';

const STEPS = [
  {
    number: '01',
    title: 'Register or Sign In',
    description:
      'Create a student account in seconds or sign in with your college email to access the Help Desk portal.',
  },
  {
    number: '02',
    title: 'Generate a Digital Token',
    description:
      'Request a sequential token number for the College Help Desk. Each student holds one active token at a time.',
  },
  {
    number: '03',
    title: 'Track Progress & Arrive on Time',
    description:
      'Monitor the currently serving token, people ahead of you, and estimated wait time from anywhere on campus.',
  },
];

const BENEFITS = [
  {
    title: 'No Physical Waiting Lines',
    description:
      'Stay in the library, canteen, or study hall while your turn approaches instead of standing outside the counter.',
  },
  {
    title: 'Fair First-Come, First-Served Order',
    description:
      'Atomic MongoDB counters issue strictly sequential tokens processed in FIFO order by Help Desk Counter 1.',
  },
  {
    title: 'Transparent Wait Estimates',
    description:
      'Wait times are calculated dynamically from active queue length and average counter service duration.',
  },
  {
    title: 'Dedicated Staff Counter Controls',
    description:
      'Help desk staff call the next waiting student, complete the active ticket, and inspect complete service history.',
  },
];

export default function LandingPage({ queueTitle = 'College Help Desk' }) {
  const { isAuthenticated, user } = useAuth();

  // Unit 3 Demonstration: Native Fetch API calling GET /api/health on page load
  useEffect(() => {
    fetchBackendHealth().catch(() => {
      // Silently ignore if backend is waking up from sleep
    });
  }, []);

  const dashboardPath = user?.role === 'staff' ? '/staff' : '/dashboard';

  return (
    <div>
      <section className="ql-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-9">
              <div className="text-secondary small fw-semibold mb-2">
                {queueTitle} · Digital Token Portal
              </div>
              <h1 className="ql-hero-title mb-3">
                Skip the physical line at the College Help Desk.
              </h1>
              <p className="lead text-secondary mb-4" style={{ maxWidth: '58ch' }}>
                QueueLite lets students generate digital queue tokens, monitor live waiting
                positions, and review ticket history while help desk staff process requests in
                strict first-come, first-served order.
              </p>

              <div className="d-flex flex-wrap align-items-center gap-3">
                {isAuthenticated ? (
                  <Link to={dashboardPath} className="btn btn-primary px-4 py-2 text-nowrap">
                    Go to Your Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary px-4 py-2 text-nowrap">
                      Register as Student
                    </Link>
                    <Link to="/login" className="btn btn-outline-secondary px-4 py-2 text-nowrap">
                      Sign In (Student / Staff)
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="ql-section border-bottom bg-light">
        <div className="container">
          <div className="mb-4">
            <h2 className="h3 fw-bold mb-2">How QueueLite Works</h2>
            <p className="text-secondary mb-0">
              Three straightforward steps replace crowded hallways with a clear digital queue.
            </p>
          </div>

          <div className="row g-4">
            {STEPS.map((step) => (
              <div key={step.number} className="col-md-4">
                <div className="ql-card p-4 h-100">
                  <div className="ql-mono text-primary fw-semibold small mb-2">{step.number}.</div>
                  <h3 className="h5 fw-semibold mb-2">{step.title}</h3>
                  <p className="text-secondary small mb-0">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="benefits" className="ql-section bg-white">
        <div className="container">
          <div className="mb-4">
            <h2 className="h3 fw-bold mb-2">Built for Campus Clarity</h2>
            <p className="text-secondary mb-0">
              Designed specifically for a single College Help Desk queue with clear roles for
              students and staff.
            </p>
          </div>

          <div className="row g-4">
            {BENEFITS.map((item) => (
              <div key={item.title} className="col-md-6">
                <div className="ql-card p-4 h-100">
                  <h3 className="h6 fw-semibold mb-2">{item.title}</h3>
                  <p className="text-secondary small mb-0">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
