import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { api, setCsrf } from './api.js';
import { State } from './components.jsx';
import { CollectionPage, SettingsPage, MediaPage } from './ContentPages.jsx';
import { Analytics, SeoReport, LogPage, Performance, Backups } from './Reports.jsx';
import { Users, Roles, Tokens } from './AccountPages.jsx';
import SiteEditor, { WebsiteOverview } from './SiteEditor.jsx';
import AdminShell, { AccountProfile } from './AdminShell.jsx';
import PostsPage from './PostsPage.jsx';
import { adminPath, canAccessAdminPage, dashboard, getAdminPage } from './admin-navigation.js';
import { useSupabase } from '../data/site-api.js';
import CloudCms, { InquiryInbox } from './CloudCms.jsx';
import './admin.css';

const SearchPerformance = lazy(() => import('./SearchPerformance.jsx'));

function SignIn({ setup, onSession }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <div className="admin-auth"><section className="admin-card"><div className="admin-brand"><span className="admin-brand-mark">R</span><div>REHAN AYAZ<small>ADMIN WORKSPACE</small></div></div><h1>{setup ? 'Create your administrator account' : 'Welcome back'}</h1><p>{setup ? 'Set up the first account for this workspace.' : 'Sign in to manage content, leads, and your website workspace.'}</p>
    <form onSubmit={async event => {
      event.preventDefault(); setError(''); setBusy(true);
      const values = Object.fromEntries(new FormData(event.currentTarget));
      try { onSession(await api(setup ? '/setup' : '/login', { method: 'POST', body: values })); }
      catch (reason) { setError(reason.message); }
      finally { setBusy(false); }
    }}>
      {setup && <label>Your name<input name="name" required autoComplete="name" /></label>}
      <label>Email address<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required minLength={setup ? 12 : undefined} autoComplete={setup ? 'new-password' : 'current-password'} /></label>
      {setup && <><small>Use at least 12 characters.</small><label>Setup token (if configured)<input name="token" type="password" autoComplete="off" /></label></>}
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button className="admin-primary" disabled={busy}>{busy ? 'Please wait…' : setup ? 'Create administrator' : 'Sign in'}</button>
    </form><Link to="/">Return to website</Link></section></div>;
}

function PageContent({ page, notify, user }) {
  switch (page.kind) {
    case 'collection': return <CollectionPage page={page} notify={notify} />;
    case 'settings': return <SettingsPage name={page.resource} notify={notify} />;
    case 'analytics': return <Analytics />;
    case 'media': return <MediaPage page={page} notify={notify} />;
    case 'seo': case 'audit': case 'sitemap': return <SeoReport mode={page.kind} />;
    case 'activity': case 'errors': return <LogPage kind={page.kind} />;
    case 'performance': return <Performance />;
    case 'searchPerformance': return <Suspense fallback={<State loading />}><SearchPerformance /></Suspense>;
    case 'backups': return <Backups notify={notify} />;
    case 'users': return <Users page={page} notify={notify} currentUser={user} />;
    case 'roles': return <Roles page={page} notify={notify} />;
    case 'tokens': return <Tokens page={page} notify={notify} />;
    default: return <State error="This page is unavailable." />;
  }
}
export default function AdminApp() {
  return useSupabase ? <CloudCms /> : <LocalAdmin />;
}

function LocalAdmin() {
  const { pathname } = useLocation();
  const [session, setSession] = useState(null);
  const [failure, setFailure] = useState('');
  const [message, setMessage] = useState('');
  const setAccount = value => { setCsrf(value.csrf); setSession(value); };
  useEffect(() => { api('/session').then(setAccount).catch(error => setFailure(error.message)); }, []);
  useEffect(() => { if (!message) return; const timer = setTimeout(() => setMessage(''), 5000); return () => clearTimeout(timer); }, [message]);
  const slug = pathname.replace(/^\/(admin|dashboard)\/?/, '').replace(/\/$/, '');
  const page = getAdminPage(slug);
  useEffect(() => { document.title = (page?.title || 'Sign in') + ' | Rehan Ayaz Admin'; }, [page?.title]);

  if (!session?.user) return <div className="admin-root" data-admin-theme={localStorage.getItem('ra-admin-theme')}>
    {failure ? <div className="admin-auth"><section className="admin-card"><h1>Unable to reach the admin server</h1>
      <p>{failure}</p><p>Start the Node.js admin server and refresh this page.</p>
      <button onClick={() => window.location.reload()}>Try again</button></section></div>
      : !session ? <State loading /> : <SignIn setup={session.setupRequired} onSession={setAccount} />}
  </div>;
  if (!slug || pathname.startsWith('/dashboard')) return <Navigate to={adminPath(slug || dashboard)} replace />;

  async function signOut() {
    try { await api('/logout', { method: 'POST' }); setAccount({ user: null, setupRequired: false }); }
    catch (error) { setMessage(error.message); }
  }
  const { permissions, user, csrf } = session;
  return <AdminShell page={page} permissions={permissions} user={user} onSignOut={signOut}
    message={message} onDismiss={() => setMessage('')}>
    {!page ? <section className="admin-card"><p>This admin page does not exist.</p><Link to={adminPath(dashboard)}>Open dashboard</Link></section>
      : !canAccessAdminPage(page, permissions) ? <State error="Your account does not have access to this page." />
      : page.kind === 'site' ? <SiteEditor key={slug} section={page.resource} fields={page.fields} title={page.title} notify={setMessage}
        csrf={permissions.includes('*') || permissions.includes('media') ? csrf : undefined} />
      : page.kind === 'posts' ? <PostsPage route={page} user={user} notify={setMessage} csrf={permissions.includes('*') || permissions.includes('media') ? csrf : undefined} />
      : page.kind === 'overview' ? <WebsiteOverview permissions={permissions} />
      : page.kind === 'profile' ? <AccountProfile user={user} />
      : page.kind === 'comments' ? <section className="admin-card"><p>This website has no public comments.</p></section>
      : page.slug === 'forms-leads/submissions' ? <InquiryInbox />
      : <PageContent key={page.parentSlug || page.slug} page={page} notify={setMessage} user={user} />}
  </AdminShell>;
}
