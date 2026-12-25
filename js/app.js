import { SUBJECTS, TIERS, TIER_NAMES, MAJORS } from './content.js';
import * as E from './engine.js';
import * as account from './account.js';
import { createCommunity } from './community.js';
import { createFeedView } from './feed-view.js';
import { drawing, googleMark, icon, stars } from './icons.js';

const KEY = 'learn-state';
const app = document.getElementById('app');
const nav = document.getElementById('nav');

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.v === 1) return { ...E.newState(), ...saved };
  } catch { /* unreadable save: start fresh */ }
  return E.newState();
}
let state = load();
function store(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: play on without saving */ }
}
function save(next) {
  store(next);
  account.syncSoon();
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = (s) => esc(s).replace(/`([^`]+)`/g, (_, c) => `<code${c.includes('\n') ? ' class="block"' : ''}>${c}</code>`);
const subjectOf = (id) => SUBJECTS.find((s) => s.id === id);
const $ = (sel) => app.querySelector(sel);
const on = (sel, fn) => app.querySelectorAll(sel).forEach((el) => el.addEventListener('click', () => fn(el)));

// Screens. `tab` is the navigation item to highlight; without one the navigation
// hides so a lesson has the whole window. screenId lets slow replies notice they are late.
const TABS = [['today', 'Today'], ['feed', 'Swipe', 'swipe'], ['community', 'Community'], ['settings', 'Settings']];
let screenId = 0;
function show(html, { color, tab = null, layout = 'narrow' } = {}) {
  screenId++;
  nav.hidden = !tab;
  if (tab) drawNav(tab);
  app.className = layout;
  app.style.setProperty('--c', color ? `var(--${color})` : 'var(--ink)');
  app.style.setProperty('--tint', color ? `var(--${color}-tint)` : 'var(--fill)');
  app.innerHTML = `<div class="page">${html}</div>`;
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function drawNav(tab) {
  nav.innerHTML = `<b class="brand">Kosha Learn</b>
    ${TABS.map(([id, name, i = id]) => `<button id="${id}" class="tab" ${id === tab ? 'aria-current="page"' : ''}>${icon(i)}<span>${name}</span></button>`).join('')}
    <div class="standing"><p>${icon('flame')} ${E.currentStreak(state)} day streak</p><p>Level ${E.level(state.xp)}<span>${state.xp % E.XP_PER_LEVEL} of ${E.XP_PER_LEVEL} XP</span></p>${meter(state.xp % E.XP_PER_LEVEL, E.XP_PER_LEVEL, 'Progress to the next level')}</div>`;
  nav.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => go(b.id === 'today' ? '' : b.id)));
}

const meter = (n, of, label) => `<div class="meter" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${of}" aria-valuenow="${n}"><div style="transform:scaleX(${Math.min(1, n / of)})"></div></div>`;
const backButton = '<div class="top"><button class="iconbtn" id="back" aria-label="Back">' + icon('back') + '</button></div>';
const googleButton = `<button class="google" type="button">${googleMark}<span>Sign in with Google</span></button>`;
function wireGoogle() {
  on('.google', async (el) => {
    el.disabled = true;
    try { await account.startGoogle(); } catch (e) { alert(e.message); el.disabled = false; }
  });
}

// Addresses after the #, so the browser's back button works.
const routes = {
  '': home,
  feed: () => openFeed(),
  community: () => community(),
  settings,
  lesson: () => (state.session ? step() : go('', true)),
  subject: (id) => (subjectOf(id) ? subject(id) : go('', true)),
  'signed-in': afterGoogle,
  'signin-failed': () => { go('', true); alert('Google sign-in did not finish. Please try again.'); },
};
function render() {
  if (isBlocked() || (state.profile && !E.oldEnough(state.profile.age))) return tooYoung();
  const [name, arg] = location.hash.slice(1).split('/');
  if (!state.profile && name !== 'signed-in') return welcome();
  (Object.hasOwn(routes, name) ? routes[name] : home)(arg);
}
function go(route, replace = false) {
  if (location.hash.slice(1) === route) return render();
  if (!replace) { location.hash = route; return; } // hashchange draws it
  history.replaceState(null, '', `#${route}`);
  render();
}
window.addEventListener('hashchange', render);

