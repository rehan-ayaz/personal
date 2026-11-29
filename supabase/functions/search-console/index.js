import { createSearchConsole, publicSearchConsoleError, searchConsoleOrigin } from '../_shared/search-console.js';
import { reportError } from '../_shared/search-console-report.js';

const env = Deno.env.toObject();
const supabaseUrl = env.SUPABASE_URL;
const publishableKey = env.SUPABASE_ANON_KEY || JSON.parse(env.SUPABASE_PUBLISHABLE_KEYS || '{}').default;
const serverKey = env.SUPABASE_SERVICE_ROLE_KEY || JSON.parse(env.SUPABASE_SECRET_KEYS || '{}').default;
const allowedOrigin = searchConsoleOrigin(env.GSC_APP_ORIGIN);
const tablePath = '/rest/v1/portfolio_search_console_connection';

async function storage(path, options = {}) {
  const response = await fetch(supabaseUrl + tablePath + path, {
    ...options, headers: { apikey: serverKey, ...(serverKey?.startsWith('ey') && { Authorization: 'Bearer ' + serverKey }), ...options.headers },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw reportError('Search Console connection storage is unavailable. Apply the integration migration and check server configuration.', 503, 'GSC_STORAGE');
  return response;
}

const searchConsole = createSearchConsole({ env, store: {
  async read() {
    const response = await storage('?singleton=eq.true&select=encrypted_token');
    return (await response.json())[0]?.encrypted_token;
  },
  async write(encryptedToken) {
    await storage('?on_conflict=singleton', { method: 'POST', body: JSON.stringify({ singleton: true, encrypted_token: encryptedToken }),
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' } });
  },
} });

async function portfolioAdmin(request) {
  const authorization = request.headers.get('Authorization');
  if (!/^Bearer [^\s]{1,8192}$/.test(authorization || '')) throw reportError('Sign in to the admin panel again.', 401, 'ADMIN_SESSION');
  const response = await fetch(supabaseUrl + '/auth/v1/user', {
    headers: { Authorization: authorization, apikey: publishableKey }, signal: AbortSignal.timeout(5000),
  });
  if (response.status >= 500) throw reportError('The admin authentication service is temporarily unavailable.', 503, 'ADMIN_UNAVAILABLE');
  if (!response.ok) throw reportError('Sign in to the admin panel again.', 401, 'ADMIN_SESSION');
  const user = await response.json();
  if (!user.id || String(user.app_metadata?.portfolio_admin) !== 'true') throw reportError('Portfolio CMS access is required.', 403, 'ADMIN_PERMISSION');
  return { id: user.id, manage: true };
}

Deno.serve(async request => {
  const url = new URL(request.url);
  const action = url.pathname.split('/').at(-1);
  const origin = request.headers.get('Origin');
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
    ...(origin && origin === allowedOrigin && { 'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' }) };
  const json = (data, status = 200) => Response.json(data, { status, headers });

  try {
    if (action === 'callback' && request.method === 'GET') {
      const location = await searchConsole.callback(url.searchParams);
      return new Response(null, { status: 303, headers: { ...headers, Location: location, 'Referrer-Policy': 'no-referrer' } });
    }
    if (origin && origin !== allowedOrigin) throw reportError('Open the admin using the configured Search Console origin.', 403, 'GSC_ORIGIN');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const actor = await portfolioAdmin(request);
    if (action === 'status' && request.method === 'GET') return json(await searchConsole.dispatch(action, actor));
    if (['connect', 'finish', 'report', 'rows'].includes(action) && request.method === 'POST') {
      const body = await request.text();
      if (body.length > 65536) throw reportError('The report request is too large.', 413);
      let input;
      try { input = JSON.parse(body || '{}'); }
      catch { throw reportError('The request contains invalid JSON.'); }
      return json(await searchConsole.dispatch(action, actor, input));
    }
    throw reportError('Search Console endpoint not found.', 404, 'GSC_NOT_FOUND');
  } catch (reason) {
    const { status, error, code } = publicSearchConsoleError(reason);
    return json({ error, code }, status);
  }
});
