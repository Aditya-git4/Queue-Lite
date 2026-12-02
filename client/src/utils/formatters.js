/**
 * Formats a numeric token number into a consistent zero-padded display label.
 */
export function formatTokenNumber(tokenNumber) {
  if (tokenNumber === null || tokenNumber === undefined) {
    return '—';
  }
  return `#${String(tokenNumber).padStart(3, '0')}`;
}

/**
 * Formats an ISO timestamp string into a clear local date and time.
 */
export function formatDateTime(value) {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formats an ISO timestamp string into a compact local time (e.g., 10:25 AM).
 */
export function formatTimeOnly(value) {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns the dynamic CSS className for a ticket status badge (Unit 1 demonstration).
 */
export function getStatusBadgeClass(status) {
  switch (status) {
    case 'waiting':
      return 'ql-badge ql-badge-waiting';
    case 'serving':
      return 'ql-badge ql-badge-serving';
    case 'completed':
      return 'ql-badge ql-badge-completed';
    case 'cancelled':
      return 'ql-badge ql-badge-cancelled';
    default:
      return 'ql-badge ql-badge-cancelled';
  }
}

/**
 * Returns a human-readable label for a ticket status.
 */
export function getStatusLabel(status) {
  switch (status) {
    case 'waiting':
      return 'Waiting';
    case 'serving':
      return 'Now Serving';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Unknown';
  }
}

/**
 * Extracts a safe user-facing error message from an Axios or Fetch error object.
 */
export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}
