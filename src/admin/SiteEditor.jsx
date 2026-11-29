import React, { createContext, useContext, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { sectionPermission, siteDefaults, siteGroups, validateSiteSection, valueKind, websiteMetrics } from '../../shared/site-content.js';
import { siteCopy } from '../../shared/site-copy.js';
import { fetchWebsite, readSupabaseSection, saveWebsiteSection, uploadWebsiteImage, useSupabase } from '../data/site-api.js';
import { api } from './api.js';
import { State, useResource } from './components.jsx';
import FormattedText from '../components/FormattedText.jsx';

const fieldLabels = {
  brandFirstName: 'Header name, first part', brandLastName: 'Header name, second part',
  shortTitle: 'Banner title', shortDesc: 'Card summary', fullDesc: 'Service description',
  coverImg: 'Cover image', desktopImg: 'Desktop preview', mobileImg: 'Mobile preview',
  cardImage: 'Services listing image', alt: 'Alternative text', slug: 'URL slug', legacySlug: 'Existing URL alias',
  caseStudy: 'Case study narrative', detail: 'Service detail page', body: 'Article body',
  q: 'Question', a: 'Answer', desc: 'Description', src: 'Image', whatsappUrl: 'WhatsApp URL',
  whatsappMessage: 'Prefilled WhatsApp message', group: 'Project filter', href: 'Destination', num: 'Menu number',
  firstParagraph: 'First section paragraph', secondParagraph: 'Second section paragraph',
  leftImage: 'First supporting image', leftAlt: 'First supporting image alt text',
  rightImage: 'Second supporting image', rightAlt: 'Second supporting image alt text',
  url: 'Destination URL', socialImage: 'Social sharing image', value: 'Form option value',
  detailDescription: 'Text on the case study page',
};
const ProjectChoices = createContext([]);
const hiddenRecordFields = {
  projects: new Set(['id', 'legacySlug', 'overview']),
  services: new Set(['id', 'iconClass', 'fullDesc', 'capabilities', 'process', 'faqs']),
  blogs: new Set(['id']),
  gallery: new Set(['id']),
};
const tupleLabels = {
  listProcess: ['Step title', 'Description'],
};

const labelFor = key => fieldLabels[key] || key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, initial => initial.toUpperCase());
const labelPreview = (value, limit = 55) => typeof value === 'string'
  ? value.trim().slice(0, limit) + (value.trim().length > limit ? '…' : '')
  : String(value?.title || value?.label || value?.q || value?.name || '');
const recordTitle = (item, index) => labelPreview(Array.isArray(item) ? item[0] : item) || 'Entry ' + (index + 1);

export function freshValue(template, property) {
  if (Array.isArray(template)) {
    if (property === 'images') return template.map(item => freshValue(item));
    return [];
  }
  if (template && typeof template === 'object') {
    return Object.fromEntries(Object.entries(template).map(([key, value]) => [
      key,
      key === 'id' ? crypto.randomUUID() : freshValue(value, key),
    ]));
  }
  return typeof template === 'string' ? '' : template;
}

export function canEditWebsite(permissions, key) {
  return permissions.includes('*') || permissions.includes(sectionPermission(key));
}

export function WebsiteOverview({ permissions }) {
  return (
    <div className="admin-cms-overview">
      {siteGroups.map(group => {
        const sections = group.sections.filter(([key]) => canEditWebsite(permissions, key));
        return sections.length > 0 && (
          <section className="admin-card" key={group.title}>
            <h2>{group.title}</h2>
            <ul>{sections.map(([key, title]) => <li key={key}><Link to={'/admin/site/' + key}>{title}</Link></li>)}</ul>
          </section>
        );
      })}
    </div>
  );
}

