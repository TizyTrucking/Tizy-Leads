// Creates the first admin.  Usage: node scripts/create-admin.mjs you@example.com "a long password"
import pg from 'pg';
import { hashPassword } from '../lib/crypto.js';

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 10) {
  console.error('Usage: node scripts/create-admin.mjs <email> "<password, 10+ characters>"');
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("insert into users (email, name, role, password_hash) values ($1, 'Admin', 'admin', $2)", [email, hashPassword(password)]);
  console.log('Admin created:', email);
} finally {
  await client.end();
}
