// src/services/api.js

// Detect /pr/<num> prefix for preview environments (e.g. /pr/19/...)
function getPreviewPrefix() {
  if (typeof window === 'undefined') return '';
  const m = window.location.pathname.match(/^\/pr\/\d+(?=\/|$)/);
  return m ? m[0] : '';
}

// Declare API_BASE only once at the top:
const API_BASE =
  process.env.REACT_APP_API_BASE ||
  (process.env.NODE_ENV === 'production' ? getPreviewPrefix() : 'http://localhost:3001');


/**
 * @param {Response} res
 * @returns {Promise<any>}
 * @throws {Error} with either the `error` field from JSON, or raw text
 */
async function handleResponse(res) {
    // IMPORTANT: a Response body stream can be read only once.
    // Read as text once, then try to parse JSON from it.
    const raw = await res.text();

    // If success, return parsed JSON (or raw text if empty/non-json).
    if (res.ok) {
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch (_e) {
            return raw;
        }
    }

    // Not ok -> try parse error json
    let errMsg = raw;
    try {
        const j = raw ? JSON.parse(raw) : null;
        if (j && typeof j === 'object' && j.error) errMsg = j.error;
    } catch (_e) { /* ignore */ }

    throw new Error(errMsg || `HTTP ${res.status}`);
}

// ──────────────────────────────────────────────────────────────
// AUTH
export async function checkAuth() {
    const res = await fetch(`${API_BASE}/api/check-auth`, { credentials: 'include' });
    return handleResponse(res);
}

export async function loginWithGoogleToken(token) {
    const res = await fetch(`${API_BASE}/api/login/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ token })
    });
    return handleResponse(res);
}

export async function logout() {
    const res = await fetch(`${API_BASE}/api/logout`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// USERS
export async function fetchUsers() {
    const res = await fetch(`${API_BASE}/api/users`, { credentials: 'include' });
    return handleResponse(res);
}

export async function createUser(user) {
    const res = await fetch(`${API_BASE}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(user)
    });
    return handleResponse(res);
}

export async function updateUser(id, user) {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(user)
    });
    return handleResponse(res);
}

export async function deleteUser(id) {
    const res = await fetch(`${API_BASE}/api/users/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// SHIFTS
export async function fetchShifts(weekCode) {
    const res = await fetch(`${API_BASE}/api/shifts/${weekCode}`, { credentials: 'include' });
    return handleResponse(res);
}

export async function updateShift(weekCode, shift) {
    const res = await fetch(`${API_BASE}/api/shifts/${weekCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(shift)
    });
    return handleResponse(res);
}

export async function publishShifts(weekCode) {
    const res = await fetch(`${API_BASE}/api/shifts/${weekCode}/publish`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

export async function unpublishShifts(weekCode) {
    const res = await fetch(`${API_BASE}/api/shifts/${weekCode}/unpublish`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

export async function lockWeek(weekCode) {
    const res = await fetch(`${API_BASE}/api/week-lock/${weekCode}`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

export async function unlockWeek(weekCode) {
    const res = await fetch(`${API_BASE}/api/week-lock/${weekCode}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    return handleResponse(res);
}

export async function fetchWeekLock(weekCode) {
    const res = await fetch(`${API_BASE}/api/week-lock/${weekCode}`, { credentials: 'include' });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// SETTINGS
export async function fetchSettings() {
    const res = await fetch(`${API_BASE}/api/settings`, { credentials: 'include' });
    return handleResponse(res);
}

export async function updateSettings(settings) {
    const res = await fetch(`${API_BASE}/api/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(settings)
    });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// CUSTOM REQUESTS / NOTES / EXPLANATIONS
export async function fetchRequests(weekCode) {
    const res = await fetch(`${API_BASE}/api/requests/${weekCode}`, { credentials: 'include' });
    return handleResponse(res);
}

export async function updateRequest(weekCode, request) {
    const res = await fetch(`${API_BASE}/api/requests/${weekCode}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(request)
    });
    return handleResponse(res);
}

export async function submitUserNote(weekCode, payload) {
    const res = await fetch(`${API_BASE}/api/notes/${weekCode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
    });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// FILE UPLOADS
export async function uploadFile(formData) {
    const res = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData
    });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// REPORTS / KPIs (if exists)
export async function fetchKpis(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const url = qs ? `${API_BASE}/api/kpis?${qs}` : `${API_BASE}/api/kpis`;
    const res = await fetch(url, { credentials: 'include' });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// GENERIC HELPERS
export async function apiGet(path) {
    const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
    return handleResponse(res);
}

export async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined
    });
    return handleResponse(res);
}

export async function apiPut(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined
    });
    return handleResponse(res);
}

export async function apiDelete(path) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    return handleResponse(res);
}

// ──────────────────────────────────────────────────────────────
// MANAGERS CRUD
export async function fetchManagers() {
    const res = await fetch(`${API_BASE}/api/managers`, { credentials: 'include' });
    return handleResponse(res);
}

export async function createManager(payload) {
    const res = await fetch(`${API_BASE}/api/managers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
    });
    return handleResponse(res);
}

export async function updateManager(id, payload) {
    const res = await fetch(`${API_BASE}/api/managers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
    });
    return handleResponse(res);
}

export async function deleteManager(id) {
    const res = await fetch(`${API_BASE}/api/managers/${id}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    return handleResponse(res);
}

// USERS+MANAGERS: Get all employees with their manager + own manager info
export async function fetchEmployeesWithManager() {
    const res = await fetch(`${API_BASE}/api/employees-with-manager`, { credentials: 'include' });
    return handleResponse(res);
}
