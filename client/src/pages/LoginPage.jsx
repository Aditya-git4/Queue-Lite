import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Unit 2 Demonstration: useRef to focus the email input automatically on page mount,
 * useEffect to check initial staff setup state, and AuthContext login.
 */
export default function LoginPage() {
  const { login, setupInitialStaff, loading, clearError } = useAuth();
  const navigate = useNavigate();

  // Unit 2: useRef focuses the email input immediately when the login page opens
  const emailInputRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  // First-time staff account claim state (shown ONLY when zero staff accounts exist in MongoDB)
  const [needsStaffSetup, setNeedsStaffSetup] = useState(false);
  const [showStaffSetupForm, setShowStaffSetupForm] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: 'Help Desk Coordinator',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [staffSetupError, setStaffSetupError] = useState('');

  useEffect(() => {
    if (emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function checkStaffSetup() {
      try {
        const res = await api.get('/auth/staff-setup-status');
        if (active && res.data?.needsStaffSetup) {
          setNeedsStaffSetup(true);
        }
      } catch {
        // Ignore silently; normal login remains available
      }
    }
    checkStaffSetup();
    return () => {
      active = false;
    };
  }, []);

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setFormError('');
    clearError();

    if (!email.trim() || !password) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    try {
      const user = await login({ email: email.trim(), password });
      if (user.role === 'staff') {
        navigate('/staff', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setFormError(err.message || 'Invalid email or password.');
    }
  }

  async function handleStaffSetupSubmit(event) {
    event.preventDefault();
    setStaffSetupError('');

    const cleanName = staffForm.name.trim();
    const cleanEmail = staffForm.email.trim();

    if (!cleanName || !cleanEmail || !staffForm.password || !staffForm.confirmPassword) {
      setStaffSetupError('All fields are required to configure the initial staff account.');
      return;
    }

    if (staffForm.password.length < 6) {
      setStaffSetupError('Staff password must be at least 6 characters long.');
      return;
    }

    if (staffForm.password !== staffForm.confirmPassword) {
      setStaffSetupError('Staff passwords do not match.');
      return;
    }

    try {
      await setupInitialStaff({
        name: cleanName,
        email: cleanEmail,
        password: staffForm.password,
      });
      navigate('/staff', { replace: true });
    } catch (err) {
      setStaffSetupError(err.message || 'Could not configure staff account.');
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="ql-card p-4 p-md-5">
            <h1 className="h4 fw-bold mb-1">Sign In to QueueLite</h1>
            <p className="text-secondary small mb-4">
              Students and College Help Desk staff sign in with their registered credentials.
            </p>

            {formError && (
              <div className="alert alert-danger small py-2" role="alert">
                {formError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="login-email" className="form-label small fw-semibold">
                  Email Address
                </label>
                <input
                  ref={emailInputRef}
                  id="login-email"
                  type="email"
                  className="form-control"
                  placeholder="name@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="login-password" className="form-label small fw-semibold">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="text-center small text-secondary mt-4 pt-3 border-top">
              New student?{' '}
              <Link to="/register" className="fw-semibold text-decoration-none">
                Register for a student account
              </Link>
            </div>
          </div>

          {needsStaffSetup && (
            <div className="ql-card p-4 mt-4">
              <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                <h2 className="h6 fw-semibold mb-0">First-Time Staff Account Setup</h2>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm text-nowrap"
                  onClick={() => setShowStaffSetupForm((prev) => !prev)}
                >
                  {showStaffSetupForm ? 'Hide Setup' : 'Claim Staff Account'}
                </button>
              </div>
              <p className="text-secondary small mb-0">
                No staff account has been seeded yet in this environment. You can run{' '}
                <code className="ql-mono">npm run seed</code> with environment variables or create
                the initial Help Desk staff account here once.
              </p>

              {showStaffSetupForm && (
                <form onSubmit={handleStaffSetupSubmit} className="mt-3 pt-3 border-top" noValidate>
                  {staffSetupError && (
                    <div className="alert alert-danger small py-2" role="alert">
                      {staffSetupError}
                    </div>
                  )}

                  <div className="mb-2">
                    <label htmlFor="staff-setup-name" className="form-label small fw-semibold">
                      Staff Name
                    </label>
                    <input
                      id="staff-setup-name"
                      type="text"
                      className="form-control form-control-sm"
                      value={staffForm.name}
                      onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="mb-2">
                    <label htmlFor="staff-setup-email" className="form-label small fw-semibold">
                      Staff Email
                    </label>
                    <input
                      id="staff-setup-email"
                      type="email"
                      className="form-control form-control-sm"
                      placeholder="staff@college.edu"
                      value={staffForm.email}
                      onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                      required
                    />
                  </div>

                  <div className="mb-2">
                    <label htmlFor="staff-setup-password" className="form-label small fw-semibold">
                      Password
                    </label>
                    <input
                      id="staff-setup-password"
                      type="password"
                      className="form-control form-control-sm"
                      placeholder="Minimum 6 characters"
                      value={staffForm.password}
                      onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="staff-setup-confirm" className="form-label small fw-semibold">
                      Confirm Password
                    </label>
                    <input
                      id="staff-setup-confirm"
                      type="password"
                      className="form-control form-control-sm"
                      placeholder="Re-enter staff password"
                      value={staffForm.confirmPassword}
                      onChange={(e) =>
                        setStaffForm({ ...staffForm, confirmPassword: e.target.value })
                      }
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary btn-sm w-100" disabled={loading}>
                    {loading ? 'Creating Staff Account...' : 'Create Initial Staff Account'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
