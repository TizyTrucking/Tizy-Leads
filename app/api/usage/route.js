import { getUsage } from '../../../lib/usage.js';
import { getUser, getActiveSubscription, json } from '../../../lib/auth.js';

// Numbers for the dashboard overview.
export async function GET(req) {
  const user = await getUser(req);
  if (!user) return json({ error: 'Not logged in.' }, 401);
  const sub = await getActiveSubscription(user.id);
  if (!sub) return json({ error: 'No active subscription.' }, 403);
  return json(await getUsage(sub));
}
