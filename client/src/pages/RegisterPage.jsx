import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

/**
 * Unit 1 & Unit 3 Demonstration: Controlled Registration Form using useState and Axios POST.
 */
export default function RegisterPage() {
  const { register, loading, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
    clearError();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName || !trimmedEmail || !formData.password || !formData.confirmPassword) {
      setFormError('All fields are required.');
      return;
    }

    if (trimmedName.length < 2) {
      setFormError('Full name must be at least 2 characters long.');
      return;
    }

    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    try {
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password: formData.password,
      });
      setSuccessMessage('Registration successful. Redirecting to your student dashboard...');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(err.message || 'Unable to register account. Please try again.');
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="ql-card p-4 p-md-5">
            <h1 className="h4 fw-bold mb-1">Student Registration</h1>
            <p className="text-secondary small mb-4">
              Create your QueueLite student account to request College Help Desk tokens.
            </p>

            {formError && (
              <div className="alert alert-danger small py-2" role="alert">
                {formError}
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success small py-2" role="status">
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="register-name" className="form-label small fw-semibold">
                  Full Name
                </label>
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Aarav Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="register-email" className="form-label small fw-semibold">
                  College Email
                </label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  className="form-control"
                  placeholder="student@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="register-password" className="form-label small fw-semibold">
                  Password
                </label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  className="form-control"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="register-confirm" className="form-label small fw-semibold">
                  Confirm Password
                </label>
                <input
                  id="register-confirm"
                  name="confirmPassword"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Student Account'}
              </button>
            </form>

            <div className="text-center small text-secondary mt-4 pt-3 border-top">
              Already have an account?{' '}
              <Link to="/login" className="fw-semibold text-decoration-none">
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
