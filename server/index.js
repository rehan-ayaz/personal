import http from 'node:http';
import { randomBytes, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backup } from 'node:sqlite';
import { openStore, decodeRecord, validateRecord } from './store.js';
import { installSiteContent, inquiryValues } from './site-content.js';
import { collections, settingsSchemas, permissions, collectionPermission } from '../shared/admin-schema.js';
import { createSearchConsole, publicSearchConsoleError } from '../supabase/functions/_shared/search-console.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.ADMIN_PORT || 3001);
const host = process.env.ADMIN_HOST || '127.0.0.1';
const store = openStore(resolve(process.env.ADMIN_DATABASE || resolve(root, 'server/data/admin.sqlite')));
const { db, transaction } = store;
const website = installSiteContent(db);
const searchConsole = createSearchConsole({ env: process.env, store: {
  read: () => db.prepare("SELECT value FROM meta WHERE key='search-console-connection'").get()?.value,
  write: value => db.prepare("INSERT INTO meta (key,value) VALUES ('search-console-connection',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(value),
} });
const inquiryAttempts = new Map();
const hash = value => createHash('sha256').update(value).digest('hex');
const derive = promisify(scrypt);
const failedLogins = new Map();
const started = Date.now();
const now = () => new Date().toISOString();
const fail = (message, status = 400) => Object.assign(new Error(message), { status });
const audit = (user, action, resource) => db.prepare('INSERT INTO audit(actor,action,resource,created) VALUES (?,?,?,?)').run(user.name, action, resource, now());
const safeUser = user => ({ id: user.id, name: user.name, email: user.email, role: user.role, active: Boolean(user.active) });

async function passwordHash(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 256) throw fail('Use a password with 12 to 256 characters.');
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt, 64);
  return salt + ':' + key.toString('hex');
}
async function passwordMatches(password, saved) {
  const [salt, key] = saved.split(':');
  const candidate = await derive(String(password).slice(0, 256), salt, 64);
  return timingSafeEqual(candidate, Buffer.from(key, 'hex'));
}
async function readBody(req, limit = 2 * 1024 * 1024, binary = false) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > limit) throw fail('The upload exceeds the allowed size.', 413);
    chunks.push(chunk);
  }
  const buffer = Buffer.concat(chunks);
  if (binary) return buffer;
  try { return buffer.length ? JSON.parse(buffer.toString('utf8')) : {}; }
  catch { throw fail('The request contains invalid JSON.'); }
}
function json(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(JSON.stringify(body));
}
function getSession(req) {
  const token = req.headers.cookie?.split(';').map(item => item.trim()).find(item => item.startsWith('ra_admin='))?.slice(9);
  if (!token) return null;
  return db.prepare('SELECT users.*, sessions.csrf, sessions.expires FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token=? AND sessions.expires>? AND users.active=1').get(hash(token), Date.now());
}
function getPermissions(user) {
  return JSON.parse(db.prepare('SELECT permissions FROM roles WHERE name=?').get(user.role)?.permissions || '[]');
}
function authorize(user, permission, write = false) {
  if (!user) throw fail('Please sign in.', 401);
  const scopes = getPermissions(user);
  if (permission && !scopes.includes('*') && !scopes.includes(permission)) throw fail('Your account cannot access this section.', 403);
  if (write && !scopes.includes('*') && user.role === 'Viewer') throw fail('This account has read-only access.', 403);
}
function issueSession(user, res) {
  const token = randomBytes(32).toString('hex');
  const csrf = randomBytes(24).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES (?,?,?,?)').run(hash(token), user.id, csrf, Date.now() + 8 * 60 * 60 * 1000);
  res.setHeader('Set-Cookie', 'ra_admin=' + token + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800' + (process.env.NODE_ENV === 'production' ? '; Secure' : ''));
  return csrf;
}
function rows(name) { return db.prepare('SELECT * FROM records WHERE collection=? ORDER BY updated DESC,id').all(name).map(decodeRecord); }
function requireVersion(req, row) {
  if (!row) throw fail('The record was not found.', 404);
  if (Number(req.headers['if-match']) !== row.version) throw fail('This record changed in another session. Reload it before saving.', 409);
}
function xml(value) { return String(value).replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]); }
const mimeTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.ico': 'image/x-icon' };

