import { query } from '../../../lib/db.js';
import { json } from '../../../lib/auth.js';
import { buildWhere } from '../../../lib/filters.js';

// Public demo: only the carriers you chose for it (demo_carriers), view only. No login, no downloads.
export async function GET(req) {
  let filters = {};
  try { filters = JSON.parse(new URL(req.url).searchParams.get('filters') || '{}'); } catch { return json({ error: 'Bad filters.' }, 400); }
  delete filters.research; // research-based leads are Premium
  const { where, params } = buildWhere(filters);
  const { rows } = await query(
    `select c.* from carriers_public c join demo_carriers d on d.carrier_id = c.id
      where ${where} order by d.position limit 300`, params);
  return json({ total: rows.length, carriers: rows });
}
