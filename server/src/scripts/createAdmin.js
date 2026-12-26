import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

/**
 * Creates or promotes an Admin account in Supabase using environment variables.
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... ADMIN_EMAIL=admin@gmail.com ADMIN_PASSWORD=... node src/scripts/createAdmin.js
 */
async function main() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Campus Administrator';

  if (!supabaseUrl || !serviceKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    process.exit(1);
  }
  if (!adminEmail || !adminEmail.endsWith('@gmail.com')) {
    console.error('ADMIN_EMAIL must be a valid @gmail.com address.');
    process.exit(1);
  }

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  // Check if user already exists
  const { data: listData, error: listErr } = await adminClient.auth.admin.listUsers();
  if (listErr) throw listErr;

  let user = (listData?.users || []).find((u) => String(u.email || '').toLowerCase() === adminEmail);

  if (!user) {
    if (!adminPassword || adminPassword.length < 6) {
      console.error('ADMIN_PASSWORD (min 6 chars) is required to create a new admin user.');
      process.exit(1);
    }
    const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: adminName }
    });
    if (createErr) throw createErr;
    user = created.user;
    console.log(`Created auth user for ${adminEmail} (${user.id}).`);
  } else {
    console.log(`Found existing auth user for ${adminEmail} (${user.id}). Promoting to admin...`);
  }

  const { error: profErr } = await adminClient.from('profiles').upsert(
    {
      id: user.id,
      full_name: adminName,
      email: adminEmail,
      role: 'admin',
      is_active: true,
      must_change_password: false
    },
    { onConflict: 'id' }
  );

  if (profErr) throw profErr;
  console.log(`Success: ${adminEmail} now has role = 'admin' in public.profiles.`);
}

main().catch((err) => {
  console.error('Admin creation failed:', err.message);
  process.exit(1);
});
