// Builds the list of exercises for lessons, reviews, practice and letters.
import { hasPic } from './pics.js';
import { LEX, SENT, STORIES, UNITS, SPEAKERS, DEFAULT_VOICE, COURSE, ALL_LETTERS, LETTER_GROUPS } from '../data/course.js';
import { ro, tkey, isSi } from './lang.js';
import { shuffle, sample, pick, uniq, siTokens, enTokens } from './util.js';
import * as audio from './audio.js';
import { state, learnedItemIds, weakestItems, activeMisses, pathNodes, lessonDone, typeAccuracy } from './store.js';
import { recall, isStrong } from './srs.js';

// ---------- data helpers
export function item(id) { const x = LEX[id]; return { id, ...x, ro: x.ro || ro(x.si), voice: DEFAULT_VOICE }; }
export function sent(id) {
  const x = SENT[id];
  return { id, ...x, ro: x.ro || ro(x.si), voice: x.speaker ? SPEAKERS[x.speaker].voice : DEFAULT_VOICE };
}
// Per-course indexes (rebuilt when the course changes).
const IDX = {};
function idx() {
  const k = COURSE.id;
  if (IDX[k]) return IDX[k];
  const lexTokens = {}, tokenGloss = {};
  const toks = (si) => siTokens(si).map(tkey);
  for (const [id, x] of Object.entries(LEX)) lexTokens[id] = toks(x.si).join(' ');
  for (const [id, x] of Object.entries(LEX)) { const t = toks(x.si); if (t.length === 1) tokenGloss[t[0]] = x.en; }
  for (const x of Object.values(SENT)) toks(x.si).forEach((t, i) => { if (!tokenGloss[t] && x.g[i]) tokenGloss[t] = x.g[i]; });
  return (IDX[k] = { lexTokens, tokenGloss, inSent: {} });
}
export const glossOf = (tok) => idx().tokenGloss[tkey(tok)] || '';

export function itemsInSentence(sid) {
  const I = idx();
  if (I.inSent[sid]) return I.inSent[sid];
  const joined = ' ' + siTokens(SENT[sid].si).map(tkey).join(' ') + ' ';
  return (I.inSent[sid] = Object.keys(LEX).filter(id => joined.includes(' ' + I.lexTokens[id] + ' ')));
}
export const picOf = (it) => it?.pic || LEX[it?.id]?.pic || it?.id;

export function caps() {
  const s = state.profile.settings;
  return {
    listen: s.listening !== false && audio.available() && Date.now() > (state.listenOff || 0),
    speak: s.speaking !== false && Date.now() > (state.speakOff || 0),
  };
}

// lesson nodes before (and including) a node
function lessonsUpTo(nodeId) {
  const out = [];
  for (const n of pathNodes()) { if (n.type === 'lesson') out.push(n); if (n.id === nodeId) break; }
  return out;
}
function knownSentences() {
  return pathNodes().filter(n => n.type === 'lesson' && lessonDone(n.id)).flatMap(n => n.sentences);
}
export function unitOf(nodeId) { return UNITS.find(u => u.path.some(n => n.id === nodeId)); }
export function nodeById(id) { return pathNodes().find(n => n.id === id); }

// ---------- single exercise builders
const PROPER = new Set(['I', "I'm", "I'd", 'Kumari', 'Nimal', 'John', 'Sri', 'Lanka', 'America', 'Sinhala', 'English', 'US', 'USA', 'Sofía', 'Mateo', 'Spanish', 'Mexico', 'United', 'States']);
const meanings = (x) => new Set([x.en, ...(x.alt || [])].flatMap(t => t.toLowerCase().replace(/\(.*?\)|[?!.]/g, '').split('/').map(p => p.trim())).filter(Boolean));
const overlap = (a, b) => { const m = meanings(a); return [...meanings(b)].some(t => m.has(t)); };
const distinctEn = (ids, it) => {
  const ok = ids.filter(x => x !== it.id && LEX[x].en !== it.en && LEX[x].si !== it.si);
  if (!COURSE.mix) return ok;
  const clear = ok.filter(x => !overlap(LEX[x], it)); // салом and ассалому алайкум are both "hello"
  return clear.length >= 3 ? clear : ok;
};

