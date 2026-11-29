const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const useSupabase = import.meta.env.VITE_CMS_BACKEND === 'supabase' && Boolean(projectUrl && publicKey);
const authKey = 'portfolio-cms-supabase-session';
let refreshPromise;

function announceContentUpdate() {
  localStorage.setItem('portfolio-cms-updated', String(Date.now()));
}

async function responseData(response) {
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('The content server did not return data. Check that the CMS backend is running.');
  }
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error_description || data.message || data.error || 'The request failed.'), { status: response.status, code: data.code });
  return data;
}

async function supabase(path, { token, body, headers, ...options } = {}) {
  return responseData(await fetch(projectUrl + path, {
    ...options,
    headers: { apikey: publicKey, ...(token && { Authorization: 'Bearer ' + token }), 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

function setSession(session) {
  sessionStorage.setItem(authKey, JSON.stringify({ ...session, expiry: Date.now() + session.expires_in * 1000 }));
  return session;
}

export async function getSupabaseSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(authKey));
    if (!session) return null;
    if (Date.now() + 30000 < session.expiry) return session;
    if (!refreshPromise) {
      refreshPromise = supabase('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST', body: { refresh_token: session.refresh_token },
      }).then(setSession).finally(() => { refreshPromise = undefined; });
    }
    return await refreshPromise;
  } catch {
    sessionStorage.removeItem(authKey);
    return null;
  }
}

export async function signInSupabase(email, password) {
  const session = await supabase('/auth/v1/token?grant_type=password', {
    method: 'POST', body: { email, password },
  });
  const canEdit = await verifySupabaseAccess(session);
  if (!canEdit) {
    await fetch(projectUrl + '/auth/v1/logout?scope=local', {
      method: 'POST', headers: { apikey: publicKey, Authorization: 'Bearer ' + session.access_token },
    });
    throw new Error('This account does not have Portfolio CMS access.');
  }
  return setSession(session);
}

export function verifySupabaseAccess(session) {
  return supabase('/rest/v1/rpc/portfolio_is_admin', { method: 'POST', token: session.access_token, body: {} });
}

export async function signOutSupabase() {
  const session = await getSupabaseSession();
  sessionStorage.removeItem(authKey);
  if (session) await fetch(projectUrl + '/auth/v1/logout?scope=local', {
    method: 'POST', headers: { apikey: publicKey, Authorization: 'Bearer ' + session.access_token },
  });
}

async function withSession(path, options) {
  const session = await getSupabaseSession();
  if (!session) throw new Error('Your session expired. Sign in again.');
  return supabase(path, { ...options, token: session.access_token });
}

export async function requestSearchConsole(action, options) {
  try { return await withSession('/functions/v1/search-console/' + action, options); }
  catch (error) {
    if (error instanceof TypeError || error.status === 404) {
      throw Object.assign(new Error('The Search Console Edge Function is unavailable. Deploy it and configure the admin origin.'), { code: 'GSC_UNCONFIGURED' });
    }
    throw error;
  }
}

export async function fetchWebsite(signal) {
  if (useSupabase) {
    const rows = await supabase('/rest/v1/portfolio_content?select=section,data', { signal, cache: 'no-store' });
    return Object.fromEntries(rows.map(row => [row.section, row.data]));
  }
  return responseData(await fetch('/api/site', { signal, cache: 'no-store' }));
}

export async function readSupabaseSection(section) {
  const rows = section === 'blogs'
    ? await withSession('/rest/v1/rpc/portfolio_read_posts', { method: 'POST', body: {} })
    : await withSession('/rest/v1/portfolio_content?section=eq.' + encodeURIComponent(section) + '&select=section,data,version');
  if (!rows.length) throw new Error('This website section has not been migrated.');
  return rows[0];
}

export async function saveSupabaseSection(section, version, data) {
  const rows = section === 'blogs'
    ? await withSession('/rest/v1/rpc/portfolio_save_posts', { method: 'POST', body: { p_version: version, p_posts: data } })
    : await withSession('/rest/v1/portfolio_content?section=eq.' + encodeURIComponent(section) + '&version=eq.' + version + '&select=section,data,version', {
      method: 'PATCH', body: { data }, headers: { Prefer: 'return=representation' },
    });
  if (!rows.length) throw new Error('This section changed in another session. Reload the section before saving.');
  return rows[0];
}

export async function saveWebsiteSection(localApi, section, version, data) {
  const result = useSupabase ? await saveSupabaseSection(section, version, data)
    : await localApi('/site/' + section, { method: 'PUT', headers: { 'If-Match': version }, body: data });
  announceContentUpdate();
  return result;
}

export function sendWebsiteInquiry(values) {
  if (useSupabase) return supabase('/rest/v1/rpc/portfolio_submit_inquiry', { method: 'POST', body: { inquiry: values } });
  return fetch('/api/site/inquiry', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values),
  }).then(responseData);
}

export function listSupabaseInquiries() {
  return withSession('/rest/v1/portfolio_inquiries?order=created.desc&limit=200');
}

export function updateSupabaseInquiry(id, status) {
  return withSession('/rest/v1/portfolio_inquiries?id=eq.' + encodeURIComponent(id), {
    method: 'PATCH', body: { status }, headers: { Prefer: 'return=representation' },
  });
}

export async function listWebsiteImages() {
  const assets = await withSession('/storage/v1/object/list/portfolio-media', {
    method: 'POST', body: { prefix: '', limit: 100, sortBy: { column: 'created_at', order: 'desc' } },
  });
  return assets.filter(asset => asset.id).map(asset => ({
    ...asset, url: projectUrl + '/storage/v1/object/public/portfolio-media/' + encodeURIComponent(asset.name),
  }));
}

export async function uploadWebsiteImage(file, csrf) {
  if (!useSupabase) {
    const response = await fetch('/api/admin/media', {
      method: 'POST', headers: { 'Content-Type': file.type, 'X-File-Name': encodeURIComponent(file.name), 'X-CSRF-Token': csrf }, body: file,
    });
    const asset = await responseData(response);
    return '/api/site/media/' + asset.id;
  }
  const session = await getSupabaseSession();
  if (!session) throw new Error('Your session expired. Sign in again.');
  const extension = ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' })[file.type];
  if (!extension || file.size > 20 * 1024 * 1024) throw new Error('Choose a PNG, JPEG, WebP or GIF under 20 MB.');
  const name = crypto.randomUUID() + '.' + extension;
  await responseData(await fetch(projectUrl + '/storage/v1/object/portfolio-media/' + name, {
    method: 'POST', headers: { apikey: publicKey, Authorization: 'Bearer ' + session.access_token, 'Content-Type': file.type }, body: file,
  }));
  return projectUrl + '/storage/v1/object/public/portfolio-media/' + name;
}

