// Game rules and progress. No DOM here, so it can be tested in Node.
import { SUBJECTS, TIERS, MAJORS } from './content.js';

export const XP_PER_LEVEL = 100;
export const DAILY_GOAL = 2;
export const MIN_AGE = 13;
export const oldEnough = (age) => Number(age) >= MIN_AGE;

const LESSONS = new Map();
for (const s of SUBJECTS)
  for (const tier of TIERS)
    for (const lesson of s.tiers[tier]) LESSONS.set(lesson.id, { ...lesson, subject: s.id, tier });

export const getLesson = (id) => LESSONS.get(id);
export const lessonCount = () => LESSONS.size;

export const newState = () => ({
  v: 1, profile: null, subject: null, done: {}, xp: 0, streak: 0, lastDay: null, today: 0, session: null,
  review: {}, met: {}, tried: {}, feedDay: null, feedCount: 0,
});

// school is '6'..'12' or 'college'
export const tierFor = (school) =>
  school === 'college' ? 'college' : Number(school) >= 9 ? 'high' : 'middle';

export const suggestSchool = (age) => (age >= 18 ? 'college' : String(Math.min(12, Math.max(6, age - 5))));

export function subjectOrder(profile) {
  const first = (profile?.school === 'college' && MAJORS[profile.major]) || [];
  return [...first, ...SUBJECTS.map((s) => s.id).filter((id) => !first.includes(id))];
}

const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = (now = new Date()) => day(now);
const yesterday = (now) => day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));

export const currentStreak = (state, now = new Date()) =>
  state.lastDay === today(now) || state.lastDay === yesterday(now) ? state.streak : 0;
export const doneToday = (state, now = new Date()) => (state.lastDay === today(now) ? state.today : 0);
export const level = (xp) => Math.floor(xp / XP_PER_LEVEL) + 1;

// Lessons in a subject, starting at the learner's tier, then harder, then easier.
export function subjectPath(state, subjectId) {
  const subject = SUBJECTS.find((s) => s.id === subjectId);
  const start = TIERS.indexOf(tierFor(state.profile.school));
  const order = [...TIERS.slice(start), ...TIERS.slice(0, start).reverse()];
  return order.flatMap((t) => subject.tiers[t].map((x) => x.id));
}

// Within a tier, lessons open in order. Every tier's first lesson is open.
export function isUnlocked(state, id) {
  const { subject, tier } = getLesson(id);
  const list = SUBJECTS.find((s) => s.id === subject).tiers[tier];
  const i = list.findIndex((x) => x.id === id);
  return i === 0 || Boolean(state.done[id]) || Boolean(state.done[list[i - 1].id]);
}

// What the big Continue button opens.
export function nextLesson(state) {
  if (state.session && getLesson(state.session.id)) return state.session.id;
  const order = subjectOrder(state.profile);
  const subjects = state.subject ? [state.subject, ...order.filter((s) => s !== state.subject)] : order;
  for (const s of subjects) {
    const id = subjectPath(state, s).find((x) => !state.done[x]);
    if (id) return id;
  }
  return null;
}

// Steps: 'c0' is a teaching card, 'q0' a question.
export function startSession(state, id) {
  if (state.session?.id === id) return state;
  const lesson = getLesson(id);
  const steps = [...lesson.cards.map((_, i) => `c${i}`), ...lesson.questions.map((_, i) => `q${i}`)];
  return { ...state, subject: lesson.subject, session: { id, steps, pos: 0, missed: [] } };
}

export function checkAnswer(question, answer) {
  if (question[0] === 'm') return answer === question[2][0];
  const text = String(answer).trim().replace(/\u2212/g, '-').replace(/[,%\s]/g, '');
  return text !== '' && Math.abs(Number(text) - question[2]) < 1e-6;
}

// Move on. A missed question comes back at the end of the lesson.
export function advance(state, correct = true) {
  const s = state.session;
  const step = s.steps[s.pos];
  return {
    ...state,
    session: {
      ...s,
      pos: s.pos + 1,
      steps: correct ? s.steps : [...s.steps, step],
      missed: correct || s.missed.includes(step) ? s.missed : [...s.missed, step],
    },
  };
}

export const sessionFinished = (state) => state.session.pos >= state.session.steps.length;

// Marks today as a day of learning, for the streak.
const active = (state, now) => ({
  streak: state.lastDay === today(now) ? state.streak : currentStreak(state, now) + 1,
  today: doneToday(state, now),
  lastDay: today(now),
});