function selectSi(it, pool) {
  const others = sample(distinctEn(pool, it), 3).map(item);
  return { type: 'select_si', item: it, options: shuffle([it, ...others]), tests: [it.id] };
}
function selectEn(it, pool) {
  const others = sample(distinctEn(pool, it), 3).map(x => LEX[x].en);
  return { type: 'select_en', item: it, options: shuffle([it.en, ...others]), answer: it.en, tests: [it.id] };
}
function listenSelect(it, pool) {
  const others = sample(distinctEn(pool, it), 3).map(item);
  return { type: 'listen_select', item: it, options: shuffle([it, ...others]), tests: [it.id], listen: true };
}
function typeSi(it) {
  const accepted = [it.si, it.ro, ...(it.roAlt || [])].filter(Boolean);
  return { type: 'type_si', item: it, accepted, tests: [it.id] };
}
function match(ids) {
  const seenEn = new Set(), seenSi = new Set(), pairs = [];
  for (const id of shuffle(uniq(ids))) {
    const x = LEX[id];
    if (seenEn.has(x.en) || seenSi.has(x.si)) continue;
    seenEn.add(x.en); seenSi.add(x.si); pairs.push(item(id));
    if (pairs.length === 5) break;
  }
  if (pairs.length < 3) return null;
  return { type: 'match', pairs, tests: pairs.map(p => p.id) };
}
function tilesEn(s, sentPool) {
  const ans = enTokens(s.en);
  const lower = new Set(ans.map(w => w.toLowerCase()));
  let distract = uniq(sentPool.filter(x => x !== s.id).flatMap(x => enTokens(SENT[x].en)))
    .filter(w => !lower.has(w.toLowerCase()));
  // lower-case borrowed words unless they're names
  distract = uniq(distract.map(w => PROPER.has(w) ? w : w.toLowerCase())).filter(w => !lower.has(w.toLowerCase()));
  const extra = sample(distract, Math.max(2, Math.min(4, 8 - ans.length)));
  return { type: 'tiles_en', sent: s, tiles: shuffle([...ans, ...extra]), answer: ans, accepted: [s.en, ...(s.alt || [])], tests: itemsInSentence(s.id) };
}
function siDistractors(s, sentPool, itemPool, n) {
  const ans = new Set(siTokens(s.si));
  const fromSent = sentPool.filter(x => x !== s.id).flatMap(x => siTokens(SENT[x].si));
  const fromItems = itemPool.flatMap(x => siTokens(LEX[x].si));
  return sample(uniq([...fromSent, ...fromItems]).filter(t => !ans.has(t)), n);
}
function tilesSi(s, sentPool, itemPool, listen = false) {
  const ans = siTokens(s.si);
  const extra = siDistractors(s, sentPool, itemPool, Math.max(2, Math.min(4, 7 - ans.length)));
  return { type: listen ? 'listen_tiles' : 'tiles_si', sent: s, tiles: shuffle([...ans, ...extra]), answer: ans, tests: itemsInSentence(s.id), listen };
}
function fill(s, itemPool, focus = []) {
  const toks = siTokens(s.si);
  if (toks.length < 2) return null;
  const inS = itemsInSentence(s.id).filter(id => siTokens(LEX[id].si).length === 1);
  const candidates = inS.filter(id => focus.includes(id)).concat(inS);
  if (!candidates.length) return null;
  const target = candidates[0];
  const tok = LEX[target].si;
  const idx = toks.indexOf(tok);
  if (idx < 0) return null;
  const others = sample(itemPool.filter(id => id !== target && siTokens(LEX[id].si).length === 1 && !toks.includes(LEX[id].si)), 2).map(id => LEX[id].si);
  if (others.length < 2) return null;
  return { type: 'fill', sent: s, blank: idx, options: shuffle([tok, ...others]), answer: tok, tests: [target] };
}
function speak(x) { return { type: 'speak', target: x, tests: [] }; }

// Avoid the same exercise type twice in a row where possible.
function spread(list) {
  const a = list.slice();
  for (let i = 1; i < a.length; i++) {
    if (a[i].type === a[i - 1].type) {
      const j = a.findIndex((e, k) => k > i && e.type !== a[i - 1].type && (k + 1 >= a.length || a[k + 1]?.type !== a[i].type));
      if (j > 0) [a[i], a[j]] = [a[j], a[i]];
    }
  }
  return a;
}

// ---------- the varied mix (courses with `mix: true`, for now Uzbek)
// Same words and sentences, more ways to meet them. Rules: no exercise type twice in a row, the least-used
// type goes next, and the order changes from lesson to lesson so two lessons in a row don't feel alike.
const isOne = (it) => siTokens(it.si).length === 1;
const picPool = (ids) => { const seen = new Set(); return ids.filter(id => { const p = picOf({ id }); if (!hasPic(p) || seen.has(p)) return false; seen.add(p); return true; }); };

