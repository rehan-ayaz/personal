import { openStore } from './store.js';
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const derive = promisify(scrypt);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const store = openStore(resolve(root, 'server/data/admin.sqlite'));
const { db } = store;

const newPassword = process.argv[2] || 'Admin@12345678';
const email = (process.argv[3] || 'hello@rehanayaz.com').toLowerCase().trim();

async function reset() {
  const salt = randomBytes(16).toString('hex');
  const key = await derive(newPassword, salt, 64);
  const hash = salt + ':' + key.toString('hex');
  
  const user = db.prepare('SELECT id, name, email FROM users WHERE email=?').get(email);
  if (!user) {
    console.error('No user found with email:', email);
    process.exit(1);
  }
  
  db.prepare('UPDATE users SET password=? WHERE id=?').run(hash, user.id);
  console.log(`Password successfully updated for ${user.email} (${user.name})!`);
  console.log(`New Password: ${newPassword}`);
}

reset();
