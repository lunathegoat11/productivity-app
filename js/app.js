import { SUBJECTS, TIERS, TIER_NAMES, MAJORS } from './content.js';
import * as E from './engine.js';
import { createCommunity, deleteAccount, hasAccount } from './community.js';
import { createFeedView } from './feed-view.js';

const KEY = 'learn-state';
const app = document.getElementById('app');

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.v === 1) return { ...E.newState(), ...saved };
  } catch { /* unreadable save: start fresh */ }
  return E.newState();
}
let state = load();
function save(next) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: play on without saving */ }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rich = (s) => esc(s).replace(/`([^`]+)`/g, (_, c) => `<code${c.includes('\n') ? ' class="block"' : ''}>${c}</code>`);
const subjectOf = (id) => SUBJECTS.find((s) => s.id === id);
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const $ = (sel) => app.querySelector(sel);
const on = (sel, fn) => app.querySelectorAll(sel).forEach((el) => el.addEventListener('click', () => fn(el)));

function show(html, color) {
  app.style.setProperty('--c', color ? `var(--${color})` : 'var(--brand)');
  app.innerHTML = html;
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function profileForm(p, onSave) {
  const schools = [6, 7, 8, 9, 10, 11, 12].map((g) => [String(g), `${g}th grade`]).concat([['college', 'College']]);
  const opts = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
  $('#form').innerHTML = `
    <label>How old are you?<input name="age" type="number" inputmode="numeric" min="1" max="99" required value="${p?.age ?? ''}"></label>
    <label>Where are you in school?<select name="school" required><option value="">Choose one</option>${opts(schools, p?.school)}</select></label>
    <label id="major" hidden>What is your major?<select name="major">${opts(Object.keys(MAJORS).map((m) => [m, m]), p?.major ?? 'Undecided')}</select></label>
    <button class="primary">Save</button>`;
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
  show(`<h1>Learn something in three minutes</h1>
    <p class="soft">Two questions, so the lessons start at the right level. Your answers stay on this device.</p>
    <form id="form"></form>`);
  profileForm(null, (profile) => { save({ ...state, profile }); home(); });
}

function home() {
  const id = E.nextLesson(state);
  const lesson = id && E.getLesson(id);
  const n = E.doneToday(state);
  const verb = state.session ? 'Resume' : Object.keys(state.done).length ? 'Continue' : 'Start';
  show(`<div class="top">
      <span><b>${E.currentStreak(state)}</b> day streak</span>
      <span>Level <b>${E.level(state.xp)}</b></span>
      <span class="soft">${state.xp} XP</span>
      <span class="grow"></span>
      <button class="iconbtn" id="settings" aria-label="Settings">⚙</button>
    </div>
    ${lesson
      ? `<button class="continue"><span class="go">${verb}</span><span class="what">${esc(subjectOf(lesson.subject).name)}: ${esc(lesson.title)}</span></button>`
      : '<h1>You finished every lesson</h1><p class="soft">Replay any of them below to earn three stars.</p>'}
    <button class="swipe" id="feed"><b>Swipe</b><span>Quick facts, questions and things to try</span></button>
    <p class="goal">${n >= E.DAILY_GOAL ? "Today's goal is done." : `${n} of ${E.DAILY_GOAL} lessons done today`}</p>
    <button class="lesson" id="community"><span><b>Community</b><br><span class="soft">Weekly challenge with your group</span></span><span aria-hidden="true">→</span></button>
    <h2>Subjects</h2>
    <div class="subjects">${E.subjectOrder(state.profile).map((sid) => {
      const s = subjectOf(sid);
      const path = E.subjectPath(state, sid);
      return `<button class="subject" data-id="${sid}" style="--c:var(--${sid})"><i aria-hidden="true">${s.icon}</i><b>${s.name}</b><small>${path.filter((x) => state.done[x]).length} of ${path.length} lessons</small></button>`;
    }).join('')}</div>`);
  on('.continue', () => play(id));
  on('.subject', (el) => subject(el.dataset.id));
  on('#settings', settings);
  on('#community', community);
  on('#feed', () => openFeed());
}

function subject(sid) {
  const s = subjectOf(sid);
  const mine = E.tierFor(state.profile.school);
  show(`<div class="top"><button class="iconbtn" id="back" aria-label="Back">←</button></div>
    <h1>${s.name}</h1>
    ${TIERS.map((t) => `<h2>${TIER_NAMES[t]}${t === mine ? ' <span class="soft">(your level)</span>' : ''}</h2>
      ${s.tiers[t].map((x) => {
        const open = E.isUnlocked(state, x.id);
        const stars = state.done[x.id];
        return `<button class="lesson" data-id="${x.id}" ${open ? '' : 'disabled'}><span>${esc(x.title)}</span>
          ${stars ? `<span class="stars" aria-label="${stars} of 3 stars">${starText(stars)}</span>` : `<span class="soft">${open ? 'Open' : 'Locked'}</span>`}</button>`;
      }).join('')}`).join('')}`, sid);
  on('#back', home);
  on('.lesson', (el) => play(el.dataset.id));
}

function play(id) {
  save(E.startSession(state, id));
  step();
}

function step() {
  if (E.sessionFinished(state)) return finish();
  const { id, steps, pos } = state.session;
  const lesson = E.getLesson(id);
  const index = Number(steps[pos].slice(1));
  const isCard = steps[pos][0] === 'c';
  const q = lesson.questions[index];
  show(`<div class="top"><button class="iconbtn" id="exit" aria-label="Save and exit">✕</button>
      <div class="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="${steps.length}" aria-valuenow="${pos}"><div style="width:${(pos / steps.length) * 100}%"></div></div></div>
    <p class="soft">${esc(lesson.title)}</p>
    <div class="card">${rich(isCard ? lesson.cards[index] : q[1])}</div>
    <div id="answer"></div><div id="feedback" role="status"></div>
    <div class="actions"><button class="primary" id="next">${isCard ? 'Got it' : 'Check'}</button></div>`, lesson.subject);
  on('#exit', home);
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
  show(`<div class="done"><div class="stars" aria-label="${r.stars} of 3 stars">${starText(r.stars)}</div>
    <h1>${r.leveledUp ? `You reached level ${E.level(state.xp)}` : 'Lesson complete'}</h1>
    <p class="xp">+${r.earned} XP</p>
    <p class="soft">${state.streak} day streak</p>
    <div class="actions">${id ? `<button class="primary" id="more">Next: ${esc(E.getLesson(id).title)}</button>` : ''}
    <button class="link" id="home">Back to home</button></div></div>`, sid);
  on('#more', () => play(id));
  on('#home', home);
}

function settings() {
  show(`<div class="top"><button class="iconbtn" id="back" aria-label="Back">←</button></div>
    <h1>Settings</h1><form id="form"></form>
    <h2>Your data</h2>
    <p class="soft">Your age, school and lesson progress are stored only on this device. If you join the community, your nickname, groups, challenge answers and comments are stored on our server.</p>
    ${hasAccount() ? '<p><button class="link danger" id="leave-community">Delete my community account</button></p>' : ''}
    <button class="link danger" id="reset">Erase everything and start over</button>`);
  profileForm(state.profile, (profile) => { save({ ...state, profile }); home(); });
  on('#back', home);
  on('#leave-community', async () => {
    if (!confirm('Delete your community account, scores and comments?')) return;
    try { await deleteAccount(); settings(); } catch (e) { alert(e.message); }
  });
  on('#reset', async () => {
    if (!confirm(`Erase your profile and all progress on this device?${hasAccount() ? ' Your community account will be deleted too.' : ''}`)) return;
    try { await deleteAccount(); } catch (e) { return alert(`Nothing was erased. ${e.message}`); }
    save(E.newState());
    welcome();
  });
}

const openFeed = createFeedView({ show, $, esc, rich, getState: () => state, save, home });
const community = createCommunity({ show, on, $, esc, rich, answerInput, profile: () => state.profile, home });

if (isBlocked() || (state.profile && !E.oldEnough(state.profile.age))) tooYoung();
else if (state.profile) home();
else welcome();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
