import test from 'node:test';
import assert from 'node:assert/strict';
import { createSearchConsole, scope } from '../supabase/functions/_shared/search-console.js';
import { searchRows, searchSummary } from '../supabase/functions/_shared/search-console-report.js';

const now = Date.parse('2026-11-28T12:30:00Z');
const options = { range: '28d', type: 'web', aggregation: 'daily', filters: [] };
const manager = { manage: true, id: 'qa-admin:qa-session' };
const env = {
  GSC_APP_ORIGIN: 'http://localhost:3000', GSC_REDIRECT_URI: 'http://localhost:3000/api/admin/search-console/callback',
  GSC_PROPERTY: 'sc-domain:example.test', GSC_CLIENT_ID: 'test-client', GSC_CLIENT_SECRET: 'test-secret',
  GSC_ENCRYPTION_KEY: 'a1'.repeat(32),
};

function row(keys, clicks, impressions, position) { return { keys, clicks, impressions, ctr: clicks / impressions, position }; }

test('OAuth is read-only, PKCE-bound, and stores only an encrypted verified property connection', async () => {
  let encrypted;
  let revoked = false;
  let codeUsed = false;
  let propertyChecked = false;
  let challenge;
  const requests = [];
  const store = { read: () => encrypted, write: value => { encrypted = value; } };
  const service = createSearchConsole({ env, store, clock: () => now, fetcher: async (url, request) => {
    requests.push(url);
    if (url === 'https://oauth2.googleapis.com/token') {
      if (request.body.get('grant_type') === 'authorization_code') {
        assert.equal(request.body.get('code'), 'test-google-code');
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(request.body.get('code_verifier')));
        assert.equal(Buffer.from(digest).toString('base64url'), challenge);
        if (codeUsed) return Response.json({ error: 'invalid_grant' }, { status: 400 });
        codeUsed = true;
        return Response.json({ access_token: 'test-access-token', refresh_token: 'test-refresh-token', scope });
      }
      assert.equal(request.body.get('refresh_token'), 'test-refresh-token');
      if (revoked) return Response.json({ error: 'invalid_grant' }, { status: 400 });
      return Response.json({ access_token: 'test-refreshed-token', expires_in: 3600 });
    }
    assert.match(url, /^https:\/\/www\.googleapis\.com\/webmasters\/v3\/sites\/sc-domain%3Aexample\.test/);
    if (!request.method) {
      propertyChecked = true;
      assert.equal(request.headers.Authorization, 'Bearer test-access-token');
      return Response.json({ siteUrl: env.GSC_PROPERTY, permissionLevel: 'siteFullUser' });
    }
    assert.equal(request.headers.Authorization, 'Bearer test-refreshed-token');
    return Response.json({ rows: JSON.parse(request.body).dimensions ? [row(['2026-11-18'], 2, 10, 5)] : [row([], 2, 10, 5)] });
  } });
  const missing = createSearchConsole({ env: {}, store });
  assert.equal((await missing.dispatch('status', manager)).status, 'unconfigured');
  assert.equal((await service.dispatch('status', manager)).status, 'disconnected');
  await assert.rejects(service.dispatch('connect', { manage: false }), { code: 'GSC_MANAGE_REQUIRED' });
  const authorizationUrl = new URL((await service.dispatch('connect', manager)).authorizationUrl);
  assert.equal(authorizationUrl.origin, 'https://accounts.google.com');
  assert.equal(authorizationUrl.searchParams.get('scope'), scope);
  assert.equal(authorizationUrl.searchParams.get('access_type'), 'offline');
  assert.equal(authorizationUrl.searchParams.get('code_challenge_method'), 'S256');
  challenge = authorizationUrl.searchParams.get('code_challenge');
  const state = authorizationUrl.searchParams.get('state');
  await assert.rejects(service.callback(new URLSearchParams({ state: 'tampered', code: 'test-google-code' })), { code: 'GSC_OAUTH_EXPIRED' });
  const denied = await service.callback(new URLSearchParams({ state, error: 'access_denied' }));
  assert.match(denied, /#gscError=denied$/);
  const back = new URL(await service.callback(new URLSearchParams({ state, code: 'test-google-code' })));
  assert.equal(back.origin, env.GSC_APP_ORIGIN);
  assert.doesNotMatch(back.href, /test-google-code|test-refresh-token|test-secret/);
  const handoff = new URLSearchParams(back.hash.slice(1)).get('gsc');
  await assert.rejects(service.dispatch('finish', { ...manager, id: 'different-session' }, { handoff }), { code: 'GSC_OAUTH_EXPIRED' });
  assert.equal((await service.dispatch('finish', manager, { handoff })).status, 'connected');
  assert.equal(propertyChecked, true);
  assert.doesNotMatch(encrypted, /test-refresh-token|test-access-token/);
  await assert.rejects(service.dispatch('finish', manager, { handoff }), { code: 'GSC_OAUTH_EXPIRED' });
  const report = await service.dispatch('report', manager, options);
  assert.deepEqual(report.totals, { clicks: 2, impressions: 10, ctr: 0.2, position: 5 });
  assert.deepEqual(report.series[0], { key: '2026-11-18', ...report.totals, partial: false });
  assert.equal(requests.length, 6);
  revoked = true;
  const nextProcess = createSearchConsole({ env, store, fetcher: async () => Response.json({ error: revoked ? 'invalid_grant' : '' }, { status: 400 }) });
  await assert.rejects(nextProcess.dispatch('report', manager, options), { code: 'GSC_RECONNECT' });
  const rateLimited = createSearchConsole({ env, store, fetcher: async () => Response.json({}, { status: 429 }) });
  await assert.rejects(rateLimited.dispatch('report', manager, options), { status: 429, code: 'GSC_RATE_LIMIT' });
});

