const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Unit 3 Demonstration: Native Fetch API
 * Calls GET /api/health using the browser's built-in fetch() function
 * to verify Express backend and MongoDB connectivity.
 */
export async function fetchBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}
