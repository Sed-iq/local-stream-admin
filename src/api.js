// Thin fetch helpers for the LocalStream admin API (see CONTRACT.md).

export class ApiError extends Error {
  constructor(code, message, status) {
    super(message || code);
    this.code = code;
    this.status = status;
  }
}

async function request(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('network', 'Cannot reach the server.', 0);
  }
  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    throw new ApiError(data?.error || `http_${res.status}`, data?.message, res.status);
  }
  return data;
}

const q = (params) => new URLSearchParams(params).toString();

export const getState = () => request('GET', '/api/admin/state');
export const putConfig = (cfg) => request('PUT', '/api/admin/config', cfg);
export const reindex = () => request('POST', '/api/admin/reindex');
export const listFs = (path) => request('GET', `/api/admin/fs${path ? `?${q({ path })}` : ''}`);
export const search = (text, limit = 50) => request('GET', `/api/search?${q({ q: text, limit })}`);
export const browse = (path = '') => request('GET', `/api/browse?${q({ path })}`);
export const play = (clientId, path, startPositionMs) =>
  request('POST', '/api/admin/play', {
    clientId,
    path,
    ...(startPositionMs !== undefined ? { startPositionMs } : {}),
  });
export const control = (clientId, action, positionMs) =>
  request('POST', '/api/admin/control', {
    clientId,
    action,
    ...(positionMs !== undefined ? { positionMs } : {}),
  });
export const thumbUrl = (path) => `/api/thumb?${q({ path })}`;

const MESSAGES = {
  client_offline: 'That device is no longer connected.',
  not_found: 'That item was not found.',
  bad_dir: 'That folder does not exist or is not readable.',
  bad_path: 'Invalid path.',
  no_library: 'No library folder is set yet.',
  network: 'Cannot reach the server.',
};
export const errorText = (e) => e?.message && e.code !== 'network' ? e.message : MESSAGES[e?.code] || 'Something went wrong.';
