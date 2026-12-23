import { getUser, getActiveSubscription, json } from '../../../../lib/auth.js';

export async function GET(req) {
  const user = await getUser(req);
  if (!user) return json({ error: 'Not logged in.' }, 401);
  const subscription = user.role === 'client' ? await getActiveSubscription(user.id) : null;
  return json({ user, subscription });
}
