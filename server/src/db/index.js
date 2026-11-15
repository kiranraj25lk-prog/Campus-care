import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DB_PATH, UPLOAD_DIR, IS_VERCEL } from '../config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure directories exist
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// If running in Vercel serverless and /tmp DB doesn't exist yet, copy bundled SQLite
if (IS_VERCEL && !fs.existsSync(DB_PATH)) {
  const candidatePaths = [
    path.resolve(__dirname, '../../campuscare.sqlite'),
    path.resolve(__dirname, '../campuscare.sqlite'),
    path.resolve(process.cwd(), 'server/campuscare.sqlite'),
    path.resolve(process.cwd(), 'campuscare.sqlite'),
    path.resolve('/var/task/server/campuscare.sqlite'),
    path.resolve('/var/task/campuscare.sqlite')
  ];
  for (const candidate of candidatePaths) {
    if (fs.existsSync(candidate)) {
      try {
        fs.copyFileSync(candidate, DB_PATH);
        console.log(`[CampusCare DB] Initialized /tmp database from ${candidate}`);
        break;
      } catch (e) {
        console.warn(`[CampusCare DB] Could not copy from ${candidate}:`, e.message);
      }
    }
  }
}

const rawDb = new DatabaseSync(DB_PATH);

const normalize = (arg) => (arg === undefined ? null : arg);

export const db = {
  raw: rawDb,
  exec(sql) {
    return rawDb.exec(sql);
  },
  pragma(sql) {
    return rawDb.exec(`PRAGMA ${sql}`);
  },
  prepare(sql) {
    const stmt = rawDb.prepare(sql);
    return {
      run(...args) {
        const res = stmt.run(...args.map(normalize));
        return {
          ...res,
          lastInsertRowid: Number(res.lastInsertRowid),
          changes: Number(res.changes)
        };
      },
      get(...args) {
        return stmt.get(...args.map(normalize));
      },
      all(...args) {
        return stmt.all(...args.map(normalize));
      }
    };
  },
  close() {
    return rawDb.close();
  }
};

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  // 1. Base Users Table (supporting student, staff, admin)
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'staff', 'admin')),
      branch TEXT,
      semester TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Migrate users table if role check constraint is missing 'staff'
  try {
    const userSqlRow = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get();
    if (userSqlRow && userSqlRow.sql && !userSqlRow.sql.includes("'staff'")) {
      console.log('[CampusCare DB] Updating users table constraint to include staff...');
      db.exec('PRAGMA foreign_keys = OFF;');
      db.exec(`
        CREATE TABLE users_new (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL CHECK(role IN ('student', 'staff', 'admin')),
          branch TEXT,
          semester TEXT,
          created_at TEXT NOT NULL
        );
        INSERT INTO users_new SELECT * FROM users;
        DROP TABLE users;
        ALTER TABLE users_new RENAME TO users;
      `);
      db.exec('PRAGMA foreign_keys = ON;');
    }
  } catch (migErr) {
    console.warn('[CampusCare DB] User schema check notice:', migErr.message);
  }

  // 2. Departments Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      head_name TEXT,
      contact_email TEXT
    );
  `);

  // 3. Complaints Table (supporting Pending, In Progress, Resolved, Escalated + assigned_to, anonymous, feedback)
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      image_path TEXT,
      priority TEXT NOT NULL CHECK(priority IN ('Low', 'Medium', 'High')),
      status TEXT NOT NULL CHECK(status IN ('Pending', 'In Progress', 'Resolved', 'Escalated')),
      department_id INTEGER,
      admin_remarks TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      assigned_to TEXT,
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      feedback_rating INTEGER,
      feedback_comment TEXT,
      feedback_submitted_at TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(department_id) REFERENCES departments(id) ON DELETE SET NULL
    );
  `);

  // Migrate complaints table if status check constraint is missing 'Escalated' or new columns
  try {
    const complaintSqlRow = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='complaints'").get();
    if (complaintSqlRow && complaintSqlRow.sql && (!complaintSqlRow.sql.includes("'Escalated'") || !complaintSqlRow.sql.includes('assigned_to'))) {
      console.log('[CampusCare DB] Updating complaints schema for Escalated status and feature columns...');
      db.exec('PRAGMA foreign_keys = OFF;');
      db.exec(`
        CREATE TABLE complaints_new (
          id TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL,
          image_path TEXT,
          priority TEXT NOT NULL CHECK(priority IN ('Low', 'Medium', 'High')),
          status TEXT NOT NULL CHECK(status IN ('Pending', 'In Progress', 'Resolved', 'Escalated')),
          department_id INTEGER,
          admin_remarks TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          assigned_to TEXT,
          is_anonymous INTEGER NOT NULL DEFAULT 0,
          feedback_rating INTEGER,
          feedback_comment TEXT,
          feedback_submitted_at TEXT,
          FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY(department_id) REFERENCES departments(id) ON DELETE SET NULL
        );
        INSERT INTO complaints_new (id, user_id, title, category, description, image_path, priority, status, department_id, admin_remarks, created_at, updated_at)
        SELECT id, user_id, title, category, description, image_path, priority, status, department_id, admin_remarks, created_at, updated_at FROM complaints;
        DROP TABLE complaints;
        ALTER TABLE complaints_new RENAME TO complaints;
      `);
      db.exec('PRAGMA foreign_keys = ON;');
    }
  } catch (migErr) {
    console.warn('[CampusCare DB] Complaints schema check notice:', migErr.message);
  }

  // 4. Notifications Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // 5. Complaint Attachments Table (Multiple images per complaint, up to 3)
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaint_attachments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_name TEXT,
      file_size INTEGER,
      created_at TEXT NOT NULL,
      FOREIGN KEY(complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    );
  `);

  // 6. Complaint History Log (Audit trail for status changes, escalations & reassignments)
  db.exec(`
    CREATE TABLE IF NOT EXISTS complaint_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id TEXT NOT NULL,
      action TEXT NOT NULL,
      from_status TEXT,
      to_status TEXT,
      remarks TEXT,
      actor_name TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
    );
  `);

  // Auto-seed demo data if database is empty (e.g., fresh serverless cold-start)
  try {
    const userRow = db.prepare('SELECT COUNT(*) as count FROM users').get();
    if (!userRow || userRow.count === 0) {
      console.log('[CampusCare DB] Fresh database detected. Auto-seeding initial accounts & complaints...');
      import('./seed.js').then(({ seed }) => {
        try {
          seed();
          console.log('[CampusCare DB] Initial demo data seeded successfully.');
        } catch (seedErr) {
          console.error('[CampusCare DB] Auto-seeding failed:', seedErr.message);
        }
      }).catch(err => {
        console.error('[CampusCare DB] Could not load seed module:', err.message);
      });
    }
  } catch (err) {
    console.error('[CampusCare DB] Error checking user count:', err.message);
  }
}

export function generateComplaintId() {
  const rows = db.prepare('SELECT id FROM complaints').all();
  let maxNum = 1000;
  for (const row of rows) {
    if (typeof row.id === 'string' && row.id.startsWith('C')) {
      const num = parseInt(row.id.substring(1), 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }
  return `C${maxNum + 1}`;
}
