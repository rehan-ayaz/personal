import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, csv, download } from './api.js';
import { useResource, State, DataTable } from './components.jsx';

export function Overview() {
  const { data, error } = useResource(() => api('/overview'));
  if (!data) return <State error={error} loading={!error} />;
  return <>
    <div className="admin-stats">{[['Projects', data.counts.projects, 'content/projects'], ['Services', data.counts.services, 'content/services'], ['Leads', data.counts.leads, 'forms-leads/leads']].map(([title, count, path]) => <Link key={title} to={'/admin/' + path} className="admin-card admin-stat"><span>{title}</span><strong>{count}</strong><small>View records ↗</small></Link>)}</div>
    <div className="admin-report-grid"><section className="admin-card"><h2>Recent activity</h2><p className="admin-muted">Actions recorded by this admin application.</p><DataTable rows={data.recent} columns={[{ key: 'action', label: 'Action' }, { key: 'resource', label: 'Resource' }, { key: 'actor', label: 'By' }, { key: 'created', label: 'Time' }]} /></section>
      <section className="admin-card"><h2>Workspace</h2><dl className="admin-facts"><dt>Media files</dt><dd>{data.storage.count}</dd><dt>Media storage</dt><dd>{(data.storage.bytes / 1024 / 1024).toFixed(2)} MB</dd><dt>Admin accounts</dt><dd>{data.userCount}</dd></dl><Link className="admin-link-button" to="/admin/security-system/backups">Manage backups</Link><Link className="admin-link-button" to="/admin/seo/audit">Review SEO</Link></section>
    </div>
  </>;
}
export function Analytics() {
  const [days, setDays] = useState(30);
  const { data, error, refresh } = useResource(() => api('/analytics?days=' + days), [days]);
  if (!data) return <State error={error} loading={!error} />;
  const peak = Math.max(1, ...data.trend.map(item => item.views));
  return <>
    <div className="admin-toolbar"><select aria-label="Reporting period" value={days} onChange={event => setDays(Number(event.target.value))}>{[7, 30, 90, 365].map(value => <option key={value} value={value}>Last {value} days</option>)}</select><div><button onClick={refresh}>Refresh</button><button onClick={() => download('analytics.csv', csv(data.trend), 'text/csv')}>Export report</button></div></div>
    <div className="admin-report-grid"><section className="admin-card"><h2>Audience overview</h2><p className="admin-muted">Public page requests recorded by the application server.</p>{data.trend.length ? <div className="admin-chart" aria-label="Page requests by date">{data.trend.map(item => <div key={item.day}><span style={{ height: Math.max(3, item.views / peak * 180) }} title={item.day + ' · ' + item.views + ' views'} /><small>{item.day.slice(5)}</small></div>)}</div> : <div className="admin-chart-empty">No page requests recorded for this period.</div>}</section>
      <section className="admin-card"><h2>At a glance</h2><dl className="admin-facts"><dt>Page requests</dt><dd>{data.total.views}</dd><dt>Recorded days</dt><dd>{data.trend.length}</dd><dt>Reporting window</dt><dd>{days} days</dd></dl><p className="admin-note">Traffic served through the application server appears here. Requests served only by Vite or an external host are outside this report.</p></section></div>
    <div className="admin-report-grid"><section className="admin-card"><h2>Top pages</h2><DataTable rows={data.pages.map(item => ({ ...item, id: item.path }))} columns={[{ key: 'path', label: 'Page' }, { key: 'views', label: 'Requests' }]} /></section><section className="admin-card"><h2>Devices</h2><DataTable rows={data.devices.map(item => ({ ...item, id: item.device }))} columns={[{ key: 'device', label: 'Device' }, { key: 'views', label: 'Requests' }]} /></section></div>
    <section className="admin-card"><h2>Referrers</h2><DataTable rows={data.referrers.map(item => ({ ...item, id: item.referrer }))} columns={[{ key: 'referrer', label: 'Source' }, { key: 'views', label: 'Requests' }]} /></section>
  </>;
}
export function SeoReport({ mode }) {
  const { data, error, refresh } = useResource(() => api('/audit'), [mode]);
  if (!data) return <State error={error} loading={!error} />;
  const issues = data.filter(item => item.issues.length);
  return <>
    <div className="admin-toolbar"><p>{data.length} pages reviewed · {issues.length} need attention</p><div><button onClick={refresh}>Run audit</button><button onClick={() => download('seo-audit.csv', csv(data.map(item => ({ ...item, issues: item.issues.join('; ') }))), 'text/csv')}>Export findings</button></div></div>
    <section className="admin-card"><h2>{mode === 'sitemap' ? 'Published page sitemap' : 'Page metadata review'}</h2><p className="admin-note">Checks use saved CMS page metadata and local URL structure.</p>{mode === 'sitemap' && <a className="admin-link-button" href="/api/admin/sitemap">Download XML sitemap</a>}
      <DataTable rows={data} columns={[{ key: 'title', label: 'Page' }, { key: 'path', label: 'Path' }, { key: 'issues', label: 'Findings', render: value => value.length ? value.join(' · ') : 'Ready' }]} renderActions={() => <Link to="/admin/seo/page-seo">Edit metadata</Link>} />
    </section>
  </>;
}
export function LogPage({ kind }) {
  const { data, error, refresh } = useResource(() => api(kind === 'errors' ? '/errors' : '/activity'), [kind]);
  if (!data) return <State error={error} loading={!error} />;
  const columns = kind === 'errors' ? [{ key: 'code', label: 'Code' }, { key: 'message', label: 'Message' }, { key: 'created', label: 'Time' }] : [{ key: 'actor', label: 'User' }, { key: 'action', label: 'Action' }, { key: 'resource', label: 'Resource' }, { key: 'created', label: 'Time' }];
  return <><div className="admin-toolbar"><span>Latest {data.length} recorded events</span><div><button onClick={refresh}>Refresh</button><button onClick={() => download(kind + '.csv', csv(data), 'text/csv')}>Export CSV</button></div></div><section className="admin-card"><DataTable rows={data} columns={columns} /></section></>;
}
export function Performance() {
  const { data, error, refresh } = useResource(() => api('/performance'));
  if (!data) return <State error={error} loading={!error} />;
  return <section className="admin-card"><div className="admin-toolbar"><h2>Application health</h2><button onClick={refresh}>Refresh readings</button></div><dl className="admin-facts"><dt>Server uptime</dt><dd>{Math.floor(data.uptime / 60)} minutes</dd><dt>Resident memory</dt><dd>{(data.memory.rss / 1024 / 1024).toFixed(1)} MB</dd><dt>Database size</dt><dd>{(data.database / 1024 / 1024).toFixed(2)} MB</dd><dt>Database integrity</dt><dd>{data.integrity}</dd><dt>Runtime</dt><dd>{data.node}</dd><dt>Active sessions</dt><dd>{data.sessions}</dd></dl></section>;
}
export function Backups({ notify }) {
  const { data, error, refresh } = useResource(() => api('/backups'));
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  if (!data) return <State error={error} loading={!error} />;
  return <><div className="admin-toolbar"><p>Consistent SQLite snapshots, including content and accounts.</p><button className="admin-primary" disabled={busy} onClick={async () => { setBusy(true); setFailure(''); try { await api('/backups', { method: 'POST' }); notify('Database backup created.'); refresh(); } catch (reason) { setFailure(reason.message); } finally { setBusy(false); } }}>{busy ? 'Creating backup…' : 'Create backup'}</button></div>{failure && <p className="admin-error" role="alert">{failure}</p>}<section className="admin-card"><DataTable rows={data} columns={[{ key: 'name', label: 'File' }, { key: 'created', label: 'Created' }]} renderActions={row => <a href={'/api/admin/backups/' + row.id}>Download</a>} /></section></>;
}
