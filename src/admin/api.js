let csrf = '';
export function setCsrf(value) { csrf = value || ''; }
export async function api(path, options = {}) {
  const { body, ...rest } = options;
  const response = await fetch('/api/admin' + path, {
    credentials: 'same-origin',
    ...rest,
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf, ...options.headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('The admin server returned an unexpected response.');
  }
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error || 'The request failed.'), { status: response.status, code: data.code });
  return data;
}
export function download(name, content, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function csv(rows) {
  if (!rows.length) return '';
  const fields = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const escape = value => {
    let text = String(typeof value === 'object' && value !== null ? JSON.stringify(value) : value ?? '');
    if (typeof value !== 'number' && /^[\s\uFEFF]*[=+@\-\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  return [fields.map(escape).join(','), ...rows.map(row => fields.map(field => escape(row[field])).join(','))].join('\r\n');
}
