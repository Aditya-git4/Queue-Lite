import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Nested layout for Staff Counter Portal (/staff, /staff/history).
 */
export default function StaffLayout({ queueTitle = 'College Help Desk' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="ql-shell">
      <aside className="ql-sidebar p-3">
        <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
          <Link to="/staff" className="ql-brand">
            QueueLite
          </Link>
          <span className="small text-secondary">Staff Counter</span>
        </div>

        <nav className="d-flex flex-row flex-lg-column gap-1 flex-wrap" aria-label="Staff sidebar">
          <NavLink to="/staff" end className="ql-sidebar-link">
            Counter Queue
          </NavLink>
          <NavLink to="/staff/history" className="ql-sidebar-link">
            Queue History
          </NavLink>
        </nav>

        <div className="mt-auto pt-4 d-none d-lg-block border-top">
          <div className="small fw-semibold text-dark text-truncate">{user?.name}</div>
          <div className="small text-secondary text-truncate mb-3">{user?.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline-secondary btn-sm w-100"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <div className="ql-main">
        <header className="ql-topbar">
          <div className="small text-secondary">
            <span className="fw-semibold text-dark">{queueTitle}</span> · Counter 1 Operations
          </div>
          <div className="d-flex align-items-center gap-3">
            <span className="small text-secondary d-none d-sm-inline">{user?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-secondary btn-sm d-lg-none text-nowrap"
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="ql-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
