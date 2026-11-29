export const reportingZone = 'America/Los_Angeles';
const hour = 3_600_000;
const day = 24 * hour;
const pageSize = 25;
const hourlyBatch = 2500;
const hourlyLimit = 4 * hourlyBatch;
const searchTypes = ['web', 'image', 'video', 'news', 'discover', 'googleNews', 'webMultimodal'];
const dimensions = ['query', 'page', 'country', 'device', 'searchAppearance'];
const operators = ['equals', 'notEquals', 'contains', 'notContains', 'includingRegex', 'excludingRegex'];
const ptDate = new Intl.DateTimeFormat('en-US', { timeZone: reportingZone, year: 'numeric', month: '2-digit', day: '2-digit' });

export function reportError(message, status = 400, code = 'INVALID_REPORT') {
  return Object.assign(new Error(message), { status, code });
}

function calendarDate(value) {
  const parts = Object.fromEntries(ptDate.formatToParts(value).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

const dayKey = time => new Date(time).toISOString().slice(0, 10);
function dateTime(value) {
  const time = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(value) : NaN;
  if (!Number.isFinite(time) || dayKey(time) !== value) throw reportError('Enter a valid start and end date.');
  return time;
}

function monthOffset(time, offset) {
  const date = new Date(time);
  const first = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset + 1, 0)).getUTCDate();
  return first + (Math.min(date.getUTCDate(), lastDay) - 1) * day;
}

function validateFilters(input, hasQueries) {
  if (!Array.isArray(input) || input.length > 10) throw reportError('Use up to 10 additional filters.');
  return input.map(filter => {
    const { dimension, operator, expression } = filter || {};
    if (!dimensions.includes(dimension) || (!hasQueries && dimension === 'query') || !operators.includes(operator) ||
      typeof expression !== 'string' || !expression.trim() || expression.length > 4096) throw reportError('One or more dimensions or filter values are invalid.');
    if (['country', 'device', 'searchAppearance'].includes(dimension) && !['equals', 'notEquals'].includes(operator)) {
      throw reportError('Use an exact match filter for country, device or search appearance.');
    }
    const value = expression.trim();
    if (dimension === 'country' && !/^[a-z]{3}$/i.test(value)) throw reportError('Enter a three-letter country code, such as PAK.');
    if (dimension === 'device' && !['DESKTOP', 'MOBILE', 'TABLET'].includes(value.toUpperCase())) throw reportError('Choose a supported device.');
    return { dimension, operator, expression: dimension === 'device' ? value.toUpperCase() : value };
  });
}

function prepare(input, now, reuseTime = false) {
  const { range, type, aggregation, filters } = input || {};
  if (!['24h', '7d', '28d', '3m', 'custom'].includes(range) || !searchTypes.includes(type) || !['daily', 'weekly', 'monthly'].includes(aggregation)) {
    throw reportError('Choose a valid date range, search type and interval.');
  }
  const asOf = reuseTime && Number.isSafeInteger(input.asOf) && input.asOf >= now - day && input.asOf <= now ? input.asOf : now;
  const hourly = range === '24h';
  const hasQueries = !['discover', 'googleNews'].includes(type);
  const activeFilters = validateFilters(filters, hasQueries);
  const today = dateTime(calendarDate(asOf));
  const endHour = Math.floor(asOf / hour) * hour + hour;
  const startHour = endHour - day;
  const ends = range === 'custom' ? dateTime(input.endDate) : today;
  const begins = range === 'custom' ? dateTime(input.startDate) : ({ '7d': today - 6 * day, '28d': today - 27 * day, '3m': monthOffset(today, -3) })[range] ?? today;
  if (begins > ends || ends > today || ends - begins >= 488 * day) throw reportError('Choose dates in order, no later than today in Pacific time, within a 488-day range.');
  const startDate = hourly ? calendarDate(startHour) : dayKey(begins);
  const endDate = hourly ? calendarDate(endHour - 1) : dayKey(ends);
  return {
    asOf, hourly, startHour, endHour, hasQueries, aggregation,
    request: { startDate, endDate, type, dataState: hourly ? 'hourly_all' : 'all', aggregationType: 'auto',
      ...(activeFilters.length && { dimensionFilterGroups: [{ groupType: 'and', filters: activeFilters }] }) },
  };
}

function metrics(row, hasPosition) {
  return { clicks: row.clicks, impressions: row.impressions, ctr: row.impressions ? row.ctr : null,
    position: hasPosition && row.impressions && row.position > 0 ? row.position : null };
}

function accumulate(groups, key, row, hasPosition, partial = false) {
  const bucket = groups.get(key) || { clicks: 0, impressions: 0, positionSum: 0, positionWeight: 0, partial: false };
  bucket.clicks += row.clicks;
  bucket.impressions += row.impressions;
  if (hasPosition && row.position > 0) {
    bucket.positionSum += row.position * row.impressions;
    bucket.positionWeight += row.impressions;
  }
  bucket.partial ||= partial;
  groups.set(key, bucket);
}

