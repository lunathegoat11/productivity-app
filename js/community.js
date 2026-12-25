// Groups, the weekly challenge and comments. Needs the server; lessons do not.
import { TIERS, TIER_NAMES } from './content.js';
import { tierFor } from './engine.js';
import { questionFor } from './challenge.js';
import { api, googleAvailable, hasAccount, setToken, startGoogle } from './account.js';
import { googleMark, icon } from './icons.js';

const GONE = new Error('The person left the screen');

export function createCommunity({ show: draw, on, $, esc, rich, answerInput, getState, screen: current }) {
  const show = (html, options) => draw(html, { tab: 'community', layout: 'wide', ...options });
  const top = `<div class="top"><button class="iconbtn" id="back" aria-label="Back">${icon('back')}</button></div>`;
  const error = (e) => { if (e === GONE) return; const el = $('#error'); if (el) el.textContent = e.message; else alert(e.message); };

  // Replies that arrive after the person has moved on are dropped.
  async function call(...args) {
    const at = current();
    let out;
    try { out = await api(...args); } catch (e) { throw at === current() ? e : GONE; }
    if (at !== current()) throw GONE;
    return out;
  }

  async function screen(load, paint, back) {
    show('<p class="soft">Loading…</p>');
    try { paint(await load()); } catch (e) {
      if (e === GONE) return;
      if (!hasAccount()) return join(e.message);
      show(`${back ? top : ''}<h1>Community</h1><p role="alert">${esc(e.message)}</p><button class="primary" id="retry">Try again</button>`, { layout: 'narrow' });
      on('#back', back);
      on('#retry', () => screen(load, paint, back));
    }
  }

  function form(sel, submit) {
    const f = $(sel);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const button = f.querySelector('button');
      button.disabled = true;
      $('#error').textContent = '';
      try { await submit(f); } catch (err) { error(err); }
      button.disabled = false;
    });
  }

  const nickname = `<label>Nickname<input name="name" maxlength="20" required autocomplete="off"></label>
    <p class="soft">Do not use your real name. Your group can see your nickname, scores and comments, and they are stored on our server. Your age and school are not sent.</p>`;

  async function join(message = '') {
    show(`<h1>Community</h1>
      <p>Join a private group with friends, play the same eight questions each week, and explain the answers to each other.</p>
      <form id="join">${nickname}<p id="error" class="danger" role="alert">${esc(message)}</p>
        <button class="primary">Join the community</button></form><div id="offer"></div>`, { layout: 'narrow' });
    form('#join', async (f) => {
      setToken((await call('POST', '/signup', { name: f.elements.name.value, over13: true })).token);
      groups();
    });
    const at = current();
    if (!(await googleAvailable()) || at !== current()) return;
    $('#offer').innerHTML = `<p class="soft or">Or sign in, so you can use the same account on another device.</p><button class="google" type="button">${googleMark}<span>Sign in with Google</span></button>`;
    on('.google', () => startGoogle().catch(error));
  }

  function chooseName() {
    show(`<h1>Choose a nickname</h1><form id="join">${nickname}<p id="error" class="danger" role="alert"></p><button class="primary">Continue</button></form>`, { layout: 'narrow' });
    form('#join', async (f) => { await call('POST', '/me/name', { name: f.elements.name.value }); groups(); });
  }

  function groups() {
    if (!hasAccount()) return join();
    screen(() => call('GET', '/me'), (me) => {
      if (!me.name) return chooseName();
      const mine = tierFor(getState().profile.school);
      show(`<h1>Community</h1><p class="soft">You are ${esc(me.name)}.</p>
        ${me.groups.map((g) => `<button class="lesson group" data-id="${g.id}"><span>${esc(g.name)}</span><span class="soft">${TIER_NAMES[g.tier]}</span></button>`).join('')
          || '<p>You are not in a group yet. Join one with a code from a friend, or start your own.</p>'}
        <p id="error" class="danger" role="alert"></p>
        <div class="columns"><section><h2>Join a group</h2>
        <form id="code"><label>Group code<input name="code" maxlength="6" required autocomplete="off" autocapitalize="characters"></label><button class="primary">Join group</button></form></section>
        <section><h2>Start a group</h2>
        <form id="create"><label>Group name<input name="name" maxlength="30" required autocomplete="off"></label>
          <label>Challenge level<select name="tier">${TIERS.map((t) => `<option value="${t}" ${t === mine ? 'selected' : ''}>${TIER_NAMES[t]}</option>`).join('')}</select></label>
          <button class="primary">Create group</button></form></section></div>`);
      on('.group', (el) => group(el.dataset.id));
      form('#code', async (f) => group((await call('POST', '/groups/join', { code: f.elements.code.value })).id));
      form('#create', async (f) => group((await call('POST', '/groups', { name: f.elements.name.value, tier: f.elements.tier.value })).id));
    });
  }

  const group = (id) => screen(() => call('GET', `/groups/${id}`), drawGroup, groups);

  function drawGroup(g) {
    const played = g.members.filter((m) => m.score !== null).length;
    show(`${top}<h1>${esc(g.name)}</h1>
      <p class="soft">Invite friends with the code <b class="invite">${g.code}</b></p>
      <div class="columns"><section>
      ${g.results ? '' : '<button class="primary big" id="play">Play this week\'s 8 questions</button><p class="soft">You get one try.</p>'}
      <h2>This week</h2>
      <p class="soft">${played} of ${g.members.length} played. A new challenge starts on Monday.</p>
      <ol class="board">${g.members.map((m) => `<li>
        <span class="rank">${m.score === null ? '–' : 1 + g.members.filter((o) => o.score > m.score).length}</span>
        <span class="who">${esc(m.name)}${m.id === g.me ? ' <span class="soft">(you)</span>' : ''}</span>
        <b>${m.score === null ? '' : `${m.score}/8`}</b>
        ${g.isOwner && m.id !== g.me ? `<button class="link kick" data-id="${m.id}">Remove</button>` : ''}</li>`).join('')}</ol>
      <button class="link danger" id="leave">Leave this group</button></section>
      <section>${g.results ? `<h2>Talk about the answers</h2>${g.questions.map((k, i) => `<button class="lesson talk" data-i="${i}"><span>${rich(questionFor(k)[1].split('\n')[0])}</span><span class="${g.results[i] ? 'good' : 'danger'}">${g.results[i] ? 'Right' : 'Wrong'}</span></button>`).join('')}` : '<h2>Talk about the answers</h2><p class="soft">Comments open once you have played, so nobody sees the answers early.</p>'}</section></div>`);
    on('#back', groups);
    on('#play', () => play(g));
    on('.talk', (el) => talk(g, g.questions[el.dataset.i]));
    on('.kick', async (el) => {
      if (!confirm('Remove this person? The group code will change.')) return;
      try { drawGroup(await call('POST', `/groups/${g.id}/remove`, { user: Number(el.dataset.id) })); } catch (e) { error(e); }
    });
    on('#leave', async () => {
      if (!confirm('Leave this group?')) return;
      try { await call('POST', `/groups/${g.id}/leave`, {}); groups(); } catch (e) { error(e); }
    });
  }

  function play(g) {
    const answers = [];
    const ask = () => {
      const i = answers.length;
      const last = i === g.questions.length - 1;
      show(`<div class="top"><button class="iconbtn" id="exit" aria-label="Quit challenge">${icon('close')}</button><span class="soft">Question ${i + 1} of ${g.questions.length}</span></div>
        <div class="card">${rich(questionFor(g.questions[i])[1])}</div><div id="answer"></div>
        <p id="error" class="danger" role="alert"></p>
        <div class="actions"><button class="primary" id="next">${last ? 'Finish' : 'Next'}</button></div>`, { tab: null, layout: 'narrow' });
      on('#exit', () => { if (!confirm('Quit? Your answers will be lost, but you can start again.')) return; group(g.id); });
      const next = $('#next');
      const value = answerInput(questionFor(g.questions[i]), next);
      on('#next', async () => {
        if (!last) { answers.push(value()); return ask(); }
        next.disabled = true;
        try {
          drawGroup(await call('POST', `/groups/${g.id}/attempt`, { week: g.week, answers: [...answers, value()] }));
        } catch (e) { error(e); next.disabled = false; }
      });
    };
    ask();
  }

  function talk(g, key) {
    const q = questionFor(key);
    const reload = () => talk(g, key);
    screen(() => call('GET', `/groups/${g.id}/comments?q=${encodeURIComponent(key)}`), ({ comments, canRemove }) => {
      show(`${top}<div class="card">${rich(q[1])}</div>
        <div class="feedback ok"><b>${esc(q[0] === 'm' ? q[2][0] : q[2])}</b>${rich(q[3])}</div>
        <h2>Comments</h2>
        ${comments.map((c) => `<article class="comment" data-id="${c.id}" data-user="${c.userId}"><b>${esc(c.name)}</b><p>${rich(c.body)}</p>
          <button class="link vote" aria-pressed="${Boolean(c.voted)}" ${c.mine ? 'disabled' : ''}>${icon('star')} Clear (${c.votes})</button>
          ${c.mine || canRemove ? '<button class="link remove">Delete</button>' : ''}
          ${c.mine ? '' : '<button class="link report">Report</button><button class="link block">Block</button>'}</article>`).join('')
          || '<p class="soft">No comments yet. How would you explain this to a friend?</p>'}
        <form id="comment"><label>Add a comment<textarea name="body" maxlength="280" rows="3" required></textarea></label>
          <p id="error" class="danger" role="alert"></p><button class="primary">Post</button></form>`, { layout: 'narrow' });
      on('#back', () => group(g.id));
      const action = (sel, question, call) => on(sel, async (el) => {
        if (question && !confirm(question)) return;
        try { await call(el.closest('.comment').dataset); reload(); } catch (e) { error(e); }
      });
      action('.vote', null, (d) => call('POST', `/comments/${d.id}/vote`, {}));
      action('.remove', 'Delete this comment?', (d) => call('DELETE', `/comments/${d.id}`));
      action('.report', 'Report this comment? You will not see it again, and a moderator can review it.', (d) => call('POST', `/comments/${d.id}/report`, {}));
      action('.block', 'Block this person? You will not see each other\'s comments.', (d) => call('POST', `/users/${d.user}/block`, {}));
      form('#comment', async (f) => { await call('POST', `/groups/${g.id}/comments`, { question: key, body: f.elements.body.value }); reload(); });
    }, () => group(g.id));
  }

  return groups;
}
