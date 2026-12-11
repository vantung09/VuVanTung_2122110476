import { API_URL } from '../config';

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors; // Laravel validation errors: { field: [messages] }
  }

  /** First message for a field, for showing under an input. */
  field(name) {
    return this.errors?.[name]?.[0];
  }
}

function buildUrl(path, query) {
  const url = `${API_URL}${path}`;
  if (!query) return url;
  const params = Object.entries(query)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  return params ? `${url}?${params}` : url;
}

/**
 * Calls the REST API and returns the parsed JSON body.
 * Throws ApiError with the server message (and validation errors for 422).
 */
export async function request(path, { method = 'GET', body, query } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let res;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(`Không kết nối được máy chủ (${API_URL}). Kiểm tra mạng và địa chỉ API.`, 0);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    let message = data?.message || `Lỗi máy chủ (${res.status}).`;
    const errors = data?.errors || {};
    const first = Object.values(errors)[0]?.[0];
    if (res.status === 422 && first) message = first;
    throw new ApiError(message, res.status, errors);
  }

  return data;
}
