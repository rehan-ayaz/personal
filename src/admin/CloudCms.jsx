import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  getSupabaseSession, listSupabaseInquiries, listWebsiteImages, signInSupabase, signOutSupabase,
  updateSupabaseInquiry, uploadWebsiteImage, useSupabase, verifySupabaseAccess,
} from '../data/site-api.js';
import { State, useResource } from './components.jsx';
import SiteEditor, { WebsiteOverview } from './SiteEditor.jsx';
import AdminShell, { AccountProfile } from './AdminShell.jsx';
import PostsPage from './PostsPage.jsx';
import { MediaUploadForm } from './ContentPages.jsx';
import { adminPath, dashboard, editorPath, getAdminPage } from './admin-navigation.js';
import { api } from './api.js';

const access = ['*'];
const SearchPerformance = lazy(() => import('./SearchPerformance.jsx'));

function CloudSignIn({ onSession }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function signIn(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try { onSession(await signInSupabase(values.get('email'), values.get('password'))); }
    catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <div className="admin-auth"><section className="admin-card">
    <h1>Rehan Ayaz Portfolio CMS</h1>
    <p>Sign in with your authorized Supabase account.</p>
    <form onSubmit={signIn}>
      <label>Email address<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <State error={error} />}
      <button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
    <Link to="/">Return to website</Link>
  </section></div>;
}

export function InquiryInbox() {
  const inbox = useResource(() => useSupabase ? listSupabaseInquiries() : api('/records/submissions'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);
  async function update(entry, status) {
    setError('');
    setBusy(entry.id);
    try {
      if (useSupabase) await updateSupabaseInquiry(entry.id, status);
      else await api('/records/submissions/' + entry.id, { method: 'PUT', headers: { 'If-Match': entry.version }, body: { ...entry, status } });
      inbox.refresh();
    } catch (failure) {
      setError(failure.message);
    } finally { setBusy(null); }
  }
  const statuses = ['New', 'Reviewed', 'Replied', 'Archived'];
  if (!inbox.data) return <State loading={!inbox.error} error={inbox.error} />;
  if (!inbox.data.length) return <State />;
  return <section className="admin-card">
    {error && <State error={error} />}
    {inbox.data.map(entry => <details className="admin-cms-entry" key={entry.id}>
      <summary>{entry.name} · {entry.project || entry.form || 'Website inquiry'} · {entry.status}</summary>
      <p><a href={'mailto:' + entry.email}>{entry.email}</a></p>
      <p>{entry.budget}</p>
      <p className="admin-cms-message">{entry.message}</p>
      <label>Inquiry status <select value={entry.status} onChange={event => update(entry, event.target.value)} disabled={busy === entry.id}>
        {statuses.map(status => <option key={status}>{status}</option>)}
      </select></label>
    </details>)}
  </section>;
}

function CloudMedia({ page, notify }) {
  const media = useResource(listWebsiteImages);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  async function copy(url) {
    try {
      await navigator.clipboard.writeText(url);
      setInfo('Image URL copied.');
    } catch (failure) { setError(failure.message); }
  }
  if (page.action === 'new') return <MediaUploadForm backTo={adminPath(page.parentSlug)}
    accept="image/png,image/jpeg,image/gif,image/webp" hint="PNG, JPEG, GIF, WebP" upload={uploadWebsiteImage}
    onUploaded={() => { media.refresh(); notify('Image uploaded.'); }} />;
  return <>
    <div className="admin-toolbar"><Link className="admin-action-link admin-primary" to={editorPath(page.slug, 'new')}>+ Upload image</Link></div>
    {info && <p role="status">{info}</p>}
    {error && <State error={error} />}
    {media.data ? <div className="admin-media-grid">{media.data.map(asset => <section className="admin-card admin-media-card" key={asset.name}>
      <img src={asset.url} alt="" loading="lazy" />
      <a href={asset.url} target="_blank" rel="noreferrer">Open image</a>
      <button type="button" onClick={() => copy(asset.url)}>Copy image URL</button>
    </section>)}</div> : <State error={media.error} loading={!media.error} />}
  </>;
}

export default function CloudCms() {
  const { pathname } = useLocation();
  const [session, setSession] = useState(undefined);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    async function restore() {
      const current = await getSupabaseSession();
      let authorized = false;
      try { authorized = Boolean(current && await verifySupabaseAccess(current)); }
      catch { authorized = false; }
      if (active) setSession(authorized ? current : null);
    }
    restore();
    return () => { active = false; };
  }, []);
  useEffect(() => { if (!message) return; const timer = setTimeout(() => setMessage(''), 5000); return () => clearTimeout(timer); }, [message]);

  const slug = pathname.replace(/^\/(admin|dashboard)\/?/, '').replace(/\/$/, '');
  const page = getAdminPage(slug, true);
  useEffect(() => { document.title = (page?.title || 'Sign in') + ' | Rehan Ayaz Admin'; }, [page?.title]);
  if (session === undefined) return <div className="admin-root"><State loading /></div>;
  if (!session) return <div className="admin-root" data-admin-theme={localStorage.getItem('ra-admin-theme')}><CloudSignIn onSession={setSession} /></div>;
  if (!slug || pathname.startsWith('/dashboard')) return <Navigate to={adminPath(slug || dashboard)} replace />;

  async function logOut() {
    try { await signOutSupabase(); }
    finally { setSession(null); }
  }
  const account = session.user;
  const user = { name: account?.user_metadata?.full_name || account?.email || 'Administrator', email: account?.email, role: 'Administrator' };
  return <AdminShell page={page} permissions={access} user={user} cloud onSignOut={logOut}
    message={message} onDismiss={() => setMessage('')}>
    {!page ? <section className="admin-card"><p>This admin page does not exist.</p><Link to={adminPath(dashboard)}>Open dashboard</Link></section>
      : page.kind === 'site' ? <SiteEditor key={slug} section={page.resource} fields={page.fields} title={page.title} notify={setMessage} csrf="" />
      : page.kind === 'posts' ? <PostsPage route={page} user={user} notify={setMessage} csrf="" />
      : page.kind === 'media' ? <CloudMedia page={page} notify={setMessage} />
      : page.kind === 'profile' ? <AccountProfile user={user} />
      : page.kind === 'overview' ? <WebsiteOverview permissions={access} />
      : page.kind === 'searchPerformance' ? <Suspense fallback={<State loading />}><SearchPerformance /></Suspense>
      : page.kind === 'comments' ? <section className="admin-card"><p>This website has no public comments.</p></section>
      : page.kind === 'console' ? <section className="admin-card"><a href={page.href} target="_blank" rel="noreferrer">Open {page.consoleLabel} ↗</a></section>
      : page.slug === 'forms-leads/submissions' ? <InquiryInbox /> : null}
  </AdminShell>;
}
