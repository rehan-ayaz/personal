import React, { useEffect, useRef, useState } from 'react';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';

export const searchMetrics = [
  { key: 'clicks', label: 'Total Clicks', short: 'Clicks', color: 'var(--gsc-clicks)' },
  { key: 'impressions', label: 'Total Impressions', short: 'Impressions', color: 'var(--gsc-impressions)' },
  { key: 'ctr', label: 'Average CTR', short: 'CTR', color: 'var(--gsc-ctr)' },
  { key: 'position', label: 'Average Position', short: 'Position', color: 'var(--gsc-position)' },
];

const count = new Intl.NumberFormat();
const decimal = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 2 });

export function formatSearchMetric(key, value) {
  if (value == null) return '—';
  return (key === 'ctr' ? percent : key === 'position' ? decimal : count).format(value);
}

const displayDay = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const displayHour = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', timeZone: 'America/Los_Angeles', timeZoneName: 'short' });
const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });

export function formatReportDate(key, hourly) {
  return (hourly ? displayHour : displayDay).format(new Date(key));
}

export default function SearchPerformanceChart({ report, selected }) {
  const container = useRef(null);
  const graph = useRef(null);
  const [cursor, setCursor] = useState(null);
  const { series, hourly } = report;
  const shown = searchMetrics.filter(metric => selected.includes(metric.key));
  const activePoint = series[cursor] || series.at(-1);

  useEffect(() => {
    setCursor(null);
    if (!container.current || !series.length || !selected.length) return;
    const host = container.current;
    const color = variable => () => getComputedStyle(host).getPropertyValue(variable).trim();
    const colors = searchMetrics.map(metric => color(metric.color.slice(4, -1)));
    const grid = color('--admin-border');
    const muted = color('--admin-muted');
    const dimensions = searchMetrics.filter(metric => selected.includes(metric.key));
    const timestamps = series.map(point => Date.parse(hourly ? point.key : point.key + 'T12:00:00Z') / 1000);
    const chartData = [timestamps, ...searchMetrics.map(({ key }) => series.map(point => point[key]))];
    const axes = dimensions.slice(0, 2).map(({ key }, index) => ({ scale: key, side: index ? 1 : 3, size: 52,
      stroke: colors[searchMetrics.findIndex(metric => metric.key === key)], grid: { show: !index, stroke: grid, width: 1 },
      ticks: { show: false }, values: (chart, ticks) => ticks.map(value => key === 'ctr' ? percent.format(value) : compact.format(value)),
    }));
    const chart = new uPlot({
      width: Math.max(240, host.clientWidth), height: 260,
      tzDate: timestamp => uPlot.tzDate(new Date(timestamp * 1000), 'America/Los_Angeles'),
      legend: { show: false }, select: { show: false }, cursor: { drag: { x: false, y: false }, focus: { prox: 16 } },
      scales: { x: { time: true, ...(timestamps.length === 1 && { range: () => [timestamps[0] - 3600, timestamps[0] + 3600] }) },
        ...Object.fromEntries(searchMetrics.map(({ key }) => [key, { auto: true, dir: key === 'position' ? -1 : 1 }])) },
      axes: [{ stroke: muted, grid: { show: false }, ticks: { show: false } }, ...axes],
      series: [{}, ...searchMetrics.map(({ key, short }, index) => ({ scale: key, label: short,
        stroke: colors[index], width: 2, show: selected.includes(key), points: { show: series.length <= 2 }, spanGaps: false }))],
      hooks: { setCursor: [plot => { setCursor(Number.isInteger(plot.cursor.idx) && plot.cursor.idx >= 0 ? plot.cursor.idx : null); }] },
    }, chartData, host);
    graph.current = chart;
    const observer = new ResizeObserver(() => chart.setSize({ width: Math.max(240, host.clientWidth), height: 260 }));
    observer.observe(host);
    const theme = host.closest('.admin-root');
    const themeObserver = new MutationObserver(() => chart.redraw());
    if (theme) themeObserver.observe(theme, { attributes: true, attributeFilter: ['data-admin-theme'] });
    return () => { observer.disconnect(); themeObserver.disconnect(); graph.current = null; chart.destroy(); };
  }, [series, hourly, selected]);

  if (!series.length || !shown.length) return <div className="admin-chart-empty">
    {series.length ? 'Select a metric to display it on the chart.' : 'Google returned no trend data for this selection.'}
  </div>;
  return <div className="admin-gsc-chart">
    <div className="admin-gsc-chart-values">
      <strong>{formatReportDate(activePoint.key, hourly)}{activePoint.partial && ' · Preliminary'}</strong>
      {shown.map(metric => <span key={metric.key} style={{ '--series-color': metric.color }}>
        <i aria-hidden="true" />{metric.short} <strong>{formatSearchMetric(metric.key, activePoint[metric.key])}</strong>
      </span>)}
    </div>
    <div className="admin-gsc-plot" ref={container} aria-hidden="true" />
    {series.length > 1 && <input type="range" className="admin-gsc-chart-scrubber" aria-label="Inspect chart period"
      aria-valuetext={formatReportDate(activePoint.key, hourly)} min={0} max={series.length - 1} value={cursor ?? series.length - 1}
      onChange={event => {
        const index = Number(event.target.value);
        setCursor(index);
        const chart = graph.current;
        if (chart) chart.setCursor({ left: chart.valToPos(chart.data[0][index], 'x'), top: 30 });
      }} />}
  </div>;
}
