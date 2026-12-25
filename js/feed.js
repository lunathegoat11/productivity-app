// Decides what the feed shows next. No DOM here.
import { TIERS } from './content.js';
import { dayNumber, getLesson, subjectOrder, subjectPath, tierFor } from './engine.js';
import { EXPLORES } from './explore.js';

export const STOP_EVERY = 20;
const EXPLORE_EVERY = 7;
const RETRY_AFTER = 5; // cards before a missed question returns

const keysOf = (id) => getLesson(id).questions.map((_, i) => `${id}:${i}`);

// Items: { type: 'fact', lesson, index } | { type: 'question', key, why } |
//        { type: 'explore', explore } | { type: 'stop' }
// why is 'new', 'review' or 'retry'. getState returns the live state.
export function createFeed(getState, { subject = null, now = () => new Date() } = {}) {
  const subjects = subject ? [subject] : subjectOrder(getState().profile);
  const shown = new Set();
  const introduced = new Set();
  let queue = [];
  let retries = [];
  let n = 0;
  let turn = 0;
  let reviewNext = true;

  const lessons = () => subjects.flatMap((s) => subjectPath(getState(), s));
  const ask = (key, why) => { shown.add(key); return { type: 'question', key, why }; };

  function review() {
    const today = dayNumber(now());
    const { review } = getState();
    const key = lessons().flatMap(keysOf)
      .filter((k) => !shown.has(k) && review[k]?.due <= today)
      .sort((a, b) => review[a].due - review[b].due)[0];
    return key && ask(key, 'review');
  }

  // Facts come right before the first two questions of their lesson. The rest follow later.
  function fresh() {
    const state = getState();
    for (let i = 0; i < subjects.length; i++) {
      const s = subjects[(turn + i) % subjects.length];
      for (const id of subjectPath(state, s)) {
        const key = keysOf(id).find((k) => !shown.has(k) && !state.review[k]);
        if (!key) continue;
        turn += i + 1;
        if (state.done[id] || state.met[id] || introduced.has(id)) return ask(key, 'new');
        introduced.add(id);
        queue = [...getLesson(id).cards.slice(1).map((_, c) => ({ type: 'fact', lesson: id, index: c + 1 })),
          ...keysOf(id).filter((k) => !shown.has(k) && !state.review[k]).slice(0, 2).map((k) => ask(k, 'new'))];
        return { type: 'fact', lesson: id, index: 0 };
      }
    }
    return null;
  }

  function explore() {
    const { tried, profile } = getState();
    const mine = TIERS.indexOf(tierFor(profile.school));
    const x = EXPLORES.filter((e) => subjects.includes(e.subject) && !tried[e.id] && !shown.has(e.id))
      .sort((a, b) => Math.abs(TIERS.indexOf(a.tier) - mine) - Math.abs(TIERS.indexOf(b.tier) - mine) || subjects.indexOf(a.subject) - subjects.indexOf(b.subject))[0];
    if (!x) return null;
    shown.add(x.id);
    return { type: 'explore', explore: x };
  }

  // Everything has been seen: practise whatever is due soonest.
  function practice() {
    const { review } = getState();
    const all = lessons().flatMap(keysOf);
    let left = all.filter((k) => !shown.has(k));
    if (!left.length) { all.forEach((k) => shown.delete(k)); left = all; }
    return ask(left.sort((a, b) => (review[a]?.due ?? 0) - (review[b]?.due ?? 0))[0], 'review');
  }

  function pick() {
    if (queue.length) return queue.shift();
    const i = retries.findIndex((r) => r.at <= n);
    if (i >= 0) return { type: 'question', key: retries.splice(i, 1)[0].key, why: 'retry' };
    if (n >= EXPLORE_EVERY && n % EXPLORE_EVERY < 3 && lastExplore < n - 3) {
      const x = explore();
      if (x) { lastExplore = n; return x; }
    }
    reviewNext = !reviewNext;
    return (reviewNext ? review() || fresh() : fresh() || review()) || practice();
  }
  let lastExplore = 0;
  let sinceStop = 0;

  return {
    next() {
      if (sinceStop >= STOP_EVERY && !queue.length) { sinceStop = 0; return { type: 'stop' }; }
      n++;
      sinceStop++;
      return pick();
    },
    missed(key) { retries.push({ key, at: n + RETRY_AFTER }); },
  };
}
