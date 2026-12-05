/* Tiny JSON client for the Python backend (backend/app.py). */

// Returns { ok, status, data }. Network failures come back as status 0 instead of throwing.
export async function postJSON(url, body) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok !== false, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

export const OFFLINE_MSG = 'We couldn’t reach the server. Check your connection and try again.';

// On a static-only deploy (no Python backend) the API answers 404/405.
export const isNoBackend = (status) => status === 404 || status === 405;
export const NO_BACKEND_MSG = 'Online requests open soon. Please check back in a few days.';
