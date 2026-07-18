import { api, setToken } from './client';
import type { Attendance, AuthUser, Coords, LocationPing, LoginResponse, VisitLog } from './types';

// --- Auth ------------------------------------------------------------------

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await api.post('/login', { email, password, device_name: 'msp-field-android' });
  const payload = res.data.data as LoginResponse;
  await setToken(payload.token);
  return payload;
}

export async function fetchMe(): Promise<AuthUser> {
  const res = await api.get('/user');
  return res.data.data as AuthUser;
}

export async function logout(): Promise<void> {
  try {
    await api.post('/logout');
  } finally {
    // Clear locally even if the network call fails — the token is unusable to us.
    await setToken(null);
  }
}

// --- Attendance ------------------------------------------------------------

export async function checkIn(employeeId: number, coords: Coords | null): Promise<Attendance> {
  const res = await api.post('/attendance/checkin', { employee_id: employeeId, lat: coords?.lat, lng: coords?.lng });
  return res.data.data as Attendance;
}

export async function checkOut(employeeId: number, coords: Coords | null): Promise<Attendance> {
  const res = await api.post('/attendance/checkout', { employee_id: employeeId, lat: coords?.lat, lng: coords?.lng });
  return res.data.data as Attendance;
}

/** The API auto-scopes to the caller's own employee. Newest first. */
export async function listAttendance(): Promise<Attendance[]> {
  const res = await api.get('/attendance');
  return res.data.data as Attendance[];
}

/** Today's attendance row for this employee, or null if none yet. */
export async function todaysAttendance(): Promise<Attendance | null> {
  const rows = await listAttendance();
  const today = new Date().toISOString().slice(0, 10);
  return rows.find((a) => a.date === today) ?? null;
}

// --- Location --------------------------------------------------------------

/** employee_id is derived from the token server-side; we only send coords. */
export async function sendPing(coords: Coords): Promise<LocationPing> {
  const res = await api.post('/location/ping', {
    lat: coords.lat,
    lng: coords.lng,
    accuracy: coords.accuracy,
  });
  return res.data.data as LocationPing;
}

export async function routeHistory(employeeId: number, from?: string, to?: string): Promise<LocationPing[]> {
  const res = await api.get('/location/history', { params: { employee_id: employeeId, from, to } });
  return res.data.data as LocationPing[];
}

// --- Visits ----------------------------------------------------------------

export async function listVisits(): Promise<VisitLog[]> {
  const res = await api.get('/visits');
  return res.data.data as VisitLog[];
}

export interface NewVisit {
  place_label: string;
  purpose?: string;
  notes?: string;
  coords: Coords | null;
}

export async function createVisit(employeeId: number, visit: NewVisit): Promise<VisitLog> {
  const res = await api.post('/visits', {
    employee_id: employeeId,
    place_label: visit.place_label,
    purpose: visit.purpose,
    notes: visit.notes,
    lat: visit.coords?.lat,
    lng: visit.coords?.lng,
    checked_in_at: new Date().toISOString(),
  });
  return res.data.data as VisitLog;
}