function profileForm(p, label, onSave) {
  const schools = [6, 7, 8, 9, 10, 11, 12].map((g) => [String(g), `${g}th grade`]).concat([['college', 'College']]);
  const opts = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
  $('#form').innerHTML = `
    <label>How old are you?<input name="age" type="number" inputmode="numeric" min="1" max="99" required value="${p?.age ?? ''}"></label>
    <label>Where are you in school?<select name="school" required><option value="">Choose one</option>${opts(schools, p?.school)}</select></label>
    <label id="major" hidden>What is your major?<select name="major">${opts(Object.keys(MAJORS).map((m) => [m, m]), p?.major ?? 'Undecided')}</select></label>
    <button class="primary">${label}</button>`;
  const f = $('#form');
  let picked = Boolean(p);
  const sync = () => { $('#major').hidden = f.school.value !== 'college'; };
  f.age.addEventListener('input', () => {
    const age = Number(f.age.value);
    if (!picked && E.oldEnough(age)) { f.school.value = E.suggestSchool(age); sync(); }
  });
  f.school.addEventListener('change', () => { picked = true; sync(); });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!E.oldEnough(f.age.value)) return tooYoung();
    const school = f.school.value;
    onSave({ age: Number(f.age.value), school, major: school === 'college' ? f.major.value : null });
  });
  sync();
}

// The age question does not mention the limit, so it does not invite a false answer.
// The flag lasts until the tab closes, which stops an instant retry. No age is saved.
const BLOCKED = 'learn-blocked';
function tooYoung() {
  try { sessionStorage.setItem(BLOCKED, '1'); } catch { /* storage blocked */ }
  show(`<h1>You can't use this app yet</h1><p class="soft">It is for people aged ${E.MIN_AGE} and over. We did not save your answer.</p>`);
}
function isBlocked() {
  try { return sessionStorage.getItem(BLOCKED) === '1'; } catch { return false; }
}

function welcome() {
  show(`<div class="intro"><p class="wordmark">Kosha Learn</p><h1>Learn something in three minutes</h1>
      <p class="soft">AI, coding, science, biology, physics and statistics, in short lessons that start at your level.</p>
      <div class="gallery">${SUBJECTS.map((s) => `<span style="--c:var(--${s.id});--tint:var(--${s.id}-tint)">${drawing(s.id)}</span>`).join('')}</div></div>
    <form id="form"></form>`, { layout: 'split' });
  profileForm(null, 'Start learning', (profile) => { save({ ...state, profile }); go(''); });
}

function home() {
  const id = E.nextLesson(state);
  const lesson = id && E.getLesson(id);
  const n = E.doneToday(state);
  const verb = state.session ? 'Resume' : Object.keys(state.done).length ? 'Continue' : 'Start';
  const color = lesson?.subject ?? 'stats';
  show(`<div class="bento">
      ${lesson
        ? `<button class="continue"><span class="where">${esc(subjectOf(lesson.subject).name)}</span><span class="what">${esc(lesson.title)}</span><span class="go">${verb} ${icon('next')}</span>${drawing(lesson.subject)}</button>`
        : `<div class="continue"><span class="what">You finished every lesson</span><span class="where">Swipe to keep them fresh, or replay any for three stars.</span>${drawing(color)}</div>`}
      <button class="tile swipe"><b>Swipe</b><span class="soft">Quick facts, questions and things to try</span><span class="deck" aria-hidden="true"><i></i><i></i><i></i></span></button>
      <div class="tile day"><b>${n >= E.DAILY_GOAL ? "Today's goal is done" : `${n} of ${E.DAILY_GOAL} lessons today`}</b>${meter(n, E.DAILY_GOAL, 'Lessons today')}
        <span class="soft">${E.currentStreak(state)} day streak, level ${E.level(state.xp)}, ${state.xp} XP</span></div>
    </div>
    <div id="offer"></div>
    <h2>Subjects</h2>
    <div class="subjects">${E.subjectOrder(state.profile).map((sid) => {
      const path = E.subjectPath(state, sid);
      const done = path.filter((x) => state.done[x]).length;
      return `<button class="subject" data-id="${sid}" style="--c:var(--${sid});--tint:var(--${sid}-tint)">${drawing(sid)}<b>${subjectOf(sid).name}</b><span class="soft">${done} of ${path.length}</span></button>`;
    }).join('')}</div>`, { color, tab: 'today', layout: 'wide' });
  on('button.continue', () => play(id));
  on('.swipe', () => go('feed'));
  on('.subject', (el) => go(`subject/${el.dataset.id}`));
  if (!account.hasGoogle() && Object.keys(state.done).length) offerGoogle('#offer', 'Keep your progress on every device.');
}

