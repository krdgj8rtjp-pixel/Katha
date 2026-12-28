// Story player: a short dialogue revealed line by line, with comprehension questions.
import { STORIES, SPEAKERS, LEX } from '../data/course.js';
import { ICONS, siLine, modal, mascot, hideHint } from './ui.js';
import { esc, shuffle } from './util.js';
import { ro, hasRo, L } from './lang.js';
import * as audio from './audio.js';
import { sfx } from './sfx.js';
import { lessonDone, state, save } from './store.js';
import { character, react } from './characters.js';
import { storyScene } from './art.js';

export function runStory(id, opts) {
  const st = STORIES[id];
  if (st.play) return runPlay(id, opts);
  return runListen(id, opts);
}

function runListen(id, { host, onQuit, onComplete }) {
  const st = STORIES[id];
  const lines = st.lines;
  const cast = [...new Set(lines.filter(l => l.sp).map(l => l.sp))];
  let i = -1, mistakes = 0, waiting = false;
  const start = Date.now();
  host.innerHTML = `<div class="lesson story">
    <div class="lesson-top">
      <button class="icon-btn quit" aria-label="Quit">${ICONS.close}</button>
      <div class="progress"><div class="bar"></div></div>
      <div class="hearts-pill"></div>
    </div>
    <div class="lesson-body story-body">
      <div class="story-stage intro">${storyScene(st.scene || id)}
        <div class="stage-cast${cast.length > 3 ? ' many' : ''}">${cast.map((c, k) => `<div class="stage-slot" style="--k:${k};--dir:${k % 2 ? 1 : -1}">${character(c, { size: cast.length > 3 ? 78 : 96, mood: 'wave' })}<span>${esc(SPEAKERS[c].name)}</span></div>`).join('')}</div>
      </div>
      <div class="story-head"><h2>${esc(st.title)}</h2><p>${esc(st.blurb)}</p></div>
      <div class="story-lines"></div>
    </div>
    <div class="lesson-foot"><div class="foot-inner"><button class="btn primary go">Start story</button></div></div>
  </div>`;
  const $ = (s) => host.querySelector(s);
  const box = $('.story-lines'), go = $('.go'), body = $('.story-body'), bar = $('.bar');

  function line(l) {
    const sp = SPEAKERS[l.sp];
    const canAudio = audio.canPlay(l.si, sp.voice);
    const el = document.createElement('div');
    el.className = 'story-line';
    el.innerHTML = `<div class="avatar" style="--c:${sp.color}">${character(l.sp, { size: 46, head: true, say: l.si })}</div>
      <div class="story-bubble">
        <div class="who" style="color:${sp.color}">${esc(sp.name)} ${canAudio ? `<button class="mini-play" data-play="${esc(l.si)}" data-v="${sp.voice}" aria-label="Play">${ICONS.speaker}</button>` : ''}</div>
        ${siLine(l.si, l.g, { voice: sp.voice })}
        <button class="reveal">Show translation</button>
        <div class="tr" hidden>${esc(l.en)}</div>
      </div>`;
    el.querySelector('.reveal').addEventListener('click', (e) => { e.currentTarget.hidden = true; el.querySelector('.tr').hidden = false; });
    const actor = host.querySelector(`.story-stage .char[data-char="${l.sp}"]`);
    if (actor) actor.dataset.say = l.si;
    host.querySelectorAll('.stage-slot').forEach(x => x.classList.toggle('on', x.contains(actor)));
    if (canAudio) setTimeout(() => audio.play(l.si, { voice: sp.voice }), 150);
    else if (actor) { actor.classList.add('talking'); setTimeout(() => actor.classList.remove('talking'), 1400); }
    return el;
  }

  function question(q) {
    const el = document.createElement('div');
    el.className = 'story-q';
    el.innerHTML = `<div class="q-title">${esc(q.q)}</div><div class="choices"></div>`;
    const wrap = el.querySelector('.choices');
    // shuffle options but remember the answer
    const opts = q.options.map((o, k) => ({ o, k })).sort(() => Math.random() - 0.5);
    opts.forEach(({ o, k }) => {
      const b = document.createElement('button');
      b.className = 'choice'; b.innerHTML = `<span>${esc(o)}</span>`;
      b.addEventListener('click', () => {
        if (k === q.answer) {
          b.classList.add('right'); wrap.querySelectorAll('button').forEach(x => x.disabled = true);
          sfx.correct(); waiting = false; go.disabled = false; go.textContent = 'Continue';
          react(host.querySelector('.story-stage'), 'happy', 1200);
        } else {
          b.classList.add('bad-shake', 'wrong'); b.disabled = true; mistakes++; sfx.wrong();
          react(host.querySelector('.story-stage'), 'sad', 1400);
          setTimeout(() => b.classList.remove('bad-shake'), 500);
        }
      });
      wrap.appendChild(b);
    });
    return el;
  }

  function advance() {
    hideHint();
    if (waiting) return;
    i++;
    bar.style.width = ((i / lines.length) * 100).toFixed(1) + '%';
    if (i >= lines.length) return finish();
    const l = lines[i];
    $('.story-head')?.classList.add('small');
    const stg = $('.story-stage');
    if (stg.classList.contains('intro')) { stg.classList.remove('intro'); stg.querySelectorAll('.char.wave').forEach(c => c.classList.remove('wave')); }
    const el = l.q ? question(l) : line(l);
    box.appendChild(el);
    requestAnimationFrame(() => { el.classList.add('in'); body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); });
    if (l.q) { waiting = true; go.disabled = true; go.textContent = 'Answer to continue'; }
    else { go.disabled = false; go.textContent = i === lines.length - 1 ? 'Finish' : 'Continue'; }
  }

  function finish() {
    audio.stop();
    const replay = (lessonDone(id)) && !state.lessons[id]?.skipped;
    onComplete({ kind: 'story', nodeId: id, title: st.title, xp: replay ? 5 : 15, bonus: 0, perfect: mistakes === 0, accuracy: 100, maxCombo: 0, ms: Date.now() - start, listen: 0, items: {}, letters: {} });
  }

  go.addEventListener('click', advance);
  $('.quit').addEventListener('click', async () => {
    const v = await modal({ art: mascot('sad', 100), title: 'Leave the story?', body: '<p>You can pick it up again from the path.</p>',
      buttons: [{ label: 'Keep reading', value: false, cls: 'primary' }, { label: 'Leave', value: true, cls: 'ghost danger' }], dismiss: false });
    if (v) { audio.stop(); onQuit(); }
  });
}