test('date presets follow Pacific time and weighted weekly and monthly intervals preserve totals', async () => {
  const calls = [];
  const query = async body => {
    calls.push(body);
    return body.dimensions ? {
      metadata: { first_incomplete_date: '2026-11-24' },
      rows: [row(['2026-11-23'], 2, 4, 3), row(['2026-11-24'], 6, 12, 7)],
    } : { rows: [row([], 8, 16, 6)] };
  };
  const filters = [{ dimension: 'page', operator: 'contains', expression: '/blog' }, { dimension: 'device', operator: 'equals', expression: 'mobile' }];
  for (const [aggregation, date] of [['weekly', '2026-11-23'], ['monthly', '2026-11-01']]) {
    const report = await searchSummary(query, { ...options, aggregation, filters, type: 'image' }, now);
    assert.equal(report.startDate, '2026-11-01');
    assert.equal(report.endDate, '2026-11-28');
    assert.deepEqual(report.series, [{ key: date, clicks: 8, impressions: 16, ctr: 0.5, position: 6, partial: true }]);
  }
  assert.deepEqual(calls[0].dimensionFilterGroups[0], { groupType: 'and', filters: [filters[0], { ...filters[1], expression: 'MOBILE' }] });
  assert.equal(calls[0].type, 'image');
  assert.equal((await searchSummary(async () => ({}), { ...options, range: '7d' }, Date.parse('2026-11-28T02:30:00Z'))).endDate, '2026-11-27');
  assert.equal((await searchSummary(async () => ({}), { ...options, range: '3m' }, now)).startDate, '2026-08-28');
  const empty = await searchSummary(async () => ({}), { ...options, range: 'custom', startDate: '2026-11-04', endDate: '2026-11-07' }, now);
  assert.deepEqual([empty.startDate, empty.endDate, empty.totals, empty.series], ['2026-11-04', '2026-11-07', null, []]);
  await assert.rejects(searchSummary(query, { ...options, range: 'custom', startDate: '2026-02-29', endDate: '2026-11-07' }, now), { status: 400 });
  await assert.rejects(searchSummary(query, { ...options, filters: [{ dimension: 'device', operator: 'equals', expression: 'television' }] }, now), { status: 400 });
});

