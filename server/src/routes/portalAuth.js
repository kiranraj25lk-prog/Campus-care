import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const VTU_USN_REGEX = /^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;
const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getSupabaseClients() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !serviceKey || !anonKey) {
    return null;
  }

  const adminClient = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const authClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  return { adminClient, authClient };
}

function getRateKey(usn, req) {
  const ip =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  return `${usn}:${ip}`;
}

function isRateLimited(key) {
  const entry = failedAttempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    failedAttempts.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailure(key) {
  const now = Date.now();
  const entry = failedAttempts.get(key) || { count: 0, resetAt: now + WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + WINDOW_MS;
  }
  entry.count += 1;
  failedAttempts.set(key, entry);
}

router.post('/student-login', async (req, res) => {
  const rawUsn = String(req.body?.usn || '').trim().toUpperCase();
  const password = String(req.body?.password || '');

  if (!VTU_USN_REGEX.test(rawUsn) || !password) {
    await sleep(350);
    return res.status(401).json({ error: 'Invalid USN or password.' });
  }

  const rateKey = getRateKey(rawUsn, req);
  if (isRateLimited(rateKey)) {
    return res.status(429).json({
      error: 'Too many failed login attempts. Please try again in 15 minutes.'
    });
  }

  const clients = getSupabaseClients();
  if (!clients) {
    return res.status(503).json({
      error: 'Authentication service is not configured. Missing SUPABASE_SERVICE_ROLE_KEY.'
    });
  }

  const { adminClient, authClient } = clients;

  try {
    // 1. Look up profile by USN server-side (never expose email to browser)
    const { data: profile, error: profErr } = await adminClient
      .from('profiles')
      .select('id, role, is_active, must_change_password')
      .eq('usn', rawUsn)
      .maybeSingle();

    if (profErr || !profile) {
      recordFailure(rateKey);
      await sleep(350);
      return res.status(401).json({ error: 'Invalid USN or password.' });
    }

    // 2. Fetch auth user email server-side
    const { data: authUserRes, error: userErr } = await adminClient.auth.admin.getUserById(profile.id);
    const email = authUserRes?.user?.email;

    if (userErr || !email) {
      recordFailure(rateKey);
      await sleep(350);
      return res.status(401).json({ error: 'Invalid USN or password.' });
    }

    // 3. Authenticate password via Supabase Auth
    const { data: signInData, error: signInErr } = await authClient.auth.signInWithPassword({
      email,
      password
    });

    if (signInErr || !signInData?.session) {
      recordFailure(rateKey);
      await sleep(350);
      return res.status(401).json({ error: 'Invalid USN or password.' });
    }

    // 4. Enforce student role & active status AFTER password verification
    const normalizedRole = String(profile.role || '').trim().toLowerCase();
    if (normalizedRole !== 'student') {
      return res.status(403).json({
        error: 'This account is not a student account. Please use the admin login.'
      });
    }

    if (profile.is_active === false) {
      return res.status(403).json({
        error: 'Your student account has been deactivated. Please contact the administrator.'
      });
    }

    failedAttempts.delete(rateKey);

    // Return ONLY session tokens + must_change_password flag (never email)
    return res.json({
      access_token: signInData.session.access_token,
      refresh_token: signInData.session.refresh_token,
      must_change_password: Boolean(profile.must_change_password)
    });
  } catch (err) {
    console.error('Student USN login error:', err.message);
    await sleep(350);
    return res.status(401).json({ error: 'Invalid USN or password.' });
  }
});

export default router;
