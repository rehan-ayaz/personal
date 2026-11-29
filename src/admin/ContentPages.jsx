import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collections, settingsSchemas } from '../../shared/admin-schema.js';
import { api, csv, download } from './api.js';
import { useResource, State, RecordForm, EditorPanel, Confirm, Fields, formValue, parseValue, DataTable } from './components.jsx';
import { adminPath, editorPath } from './admin-navigation.js';

export function CollectionPage({ page, notify }) {
  const { resource: name, slug, parentSlug, action, id } = page;
  const definition = collections[name];
  const { data, error, refresh } = useResource(() => api('/records/' + name), [name]);
  const [removing, setRemoving] = useState(null);
  const [filter, setFilter] = useState('');
  const columns = definition.fields.filter(field => !['textarea', 'json'].includes(field.type)).slice(0, 4).map(field => ({ key: field.key, label: field.label }));
  if (action) {
    const backTo = adminPath(parentSlug);
    const editing = data?.find(item => item.id === id);
    if (action === 'edit' && !editing) return <EditorPanel backTo={backTo}>
      <State loading={!data && !error} error={error || (data && 'Record not found.')} />
    </EditorPanel>;
    return <RecordForm key={slug} fields={definition.fields} record={editing} backTo={backTo} onSave={async value => {
      await api('/records/' + name + (editing ? '/' + encodeURIComponent(id) : ''), {
        method: editing ? 'PUT' : 'POST', body: value, headers: editing ? { 'If-Match': editing.version } : {},
      });
      notify('Record saved.'); refresh();
    }} />;
  }
  if (!data) return <State error={error} loading={!error} />;
  const rows = filter ? data.filter(row => row.status === filter) : data;
  return <>
    <div className="admin-toolbar"><div><Link className="admin-action-link admin-primary" to={editorPath(slug, 'new')}>+ Add {definition.title === 'Pages' ? 'page' : 'record'}</Link><button onClick={() => download(name + '.csv', csv(rows), 'text/csv')}>Export CSV</button><button onClick={refresh}>Refresh</button></div>
      {definition.fields.find(field => field.key === 'status') && <select aria-label="Filter status" value={filter} onChange={event => setFilter(event.target.value)}><option value="">All statuses</option>{[...new Set(data.map(row => row.status).filter(Boolean))].map(status => <option key={status}>{status}</option>)}</select>}
    </div>
    <section className="admin-card"><DataTable rows={rows} columns={columns} renderActions={row => <><Link className="admin-action-link" to={editorPath(slug, 'edit', row.id)}>Edit</Link><button className="admin-text-danger" onClick={() => setRemoving(row)}>Remove</button></>} /></section>
    {removing && <Confirm message={'Remove "' + (removing.title || removing.name || removing.q || removing.email) + '"?'} onClose={() => setRemoving(null)} onConfirm={async () => { await api('/records/' + name + '/' + removing.id, { method: 'DELETE', headers: { 'If-Match': removing.version } }); notify('Record removed.'); refresh(); }} />}
  </>;
}

export function SettingsPage({ name, notify }) {
  const { data, error, refresh } = useResource(() => api('/settings/' + name), [name]);
  if (!data) return <State error={error} loading={!error} />;
  return <SettingsForm key={name + data.version} name={name} saved={data} notify={notify} refresh={refresh} />;
}
function SettingsForm({ name, saved, notify, refresh }) {
  const fields = settingsSchemas[name];
  const [value, setValue] = useState(() => formValue(saved.data, fields));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <section className="admin-card admin-form-card">
    {name === 'email' && <p className="admin-note">Save the mail server configuration for your delivery service. Credentials are managed on the server. Sending requires a configured mail transport.</p>}
    {['header', 'footer'].includes(name) && <p className="admin-note">These settings are stored in the CMS. Public website delivery uses its own content integration.</p>}
    {name === 'tracking' && <p className="admin-note">Save property identifiers for your analytics integration. Identifiers alone do not install a tracker on the public website.</p>}
    <form onSubmit={async event => { event.preventDefault(); setBusy(true); setError(''); try { await api('/settings/' + name, { method: 'PUT', body: parseValue(value, fields), headers: { 'If-Match': saved.version } }); notify('Settings saved.'); refresh(); } catch (reason) { setError(reason.message); } finally { setBusy(false); } }}>
      <Fields fields={fields} value={value} onChange={setValue} />
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-actions"><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button></div>
    </form>
  </section>;
}