test('24-hour results stay in the same window and do not fill absent periods with invented rows', async () => {
  const inRange = '2026-11-27T10:00:00-08:00';
  const outside = '2026-11-27T02:00:00-08:00';
  const recent = '2026-11-28T04:00:00-08:00';
  const hourly = { ...options, range: '24h' };
  const report = await searchSummary(async request => {
    assert.deepEqual(request.dimensions, ['hour']);
    assert.equal(request.dataState, 'hourly_all');
    return { rows: [row([recent], 3, 10, 5), row([outside], 20, 40, 3), row([inRange], 1, 2, 1)], metadata: { first_incomplete_hour: recent } };
  }, hourly, now);
  assert.equal(report.endHour - report.startHour, 86400000);
  assert.deepEqual(report.series.map(({ key, partial }) => [key, partial]), [[inRange, false], [recent, true]]);
  assert.deepEqual(report.totals, { clicks: 4, impressions: 12, ctr: 1 / 3, position: 52 / 12 });
  const detail = await searchRows(async request => {
    assert.deepEqual(request.dimensions, ['hour', 'device']);
    return { rows: [row([recent, 'mobile'], 3, 10, 5), row([outside, 'mobile'], 20, 40, 3), row([inRange, 'mobile'], 1, 2, 1)] };
  }, { ...hourly, dimension: 'device', page: 1, asOf: report.asOf }, now + 60000);
  assert.deepEqual(detail.rows, [{ key: 'mobile', ...report.totals }]);
  const unsupported = await searchRows(() => assert.fail('Unsupported dimensions should not query Google'), { ...hourly, dimension: 'searchAppearance', page: 1 }, now);
  assert.ok(unsupported.unavailable);
});

test('dimension tables paginate actual Google rows and respect position availability', async () => {
  for (const dimension of ['query', 'page', 'country', 'device', 'searchAppearance']) {
    const detail = await searchRows(async request => {
      assert.deepEqual([request.startRow, request.rowLimit, request.dimensions], [25, 26, [dimension]]);
      return { rows: Array.from({ length: 26 }, (_, i) => row([String(i)], 1, 5, 2)) };
    }, { ...options, dimension, page: 2 }, now);
    assert.equal(detail.rows.length, 25);
    assert.equal(detail.more, true);
  }
  const news = await searchRows(async () => ({ rows: [row(['/blog'], 1, 5, 1)] }), { ...options, type: 'discover', dimension: 'page', page: 1 }, now);
  assert.equal(news.rows[0].position, null);
});

test('Edge handler enforces origin and Supabase admin authorization before using server storage', async t => {
  let handler;
  let storageReads = 0;
  const project = 'https://project.example.test';
  const edgeEnv = { ...env, GSC_APP_ORIGIN: 'https://admin.example.test', GSC_REDIRECT_URI: project + '/functions/v1/search-console/callback',
    SUPABASE_URL: project, SUPABASE_ANON_KEY: 'test-public-key', SUPABASE_SERVICE_ROLE_KEY: 'test-server-key' };
  globalThis.Deno = { env: { toObject: () => edgeEnv }, serve: callback => { handler = callback; } };
  t.after(() => { delete globalThis.Deno; });
  t.mock.method(globalThis, 'fetch', async (url, request) => {
    if (url === project + '/auth/v1/user') {
      assert.equal(request.headers.apikey, 'test-public-key');
      return Response.json({ id: 'qa-user', app_metadata: { portfolio_admin: request.headers.Authorization === 'Bearer qa-admin' } });
    }
    assert.equal(url, project + '/rest/v1/portfolio_search_console_connection?singleton=eq.true&select=encrypted_token');
    assert.equal(request.headers.apikey, 'test-server-key');
    storageReads++;
    return Response.json([]);
  });
  await import('../supabase/functions/search-console/index.js');
  const request = (action, headers, method = 'GET') => handler(new Request(project + '/functions/v1/search-console/' + action, { headers, method }));
  assert.equal((await request('status', { Origin: 'https://other.example.test' })).status, 403);
  assert.equal((await request('status', { Origin: edgeEnv.GSC_APP_ORIGIN }, 'OPTIONS')).status, 204);
  assert.equal((await request('status')).status, 401);
  assert.equal((await request('status', { Authorization: 'Bearer qa-viewer' })).status, 403);
  assert.equal((await request('callback?state=invalid')).status, 400);
  assert.equal(storageReads, 0);
  const allowed = await request('status', { Authorization: 'Bearer qa-admin', Origin: edgeEnv.GSC_APP_ORIGIN });
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), edgeEnv.GSC_APP_ORIGIN);
  assert.deepEqual(await allowed.json(), { status: 'disconnected', property: env.GSC_PROPERTY, canManage: true });
  assert.equal(storageReads, 1);
});