// Hear a word, tap its picture (no text to lean on).
function listenPic(it, pool) {
  if (!caps().listen || !hasPic(picOf(it)) || !audio.canPlay(it.si)) return null;
  const others = sample(picPool(distinctEn(pool, it)).filter(id => picOf({ id }) !== picOf(it)), 3).map(item);
  if (others.length < 3) return null;
  return { type: 'listen_pic', item: it, options: shuffle([it, ...others]), tests: [it.id], listen: true };
}
// Spell a word from letter tiles.
function spell(it) {
  const word = siTokens(it.si)[0] || '';
  const letters = Array.from(word);
  if (!isOne(it) || letters.length < 3 || letters.length > 9 || !letters.every(c => /\p{L}/u.test(c))) return null;
  const mine = new Set(letters.map(c => c.toLowerCase()));
  const abc = uniq(Object.values(LEX).flatMap(x => Array.from(x.si.toLowerCase()).filter(c => /\p{L}/u.test(c)))).filter(c => !mine.has(c));
  return { type: 'spell', item: it, word, tiles: shuffle([...letters, ...sample(abc, letters.length > 6 ? 1 : 2)]), tests: [it.id] };
}
const cased = (w, like) => (like[0] !== like[0].toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w);
// A sentence with one word swapped for another: tap the wrong one.
function spot(s, itemPool, focus = []) {
  const toks = s.si.trim().split(/\s+/);
  if (toks.length < 2) return null;
  const bare = toks.map(t => siTokens(t)[0] || '');
  const inS = itemsInSentence(s.id).filter(id => isOne(LEX[id]) && bare.some(b => tkey(b) === tkey(siTokens(LEX[id].si)[0])));
  const fresh = inS.filter(id => focus.includes(id));
  const target = pick(fresh.length ? fresh : inS);
  if (!target) return null;
  const at = bare.findIndex(b => tkey(b) === tkey(siTokens(LEX[target].si)[0]));
  const said = new Set(bare.map(tkey));
  const swap = pick(itemPool.filter(id => isOne(LEX[id]) && LEX[id].en !== LEX[target].en && !said.has(tkey(siTokens(LEX[id].si)[0]))));
  if (!swap) return null;
  const wrong = toks.slice();
  wrong[at] = toks[at].replace(bare[at], cased(siTokens(LEX[swap].si)[0], bare[at]));
  return { type: 'spot', sent: s, tokens: wrong, at, right: toks[at], tests: [target] };
}
function listenFill(s, itemPool, focus) {
  if (!caps().listen || !audio.canPlay(s.si, s.voice)) return null;
  const f = fill(s, itemPool, shuffle(focus));
  return f && { ...f, type: 'listen_fill', listen: true };
}
// Turn over cards to pair each picture with its word.
function memory(ids) {
  const ok = picPool(ids.filter(id => isOne(LEX[id]) && siTokens(LEX[id].si)[0].length <= 10));
  return ok.length >= 4 ? { type: 'memory', pairs: sample(ok, 4).map(item), tests: [] } : null;
}
// Six quick true-or-false cards.
function quick(ids, pool) {
  const six = sample(uniq(ids), 6).map(item);
  if (six.length < 4) return null;
  const truths = shuffle(six.map((_, i) => i % 2 === 0));
  const cards = six.map((it, i) => {
    if (truths[i]) return { item: it, shown: it, ok: true };
    const other = sample(distinctEn(pool, it).filter(id => picOf({ id }) !== picOf(it)), 1)[0];
    return other ? { item: it, shown: item(other), ok: false } : { item: it, shown: it, ok: true };
  });
  return { type: 'quick', cards, tests: cards.map(c => c.item.id) };
}
// A short exchange: someone speaks, you choose the reply that fits.
function chats(known, focus, n, used = new Set()) {
  const has = new Set(known);
  const all = (COURSE.CHATS || []).filter(c => [c.a, c.b, ...c.wrong].every(id => has.has(id)) && !used.has(c));
  const near = all.filter(c => focus.includes(c.a) || focus.includes(c.b));
  const got = [...shuffle(near), ...shuffle(all.filter(c => !near.includes(c)))].slice(0, n);
  return got.map(c => { used.add(c); return { type: 'chat', prompt: sent(c.a), answer: c.b, options: shuffle([c.b, ...c.wrong]).map(sent), tests: itemsInSentence(c.b) }; });
}
// Snap the right ending onto a word.
function endings(lessonIds, n) {
  return sample((COURSE.ENDINGS || []).filter(w => lessonIds.includes(w.lesson)), n)
    .map(w => ({ type: 'ending', word: w, options: shuffle([w.end, ...w.wrong]), tests: [] }));
}
// Put the opening of a story you've read back in order.
function storyOrder(storyId) {
  const lines = (STORIES[storyId]?.lines || []).filter(l => !l.q).slice(0, 4);
  if (lines.length < 4 || new Set(lines.map(l => l.si)).size < 4) return null;
  return { type: 'order', title: STORIES[storyId].title, lines, tests: [] };
}

