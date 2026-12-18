import bcrypt from 'bcryptjs';
import { db, initDatabase } from '../db/index.js';
import { formatDDMMYYYY } from '../utils/date.js';

/**
 * One-time safe migration/seed script to ensure an admin account has role = 'admin'.
 * Reads ADMIN_EMAIL (and optional ADMIN_PASSWORD, ADMIN_NAME) from environment variables.
 * Never hardcodes credentials in source code.
 */
initDatabase();

const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || '';
const adminName = (process.env.ADMIN_NAME || 'Administrator').trim();

if (!adminEmail) {
  console.error('Error: ADMIN_EMAIL environment variable is required.');
  process.exit(1);
}

const existing = db.prepare('SELECT id, email, role FROM users WHERE LOWER(email) = ?').get(adminEmail);

if (existing) {
  db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(existing.id);
  console.log(`Updated user id=${existing.id} (${existing.email}) from role='${existing.role}' to role='admin'.`);
} else {
  if (!adminPassword || adminPassword.length < 6) {
    console.error('User not found and ADMIN_PASSWORD (min 6 chars) was not provided to create one.');
    process.exit(1);
  }
  const password_hash = bcrypt.hashSync(adminPassword, bcrypt.genSaltSync(10));
  const res = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, branch, semester, created_at)
       VALUES (?, ?, ?, 'admin', 'Administration', 'Staff', ?)`
    )
    .run(adminName, adminEmail, password_hash, formatDDMMYYYY());
  console.log(`Created admin user id=${res.lastInsertRowid} (${adminEmail}) with role='admin'.`);
}
