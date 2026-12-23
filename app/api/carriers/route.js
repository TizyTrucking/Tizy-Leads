import { query } from '../../../lib/db.js';
import { getUser, getActiveSubscription, json } from '../../../lib/auth.js';
import { buildWhere } from '../../../lib/filters.js';

const LIST = `id, company_name, mc_number, dot_number, phone, email, website, state, city, zip,
  authority_status, mc_age_months, insurance_coverage_usd, equipment_types, last_verified_at, quality_status`;

// Search never uses the download allowance. It needs an active subscription.
export async function GET(req) {
  const user = await getUser(req);
  if (!user) return json({ error: 'Not logged in.' }, 401);
  const sub = user.role === 'admin' ? { research_access: true } : await getActiveSubscription(user.id);
  if (!sub) return json({ error: 'No active subscription.' }, 403);

  const url = new URL(req.url);
  let filters = {};
  try { filters = JSON.parse(url.searchParams.get('filters') || '{}'); } catch { return json({ error: 'Bad filters.' }, 400); }
  if (filters.research && !sub.research_access) return json({ error: 'Research-based leads are part of Premium.' }, 403);

  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
  const size = Math.min(100, Math.max(1, parseInt(url.searchParams.get('size') || '25', 10)));
  const { where, params } = buildWhere(filters);
  const total = await query(`select count(*)::int as n from carriers_public where ${where}`, params);
  const rows = await query(
    `select ${LIST} from carriers_public where ${where} order by id limit $${params.length + 1} offset $${params.length + 2}`,
    [...params, size, (page - 1) * size]);
  // Remember real searches so the Overview can show "recent searches".
  if (page === 1 && Object.keys(filters).length) {
    query('insert into search_log (user_id, filters, result_count) values ($1, $2::jsonb, $3)', [user.id, JSON.stringify(filters), total.rows[0].n]).catch(() => {});
  }
  return json({ total: total.rows[0].n, page, size, carriers: rows.rows });
}
