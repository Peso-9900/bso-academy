import { createClient } from '@supabase/supabase-js';
export const SUPABASE_URL = 'https://hurtvjvzccwdryvpzafq.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1cnR2anZ6Y2N3ZHJ5dnB6YWZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MTU0NDQsImV4cCI6MjExMTM5MTQ0NH0.1mK5yNZeO8BxyrDua_zzmbtoifSkqDEBcoXFKwhP988';
const READS = /rpc\/(student_login|student_data|student_news|student_payments|student_chat_get|student_showcase|student_forum|public_info|public_pay|public_showcase)\b/;
const sl = (ms) => new Promise((r) => setTimeout(r, ms));
async function netFetch(url, opt) {
  const u = String(url && url.url || url); const read = READS.test(u) || (opt && opt.method === 'GET') || !opt || !opt.method;
  for (let i = 0; ; i++) {
    try { return await fetch(url, opt); } catch (e) {
      if (read && i < 2) { await sl(900 * (i + 1)); continue; }
      window.dispatchEvent(new CustomEvent('cb-neterr', { detail: { write: !read } })); throw e;
    }
  }
}
export const sb = createClient(SUPABASE_URL, ANON, { global: { fetch: netFetch }, auth: { persistSession: true, autoRefreshToken: true } });
