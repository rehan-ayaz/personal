import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { activePostStatuses, postStatus, siteDefaults, validateSiteSection } from '../../shared/site-content.js';
import { readSupabaseSection, saveWebsiteSection, useSupabase } from '../data/site-api.js';
import FormattedText from '../components/FormattedText.jsx';
import AdminIcon from './AdminIcon.jsx';
import { api } from './api.js';
import { EditorPanel, Modal, State, useResource } from './components.jsx';
import { adminPath, editorPath, posts } from './admin-navigation.js';
import { ContentField, freshValue } from './SiteEditor.jsx';
import './posts.css';

const statusFilters = [['All', 'All Posts'], ['Published', 'Published'], ['Draft', 'Drafts'], ['Pending', 'Pending'], ['Trash', 'Trash']];
const statusActions = [['Published', 'Publish'], ['Draft', 'Move to drafts'], ['Pending', 'Mark as pending'], ['Trash', 'Move to trash']];
const pageSizes = [10, 20, 50, 100];
const template = siteDefaults.blogs[0];
const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const postsPath = adminPath(posts);

function isoDate(value) {
  if (!value) return '';
  const date = new Date(/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(value) ? value : `${value} UTC`);
  return Number.isNaN(date.valueOf()) ? '' : date.toISOString().slice(0, 10);
}

function displayDate(date, formatter) {
  return formatter.format(new Date(date + 'T00:00:00Z'));
}

function slugFrom(title) {
  return title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z\d]+/g, '-').slice(0, 120).replace(/^-+|-+$/g, '');
}

function StatusBadge({ status }) {
  return <span className="admin-posts-badge" data-status={status}>{status === 'Trash' ? 'Trashed' : status}</span>;
}

