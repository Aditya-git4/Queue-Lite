/**
 * In-memory JWT token holder for authenticated API calls.
 *
 * Holding the Bearer token in JavaScript memory instead of localStorage reduces
 * exposure to XSS scripts reading persistent browser storage. During client-side
 * React Router navigation, the token stays active for the full session.
 */
let activeAuthToken = null;

export function getAuthToken() {
  return activeAuthToken;
}

export function setAuthToken(token) {
  activeAuthToken = token || null;
}

export function clearAuthToken() {
  activeAuthToken = null;
}