// Hands out exercises, mostly from the type used least so far, leaning toward the kinds you've been getting
// wrong lately (up to about one extra turn's worth). Never the same type twice in a row if there's another.
const WEAK_PULL = 1.5;
const pull = (k) => { const a = typeAccuracy(k); return a == null ? 0 : WEAK_PULL * (1 - a); };
function dealer() {
  const used = {};
  let last = '';
  return (makers) => {
    const score = (k) => (used[k] || 0) + (k === last ? 2 : 0) - pull(k);
    const order = shuffle(Object.keys(makers)).sort((a, b) => score(a) - score(b));
    for (const k of order) {
      const ex = makers[k]();
      if (ex) { used[k] = (used[k] || 0) + 1; last = k; return ex; }
    }
    return null;
  };
}
// A word you know well is checked by producing it (spelling, typing, or picking its picture by ear) rather
// than by choosing it from a list; a newer or shaky word gets every kind of check.
const wordChecks = (it, pool) => {
  if (isStrong(state.srs[it.id])) {
    const hard = { listen_pic: () => listenPic(it, pool), spell: () => spell(it), ...(siTokens(it.si).length <= 2 ? { type_si: () => typeSi(it) } : {}) };
    if (spell(it) || siTokens(it.si).length <= 2) return hard; // listen_pic alone may not be possible (no audio)
  }
  return {
    ...(hasPic(picOf(it)) ? { select_si: () => selectSi(it, pool) } : {}),
    select_en: () => selectEn(it, pool), listen_pic: () => listenPic(it, pool), spell: () => spell(it),
  };
};
// Older words to mix into a lesson: the ones you're most likely to be forgetting, with a little chance thrown in.
function needy(ids, n) {
  const now = Date.now();
  const ranked = uniq(ids).map(id => ({ id, r: state.srs[id] ? recall(state.srs[id], now) : 0.5 })).sort((a, b) => a.r - b.r).map(x => x.id);
  return sample(ranked.slice(0, Math.max(n, Math.ceil(n * 1.5))), n);
}
const understand = (s, sentPool, pool, focus) => ({
  tiles_en: () => tilesEn(s, sentPool), spot: () => spot(s, pool, focus), listen_fill: () => listenFill(s, pool, focus),
});
const produce = (s, sentPool, pool, focus) => ({
  tiles_si: () => tilesSi(s, sentPool, pool), fill: () => fill(s, pool, shuffle(focus)),
  listen_tiles: () => (caps().listen && siTokens(s.si).length > 1 && audio.canPlay(s.si, s.voice) ? tilesSi(s, sentPool, pool, true) : null),
});
const gameFor = (k, ids, pool) => {
  const games = [() => memory(ids), () => match(ids), () => quick(ids, pool)];
  for (let i = 0; i < 3; i++) { const g = games[(k + i) % 3](); if (g) return g; }
  return null;
};

function buildMixedLesson(node) {
  const C = caps();
  const first = !lessonDone(node.id) || !!state.lessons[node.id]?.skipped;
  const before = lessonsUpTo(node.id);
  const nth = before.length - 1;
  const earlier = uniq(before.flatMap(n => n.items)).filter(id => !node.items.includes(id));
  const pool = uniq([...node.items, ...earlier]);
  const sentPool = uniq([...node.sentences, ...before.flatMap(n => n.sentences)]);
  const items = node.items.map(item);
  const deal = dealer();
  const out = [];

  // 1. Meet the words two at a time, each checked in a different way.
  for (let i = 0; i < items.length; i += 2) {
    const chunk = items.slice(i, i + 2);
    if (first) chunk.forEach(it => out.push({ type: 'teach', item: it, tests: [] }));
    shuffle(chunk).forEach(it => out.push(deal(wordChecks(it, pool))));
  }
  // 2. A game with today's words and a few older ones.
  const game = gameFor(nth, [...node.items, ...needy(earlier, 4)], pool);
  if (game) out.push(game);

  // 3. Sentences: understand each one, then build it, with replies, endings and speaking in between.
  const sents = shuffle(node.sentences).map(sent);
  const a = sents.map(s => deal(understand(s, sentPool, pool, node.items))).filter(Boolean);
  const b = shuffle(sents).map(s => deal(produce(s, sentPool, pool, node.items))).filter(Boolean);
  const extra = [...chats(sentPool, node.sentences, 1), ...endings([node.id], first ? 1 : 2)];
  const short = items.filter(it => siTokens(it.si).length <= 2);
  if (short.length) extra.push(typeSi(pick(short)));
  if (extra[0]) a.push(extra[0]);
  if (extra[1]) a.push(extra[1]);
  b.push(...extra.slice(2));
  if (C.speak && sents.length) b.push(speak(pick(sents)));
  out.push(...spread([...shuffle(a), ...shuffle(b)]));
  return { kind: 'lesson', nodeId: node.id, title: node.title, exercises: spread(out.filter(Boolean)), teach: node.items, xp: first ? 10 : 5 };
}

function buildMixedReview(node) {
  const C = caps();
  const unit = unitOf(node.id), ui = UNITS.indexOf(unit);
  const lessons = unit.path.filter(n => n.type === 'lesson');
  const ids = lessons.flatMap(n => n.items), sids = lessons.flatMap(n => n.sentences);
  const pool = uniq([...ids, ...learnedItemIds()]);
  const known = uniq(lessonsUpTo(node.id).flatMap(n => n.sentences));
  const deal = dealer();
  const out = needy(ids, 4).map(id => deal(wordChecks(item(id), pool)));
  out.push(gameFor(ui, sample(ids, 8), pool), gameFor(ui + 1, sample(ids, 8), pool));
  const story = unit.path.find(n => n.type === 'story');
  if (story) out.push(storyOrder(story.id));
  sample(sids, 6).map(sent).forEach((s, i) => out.push(deal((i % 2 ? understand : produce)(s, sids, pool, ids))));
  out.push(...chats(known, sids, 2), ...endings(lessons.map(n => n.id), 2));
  const short = ids.map(item).filter(it => siTokens(it.si).length <= 2);
  if (short.length) out.push(typeSi(pick(short)));
  if (C.speak) out.push(speak(sent(pick(sids))));
  return { kind: 'review', nodeId: node.id, title: `Unit ${ui + 1} review`, exercises: spread(shuffle(out.filter(Boolean))), teach: [], xp: lessonDone(node.id) && !state.lessons[node.id]?.skipped ? 10 : 20 };
}

