// Runs db/schema.sql once against DATABASE_URL.  Usage: DATABASE_URL=... node scripts/migrate.mjs
import { readFileSync } from 'node:fs';
import pg from 'pg';

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  console.log('Schema created.');
} finally {
  await client.end();
}
