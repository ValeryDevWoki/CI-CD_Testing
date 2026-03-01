// frontend/src/services/api.js

function getPreviewPrefix() {
  if (typeof window === 'undefined') return '';
  const m = window.location.pathname.match(/^\/pr\/\d+(?=\/|$)/);
  return m ? m[0] : '';
}

<<<<<<< HEAD
=======
// ✅ API base:
// - In preview: "/pr/<n>"
// - In prod main site: "" (so requests go to "/api/...").
// - In dev: "http://localhost:3001"
>>>>>>> baa1606564b44e85b9355f8e40cd14dbbaa0034f
const API_BASE =
  process.env.REACT_APP_API_BASE ||
  (process.env.NODE_ENV === 'production' ? getPreviewPrefix() : 'http://localhost:3001');

async function handle(res) {
  if (res.ok) {
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res.text();
  }

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error || data?.message || `HTTP ${res.status}`);
  }
  const text = await res.text().catch(() => '');
  throw new Error(text || `HTTP ${res.status}`);
}

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
  return handle(res);
}

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handle(res);
}

async function apiPut(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handle(res);
}

async function apiDelete(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  return handle(res);
}

// ─────────────────────────────────────────────────────────────
// EMPLOYEES / USERS

export async function fetchEmployees() {
  return apiGet('/api/employees');
}

export async function createEmployee(empData) {
  return apiPost('/api/employees', empData);
}

export async function fetchAllUsers() {
  return apiGet('/api/users');
}

export async function createUser(userData) {
  return apiPost('/api/users', userData);
}

export async function updateUser(userData) {
  return apiPut(`/api/users/${userData.id}`, userData);
}

export async function deleteUser(userId) {
  return apiDelete(`/api/users/${userId}`);
}

// ─────────────────────────────────────────────────────────────
// LIMITS

export async function fetchCompanyDailyLimits() {
  return apiGet('/api/company-daily-limits');
}

export async function updateCompanyDailyLimits(limits) {
  return apiPut('/api/company-daily-limits', limits);
}

export async function fetchEmployeeDailyLimits(userId) {
  return apiGet(`/api/employee-daily-limits/${userId}`);
}

export async function updateEmployeeDailyLimits(userId, limits) {
  return apiPut(`/api/employee-daily-limits/${userId}`, limits);
}

// ─────────────────────────────────────────────────────────────
// SHIFTS

export async function fetchShifts(weekCode) {
  // ✅ Backend has GET /api/shifts/:weekCode
  return apiGet(`/api/shifts/${weekCode}`);
}

export async function createShift(shiftData) {
  return apiPost('/api/shifts', shiftData);
}

export async function updateShift(shiftData) {
  return apiPut(`/api/shifts/${shiftData.id}`, shiftData);
}

export async function deleteShift(shiftId) {
  return apiDelete(`/api/shifts/${shiftId}`);
}

// ✅ FIX: backend does NOT have /api/shifts-by-week/:weekCode
// So we route this to the existing endpoint /api/shifts/:weekCode
export async function fetchShiftsByWeek(weekCode) {
  return fetchShifts(weekCode);
}

// ─────────────────────────────────────────────────────────────
// WANTED (coverage)

export async function fetchWanted(weekCode) {
  return apiGet(`/api/wanted/${weekCode}`);
}

export async function updateWanted({ weekCode, dayName, hour, wantedCount }) {
  return apiPut(`/api/wanted/${weekCode}`, { dayName, hour, wantedCount });
}

export async function copyWantedCoverage(fromWeek, toWeek) {
  return apiPost('/api/wanted/copy-coverage', { fromWeek, toWeek });
}

export async function fetchWantedTotal(weekCode) {
  return apiGet(`/api/wanted-total/${weekCode}`);
}

export async function updateWantedTotal({ weekCode, dayName, wantedCount }) {
  return apiPut(`/api/wanted-total/${weekCode}`, { dayName, wantedCount });
}

// ─────────────────────────────────────────────────────────────
// NOTES

export async function fetchNotes() {
  return apiGet('/api/notes');
}

export async function createNote(noteData) {
  return apiPost('/api/notes', noteData);
}

export async function updateNote({ id, status, decision, handled_by, note }) {
  return apiPut(`/api/notes/${id}`, { status, decision, handled_by, note });
}

// ─────────────────────────────────────────────────────────────
// WEEK STATUS

export async function fetchWeekStatus(weekCode) {
  return apiGet(`/api/week-status/${weekCode}`);
}

export async function updateWeekStatus(weekCode, data) {
  return apiPut(`/api/week-status/${weekCode}`, data);
}

// ─────────────────────────────────────────────────────────────
// BLOCKERS

export async function fetchBlockers() {
  return apiGet('/api/blockers');
}

export async function createBlocker(blockData) {
  return apiPost('/api/blockers', blockData);
}

export async function updateBlocker(id, blockData) {
  return apiPut(`/api/blockers/${id}`, blockData);
}

export async function deleteBlocker(id) {
  return apiDelete(`/api/blockers/${id}`);
}

// ─────────────────────────────────────────────────────────────
// SHIFTS BULK / PUBLISH FLOW

export async function markShiftsSent(shiftIds) {
  return apiPost('/api/shifts/mark-sent', { shiftIds });
}

export async function markShiftsPublished(shiftIds) {
  return apiPost('/api/shifts/mark-published', { shiftIds });
}

// ─────────────────────────────────────────────────────────────
// STATIC SHIFTS

export async function fetchStaticShifts(activeOnly = false) {
  return apiGet(`/api/static-shifts?activeOnly=${activeOnly ? '1' : '0'}`);
}

export async function createStaticShift(data) {
  return apiPost('/api/static-shifts', data);
}