async function api(req, res, url) {
  const path = url.pathname.slice('/api/admin'.length);
  const method = req.method;
  const write = !['GET', 'HEAD'].includes(method);
  const origin = req.headers.origin;
  if (write && origin) {
    let allowed = false;
    if (process.env.ADMIN_ORIGIN && origin === process.env.ADMIN_ORIGIN) {
      allowed = true;
    } else {
      try {
        const u = new URL(origin);
        const h = u.hostname.replace(/^\[|\]$/g, '');
        if (
          h === 'localhost' ||
          h === '127.0.0.1' ||
          h === '::1' ||
          h === '0.0.0.0' ||
          h === host ||
          h.startsWith('192.168.') ||
          h.startsWith('10.') ||
          h.startsWith('172.') ||
          h.endsWith('.local')
        ) {
          allowed = true;
        }
      } catch (e) {
        allowed = false;
      }
    }
    if (!allowed) throw fail('Request origin is not allowed.', 403);
  }
  const user = getSession(req);
  if (path === '/search-console' || path.startsWith('/search-console/')) {
    try {
      if (path === '/search-console/callback' && method === 'GET') {
        const location = await searchConsole.callback(url.searchParams);
        res.writeHead(303, { Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
        return res.end();
      }
      authorize(user, 'seo');
      if (write && req.headers['x-csrf-token'] !== user.csrf) throw fail('The session token is invalid. Refresh the page.', 403);
      const action = path.slice('/search-console/'.length);
      if (method === 'GET' && action === 'status') {
        return json(res, 200, await searchConsole.dispatch(action, { manage: getPermissions(user).includes('*') }));
      }
      if (method === 'POST' && ['connect', 'finish', 'report', 'rows'].includes(action)) {
        if (req.headers.origin && req.headers.origin !== searchConsole.appOrigin && ['connect', 'finish'].includes(action)) throw fail('Open the admin using the configured Search Console origin.', 403);
        const actor = { id: user.id + ':' + user.csrf, manage: getPermissions(user).includes('*') };
        return json(res, 200, await searchConsole.dispatch(action, actor, await readBody(req, 64 * 1024)));
      }
      throw fail('Search Console endpoint not found.', 404);
    } catch (reason) {
      const result = reason.status && !reason.code ? { status: reason.status, error: reason.message } : publicSearchConsoleError(reason);
      return json(res, result.status, { error: result.error, code: result.code });
    }
  }
  if (path === '/session' && method === 'GET') {
    return json(res, 200, { user: user ? safeUser(user) : null, permissions: user ? getPermissions(user) : [], csrf: user?.csrf, setupRequired: !db.prepare('SELECT 1 FROM users LIMIT 1').get() });
  }
  if (path === '/setup' && method === 'POST') {
    const body = await readBody(req);
    const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    if ((!local || process.env.NODE_ENV === 'production') && (!process.env.ADMIN_BOOTSTRAP_TOKEN || body.token !== process.env.ADMIN_BOOTSTRAP_TOKEN)) throw fail('A valid administrator setup token is required.', 403);
    const password = await passwordHash(body.password);
    if (!body.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email || '')) throw fail('Enter your name and a valid email.');
    const account = { id: randomUUID(), name: body.name.trim(), email: body.email.trim().toLowerCase(), role: 'Administrator', active: 1 };
    transaction(() => {
      if (db.prepare('SELECT 1 FROM users LIMIT 1').get()) throw fail('Administrator setup is already complete.', 409);
      db.prepare('INSERT INTO users VALUES (?,?,?,?,?,1,?)').run(account.id, account.name, account.email, password, account.role, now());
      audit(account, 'Account created', 'Administrator');
    });
    return json(res, 201, { user: safeUser(account), csrf: issueSession(account, res), permissions: ['*'] });
  }
  if (path === '/login' && method === 'POST') {
    const key = req.socket.remoteAddress;
    const attempt = failedLogins.get(key);
    if (attempt && attempt.until > Date.now() && attempt.count >= 10) throw fail('Too many attempts. Try again in 15 minutes.', 429);
    const body = await readBody(req);
    const account = db.prepare('SELECT * FROM users WHERE email=? AND active=1').get(String(body.email || '').trim().toLowerCase());
    if (!account || !await passwordMatches(body.password, account.password)) {
      const count = attempt?.until > Date.now() ? attempt.count + 1 : 1;
      failedLogins.set(key, { count, until: Date.now() + 900000 });
      throw fail('Email or password is incorrect.', 401);
    }
    failedLogins.delete(key);
    audit(account, 'Signed in', 'Account');
    return json(res, 200, { user: safeUser(account), csrf: issueSession(account, res), permissions: getPermissions(account) });
  }
  authorize(user);
  if (write && req.headers['x-csrf-token'] !== user.csrf) throw fail('The session token is invalid. Refresh the page.', 403);
  if (path === '/logout' && method === 'POST') {
    db.prepare('DELETE FROM sessions WHERE user_id=? AND csrf=?').run(user.id, user.csrf);
    res.setHeader('Set-Cookie', 'ra_admin=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');
    return json(res, 200, { ok: true });
  }
  const siteSection = /^\/site\/([a-zA-Z][a-zA-Z0-9]+)$/.exec(path)?.[1];
  if (siteSection) {
    authorize(user, website.sectionPermission(siteSection), write);
    const section = website.getSection(siteSection);
    if (!section) throw fail('Website section not found.', 404);
    if (method === 'GET') return json(res, 200, section);
    if (method === 'PUT') {
      const data = await readBody(req);
      let saved;
      try {
        saved = website.saveSection(siteSection, Number(req.headers['if-match']), data);
      } catch (error) {
        if (error.code) throw error;
        throw fail(error.message);
      }
      if (!saved) throw fail('This section changed in another session. Reload it before saving.', 409);
      audit(user, 'Updated website content', siteSection);
      return json(res, 200, saved);
    }
    throw fail('Method not allowed.', 405);
  }
  const recordMatch = path.match(/^\/records\/([a-z]+)(?:\/([^/]+))?$/);
  if (recordMatch) {
    const [, collection, id] = recordMatch;
    if (!collections[collection]) throw fail('Collection not found.', 404);
    authorize(user, collectionPermission(collection), write);
    if (method === 'GET') {
      if (!id) return json(res, 200, rows(collection));
      const item = db.prepare('SELECT * FROM records WHERE collection=? AND id=?').get(collection, id);
      if (!item) throw fail('Record not found.', 404);
      return json(res, 200, decodeRecord(item));
    }
    if (method === 'POST' || method === 'PUT') {
      const body = validateRecord(collection, await readBody(req));
      const previous = id && db.prepare('SELECT * FROM records WHERE collection=? AND id=?').get(collection, id);
      if (id) requireVersion(req, previous);
      const nextId = id || randomUUID();
      const data = { ...(previous ? JSON.parse(previous.data) : {}), ...body, id: nextId };
      delete data.version;
      delete data.updated;
      transaction(() => {
        if (id) db.prepare('UPDATE records SET data=?,version=version+1,updated=? WHERE collection=? AND id=?').run(JSON.stringify(data), now(), collection, id);
        else db.prepare('INSERT INTO records VALUES (?,?,?,1,?)').run(collection, nextId, JSON.stringify(data), now());
        audit(user, id ? 'Updated' : 'Created', collection + '/' + nextId);
      });
      return json(res, id ? 200 : 201, decodeRecord(db.prepare('SELECT * FROM records WHERE collection=? AND id=?').get(collection, nextId)));
    }
    if (method === 'DELETE' && id) {
      requireVersion(req, db.prepare('SELECT * FROM records WHERE collection=? AND id=?').get(collection, id));
      transaction(() => { db.prepare('DELETE FROM records WHERE collection=? AND id=?').run(collection, id); audit(user, 'Deleted', collection + '/' + id); });
      return json(res, 200, { ok: true });
    }
  }
  const settingsMatch = path.match(/^\/settings\/([a-zA-Z]+)$/);
  if (settingsMatch) {
    const name = settingsMatch[1];
    if (!settingsSchemas[name]) throw fail('Settings not found.', 404);
    authorize(user, ['header', 'footer', 'theme'].includes(name) ? 'appearance' : name === 'tracking' ? 'marketing' : 'settings', write);
    const existing = db.prepare('SELECT * FROM settings WHERE name=?').get(name);
    if (method === 'GET') return json(res, 200, { data: JSON.parse(existing.data), version: existing.version });
    if (method === 'PUT') {
      const body = await readBody(req);
      const current = db.prepare('SELECT * FROM settings WHERE name=?').get(name);
      requireVersion(req, current);
      for (const field of settingsSchemas[name]) if (field.required && !String(body[field.key] || '').trim()) throw fail(field.label + ' is required.');
      if (name === 'theme' && !/^#[a-f0-9]{6}$/i.test(body.accent)) throw fail('Choose a valid accent color.');
      transaction(() => { db.prepare('UPDATE settings SET data=?,version=version+1 WHERE name=?').run(JSON.stringify(body), name); audit(user, 'Settings saved', name); });
      return json(res, 200, { data: body, version: current.version + 1 });
    }
  }
  if (path === '/overview' && method === 'GET') {
    const counts = Object.fromEntries(Object.keys(collections).map(name => [name, db.prepare('SELECT count(*) as count FROM records WHERE collection=?').get(name).count]));
    return json(res, 200, { counts, recent: db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 8').all(), storage: db.prepare('SELECT coalesce(sum(size),0) as bytes,count(*) as count FROM media').get(), userCount: db.prepare('SELECT count(*) as count FROM users').get().count });
  }
  if (path === '/analytics' && method === 'GET') {
    const days = [7, 30, 90, 365].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 30;
    const since = new Date(Date.now() - days * 86400000).toISOString();
    return json(res, 200, { total: db.prepare('SELECT count(*) as views,count(DISTINCT session) as visitors FROM analytics WHERE created>=?').get(since), trend: db.prepare('SELECT substr(created,1,10) as day,count(*) as views FROM analytics WHERE created>=? GROUP BY day ORDER BY day').all(since), pages: db.prepare('SELECT path,count(*) as views FROM analytics WHERE created>=? GROUP BY path ORDER BY views DESC LIMIT 10').all(since), devices: db.prepare('SELECT device,count(*) as views FROM analytics WHERE created>=? GROUP BY device').all(since), referrers: db.prepare('SELECT referrer,count(*) as views FROM analytics WHERE created>=? GROUP BY referrer ORDER BY views DESC LIMIT 10').all(since) });
  }
  if (path === '/audit' && method === 'GET') {
    authorize(user, 'seo');
    const pages = rows('pages');
    return json(res, 200, pages.map(item => ({ id: item.id, title: item.title, path: item.slug, issues: [!item.seoTitle && 'Missing SEO title', !item.metaDesc && 'Missing meta description', !/^\/(?!\/)/.test(item.slug) && 'Invalid local path', pages.filter(p => p.slug === item.slug).length > 1 && 'Duplicate path'].filter(Boolean) })));
  }
  if (path === '/sitemap' && method === 'GET') {
    authorize(user, 'seo');
    const base = JSON.parse(db.prepare("SELECT data FROM settings WHERE name='general'").get().data).siteUrl;
    if (!/^https?:\/\//.test(base)) throw fail('Configure a valid site URL first.');
    const urls = rows('pages').filter(item => item.status === 'Published' && /^\/(?!\/)/.test(item.slug));
    res.writeHead(200, { 'Content-Type': 'application/xml', 'Content-Disposition': 'attachment; filename="sitemap.xml"', 'Cache-Control': 'no-store' });
    return res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map(item => '<url><loc>' + xml(base.replace(/\/$/, '') + item.slug) + '</loc></url>').join('') + '</urlset>');
  }
  if (['/activity', '/errors', '/performance'].includes(path) && method === 'GET') {
    authorize(user, 'system');
    if (path === '/performance') return json(res, 200, { uptime: Math.floor((Date.now() - started) / 1000), memory: process.memoryUsage(), database: (await stat(store.file)).size, integrity: db.prepare('PRAGMA quick_check').get().quick_check, node: process.version, sessions: db.prepare('SELECT count(*) as count FROM sessions WHERE expires>?').get(Date.now()).count });
    return json(res, 200, db.prepare(path === '/activity' ? 'SELECT * FROM audit ORDER BY id DESC LIMIT 1000' : 'SELECT * FROM errors ORDER BY id DESC LIMIT 1000').all());
  }
  if (path.startsWith('/media')) {
    authorize(user, 'media', write);
    const id = path.split('/')[2];
    if (method === 'GET' && !id) return json(res, 200, db.prepare('SELECT id,name,mime,size,folder,alt,created FROM media ORDER BY created DESC').all());
    if (method === 'POST' && !id) {
      const bytes = await readBody(req, 20 * 1024 * 1024, true);
      const mime = req.headers['content-type'];
      const signatures = { 'image/png': bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), 'image/jpeg': bytes[0] === 255 && bytes[1] === 216, 'image/webp': bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP', 'image/gif': bytes.toString('ascii', 0, 3) === 'GIF', 'application/pdf': bytes.toString('ascii', 0, 5) === '%PDF-' };
      if (!signatures[mime]) throw fail('Upload a valid PNG, JPEG, WebP, GIF, or PDF file.');
      const mediaId = randomUUID();
      const name = decodeURIComponent(String(req.headers['x-file-name'] || 'upload')).replace(/[\\/\x00-\x1f]/g, '_').slice(0, 180);
      transaction(() => { db.prepare('INSERT INTO media VALUES (?,?,?,?,?,?,?,?)').run(mediaId, name, mime, bytes.length, '', '', bytes, now()); audit(user, 'Media uploaded', name); });
      return json(res, 201, { id: mediaId, name });
    }
    if (method === 'GET' && id) {
      const media = db.prepare('SELECT * FROM media WHERE id=?').get(id);
      if (!media) throw fail('Media not found.', 404);
      res.writeHead(200, { 'Content-Type': media.mime, 'Content-Length': media.size, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Cache-Control': 'private, max-age=60', 'Content-Disposition': 'inline; filename="' + media.name.replace(/["\r\n]/g, '') + '"' });
      return res.end(media.bytes);
    }
    if (method === 'PUT' && id) {
      const body = await readBody(req);
      if (!db.prepare('SELECT 1 FROM media WHERE id=?').get(id)) throw fail('Media not found.', 404);
      transaction(() => { db.prepare('UPDATE media SET alt=?,folder=? WHERE id=?').run(String(body.alt || '').slice(0, 500), String(body.folder || '').slice(0, 100), id); audit(user, 'Media details updated', id); });
      return json(res, 200, { ok: true });
    }
    if (method === 'DELETE' && id) {
      transaction(() => { db.prepare('DELETE FROM media WHERE id=?').run(id); audit(user, 'Media deleted', id); });
      return json(res, 200, { ok: true });
    }
  }
  if (path === '/users' || path.startsWith('/users/')) {
    authorize(user, 'users', write);
    const id = path.split('/')[2];
    if (method === 'GET') return json(res, 200, db.prepare('SELECT id,name,email,role,active,created FROM users ORDER BY created').all());
    const body = method !== 'DELETE' ? await readBody(req) : {};
    const previous = id && db.prepare('SELECT * FROM users WHERE id=?').get(id);
    if (id && !previous) throw fail('User not found.', 404);
    const admins = db.prepare("SELECT count(*) as count FROM users WHERE role='Administrator' AND active=1").get().count;
    if (previous?.role === 'Administrator' && previous.active && admins <= 1 && (method === 'DELETE' || body.role !== 'Administrator' || !body.active)) throw fail('Keep at least one active administrator.');
    if (id === user.id && method === 'DELETE') throw fail('You cannot delete your signed-in account.');
    if (method === 'DELETE') { transaction(() => { db.prepare('DELETE FROM users WHERE id=?').run(id); audit(user, 'User removed', previous.email); }); return json(res, 200, { ok: true }); }
    if (!body.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email || '')) throw fail('Enter a name and a valid email.');
    if (!db.prepare('SELECT 1 FROM roles WHERE name=?').get(body.role)) throw fail('Choose an existing role.');
    const password = body.password ? await passwordHash(body.password) : previous?.password;
    if (!password) throw fail('A password is required for a new account.');
    transaction(() => {
      const activeAdmins = db.prepare("SELECT count(*) as count FROM users WHERE role='Administrator' AND active=1").get().count;
      if (previous?.role === 'Administrator' && previous.active && activeAdmins <= 1 && (body.role !== 'Administrator' || !body.active)) throw fail('Keep at least one active administrator.');
      if (id) {
        db.prepare('UPDATE users SET name=?,email=?,password=?,role=?,active=? WHERE id=?').run(body.name.trim(), body.email.trim().toLowerCase(), password, body.role, body.active ? 1 : 0, id);
        db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);
      } else db.prepare('INSERT INTO users VALUES (?,?,?,?,?,?,?)').run(randomUUID(), body.name.trim(), body.email.trim().toLowerCase(), password, body.role, body.active ? 1 : 0, now());
      audit(user, id ? 'User updated' : 'User created', body.email);
    });
    return json(res, 200, { ok: true });
  }
  if (path === '/roles' || path.startsWith('/roles/')) {
    authorize(user, 'users', write);
    if (method === 'GET') return json(res, 200, db.prepare('SELECT * FROM roles').all().map(role => ({ ...role, permissions: JSON.parse(role.permissions) })));
    const body = await readBody(req);
    const name = path.split('/')[2] ? decodeURIComponent(path.split('/')[2]) : body.name;
    if (name === 'Administrator') throw fail('The administrator role is reserved.');
    if (!/^[\w -]{2,50}$/.test(name || '') || !Array.isArray(body.permissions) || body.permissions.some(item => !permissions.includes(item))) throw fail('Enter a valid role and permission list.');
    transaction(() => { db.prepare('INSERT INTO roles VALUES (?,?) ON CONFLICT(name) DO UPDATE SET permissions=excluded.permissions').run(name, JSON.stringify(body.permissions)); audit(user, 'Role saved', name); });
    return json(res, 200, { ok: true });
  }
  if (path === '/tokens' || path.startsWith('/tokens/')) {
    authorize(user, 'settings', write);
    if (method === 'GET') return json(res, 200, db.prepare('SELECT id,name,prefix,created,last_used FROM api_tokens ORDER BY created DESC').all());
    const id = path.split('/')[2];
    if (method === 'DELETE' && id) { db.prepare('DELETE FROM api_tokens WHERE id=?').run(id); audit(user, 'API token revoked', id); return json(res, 200, { ok: true }); }
    if (method === 'POST') {
      const body = await readBody(req);
      if (!body.name?.trim()) throw fail('Enter a token name.');
      const token = 'ra_' + randomBytes(32).toString('hex');
      db.prepare('INSERT INTO api_tokens VALUES (?,?,?,?,?,?,NULL)').run(randomUUID(), body.name.slice(0, 80), hash(token), token.slice(0, 10), JSON.stringify(['content:read']), now());
      audit(user, 'Read-only API token created', body.name);
      return json(res, 201, { token });
    }
  }
  if (path === '/backups' || path.startsWith('/backups/')) {
    authorize(user, 'system', write);
    if (method === 'GET' && path === '/backups') return json(res, 200, db.prepare('SELECT * FROM backups ORDER BY created DESC').all());
    if (method === 'POST' && path === '/backups') {
      const id = randomUUID(), name = 'rehan-admin-' + now().slice(0, 10) + '-' + id.slice(0, 8) + '.sqlite';
      const dir = resolve(dirname(store.file), 'backups');
      await mkdir(dir, { recursive: true });
      await backup(db, resolve(dir, name));
      db.prepare('INSERT INTO backups VALUES (?,?,?)').run(id, name, now());
      audit(user, 'Database backup created', name);
      return json(res, 201, { id, name });
    }
    if (method === 'GET') {
      const item = db.prepare('SELECT * FROM backups WHERE id=?').get(path.split('/')[2]);
      if (!item) throw fail('Backup not found.', 404);
      const bytes = await readFile(resolve(dirname(store.file), 'backups', item.name));
      res.writeHead(200, { 'Content-Type': 'application/vnd.sqlite3', 'Content-Disposition': 'attachment; filename="' + item.name + '"', 'Cache-Control': 'no-store' });
      return res.end(bytes);
    }
  }
  throw fail('Endpoint not found.', 404);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/site' && req.method === 'GET') {
      return json(res, 200, website.publicContent());
    }
    if (url.pathname === '/api/site/inquiry' && req.method === 'POST') {
      if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) throw fail('Expected an inquiry form.', 415);
      const minute = Math.floor(Date.now() / 60000);
      for (const [key, entry] of inquiryAttempts) {
        if (entry.minute !== minute) inquiryAttempts.delete(key);
      }
      const visitor = req.socket.remoteAddress;
      const attempts = inquiryAttempts.get(visitor)?.count ?? 0;
      if (attempts >= 5) throw fail('Too many requests. Try again in a minute.', 429);
      inquiryAttempts.set(visitor, { minute, count: attempts + 1 });
      const body = await readBody(req, 16 * 1024);
      let inquiry;
      try { inquiry = inquiryValues(body); }
      catch (error) { throw fail(error.message); }
      const id = website.saveInquiry(inquiry);
      return json(res, 201, { id });
    }
    const mediaId = /^\/api\/site\/media\/([a-f\d-]{36})$/.exec(url.pathname)?.[1];
    if (mediaId && ['GET', 'HEAD'].includes(req.method)) {
      const asset = website.publishedMedia(mediaId);
      if (!asset) throw fail('Image not found.', 404);
      res.writeHead(200, { 'Content-Type': asset.mime, 'Content-Length': asset.size, 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' });
      return res.end(req.method === 'HEAD' ? undefined : asset.bytes);
    }
    if (url.pathname.startsWith('/api/site/')) throw fail('Endpoint not found.', 404);
    if (url.pathname.startsWith('/api/admin/')) return await api(req, res, url);
    if (url.pathname === '/api/content' && req.method === 'GET') {
      const token = req.headers.authorization?.replace(/^Bearer /, '');
      const key = token && db.prepare('SELECT id FROM api_tokens WHERE hash=?').get(hash(token));
      if (!key) throw fail('A valid read-only API token is required.', 401);
      db.prepare('UPDATE api_tokens SET last_used=? WHERE id=?').run(now(), key.id);
      return json(res, 200, { ...Object.fromEntries(['blogs', 'projects', 'services', 'faqs', 'testimonials', 'team'].map(name => [name, rows(name).filter(item => item.status === 'Published' || item.status === 'Approved' || item.status === 'Active')])), settings: Object.fromEntries(['general', 'header', 'footer', 'theme'].map(name => [name, JSON.parse(db.prepare('SELECT data FROM settings WHERE name=?').get(name).data)])), menus: rows('menus') });
    }
    if (!['GET', 'HEAD'].includes(req.method)) throw fail('Method not allowed.', 405);
    if (url.pathname.startsWith('/src/html/') || url.pathname === '/dashboard' || url.pathname.startsWith('/dashboard/')) {
      const slug = url.pathname.startsWith('/src/html/') ? url.pathname.slice(10).replace(/\.html$/, '') : url.pathname.slice(11);
      res.writeHead(302, { Location: '/admin/' + (slug || 'dashboards/sales') });
      return res.end();
    }
    const redirects = rows('redirects').find(item => item.source === url.pathname);
    if (redirects) { res.writeHead(Number(redirects.status), { Location: redirects.target }); return res.end(); }
    const dist = resolve(root, 'dist');
    const pathname = decodeURIComponent(url.pathname);
    let file = resolve(dist, '.' + pathname);
    if (file !== dist && !file.startsWith(dist + '/') && !file.startsWith(dist + '\\')) throw fail('Not found.', 404);
    try { if (!(await stat(file)).isFile()) file = resolve(dist, 'index.html'); }
    catch {
      if (extname(pathname)) throw fail('Asset not found.', 404);
      file = resolve(dist, 'index.html');
    }
    const bytes = await readFile(file);
    if (req.method === 'GET' && extname(file) === '.html' && !pathname.startsWith('/admin')) {
      let referrer = 'Direct';
      try { if (req.headers.referer) referrer = new URL(req.headers.referer).hostname; } catch {}
      const device = /tablet|ipad/i.test(req.headers['user-agent'] || '') ? 'Tablet' : /mobile|iphone|android/i.test(req.headers['user-agent'] || '') ? 'Mobile' : 'Desktop';
      db.prepare('INSERT INTO analytics(path,referrer,device,session,created) VALUES (?,?,?,?,?)').run(pathname, referrer, device, '', now());
    }
    res.writeHead(200, { 'Content-Type': mimeTypes[extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Cache-Control': extname(file) === '.html' ? 'no-cache' : 'public, max-age=3600' });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch (error) {
    const status = error.status || (error.code?.includes('SQLITE_CONSTRAINT') || [19, 1555, 2067].includes(error.errcode) ? 409 : 500);
    if (status === 500) db.prepare('INSERT INTO errors(code,message,created) VALUES (?,?,?)').run(error.code || 'INTERNAL_ERROR', String(error.message).slice(0, 400), now());
    if (!res.headersSent) json(res, status, { error: status === 500 ? 'The server could not complete this request.' : status === 409 && !error.status ? 'A record with this value already exists.' : error.message });
    else res.end();
  }
});
server.listen(port, host, () => console.log('Rehan Ayaz Admin API listening on http://' + host + ':' + server.address().port));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { db.close(); process.exit(0); }));
