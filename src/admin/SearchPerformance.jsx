import React, { useEffect, useMemo, useRef, useState } from 'react';
import { requestSearchConsole, useSupabase } from '../data/site-api.js';
import { api, csv, download } from './api.js';
import AdminIcon from './AdminIcon.jsx';
import { State } from './components.jsx';
import SearchPerformanceChart, { formatReportDate, formatSearchMetric, searchMetrics } from './SearchPerformanceChart.jsx';
import './search-performance.css';

const ranges = [['24h', '24 hours'], ['7d', '7 days'], ['28d', '28 days'], ['3m', '3 months'], ['custom', 'Custom']];
const searchTypes = [['web', 'Web'], ['image', 'Image'], ['video', 'Video'], ['news', 'News'], ['discover', 'Discover'],
  ['googleNews', 'Google News'], ['webMultimodal', 'Google Lens and visual search']];
const breakdowns = [['query', 'Queries', 'Search query'], ['page', 'Pages', 'Page'], ['country', 'Countries', 'Country'],
  ['device', 'Devices', 'Device'], ['searchAppearance', 'Search appearance', 'Search appearance']];
const operators = [['equals', 'Is exactly'], ['notEquals', 'Is not'], ['contains', 'Contains'], ['notContains', 'Does not contain'],
  ['includingRegex', 'Matches regex'], ['excludingRegex', 'Excludes regex']];
const defaultOptions = { range: '28d', type: 'web', aggregation: 'daily', filters: [] };
const initialFilter = { dimension: 'query', operator: 'contains', expression: '' };
const filterLabel = dimension => breakdowns.find(item => item[0] === dimension)?.[2];
const supportsQueries = type => !['discover', 'googleNews'].includes(type);

function request(action, body, signal) {
  const options = { method: body === undefined ? 'GET' : 'POST', body, signal };
  return useSupabase ? requestSearchConsole(action, options) : api('/search-console/' + action, options);
}

function useReport(action, input) {
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!input) return;
    const controller = new AbortController();
    request(action, input, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ input, revision, data });
    }, error => {
      if (!controller.signal.aborted) setResult({ input, revision, error });
    });
    return () => controller.abort();
  }, [action, input, revision]);
  const current = result?.input === input && result?.revision === revision ? result : null;
  return { data: current?.data, error: current?.error, loading: Boolean(input && !current), retry: () => setRevision(value => value + 1) };
}

function DateControls({ options, update }) {
  const [calendar, setCalendar] = useState(false);
  const [dates, setDates] = useState({ startDate: '', endDate: '' });
  return <>
    <div className="admin-gsc-date-buttons" role="group" aria-label="Date range">
      {ranges.map(([value, label]) => <button type="button" key={value} aria-pressed={options.range === value}
        onClick={() => {
          if (value === 'custom') setCalendar(open => !open);
          else { setCalendar(false); update({ range: value }); }
        }}>{label}</button>)}
    </div>
    {calendar && <form className="admin-gsc-subform" aria-label="Custom date range" onSubmit={event => {
      event.preventDefault(); update({ range: 'custom', ...dates }); setCalendar(false);
    }}>
      <label>Start date<input type="date" required value={dates.startDate} max={dates.endDate || undefined}
        onChange={event => setDates({ ...dates, startDate: event.target.value })} /></label>
      <label>End date<input type="date" required value={dates.endDate} min={dates.startDate || undefined}
        onChange={event => setDates({ ...dates, endDate: event.target.value })} /></label>
      <button type="submit">Apply dates</button>
    </form>}
  </>;
}