function ContentInput({ id, name, label, kind, onChange, value, csrf, readOnly, richText }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [editingFormatted, setEditingFormatted] = useState(false);
  const textArea = useRef(null);
  function format(open, close, placeholder) {
    const input = textArea.current;
    const { selectionStart: start, selectionEnd: end } = input;
    const selection = value.slice(start, end) || placeholder;
    onChange(value.slice(0, start) + open + selection + close + value.slice(end));
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + open.length, start + open.length + selection.length); });
  }
  async function upload(event) {
    const file = event.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try { onChange(await uploadWebsiteImage(file, csrf)); }
    catch (failure) { setError(failure.message); }
    finally { setUploading(false); }
  }

  if (kind === 'boolean') return <label className="admin-checkbox-field"><input id={id} type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} />{label}</label>;
  if (name === 'metric') return <div className="admin-cms-field"><label htmlFor={id}>Global statistic</label><select id={id} value={value} onChange={event => onChange(event.target.value)}>
    <option value="">Choose a statistic</option>
    {websiteMetrics.map(metric => <option key={metric} value={metric}>{labelFor(metric)}</option>)}
  </select></div>;
  if (name === 'price') kind = 'string';
  const media = kind === 'media' || /(?:Image|Logo)$/i.test(name) && !/Alt$/i.test(name) && typeof value === 'string';
  const canUpload = media && (!value || !/\.(mp3|mp4|webm|js|css)(?:[?#]|$)/i.test(value));
  return (
    <div className="admin-cms-field">
      <label htmlFor={id}>{label}</label>
      {kind === 'multiline' ? <>
        {editingFormatted
          ? <div id={id} className="admin-cms-preview" tabIndex={0}>{richText ? <FormattedText value={value} /> : value}</div>
          : <>
            {richText && <div className="admin-row-actions" role="group" aria-label="Text formatting">
              <button className="admin-small" type="button" onClick={() => format('**', '**', 'bold text')}>Bold</button>
              <button className="admin-small" type="button" onClick={() => format('_', '_', 'italic text')}>Italic</button>
              <button className="admin-small" type="button" onClick={() => format('[', '](https://)', 'link text')}>Link</button>
            </div>}
            <textarea ref={textArea} id={id} rows={value.length > 240 ? 5 : 3} value={value} onChange={event => onChange(event.target.value)} />
          </>}
        {(richText || value.length > 160) && <button className="admin-small" type="button" onClick={() => setEditingFormatted(!editingFormatted)}>{editingFormatted ? 'Edit text' : 'Preview text'}</button>}
      </> : <input id={id} type={kind === 'number' ? 'number' : kind === 'email' ? 'email' : 'text'} value={value ?? ''} readOnly={readOnly}
        onChange={event => onChange(kind === 'number' ? Number(event.target.value) : event.target.value)} />}
      {canUpload && csrf !== undefined && (
        <label className="admin-cms-upload">
          {uploading ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={upload} />
        </label>
      )}
      {error && <p className="admin-error" role="alert">{error}</p>}
    </div>
  );
}

export function ContentField({ name, label = labelFor(name), kind, value, sample, onChange, csrf, recordType, path = [] }) {
  const id = useId();
  const projectChoices = useContext(ProjectChoices);
  if (path.includes('relatedProjects') && typeof value === 'string' && projectChoices.length) {
    const currentOption = projectChoices.find(project => project.slug === value || project.id === value);
    return <div className="admin-cms-field"><label htmlFor={id}>Related project</label>
      <select id={id} value={currentOption?.slug || value} onChange={event => onChange(event.target.value)}>
        <option value="">Choose a project</option>
        {value && !currentOption && <option value={value}>{value} (unavailable)</option>}
        {projectChoices.map(project => <option value={project.slug} key={project.id}>{project.title}</option>)}
      </select>
    </div>;
  }
  if (Array.isArray(value)) {
    const clone = [...value];
    const itemSample = sample?.[0];
    const tuple = tupleLabels[name];
    const fixedSize = name === 'images' && recordType === 'services';
    function move(index, direction) {
      [clone[index], clone[index + direction]] = [clone[index + direction], clone[index]];
      onChange(clone);
    }
    function add() {
      const item = tuple ? tuple.map(() => '') : freshValue(itemSample ?? '');
      onChange([...value, item]);
    }
    return (
      <fieldset className="admin-cms-list">
        <legend>{label}</legend>
        {value.map((item, index) => (
          <details key={item?.id || index} className="admin-cms-entry">
            <summary>{recordTitle(item, index)}</summary>
            {!fixedSize && <div className="admin-row-actions">
              <button className="admin-small" type="button" aria-label={'Move ' + recordTitle(item, index) + ' up'} disabled={index === 0} onClick={() => move(index, -1)}>Move up</button>
              <button className="admin-small" type="button" aria-label={'Move ' + recordTitle(item, index) + ' down'} disabled={index + 1 === value.length} onClick={() => move(index, 1)}>Move down</button>
              <button className="admin-small admin-text-danger" type="button" aria-label={'Remove ' + recordTitle(item, index)} onClick={() => onChange(value.filter((_, itemIndex) => index !== itemIndex))}>Remove</button>
            </div>}
            {tuple && Array.isArray(item)
              ? tuple.map((title, partIndex) => <ContentField key={title} name={title} label={title} value={item[partIndex]} sample={itemSample[partIndex]} csrf={csrf}
                  onChange={next => onChange(value.map((entry, entryIndex) => entryIndex === index ? entry.map((part, i) => i === partIndex ? next : part) : entry))} />)
              : <ContentField name="entry" label={recordTitle(item, index)} value={item} sample={itemSample} csrf={csrf} recordType={recordType} path={[...path, index]}
                  onChange={next => onChange(value.map((entry, i) => i === index ? next : entry))} />}
          </details>
        ))}
        {!fixedSize && <button type="button" onClick={add}>Add entry</button>}
      </fieldset>
    );
  }
  if (value && typeof value === 'object') {
    const isRecord = path.length === 1 && typeof path[0] === 'number';
    const project = isRecord && recordType === 'projects';
    const caseStudy = recordType === 'projects' && path[1] === 'caseStudy';
    const keys = Object.keys(sample || value).filter(key =>
      Object.hasOwn(value, key) && (!isRecord || !hiddenRecordFields[recordType]?.has(key)) && !(caseStudy && key === 'highlights')
    );
    const coveredHighlights = project ? value.highlights.map((highlight, index) => ({
      ...highlight, detailDescription: value.caseStudy.highlights[index] ?? '',
    })) : null;
    return (
      <fieldset className="admin-cms-object">
        <legend>{label}</legend>
        {keys.map(key => project && key === 'highlights'
          ? <ContentField key={key} name={key} value={coveredHighlights}
              sample={sample.highlights.map((highlight, index) => ({ ...highlight, detailDescription: sample.caseStudy.highlights[index] || '' }))}
              csrf={csrf} recordType={recordType} path={[...path, key]}
              onChange={entries => onChange({
                ...value,
                highlights: entries.map(({ title, description }) => ({ title, description })),
                caseStudy: { ...value.caseStudy, highlights: entries.map(entry => entry.detailDescription) },
              })} />
          : <ContentField key={key} name={key} value={value[key]} sample={sample?.[key]} csrf={csrf}
              recordType={recordType} path={[...path, key]} onChange={next => onChange({ ...value, [key]: next })} />)}
      </fieldset>
    );
  }
  const readOnly = name === 'slug' && siteDefaults[recordType]?.some?.(item => item.slug === value);
  const richText = recordType === 'blogs' && path.includes('body') && ['firstParagraph', 'secondParagraph', 'closing'].includes(name);
  const fieldKind = richText ? 'multiline' : kind || valueKind(name, sample ?? value);
  return <ContentInput id={id} name={name} label={label} kind={fieldKind} value={value} onChange={onChange} csrf={csrf} readOnly={readOnly} richText={richText} />;
}

export default function SiteEditor({ section, fields, title, notify, csrf }) {
  const load = useResource(() => useSupabase ? readSupabaseSection(section) : api('/site/' + section), [section]);
  const references = useResource(() => section === 'services' ? fetchWebsite(AbortSignal.timeout(5000)) : Promise.resolve(null), [section]);
  if (load.error) return <><State error={load.error} /><button type="button" onClick={load.refresh}>Try again</button></>;
  if (!load.data) return <State loading />;
  return <ProjectChoices.Provider value={references.data?.projects || []}>
    <SectionForm key={section + ':' + load.data.version} entry={load.data} fields={fields} title={title} refresh={load.refresh} notify={notify} csrf={csrf} />
  </ProjectChoices.Provider>;
}

function SectionForm({ entry, fields, title, refresh, notify, csrf }) {
  const [data, setData] = useState(entry.data);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { section } = entry;
  const isCollection = Array.isArray(data);
  const dirty = JSON.stringify(data) !== JSON.stringify(entry.data);
  const sample = siteDefaults[section];

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const validated = validateSiteSection(section, data);
      await saveWebsiteSection(api, section, entry.version, validated);
      notify('Published website changes.');
      refresh();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <form className="admin-card admin-cms-editor" onSubmit={save}>
      <div className="admin-toolbar">
        <p>{dirty ? 'Unsaved changes' : 'Published on the website'}</p>
        <div className="admin-row-actions">
          <button className="admin-small" type="button" onClick={refresh} disabled={saving}>Reload</button>
          <button className="admin-primary" type="submit" disabled={!dirty || saving}>{saving ? 'Publishing…' : 'Publish changes'}</button>
        </div>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {isCollection
        ? <ContentField name={section} label={title} value={data} sample={sample} onChange={setData} csrf={csrf} recordType={section} />
        : (fields || Object.keys(sample)).filter(key => Object.hasOwn(data, key)).map(key => {
          const config = siteCopy[section]?.[key];
          const original = config?.value;
          const label = config && typeof original === 'string' && config.kind !== 'media'
            ? config.label + ' · ' + labelPreview(original)
            : config?.label || labelFor(key);
          return <ContentField key={key} name={key} label={label} kind={config?.kind} value={data[key]} sample={sample[key]} csrf={csrf}
            onChange={next => setData(current => ({ ...current, [key]: next }))} />;
        })}
    </form>
  );
}