function PostEditor({ post, quick, author, csrf, categories, onSave, onClose }) {
  const [value, setValue] = useState(() => post || {
    ...freshValue(template), status: 'Draft', author, date: longDate.format(new Date()),
  });
  const [tags, setTags] = useState(() => value.tags.join(', '));
  const [customSlug, setCustomSlug] = useState(Boolean(post));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fixedSlug = siteDefaults.blogs.some(entry => entry.id === value.id);

  function changeTitle(title) {
    setValue(current => ({ ...current, title, ...(customSlug ? {} : { slug: slugFrom(title) }) }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const parsedTags = tags === value.tags.join(', ') ? value.tags : [...new Set(tags.split(',').map(tag => tag.trim()).filter(Boolean))];
      await onSave({ ...value, title: value.title.trim(), tags: parsedTags });
      onClose();
    } catch (failure) { setError(failure.message); }
    finally { setSaving(false); }
  }

  const form = <form onSubmit={submit}>
      <fieldset className="admin-editor-fields" disabled={saving}>
        <div className="admin-fields">
          <label className="admin-field-wide">Title<input required value={value.title} onChange={event => changeTitle(event.target.value)} /></label>
          <label>URL slug<input required readOnly={fixedSlug} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={value.slug}
            onChange={event => { setCustomSlug(true); setValue({ ...value, slug: event.target.value }); }} /></label>
          <label>Status<select value={postStatus(value)} onChange={event => setValue({ ...value, status: event.target.value })}>
            {activePostStatuses.map(status => <option key={status}>{status}</option>)}
          </select></label>
          <label>Author<input value={value.author} onChange={event => setValue({ ...value, author: event.target.value })} /></label>
          <label>Date<input type="date" value={isoDate(value.date)}
            onChange={event => setValue({ ...value, date: event.target.value ? displayDate(event.target.value, longDate) : '' })} /></label>
          <label>Category<input list="admin-post-categories" value={value.category} onChange={event => setValue({ ...value, category: event.target.value })} /></label>
          <datalist id="admin-post-categories">{categories.map(category => <option key={category} value={category} />)}</datalist>
          <label>Tags<input value={tags} onChange={event => setTags(event.target.value)} placeholder="Separate tags with commas" /></label>
        </div>
        {!quick && ['readTime', 'coverImg', 'excerpt', 'body'].map(name => <ContentField key={name} name={name}
          value={value[name]} sample={template[name]} csrf={csrf} path={[0, name]} recordType="blogs"
          onChange={field => setValue(current => ({ ...current, [name]: field }))} />)}
      </fieldset>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div className="admin-actions"><button type="button" disabled={saving} onClick={onClose}>Cancel</button>
        <button className="admin-primary" disabled={saving}>{saving ? 'Saving…' : post ? 'Save changes' : 'Add Post'}</button></div>
    </form>;
  return quick ? <Modal title="Quick Edit" onClose={() => { if (!saving) onClose(); }}>{form}</Modal>
    : <EditorPanel backTo={postsPath} backLabel="Back to Posts">{form}</EditorPanel>;
}

function PostPreview({ post }) {
  const { body } = post;
  return <EditorPanel backTo={postsPath} backLabel="Back to Posts">
    <h2>{post.title}</h2>
    <StatusBadge status={postStatus(post)} />
    <div className="admin-posts-preview">
      <p>{[post.author, post.category, post.date].filter(Boolean).join(' · ')}</p>
      {post.excerpt && <p>{post.excerpt}</p>}
      {body.heading && <h3>{body.heading}</h3>}
      <FormattedText value={body.firstParagraph} />
      <FormattedText value={body.secondParagraph} />
      {body.quote && <blockquote>{body.quote}{body.quoteAuthor && <cite> — {body.quoteAuthor}</cite>}</blockquote>}
      {body.takeaways.length > 0 && <><h3>{body.takeawaysHeading}</h3><ul>{body.takeaways.map((item, index) => <li key={index}>{item}</li>)}</ul></>}
      <FormattedText value={body.closing} />
    </div>
  </EditorPanel>;
}

function changeStatus(post, next) {
  const { previousStatus, ...article } = post;
  if (next === 'Restore') return { ...article, status: previousStatus || 'Draft' };
  if (next === 'Trash') return { ...article, status: 'Trash', previousStatus: postStatus(post) };
  return { ...article, status: next };
}

function PostPagination({ page, pages, size, setPage, setSize }) {
  const links = [...new Set([1, page - 1, page, page + 1, pages])].filter(number => number > 0 && number <= pages).sort((a, b) => a - b);
  return <div className="admin-posts-pagination">
    <label>Posts per page<select value={size} onChange={event => setSize(Number(event.target.value))}>
      {pageSizes.map(value => <option key={value} value={value}>{value}</option>)}
    </select></label>
    <nav aria-label="Posts pagination">
      <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      {links.map((number, index) => <React.Fragment key={number}>
        {index > 0 && number - links[index - 1] > 1 && <span aria-hidden="true">…</span>}
        <button type="button" aria-label={'Page ' + number} aria-current={page === number ? 'page' : undefined} onClick={() => setPage(number)}>{number}</button>
      </React.Fragment>)}
      <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
    </nav>
  </div>;
}

function PostsTable({ rows, visible, selected, setSelected, format, busy, onQuickEdit, onStatus }) {
  const allSelected = visible.length > 0 && visible.every(row => selected.includes(row.post.id));
  const partiallySelected = !allSelected && visible.some(row => selected.includes(row.post.id));
  const selectAll = useRef(null);
  useEffect(() => { selectAll.current.indeterminate = partiallySelected; }, [partiallySelected]);

  function toggleAll() {
    const ids = visible.map(row => row.post.id);
    setSelected(current => allSelected ? current.filter(id => !ids.includes(id)) : [...new Set([...current, ...ids])]);
  }

  return <>
    <div className="admin-table-scroll admin-posts-table-wrap">
      <table className="admin-posts-table" role="table" aria-labelledby="admin-posts-listing">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" className="admin-posts-select"><input ref={selectAll} type="checkbox" aria-label="Select all posts on this page"
            checked={allSelected} disabled={busy || !visible.length} onChange={toggleAll} /><span className="admin-posts-mobile-label" aria-hidden="true">Select visible posts</span></th>
          {['Title', 'Author', 'Categories', 'Tags', 'Comments', 'Date'].map(heading => <th scope="col" role="columnheader" key={heading}>{heading}</th>)}
        </tr></thead>
        <tbody role="rowgroup">{visible.map(({ post, status, date }) => <tr role="row" key={post.id} data-selected={selected.includes(post.id)}>
          <td className="admin-posts-select" role="cell"><input type="checkbox" aria-label={'Select ' + post.title} checked={selected.includes(post.id)} disabled={busy}
            onChange={event => setSelected(event.target.checked ? [...selected, post.id] : selected.filter(id => id !== post.id))} /></td>
          <td role="cell" className="admin-posts-title-cell">
            <strong className="admin-posts-title">{post.title}</strong>
            <div className="admin-posts-row-actions" aria-label={'Actions for ' + post.title} role="group">
              {status === 'Trash' ? <button type="button" disabled={busy} onClick={() => onStatus([post.id], 'Restore')}>Restore</button> : <>
                <Link to={editorPath(posts, 'edit', post.id)}>Edit</Link>
                <button type="button" disabled={busy} onClick={() => onQuickEdit(post)}>Quick Edit</button>
                <button type="button" className="admin-text-danger" disabled={busy} onClick={() => onStatus([post.id], 'Trash')}>Trash</button>
              </>}
              {status === 'Published' ? <a href={'/blog/' + post.slug}>View</a>
                : <Link to={editorPath(posts, 'preview', post.id)}>Preview</Link>}
            </div>
          </td>
          <td role="cell"><span className="admin-posts-mobile-label" aria-hidden="true">Author</span>{post.author || '—'}</td>
          <td role="cell"><span className="admin-posts-mobile-label" aria-hidden="true">Categories</span>{post.category || '—'}</td>
          <td role="cell"><span className="admin-posts-mobile-label" aria-hidden="true">Tags</span><div className="admin-posts-tags">{post.tags.length ? post.tags.map((tag, index) => <span key={index}>{tag}</span>) : '—'}</div></td>
          <td role="cell"><span className="admin-posts-mobile-label" aria-hidden="true">Comments</span><span className="admin-posts-comments"><AdminIcon name="comments" />0</span></td>
          <td role="cell"><span className="admin-posts-mobile-label" aria-hidden="true">Date</span><StatusBadge status={status} /><div className="admin-posts-date">
            {date ? <time dateTime={date}>{displayDate(date, format)}</time> : post.date || '—'}
          </div></td>
        </tr>)}</tbody>
      </table>
    </div>
    {!visible.length && <div className="admin-posts-empty" role="status">
      <AdminIcon name="posts" /><strong>{rows.length ? 'No posts match this view.' : 'No posts yet.'}</strong>
      <span>{rows.length ? 'Try a different status, search or filter.' : 'Use Add New Post to create your first post.'}</span>
    </div>}
  </>;
}

export default function PostsPage({ route, user, csrf, notify }) {
  const navigate = useNavigate();
  const load = useResource(() => useSupabase ? readSupabaseSection('blogs') : api('/site/blogs'));
  const [saved, setSaved] = useState(null);
  const [status, setStatus] = useState('All');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ month: '', category: '' });
  const [appliedFilters, setAppliedFilters] = useState(filters);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [bulk, setBulk] = useState('');
  const [quickPost, setQuickPost] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const entry = saved || load.data;
  const rows = (entry?.data || []).map(post => ({ post, date: isoDate(post.date), status: postStatus(post) }));
  const locale = localStorage.getItem('ra-admin-language') || 'en';
  const format = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC' });
  const months = [...new Set(rows.filter(row => row.date).map(row => row.date.slice(0, 7)))].sort().reverse();
  const categories = [...new Set(rows.map(row => row.post.category).filter(Boolean))].sort();
  const filtered = rows.filter(row => (status === 'All' ? row.status !== 'Trash' : row.status === status)
    && (!appliedFilters.month || row.date.startsWith(appliedFilters.month))
    && (!appliedFilters.category || row.post.category === appliedFilters.category)
    && [row.post.title, row.post.author, row.post.category, ...row.post.tags].some(value => value.toLowerCase().includes(query)))
    .sort((left, right) => right.date.localeCompare(left.date));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages);
  const offset = (current - 1) * size;
  const visible = filtered.slice(offset, offset + size);

  function resetSelection() {
    setPage(1);
    setSelected([]);
    setBulk('');
  }

  async function save(next) {
    setBusy(true);
    setError('');
    try {
      const updated = await saveWebsiteSection(api, 'blogs', entry.version, validateSiteSection('blogs', next));
      setSaved(updated);
    } finally { setBusy(false); }
  }

  async function savePost(post) {
    const exists = entry.data.some(item => item.id === post.id);
    await save(exists ? entry.data.map(item => item.id === post.id ? post : item) : [post, ...entry.data]);
    setPage(1);
    notify(exists ? 'Post updated.' : 'Post added.');
  }

  async function updateStatus(ids, next) {
    try {
      await save(entry.data.map(post => ids.includes(post.id) ? changeStatus(post, next) : post));
      setSelected(currentSelection => currentSelection.filter(id => !ids.includes(id)));
      setBulk('');
      const subject = ids.length === 1 ? 'Post' : ids.length + ' posts';
      notify(subject + ({ Trash: ' moved to trash.', Restore: ' restored.', Published: ' published.', Draft: ' moved to drafts.', Pending: ' marked as pending.' })[next]);
    } catch (failure) { setError(failure.message); }
  }

  if (route.action) {
    const post = entry?.data.find(item => item.id === route.id);
    if (!entry || (route.id && !post) || (route.action === 'edit' && postStatus(post) === 'Trash')) {
      const unavailable = entry && 'This post is unavailable for this action.';
      return <EditorPanel backTo={postsPath} backLabel="Back to Posts">
        <State error={load.error || unavailable} loading={!entry && !load.error} />
        {load.error && <button type="button" onClick={load.refresh}>Try again</button>}
      </EditorPanel>;
    }
    if (route.action === 'preview') return <PostPreview post={post} />;
    return <PostEditor key={route.slug} post={post} categories={categories} csrf={csrf} author={user.name}
      onClose={() => navigate(postsPath, { replace: true })} onSave={savePost} />;
  }

  return <div className="admin-posts">
    <header className="admin-posts-heading">
      <div><h1>Posts</h1><p>Manage and organize all website blog posts.</p></div>
      <Link className="admin-action-link admin-primary" to={editorPath(posts, 'new')}>
        <AdminIcon name="plus" />Add New Post
      </Link>
    </header>
    {!entry ? <section className="admin-card"><State error={load.error} loading={!load.error} />
      {load.error && <button type="button" onClick={load.refresh}>Try again</button>}</section> : <>
      <nav className="admin-posts-statuses" aria-label="Filter posts by status">
        {statusFilters.map(([value, label]) => <button type="button" key={value} aria-pressed={status === value}
          onClick={() => { setStatus(value); resetSelection(); }}>
          {label}<span>{rows.filter(row => value === 'All' ? row.status !== 'Trash' : row.status === value).length}</span>
        </button>)}
      </nav>
      <div className="admin-posts-toolbar">
        <form className="admin-posts-search" aria-label="Search posts" onSubmit={event => {
          event.preventDefault(); setQuery(search.trim().toLowerCase()); resetSelection();
        }}>
          <input type="search" aria-label="Search Posts" placeholder="Search Posts…" value={search} onChange={event => setSearch(event.target.value)} />
          <button><AdminIcon name="search" />Search</button>
        </form>
        <form className="admin-posts-bulk" aria-label="Bulk post actions" onSubmit={event => {
          event.preventDefault();
          if (selected.length && bulk && !busy) updateStatus(selected, bulk);
        }}>
          <select aria-label="Bulk Actions" value={bulk} onChange={event => setBulk(event.target.value)}>
            <option value="">Bulk Actions</option>
            {(status === 'Trash' ? [['Restore', 'Restore']] : statusActions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button disabled={!selected.length || !bulk || busy}>Apply</button>
        </form>
        <form className="admin-posts-filters" aria-label="Filter posts" onSubmit={event => {
          event.preventDefault(); setAppliedFilters(filters); resetSelection();
        }}>
          <select aria-label="Post date" value={filters.month} onChange={event => setFilters({ ...filters, month: event.target.value })}>
            <option value="">All Dates</option>
            {months.map(month => <option key={month} value={month}>{displayDate(month + '-01', monthFormat)}</option>)}
          </select>
          <select aria-label="Post category" value={filters.category} onChange={event => setFilters({ ...filters, category: event.target.value })}>
            <option value="">All Categories</option>
            {categories.map(category => <option key={category}>{category}</option>)}
          </select>
          <button>Filter</button>
        </form>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <section className="admin-card admin-posts-card" aria-labelledby="admin-posts-listing">
        <div className="admin-posts-list-heading">
          <div><h2 id="admin-posts-listing">Posts Listing</h2>
            <p aria-live="polite">{visible.length ? `Showing ${offset + 1}–${offset + visible.length} of ${filtered.length} ${filtered.length === 1 ? 'post' : 'posts'}` : 'Showing 0 posts'}</p>
          </div>
          {selected.length > 0 && <span role="status">{selected.length} selected</span>}
        </div>
        <PostsTable rows={rows} visible={visible} selected={selected} setSelected={setSelected} format={format} busy={busy}
          onQuickEdit={setQuickPost} onStatus={updateStatus} />
        <PostPagination page={current} pages={pages} size={size} setPage={setPage} setSize={value => { setSize(value); resetSelection(); }} />
      </section>
      {quickPost && <PostEditor quick post={quickPost} categories={categories} csrf={csrf} author={user.name} onClose={() => setQuickPost(null)} onSave={savePost} />}
    </>}
  </div>;
}
