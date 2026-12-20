import type {
  Announcement,
  AppSettings,
  AppStats,
  AuthUser,
  ManagedUser,
  RepairTicket,
  TicketUrgency,
} from '../types';

// Keep app session token strictly in memory (never localStorage / sessionStorage)
let sessionToken: string | null = null;

export function setApiSessionToken(token: string | null) {
  sessionToken = token;
}

export function getApiSessionToken(): string | null {
  return sessionToken;
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }
  const res = await fetch(url, { ...init, headers });
  const data = (await res.json().catch(() => ({}))) as { error?: string; needsAdminSetup?: boolean } & T;
  if (!res.ok) {
    const err = new Error(data.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์') as Error & {
      status?: number;
      needsAdminSetup?: boolean;
    };
    err.status = res.status;
    err.needsAdminSetup = data.needsAdminSetup;
    throw err;
  }
  return data;
}

export const api = {
  getAdminStatus: () =>
    apiFetch<{ configured: boolean; username: string }>('/api/admin/status'),

  setupAdmin: (username: string, password: string) =>
    apiFetch<{ token: string; user: AuthUser }>('/api/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  register: (payload: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    department: string;
    password: string;
  }) =>
    apiFetch<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (username: string, password: string, asAdmin = false) =>
    apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, asAdmin }),
    }),

  googleSession: (accessToken: string, idToken?: string) =>
    apiFetch<{ token: string; user: AuthUser }>('/api/auth/google-session', {
      method: 'POST',
      body: JSON.stringify({ accessToken, idToken }),
    }),

  me: () => apiFetch<{ user: AuthUser }>('/api/auth/me'),

  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  getTickets: (params?: { scope?: 'all' | 'mine'; status?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.scope) qs.set('scope', params.scope);
    if (params?.status) qs.set('status', params.status);
    if (params?.q) qs.set('q', params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{ tickets: RepairTicket[] }>(`/api/tickets${suffix}`);
  },

  createTicket: (payload: {
    title: string;
    category: string;
    location: string;
    urgency: TicketUrgency;
    description: string;
    contactPhone: string;
  }) =>
    apiFetch<{ ticket: RepairTicket }>('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTicket: (id: string, payload: Record<string, unknown>) =>
    apiFetch<{ ticket: RepairTicket }>(`/api/tickets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteTicket: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/tickets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  importTickets: (tickets: Record<string, unknown>[]) =>
    apiFetch<{ importedCount: number }>('/api/tickets/import', {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }),

  getStats: () => apiFetch<AppStats>('/api/stats'),

  getAnnouncements: () => apiFetch<{ announcements: Announcement[] }>('/api/announcements'),

  createAnnouncement: (payload: { title: string; message: string; level: 'info' | 'warning' | 'success' }) =>
    apiFetch<{ announcement: Announcement }>('/api/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteAnnouncement: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getAdminUsers: () => apiFetch<{ users: ManagedUser[] }>('/api/admin/users'),

  deleteAdminUser: (id: string) =>
    apiFetch<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getSettings: () => apiFetch<{ settings: AppSettings }>('/api/settings'),

  updateSettings: (payload: Partial<AppSettings>) =>
    apiFetch<{ settings: AppSettings }>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
