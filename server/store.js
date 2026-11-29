import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { collections } from '../shared/admin-schema.js';
import { projects, services, blogs, personalInfo } from '../src/data/portfolioData.js';

export function openStore(file) {
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS records (
      collection TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL,
      version INTEGER NOT NULL DEFAULT 1, updated TEXT NOT NULL,
      PRIMARY KEY(collection, id)
    );
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
      created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS roles (name TEXT PRIMARY KEY, permissions TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      csrf TEXT NOT NULL, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS audit (
      id INTEGER PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL,
      resource TEXT NOT NULL, created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS errors (id INTEGER PRIMARY KEY, code TEXT NOT NULL, message TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL,
      size INTEGER NOT NULL, folder TEXT NOT NULL DEFAULT '', alt TEXT NOT NULL DEFAULT '',
      bytes BLOB NOT NULL, created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS api_tokens (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, hash TEXT NOT NULL UNIQUE, prefix TEXT NOT NULL,
      permissions TEXT NOT NULL, created TEXT NOT NULL, last_used TEXT
    );
    CREATE TABLE IF NOT EXISTS analytics (
      id INTEGER PRIMARY KEY, path TEXT NOT NULL, referrer TEXT NOT NULL,
      device TEXT NOT NULL, session TEXT NOT NULL, created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS backups (id TEXT PRIMARY KEY, name TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  `);
  const transaction = (fn) => {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  };
  const record = (collection, data) => {
    const id = String(data.id || randomUUID());
    db.prepare('INSERT OR IGNORE INTO records VALUES (?,?,?,1,?)').run(collection, id, JSON.stringify({ ...data, id }), new Date().toISOString());
  };
  if (!db.prepare("SELECT 1 FROM meta WHERE key='seeded'").get()) {
    transaction(() => {
      const paths = [['Homepage', '/'], ['About Me', '/about'], ['Services', '/services'], ['Projects', '/projects'], ['Blog', '/blog'], ['Pricing', '/pricing'], ['Contact', '/contact']];
      paths.forEach(([title, slug]) => record('pages', { title, slug, status: 'Published', seoTitle: title + ' | Rehan Ayaz', metaDesc: '', content: '' }));
      projects.forEach(item => record('projects', { ...item, status: 'Published' }));
      services.forEach(item => record('services', { ...item, status: 'Published' }));
      blogs.forEach(item => record('blogs', { ...item, status: 'Published' }));
      record('team', { name: personalInfo.name, email: personalInfo.email, designation: personalInfo.title, status: 'Active' });
      const roleInsert = db.prepare('INSERT OR IGNORE INTO roles VALUES (?,?)');
      roleInsert.run('Administrator', JSON.stringify(['*']));
      roleInsert.run('Editor', JSON.stringify(['content', 'media', 'seo', 'leads']));
      roleInsert.run('Viewer', JSON.stringify([]));
      const settings = {
        general: { siteName: 'Rehan Ayaz', siteUrl: 'https://rehanayaz.com', adminEmail: personalInfo.email || '', contactPhone: personalInfo.phone || '', timezone: 'Asia/Karachi' },
        theme: { mode: 'dark', accent: '#42c4ad', density: 'comfortable' },
        header: { brandName: 'Rehan Ayaz', logo: '', contactLabel: 'Get In Touch', contactUrl: '/contact' },
        footer: { description: '', copyright: 'Rehan Ayaz', links: [] },
        email: { host: '', port: 587, username: '', from: '', encryption: 'STARTTLS', notes: '' },
        tracking: { analyticsId: '', tagManagerId: '', pixelId: '', consent: 'Required' },
        notificationPreferences: { leadAlerts: 'Enabled', contentAlerts: 'Enabled', securityAlerts: 'Enabled' },
      };
      for (const [key, data] of Object.entries(settings)) db.prepare('INSERT OR IGNORE INTO settings VALUES (?,?,1)').run(key, JSON.stringify(data));
      db.prepare("INSERT INTO meta VALUES ('seeded','1')").run();
    });
  }
  return { db, transaction, file: resolve(file), record };
}

export function decodeRecord(row) {
  return { ...JSON.parse(row.data), id: row.id, version: row.version, updated: row.updated };
}

export function validateRecord(collection, input, partial = false) {
  const definition = collections[collection];
  if (!definition) throw Object.assign(new Error('Unknown collection.'), { status: 404 });
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Object.assign(new Error('A record object is required.'), { status: 400 });
  for (const field of definition.fields) {
    const value = input[field.key];
    if (field.required && !partial && (value === undefined || String(value).trim() === '')) throw Object.assign(new Error(field.label + ' is required.'), { status: 400 });
    if (value === undefined || value === '') continue;
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw Object.assign(new Error('Enter a valid email address.'), { status: 400 });
    if (field.type === 'json' && (value === null || typeof value !== 'object')) throw Object.assign(new Error(field.label + ' must be valid structured JSON.'), { status: 400 });
    if (field.type === 'select' && !field.options.includes(String(value))) throw Object.assign(new Error('Invalid ' + field.label.toLowerCase() + '.'), { status: 400 });
    if (field.type === 'number' && (!Number.isFinite(Number(value)) || Number(value) < 0)) throw Object.assign(new Error(field.label + ' must be a positive number or zero.'), { status: 400 });
  }
  if (collection === 'redirects' && (!/^\/(?!\/)/.test(input.source || '') || !/^\/(?!\/)/.test(input.target || '') || input.source === input.target || input.source.startsWith('/admin') || input.source.startsWith('/api'))) {
    throw Object.assign(new Error('Use different local source and destination paths outside admin and API routes.'), { status: 400 });
  }
  return input;
}
