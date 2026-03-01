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
 * Helper to parse response and throw meaningful error.
 */
async function handleResponse(res) {
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (res.ok) {
        if (isJson) return res.json();
        const text = await res.text();
        return text ? text : null;
    }

    // Not OK:
    if (isJson) {
        const data = await res.json().catch(() => null);
        const msg = data?.error || data?.message || `HTTP ${res.status}`;
        throw new Error(msg);
    } else {
        const text = await res.text().catch(() => '');
        throw new Error(text || `HTTP ${res.status}`);
    }
}

/**
 * Generic GET helper
 */
async function apiGet(path) {
    const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
    return handleResponse(res);
}

/**
 * Generic POST helper (JSON)
 */
async function apiPost(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined
    });
    return handleResponse(res);
}

/**
 * Generic PUT helper (JSON)
 */
async function apiPut(path, body) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: body !== undefined ? JSON.stringify(body) : undefined
    });
    return handleResponse(res);
}

/**
 * Generic DELETE helper
 */
async function apiDelete(path) {
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'DELETE',
        credentials: 'include'
    });
    return handleResponse(res);
}

/* =================
   AUTH
================= */

// POST /api/login/google  { token }
export async function loginWithGoogleToken(token) {
    return apiPost('/api/login/google', { token });
}

// POST /api/logout
export async function logout() {
    const res = await fetch(`${API_BASE}/api/logout`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

// GET /api/check-auth
export async function checkAuth() {
    return apiGet('/api/check-auth');
}


/* =================
   USERS
================= */

// GET /api/users
export async function fetchUsers() {
    return apiGet('/api/users');
}

// POST /api/users
export async function createUser(user) {
    return apiPost('/api/users', user);
}

// PUT /api/users/:id
export async function updateUser(id, user) {
    return apiPut(`/api/users/${id}`, user);
}

// DELETE /api/users/:id
export async function deleteUser(id) {
    return apiDelete(`/api/users/${id}`);
}


/* =================
   MANAGERS
================= */

// GET /api/managers
export async function fetchManagers() {
    return apiGet('/api/managers');
}

// POST /api/managers
export async function createManager(payload) {
    return apiPost('/api/managers', payload);
}

// PUT /api/managers/:id
export async function updateManager(id, payload) {
    return apiPut(`/api/managers/${id}`, payload);
}

// DELETE /api/managers/:id
export async function deleteManager(id) {
    return apiDelete(`/api/managers/${id}`);
}


/* =================
   SETTINGS
================= */

// GET /api/settings
export async function fetchSettings() {
    return apiGet('/api/settings');
}

// PUT /api/settings
export async function updateSettings(settings) {
    return apiPut('/api/settings', settings);
}


/* =================
   SHIFTS
================= */

// GET /api/shifts/:weekCode
export async function fetchShifts(weekCode) {
    return apiGet(`/api/shifts/${weekCode}`);
}

// PUT /api/shifts/:weekCode
export async function updateShift(weekCode, shiftPayload) {
    return apiPut(`/api/shifts/${weekCode}`, shiftPayload);
}

// POST /api/shifts/:weekCode/publish
export async function publishShifts(weekCode) {
    const res = await fetch(`${API_BASE}/api/shifts/${weekCode}/publish`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

// POST /api/shifts/:weekCode/unpublish
export async function unpublishShifts(weekCode) {
    const res = await fetch(`${API_BASE}/api/shifts/${weekCode}/unpublish`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}


/* =================
   WEEK LOCK
================= */

// POST /api/week-lock/:weekCode
export async function lockWeek(weekCode) {
    const res = await fetch(`${API_BASE}/api/week-lock/${weekCode}`, {
        method: 'POST',
        credentials: 'include'
    });
    return handleResponse(res);
}

// DELETE /api/week-lock/:weekCode
export async function unlockWeek(weekCode) {
    return apiDelete(`/api/week-lock/${weekCode}`);
}

// GET /api/week-lock/:weekCode => { locked: boolean, lock_date?: string }
export async function fetchWeekLockStatus(weekCode) {
    const res = await fetch(`${API_BASE}/api/week-lock/${weekCode}`, { credentials: 'include' });
    return handleResponse(res);
}


/* =================
   REQUESTS / NOTES
================= */

// GET /api/requests/:weekCode
export async function fetchRequests(weekCode) {
    return apiGet(`/api/requests/${weekCode}`);
}

// PUT /api/requests/:weekCode
export async function updateRequest(weekCode, requestPayload) {
    return apiPut(`/api/requests/${weekCode}`, requestPayload);
}

// POST /api/notes/:weekCode
export async function submitUserNote(weekCode, payload) {
    return apiPost(`/api/notes/${weekCode}`, payload);
}


/* =================
   UPLOADS
================= */

// POST /api/upload  (multipart/form-data)
export async function uploadFile(formData) {
    const res = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData
    });
    return handleResponse(res);
}


/* =================
   KPIs (optional)
================= */

export async function fetchKpis(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const url = qs ? `/api/kpis?${qs}` : '/api/kpis';
    return apiGet(url);
}


/* =================
   Expose generic helpers if needed
================= */
export { apiGet, apiPost, apiPut, apiDelete };
