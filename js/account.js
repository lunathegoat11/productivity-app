// The server account: its token, Google sign-in and progress sync. Lessons work without any of it.
const KEY = 'learn-account';
const GOOGLE = 'learn-google';
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage blocked */ } };

let token = read(KEY);
export const hasAccount = () => Boolean(token);
export const hasGoogle = () => Boolean(token && read(GOOGLE));

export function setToken(t, google = false) {
  token = t;
  write(KEY, t);
  write(GOOGLE, t && google ? '1' : null);
}

export async function api(method, path, body, options = {}) {
  let res;
  const used = token;
  try {
    res = await fetch(`api${path}`, {
      method, ...options,
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { 'Content-Type': 'application/json' }) },
      body: body && JSON.stringify(body),
    });
  } catch { throw new Error('No connection. This part needs the internet.'); }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && used === token) setToken(null);
  if (!res.ok || !data) throw new Error(data?.error || 'This is not available right now.');
  return data;
}

export const googleAvailable = async () => { try { return (await api('GET', '/config')).google; } catch { return false; } };
export async function startGoogle() { location.href = (await api('POST', '/google/start', { over13: true })).url; }
export async function finishGoogle() { setToken((await api('POST', '/google/finish', {})).token, true); }

export async function deleteAccount() {
  if (!token) return;
  clearTimeout(timer);
  try { await api('DELETE', '/me'); } catch (e) { if (token) throw e; } // no token left: already gone
  setToken(null);
}

// Sync sends this device's progress and gets back the combined version.
let timer;
let hooks;
export function setupSync(h) {
  hooks = h; // { get, apply }
  document.addEventListener('visibilitychange', () => { if (document.hidden ? timer : true) sync().catch(() => {}); });
}
export async function sync() {
  clearTimeout(timer);
  timer = null;
  if (!hasGoogle()) return;
  const used = token;
  const { progress } = await api('POST', '/progress', { progress: hooks.get() });
  if (used === token) hooks.apply(progress); // not if they signed out meanwhile
}
export function syncSoon() {
  if (!hasGoogle()) return;
  clearTimeout(timer);
  timer = setTimeout(() => sync().catch(() => {}), 3000); // offline: the next change tries again
}
export async function signOut() {
  await sync(); // nothing is cleared unless the latest progress is safe
  await api('POST', '/logout', {}).catch(() => {});
  setToken(null);
}