function AdditionalFilter({ type, onAdd, onClose }) {
  const [filter, setFilter] = useState(() => supportsQueries(type) ? initialFilter : { ...initialFilter, dimension: 'page' });
  const exact = ['country', 'device', 'searchAppearance'].includes(filter.dimension);
  return <form className="admin-gsc-subform" aria-label="Add report filter" onSubmit={event => {
    event.preventDefault();
    if (filter.expression.trim()) onAdd({ ...filter, expression: filter.expression.trim() });
  }}>
    <label>Dimension<select value={filter.dimension} onChange={event => {
      const dimension = event.target.value;
      setFilter({ dimension, operator: ['query', 'page'].includes(dimension) ? 'contains' : 'equals', expression: '' });
    }}>{breakdowns.filter(([dimension]) => dimension !== 'query' || supportsQueries(type)).map(([dimension, , name]) => <option key={dimension} value={dimension}>{name}</option>)}</select></label>
    <label>Match<select value={filter.operator} onChange={event => setFilter({ ...filter, operator: event.target.value })}>
      {operators.filter(([operator]) => !exact || ['equals', 'notEquals'].includes(operator)).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <label>Value{filter.dimension === 'device'
      ? <select required value={filter.expression} onChange={event => setFilter({ ...filter, expression: event.target.value })}>
        <option value="">Choose a device</option><option value="DESKTOP">Desktop</option><option value="MOBILE">Mobile</option><option value="TABLET">Tablet</option>
      </select>
      : <input required pattern={filter.dimension === 'country' ? '[A-Za-z]{3}' : undefined} maxLength={4096}
        placeholder={filter.dimension === 'country' ? 'Country code, e.g. PAK' : filter.dimension === 'searchAppearance' ? 'Search appearance code' : undefined}
        value={filter.expression} onChange={event => setFilter({ ...filter, expression: event.target.value })} />}</label>
    <button type="submit">Apply filter</button><button type="button" onClick={onClose}>Cancel</button>
  </form>;
}

function BreakdownTable({ dimension, selectDimension, page, setPage, report, addFilter, canAddFilter }) {
  return <section className="admin-card admin-gsc-table">
    <nav aria-label="Search breakdowns" className="admin-gsc-table-tabs">
      {breakdowns.map(([value, label]) => <button key={value} type="button" aria-pressed={dimension === value}
        onClick={() => selectDimension(value)}>{label}</button>)}
    </nav>
    {report.loading ? <div className="admin-state" role="status">Loading breakdown…</div>
      : report.error ? <><State error={report.error.message} /><div className="admin-gsc-table-footer"><button type="button" onClick={report.retry}>Try again</button></div></>
      : !report.data?.rows.length ? <div className="admin-state" role="status">{report.data?.unavailable || 'Google returned no rows for this breakdown.'}</div>
      : <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={filterLabel(dimension) + ' results'}>
        <table aria-label={filterLabel(dimension) + ' performance'}>
          <thead><tr><th scope="col">{filterLabel(dimension)}</th>{searchMetrics.map(metric => <th key={metric.key} scope="col">{metric.short}</th>)}</tr></thead>
          <tbody>{report.data.rows.map(row => <tr key={row.key}>
            <th scope="row">{canAddFilter ? <button className="admin-gsc-filter-row" type="button" title={'Filter by ' + row.key}
              onClick={() => addFilter({ dimension, operator: 'equals', expression: row.key })}>{row.key}</button> : row.key}</th>
            {searchMetrics.map(metric => <td key={metric.key}>{formatSearchMetric(metric.key, row[metric.key])}</td>)}
          </tr>)}</tbody>
        </table>
      </div>}
    {report.data && !report.data.unavailable && <div className="admin-gsc-table-footer">
      <p>Google may omit some rows. Breakdown totals can differ from the report totals.{report.data.limited && ' The retrieval limit was reached.'}</p>
      <div><button type="button" disabled={page === 1} onClick={() => setPage(current => current - 1)}>Previous</button>
        <span>Page {page}</span><button type="button" disabled={!report.data.more} onClick={() => setPage(current => current + 1)}>Next</button></div>
    </div>}
  </section>;
}

function exportReport(report, table, options, dimension, property) {
  const metrics = row => ({ Clicks: row.clicks, Impressions: row.impressions, 'CTR (%)': row.ctr == null ? null : row.ctr * 100, 'Average position': row.position });
  const filters = options.filters.map(filter => `${filter.dimension} ${filter.operator} ${filter.expression}`).join(' · ');
  const common = { Property: property, 'Search type': options.type, 'Start date (PT)': report.startDate, 'End date (PT)': report.endDate,
    'Start hour (UTC)': report.hourly ? new Date(report.startHour).toISOString() : '', 'End hour, exclusive (UTC)': report.hourly ? new Date(report.endHour).toISOString() : '', Filters: filters };
  const rows = [
    ...(report.totals ? [{ ...common, Section: 'Totals', ...metrics(report.totals) }] : []),
    ...report.series.map(row => ({ ...common, Section: 'Trend', Period: row.key, Preliminary: row.partial ? 'Yes' : '', ...metrics(row) })),
    ...(table?.rows || []).map(row => ({ ...common, Section: filterLabel(dimension), Value: row.key, ...metrics(row) })),
  ];
  download(`search-performance-${report.endDate}.csv`, csv(rows), 'text/csv;charset=utf-8');
}

function ConnectionState({ connection, error, onConnect, retry, busy }) {
  const configured = connection && connection.status !== 'unconfigured';
  const setup = connection?.status === 'unconfigured' || error?.code === 'GSC_UNCONFIGURED';
  return <section className="admin-card admin-form-card admin-gsc-connection">
    <h2>{setup ? 'Search Console setup required' : connection?.status === 'reconnect' ? 'Reconnect Search Console' : 'Google Search Console'}</h2>
    <p>{setup ? 'Configure the Google OAuth settings and one verified website property on the server to load search performance.'
      : connection?.property ? connection.property : 'Connect an authorized Google account to load search performance.'}</p>
    {configured && !connection.canManage && <p>Ask a workspace administrator to manage the connection.</p>}
    {error && <p className="admin-error" role="alert">{error.message}</p>}
    {configured && connection.canManage && <button type="button" className="admin-primary" disabled={busy} onClick={onConnect}>
      {busy ? 'Opening authorization…' : connection.status === 'reconnect' ? 'Reconnect Google Search Console' : 'Connect Google Search Console'}
    </button>}
    {!configured && <button type="button" onClick={retry}>Check connection</button>}
  </section>;
}

export default function SearchPerformance() {
  const [connection, setConnection] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [statusRevision, setStatusRevision] = useState(0);
  const [oauthReturn] = useState(() => new URLSearchParams(window.location.hash.slice(1)));
  const oauthCompletion = useRef(null);
  const [options, setOptions] = useState(defaultOptions);
  const [selected, setSelected] = useState(['clicks', 'impressions']);
  const [filterOpen, setFilterOpen] = useState(false);
  const [dimension, setDimension] = useState('query');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let current = true;
    const handoff = oauthReturn.get('gsc');
    const canceled = oauthReturn.has('gscError');
    if ((handoff || canceled) && window.location.hash) history.replaceState(history.state, '', window.location.pathname + window.location.search);
    if (handoff && !oauthCompletion.current) oauthCompletion.current = request('finish', { handoff });
    async function load() {
      let error = canceled && !statusRevision ? new Error('Google authorization was canceled or access was denied.') : null;
      try {
        const pending = oauthCompletion.current;
        if (pending) {
          try { await pending; } catch (reason) { error = reason; }
        }
        const status = await request('status');
        if (current) { setConnection(status); setConnectionError(error); }
      } catch (reason) {
        if (current) { setConnection(null); setConnectionError(reason); }
      }
    }
    load();
    return () => { current = false; };
  }, [statusRevision, oauthReturn]);

  const summary = useReport('report', connection?.status === 'connected' ? options : null);
  const rowInput = useMemo(() => summary.data ? { ...options, asOf: summary.data.asOf, dimension, page } : null,
    [summary.data, options, dimension, page]);
  const table = useReport('rows', rowInput);
  const reconnect = [summary.error?.code, table.error?.code].includes('GSC_RECONNECT');

  async function connect() {
    setBusy(true); setConnectionError(null);
    try {
      const data = await request('connect', {});
      const url = new URL(data.authorizationUrl);
      if (url.origin !== 'https://accounts.google.com') throw new Error('The Google authorization URL was invalid.');
      window.location.assign(url.href);
    } catch (reason) { setConnectionError(reason); setBusy(false); }
  }

  function update(changes) {
    setOptions(current => ({ ...current, ...changes }));
    setPage(1);
  }

  function addFilter(filter) {
    if (!options.filters.some(item => item.dimension === filter.dimension && item.operator === filter.operator && item.expression === filter.expression)) {
      update({ filters: [...options.filters, filter] });
    }
    setFilterOpen(false);
  }

  function checkConnection() {
    setConnection(null); setConnectionError(null); setStatusRevision(value => value + 1);
  }

  if (!connection && !connectionError) return <section className="admin-card"><div className="admin-state" role="status">Checking Search Console connection…</div></section>;
  if (connection?.status !== 'connected' || reconnect) return <ConnectionState
    connection={reconnect ? { ...connection, status: 'reconnect' } : connection} error={connectionError || (reconnect && (summary.error || table.error))}
    onConnect={connect} retry={checkConnection} busy={busy} />;

  const data = summary.data;
  const canAddFilter = options.filters.length < 10;
  return <div className="admin-gsc">
    <div className="admin-gsc-heading">
      <div><p>Google Search Console</p><span>{connection.property}</span></div>
      <button type="button" disabled={!data || (!data.totals && !data.series.length && !table.data?.rows.length)}
        onClick={() => exportReport(data, table.data, options, dimension, connection.property)}><AdminIcon name="download" />Export CSV</button>
    </div>
    {connectionError && <p className="admin-error" role="alert">{connectionError.message}</p>}
    <section className="admin-gsc-filterbar" aria-label="Performance filters">
      <DateControls options={options} update={update} />
      <label className="admin-gsc-control">Search type<select value={options.type} onChange={event => {
        const type = event.target.value;
        update({ type, filters: options.filters.filter(filter => filter.dimension !== 'query' || supportsQueries(type)) });
        setFilterOpen(false);
        if (!supportsQueries(type) && dimension === 'query') setDimension('page');
      }}>{searchTypes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
      <button type="button" aria-expanded={filterOpen} disabled={!canAddFilter} onClick={() => setFilterOpen(open => !open)}><AdminIcon name="plus" />Add Filter</button>
      {options.filters.map((filter, index) => <button type="button" key={JSON.stringify(filter)} className="admin-gsc-chip"
        aria-label={'Remove filter ' + filterLabel(filter.dimension) + ' ' + filter.expression}
        onClick={() => update({ filters: options.filters.filter((_, position) => position !== index) })}>
        {filterLabel(filter.dimension)} {operators.find(([value]) => value === filter.operator)?.[1].toLowerCase()} {filter.expression}<span aria-hidden="true">×</span>
      </button>)}
      {filterOpen && <AdditionalFilter type={options.type} onAdd={addFilter} onClose={() => setFilterOpen(false)} />}
    </section>
    <section className="admin-card admin-gsc-trend" aria-label="Performance overview">
      <div className="admin-gsc-metrics" role="group" aria-label="Chart metrics">
        {searchMetrics.map(metric => <button type="button" key={metric.key} aria-pressed={selected.includes(metric.key)}
          style={{ '--series-color': metric.color }} onClick={() => setSelected(current => current.includes(metric.key)
            ? current.filter(key => key !== metric.key) : [...current, metric.key])}>
          <span><i aria-hidden="true" />{metric.label}</span><strong>{formatSearchMetric(metric.key, data?.totals?.[metric.key])}</strong>
        </button>)}
      </div>
      <div className="admin-gsc-chart-header">
        <div><h2>Search trends</h2>{data && <small>{data.hourly
          ? `${formatReportDate(data.startHour, true)} – ${formatReportDate(data.endHour - 3600000, true)}`
          : `${formatReportDate(data.startDate, false)} – ${formatReportDate(data.endDate, false)} · Pacific time`}</small>}</div>
        <label className="admin-gsc-control">Interval<select value={options.range === '24h' ? 'hourly' : options.aggregation}
          onChange={event => update({ aggregation: event.target.value })} disabled={options.range === '24h'}>
          {options.range === '24h' ? <option value="hourly">Hourly</option> : <><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></>}
        </select></label>
      </div>
      {summary.loading ? <div className="admin-chart-empty" role="status">Loading Search Console data…</div>
        : summary.error ? <div className="admin-gsc-load-error"><State error={summary.error.message} /><button type="button" onClick={summary.retry}>Try again</button></div>
        : data && <>
          <SearchPerformanceChart report={data} selected={selected} />
          <p className="admin-gsc-chart-note">{data.partial
            ? `Data from ${formatReportDate(data.partial, data.hourly)} is preliminary and can change.`
            : data.latest ? `Latest data returned for this report is ${formatReportDate(data.latest, data.hourly)}.` : 'No Search Console data is available for the selected period and filters.'}</p>
        </>}
    </section>
    {data && <BreakdownTable dimension={dimension} selectDimension={value => { setDimension(value); setPage(1); }}
      page={page} setPage={setPage} report={table} canAddFilter={canAddFilter} addFilter={addFilter} />}
  </div>;
}