// Only appears where the server has Google sign-in set up.
async function offerGoogle(where, text) {
  const at = screenId;
  if (!(await account.googleAvailable()) || at !== screenId) return;
  $(where).innerHTML = `<div class="offer"><p>${text}</p>${googleButton}</div>`;
  wireGoogle();
}

async function afterGoogle() {
  show('<p class="soft">Signing you in…</p>');
  try {
    await account.finishGoogle();
    await account.sync();
  } catch (e) { alert(e.message); }
  go('', true);
}

function subject(sid) {
  const mine = E.tierFor(state.profile.school);
  show(`${backButton}
    <header class="subjecthead"><h1>${subjectOf(sid).name}</h1>${drawing(sid)}</header>
    <div class="tiers">${TIERS.map((t) => `<section><h2>${TIER_NAMES[t]}${t === mine ? ' <span class="chip">Your level</span>' : ''}</h2>
      ${subjectOf(sid).tiers[t].map((x) => {
        const open = E.isUnlocked(state, x.id);
        return `<button class="lesson" data-id="${x.id}" ${open ? '' : 'disabled'}><span>${esc(x.title)}</span>
          ${state.done[x.id] ? stars(state.done[x.id]) : open ? icon('next') : `<span role="img" aria-label="Locked">${icon('lock')}</span>`}</button>`;
      }).join('')}</section>`).join('')}</div>`, { color: sid, tab: 'today', layout: 'wide' });
  on('#back', () => go(''));
  on('.lesson', (el) => play(el.dataset.id));
}

function play(id) {
  save(E.startSession(state, id));
  go('lesson');
}

function step() {
  if (E.sessionFinished(state)) return finish();
  const { id, steps, pos } = state.session;
  const lesson = E.getLesson(id);
  const index = Number(steps[pos].slice(1));
  const isCard = steps[pos][0] === 'c';
  const q = lesson.questions[index];
  show(`<div class="top"><button class="iconbtn" id="exit" aria-label="Save and exit">${icon('close')}</button>${meter(pos, steps.length, 'Lesson progress')}</div>
    <p class="soft">${esc(lesson.title)}</p>
    <div class="card ${isCard ? 'read' : ''}">${rich(isCard ? lesson.cards[index] : q[1])}</div>
    <div id="answer"></div><div id="feedback" role="status"></div>
    <div class="actions"><button class="primary" id="next">${isCard ? 'Got it' : 'Check'}</button></div>`, { color: lesson.subject });
  on('#exit', () => go(''));
  if (isCard) return on('#next', () => { save(E.advance(state)); step(); });
  question(q);
}