export function finishSession(state, now = new Date()) {
  const { id, missed } = state.session;
  const stars = missed.length === 0 ? 3 : missed.length === 1 ? 2 : 1;
  const before = state.done[id] || 0;
  const earned = before ? 5 : 20 + (stars - 1) * 5; // replays earn a little
  const next = {
    ...state,
    session: null,
    xp: state.xp + earned,
    done: { ...state.done, [id]: Math.max(before, stars) },
    ...active(state, now),
    today: doneToday(state, now) + 1,
  };
  return { state: next, stars, earned, leveledUp: level(next.xp) > level(state.xp) };
}

// Spaced review. Each right answer on a due question pushes it further away.
const REVIEW_DAYS = [1, 3, 7, 21, 60];
export const FEED_FOR_STREAK = 8; // answers in the feed that count as a day of learning
export const dayNumber = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

const counts = (state, key, now) => !state.review[key] || state.review[key].due <= dayNumber(now);

export function record(state, key, correct, now = new Date()) {
  if (correct && !counts(state, key, now)) return state; // too soon to prove anything
  const box = correct ? Math.min((state.review[key]?.box ?? 0) + 1, REVIEW_DAYS.length - 1) : 0;
  return { ...state, review: { ...state.review, [key]: { box, due: dayNumber(now) + REVIEW_DAYS[box] } } };
}

export function feedAnswer(state, key, correct, now = new Date()) {
  const xp = correct && counts(state, key, now) ? 2 : 0;
  const feedCount = (state.feedDay === today(now) ? state.feedCount : 0) + 1;
  const next = { ...record(state, key, correct, now), xp: state.xp + xp, feedDay: today(now), feedCount };
  return feedCount >= FEED_FOR_STREAK ? { ...next, ...active(state, now) } : next;
}

export const meet = (state, id) => ({ ...state, met: { ...state.met, [id]: 1 } });
export const exploreDone = (state, id) =>
  state.tried[id] ? state : { ...state, tried: { ...state.tried, [id]: 1 }, xp: state.xp + 3 };

// Progress that follows a signed-in learner between devices. Age and school are not part of it.
const SYNCED = ['done', 'review', 'met', 'tried', 'xp', 'streak', 'lastDay', 'today', 'feedDay', 'feedCount'];
export const progressOf = (state) => Object.fromEntries(SYNCED.map((k) => [k, state[k]]));

// Accepts anything and returns well-formed progress.
export function cleanProgress(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const count = (x) => (Number.isSafeInteger(x) && x >= 0 ? x : 0);
  const date = (x) => (/^\d{4}-\d\d-\d\d$/.test(x) ? x : null);
  const entries = (o, keep) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).slice(0, 2000)
    .filter(([k, v]) => /^[\w:-]{1,40}$/.test(k) && k !== '__proto__' && keep(v)));
  return {
    done: entries(p.done, (v) => [1, 2, 3].includes(v)),
    review: entries(p.review, (v) => v && Number.isInteger(v.due) && REVIEW_DAYS[v.box] !== undefined),
    met: entries(p.met, (v) => v === 1),
    tried: entries(p.tried, (v) => v === 1),
    xp: count(p.xp), streak: count(p.streak), lastDay: date(p.lastDay), today: count(p.today), feedDay: date(p.feedDay), feedCount: count(p.feedCount),
  };
}

// Combines two devices. XP takes the higher total, because the overlap between devices is unknown.
export function mergeProgress(a, b) {
  const answered = (r) => r.due - REVIEW_DAYS[r.box];
  const later = (x, y) => (answered(x) !== answered(y) ? answered(x) > answered(y) : x.box < y.box) ? x : y;
  const join = (x, y, pick) => {
    const out = { ...x };
    for (const [k, v] of Object.entries(y)) out[k] = k in x ? pick(x[k], v) : v;
    return out;
  };
  // Dates are YYYY-MM-DD, so text order is time order.
  const latest = (day, ...fields) => {
    const [x, y] = [a[day] ?? '', b[day] ?? ''];
    if (x !== y) { const from = x > y ? a : b; return Object.fromEntries([day, ...fields].map((f) => [f, from[f]])); }
    return { [day]: a[day], ...Object.fromEntries(fields.map((f) => [f, Math.max(a[f], b[f])])) };
  };
  return {
    done: join(a.done, b.done, Math.max), review: join(a.review, b.review, later),
    met: { ...a.met, ...b.met }, tried: { ...a.tried, ...b.tried }, xp: Math.max(a.xp, b.xp),
    ...latest('lastDay', 'streak', 'today'), ...latest('feedDay', 'feedCount'),
  };
}
