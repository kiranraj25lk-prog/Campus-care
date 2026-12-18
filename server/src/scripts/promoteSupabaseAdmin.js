import { createClient } from '@supabase/supabase-js';

/**
 * One-time safe admin promotion script for Supabase public.profiles.
 * Reads SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_EMAIL from env vars.
 * Never commit or hardcode secret keys.
 *
 * Usage:
 *   SUPABASE_URL="https://<ref>.supabase.co" \
 *   SUPABASE_SERVICE_ROLE_KEY="<your-secret-or-service-role-key>" \
 *   ADMIN_EMAIL="admin@college.edu" \
 *   node server/src/scripts/promoteSupabaseAdmin.js
 */
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

if (!supabaseUrl || !serviceKey || !adminEmail) {
  console.error(
    'Missing required env vars: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_EMAIL.'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function run() {
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000
  });
  if (listErr) throw listErr;

  const targetUser = (listData?.users || []).find(
    (u) => (u.email || '').trim().toLowerCase() === adminEmail
  );

  if (!targetUser) {
    console.error(`No Supabase Auth user found with email: ${adminEmail}`);
    process.exit(1);
  }

  const fullName =
    targetUser.user_metadata?.full_name || targetUser.email.split('@')[0] || 'Admin';

  const { error: upsertErr } = await supabase
    .from('profiles')
    .upsert({ id: targetUser.id, full_name: fullName, role: 'admin' }, { onConflict: 'id' });

  if (upsertErr) throw upsertErr;

  console.log(`Promoted ${adminEmail} (id=${targetUser.id}) to role='admin' in public.profiles.`);
}

run().catch((err) => {
  console.error('Failed to promote admin:', err.message || err);
  process.exit(1);
});
