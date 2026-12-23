// Adds the six research categories (and links the sample carriers to "New Authority"). Safe to run again.
// Usage: DATABASE_URL=... node scripts/seed-research.mjs
import pg from 'pg';

const CATS = [
  ['new-authority', 'New Authority', 'Authority under 12 months old, including new USDOT numbers.', true],
  ['insurance-issues', 'Insurance Issues', 'Insurance cancelled or lapsed, or active authority with no insurance on file.', false],
  ['authority-issues', 'Authority Issues', 'Authority revoked or suspended, or reinstated after a revoke.', false],
  ['safety-indicators', 'Safety Indicators', 'Out-of-service rate above average, with a minimum number of inspections.', false],
  ['driver-violations', 'Driver Violations', 'Hours of service, ELD, medical card and CDL related violations.', false],
  ['dispatcher-complaints', 'Dispatcher Complaints', 'Only where review data exists.', false],
];
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  for (const [slug, name, criteria, ready] of CATS) {
    await client.query('insert into research_categories (slug, name, criteria_text, data_ready) values ($1, $2, $3, $4) on conflict (slug) do nothing', [slug, name, criteria, ready]);
  }
  const r = await client.query(
    `insert into carrier_research (category_id, carrier_id)
     select (select id from research_categories where slug = 'new-authority'), id from carriers
      where company_name like '[SAMPLE]%' and mc_activated_on > current_date - 365
     on conflict do nothing`);
  console.log(`Research categories ready. ${r.rowCount} sample carriers linked to New Authority.`);
} finally {
  await client.end();
}
