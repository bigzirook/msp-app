// Shapes mirror the Laravel API Resource classes (app/Http/Resources/*).

export interface Employee {
  id: number;
  employee_code: string;
  user_id: number | null;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  department: { id: number; name: string | null } | null;
  designation: { id: number; name: string | null } | null;
  status: string;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
  employee: Employee | null;
}

export interface LoginResponse {
  token: string;
  user: { id: number; name: string; email: string };
}

export interface Attendance {
  id: number;
  employee_id: number;
  date: string | null; // Y-m-d
  check_in_at: string | null;
  check_out_at: string | null;
  check_in_lat: string | null;
  check_in_lng: string | null;
  check_out_lat: string | null;
  check_out_lng: string | null;
  status: string;
  work_hours: number | null;
  notes: string | null;
}

export interface VisitLog {
  id: number;
  employee_id: number;
  place_label: string;
  lat: string | null;
  lng: string | null;
  purpose: string | null;
  checked_in_at: string | null;
  checked_out_at: string | null;
  notes: string | null;
  created_at: string | null;
}

export interface LocationPing {
  id: number;
  employee_id: number;
  lat: string;
  lng: string;
  accuracy: string | null;
  recorded_at: string | null;
}

export interface Coords {
  lat: number;
  lng: number;
  accuracy?: number;
}
