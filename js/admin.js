// Report review page. The session lasts until the tab closes, 12 hours pass or the server restarts.
const KEY = 'learn-admin';
const app = document.getElementById('app');
const $ = (sel) => app.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let token = sessionStorage.getItem(KEY);

async function api(method, path, body) {
  let res;
  try {
    res = await fetch(`api/admin${path}`, { method, headers: token ? { Authorization: `Bearer ${token}` } : {}, body: body && JSON.stringify(body) });
  } catch { throw new Error('No connection.'); }
  const data = await res.json().catch(() => null);
  if (res.status === 401 && token) { signOut(); throw new Error('Sign in again.'); }
  if (!res.ok || !data) throw new Error(data?.error || 'Something went wrong.');
  return data;
}

function signOut() {
  token = null;
  sessionStorage.removeItem(KEY);
}

function login(message = '') {
  app.innerHTML = `<h1>Admin</h1><form>
    <label>Password<input name="password" type="password" required autocomplete="current-password"></label>
    <p class="danger" role="alert">${esc(message)}</p><button class="primary">Sign in</button></form>`;
  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = $('button');
    button.disabled = true;
    try {
      token = (await api('POST', '/login', { password: e.target.elements.password.value })).token;
      sessionStorage.setItem(KEY, token);
      await load();
    } catch (err) { login(err.message); }
  });
}

const fail = (e) => (token ? alert(e.message) : login(e.message));
const load = async () => draw(await api('GET', '/reports'));

function draw({ reports, banned }) {
  document.title = reports.length ? `(${reports.length}) Kosha Learn admin` : 'Kosha Learn admin';
  app.innerHTML = `<div class="top"><h1 class="grow">Reports</h1><button class="link" id="refresh">Refresh</button><button class="link" id="out">Sign out</button></div>
    ${reports.map((r) => `<article class="comment">
      <b>${esc(r.name)}</b> <span class="soft">in ${esc(r.group_name)}, ${new Date(r.created).toLocaleString()}</span>
      <p>${esc(r.body)}</p>
      <p class="soft">${r.reports} ${r.reports === 1 ? 'report' : 'reports'}. ${r.status === 'hidden' ? 'Hidden from everyone until you decide.' : 'Still visible to people who did not report it.'}</p>
      <button class="link" data-act="keep" data-id="${r.id}">Keep comment</button>
      <button class="link" data-act="remove" data-id="${r.id}">Delete comment</button>
      <button class="link danger" data-act="ban" data-id="${r.user_id}">Ban ${esc(r.name)}</button></article>`).join('') || '<p>No reports to review.</p>'}
    ${banned.length ? `<h2>Banned people</h2>${banned.map((u) => `<div class="top"><span class="grow">${esc(u.name)}</span><button class="link" data-act="unban" data-id="${u.id}">Unban</button></div>`).join('')}` : ''}`;
  $('#refresh').addEventListener('click', () => load().catch(fail));
  $('#out').addEventListener('click', async () => {
    await api('POST', '/logout', {}).catch(() => {});
    signOut();
    login();
  });
  const ask = { remove: 'Delete this comment for good?', ban: 'Ban this person? All their comments are deleted and they leave every group.' };
  app.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const { act, id } = b.dataset;
    if (ask[act] && !confirm(ask[act])) return;
    b.disabled = true;
    try { draw(await api('POST', '/act', { action: act, id: Number(id) })); } catch (e) { b.disabled = false; fail(e); }
  }));
}

token ? load().catch((e) => login(e.message)) : login();
