import { query } from '../../../../lib/db.js';
import { getUser, getActiveSubscription, json } from '../../../../lib/auth.js';

// Full record for the "View details" window.
export async function GET(req, { params }) {
  const user = await getUser(req);
  if (!user) return json({ error: 'Not logged in.' }, 401);
  if (user.role !== 'admin' && !(await getActiveSubscription(user.id))) return json({ error: 'No active subscription.' }, 403);
  const { id } = await params;
  if (!/^\d+$/.test(id)) return json({ error: 'Not found.' }, 404);
  const { rows } = await query('select * from carriers_public where id = $1', [id]);
  return rows[0] ? json(rows[0]) : json({ error: 'Not found.' }, 404);
}
