// The newer exercise types: listen and tap a picture, spelling, spot the wrong word, memory cards, quick
// true-or-false cards, choose a reply, build a word from its endings, and put a story back in order.
// Same contract as js/exercises.js: each returns { el, footer, check(), autoplay?, ungraded? }.
import { esc, shuffle } from './util.js';
import { ro, hasRo, L } from './lang.js';
import { ICONS, siLine, audioBtn } from './ui.js';
import { character } from './characters.js';
import { pic } from './pics.js';
import * as audio from './audio.js';
import { sfx } from './sfx.js';
import { state } from './store.js';
import { SPEAKERS } from '../data/course.js';
import { h, title, roSpan, playIf, choiceList, flyFrom, speakerOf, picId } from './exercises.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const roText = (t) => (state.profile.settings.roman && hasRo() ? esc(ro(t)) : '');
const tl = (t) => `<span lang="${L()}">${esc(t)}</span>`;
// Clips are named by the exact text, so a word may only exist with its capital from the start of a sentence.
function sayWord(w) {
  const hit = [w, w[0].toUpperCase() + w.slice(1)].find(t => audio.canPlay(t));
  if (hit) audio.play(hit);
}

// ---------------------------------------------------------------- hear it, tap the picture
export function listenPic(ex, ctx) {
  const it = ex.item;
  let picked = null;
  const el = h(`<div class="ex">${title('Tap the picture you hear')}<div class="listen-hero">${audioBtn(it.si, { big: true })}</div><div class="cards pics listen-pics"></div></div>`);
  const grid = el.querySelector('.cards');
  ex.options.forEach((o, i) => {
    const b = h(`<button class="card-choice" data-i="${i}" aria-label="Picture ${i + 1}"><div class="pic-wrap">${pic(picId(o), { size: 96 })}</div><div class="cap" hidden>${tl(o.si)}</div></button>`);
    b.addEventListener('click', () => {
      grid.querySelectorAll('.card-choice').forEach(x => { x.classList.remove('sel'); x.querySelector('.pic')?.classList.remove('live'); });
      b.classList.add('sel'); b.querySelector('.pic')?.classList.add('live'); picked = o; sfx.tap(); ctx.onReady(true);
    });
    grid.appendChild(b);
  });
  return {
    el, footer: 'check', autoplay: () => playIf(it.si),
    check: () => {
      grid.querySelectorAll('.cap').forEach(c => { c.hidden = false; });
      return { ok: picked?.id === it.id, solution: `${tl(it.si)} <i>${esc(it.ro)}</i>`, meaning: it.en };
    },
  };
}

// ---------------------------------------------------------------- spell it
export function spell(ex, ctx) {
  const it = ex.item, want = Array.from(ex.word);
  const placed = Array(want.length).fill(null); // tile index in each box
  const canAudio = audio.canPlay(it.si);
  const el = h(`<div class="ex">${title('Spell the word')}
    <div class="spell-top"><div class="spell-pic">${pic(picId(it), { size: 104, live: true })}</div><div class="spell-en">${esc(it.en)}${canAudio ? audioBtn(it.si, { slow: true }) : ''}</div></div>
    <div class="spell-boxes" style="--n:${want.length}">${want.map((_, i) => `<span class="sp-box" data-b="${i}"></span>`).join('')}</div>
    <div class="spell-bank"></div></div>`);
  const boxes = [...el.querySelectorAll('.sp-box')], bank = el.querySelector('.spell-bank');
  ex.tiles.forEach((ch, i) => {
    const slot = h('<span class="sp-slot"></span>');
    const b = h(`<button class="sp-tile" lang="${L()}">${esc(ch)}</button>`);
    b.addEventListener('click', () => {
      const from = b.getBoundingClientRect(), at = placed.indexOf(i);
      if (at >= 0) { placed[at] = null; slot.appendChild(b); }
      else {
        const free = placed.indexOf(null);
        if (free < 0) return;
        placed[free] = i; boxes[free].appendChild(b);
      }
      sfx.tap(); flyFrom(b, from);
      ctx.onReady(!placed.includes(null));
    });
    slot.appendChild(b); bank.appendChild(slot);
  });
  return {
    el, footer: 'check', autoplay: () => playIf(it.si),
    check: () => {
      let ok = true;
      want.forEach((c, i) => { const good = ex.tiles[placed[i]] === c; ok = ok && good; boxes[i].classList.add(good ? 'good' : 'bad'); boxes[i].style.setProperty('--i', i); });
      if (ok) playIf(it.si);
      return { ok, solution: `${tl(ex.word)} <i>${esc(ro(ex.word))}</i>` };
    },
  };
}

