import { Link, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

/**
 * Shared layout for public pages (Landing, Login, Register).
 */
export default function PublicLayout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <footer className="bg-white border-top py-4 mt-auto">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3 small text-secondary">
          <div>
            <span className="fw-semibold text-dark">QueueLite</span> · College Help Desk Queue Management
          </div>
          <div className="d-flex align-items-center gap-3">
            <Link to="/login" className="text-decoration-none text-secondary">
              Sign In
            </Link>
            <Link to="/register" className="text-decoration-none text-secondary">
              Student Registration
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