export async function updateStaticShift(id, data) {
  return apiPut(`/api/static-shifts/${id}`, data);
}

export async function deleteStaticShift(id) {
  return apiDelete(`/api/static-shifts/${id}`);
}

export async function applyStaticShifts({ currentWeek, nextWeek }) {
  return apiPost('/api/static-shifts/apply', { currentWeek, nextWeek });
}

// ─────────────────────────────────────────────────────────────
// TEMPLATES

export async function fetchTemplates() {
  return apiGet('/api/templates');
}

export async function createTemplate(data) {
  return apiPost('/api/templates', data);
}

export async function updateTemplate(id, data) {
  return apiPut(`/api/templates/${id}`, data);
}

export async function deleteTemplate(id) {
  return apiDelete(`/api/templates/${id}`);
}

// ─────────────────────────────────────────────────────────────
// REMINDERS

export async function fetchReminders(weekCode) {
  return apiGet(`/api/reminders/${weekCode}`);
}

export async function createReminder(data) {
  return apiPost('/api/reminders', data);
}

export async function updateReminder(id, data) {
  return apiPut(`/api/reminders/${id}`, data);
}

export async function deleteReminder(id, data) {
  return apiDelete(`/api/reminders/${id}`, data);
}

export async function manualSendReminder(data) {
  return apiPost('/api/reminders/manual-send', data);
}

// ─────────────────────────────────────────────────────────────
// DAILY ARRIVAL

export async function fetchDailyArrival(start, end) {
  return apiGet(
    `/api/daily-arrival?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
  );
}

export async function createDailyArrival({ employee_id, date, status }) {
  return apiPost('/api/daily-arrival', { employee_id, date, status });
}

export async function updateDailyArrival(id, { date, status }) {
  return apiPut(`/api/daily-arrival/${id}`, { date, status });
}

export async function deleteDailyArrival(id) {
  return apiDelete(`/api/daily-arrival/${id}`);
}

// ─────────────────────────────────────────────────────────────
// WEEKLY STATUS / ARRIVAL BY WEEK

export async function fetchWeeklyStatus(weekCode) {
  return apiGet(`/api/weekly-status/${weekCode}`);
}

export async function updateWeeklyStatus(id, data) {
  return apiPut(`/api/weekly-status/${id}`, data);
}

export async function fetchDailyArrivalByWeek(weekCode) {
  return apiGet(`/api/daily-arrival/by-week/${weekCode}`);
}

export async function upsertDailyArrival({ employee_id, date, status, week_code }) {
  return apiPost('/api/daily-arrival/upsert', { employee_id, date, status, week_code });
}

// ─────────────────────────────────────────────────────────────
// WEEK LOCK

export async function fetchWeekLockStatus(weekCode) {
  return apiGet(`/api/week-lock/${weekCode}`);
}

export async function updateWeekLock(weekCode, { locked, lock_date }) {
  return apiPut(`/api/week-lock/${weekCode}`, { locked, lock_date });
}

// ─────────────────────────────────────────────────────────────
// REGISTRATION REMINDERS

export async function sendRegistrationReminder(weekCode) {
  return apiPost(`/api/registration-reminder/${weekCode}`);
}

// ─────────────────────────────────────────────────────────────
// ROLES / PERMISSIONS

export async function fetchRoles() {
  return apiGet('/api/roles');
}

export async function createRole(roleData) {
  return apiPost('/api/roles', roleData);
}

export async function updateRole(roleId, roleData) {
  return apiPut(`/api/roles/${roleId}`, roleData);
}

export async function deleteRole(roleId) {
  return apiDelete(`/api/roles/${roleId}`);
}

export async function updateRolePermissions(roleId, permissionIds) {
  return apiPut(`/api/roles/${roleId}/permissions`, { permissionIds });
}

export async function fetchAllPermissions() {
  return apiGet('/api/permissions');
}

export async function fetchMyPermissions() {
  return apiGet('/api/permissions/my');
}

export async function fetchRolePermissions(roleId) {
  return apiGet(`/api/roles/${roleId}/permissions`);
}

// ─────────────────────────────────────────────────────────────
// SKILLS

export async function fetchSkills() {
  return apiGet('/api/skills');
}

export async function createSkill(skillData) {
  return apiPost('/api/skills', skillData);
}

export async function updateSkill(skillId, skillData) {
  return apiPut(`/api/skills/${skillId}`, skillData);
}

export async function deleteSkill(skillId) {
  return apiDelete(`/api/skills/${skillId}`);
}

// ─────────────────────────────────────────────────────────────
// MANAGER CATEGORIES + MANAGERS

export async function fetchManagerCategories() {
  return apiGet('/api/manager-categories');
}

export async function createManagerCategory({ title }) {
  return apiPost('/api/manager-categories', { title });
}

export async function updateManagerCategory(id, { title }) {
  return apiPut(`/api/manager-categories/${id}`, { title });
}

export async function deleteManagerCategory(id) {
  return apiDelete(`/api/manager-categories/${id}`);
}

export async function fetchManagers() {
  return apiGet('/api/managers');
}

export async function createManager({ full_name, category_id }) {
  return apiPost('/api/managers', { full_name, category_id });
}

export async function updateManager(id, { full_name, category_id }) {
  return apiPut(`/api/managers/${id}`, { full_name, category_id });
}

export async function deleteManager(id) {
  return apiDelete(`/api/managers/${id}`);
}

export async function assignEmployeeManager({ employee_id, manager_id }) {
  return apiPost('/api/managers/assign', { employee_id, manager_id });
}

export async function unassignEmployeeManager(employee_id) {
  return apiPost('/api/managers/unassign', { employee_id });
}

export async function fetchEmployeesWithManager() {
  return apiGet('/api/employees-with-manager');
}
