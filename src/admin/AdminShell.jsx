import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import AdminIcon from './AdminIcon.jsx';
import { adminPath, dashboard, navigationFor } from './admin-navigation.js';
import { Modal, State, useResource } from './components.jsx';
import { listSupabaseInquiries } from '../data/site-api.js';
import { api } from './api.js';

const languages = [
  ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['ar', 'العربية'],
  ['de', 'Deutsch'], ['zh', '中文'], ['it', 'Italiano'], ['ru', 'Русский'],
];
const palettes = { teal: 'Teal', blue: 'Blue', violet: 'Violet' };

function usePreference(key, fallback) {
  const [value, setValue] = useState(() => localStorage.getItem(key) || fallback);
  useEffect(() => { localStorage.setItem(key, value); }, [key, value]);
  return [value, setValue];
}

function Sidebar({ items, page, open, user }) {
  const [query, setQuery] = useState('');
  const filter = query.trim().toLowerCase();
  const activeSlug = page?.parentSlug || page?.slug;
  return (
    <aside className={'admin-sidebar' + (open ? ' is-open' : '')} id="admin-sidebar">
      <Link to={adminPath(dashboard)} className="admin-brand">
        <span className="admin-brand-mark">R</span><div>Rehan Ayaz<small>Portfolio CMS</small></div>
      </Link>
      <div className="admin-sidebar-filter">
        <AdminIcon name="search" />
        <input className="admin-menu-search" type="search" value={query} onChange={event => setQuery(event.target.value)}
          aria-label="Filter sections" placeholder="Filter sections…" />
      </div>
      <nav className="admin-navigation" aria-label="Admin navigation">
        {items.map(item => {
          const pages = filter ? item.pages.filter(entry => (item.title + ' ' + entry.title).toLowerCase().includes(filter)) : item.pages;
          if (!pages.length) return null;
          const label = <><AdminIcon name={item.icon} /><span>{item.title}</span></>;
          if (item.pages.length === 1) {
            return <NavLink className={'admin-nav-row' + (activeSlug === pages[0].slug ? ' active' : '')} end key={item.title} to={adminPath(pages[0].slug)}>{label}</NavLink>;
          }
          if (item.primary) {
            const [primary, ...children] = item.pages;
            return <div key={item.title}>
              <Link className={'admin-nav-row' + (page?.group === item.title ? ' active' : '')} to={adminPath(primary.slug)}
                aria-current={page?.slug === primary.slug ? 'page' : undefined}>{label}</Link>
              {(filter || page?.group === item.title) && <div className="admin-nav-children">
                {children.filter(entry => pages.includes(entry)).map(entry => <NavLink key={entry.slug} to={adminPath(entry.slug)} end>{entry.title}</NavLink>)}
              </div>}
            </div>;
          }
          const active = pages.some(entry => entry.slug === activeSlug);
          return <details className={active ? 'admin-nav-group is-active' : 'admin-nav-group'} key={item.title} open={Boolean(filter) || active}>
            <summary className="admin-nav-row">{label}<span className="admin-nav-arrow"><AdminIcon name="chevron" /></span></summary>
            <div className="admin-nav-children">
              {pages.map(entry => <NavLink key={entry.slug} to={adminPath(entry.slug)} end
                className={entry.slug === activeSlug ? 'active' : undefined}>{entry.title}</NavLink>)}
            </div>
          </details>;
        })}
      </nav>
      <Link to={adminPath('pages/profile')} className="admin-sidebar-account">
        <span className="admin-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
        <span>{user.name}<small>{user.role}</small></span>
      </Link>
    </aside>
  );
}

function ToolbarButton({ icon, label, children, ...props }) {
  return <button className="admin-header-button" type="button" aria-label={label} title={label} {...props}>
    <AdminIcon name={icon} />{children}
  </button>;
}

