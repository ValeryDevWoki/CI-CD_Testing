// frontend/src/services/api.js

function getPreviewPrefix() {
  if (typeof window === 'undefined') return '';
  var m = window.location.pathname.match(/^\/pr\/\d+(?=\/|$)/);
  return m ? m[0] : '';
}

var API_BASE =
  (process.env.REACT_APP_API_BASE || '') ||
  (process.env.NODE_ENV === 'production' ? getPreviewPrefix() : 'http://localhost:3001');

async function handle(res) {
  if (res.ok) {
    var ctOk = res.headers.get('content-type') || '';
    if (ctOk.indexOf('application/json') !== -1) return res.json();
    return res.text();
  }

  var ct = res.headers.get('content-type') || '';
  if (ct.indexOf('application/json') !== -1) {
    var data = null;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }
    var msg =
      (data && (data.error || data.message)) ? (data.error || data.message) : ('HTTP ' + res.status);
    throw new Error(msg);
  }

  var text = '';
  try {
    text = await res.text();
  } catch (e2) {
    text = '';
  }
  throw new Error(text || ('HTTP ' + res.status));
}

async function apiGet(path) {
  var res = await fetch('' + API_BASE + path, { credentials: 'include' });
  return handle(res);
}

async function apiPost(path, body) {
  var res = await fetch('' + API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handle(res);
}

async function apiPut(path, body) {
  var res = await fetch('' + API_BASE + path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handle(res);
}

async function apiDelete(path) {
  var res = await fetch('' + API_BASE + path, {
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
  return apiPut('/api/users/' + userData.id, userData);
}

export async function deleteUser(userId) {
  return apiDelete('/api/users/' + userId);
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
  return apiGet('/api/employee-daily-limits/' + userId);
}

export async function updateEmployeeDailyLimits(userId, limits) {
  return apiPut('/api/employee-daily-limits/' + userId, limits);
}

// ─────────────────────────────────────────────────────────────
// SHIFTS

export async function fetchShifts(weekCode) {
  return apiGet('/api/shifts/' + weekCode);
}

export async function createShift(shiftData) {
  return apiPost('/api/shifts', shiftData);
}

export async function updateShift(shiftData) {
  return apiPut('/api/shifts/' + shiftData.id, shiftData);
}

export async function deleteShift(shiftId) {
  return apiDelete('/api/shifts/' + shiftId);
}

// IMPORTANT FIX:
// Backend has GET /api/shifts/:weekCode
// Backend does NOT have GET /api/shifts-by-week/:weekCode
export async function fetchShiftsByWeek(weekCode) {
  return fetchShifts(weekCode);
}

// ─────────────────────────────────────────────────────────────
// WANTED (coverage)

export async function fetchWanted(weekCode) {
  return apiGet('/api/wanted/' + weekCode);
}

export async function updateWanted(payload) {
  return apiPut('/api/wanted/' + payload.weekCode, {
    dayName: payload.dayName,
    hour: payload.hour,
    wantedCount: payload.wantedCount,
  });
}

export async function copyWantedCoverage(fromWeek, toWeek) {
  return apiPost('/api/wanted/copy-coverage', { fromWeek: fromWeek, toWeek: toWeek });
}

export async function fetchWantedTotal(weekCode) {
  return apiGet('/api/wanted-total/' + weekCode);
}

export async function updateWantedTotal(payload) {
  return apiPut('/api/wanted-total/' + payload.weekCode, {
    dayName: payload.dayName,
    wantedCount: payload.wantedCount,
  });
}

// ─────────────────────────────────────────────────────────────
// NOTES

export async function fetchNotes() {
  return apiGet('/api/notes');
}

export async function createNote(noteData) {
  return apiPost('/api/notes', noteData);
}

export async function updateNote(payload) {
  return apiPut('/api/notes/' + payload.id, {
    status: payload.status,
    decision: payload.decision,
    handled_by: payload.handled_by,
    note: payload.note,
  });
}

// ─────────────────────────────────────────────────────────────
// WEEK STATUS

export async function fetchWeekStatus(weekCode) {
  return apiGet('/api/week-status/' + weekCode);
}

export async function updateWeekStatus(weekCode, data) {
  return apiPut('/api/week-status/' + weekCode, data);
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
  return apiPut('/api/blockers/' + id, blockData);
}

export async function deleteBlocker(id) {
  return apiDelete('/api/blockers/' + id);
}

// ─────────────────────────────────────────────────────────────
// SHIFTS BULK / PUBLISH FLOW

export async function markShiftsSent(shiftIds) {
  return apiPost('/api/shifts/mark-sent', { shiftIds: shiftIds });
}

export async function markShiftsPublished(shiftIds) {
  return apiPost('/api/shifts/mark-published', { shiftIds: shiftIds });
}

// ─────────────────────────────────────────────────────────────
// STATIC SHIFTS

export async function fetchStaticShifts(activeOnly, weekCode) {
  var path = '/api/shifts-static?activeOnly=' + (activeOnly ? 'true' : 'false');
  if (weekCode) {
    path += '&weekCode=' + encodeURIComponent(weekCode);
  }
  return apiGet(path);
}

export async function createStaticShift(data) {
  return apiPost('/api/shifts-static', data);
}

export async function updateStaticShift(id, data) {
  return apiPut('/api/shifts-static/' + id, data);
}

export async function deleteStaticShift(id) {
  return apiDelete('/api/shifts-static/' + id);
}

export async function deleteStaticShiftFromWeek(id, data) {
  return apiPost('/api/shifts-static/' + id + '/delete-from-week', data);
}

export async function excludeStaticShiftWeek(id, data) {
  return apiPost('/api/shifts-static/' + id + '/exceptions', data);
}

export async function applyStaticShifts(payload) {
  return apiPost('/api/shifts-static/apply', { currentWeek: payload.currentWeek, nextWeek: payload.nextWeek });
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
  return apiPut('/api/templates/' + id, data);
}

export async function deleteTemplate(id) {
  return apiDelete('/api/templates/' + id);
}

// ─────────────────────────────────────────────────────────────
// REMINDERS

export async function fetchReminders(weekCode) {
  return apiGet('/api/reminders/' + weekCode);
}

export async function createReminder(data) {
  return apiPost('/api/reminders', data);
}

export async function updateReminder(id, data) {
  return apiPut('/api/reminders/' + id, data);
}

export async function deleteReminder(id) {
  return apiDelete('/api/reminders/' + id);
}

export async function manualSendReminder(data) {
  return apiPost('/api/reminders/manual-send', data);
}

// ─────────────────────────────────────────────────────────────
// DAILY ARRIVAL

export async function fetchDailyArrival(start, end) {
  return apiGet('/api/daily-arrival?start=' + encodeURIComponent(start) + '&end=' + encodeURIComponent(end));
}

export async function createDailyArrival(payload) {
  return apiPost('/api/daily-arrival', {
    employee_id: payload.employee_id,
    date: payload.date,
    status: payload.status,
  });
}

export async function updateDailyArrival(id, payload) {
  return apiPut('/api/daily-arrival/' + id, { date: payload.date, status: payload.status });
}

export async function deleteDailyArrival(id) {
  return apiDelete('/api/daily-arrival/' + id);
}

// ─────────────────────────────────────────────────────────────
// WEEKLY STATUS / ARRIVAL BY WEEK

export async function fetchWeeklyStatus(weekCode) {
  return apiGet('/api/weekly-status/' + weekCode);
}

export async function updateWeeklyStatus(id, data) {
  return apiPut('/api/weekly-status/' + id, data);
}

export async function fetchDailyArrivalByWeek(weekCode) {
  return apiGet('/api/daily-arrival/by-week/' + weekCode);
}

export async function upsertDailyArrival(payload) {
  return apiPost('/api/daily-arrival/upsert', payload);
}

// ─────────────────────────────────────────────────────────────
// WEEK LOCK

export async function fetchWeekLockStatus(weekCode) {
  return apiGet('/api/week-lock/' + weekCode);
}

export async function updateWeekLock(weekCode, payload) {
  return apiPut('/api/week-lock/' + weekCode, { locked: payload.locked, lock_date: payload.lock_date });
}

// ─────────────────────────────────────────────────────────────
// REGISTRATION REMINDERS

export async function sendRegistrationReminder(weekCode) {
  return apiPost('/api/registration-reminder/' + weekCode);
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
  return apiPut('/api/roles/' + roleId, roleData);
}

export async function deleteRole(roleId) {
  return apiDelete('/api/roles/' + roleId);
}

export async function updateRolePermissions(roleId, permissionIds) {
  return apiPut('/api/roles/' + roleId + '/permissions', { permissionIds: permissionIds });
}

export async function fetchAllPermissions() {
  return apiGet('/api/permissions');
}

export async function fetchMyPermissions() {
  return apiGet('/api/permissions/my');
}

export async function fetchRolePermissions(roleId) {
  return apiGet('/api/roles/' + roleId + '/permissions');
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
  return apiPut('/api/skills/' + skillId, skillData);
}

export async function deleteSkill(skillId) {
  return apiDelete('/api/skills/' + skillId);
}

// ─────────────────────────────────────────────────────────────
// MANAGER CATEGORIES + MANAGERS

export async function fetchManagerCategories() {
  return apiGet('/api/manager-categories');
}

export async function createManagerCategory(payload) {
  return apiPost('/api/manager-categories', { title: payload.title });
}

export async function updateManagerCategory(id, payload) {
  return apiPut('/api/manager-categories/' + id, { title: payload.title });
}

export async function deleteManagerCategory(id) {
  return apiDelete('/api/manager-categories/' + id);
}

export async function fetchManagers() {
  return apiGet('/api/managers');
}

export async function createManager(payload) {
  return apiPost('/api/managers', { full_name: payload.full_name, category_id: payload.category_id });
}

export async function updateManager(id, payload) {
  return apiPut('/api/managers/' + id, { full_name: payload.full_name, category_id: payload.category_id });
}

export async function deleteManager(id) {
  return apiDelete('/api/managers/' + id);
}

export async function assignEmployeeManager(payload) {
  return apiPost('/api/managers/assign', { employee_id: payload.employee_id, manager_id: payload.manager_id });
}

export async function unassignEmployeeManager(employee_id) {
  return apiPost('/api/managers/unassign', { employee_id: employee_id });
}

export async function fetchEmployeesWithManager() {
  return apiGet('/api/employees-with-manager');
}
