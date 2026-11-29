import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { siteDefaults, validateSiteSection } from '../shared/site-content.js';

const destination = resolve(process.argv[2] || 'server/data/portfolio-content-import.csv');
const quote = field => '"' + field.replaceAll('"', '""') + '"';
const rows = Object.entries(siteDefaults).map(([section, data]) =>
  [section, JSON.stringify(validateSiteSection(section, data)), '1', new Date().toISOString()].map(quote).join(',')
);
await mkdir(dirname(destination), { recursive: true });
await writeFile(destination, 'section,data,version,updated_at\r\n' + rows.join('\r\n') + '\r\n');
console.log('Exported %d website sections to %s', rows.length, destination);

