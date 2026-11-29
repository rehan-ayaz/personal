import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import { permissions } from '../../shared/admin-schema.js';
import { useResource, State, DataTable, RecordForm, EditorPanel, Confirm } from './components.jsx';
import { adminPath, editorPath } from './admin-navigation.js';

export function Users({ page, notify, currentUser }) {
  const { data, error, refresh } = useResource(() => Promise.all([api('/users'), api('/roles')]));
  const [removing, setRemoving] = useState(null);
  if (!data) return <State error={error} loading={!error} />;
  const [users, roles] = data;
  if (page.action) {
    const backTo = adminPath(page.parentSlug);
    const editing = page.action === 'edit';
    const record = editing ? users.find(user => user.id === page.id) : { active: true, role: 'Editor' };
    if (!record) return <EditorPanel backTo={backTo}><State error="User not found." /></EditorPanel>;
    const fields = [{ key: 'name', label: 'Name', required: true }, { key: 'email', label: 'Email', type: 'email', required: true }, { key: 'role', label: 'Role', type: 'select', options: roles.map(role => role.name), required: true }, { key: 'active', label: 'Account status', type: 'select', options: ['Active', 'Inactive'] }, { key: 'password', label: editing ? 'New password (optional)' : 'Password', type: 'password', required: !editing }];
    return <RecordForm key={page.slug} record={{ ...record, active: record.active ? 'Active' : 'Inactive', password: '' }} fields={fields} backTo={backTo} onSave={async value => {
      await api('/users' + (editing ? '/' + encodeURIComponent(page.id) : ''), { method: editing ? 'PUT' : 'POST', body: { ...value, active: value.active === 'Active' } });
      notify('Account saved. Updated accounts must sign in again.'); refresh();
    }} />;
  }
  return <><div className="admin-toolbar"><span>{users.length} accounts</span><Link className="admin-action-link admin-primary" to={editorPath(page.slug, 'new')}>+ Add user</Link></div><section className="admin-card"><DataTable rows={users} columns={[{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'active', label: 'Status', render: value => value ? 'Active' : 'Inactive' }]} renderActions={row => <><Link className="admin-action-link" to={editorPath(page.slug, 'edit', row.id)}>Edit</Link>{row.id !== currentUser.id && <button className="admin-text-danger" onClick={() => setRemoving(row)}>Remove</button>}</>} /></section>
    {removing && <Confirm message={'Remove access for ' + removing.email + '?'} onClose={() => setRemoving(null)} onConfirm={async () => { await api('/users/' + removing.id, { method: 'DELETE' }); notify('Account removed.'); refresh(); }} />}
  </>;
}
export function Roles({ page, notify }) {
  const { data, error, refresh } = useResource(() => api('/roles'));
  if (!data) return <State error={error} loading={!error} />;
  if (page.action) {
    const backTo = adminPath(page.parentSlug);
    const editing = page.action === 'edit';
    const record = editing ? data.find(role => role.name === page.id && role.name !== 'Administrator') : { name: '', permissions: [] };
    if (!record) return <EditorPanel backTo={backTo}><State error="This role cannot be edited." /></EditorPanel>;
    return <RoleForm key={page.slug} record={record} backTo={backTo} onSave={async value => {
      await api('/roles' + (editing ? '/' + encodeURIComponent(record.name) : ''), { method: editing ? 'PUT' : 'POST', body: value });
      notify('Role saved.'); refresh();
    }} />;
  }
  return <><div className="admin-toolbar"><span>Permissions are enforced by the server.</span><Link className="admin-action-link admin-primary" to={editorPath(page.slug, 'new')}>+ Add role</Link></div><div className="admin-role-grid">{data.map(role => <section className="admin-card" key={role.name}><h2>{role.name}</h2><p>{role.permissions.includes('*') ? 'Full administration access' : role.permissions.length ? role.permissions.join(', ') : 'Dashboard reports only'}</p>{role.name !== 'Administrator' && <Link className="admin-action-link" to={editorPath(page.slug, 'edit', role.name)}>Edit permissions</Link>}</section>)}</div></>;
}
function RoleForm({ record, backTo, onSave }) {
  const navigate = useNavigate();
  const [name, setName] = useState(record.name);
  const [scopes, setScopes] = useState(record.permissions);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <EditorPanel backTo={backTo}><form onSubmit={async event => {
    event.preventDefault(); setError(''); setBusy(true);
    try { await onSave({ name, permissions: scopes }); navigate(backTo, { replace: true }); }
    catch (reason) { setError(reason.message); } finally { setBusy(false); }
  }}>
    <label>Role name<input value={name} required readOnly={Boolean(record.name)} disabled={busy} onChange={event => setName(event.target.value)} /></label>
    <fieldset className="admin-permissions" disabled={busy}><legend>Accessible modules</legend>{permissions.map(scope => <label key={scope}><input type="checkbox" checked={scopes.includes(scope)} onChange={() => setScopes(scopes.includes(scope) ? scopes.filter(item => item !== scope) : [...scopes, scope])} />{scope}</label>)}</fieldset>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="admin-actions"><button type="button" disabled={busy} onClick={() => navigate(backTo)}>Cancel</button><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save role'}</button></div>
  </form></EditorPanel>;
}
export function Tokens({ page, notify }) {
  const { data, error, refresh } = useResource(() => api('/tokens'));
  const [removing, setRemoving] = useState(null);
  if (page.action === 'new') return <TokenEditor backTo={adminPath(page.parentSlug)} onCreated={() => { refresh(); notify('Read-only token created.'); }} />;
  if (!data) return <State error={error} loading={!error} />;
  return <><section className="admin-card"><h2>Content API access</h2><p>Tokens provide read-only access to published CMS content through <code>/api/content</code>. Send the token in the Authorization header as a Bearer token.</p><Link className="admin-action-link admin-primary" to={editorPath(page.slug, 'new')}>Create token</Link></section>
    <section className="admin-card"><DataTable rows={data} columns={[{ key: 'name', label: 'Name' }, { key: 'prefix', label: 'Prefix' }, { key: 'created', label: 'Created' }, { key: 'last_used', label: 'Last used' }]} renderActions={row => <button className="admin-text-danger" onClick={() => setRemoving(row)}>Revoke</button>} /></section>
    {removing && <Confirm message={'Revoke ' + removing.name + '? Applications using it will lose access.'} onClose={() => setRemoving(null)} onConfirm={async () => { await api('/tokens/' + removing.id, { method: 'DELETE' }); notify('Token revoked.'); refresh(); }} />}
  </>;
}

function TokenEditor({ backTo, onCreated }) {
  const [name, setName] = useState('');
  const [token, setToken] = useState('');
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  return <EditorPanel backTo={backTo}>
    {token ? <><h2>Save your API token</h2><p>This value is shown once. Keep it in your application’s server configuration.</p>
      <textarea aria-label="New API token" readOnly value={token} rows={3} /><div className="admin-actions"><Link className="admin-action-link" replace to={backTo}>Done</Link></div></>
      : <form onSubmit={async event => {
        event.preventDefault(); setBusy(true); setFailure('');
        try { const result = await api('/tokens', { method: 'POST', body: { name } }); setToken(result.token); onCreated(); }
        catch (reason) { setFailure(reason.message); } finally { setBusy(false); }
      }}>
        <label>Token name<input value={name} required disabled={busy} onChange={event => setName(event.target.value)} /></label>
        {failure && <p className="admin-error" role="alert">{failure}</p>}
        <div className="admin-actions"><button className="admin-primary" disabled={busy}>{busy ? 'Creating…' : 'Create token'}</button></div>
      </form>}
  </EditorPanel>;
}
