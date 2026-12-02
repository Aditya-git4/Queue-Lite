import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import StudentLayout from './layouts/StudentLayout.jsx';
import StaffLayout from './layouts/StaffLayout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import StudentDashboardPage from './pages/StudentDashboardPage.jsx';
import StudentQueuePage from './pages/StudentQueuePage.jsx';
import StaffDashboardPage from './pages/StaffDashboardPage.jsx';
import TicketDetailsPage from './pages/TicketDetailsPage.jsx';

// Unit 2 Demonstration: Lazy Routing with React.lazy and Suspense
const StudentHistoryPage = lazy(() => import('./pages/StudentHistoryPage.jsx'));
const StaffHistoryPage = lazy(() => import('./pages/StaffHistoryPage.jsx'));

const QUEUE_TITLE = 'College Help Desk';

function LazyPageFallback() {
  return (
    <div className="ql-card p-4 text-secondary small">
      <div className="spinner-border spinner-border-sm me-2" role="status" />
      Loading page module...
    </div>
  );
}

/**
 * Unit 2 Demonstration:
 * BrowserRouter, Routes, Route, nested layouts, index routes, dynamic routes (/tickets/:ticketId),
 * lazy routes with Suspense, role-protected routes, and passing props to route element components.
 */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route index element={<LandingPage queueTitle={QUEUE_TITLE} />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected Student Nested Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLayout queueTitle={QUEUE_TITLE} />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboardPage queueTitle={QUEUE_TITLE} />} />
            <Route path="queue" element={<StudentQueuePage queueTitle={QUEUE_TITLE} />} />
            <Route
              path="history"
              element={
                <Suspense fallback={<LazyPageFallback />}>
                  <StudentHistoryPage />
                </Suspense>
              }
            />
          </Route>

          {/* Protected Staff Nested Routes */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['staff']}>
                <StaffLayout queueTitle={QUEUE_TITLE} />
              </ProtectedRoute>
            }
          >
            <Route index element={<StaffDashboardPage queueTitle={QUEUE_TITLE} />} />
            <Route
              path="history"
              element={
                <Suspense fallback={<LazyPageFallback />}>
                  <StaffHistoryPage />
                </Suspense>
              }
            />
          </Route>

          {/* Dynamic Ticket Details Route (accessible by ticket owner or staff) */}
          <Route
            path="/tickets/:ticketId"
            element={
              <ProtectedRoute allowedRoles={['student', 'staff']}>
                <TicketDetailsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