// Draws the answer control into #answer, keeps `next` disabled until there is an
// answer, and returns a function that reads it.
function answerInput(q, next) {
  let answer = '';
  next.disabled = true;
  if (q[0] === 'm') {
    const options = q[2].map((o) => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    $('#answer').innerHTML = options.map((o, i) => `<button class="option" aria-pressed="false" data-i="${i}">${esc(o)}</button>`).join('');
    on('.option', (el) => {
      answer = options[el.dataset.i];
      app.querySelectorAll('.option').forEach((o) => o.setAttribute('aria-pressed', String(o === el)));
      next.disabled = false;
    });
  } else {
    $('#answer').innerHTML = '<input id="num" inputmode="text" autocomplete="off" aria-label="Your answer, as a number" placeholder="Type a number">';
    const input = $('#num');
    input.focus();
    input.addEventListener('input', () => { answer = input.value; next.disabled = !answer.trim(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !next.disabled) { e.preventDefault(); next.click(); } });
  }
  return () => answer;
}

function question(q) {
  const next = $('#next');
  const answer = answerInput(q, next);
  let result = null;
  next.addEventListener('click', () => {
    if (result !== null) return step();
    result = E.checkAnswer(q, answer());
    const right = q[0] === 'm' ? q[2][0] : q[2];
    app.querySelectorAll('.option, #num').forEach((el) => {
      el.disabled = true;
      if (el.textContent === right) el.classList.add('right');
      else if (el.getAttribute('aria-pressed') === 'true') el.classList.add('wrong');
    });
    $('#feedback').innerHTML = `<div class="feedback ${result ? 'ok' : 'no'}"><b>${result ? 'Correct' : `The answer is ${esc(right)}`}</b>${rich(q[3])}${result ? '' : ' You will see this one again.'}</div>`;
    const { id, steps, pos } = state.session;
    save(E.advance(E.record(state, `${id}:${steps[pos].slice(1)}`, result), result)); // saved now, so leaving cannot undo a miss
    next.textContent = 'Next';
    next.focus();
  });
}

function finish() {
  const { subject: sid } = E.getLesson(state.session.id);
  const r = E.finishSession(state);
  save(r.state);
  const id = E.nextLesson(state);
  show(`<div class="done">${stars(r.stars)}
    <h1>${r.leveledUp ? `You reached level ${E.level(state.xp)}` : 'Lesson complete'}</h1>
    <p class="soft">+${r.earned} XP, ${state.streak} day streak</p>
    <div class="actions">${id ? `<button class="primary" id="more">Next: ${esc(E.getLesson(id).title)}</button>` : ''}
    <button class="link" id="home">Back to today</button></div></div>`, { color: sid });
  on('#more', () => play(id));
  on('#home', () => go(''));
}

function settings() {
  const google = account.hasGoogle();
  show(`<h1>Settings</h1>
    <div class="columns"><section><h2>About you</h2><form id="form"></form></section>
    <section><h2>Your account</h2>
      ${google ? `<p>You are signed in with Google. Your progress is saved to your account.</p>
        <button class="secondary" id="signout">Sign out</button>
        <p class="soft">Signing out clears this device. Your progress comes back when you sign in again.</p>`
        : '<div id="offer"><p class="soft">Your progress is saved on this device only.</p></div>'}
      <h2>Your data</h2>
      <p class="soft">Your age and school stay on this device. ${google
        ? 'Our server stores your lesson progress and an ID for your Google account. We do not get your name, email or password.'
        : 'So does your lesson progress, unless you sign in with Google.'} If you join the community, your nickname, groups, challenge answers and comments are stored on our server.</p>
      ${account.hasAccount() ? `<p><button class="link danger" id="leave-community">Delete my ${google ? 'online' : 'community'} account</button></p>` : ''}
      <button class="link danger" id="reset">Erase everything and start over</button></section></div>`, { tab: 'settings', layout: 'wide' });
  profileForm(state.profile, 'Save changes', (profile) => { save({ ...state, profile }); go(''); });
  if (!google) offerGoogle('#offer', 'Sign in to keep your progress and use it on your phone and computer.');
  on('#signout', async (el) => {
    el.disabled = true;
    try { await account.signOut(); } catch (e) {
      if (!account.hasGoogle()) return settings(); // the account was deleted on another device
      el.disabled = false;
      return alert(`You are still signed in, because your latest progress could not be saved. ${e.message}`);
    }
    store(E.newState());
    go('', true);
  });
  on('#leave-community', async () => {
    if (!confirm(`Delete your ${google ? 'online account, synced progress' : 'community account'}, scores and comments? Progress on this device stays.`)) return;
    try { await account.deleteAccount(); settings(); } catch (e) { alert(e.message); }
  });
  on('#reset', async () => {
    if (!confirm(`Erase your profile and all progress on this device?${account.hasAccount() ? ' Your online account will be deleted too.' : ''}`)) return;
    try { await account.deleteAccount(); } catch (e) { return alert(`Nothing was erased. ${e.message}`); }
    store(E.newState());
    go('', true);
  });
}

// Keyboard: 1 to 9 choose an answer, Enter goes on, arrows move through the feed.
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input, select, textarea')) return;
  const card = $('.feedcard.now');
  if (/^[1-9]$/.test(e.key)) (card ?? app).querySelectorAll('.option:not(:disabled)')[e.key - 1]?.click();
  else if (e.key === 'Enter' && !e.target.matches('button, a')) {
    e.preventDefault(); // or the same key press would also press the button that gets focus next
    $('#next:not(:disabled)')?.click();
  }
  else if (card && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault();
    card.dispatchEvent(new CustomEvent('move', { detail: e.key === 'ArrowDown' ? 1 : -1 }));
  }
});

const ui = { show, $, on, esc, rich, save, answerInput, screen: () => screenId, getState: () => state, home: () => go('') };
const openFeed = createFeedView(ui);
const community = createCommunity(ui);

account.setupSync({
  get: () => E.progressOf(state),
  apply: (progress) => {
    const merged = E.mergeProgress(E.cleanProgress(progress), E.cleanProgress(E.progressOf(state)));
    const changed = JSON.stringify(E.cleanProgress(E.progressOf(state))) !== JSON.stringify(merged);
    store({ ...state, ...merged });
    if (changed && state.profile && location.hash.slice(1) === '') home();
  },
});
render();
if (location.hash !== '#signed-in') account.sync().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
