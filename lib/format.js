export const money = (usd) => (usd == null ? null : usd >= 1e6 ? `$${usd / 1e6}M` : `$${Math.round(usd / 1e3)}K`);
export const ageLabel = (m) => (m == null ? null : m < 24 ? `${m} mo` : `${Math.floor(m / 12)} yr`);
export const dateLabel = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : null);
export const orDash = (v) => (v === null || v === undefined || v === '' ? 'Not available' : Array.isArray(v) ? (v.length ? v.join(', ') : 'Not available') : String(v));