function finish(bucket) {
  return { clicks: bucket.clicks, impressions: bucket.impressions,
    ctr: bucket.impressions ? bucket.clicks / bucket.impressions : null,
    position: bucket.positionWeight ? bucket.positionSum / bucket.positionWeight : null };
}

function periodStart(date, aggregation) {
  if (aggregation === 'monthly') return date.slice(0, 7) + '-01';
  if (aggregation === 'weekly') {
    const time = Date.parse(date);
    return dayKey(time - ((new Date(time).getUTCDay() + 6) % 7) * day);
  }
  return date;
}

function inHourlyWindow(key, options) {
  const time = Date.parse(key);
  return time >= options.startHour && time < options.endHour;
}

export async function searchSummary(query, input, now = Date.now()) {
  const options = prepare(input, now);
  const { request, hourly, hasQueries, aggregation } = options;
  const [series, totals] = await Promise.all([
    query({ ...request, dimensions: [hourly ? 'hour' : 'date'], rowLimit: 600 }),
    hourly ? null : query({ ...request, rowLimit: 1 }),
  ]);
  const partial = hourly ? series.metadata?.first_incomplete_hour : series.metadata?.first_incomplete_date;
  const grouped = new Map();
  const hourlyTotal = new Map();
  for (const row of series.rows || []) {
    const key = row.keys[0];
    if (hourly) {
      if (!inHourlyWindow(key, options)) continue;
      accumulate(hourlyTotal, 'total', row, hasQueries);
      accumulate(grouped, key, row, hasQueries, Boolean(partial && Date.parse(key) >= Date.parse(partial)));
    } else {
      accumulate(grouped, periodStart(key, aggregation), row, hasQueries, Boolean(partial && key >= partial));
    }
  }
  const overall = hourly ? hourlyTotal.get('total') : totals.rows?.[0];
  return {
    totals: overall ? (hourly ? finish(overall) : metrics(overall, hasQueries)) : null,
    series: [...grouped].map(([key, value]) => ({ key, ...finish(value), partial: value.partial }))
      .sort((a, b) => hourly ? Date.parse(a.key) - Date.parse(b.key) : a.key.localeCompare(b.key)),
    startDate: request.startDate, endDate: request.endDate, startHour: hourly ? options.startHour : null,
    endHour: hourly ? options.endHour : null, hourly, asOf: options.asOf, partial: partial || null, timeZone: reportingZone,
    latest: [...(series.rows || [])].map(row => row.keys[0]).filter(key => !hourly || inHourlyWindow(key, options))
      .reduce((best, key) => !best || Date.parse(key) > Date.parse(best) ? key : best, null),
    aggregationType: series.responseAggregationType || null,
  };
}

export async function searchRows(query, input, now = Date.now()) {
  const options = prepare(input, now, true);
  const { request, hourly, hasQueries } = options;
  const { dimension, page } = input;
  if (!dimensions.includes(dimension) || !Number.isInteger(page) || page < 1 || page > 2000) throw reportError('Choose a valid report table and page.');
  if ((!hasQueries && dimension === 'query') || (hourly && dimension === 'searchAppearance')) {
    return { rows: [], more: false, unavailable: 'This breakdown is unavailable for the selected search type or interval.' };
  }
  const start = (page - 1) * pageSize;
  if (!hourly) {
    const result = await query({ ...request, dimensions: [dimension], rowLimit: pageSize + 1, startRow: start });
    const rows = result.rows || [];
    return { rows: rows.slice(0, pageSize).map(row => ({ key: row.keys[0], ...metrics(row, hasQueries) })),
      more: page < 2000 && rows.length > pageSize, limited: page === 2000 && rows.length > pageSize,
      aggregationType: result.responseAggregationType || null };
  }
  const grouped = new Map();
  let limited = false;
  let aggregationType;
  for (let offset = 0; offset < hourlyLimit; offset += hourlyBatch) {
    const result = await query({ ...request, dimensions: ['hour', dimension], rowLimit: hourlyBatch, startRow: offset });
    aggregationType = result.responseAggregationType;
    const rows = result.rows || [];
    for (const row of rows) {
      if (inHourlyWindow(row.keys[0], options)) accumulate(grouped, row.keys[1], row, hasQueries);
    }
    limited = rows.length === hourlyBatch;
    if (!limited) break;
  }
  const rows = [...grouped].map(([key, value]) => ({ key, ...finish(value) }))
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions || a.key.localeCompare(b.key));
  return { rows: rows.slice(start, start + pageSize), more: start + pageSize < rows.length, limited, aggregationType };
}
