// A practice conversation: Claude plays a character (through the Supabase "talk" helper), you type or speak.
import { COURSE, SENT, SPEAKERS, LEX } from '../data/course.js';
import { ICONS, siLine, modal, mascot, hideHint, toast } from './ui.js';
import { esc, sample, plural } from './util.js';
import * as audio from './audio.js';
import { sfx, unlock } from './sfx.js';
import { state, learnedItemIds } from './store.js';
import { character } from './characters.js';
import { uzScene } from './uz-scenes.js';
import { talkTurn, talkVoice } from './sync.js';
import { hear, speechCheckOn } from './speech.js';
import { ro, L } from './lang.js';

const MAX_MINE = 12; // the helper stops there too
const lineKey = (si) => `said:${COURSE.id}:${si}`;

// From the Practice tab it's a practice session; on the path (`nodeId`) finishing it completes that path node.
export function runTalk(t, { host, onQuit, onComplete, nodeId = null }) {
  const sp = SPEAKERS[t.sp], open = SENT[t.open];
  const lines = [{ me: false, text: open.si }];
  const met = new Set(), said = [];
  const words = sample(learnedItemIds(), 250).map(id => LEX[id].si);
  let mine = 0, clean = 0, busy = false, over = false, gone = false, hint = null, spoke = 0, heard = false;
  let rec = null, stream = null, recTimer = null;
  const start = Date.now(), urls = [];

  host.innerHTML = `<div class="lesson talk">
    <div class="lesson-top"><button class="icon-btn quit" aria-label="Quit">${ICONS.close}</button>
      <div class="talk-who">${esc(t.title)}</div><div class="hearts-pill"></div></div>
    <div class="lesson-body talk-body">
      <div class="talk-hero"><div class="unit-hero wide">${uzScene(t.unit, character(t.sp, { size: 120, mood: 'wave' }))}</div></div>
      <ul class="talk-goals">${t.goals.map((g, i) => `<li data-g="${i + 1}"><span class="tg">${ICONS.check}</span>${esc(g)}</li>`).join('')}</ul>
      <div class="talk-lines" aria-live="polite"></div>
    </div>
    <div class="lesson-foot"><div class="talk-start"><p>Claude, an AI, plays ${esc(sp.name)}, so what you say is sent to Anthropic. It can make mistakes in Uzbek.</p><button class="btn primary wide begin">Start talking</button></div>
      <div class="talk-in" hidden>
        <div class="talk-hint" hidden></div><div class="talk-err" role="alert" hidden></div>
        <div class="talk-row"><textarea class="type-box talk-box" rows="1" maxlength="200" placeholder="In Uzbek" aria-label="Your line" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
          <button class="talk-mic" aria-label="Speak" ${speechCheckOn() ? '' : 'hidden'}>${ICONS.mic}</button><button class="btn primary talk-send" disabled>Send</button></div>
        <div class="talk-more"><button class="link-btn idea">Give me an idea</button><button class="link-btn finish" hidden>Finish</button></div>
      </div>
      <button class="btn primary wide talk-end" hidden>See how you did</button></div>
  </div>`;
  const $ = (s) => host.querySelector(s);
  const box = $('.talk-lines'), body = $('.talk-body'), input = $('.talk-box'), send = $('.talk-send'), mic = $('.talk-mic');
  const toEnd = () => { body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); };

  function theirs(si, gloss, en, play) {
    const el = document.createElement('div'); el.className = 'story-line in';
    el.innerHTML = `<div class="avatar" style="--c:${sp.color}">${character(t.sp, { size: 46, head: true, say: si })}</div>
      <div class="story-bubble"><div class="who" style="color:${sp.color}">${esc(sp.name)} <button class="mini-play" aria-label="Play">${ICONS.speaker}</button></div>
      ${siLine(si, gloss, { voice: sp.voice })}<button class="reveal">Show translation</button><div class="tr" hidden>${esc(en)}</div></div>`;
    el.querySelector('.reveal').addEventListener('click', (e) => { e.currentTarget.hidden = true; el.querySelector('.tr').hidden = false; });
    el.querySelector('.mini-play').addEventListener('click', play);
    box.appendChild(el); toEnd();
    return el;
  }
  // The voice arrives a moment after the words. If it can't, the words are still there.
  function voiced(si) {
    let clip = null;
    return () => {
      clip = clip || talkVoice(ro(si) || si, sp.voice).then(b => { const u = URL.createObjectURL(b); urls.push(u); return u; });
      clip.then(u => { if (!gone) audio.playUrl(u, si); }).catch(() => { clip = null; });
    };
  }

  function error(msg) { const e = $('.talk-err'); e.textContent = msg || ''; e.hidden = !msg; }
  function setBusy(b) {
    busy = b; input.disabled = b; mic.disabled = b; send.disabled = b || !input.value.trim();
    $('.talk-dots')?.remove();
    if (b) { const d = document.createElement('div'); d.className = 'talk-dots'; d.innerHTML = '<i></i><i></i><i></i>'; d.setAttribute('aria-label', `${sp.name} is thinking`); box.appendChild(d); toEnd(); }
  }

  async function submit() {
    const text = input.value.trim(); if (!text || busy || over) return;
    hideHint(); error(''); $('.talk-hint').hidden = true; audio.stop();
    const el = document.createElement('div'); el.className = 'talk-me'; el.innerHTML = `<div class="tm-b" lang="${L()}">${esc(text)}</div>`;
    box.appendChild(el); setBusy(true);
    let r;
    try { r = await talkTurn({ scene: t.id, lines: [...lines, { me: true, text }], words }); if (!r?.reply) throw new Error('No answer came back. Try again in a moment.'); }
    catch (e) {
      if (gone) return;
      // A conversation the server doesn't know yet (its helper hasn't been updated since this scene was added).
      const unknown = e.status === 400 && /unknown conversation/i.test(e.message || '');
      setBusy(false); el.remove(); error(!navigator.onLine ? "You're offline. Reconnect and send it again."
        : unknown ? `This conversation isn't switched on yet.${nodeId ? ' You can skip it on the path for now.' : ''}` : e.message);
      return; // the text is still in the box
    }
    if (gone) return;
    input.value = ''; grow(); setBusy(false);
    mine++; if (heard) { spoke++; heard = false; }
    lines.push({ me: true, text }, { me: false, text: r.reply });
    el.querySelector('.tm-b').textContent = r.you || text;
    if (r.better) {
      said.push({ key: lineKey(r.better), si: r.better, en: r.better_en });
      const fix = document.createElement('div'); fix.className = 'tm-fix';
      fix.innerHTML = `<b>Better:</b> <span lang="${L()}">${esc(r.better)}</span>${ro(r.better) ? `<div class="ro">${esc(ro(r.better))}</div>` : ''}${r.note ? `<div class="tm-note">${esc(r.note)}</div>` : ''}`;
      el.appendChild(fix);
    } else { clean++; el.classList.add('good'); }
    const fresh = (r.goals || []).filter(g => !met.has(g));
    fresh.forEach(g => { met.add(g); host.querySelector(`.talk-goals [data-g="${g}"]`)?.classList.add('done'); });
    if (fresh.length) { sfx.correct(); toast(`Done: ${esc(t.goals[fresh[0] - 1])}`, { icon: ICONS.check, ms: 1800 }); }
    hint = r.hint ? { si: r.hint, en: r.hint_en } : null;
    const play = voiced(r.reply);
    theirs(r.reply, r.gloss || [], r.reply_en, play); play();
    $('.finish').hidden = false;
    if (r.over || mine >= MAX_MINE) { over = true; $('.talk-in').hidden = true; $('.talk-end').hidden = false; }
    else if (matchMedia('(hover: hover)').matches) input.focus();
  }

  function grow() { input.style.height = 'auto'; input.style.height = Math.min(110, input.scrollHeight + 4) + 'px'; }
  input.addEventListener('input', () => { send.disabled = busy || !input.value.trim(); grow(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); } });
  send.addEventListener('click', () => submit());
  $('.idea').addEventListener('click', () => {
    const h = hint || { si: 'Салом!', en: 'Hello!' }, el = $('.talk-hint');
    el.innerHTML = `<b lang="${L()}">${esc(h.si)}</b> <span>${esc(h.en)}</span>`; el.hidden = !el.hidden; toEnd();
  });

  // ---- speaking: what the recognizer heard goes in the box, so you can fix it before sending
  const stopRec = () => { clearTimeout(recTimer); if (rec?.state === 'recording') rec.stop(); };
  const freeMic = () => { stream?.getTracks().forEach(x => x.stop()); stream = null; };
  mic.addEventListener('click', async () => {
    if (rec?.state === 'recording') return stopRec();
    error('');
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return error("This browser can't record. Type your line instead.");
    audio.stop(); unlock();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch { return error('Katha can’t use the microphone. Allow it in your browser’s settings, or type your line.'); }
    if (gone) return freeMic();
    const chunks = [];
    rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
    rec.onstop = async () => {
      freeMic(); mic.classList.remove('rec'); mic.setAttribute('aria-label', 'Speak');
      if (gone) return;
      mic.disabled = send.disabled = input.disabled = true; input.placeholder = 'Listening back…';
      let text = '', bad = '';
      try { text = await hear(new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); if (!text) bad = "I didn't catch that. Try again, a little closer to the microphone."; }
      catch (e) { bad = e.message; }
      if (gone) return;
      input.placeholder = "In Uzbek"; mic.disabled = input.disabled = false;
      if (text) { input.value = text; grow(); heard = true; }
      send.disabled = !input.value.trim(); error(bad);
    };
    rec.start(); mic.classList.add('rec'); mic.setAttribute('aria-label', 'Stop');
    recTimer = setTimeout(stopRec, 9000);
  });

  function cleanup() { gone = true; stopRec(); freeMic(); hideHint(); audio.stop(); urls.forEach(u => URL.revokeObjectURL(u)); }
  function finish() {
    cleanup();
    const xp = Math.min(20, 5 + mine + met.size * 2);
    onComplete({ kind: nodeId ? 'talk' : 'practice', nodeId, title: t.title, xp, bonus: 0, perfect: false, accuracy: mine ? Math.round((clean / mine) * 100) : 0, maxCombo: 0, ms: Date.now() - start, listen: 0, spoke,
      items: {}, letters: {}, missed: said.map(s => s.key), said, hits: [],
      resTitle: met.size === t.goals.length ? 'You did it all!' : 'Good conversation!', resSub: `${met.size} of ${t.goals.length} goals${said.length ? `. ${plural(said.length, 'correction')} saved to My mistakes` : ''}.` });
  }
  $('.finish').addEventListener('click', () => { if (!busy) finish(); });
  $('.talk-end').addEventListener('click', finish);
  $('.quit').addEventListener('click', async () => {
    if (mine && !over) {
      const v = await modal({ art: mascot('sad', 100), title: 'Leave the conversation?', body: '<p>Finish instead to keep your XP and corrections.</p>',
        buttons: [{ label: 'Keep talking', value: '', cls: 'primary' }, { label: 'Finish', value: 'finish' }, { label: 'Leave', value: 'quit', cls: 'ghost danger' }], dismiss: '' });
      if (v === 'finish') return finish();
      if (v !== 'quit') return;
    }
    cleanup(); onQuit();
  });
  $('.begin').addEventListener('click', () => {
    unlock();
    $('.talk-start').remove(); $('.talk-in').hidden = false; $('.talk-hero').classList.add('small');
    theirs(open.si, open.g, open.en, () => audio.play(open.si, { voice: sp.voice }));
    audio.play(open.si, { voice: sp.voice });
  });
  return { cleanup };
}
