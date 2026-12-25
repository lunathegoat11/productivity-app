import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { createFeed, STOP_EVERY } from '../js/feed.js';
import { EXPLORES } from '../js/explore.js';

const day = (n) => new Date(2026, 2, n, 12);
const start = (school = '10') => ({ ...E.newState(), profile: { age: 15, school } });

// Plays cards the way the screen does. correct(key) decides each answer.
function play(state, count, { correct = () => true, now = day(1), subject } = {}) {
  const feed = createFeed(() => state, { now: () => now, subject });
  const items = [];
  for (let i = 0; i < count; i++) {
    const item = feed.next();
    items.push(item);
    if (item.type === 'fact') state = E.meet(state, item.lesson);
    if (item.type === 'explore') state = E.exploreDone(state, item.explore.id);
    if (item.type === 'question') {
      const ok = correct(item.key, items);
      if (!ok) feed.missed(item.key);
      state = E.feedAnswer(state, item.key, ok, now);
    }
  }
  return { state, items };
}

test('slider goals start unsolved and can be reached', () => {
  for (const x of EXPLORES) {
    const starts = x.sliders.map((s) => s[4]);
    assert.ok(!x.done(x.calc(...starts), starts), `${x.id} starts solved`);
    const range = ([, min, max, step]) => Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => Number((min + i * step).toFixed(6)));
    const combos = x.sliders.reduce((acc, s) => acc.flatMap((c) => range(s).map((v) => [...c, v])), [[]]);
    assert.ok(combos.some((c) => x.done(x.calc(...c), c)), `${x.id} cannot be solved`);
    assert.ok(combos.every((c) => Number.isFinite(x.calc(...c))), x.id);
  }
  assert.equal(new Set(EXPLORES.map((x) => x.subject + x.tier)).size, 18);
});

test('facts come before the first question of a new lesson', () => {
  const { items } = play(start(), 60);
  const met = new Set();
  for (const i of items) {
    if (i.type === 'fact') met.add(i.lesson);
    if (i.type === 'question') assert.ok(met.has(i.key.split(':')[0]), i.key);
  }
  assert.equal(E.getLesson(items[0].lesson).tier, 'high');
});

test('the feed mixes subjects, includes sliders and offers a stop', () => {
  const { items } = play(start(), 40);
  const subjects = new Set(items.filter((i) => i.type === 'fact').map((i) => E.getLesson(i.lesson).subject));
  assert.ok(subjects.size >= 4);
  const first = items.slice(0, STOP_EVERY).filter((i) => i.type === 'question').length;
  assert.ok(first >= E.FEED_FOR_STREAK, `only ${first} questions before the first stop`);
  assert.ok(items.some((i) => i.type === 'explore'));
  const stop = items.findIndex((i) => i.type === 'stop');
  assert.ok(stop >= STOP_EVERY && stop <= STOP_EVERY + 3, String(stop));
});

test('a subject filter is respected', () => {
  for (const i of play(start(), 60, { subject: 'bio' }).items) {
    if (i.type === 'fact') assert.equal(E.getLesson(i.lesson).subject, 'bio');
    if (i.type === 'question') assert.equal(E.getLesson(i.key.split(':')[0]).subject, 'bio');
    if (i.type === 'explore') assert.equal(i.explore.subject, 'bio');
  }
});

test('missed questions return soon, then again the next day', () => {
  let missed;
  const { state, items } = play(start(), 20, { correct: (key) => { if (missed) return true; missed = key; return false; } });
  const at = items.flatMap((i, n) => (i.key === missed ? [n] : []));
  assert.equal(at.length, 2);
  assert.ok(at[1] - at[0] >= 5);
  assert.equal(items[at[1]].why, 'retry');
  const tomorrow = play(state, 8, { now: day(2) }).items.filter((i) => i.why === 'review');
  assert.deepEqual(tomorrow.map((i) => i.key), [missed]);
});

test('review gaps grow with right answers and reset after a miss', () => {
  const k = 'ai-h1:0';
  const due = (s) => s.review[k].due - E.dayNumber(day(1));
  let s = E.record(start(), k, true, day(1));
  assert.equal(due(s), 3);
  assert.equal(E.record(s, k, true, day(2)), s);
  s = E.record(s, k, true, day(4));
  assert.equal(due(s), 10);
  assert.equal(due(E.record(s, k, false, day(5))), 5);
});

test('eight feed answers keep the streak without counting as lessons', () => {
  let s = start();
  for (let i = 0; i < 7; i++) s = E.feedAnswer(s, `ai-h${1 + (i % 5)}:${i % 3}`, false, day(1));
  assert.equal(s.streak, 0);
  s = E.feedAnswer(s, 'bio-h1:0', true, day(1));
  assert.deepEqual([s.streak, E.doneToday(s, day(1)), s.xp], [1, 0, 2]);
});

test('the feed never runs out or repeats within a full pass', () => {
  const { items, state } = play(start('college'), 900);
  assert.ok(items.every(Boolean));
  assert.equal(Object.keys(state.review).length, 270);
  const firstPass = items.filter((i) => i.why === 'new').map((i) => i.key);
  assert.equal(new Set(firstPass).size, 270);
});
