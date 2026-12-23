import { requireClient } from '../../lib/server-auth.js';
import Shell from '../../components/Shell.js';
import LogoutButton from '../../components/LogoutButton.js';

export default async function ClientLayout({ children }) {
  const { user, sub } = await requireClient();
  // Expired or disabled plan: the whole dashboard is closed until renewal.
  if (!sub) {
    return (
      <div className="auth"><div className="glass box center">
        <img src="/logo.png" alt="Tizy Leads" />
        <h1>Your plan has <span className="serif">ended</span>.</h1>
        <p className="dim" style={{ margin: '14px 0 22px' }}>Renew to continue using the dashboard. Searching, viewing and downloading are paused until then.</p>
        <LogoutButton />
      </div></div>
    );
  }
  return <Shell user={user}>{children}</Shell>;
}
