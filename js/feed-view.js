// The swipe feed screen.
import { SUBJECTS } from './content.js';
import * as E from './engine.js';
import { questionFor } from './challenge.js';
import { createFeed } from './feed.js';
import { icon } from './icons.js';

const AHEAD = 2; // cards ready below the one on screen
const number = (x) => (Math.abs(x) < 1e-9 ? 0 : x).toLocaleString('en', { maximumFractionDigits: 2 });

export function createFeedView({ show, $, esc, rich, getState, save, home }) {
  return function open(subject = null) {
    const feed = createFeed(getState, { subject });
    let answered = 0;
    let right = 0;
    show(`<div class="feedtop"><select id="pick" aria-label="Subject"><option value="">All subjects</option>${SUBJECTS.map((s) => `<option value="${s.id}" ${s.id === subject ? 'selected' : ''}>${s.name}</option>`).join('')}</select>
        <span class="keys" aria-hidden="true"><kbd>↓</kbd> next <kbd>1</kbd> to <kbd>4</kbd> answer</span><span class="xpnow" id="xp"></span></div>
      <div class="feed" tabindex="0" aria-label="Swipe feed"></div>`, { tab: 'feed', layout: 'full' });
    const box = $('.feed');
    const showXp = () => { $('#xp').textContent = `${getState().xp} XP`; };
    showXp();
    $('#pick').addEventListener('change', (e) => { watcher.disconnect(); open(e.target.value || null); });

    const watcher = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const cards = [...box.children];
        for (const c of cards) c.classList.toggle('now', c === target);
        target.onSeen?.();
        for (let left = cards.length - 1 - cards.indexOf(target); left < AHEAD; left++) add();
      }
    }, { root: box, threshold: 0.5 });

    function add() {
      const item = feed.next();
      const el = document.createElement('section');
      el.className = `feedcard ${item.type}`;
      draw[item.type](el, item);
      el.insertAdjacentHTML('beforeend', `<button class="link nextcard">Next ${icon('down')}</button>`);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const move = (by) => (by > 0 ? el.nextElementSibling : el.previousElementSibling)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
      el.querySelector('.nextcard').addEventListener('click', () => move(1));
      el.addEventListener('move', (e) => move(e.detail));
      box.append(el);
      watcher.observe(el);
    }

    function heading(el, subjectId, text) {
      el.style.setProperty('--c', `var(--${subjectId})`);
      el.style.setProperty('--tint', `var(--${subjectId}-tint)`);
      return `<p class="tag"><b>${SUBJECTS.find((s) => s.id === subjectId).name}</b> ${esc(text)}</p>`;
    }

    const draw = {
      fact(el, { lesson: id, index }) {
        const lesson = E.getLesson(id);
        el.innerHTML = `${heading(el, lesson.subject, lesson.title)}<div class="card read">${rich(lesson.cards[index])}</div>`;
        if (index === lesson.cards.length - 1) el.onSeen = () => { if (!getState().met[id]) save(E.meet(getState(), id)); };
      },

      question(el, { key, why }) {
        const q = questionFor(key);
        const lesson = E.getLesson(key.split(':')[0]);
        el.innerHTML = `${heading(el, lesson.subject, { new: lesson.title, review: 'Do you still remember?', retry: 'Try this one again' }[why])}
          <div class="card">${rich(q[1])}</div><div class="answers"></div><div role="status"></div>`;
        const area = el.querySelector('.answers');
        const settle = (answer) => {
          const ok = E.checkAnswer(q, answer);
          const correct = q[0] === 'm' ? q[2][0] : q[2];
          area.querySelectorAll('button, input').forEach((b) => {
            b.disabled = true;
            if (b.textContent === String(correct)) b.classList.add('right');
            else if (b.textContent === answer) b.classList.add('wrong');
          });
          el.querySelector('[role=status]').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><b>${ok ? 'Correct' : `The answer is ${esc(correct)}`}</b>${rich(q[3])}</div>`;
          navigator.vibrate?.(ok ? 10 : [10, 60, 10]);
          answered++;
          if (ok) right++; else feed.missed(key);
          save(E.feedAnswer(getState(), key, ok));
          showXp();
        };
        if (q[0] === 'm') {
          for (const o of q[2].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1])) {
            const b = document.createElement('button');
            b.className = 'option';
            b.textContent = o;
            b.addEventListener('click', () => settle(o));
            area.append(b);
          }
        } else {
          area.innerHTML = '<form class="numform"><input autocomplete="off" aria-label="Your answer, as a number" placeholder="Type a number" required><button class="primary">Check</button></form>';
          area.firstChild.addEventListener('submit', (e) => { e.preventDefault(); settle(area.querySelector('input').value); });
        }
      },

      explore(el, { explore: x }) {
        el.innerHTML = `${heading(el, x.subject, 'Try it')}<div class="card">${rich(x.text)}</div><p><b>${esc(x.goal)}</b></p>
          <div class="result"><span>${esc(x.label)}</span><output></output></div>
          ${x.sliders.map(([name, min, max, step, start]) => `<label class="slider"><span>${esc(name)} <b></b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${start}"></label>`).join('')}
          <p class="reached" role="status"></p>`;
        const inputs = [...el.querySelectorAll('input')];
        let reached = false;
        const update = () => {
          const values = inputs.map((i) => Number(i.value));
          const result = x.calc(...values);
          inputs.forEach((i, k) => { i.previousElementSibling.lastElementChild.textContent = `${number(values[k])} ${x.sliders[k][5]}`; });
          el.querySelector('output').textContent = `${number(result)} ${x.unit}`;
          el.querySelector('.result').classList.toggle('hit', x.done(result, values));
          if (reached || !x.done(result, values)) return;
          reached = true;
          el.querySelector('.reached').textContent = 'Goal reached. Keep playing or swipe on.';
          save(E.exploreDone(getState(), x.id));
          showXp();
        };
        inputs.forEach((i) => i.addEventListener('input', update));
        update();
      },

      stop(el) {
        el.innerHTML = '<h1>Good place to stop</h1><p class="tally"></p><p class="soft">What you missed will come back tomorrow, which is when practice helps most.</p><button class="primary">Done for now</button>';
        el.onSeen = () => { el.querySelector('.tally').textContent = `You answered ${answered} ${answered === 1 ? 'question' : 'questions'} and got ${right} right.`; };
        el.querySelector('.primary').addEventListener('click', home);
      },
    };

    for (let i = 0; i <= AHEAD; i++) add();
    box.focus({ preventScroll: true });
  };
}
