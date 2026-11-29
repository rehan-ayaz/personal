import { reportError, searchRows, searchSummary } from './search-console-report.js';

export const scope = 'https://www.googleapis.com/auth/webmasters.readonly';
const tokenEndpoint = 'https://oauth2.googleapis.com/token';
const googleSites = 'https://www.googleapis.com/webmasters/v3/sites/';
const dashboard = '/admin/seo/performance';
const oauthLifetime = 10 * 60 * 1000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function webUrl(value) {
  try {
    const url = new URL(value);
    if (!url.username && !url.password && (url.protocol === 'https:' ||
      (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))) return url;
  } catch { return null; }
  return null;
}

export function searchConsoleOrigin(value) {
  const url = webUrl(value);
  return url && url.pathname === '/' && !url.search && !url.hash ? url.origin : null;
}

function validProperty(value) {
  if (typeof value !== 'string' || value.length > 1024 || value.trim() !== value) return false;
  if (/^sc-domain:(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.search && !url.hash && !url.username && !url.password && url.href === value;
  } catch { return false; }
}

function base64(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64(value) {
  return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
}
const random = length => crypto.getRandomValues(new Uint8Array(length));

export function publicSearchConsoleError(error) {
  if (Number.isInteger(error?.status) && typeof error.code === 'string') return { status: error.status, error: error.message, code: error.code };
  return { status: 503, error: 'The Search Console service is temporarily unavailable.', code: 'SERVICE_UNAVAILABLE' };
}

export function createSearchConsole({ env, store, fetcher = fetch, clock = Date.now }) {
  const appOrigin = searchConsoleOrigin(env.GSC_APP_ORIGIN);
  const redirect = webUrl(env.GSC_REDIRECT_URI);
  const property = env.GSC_PROPERTY;
  const clientId = env.GSC_CLIENT_ID;
  const clientSecret = env.GSC_CLIENT_SECRET;
  const encryptionKey = env.GSC_ENCRYPTION_KEY;
  const configured = Boolean(appOrigin && redirect && !redirect.search && !redirect.hash && validProperty(property) &&
    clientId && clientSecret && /^[a-f\d]{64}$/i.test(encryptionKey || ''));
  let importedKey;
  let cachedToken;
  const binding = [property, clientId, appOrigin, redirect?.href].join('\n');

  function key() {
    importedKey ||= crypto.subtle.importKey('raw', Uint8Array.from(encryptionKey.match(/../g), byte => parseInt(byte, 16)), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return importedKey;
  }

  function cipher(purpose, iv) {
    return { name: 'AES-GCM', iv, additionalData: encoder.encode(purpose + '\n' + binding) };
  }

  async function seal(value, purpose) {
    const iv = random(12);
    const data = await crypto.subtle.encrypt(cipher(purpose, iv), await key(), encoder.encode(JSON.stringify(value)));
    return base64(iv) + '.' + base64(new Uint8Array(data));
  }

  async function open(value, purpose) {
    if (typeof value !== 'string' || value.length > 8192 || !/^[a-z\d_-]{16}\.[a-z\d_-]+$/i.test(value)) return null;
    try {
      const [iv, data] = value.split('.').map(fromBase64);
      return JSON.parse(decoder.decode(await crypto.subtle.decrypt(cipher(purpose, iv), await key(), data)));
    } catch { return null; }
  }

  function requireSetup() {
    if (!configured) throw reportError('Configure the Search Console property and Google OAuth settings on the server.', 503, 'GSC_UNCONFIGURED');
  }

  function requireManager(actor) {
    if (!actor?.manage) throw reportError('An administrator must manage the Search Console connection.', 403, 'GSC_MANAGE_REQUIRED');
  }

  function refreshRequired() {
    return reportError('Google authorization expired or the selected property is no longer accessible. Reconnect Search Console.', 403, 'GSC_RECONNECT');
  }

  async function google(url, options = {}, exchanging = false) {
    let response;
    try { response = await fetcher(url, { ...options, signal: AbortSignal.timeout(10_000), redirect: 'error' }); }
    catch { throw reportError('Google Search Console did not respond. Try again shortly.', 502, 'GSC_UPSTREAM'); }
    const data = await response.json().catch(() => null);
    if (response.ok && data) return data;
    if (data?.error === 'invalid_client' || data?.error === 'unauthorized_client') {
      throw reportError('Check the server’s Google OAuth client ID and secret.', 503, 'GSC_OAUTH_CONFIG');
    }
    if (data?.error === 'invalid_grant' || response.status === 401) {
      throw exchanging ? reportError('This Google authorization was used or expired. Start the connection again.', 400, 'GSC_OAUTH_EXPIRED') : refreshRequired();
    }
    const reason = data?.error?.errors?.[0]?.reason;
    if (response.status === 429 || ['rateLimitExceeded', 'userRateLimitExceeded', 'quotaExceeded', 'dailyLimitExceeded'].includes(reason)) {
      throw reportError('Google Search Console rate or quota limit reached. Try again later.', 429, 'GSC_RATE_LIMIT');
    }
    if (['accessNotConfigured', 'serviceDisabled'].includes(reason) || data?.error?.details?.some?.(detail => detail.reason === 'SERVICE_DISABLED')) {
      throw reportError('Enable the Google Search Console API in the OAuth client’s Google Cloud project.', 503, 'GSC_API_DISABLED');
    }
    if ([403, 404].includes(response.status)) throw refreshRequired();
    if (response.status === 400 && !exchanging) {
      throw reportError('Google does not support this combination of report filters or dimensions. Change the selection and try again.', 400, 'GSC_QUERY_UNSUPPORTED');
    }
    throw reportError('Google could not complete the Search Console request. Try again shortly.', 502, 'GSC_UPSTREAM');
  }

  const tokenRequest = (fields, exchanging) => google(tokenEndpoint, { method: 'POST', body: new URLSearchParams({
    client_id: clientId, client_secret: clientSecret, ...fields,
  }) }, exchanging);

  function queryWith(token) {
    const url = googleSites + encodeURIComponent(property) + '/searchAnalytics/query';
    return body => google(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  }

  async function queryForConnection() {
    const encrypted = await store.read();
    const grant = encrypted && await open(encrypted, 'connection');
    if (!encrypted) throw reportError('Connect Google Search Console to load this report.', 409, 'GSC_CONNECT_REQUIRED');
    if (!grant?.refreshToken) throw refreshRequired();
    if (cachedToken?.encrypted !== encrypted || cachedToken.expires <= clock()) {
      const promise = tokenRequest({ grant_type: 'refresh_token', refresh_token: grant.refreshToken });
      cachedToken = { encrypted, expires: Infinity, promise };
      const current = cachedToken;
      try {
        const token = await promise;
        if (!token.access_token) throw refreshRequired();
        current.expires = clock() + Math.max(0, (Number(token.expires_in) || 0) - 60) * 1000;
      } catch (error) {
        if (cachedToken === current) cachedToken = undefined;
        throw error;
      }
    }
    const token = await cachedToken.promise;
    if (!token.access_token) throw refreshRequired();
    return queryWith(token.access_token);
  }

  async function connect(actor) {
    requireManager(actor);
    const verifier = base64(random(32));
    const state = await seal({ actor: actor.id, verifier, expires: clock() + oauthLifetime }, 'state');
    const challenge = base64(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(verifier))));
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirect.href, response_type: 'code',
      scope, access_type: 'offline', prompt: 'consent', state, code_challenge: challenge, code_challenge_method: 'S256' });
    return { authorizationUrl: url.href };
  }

  async function callback(params) {
    requireSetup();
    const state = await open(params.get('state'), 'state');
    if (!state || state.expires <= clock()) throw reportError('This Search Console connection request expired. Start it again from the admin panel.', 400, 'GSC_OAUTH_EXPIRED');
    const code = params.get('code');
    const target = new URL(dashboard, appOrigin);
    target.hash = !params.has('error') && code && code.length <= 2048
      ? 'gsc=' + await seal({ ...state, code }, 'handoff') : 'gscError=denied';
    return target.href;
  }

  async function finish(actor, input) {
    requireManager(actor);
    const handoff = await open(input?.handoff, 'handoff');
    if (!handoff || handoff.actor !== actor.id || handoff.expires <= clock()) {
      throw reportError('This Google connection request expired or belongs to another admin session.', 400, 'GSC_OAUTH_EXPIRED');
    }
    const token = await tokenRequest({ grant_type: 'authorization_code', code: handoff.code,
      code_verifier: handoff.verifier, redirect_uri: redirect.href }, true);
    if (!token.refresh_token || !token.access_token || (token.scope && !token.scope.split(' ').includes(scope))) {
      throw reportError('Google did not grant offline read-only access. Start the connection again.', 403, 'GSC_OAUTH_SCOPE');
    }
    const site = await google(googleSites + encodeURIComponent(property), { headers: { Authorization: 'Bearer ' + token.access_token } }, true);
    if (site.siteUrl !== property || !['siteOwner', 'siteFullUser', 'siteRestrictedUser'].includes(site.permissionLevel)) throw refreshRequired();
    await store.write(await seal({ refreshToken: token.refresh_token }, 'connection'));
    cachedToken = undefined;
    return { status: 'connected', property, canManage: true };
  }

  async function dispatch(action, actor, input) {
    if (action === 'status') {
      const base = { property: validProperty(property) ? property : null, canManage: Boolean(actor?.manage) };
      if (!configured) return { ...base, status: 'unconfigured' };
      const stored = await store.read();
      return { ...base, status: !stored ? 'disconnected' : (await open(stored, 'connection'))?.refreshToken ? 'connected' : 'reconnect' };
    }
    requireSetup();
    if (action === 'connect') return connect(actor);
    if (action === 'finish') return finish(actor, input);
    if (action === 'report' || action === 'rows') {
      const query = await queryForConnection();
      return action === 'report' ? searchSummary(query, input, clock()) : searchRows(query, input, clock());
    }
    throw reportError('Search Console endpoint not found.', 404, 'GSC_NOT_FOUND');
  }

  return { appOrigin, callback, dispatch };
}