// ---------------------------------------------------------------- one word is wrong
export function spot(ex, ctx) {
  const s = ex.sent;
  let picked = -1;
  const el = h(`<div class="ex">${title('One word is wrong. Tap it.')}
    <div class="speaker-row"><div class="speaker-mascot">${character(speakerOf(s), { size: 92, cls: 'speaker', say: s.si })}</div><div class="bubble"><div class="en-prompt">${esc(s.en)}</div></div></div>
    <div class="spot-line"></div></div>`);
  const line = el.querySelector('.spot-line');
  ex.tokens.forEach((t, i) => {
    const b = h(`<button class="spot-w" style="--i:${i}"><span class="sw-t" lang="${L()}">${esc(t)}</span>${roText(t) ? `<small>${roText(t)}</small>` : ''}</button>`);
    b.addEventListener('click', () => {
      line.querySelectorAll('.spot-w').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); picked = i; sfx.tap(); ctx.onReady(true);
    });
    line.appendChild(b);
  });
  return {
    el, footer: 'check',
    check: () => {
      const bad = line.children[ex.at];
      bad.classList.add('swap');
      setTimeout(() => { bad.querySelector('.sw-t').textContent = ex.right; const sm = bad.querySelector('small'); if (sm) sm.textContent = ro(ex.right); }, calm() ? 0 : 220);
      setTimeout(() => playIf(s.si, s.voice), 500);
      return { ok: picked === ex.at, solution: `${tl(s.si)} <i>${esc(s.ro)}</i>`, meaning: s.en };
    },
  };
}

// ---------------------------------------------------------------- memory cards
export function memory(ex, ctx) {
  const cards = shuffle(ex.pairs.flatMap((p, i) => [{ i, kind: 'pic' }, { i, kind: 'word' }]));
  let open = [], done = 0, turns = 0, busy = false;
  const el = h(`<div class="ex">${title('Find the pairs')}<p class="ex-hint">Match each picture to its word.</p><div class="memory"></div></div>`);
  const grid = el.querySelector('.memory');
  cards.forEach((c, k) => {
    const p = ex.pairs[c.i];
    const b = h(`<button class="mem" style="--i:${k}" aria-label="Card ${k + 1}"><span class="mem-in"><span class="mem-back"></span><span class="mem-face ${c.kind}">${c.kind === 'pic' ? pic(picId(p), { size: 66, live: true }) : `<b lang="${L()}" class="${p.si.length > 7 ? 'long' : ''}">${esc(p.si)}</b><small>${roText(p.si)}</small>`}</span></span></button>`);
    b.addEventListener('click', () => {
      if (busy || b.classList.contains('up')) return;
      b.classList.add('up'); sfx.tap(); if (c.kind === 'word') playIf(p.si);
      open.push({ b, c });
      if (open.length < 2) return;
      turns++;
      const [x, y] = open; open = [];
      if (x.c.i === y.c.i) {
        setTimeout(() => { [x.b, y.b].forEach(q => q.classList.add('done')); sfx.match(); }, 320);
        if (++done === ex.pairs.length) setTimeout(() => ctx.submit(), 950);
      } else { busy = true; setTimeout(() => { [x.b, y.b].forEach(q => q.classList.remove('up')); busy = false; }, 950); }
    });
    grid.appendChild(b);
  });
  return { el, footer: 'none', ungraded: true, check: () => ({ ok: true, praise: turns <= ex.pairs.length + 2 ? 'What a memory!' : 'All pairs found!' }) };
}

