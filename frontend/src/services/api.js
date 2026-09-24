import { Client } from '@stomp/stompjs';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

/**
 * Universal fetch wrapper that injects JWT authentication token
 * and normalizes error responses.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('aetherface_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const res = await fetch(url, { ...options, headers });
    
    // Handle unauthorized (expired token)
    if (res.status === 401 && token) {
      localStorage.removeItem('aetherface_token');
      localStorage.removeItem('aetherface_user');
      window.dispatchEvent(new CustomEvent('aetherface:auth-expired'));
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const errorMessage = data?.error || data?.message || `HTTP ${res.status}: ${res.statusText}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Backend server is unreachable. Please verify that the API server is online.');
    }
    throw err;
  }
}

export const api = {
  // Authentication
  auth: {
    login: (username, password) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    register: (username, password, fullName) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password, fullName }),
      }),
  },

  // Telemetry & Stats
  stats: {
    get: () => request('/stats'),
    health: () => request('/health'),
  },

  // Students
  students: {
    getAll: () => request('/students'),
    register: (studentData) =>
      request('/students/register', {
        method: 'POST',
        body: JSON.stringify(studentData),
      }),
  },

  // Attendance & Recognition
  attendance: {
    getRecent: () => request('/attendance'),
    recognize: (vectorStr, deviceId = 'DEVICE_WEB_CLIENT') =>
      request('/recognize', {
        method: 'POST',
        body: JSON.stringify({ vector: vectorStr, deviceId }),
      }),
    getExportUrl: () => `${API_BASE}/export/csv`,
    downloadCsv: async () => {
      const token = localStorage.getItem('aetherface_token');
      const res = await fetch(`${API_BASE}/export/csv`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        throw new Error(`Export failed (HTTP ${res.status}). Authentication may be required.`);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance_export_${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }
  },

  // Student Self-Service Portal
  portal: {
    lookupStudent: (rollNumber) =>
      request(`/portal/student/${encodeURIComponent(rollNumber)}`),

    getAttendanceHistory: (studentId, { startDate, endDate, page = 0, size = 15 } = {}) => {
      const params = new URLSearchParams({ page, size });
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      return request(`/portal/student/${studentId}/attendance?${params.toString()}`);
    },

    getAttendanceSummary: (studentId) =>
      request(`/portal/student/${studentId}/attendance/summary`),

    getHeatmapData: (studentId, year = new Date().getFullYear()) =>
      request(`/portal/student/${studentId}/attendance/heatmap?year=${year}`),

    selfEnroll: (enrollData) =>
      request('/portal/enroll', {
        method: 'POST',
        body: JSON.stringify(enrollData),
      }),

    submitLeaveRequest: (studentId, leaveData) =>
      request(`/portal/student/${studentId}/leave`, {
        method: 'POST',
        body: JSON.stringify(leaveData),
      }),

    getLeaveRequests: (studentId) =>
      request(`/portal/student/${studentId}/leave`),
  },

  // College Multi-Tenant Administration Portal
  college: {
    register: (collegeData) =>
      request('/college/register', {
        method: 'POST',
        body: JSON.stringify(collegeData),
      }),

    login: (identifier, password) =>
      request('/college/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      }),

    getDashboard: (collegeId) =>
      request(`/college/${collegeId}/dashboard`),

    getStudents: (collegeId, { query, page = 0, size = 15 } = {}) => {
      const params = new URLSearchParams({ page, size });
      if (query) params.set('query', query);
      return request(`/college/${collegeId}/students?${params.toString()}`);
    },

    addStudent: (collegeId, studentData) =>
      request(`/college/${collegeId}/students`, {
        method: 'POST',
        body: JSON.stringify(studentData),
      }),

    bulkImportStudents: (collegeId, rows) =>
      request(`/college/${collegeId}/students/bulk-import`, {
        method: 'POST',
        body: JSON.stringify(rows),
      }),

    deleteStudent: (collegeId, studentId) =>
      request(`/college/${collegeId}/students/${studentId}`, {
        method: 'DELETE',
      }),

    getDepartments: (collegeId) =>
      request(`/college/${collegeId}/departments`),

    addDepartment: (collegeId, deptData) =>
      request(`/college/${collegeId}/departments`, {
        method: 'POST',
        body: JSON.stringify(deptData),
      }),

    updateDepartment: (collegeId, deptId, deptData) =>
      request(`/college/${collegeId}/departments/${deptId}`, {
        method: 'PUT',
        body: JSON.stringify(deptData),
      }),

    deleteDepartment: (collegeId, deptId) =>
      request(`/college/${collegeId}/departments/${deptId}`, {
        method: 'DELETE',
      }),

    getFaculty: (collegeId) =>
      request(`/college/${collegeId}/faculty`),

    addFaculty: (collegeId, facultyData) =>
      request(`/college/${collegeId}/faculty`, {
        method: 'POST',
        body: JSON.stringify(facultyData),
      }),

    deleteFaculty: (collegeId, facId) =>
      request(`/college/${collegeId}/faculty/${facId}`, {
        method: 'DELETE',
      }),

    updateSettings: (collegeId, settings) =>
      request(`/college/${collegeId}/settings`, {
        method: 'PUT',
        body: JSON.stringify(settings),
      }),
  },
};

/**
 * Initializes STOMP WebSocket client for real-time attendance streaming.
 */
export function createWebSocketClient(onAttendanceEvent, onStatusChange) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const brokerURL = `${protocol}//${window.location.host}/ws/websocket`;

  const client = new Client({
    brokerURL,
    reconnectDelay: 5000,
    heartbeatIncoming: 4000,
    heartbeatOutgoing: 4000,
    onConnect: () => {
      if (onStatusChange) onStatusChange(true);
      client.subscribe('/topic/attendance', (message) => {
        try {
          const payload = JSON.parse(message.body);
          if (onAttendanceEvent) onAttendanceEvent(payload);
        } catch (e) {
          console.error('Failed to parse STOMP message:', e);
        }
      });
    },
    onDisconnect: () => {
      if (onStatusChange) onStatusChange(false);
    },
    onStompError: (frame) => {
      console.warn('STOMP protocol error:', frame.headers['message']);
      if (onStatusChange) onStatusChange(false);
    },
    onWebSocketClose: () => {
      if (onStatusChange) onStatusChange(false);
    }
  });

  return client;
}
