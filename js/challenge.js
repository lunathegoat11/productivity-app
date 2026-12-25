// The weekly challenge. Used by the browser and the server, so both agree on the questions.
import { SUBJECTS } from './content.js';
import { getLesson, checkAnswer } from './engine.js';

export const CHALLENGE_SIZE = 8;

// A week is named by the date of its Monday, in UTC.
export function weekId(now = Date.now()) {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

function random(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Keys look like 'ai-h1:2' (lesson id, question index).
export function challengeKeys(tier, week) {
  const rand = random(`${tier}/${week}`);
  return SUBJECTS.flatMap((s) => s.tiers[tier].flatMap((l) => l.questions.map((_, i) => `${l.id}:${i}`)))
    .map((k) => [rand(), k]).sort((a, b) => a[0] - b[0]).slice(0, CHALLENGE_SIZE).map((x) => x[1]);
}

export function questionFor(key) {
  const [id, i] = key.split(':');
  return getLesson(id)?.questions[Number(i)];
}

export const grade = (keys, answers) => keys.map((k, i) => checkAnswer(questionFor(k), answers[i] ?? ''));
