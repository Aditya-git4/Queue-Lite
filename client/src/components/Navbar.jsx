import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Clean 3-zone top navigation bar for public pages.
 */
export default function Navbar() {
  const { isAuthenticated, user } = useAuth();

  const dashboardPath = user?.role === 'staff' ? '/staff' : '/dashboard';

  return (
    <header className="ql-navbar sticky-top">
      <div className="container d-flex align-items-center justify-content-between gap-4 py-3">
        <Link to="/" className="ql-brand">
          QueueLite
        </Link>

        <nav className="d-none d-md-flex align-items-center gap-4" aria-label="Main navigation">
          <NavLink to="/" end className="ql-nav-link">
            Home
          </NavLink>
          <a href="#how-it-works" className="ql-nav-link">
            How It Works
          </a>
          <a href="#benefits" className="ql-nav-link">
            Benefits
          </a>
          <NavLink to="/login" className="ql-nav-link">
            Sign In
          </NavLink>
        </nav>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          {isAuthenticated ? (
            <Link to={dashboardPath} className="btn btn-primary btn-sm px-3 py-2 text-nowrap">
              Open Dashboard
            </Link>
          ) : (
            <Link to="/register" className="btn btn-primary btn-sm px-3 py-2 text-nowrap">
              Get Started
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