function mixedPractice(ids, pool, listening) {
  const C = caps(), deal = dealer();
  const done = pathNodes().filter(n => n.type === 'lesson' && lessonDone(n.id));
  const sids = uniq(knownSentences());
  const out = [];
  if (listening) {
    ids.slice(0, 5).map(item).forEach(it => out.push(deal({ listen_pic: () => listenPic(it, pool), listen_select: () => (audio.canPlay(it.si) ? listenSelect(it, pool) : null) })));
    sample(sids, 6).map(sent).forEach(s => out.push(deal({ listen_fill: () => listenFill(s, pool, []), listen_tiles: () => (audio.canPlay(s.si, s.voice) ? tilesSi(s, sids, pool, true) : null) })));
    return out.filter(Boolean);
  }
  ids.slice(0, 6).map(item).forEach(it => out.push(deal({ ...wordChecks(it, pool), ...(siTokens(it.si).length <= 2 ? { type_si: () => typeSi(it) } : {}) })));
  out.push(gameFor(Math.floor(Math.random() * 3), ids, pool));
  const near = sids.filter(sid => itemsInSentence(sid).some(i => ids.includes(i)));
  sample(near, 4).map(sent).forEach((s, i) => out.push(deal((i % 2 ? understand : produce)(s, sids, pool, ids))));
  out.push(...chats(sids, near, 1), ...endings(done.map(n => n.id), 1));
  if (C.speak && near.length) out.push(speak(sent(pick(near))));
  return out.filter(Boolean);
}

// ---------- sessions
export function buildLesson(node) {
  if (COURSE.mix) return buildMixedLesson(node);
  const C = caps();
  const first = !lessonDone(node.id) || !!state.lessons[node.id]?.skipped;
  const unit = unitOf(node.id);
  const unitItems = unit.path.filter(n => n.type === 'lesson').flatMap(n => n.items);
  const earlier = lessonsUpTo(node.id).flatMap(n => n.items);
  const pool = uniq([...node.items, ...earlier, ...unitItems.filter(id => earlier.includes(id) || node.items.includes(id))]);
  const sentPool = uniq([...node.sentences, ...lessonsUpTo(node.id).flatMap(n => n.sentences)]);
  const out = [];
  const items = node.items.map(item);

  if (first) {
    for (let i = 0; i < items.length; i += 2) {
      const chunk = items.slice(i, i + 2);
      chunk.forEach(it => out.push({ type: 'teach', item: it, tests: [] }));
      chunk.forEach((it, j) => out.push((j === 0 && hasPic(picOf(it))) ? selectSi(it, pool) : selectEn(it, pool)));
    }
  } else {
    items.forEach(it => out.push(pick([selectSi, selectEn])(it, pool)));
  }
  const m = match([...node.items, ...needy(earlier.filter(id => !node.items.includes(id)), 3)]);
  if (m) out.push(m);

  const mixed = [];
  node.sentences.forEach((sid, i) => {
    const s = sent(sid);
    mixed.push(tilesEn(s, sentPool));
    const r = i % 3;
    if (r === 1 && C.listen && audio.canPlay(s.si, s.voice)) mixed.push(tilesSi(s, sentPool, pool, true));
    else if (r === 2) mixed.push(fill(s, pool, node.items) || tilesSi(s, sentPool, pool));
    else mixed.push(tilesSi(s, sentPool, pool));
  });
  const short = items.filter(it => siTokens(it.si).length <= 2);
  if (short.length) mixed.push(typeSi(pick(short)));
  if (C.listen) { const it = pick(items); if (audio.canPlay(it.si)) mixed.push(listenSelect(it, pool)); }
  if (C.speak && node.sentences.length) mixed.push(speak(sent(pick(node.sentences))));
  out.push(...spread(shuffle(mixed)));
  return { kind: 'lesson', nodeId: node.id, title: node.title, exercises: out, teach: node.items, xp: first ? 10 : 5 };
}

