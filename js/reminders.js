// Daily streak reminder. This device asks its push service for an address, saves it in Supabase with a local
// hour, and the "remind" function (supabase/functions/remind) sends one notification a day if you haven't practiced.
import { storage } from './store.js';
import * as sync from './sync.js';
import { isIOS, isStandalone } from './install.js';

const KEY = 'katha.reminder'; // this device only: { on, hour }
let pref = {};
try { pref = JSON.parse(storage.get(KEY) || '{}') || {}; } catch {}
let serverKey = null;
const keep = (p) => { pref = { ...pref, ...p }; storage.set(KEY, JSON.stringify(pref)); };

export const isOn = () => !!pref.on && typeof Notification !== 'undefined' && Notification.permission === 'granted';
export const hour = () => (Number.isInteger(pref.hour) ? pref.hour : 19);
const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

// What stands between this device and a reminder? '' means nothing.
export function blocker() {
  if (!sync.configured() || window.KATHA_PREVIEW) return 'unavailable';
  if (isIOS && !isStandalone()) return 'install';
  if (!supported()) return 'unsupported';
  if (!sync.user()) return 'signin';
  if (Notification.permission === 'denied') return 'denied';
  return '';
}
// The server's public key. Null until the "remind" function has been deployed, and the setting stays hidden.
export async function ready() {
  if (!serverKey) { try { serverKey = (await sync.reminderKey()) || null; } catch { serverKey = null; } }
  return !!serverKey;
}

const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function subscription() {
  const reg = await navigator.serviceWorker.ready;
  const old = await reg.pushManager.getSubscription();
  if (old) return old;
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(serverKey) });
}
async function register() {
  const j = (await subscription()).toJSON();
  await sync.saveReminder({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, remind_hour: hour() });
}

// Call straight from a tap: iPhones only show the permission question then.
export async function turnOn() {
  const answer = await Notification.requestPermission();
  if (answer !== 'granted') return answer;
  if (!(await ready())) throw new Error('Reminders aren’t available right now.');
  await register();
  keep({ on: true });
  return 'granted';
}
export async function turnOff() {
  keep({ on: false });
  if (!supported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  try { await sync.deleteReminder(sub.endpoint); } finally { await sub.unsubscribe().catch(() => {}); }
}
export async function setHour(h) { keep({ hour: h }); if (isOn()) await register(); }
// On every start: keeps the time zone right when you travel, and renews an address the phone has replaced.
export async function refresh() {
  if (!isOn() || blocker() || !navigator.onLine) return;
  try { if (await ready()) await register(); } catch (e) { console.warn('reminder refresh failed', e); }
}
