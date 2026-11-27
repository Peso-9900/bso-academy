import { createClient } from '@supabase/supabase-js';
export const SUPABASE_URL = 'https://hurtvjvzccwdryvpzafq.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1cnR2anZ6Y2N3ZHJ5dnB6YWZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MTU0NDQsImV4cCI6MjExMTM5MTQ0NH0.1mK5yNZeO8BxyrDua_zzmbtoifSkqDEBcoXFKwhP988';
export const sb = createClient(SUPABASE_URL, ANON, { auth: { persistSession: true, autoRefreshToken: true } });