export function buildUnitReview(node) {
  if (COURSE.mix) return buildMixedReview(node);
  const C = caps();
  const unit = unitOf(node.id);
  const lessons = unit.path.filter(n => n.type === 'lesson');
  const ids = lessons.flatMap(n => n.items);
  const sids = lessons.flatMap(n => n.sentences);
  const pool = uniq([...ids, ...learnedItemIds()]);
  const out = [];
  sample(ids, 5).forEach((id, i) => {
    const it = item(id);
    if (i === 2 && siTokens(it.si).length <= 2) out.push(typeSi(it));
    else if (i === 3 && C.listen && audio.canPlay(it.si)) out.push(listenSelect(it, pool));
    else out.push(pick([selectSi, selectEn])(it, pool));
  });
  const m = match(sample(ids, 6)); if (m) out.push(m);
  sample(sids, 7).forEach((sid, i) => {
    const s = sent(sid);
    if (i % 3 === 0) out.push(tilesSi(s, sids, pool));
    else if (i % 3 === 1 && C.listen && audio.canPlay(s.si, s.voice)) out.push(tilesSi(s, sids, pool, true));
    else out.push(tilesEn(s, sids));
  });
  const f = fill(sent(pick(sids)), pool); if (f) out.push(f);
  if (C.speak) out.push(speak(sent(pick(sids))));
  return { kind: 'review', nodeId: node.id, title: `Unit ${UNITS.indexOf(unit) + 1} review`, exercises: spread(shuffle(out)), teach: [], xp: lessonDone(node.id) && !state.lessons[node.id]?.skipped ? 10 : 20 };
}

// "My mistakes": each thing you missed comes back once, often in a different kind of exercise.
export const MISTAKES_PER_SESSION = 10;
function buildMistakes(learned) {
  const open = activeMisses().slice(0, MISTAKES_PER_SESSION);
  if (!open.length) return null;
  const pool = learned, sids = uniq(knownSentences()), deal = dealer(), C = caps();
  const word = (it) => ({
    ...wordChecks(it, pool),
    ...(siTokens(it.si).length <= 2 ? { type_si: () => typeSi(it) } : {}),
    ...(C.listen && audio.canPlay(it.si) ? { listen_select: () => listenSelect(it, pool) } : {}),
  });
  const sentence = (s) => {
    const near = uniq([s.id, ...sids]), focus = itemsInSentence(s.id);
    return { ...understand(s, near, pool, focus), ...produce(s, near, pool, focus) };
  };
  const out = open.map(({ key, info }) => {
    if (info.kind === 'ending') return { type: 'ending', word: info.word, options: shuffle([info.word.end, ...info.word.wrong]), tests: [] };
    if (info.kind === 'chat') { const c = info.chat; return { type: 'chat', prompt: sent(c.a), answer: c.b, options: shuffle([c.b, ...c.wrong]).map(sent), tests: itemsInSentence(c.b) }; }
    if (info.kind === 'said') { // your own line from a conversation, corrected
      const ans = siTokens(info.si), s = { id: key, si: info.si, en: info.en, g: [], ro: ro(info.si), voice: DEFAULT_VOICE };
      return { type: 'tiles_si', sent: s, tiles: shuffle([...ans, ...siDistractors(s, sids, pool, 3)]), answer: ans, tests: [] };
    }
    return deal(info.kind === 'word' ? word(item(info.id)) : sentence(sent(info.id)));
  }).filter(Boolean);
  return out.length ? { kind: 'practice', nodeId: null, title: 'My mistakes', exercises: spread(shuffle(out)), teach: [], xp: 10 } : null;
}

export function buildPractice(mode = 'smart') {
  const C = caps();
  const learned = learnedItemIds();
  if (learned.length < 3) return null;
  if (mode === 'mistakes') return buildMistakes(learned);
  const ids = weakestItems(8);
  const pool = uniq([...ids, ...learned]);
  const out = [];
  if (mode === 'speaking') {
    const sids = uniq(knownSentences());
    sample(sids, 5).forEach(sid => out.push(speak(sent(sid))));
    if (!out.length) return null;
    return { kind: 'practice', nodeId: null, title: 'Speaking practice', exercises: out, teach: [], xp: 10 };
  }
  if (COURSE.mix) out.push(...mixedPractice(ids, pool, mode === 'listening' && C.listen));
  else if (mode === 'listening' && C.listen) {
    ids.slice(0, 5).forEach(id => { const it = item(id); if (audio.canPlay(it.si)) out.push(listenSelect(it, pool)); });
    const sids = uniq(knownSentences()).filter(sid => itemsInSentence(sid).some(i => ids.includes(i)) || true);
    sample(sids, 6).forEach(sid => { const s = sent(sid); if (audio.canPlay(s.si, s.voice)) out.push(tilesSi(s, sids, pool, true)); });
  } else {
    ids.forEach((id, i) => {
      const it = item(id);
      const opts = [selectSi, selectEn];
      if (siTokens(it.si).length <= 2) opts.push(typeSi);
      if (C.listen && audio.canPlay(it.si)) opts.push(listenSelect);
      const f = pick(opts);
      out.push(f === typeSi ? typeSi(it) : f(it, pool));
    });
    const m = match(sample(ids, 5)); if (m) out.push(m);
    const sids = uniq(knownSentences()).filter(sid => itemsInSentence(sid).some(i => ids.includes(i)));
    sample(sids, 4).forEach((sid, i) => { const s = sent(sid); out.push(i % 2 ? tilesEn(s, sids) : tilesSi(s, sids, pool)); });
    if (C.speak && sids.length) out.push(speak(sent(pick(sids))));
  }
  if (!out.length) return null;
  return { kind: 'practice', nodeId: null, title: mode === 'listening' ? 'Listening practice' : 'Practice', exercises: spread(shuffle(out)), teach: [], xp: 10 };
}

