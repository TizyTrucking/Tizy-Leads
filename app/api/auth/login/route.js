import { query } from '../../../../lib/db.js';
import { verifyPassword } from '../../../../lib/crypto.js';
import { json, makeSession, sessionCookie } from '../../../../lib/auth.js';

export async function POST(req) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) return json({ error: 'Email and password are required.' }, 400);
  const { rows } = await query('select id, email, name, role, password_hash, is_active from users where lower(email) = lower($1)', [email]);
  const u = rows[0];
  // Same answer for "no such user" and "wrong password", so emails cannot be guessed.
  if (!u || !u.is_active || !verifyPassword(password, u.password_hash)) return json({ error: 'Wrong email or password.' }, 401);
  return json({ id: u.id, name: u.name, role: u.role }, 200, { 'set-cookie': sessionCookie(makeSession(u)) });
}