export function MediaUploadForm({ backTo, accept, hint, upload, onUploaded }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  return <EditorPanel backTo={backTo} backLabel="Back to media">
    <form onSubmit={async event => {
      event.preventDefault();
      const file = new FormData(event.currentTarget).get('file');
      setBusy(true); setUploadError('');
      try {
        if (file.size > 20 * 1024 * 1024) throw new Error('Maximum file size is 20 MB.');
        await upload(file);
        onUploaded();
        navigate(backTo, { replace: true });
      } catch (reason) { setUploadError(reason.message); } finally { setBusy(false); }
    }}>
      <label>Media file<input name="file" type="file" accept={accept} required disabled={busy} /></label>
      <small>{hint} · up to 20 MB</small>
      {uploadError && <p className="admin-error" role="alert">{uploadError}</p>}
      <div className="admin-actions"><button className="admin-primary" disabled={busy}>{busy ? 'Uploading…' : 'Upload media'}</button></div>
    </form>
  </EditorPanel>;
}

async function uploadLocalMedia(file) {
  const session = await api('/session');
  const response = await fetch('/api/admin/media', { method: 'POST', headers: { 'Content-Type': file.type, 'X-File-Name': encodeURIComponent(file.name), 'X-CSRF-Token': session.csrf }, body: file });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
}

export function MediaPage({ page, notify }) {
  const { data, error, refresh } = useResource(() => Promise.all([api('/media'), api('/records/folders')]));
  const [query, setQuery] = useState('');
  const [folder, setFolder] = useState('');
  const [removing, setRemoving] = useState(null);
  const backTo = adminPath(page.parentSlug || page.slug);
  if (page.action === 'new') return <MediaUploadForm backTo={backTo} accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
    hint="PNG, JPEG, WebP, GIF, PDF" upload={uploadLocalMedia} onUploaded={() => { notify('Media uploaded.'); refresh(); }} />;
  if (!data) return <State error={error} loading={!error} />;
  const [media, folders] = data;
  if (page.action === 'edit') {
    const item = media.find(entry => entry.id === page.id);
    if (!item) return <EditorPanel backTo={backTo}><State error="Media not found." /></EditorPanel>;
    const fields = [
      { key: 'alt', label: 'Alternative text', type: 'text' },
      { key: 'folder', label: 'Folder', type: 'select', options: folders.map(entry => ({ value: entry.id, label: entry.name })) },
    ];
    return <RecordForm key={page.slug} record={item} fields={fields} backTo={backTo} onSave={async value => {
      await api('/media/' + encodeURIComponent(item.id), { method: 'PUT', body: value }); notify('Media details saved.'); refresh();
    }} />;
  }
  return <>
    <div className="admin-toolbar"><Link className="admin-action-link admin-primary" to={editorPath(page.slug, 'new')}>+ Upload media</Link></div>
    <div className="admin-toolbar"><input type="search" aria-label="Search media" placeholder="Search media…" value={query} onChange={event => setQuery(event.target.value)} /><select aria-label="Filter folder" value={folder} onChange={event => setFolder(event.target.value)}><option value="">All folders</option>{folders.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
    <div className="admin-media-grid">{media.filter(item => item.name.toLowerCase().includes(query.toLowerCase()) && (!folder || item.folder === folder)).map(item => <article key={item.id} className="admin-card admin-media-card">
      {item.mime.startsWith('image/') ? <img src={'/api/admin/media/' + item.id} alt={item.alt || item.name} /> : <div className="admin-file-icon">PDF</div>}
      <h2>{item.name}</h2><p>{(item.size / 1024).toFixed(1)} KB</p><div className="admin-row-actions"><a href={'/api/admin/media/' + item.id} target="_blank" rel="noreferrer">View</a><Link className="admin-action-link" to={editorPath(page.slug, 'edit', item.id)}>Edit</Link><button className="admin-text-danger" onClick={() => setRemoving(item)}>Remove</button></div>
    </article>)}</div>{!media.length && <State />}
    {removing && <Confirm message={'Remove ' + removing.name + '?'} onClose={() => setRemoving(null)} onConfirm={async () => { await api('/media/' + removing.id, { method: 'DELETE' }); notify('Media removed.'); refresh(); }} />}
  </>;
}
