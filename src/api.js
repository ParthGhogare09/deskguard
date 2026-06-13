const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API Request Failed');
  }

  return data;
}

export const api = {
  // Fetch complete system state (desks, users, violations, notifications, rewards)
  fetchState: () => request('/state'),

  // Authentication
  login: (emailOrUsername, password, role) => 
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ emailOrUsername, password, role })
    }),

  register: (name, email, department, password) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, department, password })
    }),

  // Desk Booking & Control
  bookDesk: (deskId, userId) =>
    request('/desks/book', {
      method: 'POST',
      body: JSON.stringify({ deskId, userId })
    }),

  releaseDesk: (deskId, wasTimeout = false, violationScore = 0, violationReason = '') =>
    request('/desks/release', {
      method: 'POST',
      body: JSON.stringify({ deskId, wasTimeout, violationScore, violationReason })
    }),

  startAway: (deskId) =>
    request('/desks/start-away', {
      method: 'POST',
      body: JSON.stringify({ deskId })
    }),

  returnAway: (deskId) =>
    request('/desks/return-away', {
      method: 'POST',
      body: JSON.stringify({ deskId })
    }),

  verifyQR: (deskId, userId) =>
    request('/desks/verify-qr', {
      method: 'POST',
      body: JSON.stringify({ deskId, userId })
    }),

  // Librarian Auditing
  triggerVerify: (deskId) =>
    request('/desks/trigger-verify', {
      method: 'POST',
      body: JSON.stringify({ deskId })
    }),

  confirmPresence: (deskId) =>
    request('/desks/confirm-presence', {
      method: 'POST',
      body: JSON.stringify({ deskId })
    }),

  resetDesk: (deskId) =>
    request('/desks/reset', {
      method: 'POST',
      body: JSON.stringify({ deskId })
    }),

  clearViolation: (violationId) =>
    request(`/violations/${violationId}`, {
      method: 'DELETE'
    }),

  sendWarning: (studentId, warningText) =>
    request('/warnings/send', {
      method: 'POST',
      body: JSON.stringify({ studentId, warningText })
    }),

  resetDatabase: () =>
    request('/state/reset', {
      method: 'POST'
    })
};
export default api;
