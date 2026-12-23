import { pool, query } from '../../../lib/db.js';
import { getUser, getActiveSubscription, json } from '../../../lib/auth.js';
import { buildWhere } from '../../../lib/filters.js';
import { toCsv } from '../../../lib/csv.js';

// POST { filters, format: 'csv', dryRun: true|false }
// dryRun=true  -> shows "selected / already counted / will use allowance" (the confirm window). Changes nothing.
// dryRun=false -> the limits are enforced inside the database function request_download(), then the file is returned.
export async function POST(req) {
  const user = await getUser(req);
  if (!user) return json({ error: 'Not logged in.' }, 401);
  const sub = await getActiveSubscription(user.id);
  if (!sub) return json({ error: 'No active subscription.' }, 403);

  const { filters = {}, format = 'csv', dryRun = false } = await req.json().catch(() => ({}));
  if (format !== 'csv') return json({ error: 'Only CSV is built so far. Excel comes next.' }, 400);
  if (filters.research && !sub.research_access) return json({ error: 'Research-based leads are part of Premium.' }, 403);

  const { where, params } = buildWhere(filters);
  const sel = await query(`select id from carriers_public where ${where} order by id limit ${Number(sub.monthly_cap)}`, params);
  const ids = sel.rows.map((r) => r.id);
  if (!ids.length) return json({ error: 'No carriers match these filters.' }, 400);

  if (dryRun) {
    const used = await query(
      `select count(*) filter (where carrier_id = any($2::bigint[]))::int as already,
              count(*)::int as used_month,
              count(*) filter (where created_at >= date_trunc('day', now()))::int as used_today
         from download_items where subscription_id = $1`, [sub.id, ids]);
    const u = used.rows[0];
    const willCount = ids.length - u.already;
    return json({
      selected: ids.length, already_counted: u.already, will_count: willCount,
      remaining_month: sub.monthly_cap - u.used_month, remaining_today: sub.daily_limit - u.used_today,
      allowed: willCount <= Math.min(sub.monthly_cap - u.used_month, sub.daily_limit - u.used_today),
    });
  }

  try {
    await query('select * from request_download($1, $2::bigint[], $3, $4::jsonb)', [sub.id, ids, format, JSON.stringify(filters)]);
  } catch (e) {
    if (/limit reached|not active/.test(e.message)) return json({ error: e.message.replace(/^error: /i, '') }, 409);
    throw e;
  }
  const rows = await query(
    `select company_name, mc_number, dot_number, phone, email, website, state, city, zip, authority_status,
            insurance_coverage_usd, mc_age_months, equipment_types, last_verified_at
       from carriers_public where id = any($1::bigint[]) order by id`, [ids]);
  return new Response(toCsv(rows.rows), {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="tizy-leads.csv"' },
  });
}
