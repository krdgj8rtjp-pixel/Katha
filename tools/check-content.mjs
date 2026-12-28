// Validates course data: references, gloss alignment, romanization. Run: node tools/check-content.mjs
import { readFileSync } from 'node:fs';
import { COURSES } from '../data/course.js';
import { hasPic } from '../js/pics.js';
import { ALL_LETTERS } from '../data/letters.js';
import { romanize, uzLatin, taRoman } from '../js/translit.js';

let errors = 0;
const err = (m) => { errors++; console.error('✗ ' + m); };
const tokens = (si) => si.trim().split(/\s+/);

const seenIds = new Map();
for (const C of Object.values(COURSES)) {
  const { LEX, SENT, STORIES, UNITS, SPEAKERS } = C;
  const tag = `[${C.id}] `;
  const own = (kind, id) => { const k = kind + ':' + id; if (seenIds.has(k) && seenIds.get(k) !== C.id) err(`${tag}${kind} id "${id}" is also used by the ${seenIds.get(k)} course`); seenIds.set(k, C.id); };
  for (const id of Object.keys(LEX)) own('word', id);
  for (const u of UNITS) { own('unit', u.id); for (const n of u.path) own('node', n.id); }
  for (const [id, x] of Object.entries(LEX)) if (x.pic && !hasPic(x.pic)) err(`${tag}LEX ${id}: no picture named ${x.pic}`);
  for (const [id, s] of Object.entries(SENT)) {
    const t = tokens(s.si);
    if (!s.g || s.g.length !== t.length) err(tag + `SENT ${id}: ${t.length} words but ${s.g?.length} glosses`);
    if (s.speaker && !SPEAKERS[s.speaker]) err(tag + `SENT ${id}: unknown speaker ${s.speaker}`);
  }
  for (const [id, st] of Object.entries(STORIES)) {
    st.lines.forEach((l, i) => {
      if (l.q) { if (l.answer == null || !l.options?.[l.answer]) err(tag + `${id}#${i}: bad question`); return; }
      if (!SPEAKERS[l.sp]) err(tag + `${id}#${i}: unknown speaker ${l.sp}`);
      const t = tokens(l.si);
      if (t.length !== l.g.length) err(tag + `${id}#${i}: ${t.length} words but ${l.g.length} glosses — ${l.si}`);
    });
  }
  const seenItems = new Set();
  for (const u of UNITS) {
    for (const n of u.path) {
      if (n.type === 'lesson') {
        for (const it of n.items) { if (!LEX[it]) err(tag + `${n.id}: missing LEX ${it}`); if (seenItems.has(it)) err(tag + `${n.id}: ${it} taught twice`); seenItems.add(it); }
        for (const s of n.sentences) if (!SENT[s]) err(tag + `${n.id}: missing SENT ${s}`);
      }
      if (n.type === 'story' && !STORIES[n.id]) err(tag + `missing story ${n.id}`);
    }
    for (const p of u.phrases) if (!SENT[p]) err(tag + `${u.id}: missing phrase ${p}`);
  }
  for (const id of Object.keys(LEX)) if (!seenItems.has(id)) err(tag + `LEX ${id} is never taught`);

  // Cyrillic courses: every letter must be one the converter knows, so the Latin line and the voices are right.
  if (C.script === 'cyrillic') {
    const texts = [...Object.entries(LEX).map(([id, x]) => [id, x.si]), ...Object.entries(SENT).map(([id, x]) => [id, x.si]),
      ...Object.entries(STORIES).flatMap(([id, st]) => st.lines.filter(l => !l.q).map((l, i) => [`${id}#${i}`, l.si]))];
    for (const [id, t] of texts) {
      if (/[A-Za-z]/.test(t)) err(tag + `${id}: Latin letters mixed into Cyrillic text "${t}"`);
      const left = uzLatin(t).match(/[\u0400-\u04FF]/g);
      if (left) err(tag + `${id}: no Latin spelling for ${[...new Set(left)].join(' ')} in "${t}"`);
    }
    for (const l of C.ALL_LETTERS || []) if (l.ro.length < 4 && uzLatin(l.ch) !== l.ro && !'ец'.includes(l.ch)) err(tag + `letter ${l.ch}: converter gives "${uzLatin(l.ch)}", data says "${l.ro}"`);
  }
  // Tamil: everything is in Tamil script (no stray Latin), and letters agree with the romanizer.
  if (C.script === 'tamil') {
    const texts = [...Object.entries(LEX).map(([id, x]) => [id, x.si]), ...Object.entries(SENT).map(([id, x]) => [id, x.si]),
      ...Object.entries(STORIES).flatMap(([id, st]) => st.lines.filter(l => !l.q).map((l, i) => [`${id}#${i}`, l.si]))];
    for (const [id, t] of texts) if (/[A-Za-z\u0D80-\u0DFF]/.test(t)) err(tag + `${id}: non-Tamil letters in "${t}"`);
    for (const l of C.ALL_LETTERS || []) if (taRoman(l.ch) !== l.ro) err(tag + `letter ${l.ch}: taRoman gives "${taRoman(l.ch)}", data says "${l.ro}"`);
  }
  // Conversation replies and word endings (varied lessons): every id exists, and every built word is one the course already says.
  if (C.CHATS) {
    for (const c of C.CHATS) {
      for (const id of [c.a, c.b, ...c.wrong]) if (!SENT[id]) err(tag + `CHATS ${c.a} → ${c.b}: missing SENT ${id}`);
      if (new Set([c.a, c.b, ...c.wrong]).size !== 4) err(tag + `CHATS ${c.a} → ${c.b}: needs four different sentences`);
    }
    const lessonIds = new Set(UNITS.flatMap(u => u.path).filter(n => n.type === 'lesson').map(n => n.id));
    const said = new Set([...Object.values(SENT), ...Object.values(LEX), ...Object.values(STORIES).flatMap(s => s.lines.filter(l => l.si))]
      .flatMap(x => x.si.toLowerCase().split(/\s+/).map(t => t.replace(/[.,!?;:“”"…]/g, ''))));
    for (const w of C.ENDINGS) {
      if (!lessonIds.has(w.lesson)) err(tag + `ENDINGS ${w.stem}+${w.end}: no lesson ${w.lesson}`);
      if (!said.has((w.stem + w.end).toLowerCase())) err(tag + `ENDINGS ${w.stem}+${w.end}: the course never says "${w.stem + w.end}"`);
      if (w.wrong.includes(w.end) || w.wrong.length < 2) err(tag + `ENDINGS ${w.stem}+${w.end}: needs two different wrong endings`);
    }
    console.log(`${C.name} extras: ${C.CHATS.length} conversation replies, ${C.ENDINGS.length} word endings`);
  }
  // Conversations: each opens with a course sentence in the character's own voice, belongs to a real unit, and
  // matches a scene in the talk helper (same id and goals), which is what the character is actually told.
  if (C.TALKS) {
    const helper = readFileSync(new URL('../supabase/functions/talk/index.ts', import.meta.url), 'utf8');
    const seen = new Set();
    for (const t of C.TALKS) {
      const at = tag + `TALKS ${t.id}: `;
      if (seen.has(t.id)) err(at + 'id used twice'); seen.add(t.id);
      own('node', 'tk_' + t.id);
      if (!UNITS.some(u => u.id === t.unit)) err(at + `no unit ${t.unit}`);
      if (!SPEAKERS[t.sp]) err(at + `unknown speaker ${t.sp}`);
      const o = SENT[t.open];
      if (!o) err(at + `missing opening SENT ${t.open}`);
      else if (SPEAKERS[t.sp] && (o.speaker ? SPEAKERS[o.speaker].voice : C.DEFAULT_VOICE) !== SPEAKERS[t.sp].voice) err(at + `${t.open} isn't recorded in ${t.sp}'s voice`);
      const m = helper.match(new RegExp(`\\n  ${t.id}: \\{[\\s\\S]*?goals: (\\[.*?\\]),\\n`));
      if (!m) err(at + 'no matching scene in supabase/functions/talk/index.ts');
      else if (JSON.stringify(JSON.parse(m[1])) !== JSON.stringify(t.goals)) err(at + 'goals differ from the talk helper');
    }
    console.log(`${C.name} conversations: ${C.TALKS.length}`);
  }
  const words = Object.keys(LEX).length, sents = Object.keys(SENT).length;
  console.log(`${C.name}: ${words} words/chunks, ${sents} sentences, ${Object.keys(STORIES).length} stories${C.ALL_LETTERS ? `, ${C.ALL_LETTERS.length} letters` : ''}`);
}
for (const l of ALL_LETTERS) {
  const r = romanize(l.ch);
  if (r !== l.ro) err(`letter ${l.ch}: romanize gives "${r}", data says "${l.ro}"`);
}

if (process.argv.includes('-v')) {
  for (const C of Object.values(COURSES)) {
    const lat = (t) => (C.script === 'sinhala' ? romanize(t) : C.script === 'tamil' ? taRoman(t) : C.script === 'cyrillic' ? uzLatin(t) : '');
    for (const [id, x] of Object.entries(C.LEX)) console.log(id.padEnd(18), x.si.padEnd(20), lat(x.si).padEnd(20), x.en);
    for (const [id, x] of Object.entries(C.SENT)) console.log(id.padEnd(22), (lat(x.si) || x.si).padEnd(36), x.en);
  }
}
if (errors) { console.error(`${errors} problem(s)`); process.exit(1); } else console.log('✓ content OK');