// ---------- tests: "Find my level" (placement) and "Jump here?"
// No teaching and no picture cards: build sentences, translate, type and listen, so guessing doesn't pass.
function unitPools(ui) {
  const lessons = UNITS[ui].path.filter(n => n.type === 'lesson');
  return { items: uniq(lessons.flatMap(n => n.items)), sents: uniq(lessons.flatMap(n => n.sentences)) };
}
function poolsUpTo(ui) {
  const items = [], sents = [];
  for (let i = 0; i <= ui; i++) { const p = unitPools(i); items.push(...p.items); sents.push(...p.sents); }
  return { items: uniq(items), sents: uniq(sents) };
}
function testQuestion(ui, used, want) {
  const C = caps();
  const { items, sents } = unitPools(ui);
  const all = poolsUpTo(ui);
  const fresh = (arr) => { const f = arr.filter(x => !used.has(x)); return f.length ? f : arr; };
  if (want === 'sentence' && sents.length) {
    const s = sent(pick(fresh(sents))); used.add(s.id);
    const r = Math.random();
    const ex = r < 0.3 && C.listen && audio.canPlay(s.si, s.voice) ? tilesSi(s, all.sents, all.items, true)
      : r < 0.65 ? tilesSi(s, all.sents, all.items) : tilesEn(s, all.sents);
    return { ...ex, unit: ui };
  }
  const it = item(pick(fresh(items))); used.add(it.id);
  const kinds = [selectEn];
  if (siTokens(it.si).length <= 2) kinds.push(typeSi, typeSi);
  if (C.listen && audio.canPlay(it.si)) kinds.push(listenSelect);
  const f = pick(kinds);
  return { ...(f === typeSi ? typeSi(it) : f(it, all.items)), unit: ui };
}
export const JUMP_QUESTIONS = 12, JUMP_LIVES = 3, LEVEL_QUESTIONS = 16;
// The first unit of a new level (e.g. A2) is a level test: questions spread evenly over the whole level before it.
const startsLevel = (ui) => ui > 0 && (UNITS[ui].level || 'A1') !== (UNITS[ui - 1].level || 'A1');
export const jumpQuestions = (target) => (startsLevel(target) ? LEVEL_QUESTIONS : JUMP_QUESTIONS);
// A test on everything before unit `target`: half from the unit just before it, half from earlier ones.
export function buildJumpTest(target) {
  const used = new Set(), last = target - 1;
  if (startsLevel(target)) {
    const lv = UNITS[last].level || 'A1', ix = UNITS.map((u, i) => ((u.level || 'A1') === lv && i < target ? i : -1)).filter(i => i >= 0);
    const plan = shuffle(Array.from({ length: LEVEL_QUESTIONS }, (_, i) => ix[Math.floor(i * ix.length / LEVEL_QUESTIONS)]));
    const out = plan.map((ui, i) => testQuestion(ui, used, i % 3 === 2 ? 'item' : 'sentence'));
    return { kind: 'test', test: 'jump', target, nodeId: null, title: `Test into ${UNITS[target].level}`, exercises: spread(out), teach: [], xp: 25, lives: JUMP_LIVES };
  }
  const plan = Array.from({ length: JUMP_QUESTIONS }, (_, i) => (i < JUMP_QUESTIONS / 2 || last === 0 ? last : Math.floor(Math.random() * last)));
  const out = plan.map((ui, i) => testQuestion(ui, used, i % 3 === 2 ? 'item' : 'sentence'));
  return { kind: 'test', test: 'jump', target, nodeId: null, title: `Jump to Unit ${target + 1}`, exercises: spread(shuffle(out)), teach: [], xp: 20, lives: JUMP_LIVES };
}
// Adaptive placement: start with Unit 1; two right answers move up a unit, two wrong answers stop the
// test and place you in that unit. Passing every unit places you at the end of the course.
export function buildPlacement() {
  const N = UNITS.length, MAX = 2 * N + 4, used = new Set();
  let level = 0, right = 0, wrong = 0, asked = 0, done = false, placed = 0, shown = 0;
  const q = () => testQuestion(level, used, (right + wrong) % 2 ? 'sentence' : 'item');
  const adaptive = {
    answer(ok) {
      if (done) return;
      asked++;
      if (ok) { if (++right >= 2) { level++; right = 0; wrong = 0; if (level >= N) { done = true; placed = N; } } }
      else if (++wrong >= 2) { done = true; placed = level; }
      if (!done && asked >= MAX) { done = true; placed = level; }
    },
    next: () => (done ? null : q()),
    progress() { shown = Math.max(shown, done ? 1 : Math.min(0.95, Math.max(asked / MAX, (level + right / 2) / N))); return shown; },
    result: () => placed,
    get level() { return level; },
  };
  return { kind: 'test', test: 'placement', nodeId: null, title: 'Find my level', exercises: [q()], teach: [], xp: 15, adaptive };
}

