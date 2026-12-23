import { requireAdmin } from '../../lib/server-auth.js';
import AdminShell from '../../components/AdminShell.js';

export const metadata = { title: 'Admin – Tizy Leads' };

export default async function AdminLayout({ children }) {
  const { user } = await requireAdmin();
  return <AdminShell user={user}>{children}</AdminShell>;
}
