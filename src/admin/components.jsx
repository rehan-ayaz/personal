import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export function useResource(loader, dependencies = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let active = true;
    setError('');
    setData(null);
    loader().then(value => { if (active) setData(value); }).catch(reason => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [...dependencies, revision]);
  return { data, error, refresh: () => setRevision(value => value + 1) };
}
export function State({ error, loading }) {
  return <div className="admin-state" role={error ? 'alert' : 'status'}>{error || (loading ? 'Loading records…' : 'No records yet.')}</div>;
}
export function Modal({ title, children, onClose }) {
  const dialog = useRef(null);
  const heading = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => { element.close(); previous?.focus(); };
  }, []);
  return <dialog ref={dialog} className="admin-dialog" aria-labelledby={heading} onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="admin-dialog-heading"><h2 id={heading}>{title}</h2><button type="button" aria-label="Close dialog" onClick={onClose}>×</button></div>
    {children}
  </dialog>;
}
export function Fields({ fields, value, onChange }) {
  return <div className="admin-fields">{fields.map(field => {
    const id = 'admin-field-' + field.key;
    const props = { id, name: field.key, required: field.required, value: value[field.key] ?? '', onChange: event => onChange({ ...value, [field.key]: event.target.value }) };
    return <label key={field.key} htmlFor={id} className={['textarea', 'json'].includes(field.type) ? 'admin-field-wide' : ''}>
      <span>{field.label}{field.required && ' *'}</span>
      {field.type === 'select' ? <select {...props}><option value="">Choose…</option>{field.options.map(option => <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? option}</option>)}</select>
        : ['textarea', 'json'].includes(field.type) ? <textarea {...props} rows={field.type === 'json' ? 7 : 5} spellCheck={field.type !== 'json'} />
          : <input {...props} type={field.type || 'text'} min={field.type === 'number' ? '0' : undefined} maxLength={field.type === 'text' ? 500 : undefined} />}
      {field.type === 'json' && <small>Use valid JSON. Arrays use square brackets.</small>}
    </label>;
  })}</div>;
}
export function formValue(record, fields) {
  return Object.fromEntries(fields.map(field => [field.key, field.type === 'json' ? JSON.stringify(record[field.key] ?? [], null, 2) : record[field.key] ?? '']));
}
export function parseValue(value, fields) {
  const result = { ...value };
  for (const field of fields) {
    if (field.type === 'json') {
      try { result[field.key] = JSON.parse(value[field.key] || '[]'); }
      catch { throw new Error(field.label + ' contains invalid JSON.'); }
    }
    if (field.type === 'number' && value[field.key] !== '') result[field.key] = Number(value[field.key]);
  }
  return result;
}
export function EditorPanel({ backTo, backLabel = 'Back to list', children }) {
  return <>
    <div className="admin-editor-back"><Link to={backTo}>← {backLabel}</Link></div>
    <section className="admin-card admin-form-card">{children}</section>
  </>;
}

export function RecordForm({ fields, record = {}, onSave, backTo }) {
  const [value, setValue] = useState(() => formValue(record, fields));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  return <EditorPanel backTo={backTo}><form onSubmit={async event => {
    event.preventDefault(); setError(''); setBusy(true);
    try { await onSave(parseValue(value, fields)); navigate(backTo, { replace: true }); }
    catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }}>
    <fieldset className="admin-editor-fields" disabled={busy}><Fields fields={fields} value={value} onChange={setValue} /></fieldset>
    {error && <p role="alert" className="admin-error">{error}</p>}
    <div className="admin-actions"><button type="button" onClick={() => navigate(backTo)} disabled={busy}>Cancel</button><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
  </form></EditorPanel>;
}
export function Confirm({ message, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return <Modal title="Confirm removal" onClose={onClose}><p>{message}</p>{error && <p role="alert" className="admin-error">{error}</p>}<div className="admin-actions"><button onClick={onClose} disabled={busy}>Cancel</button><button className="admin-danger" disabled={busy} onClick={async () => {
    setBusy(true);
    try { await onConfirm(); onClose(); } catch (reason) { setError(reason.message); setBusy(false); }
  }}>{busy ? 'Removing…' : 'Remove'}</button></div></Modal>;
}
export function DataTable({ rows, columns, renderActions, selectable = false, selected = [], onSelect }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState(columns[0]?.key);
  const [direction, setDirection] = useState(1);
  const filtered = rows.filter(row => columns.some(column => String(row[column.key] ?? '').toLowerCase().includes(query.toLowerCase())));
  const sorted = [...filtered].sort((a, b) => String(a[sort] ?? '').localeCompare(String(b[sort] ?? ''), undefined, { numeric: true }) * direction);
  const pages = Math.max(1, Math.ceil(sorted.length / 10));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * 10, current * 10);
  return <>
    <div className="admin-table-tools"><input type="search" aria-label="Search records" placeholder="Search records…" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} /><span>{filtered.length} records</span></div>
    <div className="admin-table-scroll"><table><thead><tr>{selectable && <th aria-label="Select records" />} {columns.map(column => <th key={column.key}><button onClick={() => { setSort(column.key); setDirection(sort === column.key ? -direction : 1); }}>{column.label}{sort === column.key ? direction === 1 ? ' ↑' : ' ↓' : ''}</button></th>)}{renderActions && <th>Actions</th>}</tr></thead>
      <tbody>{visible.map(row => <tr key={row.id}>{selectable && <td><input type="checkbox" aria-label={'Select ' + (row.title || row.name || row.id)} checked={selected.includes(row.id)} onChange={() => onSelect(selected.includes(row.id) ? selected.filter(id => id !== row.id) : [...selected, row.id])} /></td>}{columns.map(column => <td key={column.key}>{column.render ? column.render(row[column.key], row) : typeof row[column.key] === 'object' ? JSON.stringify(row[column.key]) : String(row[column.key] ?? '—')}</td>)}{renderActions && <td><div className="admin-row-actions">{renderActions(row)}</div></td>}</tr>)}</tbody>
    </table>{!visible.length && <State />}</div>
    <div className="admin-pagination"><span>Page {current} of {pages}</span><div><button disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button><button disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button></div></div>
  </>;
}
