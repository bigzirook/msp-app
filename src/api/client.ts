import axios, { AxiosError } from 'axios';
import * as Keychain from 'react-native-keychain';
import { API_BASE_URL } from '../config';

const TOKEN_SERVICE = 'msp_field_token';

const baseUrl = API_BASE_URL.replace(/\/+$/, '');

export const api = axios.create({
  baseURL: `${baseUrl}/api/v1`,
  headers: { Accept: 'application/json' },
  timeout: 15000,
});

// Attach the bearer token (read fresh so it survives login/logout without
// re-wiring the interceptor).
api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A single place for the auth layer to react to an expired/revoked token.
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

/** Normalized error the UI can render. `fieldErrors` covers Laravel 422s. */
export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string[]>;

  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }

  /** First validation message for a field, if any. */
  firstError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    if (error.response?.status === 401) {
      onUnauthorized?.();
    }

    const res = error.response;
    // The API speaks two error shapes: the ApiController envelope
    // { success:false, message, errors } and Laravel's native validation
    // { message, errors:{field:[...]} }. Both expose `message` + `errors`.
    const message =
      res?.data?.message ??
      (error.code === 'ECONNABORTED' ? 'Request timed out.' : 'Network error. Check your connection.');
    const fieldErrors = res?.data?.errors && !Array.isArray(res.data.errors) ? res.data.errors : {};

    return Promise.reject(new ApiError(message, res?.status ?? 0, fieldErrors));
  },
);

/** Store/clear the token used by the request interceptor (Keychain-backed). */
export async function setToken(token: string | null): Promise<void> {
  if (token) {
    await Keychain.setGenericPassword('token', token, { service: TOKEN_SERVICE });
  } else {
    await Keychain.resetGenericPassword({ service: TOKEN_SERVICE });
  }
}

export async function getToken(): Promise<string | null> {
  const creds = await Keychain.getGenericPassword({ service: TOKEN_SERVICE });
  return creds ? creds.password : null;
}
