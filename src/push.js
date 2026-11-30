import { sb } from './supabase.js';
import { toast } from './ui.js';
const VAPID = 'BJ1bXH-o02pwd1YSxnIafSK3GQanLuaL_4lJRXTG-jsrJCm2u-pJYBYALb7-Wr6-BiF7mnNd7yykxtjxtuqClSk';
const u8 = (b) => { const p = '='.repeat((4 - (b.length % 4)) % 4); const r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const okAPI = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const ic = '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.700 21a2 2 0 01-3.400 0"/></svg>';
export async function pushState() {
  if (isIOS && !standalone()) return 'ios-install';
  if (!okAPI()) return 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  if (Notification.permission !== 'granted') return 'off';
  try { const reg = await navigator.serviceWorker.ready; return (await reg.pushManager.getSubscription()) ? 'on' : 'off'; } catch { return 'off'; }
}
async function save(tok, sub) { const j = sub.toJSON(); const { error } = await sb.rpc('student_push_save', { p_token: tok, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }); return !error; }
export async function enablePush(tok) {
  try {
    const perm = await Notification.requestPermission(); if (perm !== 'granted') return 'denied';
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(VAPID) }));
    return (await save(tok, sub)) ? 'on' : 'off';
  } catch { return 'off'; }
}
export async function disablePush(tok) { try { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); if (s) { await sb.rpc('student_push_remove', { p_token: tok, p_endpoint: s.endpoint }); await s.unsubscribe(); } } catch { /* ignore */ } }
export async function resync(tok) { try { if (Notification.permission === 'granted') { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); if (s) await save(tok, s); } } catch { /* ignore */ } }
export async function pushCard(tok) {
  const s = await pushState();
  if (s === 'unsupported' || s === 'on') return '';
  const body = { 'ios-install': 'على الآيفون لازم تضيف الموقع للشاشة الرئيسية الأول (مشاركة ← إضافة إلى الشاشة الرئيسية)، وبعدين افتحه من الأيقونة وفعّل الإشعارات.', denied: 'الإشعارات مقفولة من إعدادات المتصفح. افتح إعدادات الموقع واسمح بالإشعارات.', off: 'يوصلك إشعار على موبايلك أول ما كويز أو تاسك أو محتوى جديد يتضاف، حتى والموقع مقفول.' }[s];
  return `<div class="qnote pushnote" data-noic><h3>${ic} فعّل الإشعارات</h3><p>${body}</p>${s === 'off' ? '<button type="button" class="btn btn--sm" data-pushon>فعّل الإشعارات</button>' : ''}</div>`;
}
export function bindPush(root, tok, again) {
  root.querySelector('[data-pushon]')?.addEventListener('click', async (e) => { e.target.disabled = true; const r = await enablePush(tok); toast(r === 'on' ? 'الإشعارات اتفعلت ✓' : r === 'denied' ? 'ماسمحتش بالإشعارات' : 'حصلت مشكلة، جرّب تاني', r !== 'on'); again(); });
}
export async function notifyStudents(p) {
  try { const { data, error } = await sb.functions.invoke('push-send', { body: p }); if (error) return; toast(data && data.sent ? 'اتبعت إشعار لـ ' + data.sent + ' طالب' : 'الطلاب اللي فعّلوا الإشعارات: ' + (data ? data.total : 0)); } catch { /* push is best effort */ }
}
