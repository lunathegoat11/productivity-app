import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, TIERS, MAJORS } from '../js/content.js';
import * as E from '../js/engine.js';

const learner = (profile = {}) => ({ ...E.newState(), profile: { age: 15, school: '10', ...profile } });
const complete = (state, id, now) => {
  state = E.startSession(state, id);
  while (!E.sessionFinished(state)) state = E.advance(state, true);
  return E.finishSession(state, now);
};

test('content is well formed', () => {
  const ids = SUBJECTS.flatMap((s) => TIERS.flatMap((t) => s.tiers[t].map((x) => x.id)));
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    const lesson = E.getLesson(id);
    assert.ok(lesson.cards.length && lesson.questions.length, id);
    for (const [type, prompt, answer, why] of lesson.questions) {
      assert.ok(prompt && why, id);
      if (type === 'm') {
        assert.ok(answer.length >= 2, id);
        assert.equal(new Set(answer).size, answer.length, id);
      } else assert.ok(type === 'n' && Number.isFinite(answer), id);
    }
  }
  for (const list of Object.values(MAJORS)) for (const s of list) assert.ok(SUBJECTS.some((x) => x.id === s));
});

test('school picks the tier, major picks the subject order', () => {
  assert.deepEqual(['6', '8', '9', '12', 'college'].map(E.tierFor), ['middle', 'middle', 'high', 'high', 'college']);
  assert.equal(E.subjectOrder({ school: 'college', major: 'Physics' })[0], 'physics');
  assert.equal(E.subjectOrder({ school: 'college', major: 'Physics' }).length, SUBJECTS.length);
});

test('number answers accept common formatting', () => {
  const q = ['n', '', 1000, ''];
  assert.ok(E.checkAnswer(q, ' 1,000 '));
  assert.ok(E.checkAnswer(['n', '', 90, ''], '90%'));
  assert.ok(!E.checkAnswer(['n', '', 0, ''], ''));
  assert.ok(!E.checkAnswer(q, 'abc'));
});

test('continue resumes a half-finished lesson, then moves to the next one', () => {
  let s = E.advance(E.startSession(learner(), 'bio-h1'));
  assert.equal(E.nextLesson(s), 'bio-h1');
  assert.equal(E.startSession(s, 'bio-h1').session.pos, 1);
  while (!E.sessionFinished(s)) s = E.advance(s);
  s = E.finishSession(s).state;
  assert.equal(E.nextLesson(s), 'bio-h2');
});

test('continue reaches every lesson and then stops', () => {
  let s = learner();
  for (let i = 0; i < E.lessonCount(); i++) {
    const id = E.nextLesson(s);
    assert.ok(E.isUnlocked(s, id), id);
    s = complete(s, id).state;
  }
  assert.equal(E.nextLesson(s), null);
});

test('missed questions return and cost stars', () => {
  let s = E.startSession(learner(), 'ai-h1');
  s = E.advance(E.advance(s));
  const step = s.session.steps[s.session.pos];
  s = E.advance(s, false);
  assert.equal(s.session.steps.at(-1), step);
  while (!E.sessionFinished(s)) s = E.advance(s);
  const r = E.finishSession(s);
  assert.equal(r.stars, 2);
  assert.equal(r.earned, 25);
});

test('streak counts days, not lessons, and resets after a gap', () => {
  const d = (n) => new Date(2026, 2, n, 23);
  let s = complete(learner(), 'ai-h1', d(1)).state;
  s = complete(s, 'ai-h2', d(1)).state;
  assert.equal(s.streak, 1);
  assert.equal(E.doneToday(s, d(1)), 2);
  s = complete(s, 'bio-h1', d(2)).state;
  assert.equal(s.streak, 2);
  assert.equal(E.currentStreak(s, d(4)), 0);
  assert.equal(complete(s, 'bio-h2', d(5)).state.streak, 1);
});

test('the app is for ages 13 and over', () => {
  assert.deepEqual([12, 13, '12', '40', ''].map(E.oldEnough), [false, true, false, true, false]);
});

test('every script the app loads is in the offline list', async () => {
  const { readFile, readdir } = await import('node:fs/promises');
  const root = new URL('../', import.meta.url);
  const sw = await readFile(new URL('sw.js', root), 'utf8');
  for (const f of await readdir(new URL('js/', root))) if (f !== 'admin.js') assert.ok(sw.includes(`'js/${f}'`), f);
});

test('the length of an option does not give the answer away', () => {
  const choices = SUBJECTS.flatMap((s) => TIERS.flatMap((t) => s.tiers[t].flatMap((x) => x.questions))).filter((q) => q[0] === 'm').map((q) => q[2].map((o) => o.length));
  const longest = choices.filter(([right, ...wrong]) => right > Math.max(...wrong)).length / choices.length;
  const shortest = choices.filter(([right, ...wrong]) => right < Math.min(...wrong)).length / choices.length;
  assert.ok(longest < 0.35 && shortest < 0.35, `longest ${longest}, shortest ${shortest}`);
});