// ---------------------------------------------------------------- quick true or false
export function quick(ex, ctx) {
  const n = ex.cards.length, res = {};
  let at = 0, right = 0, locked = false;
  const el = h(`<div class="ex">${title('True or false?')}
    <div class="quick-dots">${ex.cards.map(() => '<i></i>').join('')}</div><div class="quick-stage"></div>
    <div class="quick-btns"><button class="btn qb no">${ICONS.close}<span>False</span></button><button class="btn qb yes">${ICONS.check}<span>True</span></button></div></div>`);
  const stage = el.querySelector('.quick-stage'), dots = el.querySelectorAll('.quick-dots i');
  const hasP = (it) => !!pic(picId(it), { size: 10 });
  function deal() {
    const c = ex.cards[at];
    stage.innerHTML = '';
    stage.appendChild(h(`<div class="quick-card">${hasP(c.shown) ? `<div class="qc-pic">${pic(picId(c.shown), { size: 120, live: true })}</div>` : ''}<div class="qc-si" lang="${L()}">${esc(c.item.si)}</div><div class="qc-ro">${roText(c.item.si)}</div><div class="qc-en">${esc(c.shown.en)}</div><div class="qc-fix" hidden></div></div>`));
    dots[at].className = 'on';
    playIf(c.item.si); locked = false;
  }
  const answer = (v) => {
    if (locked || at >= n) return;
    locked = true;
    const c = ex.cards[at], ok = v === c.ok, card = stage.firstElementChild;
    res[c.item.id] = ok; if (ok) right++;
    dots[at].className = ok ? 'good' : 'bad';
    (ok ? sfx.match : sfx.wrong)();
    if (!ok) { const f = card.querySelector('.qc-fix'); f.hidden = false; f.innerHTML = `${tl(c.item.si)} = ${esc(c.item.en)}`; card.classList.add('miss'); }
    setTimeout(() => card.classList.add(v ? 'out-r' : 'out-l'), ok ? 120 : 1500);
    setTimeout(() => { if (++at < n) deal(); else ctx.submit(); }, ok ? 420 : 1800);
  };
  el.querySelector('.no').addEventListener('click', () => answer(false));
  el.querySelector('.yes').addEventListener('click', () => answer(true));
  deal();
  return { el, footer: 'none', ungraded: true, check: () => ({ ok: true, items: res, praise: right === n ? `${n} out of ${n}!` : `${right} out of ${n}` }) };
}

// ---------------------------------------------------------------- choose a reply
export function chat(ex, ctx) {
  const a = ex.prompt, good = ex.options.find(o => o.id === ex.answer);
  let picked = null;
  const b1 = speakerOf(a);
  // The reply comes from someone else, with a face that suits the voice.
  let b2 = good.speaker || 'ona';
  if (b2 === b1) b2 = SPEAKERS[b2]?.voice?.includes('Sardor') ? 'john' : 'ona';
  const canA = audio.canPlay(a.si, a.voice);
  const el = h(`<div class="ex chat">${title('What would you reply?')}
    <div class="chat-row"><div class="chat-face">${character(b1, { size: 78, cls: 'speaker', say: a.si })}</div><div class="bubble chat-b">${canA ? audioBtn(a.si, { voice: a.voice, slow: false }) : ''}${siLine(a.si, a.g, { voice: a.voice })}</div></div>
    <div class="chat-row me"><div class="bubble chat-b mine"><span class="typing"><i></i><i></i><i></i></span></div><div class="chat-face">${character(b2, { size: 78, say: good.si })}</div></div></div>`);
  const mine = el.querySelector('.mine');
  el.appendChild(choiceList(ex.options, o => `<span class="si" lang="${L()}">${esc(o.si)}</span>${roSpan(o.si)}`, (i, o) => {
    picked = o; mine.innerHTML = `<div class="si-line"><div class="si" lang="${L()}">${esc(o.si)}</div></div>`; mine.classList.remove('pop'); void mine.offsetWidth; mine.classList.add('pop'); ctx.onReady(true);
  }));
  return {
    el, footer: 'check', autoplay: () => playIf(a.si, a.voice),
    check: () => {
      const ok = picked?.id === ex.answer;
      if (ok) playIf(good.si, good.voice);
      return { ok, solution: `${tl(good.si)} <i>${esc(good.ro)}</i>`, meaning: `“${a.en}” “${good.en}”` };
    },
  };
}

