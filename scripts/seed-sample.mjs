// Adds clearly marked SAMPLE data so you can try the dashboard: 60 sample carriers, a demo list,
// and a sample client with a Standard plan. Safe to run once. Delete the sample data before real use.
// Usage: DATABASE_URL=... node scripts/seed-sample.mjs
import pg from 'pg';
import { hashPassword } from '../lib/crypto.js';

const EMAIL = 'client@example.com', PASSWORD = 'sample-client-123';
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const seen = await client.query("select 1 from carriers where company_name like '[SAMPLE]%' limit 1");
  if (seen.rowCount) { console.log('Sample data is already there. Nothing changed.'); process.exit(0); }
  await client.query('begin');

  await client.query(`
    insert into carriers (company_name, mc_number, dot_number, phone, email, website, state, city, zip, physical_address,
                          authority_status, dot_status, authority_type, mc_activated_on, insurance_company, insurance_status,
                          insurance_coverage_usd, filing_status, equipment_types, truck_count, driver_count, fleet_size,
                          collected_on, last_verified_at, quality_status, is_published)
    select '[SAMPLE] Carrier ' || g,
           (900000 + g)::text, (800000 + g)::text,
           case when g % 4 = 0 then null else '+1 555 01' || lpad((g % 100)::text, 2, '0') end,
           case when g % 3 = 0 then null else 'sample' || g || '@example.com' end,
           case when g % 2 = 0 then 'https://example.com/sample-' || g else null end,
           (array['TX','CA','FL','IL','GA','OH','TN','NC'])[1 + g % 8],
           (array['Austin','Fresno','Tampa','Peoria','Macon','Dayton','Nashville','Raleigh'])[1 + g % 8],
           lpad((10000 + g * 7)::text, 5, '0'),
           g || ' Sample Road',
           case when g % 9 = 0 then 'Inactive' else 'Active' end,
           'Active', 'Common',
           current_date - ((g * 37) % 900),
           '[Sample insurer]', 'Active',
           (array[550000, 750000, 1000000, 2000000, 5000000])[1 + g % 5],
           'Filed',
           array[(array['Dry Van','Reefer','Flatbed','Step Deck','Power Only','Box Truck','Other'])[1 + g % 7]],
           1 + g % 20, 1 + g % 25, 1 + g % 20,
           current_date, now() - (g || ' days')::interval, 'verified', true
    from generate_series(1, 60) as g`);

  await client.query(`insert into demo_carriers (carrier_id, position)
                      select id, row_number() over (order by id) from carriers where company_name like '[SAMPLE]%'`);

  const user = await client.query(
    "insert into users (email, name, company, role, password_hash) values ($1, 'Sample Client', '[Sample company]', 'client', $2) returning id",
    [EMAIL, hashPassword(PASSWORD)]);
  await client.query(
    `insert into subscriptions (user_id, plan_id, status, starts_at, ends_at)
     select $1, id, 'active', now() - interval '12 days', now() + interval '18 days' from plans where code = 'standard'`,
    [user.rows[0].id]);

  await client.query('commit');
  console.log(`Sample data added.\nClient login:  ${EMAIL}\nPassword:      ${PASSWORD}`);
} catch (e) {
  await client.query('rollback').catch(() => {});
  throw e;
} finally {
  await client.end();
}
