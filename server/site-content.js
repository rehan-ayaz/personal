import { randomUUID } from 'node:crypto';
import { publishedBlogPosts, siteDefaults, sectionPermission, validateSiteSection } from '../shared/site-content.js';

export function installSiteContent(db) {
  db.exec(
    'CREATE TABLE IF NOT EXISTS site_content (' +
    'section TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated TEXT NOT NULL)'
  );

  const list = db.prepare('SELECT section, data, version FROM site_content ORDER BY section');
  const get = db.prepare('SELECT section, data, version FROM site_content WHERE section=?');
  const save = db.prepare('UPDATE site_content SET data=?, version=version+1, updated=? WHERE section=? AND version=?');
  const seed = db.prepare('INSERT OR IGNORE INTO site_content (section,data,updated) VALUES (?,?,?)');
  const mediaReference = db.prepare("SELECT 1 FROM site_content WHERE section <> 'blogs' AND instr(data,?) > 0");
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const [key, value] of Object.entries(siteDefaults)) {
      seed.run(key, JSON.stringify(value), new Date().toISOString());
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  const read = row => ({ section: row.section, data: JSON.parse(row.data), version: row.version });
  return {
    publicContent() {
      return Object.fromEntries(list.all().map(row => {
        const { section, data } = read(row);
        return [section, section === 'blogs' ? publishedBlogPosts(data) : data];
      }));
    },
    getSection(key) {
      const row = get.get(key);
      return row ? read(row) : null;
    },
    saveSection(key, version, data) {
      const value = validateSiteSection(key, data);
      if (!save.run(JSON.stringify(value), new Date().toISOString(), key, version).changes) return null;
      return this.getSection(key);
    },
    sectionPermission,
    saveInquiry(values) {
      const id = randomUUID();
      db.prepare('INSERT INTO records (collection,id,data,updated) VALUES (?,?,?,?)').run(
        'submissions', id, JSON.stringify({ ...values, id, form: 'Website inquiry', status: 'New' }), new Date().toISOString()
      );
      return id;
    },
    publishedMedia(id) {
      const path = '/api/site/media/' + id;
      const reference = '"' + path + '"';
      if (!mediaReference.get(reference) && !JSON.stringify(publishedBlogPosts(read(get.get('blogs')).data)).includes(reference)) return null;
      return db.prepare("SELECT * FROM media WHERE id=? AND mime LIKE 'image/%'").get(id);
    },
  };
}

export function inquiryValues(input) {
  const fields = { name: 100, email: 254, project: 120, budget: 120, message: 2000 };
  const values = {};
  for (const [key, limit] of Object.entries(fields)) {
    const value = typeof input?.[key] === 'string' ? input[key].trim() : '';
    if (!value || value.length > limit) throw new Error('Complete every required inquiry field.');
    values[key] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) throw new Error('Enter a valid email address.');
  return values;
}

