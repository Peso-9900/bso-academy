import { toast } from './ui.js';
export function initNet() {
  let bar = null, last = 0;
  const show = () => { if (bar) return; bar = document.createElement('div'); bar.id = 'netbar'; bar.setAttribute('role', 'status'); bar.innerHTML = '<svg class="eic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.500 16a5 5 0 017 0M12 20h.01M3 3l18 18"/></svg><span>النت قطع. اللي بتكتبه مش بيتبعت لحد ما يرجع.</span>'; document.body.appendChild(bar); };
  const hide = () => { if (!bar) return; bar.remove(); bar = null; toast('النت رجع ✓'); };
  addEventListener('offline', show); addEventListener('online', hide);
  if (!navigator.onLine) show();
  addEventListener('cb-neterr', (e) => {
    if (Date.now() - last < 4000) return; last = Date.now();
    toast(e.detail && e.detail.write ? 'الاتصال ضعيف والإرسال ماتأكدش. اتأكد إنه اتسلّم قبل ما تعيد.' : 'الاتصال ضعيف، جرّب تاني بعد شوية.', true);
  });
}
