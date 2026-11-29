import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { collections, settingsSchemas, adminPages } from '../shared/admin-schema.js';
import { siteDefaults, siteGroups } from '../shared/site-content.js';

test('admin authentication, route coverage, persistent CRUD and permissions', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'rehan-admin-test-'));
  let child;
  let base;
  const start = async () => {
    child = spawn(process.execPath, ['server/index.js'], { cwd: resolve('.'), env: { ...process.env, ADMIN_PORT: '0', ADMIN_HOST: '127.0.0.1', ADMIN_DATABASE: join(directory, 'test.sqlite'), NODE_ENV: 'test', GSC_PROPERTY: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk; });
    base = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Server did not start. ' + stderr)), 15000);
      child.stdout.on('data', chunk => { stdout += chunk; const match = stdout.match(/http:\/\/127\.0\.0\.1:(\d+)/); if (match) { clearTimeout(timeout); resolve(match[0]); } });
      child.once('exit', code => { clearTimeout(timeout); reject(new Error('Server exited ' + code + ' ' + stderr)); });
    });
  };
  const stop = async () => { if (child && child.exitCode === null) { child.kill(); await once(child, 'exit'); } };
  await start();
  t.after(async () => { await stop(); await rm(directory, { recursive: true, force: true }); });
  let cookie = '', csrf = '';
  const request = async (path, options = {}) => {
    const { body, ...rest } = options;
    const response = await fetch(base + '/api/admin' + path, { ...rest, headers: { Cookie: cookie, 'Content-Type': 'application/json', 'X-CSRF-Token': csrf, ...rest.headers }, body: body === undefined ? undefined : JSON.stringify(body) });
    const data = await response.json();
    return { status: response.status, data, response };
  };
  const login = async (email, password) => {
    const result = await request('/login', { method: 'POST', body: { email, password } });
    assert.equal(result.status, 200);
    cookie = result.response.headers.get('set-cookie').split(';')[0];
    csrf = result.data.csrf;
    return result;
  };
  const password = 'Integration-Only-Password-2026';
  await t.test('first-account setup, authentication and CSRF', async () => {
    assert.equal((await request('/overview')).status, 401);
    assert.equal((await request('/site/Hero')).status, 401);
    assert.equal((await request('/session')).data.setupRequired, true);
    const setup = await request('/setup', { method: 'POST', body: { name: 'Test Administrator', email: 'admin@example.test', password } });
    assert.equal(setup.status, 201);
    cookie = setup.response.headers.get('set-cookie').split(';')[0]; csrf = setup.data.csrf;
    assert.match(setup.response.headers.get('set-cookie'), /HttpOnly/);
    assert.equal((await request('/records/tags', { method: 'POST', body: { name: 'Blocked', slug: 'blocked' }, headers: { 'X-CSRF-Token': '' } })).status, 403);
    assert.equal((await request('/setup', { method: 'POST', body: { name: 'Another', email: 'another@example.test', password } })).status, 409);
  });
  await t.test('Search Console endpoints honor the admin session and report missing server configuration', async () => {
    assert.equal((await request('/search-console/status', { headers: { Cookie: '' } })).status, 401);
    const status = await request('/search-console/status');
    assert.deepEqual(status.data, { property: null, canManage: true, status: 'unconfigured' });
    assert.equal((await request('/search-console/report', { method: 'POST', body: {}, headers: { 'X-CSRF-Token': '' } })).status, 403);
    const unconfigured = await request('/search-console/report', { method: 'POST', body: {} });
    assert.equal(unconfigured.status, 503);
    assert.equal(unconfigured.data.code, 'GSC_UNCONFIGURED');
    assert.equal((await request('/search-console/callback?code=invalid&state=invalid', { headers: { Cookie: '' } })).status, 503);
  });
  await t.test('every website section is seeded and publishes through its protected API', async () => {
    const getPublic = () => fetch(base + '/api/site').then(response => response.json());
    const content = await getPublic();
    assert.ok(!Object.hasOwn(content, 'submissions'));
    const managedKeys = siteGroups.flatMap(group => group.sections.map(([key]) => key));
    assert.deepEqual(new Set(managedKeys), new Set(Object.keys(siteDefaults)));
    for (const key of managedKeys) {
      const path = '/site/' + key;
      const { data, status } = await request(path);
      assert.equal(status, 200, key);
      assert.deepEqual(data.data, siteDefaults[key], key);
      assert.deepEqual(content[key], data.data, key);
      const save = await request(path, { method: 'PUT', headers: { 'If-Match': data.version }, body: data.data });
      assert.equal(save.status, 200, key + ': ' + JSON.stringify(save.data.error));
      assert.equal(save.data.version, data.version + 1, key);
    }
    const { data: hero } = await request('/site/Hero');
    const [field] = Object.keys(hero.data).filter(key => key.startsWith('text'));
    const next = { ...hero.data, [field]: 'CMS test headline' };
    assert.equal((await request('/site/Hero', { method: 'PUT', headers: { 'If-Match': hero.version }, body: next })).status, 200);
    assert.equal((await getPublic()).Hero[field], next[field]);
    assert.equal((await request('/site/Hero', { method: 'PUT', headers: { 'If-Match': hero.version }, body: next })).status, 409);
    const { data: gallery } = await request('/site/gallery');
    const upload = await fetch(base + '/api/admin/media', {
      method: 'POST', headers: { Cookie: cookie, 'X-CSRF-Token': csrf, 'Content-Type': 'image/png', 'X-File-Name': 'gallery-test.png' },
      body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jFhkAAAAASUVORK5CYII=', 'base64'),
    });
    assert.equal(upload.status, 201);
    const { id } = await upload.json();
    const src = '/api/site/media/' + id;
    assert.equal((await fetch(base + src)).status, 404);
    const photo = { id, src, alt: 'Test', title: 'Test photo', category: 'Test' };
    const reordered = [photo, ...[...gallery.data].reverse().slice(1)];
    assert.equal((await request('/site/gallery', { method: 'PUT', headers: { 'If-Match': gallery.version }, body: reordered })).status, 200);
    assert.deepEqual((await getPublic()).gallery, reordered);
    assert.equal((await fetch(base + src)).status, 200);
  });
  await t.test('post status controls public visibility and preserves editorial content', async () => {
    const { data: original } = await request('/site/blogs');
    const post = { ...original.data[0], id: 'new-blog-test', slug: 'new-blog-test', title: 'Editorial test', status: 'Draft' };
    const save = (entry, posts) => request('/site/blogs', { method: 'PUT', headers: { 'If-Match': entry.version }, body: posts });
    const publicPosts = () => fetch(base + '/api/site').then(response => response.json()).then(content => content.blogs);
    const drafted = await save(original, [post, ...original.data]);
    assert.equal(drafted.status, 200);
    assert.deepEqual((await request('/site/blogs')).data.data[0], post);
    assert.deepEqual(await publicPosts(), original.data);
    const pending = await save(drafted.data, [{ ...post, status: 'Pending' }, ...original.data]);
    assert.equal(pending.status, 200);
    assert.deepEqual(await publicPosts(), original.data);
    const published = await save(pending.data, [{ ...post, status: 'Published' }, ...original.data]);
    assert.equal(published.status, 200);
    assert.equal((await publicPosts())[0].id, post.id);
    const trashed = await save(published.data, [{ ...post, status: 'Trash', previousStatus: 'Published' }, ...original.data]);
    assert.equal(trashed.status, 200);
    assert.equal((await request('/site/blogs')).data.data[0].previousStatus, 'Published');
    assert.deepEqual(await publicPosts(), original.data);
    assert.equal((await save(published.data, published.data.data)).status, 409);
    assert.equal((await save(trashed.data, [{ ...post, status: 'Invalid' }, ...original.data])).status, 400);
    assert.equal((await save(trashed.data, published.data.data)).status, 200);
    assert.equal((await publicPosts())[0].title, post.title);
  });
  await t.test('website inquiry validation and private persistence', async () => {
    const response = await fetch(base + '/api/site/inquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Visitor', email: 'visitor@example.test', project: 'Web', budget: '$500', message: 'Integration test.' }),
    });
    assert.equal(response.status, 201);
    const { id } = await response.json();
    assert.equal((await request('/records/submissions/' + id, { headers: { Cookie: '' } })).status, 401);
    const saved = await request('/records/submissions/' + id);
    assert.equal(saved.data.project, 'Web');
    assert.equal(saved.data.status, 'New');
    assert.equal((await fetch(base + '/api/site').then(result => result.text())).includes('visitor@example.test'), false);
  });
  await t.test('every retained route and page resource is available', async () => {
    assert.equal(adminPages.length, 40);
    for (const page of adminPages) {
      const response = await fetch(base + '/admin/' + page.slug);
      assert.equal(response.status, 200, page.slug);
      assert.match(await response.text(), /id="root"/);
      if (page.kind === 'collection') assert.equal((await request('/records/' + page.resource)).status, 200, page.slug);
      if (page.kind === 'settings') assert.equal((await request('/settings/' + page.resource)).status, 200, page.slug);
    }
    const old = await fetch(base + '/src/html/dashboards/analytics.html', { redirect: 'manual' });
    assert.equal(old.headers.get('location'), '/admin/dashboards/analytics');
    assert.equal((await fetch(base + '/assets/missing-file.js')).status, 404);
  });
  let persistentId;
  await t.test('all collections create, read, update, conflict and delete', async () => {
    for (const [name, definition] of Object.entries(collections)) {
      const value = {};
      for (const field of definition.fields) {
        value[field.key] = field.type === 'json' ? [] : field.type === 'select' ? field.options[0] : field.type === 'email' ? 'record@example.test' : field.type === 'number' ? 10 : field.type === 'date' ? '2026-11-27' : 'Test ' + field.label;
      }
      if (name === 'redirects') Object.assign(value, { source: '/previous', target: '/current' });
      const created = await request('/records/' + name, { method: 'POST', body: value });
      assert.equal(created.status, 201, name + ': ' + JSON.stringify(created.data));
      const item = created.data;
      assert.equal((await request('/records/' + name + '/' + item.id)).data.id, item.id);
      const changed = await request('/records/' + name + '/' + item.id, { method: 'PUT', headers: { 'If-Match': '1' }, body: value });
      assert.equal(changed.status, 200);
      assert.equal(changed.data.version, 2);
      assert.equal((await request('/records/' + name + '/' + item.id, { method: 'PUT', headers: { 'If-Match': '1' }, body: value })).status, 409);
      if (name === 'tags') persistentId = item.id;
      else assert.equal((await request('/records/' + name + '/' + item.id, { method: 'DELETE', headers: { 'If-Match': '2' } })).status, 200);
    }
    assert.equal((await request('/records/leads', { method: 'POST', body: { name: 'Invalid', email: 'invalid' } })).status, 400);
    assert.equal((await request('/records/redirects', { method: 'POST', body: { source: '/admin/login', target: '//example.com', status: '301' } })).status, 400);
  });
  await t.test('settings updates use optimistic concurrency', async () => {
    for (const name of Object.keys(settingsSchemas)) {
      const saved = await request('/settings/' + name);
      const result = await request('/settings/' + name, { method: 'PUT', body: saved.data.data, headers: { 'If-Match': saved.data.version } });
      assert.equal(result.status, 200, name);
      assert.equal((await request('/settings/' + name, { method: 'PUT', body: saved.data.data, headers: { 'If-Match': saved.data.version } })).status, 409);
    }
  });
  await t.test('media bytes persist with authenticated access and validated type', async () => {
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aZQAAAABJRU5ErkJggg==', 'base64');
    const response = await fetch(base + '/api/admin/media', { method: 'POST', headers: { Cookie: cookie, 'X-CSRF-Token': csrf, 'Content-Type': 'image/png', 'X-File-Name': 'test.png' }, body: png });
    assert.equal(response.status, 201);
    const media = await response.json();
    const download = await fetch(base + '/api/admin/media/' + media.id, { headers: { Cookie: cookie } });
    assert.deepEqual(Buffer.from(await download.arrayBuffer()), png);
    assert.equal((await fetch(base + '/api/admin/media/' + media.id)).status, 401);
    const invalid = await fetch(base + '/api/admin/media', { method: 'POST', headers: { Cookie: cookie, 'X-CSRF-Token': csrf, 'Content-Type': 'image/png' }, body: '<script>bad</script>' });
    assert.equal(invalid.status, 400);
  });
  await t.test('real database backup, report data, API tokens and revocation', async () => {
    const result = await request('/backups', { method: 'POST' });
    assert.equal(result.status, 201, JSON.stringify(result.data));
    const response = await fetch(base + '/api/admin/backups/' + result.data.id, { headers: { Cookie: cookie } });
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes.toString('ascii', 0, 15), 'SQLite format 3');
    const token = await request('/tokens', { method: 'POST', body: { name: 'Integration test' } });
    const content = await fetch(base + '/api/content', { headers: { Authorization: 'Bearer ' + token.data.token } });
    assert.equal(content.status, 200);
    assert.equal((await content.json()).projects.length, 10);
    const tokens = await request('/tokens');
    assert.equal(JSON.stringify(tokens.data).includes(token.data.token), false);
    await request('/tokens/' + tokens.data[0].id, { method: 'DELETE' });
    assert.equal((await fetch(base + '/api/content', { headers: { Authorization: 'Bearer ' + token.data.token } })).status, 401);
    await fetch(base + '/about');
    const report = await request('/analytics');
    assert.equal(report.data.pages.some(item => item.path === '/about' && item.views > 0), true);
    assert.equal((await request('/performance')).data.integrity, 'ok');
    assert.equal((await request('/audit')).status, 200);
  });
  await t.test('server-enforced roles and final administrator protection', async () => {
    const accounts = await request('/users');
    const admin = accounts.data[0];
    assert.equal((await request('/users/' + admin.id, { method: 'DELETE' })).status, 400);
    assert.equal((await request('/users', { method: 'POST', body: { name: 'Editor', email: 'editor@example.test', password, role: 'Editor', active: true } })).status, 200);
    await login('editor@example.test', password);
    assert.equal((await request('/records/pages')).status, 200);
    assert.equal((await request('/users')).status, 403);
    assert.equal((await request('/backups', { method: 'POST' })).status, 403);
    assert.equal((await request('/settings/general', { method: 'PUT', body: {} })).status, 403);
    await login('admin@example.test', password);
  });
  await t.test('records and login survive a server restart', async () => {
    await stop(); await start();
    assert.equal((await request('/records/tags/' + persistentId)).status, 200);
    await login('admin@example.test', password);
    assert.ok((await request('/activity')).data.length > 20);
    const sqlite = new DatabaseSync(join(directory, 'test.sqlite'), { readOnly: true });
    const account = sqlite.prepare("SELECT password FROM users WHERE email='admin@example.test'").get();
    assert.equal(account.password.includes(password), false);
    sqlite.close();
  });
});