// ---------- letters
const letterByCh = (ch) => ALL_LETTERS.find(l => l.ch === ch);
function letterSound(l, pool) {
  const others = sample(pool.filter(x => x.ro !== l.ro), 3).map(x => x.ro);
  return { type: 'letter_sound', letter: l, options: shuffle([l.ro, ...others]), answer: l.ro, testsLetters: [l.ch], tests: [] };
}
function soundLetter(l, pool) {
  const others = sample(pool.filter(x => x.ch !== l.ch && x.ro !== l.ro), 3).map(x => x.ch);
  return { type: 'sound_letter', letter: l, options: shuffle([l.ch, ...others]), answer: l.ch, testsLetters: [l.ch], tests: [] };
}
function letterMatch(ls) {
  const seen = new Set(); const pairs = [];
  for (const l of shuffle(ls)) { if (seen.has(l.ro)) continue; seen.add(l.ro); pairs.push(l); if (pairs.length === 5) break; }
  return pairs.length >= 3 ? { type: 'letter_match', pairs, testsLetters: pairs.map(p => p.ch), tests: [] } : null;
}

// Words the learner can read with the letters they know.
export function readableWords(known) {
  const knownSet = new Set(known);
  const signOk = (c) => ALL_LETTERS.some(l => l.ch.length > 1 && l.ch.includes(c) && knownSet.has(l.ch));
  return Object.keys(LEX).filter(id => {
    for (const c of Array.from(isSi() ? LEX[id].si : LEX[id].si.toLowerCase())) {
      if (c === ' ' || c === '‍' || /[?!.,…\-]/.test(c)) continue;
      if (knownSet.has(c)) continue;
      if (/[්-ෟංඃ\u0BBE-\u0BCD\u0BD7]/.test(c) && signOk(c)) continue;
      return false;
    }
    return true;
  });
}
function readWord(id, pool) {
  const it = item(id);
  const others = sample(pool.filter(x => x !== id && ro(LEX[x].si) !== it.ro), 3).map(x => ro(LEX[x].si));
  return { type: 'read_word', item: it, options: shuffle([it.ro, ...others]), answer: it.ro, testsLetters: [], tests: [] };
}

export function buildLetters(groupId = null) {
  const learnedCh = ALL_LETTERS.map(l => l.ch).filter(ch => state.letters[ch]);
  let group = groupId ? LETTER_GROUPS.find(g => g.id === groupId) : LETTER_GROUPS.find(g => g.letters.some(l => !state.letters[l.ch]));
  const out = [];
  const known = ALL_LETTERS.filter(l => state.letters[l.ch]);
  let teach = [];
  if (group && group.letters.some(l => !state.letters[l.ch])) {
    const ls = group.letters;
    const pool = uniq([...ls, ...known]);
    teach = ls.map(l => l.ch);
    for (let i = 0; i < ls.length; i += 2) {
      const chunk = ls.slice(i, i + 2);
      chunk.forEach(l => out.push({ type: 'teach_letter', letter: l, tests: [] }));
      chunk.forEach(l => out.push(letterSound(l, pool)));
    }
    const mixed = [];
    sample(ls, 3).forEach(l => mixed.push(soundLetter(l, pool)));
    const m = letterMatch(ls); if (m) mixed.push(m);
    sample(ls, 2).forEach(l => mixed.push(letterSound(l, pool)));
    const words = readableWords([...learnedCh, ...teach]).filter(id => Array.from(LEX[id].si.toLowerCase()).some(c => teach.includes(c) || teach.some(t => t.length > 1 && t.includes(c))));
    sample(words, 2).forEach(id => mixed.push(readWord(id, Object.keys(LEX))));
    out.push(...spread(shuffle(mixed)));
    return { kind: 'letters', nodeId: null, title: group.title, exercises: out, teach: [], teachLetters: teach, xp: 7 };
  }
  // all groups started: review weakest letters
  const weakest = (group ? group.letters : known.slice().sort((a, b) => recall(state.letters[a.ch]) - recall(state.letters[b.ch])).slice(0, 8));
  const pool = known.length >= 4 ? known : ALL_LETTERS;
  weakest.slice(0, 5).forEach(l => out.push(letterSound(l, pool)));
  weakest.slice(0, 4).forEach(l => out.push(soundLetter(l, pool)));
  const m = letterMatch(weakest); if (m) out.push(m);
  sample(readableWords(learnedCh), 3).forEach(id => out.push(readWord(id, Object.keys(LEX))));
  return { kind: 'letters', nodeId: null, title: 'Letter review', exercises: spread(shuffle(out)), teach: [], teachLetters: [], xp: 7 };
}
export { letterByCh };
