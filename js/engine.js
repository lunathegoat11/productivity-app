// Game rules and progress. No DOM here, so it can be tested in Node.
import { SUBJECTS, TIERS, MAJORS } from './content.js';

export const XP_PER_LEVEL = 100;
export const DAILY_GOAL = 2;
export const BREAK_MIN_AGE = 13; // TikTok and Instagram both require 13
export const BREAK_PER_LESSON = 5; // minutes earned
export const BREAK_MAX = 10; // minutes per break

const LESSONS = new Map();
for (const s of SUBJECTS)
  for (const tier of TIERS)
    for (const lesson of s.tiers[tier]) LESSONS.set(lesson.id, { ...lesson, subject: s.id, tier });

export const getLesson = (id) => LESSONS.get(id);
export const lessonCount = () => LESSONS.size;

export const newState = () => ({
  v: 1, profile: null, subject: null, done: {}, xp: 0, streak: 0, lastDay: null, today: 0, session: null,
  breakBank: 0, breakEnds: null,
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

export function finishSession(state, now = new Date()) {
  const { id, missed } = state.session;
  const stars = missed.length === 0 ? 3 : missed.length === 1 ? 2 : 1;
  const before = state.done[id] || 0;
  const earned = before ? 5 : 20 + (stars - 1) * 5; // replays earn a little
  const t = today(now);
  const next = {
    ...state,
    session: null,
    xp: state.xp + earned,
    done: { ...state.done, [id]: Math.max(before, stars) },
    streak: state.lastDay === t ? state.streak : currentStreak(state, now) + 1,
    today: doneToday(state, now) + 1,
    lastDay: t,
    breakBank: state.breakBank + (canBreak(state) ? BREAK_PER_LESSON : 0),
  };
  return { state: next, stars, earned, leveledUp: level(next.xp) > level(state.xp) };
}

// Breaks: finished lessons earn minutes, which are spent on a timed break.
export const canBreak = (state) => state.profile?.age >= BREAK_MIN_AGE;
export const breakLeft = (state, now = Date.now()) => Math.max(0, (state.breakEnds ?? 0) - now);

export function startBreak(state, now = Date.now()) {
  const minutes = Math.min(state.breakBank, BREAK_MAX);
  if (!canBreak(state) || minutes === 0 || state.breakEnds) return state;
  return { ...state, breakBank: state.breakBank - minutes, breakEnds: now + minutes * 60000 };
}

// Ending early gives back the whole minutes that were left.
export const endBreak = (state, now = Date.now()) => ({
  ...state, breakBank: state.breakBank + Math.floor(breakLeft(state, now) / 60000), breakEnds: null,
});
