import express from 'express';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();
const VTU_USN_REGEX = /^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;

function getAdminClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function generateTempPassword() {
  // Cryptographically random temporary password (never derived from USN)
  return `Cc#${crypto.randomBytes(6).toString('base64url')}9`;
}

async function requireVerifiedAdmin(req, res, next) {
  const adminClient = getAdminClient();
  if (!adminClient) {
    return res.status(503).json({
      error: 'Server missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_URL.'
    });
  }

  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const { data: userRes, error: authErr } = await adminClient.auth.getUser(token);
    if (authErr || !userRes?.user) {
      return res.status(401).json({ error: 'Invalid or expired session.' });
    }

    const { data: profile, error: profErr } = await adminClient
      .from('profiles')
      .select('role, is_active')
      .eq('id', userRes.user.id)
      .maybeSingle();

    const role = String(profile?.role || '').trim().toLowerCase();
    if (profErr || role !== 'admin' || profile?.is_active === false) {
      return res.status(403).json({ error: 'Administrator access required.' });
    }

    req.adminClient = adminClient;
    req.adminUser = userRes.user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Authentication verification failed.' });
  }
}

router.use(requireVerifiedAdmin);

// List all students
router.get('/students', async (req, res) => {
  try {
    const { data, error } = await req.adminClient
      .from('profiles')
      .select('id, full_name, usn, email, branch, semester, role, is_active, must_change_password, created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return res.json({ students: data || [] });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch students.' });
  }
});

// Create one student or bulk CSV import
router.post('/students', async (req, res) => {
  const rows = Array.isArray(req.body?.students) ? req.body.students : [req.body];
  const created = [];
  const errors = [];

  for (const raw of rows) {
    const name = String(raw?.name || '').trim();
    const usn = String(raw?.usn || '').trim().toUpperCase();
    const email = String(raw?.email || '').trim().toLowerCase();
    const branch = String(raw?.branch || '').trim();
    const semester = String(raw?.semester || '').trim();
    const providedPass = String(raw?.temporaryPassword || '').trim();

    if (!name || !usn || !email) {
      errors.push({ usn: usn || 'N/A', email: email || 'N/A', error: 'Name, USN, and Email are required.' });
      continue;
    }
    if (!VTU_USN_REGEX.test(usn)) {
      errors.push({ usn, email, error: 'Invalid VTU USN format (expected e.g. 4YG24CS086).' });
      continue;
    }
    if (providedPass && providedPass.toUpperCase() === usn) {
      errors.push({ usn, email, error: 'Temporary password cannot be the same as the USN.' });
      continue;
    }

    const tempPassword = providedPass && providedPass.length >= 6 ? providedPass : generateTempPassword();

    try {
      const { data: userCreated, error: createErr } = await req.adminClient.auth.admin.createUser({
        email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: { full_name: name }
      });

      if (createErr) throw createErr;

      const { error: profErr } = await req.adminClient.from('profiles').upsert(
        {
          id: userCreated.user.id,
          full_name: name,
          email,
          usn,
          branch,
          semester,
          role: 'student',
          must_change_password: true,
          is_active: true
        },
        { onConflict: 'id' }
      );

      if (profErr) {
        await req.adminClient.auth.admin.deleteUser(userCreated.user.id);
        throw profErr;
      }

      created.push({
        id: userCreated.user.id,
        name,
        usn,
        email,
        branch,
        semester,
        temporaryPassword: tempPassword
      });
    } catch (err) {
      errors.push({ usn, email, error: err.message || 'Failed to create student.' });
    }
  }

  return res.status(created.length ? 201 : 400).json({ created, errors });
});

// Reset a student's password and require change on next login
router.patch('/students/:id/reset-password', async (req, res) => {
  const { id } = req.params;
  const newTempPassword = generateTempPassword();

  try {
    const { error: authErr } = await req.adminClient.auth.admin.updateUserById(id, {
      password: newTempPassword
    });
    if (authErr) throw authErr;

    const { error: profErr } = await req.adminClient
      .from('profiles')
      .update({ must_change_password: true })
      .eq('id', id)
      .eq('role', 'student');

    if (profErr) throw profErr;
    return res.json({ temporaryPassword: newTempPassword });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to reset student password.' });
  }
});

// Activate or deactivate a student account
router.patch('/students/:id/toggle-active', async (req, res) => {
  const { id } = req.params;
  const isActive = Boolean(req.body?.is_active);

  try {
    const { error: authErr } = await req.adminClient.auth.admin.updateUserById(id, {
      ban_duration: isActive ? 'none' : '876000h'
    });
    if (authErr) throw authErr;

    const { error: profErr } = await req.adminClient
      .from('profiles')
      .update({ is_active: isActive })
      .eq('id', id)
      .eq('role', 'student');

    if (profErr) throw profErr;
    return res.json({ is_active: isActive });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update student status.' });
  }
});

// Create another administrator (admin-only)
router.post('/admins', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!name || !email.endsWith('@gmail.com') || password.length < 6) {
    return res.status(400).json({
      error: 'Valid name, @gmail.com email, and password (min 6 chars) are required.'
    });
  }

  try {
    const { data: created, error: createErr } = await req.adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: name }
    });
    if (createErr) throw createErr;

    const { error: profErr } = await req.adminClient.from('profiles').upsert(
      {
        id: created.user.id,
        full_name: name,
        email,
        role: 'admin',
        is_active: true,
        must_change_password: false
      },
      { onConflict: 'id' }
    );
    if (profErr) throw profErr;

    return res.status(201).json({ id: created.user.id, name, email, role: 'admin' });
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create administrator.' });
  }
});

export default router;