// ---------- Playable stories (`st.play`): you speak for one character, and what you choose changes what happens.
// A node shows its lines, then either moves on (`go`), ends (`end`), lets you pick a reply (`say`, with
// replies that don't fit in `wrong`), or has you build one reply from word tiles (`build`). A reply that doesn't
// fit gets the other character's "Тушунмадим" (`play.huh`) and another try. Words you said go to review. Endings
// you've found are kept as claims (`end:<story>:<ending>`), which sync like the rest.
const clean = (t) => t.toLowerCase().replace(/[.,!?;:«»"“”…]/g, '');
export const endingsFound = (id) => Object.keys(STORIES[id]?.play?.endings || {}).filter(e => state.claims[`end:${id}:${e}`]);
function runPlay(id, { host, onQuit, onComplete }) {
  const st = STORIES[id], P = st.play, you = P.you;
  const cast = [...new Set(Object.values(P.nodes).flatMap(n => (n.lines || []).map(l => l.sp)).concat(you))];
  const start = Date.now();
  let steps = 0, misses = 0, waiting = false, node = null;
  const said = {};   // word id -> grade (3 = built, 2 = picked, 2 at best once you've missed that turn)
  host.innerHTML = `<div class="lesson story play">
    <div class="lesson-top">
      <button class="icon-btn quit" aria-label="Quit">${ICONS.close}</button>
      <div class="progress"><div class="bar"></div></div>
      <div class="hearts-pill"></div>
    </div>
    <div class="lesson-body story-body">
      <div class="story-stage intro">${storyScene(st.scene || id)}
        <div class="stage-cast${cast.length > 3 ? ' many' : ''}">${cast.map((c, k) => `<div class="stage-slot" style="--k:${k};--dir:${k % 2 ? 1 : -1}">${character(c, { size: cast.length > 3 ? 78 : 96, mood: 'wave' })}<span>${esc(SPEAKERS[c].name)}${c === you ? ' (you)' : ''}</span></div>`).join('')}</div>
      </div>
      <div class="story-head"><h2>${esc(st.title)}</h2><p>${esc(st.blurb)}</p><p class="play-note">You're ${esc(SPEAKERS[you].name)}. What you say changes the story.</p></div>
      <div class="story-lines"></div>
    </div>
    <div class="lesson-foot"><div class="foot-inner"><button class="btn primary go">Start story</button></div></div>
  </div>`;
  const $ = (s) => host.querySelector(s);
  const box = $('.story-lines'), go = $('.go'), body = $('.story-body'), bar = $('.bar');
  const depth = P.depth || 8;
  const show = (el) => { box.appendChild(el); requestAnimationFrame(() => { el.classList.add('in'); body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); });
    setTimeout(() => body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }), 350); };

  function speak(l) {
    const sp = SPEAKERS[l.sp];
    const canAudio = audio.canPlay(l.si, sp.voice);
    const el = document.createElement('div');
    el.className = 'story-line' + (l.sp === you ? ' mine' : '');
    el.innerHTML = `<div class="avatar" style="--c:${sp.color}">${character(l.sp, { size: 46, head: true, say: l.si })}</div>
      <div class="story-bubble">
        <div class="who" style="color:${sp.color}">${esc(sp.name)} ${canAudio ? `<button class="mini-play" data-play="${esc(l.si)}" data-v="${sp.voice}" aria-label="Play">${ICONS.speaker}</button>` : ''}</div>
        ${siLine(l.si, l.g, { voice: sp.voice })}
        <button class="reveal">Show translation</button>
        <div class="tr" hidden>${esc(l.en)}</div>
      </div>`;
    el.querySelector('.reveal').addEventListener('click', (e) => { e.currentTarget.hidden = true; el.querySelector('.tr').hidden = false; });
    const actor = host.querySelector(`.story-stage .char[data-char="${l.sp}"]`);
    if (actor) actor.dataset.say = l.si;
    host.querySelectorAll('.stage-slot').forEach(x => x.classList.toggle('on', x.contains(actor)));
    if (canAudio) setTimeout(() => audio.play(l.si, { voice: sp.voice }), 150);
    else if (actor) { actor.classList.add('talking'); setTimeout(() => actor.classList.remove('talking'), 1400); }
    show(el);
  }
  // Show a node's lines one at a time (Continue between them), then its turn.
  function enter(key) {
    node = P.nodes[key]; steps++;
    bar.style.width = Math.min(95, (steps / depth) * 100).toFixed(1) + '%';
    const queue = [...(node.lines || [])];
    const next = () => {
      if (queue.length) {
        speak(queue.shift());
        go.disabled = false; go.textContent = 'Continue'; go.onclick = next;
        if (!queue.length && !node.say && !node.build) go.onclick = after; // last line of a node with no turn
        else if (!queue.length) { go.onclick = null; turn(); }
        return;
      }
      after();
    };
    const after = () => { if (node.end) return finish(node.end); enter(node.go); };
    next();
  }
  const other = () => [...(node.lines || [])].reverse().find(l => l.sp !== you)?.sp || cast.find(c => c !== you);
  function huh() { speak({ ...P.huh, sp: other() }); misses++; react(host.querySelector('.story-stage'), 'sad', 900); }
  function credit(line, grade) {
    const ids = new Set(clean(line.si).split(/\s+/));
    for (const [wid, w] of Object.entries(LEX)) if (state.srs[wid] && ids.has(clean(w.si))) said[wid] = Math.min(said[wid] ?? 3, grade);
  }
  function reply(line, grade) {
    credit(line, grade);
    speak({ ...line, sp: you });
    sfx.correct(); react(host.querySelector('.story-stage'), 'happy', 900);
    waiting = false;
    go.disabled = false; go.textContent = 'Continue'; go.onclick = () => enter(line.go);
  }
  // Pick a reply: the ones that fit (each leads somewhere) mixed with ones that don't.
  function turn() {
    waiting = true; go.disabled = true;
    const el = document.createElement('div');
    el.className = 'story-q play-turn';
    if (node.build) return buildTurn(el);
    go.textContent = 'Choose what to say';
    el.innerHTML = `<div class="q-title">${esc(node.ask || 'What do you say?')}</div><div class="choices"></div>`;
    const wrap = el.querySelector('.choices');
    shuffle([...node.say.map(l => ({ l, ok: true })), ...(node.wrong || []).map(l => ({ l, ok: false }))]).forEach(({ l, ok }) => {
      const b = document.createElement('button');
      b.className = 'choice say-choice';
      b.innerHTML = `<span><span lang="${L()}">${esc(l.si)}</span>${state.profile.settings.roman && hasRo() ? `<small class="ro">${esc(ro(l.si))}</small>` : ''}<small class="tr">${esc(l.en)}</small></span>`;
      b.addEventListener('click', () => {
        if (!waiting) return;
        if (!ok) { b.disabled = true; b.classList.add('tried'); return huh(); }
        el.remove(); reply(l, 2);
      });
      wrap.appendChild(b);
    });
    show(el);
  }
  // Build the reply from tiles (with a couple that don't belong).
  function buildTurn(el) {
    const target = node.build, words = target.si.split(/\s+/);
    go.textContent = 'Check';
    el.innerHTML = `<div class="q-title">${esc(node.ask || 'Say it in Uzbek')}: “${esc(target.en)}”</div>
      <div class="answer-lines play-answer"></div><div class="bank"></div>`;
    const ans = el.querySelector('.answer-lines'), bank = el.querySelector('.bank');
    let missed = false;
    shuffle([...words, ...(node.extra || [])].map((t, i) => ({ t, i }))).forEach(({ t }) => {
      const b = document.createElement('button');
      b.className = 'tile si-tile'; b.innerHTML = `<span lang="${L()}">${esc(t)}</span>${state.profile.settings.roman && hasRo() ? `<small>${esc(ro(t))}</small>` : ''}`;
      b.dataset.t = t;
      b.addEventListener('click', () => { if (!waiting) return; (b.parentElement === bank ? ans : bank).appendChild(b); go.disabled = !ans.children.length; });
      bank.appendChild(b);
    });
    go.onclick = () => {
      const got = [...ans.children].map(b => b.dataset.t).join(' ');
      if (clean(got) === clean(target.si)) { go.onclick = null; el.remove(); return reply(target, missed ? 2 : 3); }
      missed = true; huh();
      [...ans.children].forEach(b => bank.appendChild(b)); go.disabled = true;
    };
    show(el);
  }
  // A reply that didn't fit isn't scored as a mistake: the character just asks again (accuracy stays 100).
  function finish(end) {
    audio.stop();
    const replay = lessonDone(id) && !state.lessons[id]?.skipped;
    const k = `end:${id}:${end}`, fresh = !state.claims[k];
    if (fresh) { state.claims[k] = Date.now(); save(); }
    const E = P.endings[end], found = endingsFound(id).length, all = Object.keys(P.endings).length;
    bar.style.width = '100%';
    const el = document.createElement('div');
    el.className = 'story-q play-end';
    el.innerHTML = `<div class="q-title">${esc(E.title)}</div><p>${esc(E.en)}</p>
      <p class="play-found">${fresh ? 'New ending! ' : ''}Endings found: ${found} of ${all}.${found < all ? ' Play again and choose differently to find the others.' : ''}</p>`;
    show(el);
    go.disabled = false; go.textContent = 'Finish';
    go.onclick = () => onComplete({ kind: 'story', nodeId: id, title: st.title, xp: replay ? 5 : 15, bonus: 0, perfect: misses === 0,
      accuracy: 100, maxCombo: 0, ms: Date.now() - start, listen: 0, items: said, letters: {}, ending: end });
  }

  go.onclick = () => {
    $('.story-head')?.classList.add('small');
    const stg = $('.story-stage');
    stg.classList.remove('intro'); stg.querySelectorAll('.char.wave').forEach(c => c.classList.remove('wave'));
    enter(P.start);
  };
  go.addEventListener('click', () => hideHint());
  $('.quit').addEventListener('click', async () => {
    const v = await modal({ art: mascot('sad', 100), title: 'Leave the story?', body: '<p>You can play it again from the path, and choose differently.</p>',
      buttons: [{ label: 'Keep playing', value: false, cls: 'primary' }, { label: 'Leave', value: true, cls: 'ghost danger' }], dismiss: false });
    if (v) { audio.stop(); onQuit(); }
  });
}