// ---------------------------------------------------------------- build the word from its ending
export function ending(ex, ctx) {
  const w = ex.word;
  let picked = null;
  const el = h(`<div class="ex">${title('Finish the word')}
    <div class="end-en">${esc(w.en)}</div>
    <div class="end-build"><span class="end-stem" lang="${L()}">${esc(w.stem)}</span><span class="end-slot"></span></div>
    <div class="end-ro">&nbsp;</div>
    <div class="end-bank"></div></div>`);
  const slot = el.querySelector('.end-slot'), bank = el.querySelector('.end-bank'), roEl = el.querySelector('.end-ro');
  ex.options.forEach((o) => {
    const home = h('<span class="end-home"></span>');
    const b = h(`<button class="end-piece" lang="${L()}">-${esc(o)}</button>`);
    b.addEventListener('click', () => {
      const from = b.getBoundingClientRect();
      const cur = slot.querySelector('.end-piece');
      if (cur) { const f = cur.getBoundingClientRect(); cur.textContent = '-' + cur._o; cur._home.appendChild(cur); flyFrom(cur, f); }
      if (cur === b) { picked = null; roEl.innerHTML = '&nbsp;'; ctx.onReady(false); return; }
      picked = o; b.textContent = o; slot.appendChild(b); flyFrom(b, from); sfx.match();
      roEl.textContent = state.profile.settings.roman ? ro(w.stem + o) : ''; ctx.onReady(true);
    });
    b._o = o; b._home = home; home.appendChild(b); bank.appendChild(home);
  });
  return {
    el, footer: 'check',
    check: () => {
      const ok = picked === w.end, full = w.stem + w.end;
      el.querySelector('.end-build').classList.add(ok ? 'good' : 'bad');
      if (ok) sayWord(full);
      return { ok, solution: `${tl(w.stem)} + ${tl(w.end)} = ${tl(full)} <i>${esc(ro(full))}</i>`, meaning: w.en, tip: w.tip };
    },
  };
}

// ---------------------------------------------------------------- put the story in order
export function order(ex, ctx) {
  const seq = [];
  const el = h(`<div class="ex">${title('Put the story in order')}<p class="ex-hint">“${esc(ex.title)}” Tap the lines from first to last.</p><div class="order"></div></div>`);
  const box = el.querySelector('.order');
  let mixed = shuffle(ex.lines.map((_, i) => i));
  if (mixed.every((v, i) => v === i)) mixed = mixed.reverse();
  const cards = mixed.map((i) => {
    const l = ex.lines[i];
    const b = h(`<button class="ord-line"><span class="ord-n"></span><span class="ord-face">${character(l.sp, { size: 40, head: true })}</span><span class="ord-t"><b lang="${L()}">${esc(l.si)}</b><small>${esc(l.en)}</small></span></button>`);
    b._i = i;
    b.addEventListener('click', () => {
      const at = seq.indexOf(b);
      if (at >= 0) seq.splice(at, 1); else seq.push(b);
      cards.forEach(c => { const k = seq.indexOf(c); c.classList.toggle('sel', k >= 0); c.querySelector('.ord-n').textContent = k >= 0 ? k + 1 : ''; });
      sfx.tap(); ctx.onReady(seq.length === cards.length);
    });
    box.appendChild(b);
    return b;
  });
  return {
    el, footer: 'check',
    check: () => {
      const ok = seq.every((b, i) => b._i === i);
      // Slide every line to where it belongs.
      const from = new Map(cards.map(b => [b, b.getBoundingClientRect()]));
      cards.slice().sort((x, y) => x._i - y._i).forEach((b, i) => { b.classList.remove('sel'); b.classList.add(seq[i] === b ? 'good' : 'bad'); b.querySelector('.ord-n').textContent = i + 1; box.appendChild(b); });
      cards.forEach(b => flyFrom(b, from.get(b)));
      return { ok, solution: `Now it's in order. Read it through once.` };
    },
  };
}
