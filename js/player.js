// Runs a session of exercises full-screen: progress, hearts, feedback, retries.
import { renderExercise } from './exercises.js';
import { ICONS, modal, mascot, hideHint } from './ui.js';
import { sfx } from './sfx.js';
import * as audio from './audio.js';
import { state, heartsNow, loseHeart, gems, buy, PRICES, save, MAX_HEARTS } from './store.js';
import { pick, esc } from './util.js';
import { burst } from './ui.js';
import { react } from './characters.js';
import { COURSE } from '../data/course.js';

// English praise, plus a little in the language being learned.
const PRAISE = ['Nice!', 'Great job!', 'Correct!', 'Excellent!', 'Well done!'];
// Exercises where you produce the word yourself; a right answer here is stronger evidence (grade 3 in js/srs.js)
// than picking it from choices (grade 2). A miss is grade 1 either way.
const PRODUCE = new Set(['type_si', 'tiles_si', 'listen_tiles', 'spell']);
const gradeOf = (type, ok) => (!ok ? 1 : PRODUCE.has(type) && ok !== 'typo' ? 3 : 2);
const praiseNow = () => [...PRAISE, ...(COURSE.praise || [])];

export function runSession(session, { host, onQuit, onComplete, onNeedHearts }) {
  const usesHearts = ['lesson', 'review'].includes(session.kind) && state.profile.settings.hearts;
  // Tests (placement, jump): no second tries, their own lives (your hearts are safe), optional adaptive questions.
  const isTest = session.kind === 'test';
  const lives = isTest ? session.lives || 0 : 0;
  const adaptive = session.adaptive || null;
  const queue = session.exercises.map((e, i) => ({ ...e, _k: i }));
  const retried = new Set();
  const items = {}, letters = {}, missed = new Set(), hits = new Set(), types = {};
  let pos = 0, ctrl = null, phase = 'answer', mistakes = 0, combo = 0, maxCombo = 0, firstTry = 0, graded = 0, listen = 0, spoke = 0;
  const start = Date.now();

  host.innerHTML = `<div class="lesson">
    <div class="lesson-top">
      <button class="icon-btn quit" aria-label="Quit">${ICONS.close}</button>
      <div class="progress"><div class="bar"></div><div class="combo-tag" hidden></div></div>
      <div class="hearts-pill ${lives ? 'test-lives' : ''}">${lives ? `${ICONS.heart}<b>${lives}</b>` : isTest ? '' : usesHearts ? `${ICONS.heart}<b>${heartsNow()}</b>` : state.profile.settings.hearts ? `${ICONS.infinity}` : ''}</div>
    </div>
    <div class="lesson-body"><div class="ex-host"></div></div>
    <div class="lesson-foot">
      <div class="feedback" hidden></div>
      <div class="foot-inner">
        <button class="btn ghost skip" hidden>Skip</button>
        <button class="btn primary go" disabled>Check</button>
      </div>
    </div>
  </div>`;
  const $ = (s) => host.querySelector(s);
  const exHost = $('.ex-host'), go = $('.go'), skipBtn = $('.skip'), fb = $('.feedback'), foot = $('.lesson-foot');
  const bar = $('.bar');

  const ctx = {
    onReady: (b) => { if (phase === 'answer') go.disabled = !b; },
    submit: () => { if (phase === 'answer') check(); },
    enter: () => { if (!go.disabled) go.click(); },
    skip: (opts = {}) => {
      if (opts.speakOff) { state.speakOff = Date.now() + 60 * 60 * 1000; save({ quiet: true }); }
      if (opts.listenOff) { state.listenOff = Date.now() + 60 * 60 * 1000; save({ quiet: true }); }
      // drop remaining exercises of the same kind
      if (opts.speakOff) removeRemaining(e => e.type === 'speak');
      if (opts.listenOff) removeRemaining(e => e.listen || e.type === 'listen_tiles' || e.type === 'listen_select');
      next();
    },
  };
  function removeRemaining(fn) { for (let i = queue.length - 1; i > pos; i--) if (fn(queue[i])) queue.splice(i, 1); }

  function setProgress(extra = 0) {
    const pct = adaptive ? adaptive.progress() : Math.min(1, (pos + extra) / queue.length);
    bar.style.width = (pct * 100).toFixed(1) + '%';
  }

  function show() {
    hideHint(); audio.stop();
    ctrl?.cleanup?.();
    phase = 'answer';
    const ex = queue[pos];
    ctrl = renderExercise(ex, ctx);
    window.__kathaEx = ex; // used by automated tests
    exHost.innerHTML = '';
    exHost.appendChild(ctrl.el);
    exHost.scrollTop = 0;
    fb.hidden = true; foot.className = 'lesson-foot';
    go.className = 'btn primary go';
    const isListen = ex.listen || ex.type === 'listen_tiles';
    skipBtn.hidden = !isListen && !isTest;
    skipBtn.textContent = isTest ? "I don't know" : "Can't listen now";
    if (ctrl.footer === 'continue') { go.textContent = 'Continue'; go.disabled = false; go.hidden = false; }
    else if (ctrl.footer === 'none') { go.hidden = true; }
    else { go.textContent = 'Check'; go.disabled = true; go.hidden = false; }
    setProgress();
    const c = ctrl;
    if (c.autoplay) setTimeout(() => { if (ctrl === c) c.autoplay(); }, 250);
    if (c.focus) setTimeout(() => { if (ctrl === c) c.focus(); }, 50);
  }

  function check() {
    const ex = queue[pos];
    if (ctrl.footer === 'continue') { next(); return; }
    const res = ctrl.check();
    const isGraded = !ctrl.ungraded;
    const firstAttempt = !retried.has(ex._k);
    // record item results (first attempt counts)
    for (const id of ex.tests || []) if (!(id in items)) items[id] = gradeOf(ex.type, res.ok);
    for (const [id, v] of Object.entries(res.items || {})) if (!(id in items)) items[id] = gradeOf(ex.type, v);
    // How you do on each kind of exercise, so later lessons lean on the kinds you find hard (js/session.js).
    if (firstAttempt && isGraded && !isTest && ex.type !== 'speak') { const t = types[ex.type] || (types[ex.type] = [0, 0]); t[0] += res.ok ? 1 : 0; t[1]++; }
    for (const [ch, v] of Object.entries(res.letters || {})) if (!(ch in letters)) letters[ch] = v;
    for (const ch of ex.testsLetters || []) if (!(ch in letters)) letters[ch] = !!res.ok;

    if (firstAttempt && !isTest) noteMiss(ex, res, isGraded);
    if (adaptive && isGraded) adaptive.answer(!!res.ok);
    phase = 'feedback';
    markAnswer(!!res.ok);
    exHost.querySelectorAll('button, input, textarea').forEach(b => { if (!b.closest('.audio-btns') && !b.classList.contains('w')) b.disabled = true; });
    skipBtn.hidden = true;
    let comboMsg = '';
    if (res.ok) {
      if (isGraded) { combo++; maxCombo = Math.max(maxCombo, combo); if (firstAttempt) firstTry++; }
      if (isGraded && firstAttempt) graded++;
      if (ex.listen || ex.type === 'listen_tiles') listen++;
      if (res.verified) spoke++;
      if (combo > 0 && combo % 5 === 0 && isGraded) { comboMsg = `${combo} in a row!`; comboBanner(combo); }
      sfx.correct();
      react(exHost, 'happy', 1100);
      const title = comboMsg || res.praise || (res.ok === 'typo' ? 'You have a typo' : pick(praiseNow()));
      fb.innerHTML = `<div class="fb-head">${ICONS.check}<span>${esc(title)}</span></div>
        ${res.ok === 'typo' ? `<div class="fb-sol">${res.solution}</div>` : ''}
        ${res.meaning ? `<div class="fb-mean">Meaning: ${esc(res.meaning)}</div>` : ''}${tipOf(res)}`;
      foot.className = 'lesson-foot good';
      go.className = 'btn go ok';
    } else {
      if (isGraded) { combo = 0; mistakes++; if (firstAttempt) graded++; }
      sfx.wrong();
      react(exHost, 'sad', 1800);
      fb.innerHTML = `<div class="fb-head">${ICONS.close}<span>Correct answer:</span></div>
        <div class="fb-sol">${res.solution || ''}</div>
        ${res.meaning ? `<div class="fb-mean">Meaning: ${esc(res.meaning)}</div>` : ''}${tipOf(res)}`;
      foot.className = 'lesson-foot bad';
      go.className = 'btn go bad';
      if (!isTest && !retried.has(ex._k)) { retried.add(ex._k); queue.push(ex); }
      if (lives) loseLife();
      if (usesHearts) {
        const n = loseHeart();
        $('.hearts-pill b').textContent = n;
        $('.hearts-pill').classList.add('lost'); setTimeout(() => $('.hearts-pill')?.classList.remove('lost'), 600);
        const minus = document.createElement('span'); minus.className = 'minus-one'; minus.textContent = '−1';
        $('.hearts-pill').appendChild(minus); setTimeout(() => minus.remove(), 900);
      }
    }
    const tag = $('.combo-tag');
    if (combo >= 3) { tag.hidden = false; tag.innerHTML = `${ICONS.flame}${combo}`; tag.classList.remove('bump'); void tag.offsetWidth; tag.classList.add('bump'); } else tag.hidden = true;
    fb.hidden = false;
    go.textContent = 'Continue'; go.disabled = false; go.hidden = false;
    setProgress(1);
  }

  // Remember exactly what was missed, for "My mistakes". Speaking is left out: a miss there can be the microphone's fault.
  function noteMiss(ex, res, isGraded) {
    for (const [id, ok] of Object.entries(res.items || {})) (ok ? hits : missed).add(id);
    if (!isGraded || ex.type === 'speak') return;
    const key = ex.type === 'ending' ? `end:${ex.word.stem}+${ex.word.end}` : ex.type === 'chat' ? `chat:${ex.prompt.id}>${ex.answer}` : ex.sent?.id || ex.item?.id;
    if (key) (res.ok ? hits : missed).add(key);
  }

  const tipOf = (res) => (res.tip ? `<div class="fb-tip">${esc(res.tip)}</div>` : '');
  // Colour the chosen answer, and let a right one sparkle.
  function markAnswer(ok) {
    const sel = exHost.querySelector('.choice.sel, .card-choice.sel') || exHost.querySelector('.answer-area');
    sel?.classList.add(ok ? 'is-right' : 'is-wrong');
    if (!ok) return;
    burst(sel || exHost.querySelector('.end-build, .spell-boxes, .spot-w.sel, .memory, .order') || $('.progress'));
    const pr = $('.progress'); pr.classList.add('gain'); setTimeout(() => pr.classList.remove('gain'), 600);
  }
  function comboBanner(n) {
    host.querySelector('.combo-banner')?.remove();
    const b = document.createElement('div'); b.className = 'combo-banner'; b.innerHTML = `${ICONS.flame}${n} in a row!`;
    host.querySelector('.lesson').appendChild(b); setTimeout(() => b.remove(), 1500);
  }

  function loseLife() {
    const left = Math.max(0, lives - mistakes);
    const pill = $('.hearts-pill');
    pill.querySelector('b').textContent = left;
    pill.classList.add('lost'); setTimeout(() => pill.classList.remove('lost'), 600);
  }
  // "I don't know" in a test: counts as a miss, shows the answer if we have it, and moves on.
  function dontKnow() {
    if (phase !== 'answer') return;
    const ex = queue[pos];
    mistakes++; combo = 0; graded++;
    adaptive?.answer(false);
    for (const id of ex.tests || []) if (!(id in items)) items[id] = false;
    if (lives) loseLife();
    phase = 'feedback';
    exHost.querySelectorAll('button, input, textarea').forEach(b => { if (!b.closest('.audio-btns')) b.disabled = true; });
    skipBtn.hidden = true;
    const sol = ex.sent ? esc(ex.sent.si) + `<div class="fb-mean">${esc(ex.sent.en)}</div>` : ex.item ? `${esc(ex.item.si)} = ${esc(ex.item.en)}` : '';
    fb.innerHTML = `<div class="fb-head">${ICONS.close}<span>No problem — here's the answer:</span></div><div class="fb-sol">${sol}</div>`;
    foot.className = 'lesson-foot bad'; go.className = 'btn go bad';
    fb.hidden = false; go.textContent = 'Continue'; go.disabled = false; go.hidden = false;
    setProgress(1);
  }

  async function next() {
    if (phase === 'feedback' && lives && mistakes >= lives) return finish({ failed: true });
    if (adaptive && phase === 'feedback') { const nx = adaptive.next(); if (nx) queue.push({ ...nx, _k: 1000 + queue.length }); }
    if (phase === 'feedback' && usesHearts && heartsNow() <= 0) {
      const choice = await outOfHearts();
      if (choice === 'refill') { $('.hearts-pill b').textContent = heartsNow(); }
      else { cleanup(); onNeedHearts?.(choice); return; }
    }
    if (phase === 'moving') return;
    phase = 'moving';
    pos++;
    if (pos >= queue.length) return finish();
    // The finished exercise slides away before the next one arrives.
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ctrl?.el && !calm) { ctrl.el.classList.add('leaving'); await new Promise(r => setTimeout(r, 160)); if (!ctrl.el.isConnected) return; }
    show();
  }

  async function outOfHearts() {
    const g = gems();
    const can = g >= PRICES.refill;
    const v = await modal({
      art: mascot('sad', 110), title: 'You ran out of hearts',
      body: `<p>Hearts refill by themselves — one every hour. You can also earn one by doing a practice session.</p>`,
      buttons: [
        ...(can ? [{ label: `Refill for ${PRICES.refill} ${ICONS.gem}`, value: 'refill', cls: 'primary' }] : []),
        { label: 'Practice to earn hearts', value: 'practice', cls: can ? '' : 'primary' },
        { label: 'End session', value: 'quit', cls: 'ghost' },
      ],
    });
    if (v === 'refill') { buy('refill'); }
    return v;
  }

  function finish({ failed = false } = {}) {
    cleanup();
    for (const id of session.teach || []) if (!(id in items)) items[id] = true;
    for (const ch of session.teachLetters || []) if (!(ch in letters)) letters[ch] = true;
    const perfect = mistakes === 0;
    const accuracy = graded ? Math.round((firstTry / graded) * 100) : 100;
    const bonus = perfect && session.kind !== 'letters' ? 5 : 0;
    onComplete({ kind: session.kind, nodeId: session.nodeId, title: session.title, xp: session.xp + bonus, bonus, perfect, accuracy, maxCombo, ms: Date.now() - start, listen, spoke, items, letters, types, missed: [...missed], hits: [...hits],
      ...(isTest ? { test: session.test, target: session.target, failed, mistakes, placed: adaptive?.result() } : {}) });
  }

  function cleanup() { hideHint(); audio.stop(); ctrl?.cleanup?.(); document.removeEventListener('keydown', onKey); }

  function onKey(e) {
    if (e.key === 'Enter' && !e.target.matches('textarea, input')) { e.preventDefault(); if (!go.disabled && !go.hidden) go.click(); }
    if (/^[1-9]$/.test(e.key) && phase === 'answer' && !e.target.matches('textarea, input')) {
      const opts = exHost.querySelectorAll('.choice:not([disabled]), .card-choice:not([disabled])');
      opts[+e.key - 1]?.click();
    }
  }
  document.addEventListener('keydown', onKey);

  go.addEventListener('click', () => { if (phase === 'answer') check(); else next(); });
  skipBtn.addEventListener('click', () => (isTest ? dontKnow() : ctx.skip({ listenOff: true })));
  $('.quit').addEventListener('click', async () => {
    const v = await modal({
      art: mascot('sad', 100), title: 'Wait, don\'t go!', body: '<p>You\'ll lose your progress in this session if you quit now.</p>',
      buttons: [{ label: 'Keep learning', value: false, cls: 'primary' }, { label: 'End session', value: true, cls: 'ghost danger' }], dismiss: false,
    });
    if (v) { cleanup(); onQuit(); }
  });

  show();
  return { cleanup };
}
