import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, userFromCookieValue, getActiveSubscription } from './auth.js';

// Used by server pages. Sends visitors to /login if they are not allowed in.
export async function requireClient() {
  const jar = await cookies();
  const user = await userFromCookieValue(jar.get(COOKIE)?.value);
  if (!user) redirect('/login');
  if (user.role === 'admin') redirect('/admin');
  return { user, sub: await getActiveSubscription(user.id) }; // sub is null when the plan has ended
}
export async function requireAdmin() {
  const jar = await cookies();
  const user = await userFromCookieValue(jar.get(COOKIE)?.value);
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect('/app');
  return { user };
}