function FindPage({ items, onClose }) {
  const [query, setQuery] = useState('');
  const filter = query.trim().toLowerCase();
  const results = items.flatMap(item => item.pages
    .filter(page => (page.title + ' ' + item.title).toLowerCase().includes(filter))
    .map(page => ({ ...page, section: item.title, icon: item.icon })));

  return <Modal title="Search or jump to" onClose={onClose}>
    <input type="search" autoFocus aria-label="Search admin pages" placeholder="Search admin pages…" value={query}
      onChange={event => setQuery(event.target.value)} />
    <div className="admin-command-results">
      {results.map(page => <Link to={adminPath(page.slug)} onClick={onClose} key={page.slug}>
        <AdminIcon name={page.icon} /><span>{page.title}</span><small>{page.section}</small>
      </Link>)}
      {!results.length && <State error="No matching pages." />}
    </div>
  </Modal>;
}

function AppearanceOptions({ preference: { mode, setMode, density, setDensity, accent, setAccent } }) {
  return <div className="admin-appearance-options">
    <label>Color mode <select value={mode} onChange={event => setMode(event.target.value)}>
      <option value="dark">Dark</option><option value="light">Light</option><option value="system">Match device</option>
    </select></label>
    <label>Accent <select value={accent} onChange={event => setAccent(event.target.value)}>
      {Object.entries(palettes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <label>Sidebar density <select value={density} onChange={event => setDensity(event.target.value)}>
      <option value="normal">Comfortable</option><option value="compact">Compact</option>
    </select></label>
  </div>;
}

function HeaderNotifications({ cloud, mayRead, locale, onClose }) {
  const notifications = useResource(() => cloud ? listSupabaseInquiries()
    : mayRead ? api('/records/notifications') : Promise.resolve([]));
  const entries = (notifications.data || []).filter(entry => entry.status === (cloud ? 'New' : 'Unread')).slice(0, 5);
  return <>
    {notifications.error ? <State error={notifications.error} /> : !notifications.data ? <State loading />
      : entries.length ? <ul className="admin-header-notifications">{entries.map(entry => (
        <li key={entry.id}>
          <strong>{cloud ? 'New inquiry · ' + entry.project : entry.title}</strong>
          {entry.created && <small>{new Date(entry.created).toLocaleDateString(locale)}</small>}
        </li>
      ))}</ul> : <p>No unread notifications.</p>}
    {(mayRead || cloud) && <Link to={adminPath(cloud ? 'forms-leads/submissions' : 'pages/notifications')} onClick={onClose}>
      {cloud ? 'Open inquiries' : 'View all notifications'}
    </Link>}
  </>;
}

export function AccountProfile({ user }) {
  return <section className="admin-card admin-profile-card">
    <span className="admin-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
    <div><h2>{user.name}</h2><p>{user.email}</p><small>{user.role}</small></div>
  </section>;
}

export default function AdminShell({ page, permissions, user, cloud = false, onSignOut, message, onDismiss, children }) {
  const { pathname } = useLocation();
  const items = navigationFor(permissions, cloud);
  const [mode, setMode] = usePreference('ra-admin-theme', 'dark');
  const [density, setDensity] = usePreference('ra-admin-density', 'normal');
  const [accent, setAccent] = usePreference('ra-admin-accent', 'teal');
  const [locale, setLocale] = usePreference('ra-admin-language', 'en');
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const [isMobile, setIsMobile] = useState(() => matchMedia('(max-width: 800px)').matches);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [full, setFull] = useState(Boolean(document.fullscreenElement));
  const [popup, setPopup] = useState('');
  const [dialog, setDialog] = useState('');
  const header = useRef(null);
  const shell = useRef(null);
  const scrollArea = useRef(null);
  const theme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
  const preference = { mode, setMode, density, setDensity, accent, setAccent };
  const closePopup = () => setPopup('');
  const togglePopup = id => setPopup(current => current === id ? '' : id);
  const openDialog = id => { closePopup(); setDialog(id); };

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const update = event => setSystemDark(event.matches);
    query.addEventListener('change', update);
    const mobile = matchMedia('(max-width: 800px)');
    const updateMobile = event => {
      setIsMobile(event.matches);
      setMobileOpen(false);
    };
    mobile.addEventListener('change', updateMobile);
    const updateFullscreen = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => {
      query.removeEventListener('change', update);
      mobile.removeEventListener('change', updateMobile);
      document.removeEventListener('fullscreenchange', updateFullscreen);
    };
  }, []);
  useEffect(() => {
    setMobileOpen(false);
    setPopup('');
    setDialog('');
    scrollArea.current?.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    const handleKey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPopup('');
        setDialog('search');
      } else if (event.key === 'Escape') {
        setPopup('');
        setMobileOpen(false);
      }
    };
    const handleOutside = event => {
      if (!header.current?.contains(event.target)) setPopup('');
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handleOutside);
    };
  }, []);
  async function toggleFullscreen() {
    closePopup();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await shell.current?.requestFullscreen();
    } catch { setFull(Boolean(document.fullscreenElement)); }
  }
  function toggleSidebar() {
    if (isMobile) setMobileOpen(value => !value);
    else setNavCollapsed(value => !value);
  }
  const canReadNotices = permissions.includes('*') || permissions.includes('settings');
  const canManageUsers = permissions.includes('*') || permissions.includes('users');
  const quickLinks = items.filter(item => ['Home', 'Posts', 'Media', 'Contact Forms', 'Security'].includes(item.title));

  return (
    <div className={'admin-root' + (navCollapsed ? ' admin-nav-collapsed' : '')}
      data-admin-theme={theme} data-admin-density={density} data-admin-accent={accent} ref={shell}>
      {mobileOpen && <button className="admin-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <Sidebar items={items} page={page} open={mobileOpen} user={user} />
      <div className="admin-shell" ref={scrollArea}>
        <header className="admin-header" ref={header}>
          <ToolbarButton icon="sidebar" label="Toggle navigation" aria-controls="admin-sidebar"
            aria-expanded={isMobile ? mobileOpen : !navCollapsed} onClick={toggleSidebar} />
          <button type="button" className="admin-header-search" aria-label="Search or jump to" onClick={() => openDialog('search')}>
            <AdminIcon name="search" /><span>Search or jump to…</span><kbd>Ctrl K</kbd>
          </button>
          <div className="admin-header-actions">
            <div className="admin-header-extra">
              <ToolbarButton icon="globe" label="Change language" aria-expanded={popup === 'language'} onClick={() => togglePopup('language')}>
                <span className="admin-language-code">{locale.toUpperCase()}</span>
              </ToolbarButton>
              <ToolbarButton icon={full ? 'shrink' : 'expand'} label={full ? 'Exit fullscreen' : 'Toggle fullscreen'}
                aria-pressed={full} disabled={!document.fullscreenEnabled} onClick={toggleFullscreen} />
            </div>
            <ToolbarButton icon={theme === 'dark' ? 'sun' : 'moon'} label={'Use ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'}
              onClick={() => setMode(theme === 'dark' ? 'light' : 'dark')} />
            <div className="admin-header-extra">
              <ToolbarButton icon="apps" label="Quick apps" aria-expanded={popup === 'apps'} onClick={() => togglePopup('apps')} />
              <ToolbarButton icon="cart" label="Shopping cart" aria-expanded={popup === 'cart'} onClick={() => togglePopup('cart')} />
            </div>
            <ToolbarButton icon="bell" label="Notifications" aria-expanded={popup === 'notifications'} onClick={() => togglePopup('notifications')} />
            <Link to="/" className="admin-header-website" title="Live website" aria-label="Live website"><AdminIcon name="external" /><span>Live website</span></Link>
            <button type="button" className="admin-header-button admin-account-trigger" aria-label="Account menu" title="Account menu"
              aria-expanded={popup === 'account'} onClick={() => togglePopup('account')}>
              <span className="admin-avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            </button>
            <div className="admin-header-extra">
              <ToolbarButton icon="settings" label="Open theme customizer" onClick={() => openDialog('appearance')} />
            </div>
            <div className="admin-header-overflow">
              <ToolbarButton icon="more" label="More header actions" aria-expanded={popup === 'more'} onClick={() => togglePopup('more')} />
            </div>
          </div>
          {popup && <section className="admin-header-popover" aria-label={{
            language: 'Language', apps: 'Quick apps', cart: 'Shopping cart', notifications: 'Notifications', account: 'Account', more: 'More header actions',
          }[popup]}>
            {popup === 'language' && <>
              <h2>Language</h2><p>Choose the locale for dates in the admin panel.</p>
              <div className="admin-language-options">
                {languages.map(([value, label]) => <button type="button" key={value} aria-pressed={value === locale}
                  onClick={() => { setLocale(value); closePopup(); }}>{label}</button>)}
              </div>
            </>}
            {popup === 'apps' && <><h2>Quick apps</h2><div className="admin-app-shortcuts">
              {quickLinks.map(item => <Link key={item.title} to={adminPath(item.pages[0].slug)} onClick={closePopup}>
                <AdminIcon name={item.icon} />{item.title}</Link>)}
            </div></>}
            {popup === 'cart' && <><h2>Shopping cart</h2><p>Your cart is empty.</p></>}
            {popup === 'notifications' && <><h2>Notifications</h2>
              <HeaderNotifications cloud={cloud} mayRead={canReadNotices} locale={locale} onClose={closePopup} />
            </>}
            {popup === 'account' && <><h2>{user.name}</h2><p>{user.role}</p><div className="admin-popover-list">
              <Link to={adminPath('pages/profile')} onClick={closePopup}><AdminIcon name="user" />View profile</Link>
              {canManageUsers && <Link to={adminPath('users-roles/all-users')} onClick={closePopup}><AdminIcon name="settings" />Account settings</Link>}
              <button type="button" onClick={() => { closePopup(); onSignOut(); }}><AdminIcon name="logout" />Sign out</button>
            </div></>}
            {popup === 'more' && <><h2>More actions</h2><div className="admin-popover-list">
              <button type="button" onClick={() => setPopup('language')}><AdminIcon name="globe" />Change language</button>
              <button type="button" disabled={!document.fullscreenEnabled} onClick={toggleFullscreen}><AdminIcon name={full ? 'shrink' : 'expand'} />{full ? 'Exit fullscreen' : 'Fullscreen'}</button>
              <button type="button" onClick={() => setPopup('apps')}><AdminIcon name="apps" />Quick apps</button>
              <button type="button" onClick={() => setPopup('cart')}><AdminIcon name="cart" />Shopping cart</button>
              <button type="button" onClick={() => openDialog('appearance')}><AdminIcon name="settings" />Customize theme</button>
            </div></>}
          </section>}
        </header>
        <main className="admin-main">
          <div className="admin-breadcrumb"><Link to={adminPath(dashboard)}>Workspace</Link><AdminIcon name="chevron" /><span>{page?.group || 'Navigation'}</span></div>
          {(page?.kind !== 'posts' || page.action) && <div className="admin-page-heading"><h1>{page?.title || 'Page not found'}</h1></div>}
          {page?.kind === 'preferences' ? <section className="admin-card admin-form-card"><AppearanceOptions preference={preference} /></section> : children}
        </main>
        <footer className="admin-footer">© {new Date().getFullYear()} Rehan Ayaz · Admin Workspace</footer>
      </div>
      {message && <div className="admin-toast" role="status">{message}<button type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button></div>}
      {dialog === 'search' && <FindPage items={items} onClose={() => setDialog('')} />}
      {dialog === 'appearance' && <Modal title="Theme customizer" onClose={() => setDialog('')}><AppearanceOptions preference={preference} /></Modal>}
    </div>
  );
}

