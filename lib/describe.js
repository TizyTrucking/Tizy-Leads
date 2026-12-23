// Short, readable text for a saved filter set, e.g. "TX, CA · Reefer · MC age 6-12".
export function describeFilters(f = {}) {
  const parts = [];
  const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  if (list(f.states).length) parts.push(list(f.states).map((s) => String(s).toUpperCase()).join(', '));
  if (f.city) parts.push(String(f.city));
  if (f.zip) parts.push(`ZIP ${f.zip}`);
  if (list(f.equipment).length) parts.push(list(f.equipment).join(', '));
  if (list(f.mcAge).length) parts.push(`MC age ${list(f.mcAge).join(', ')}`);
  if (Number(f.minCoverage) > 0) parts.push(`$${Number(f.minCoverage) >= 1e6 ? Number(f.minCoverage) / 1e6 + 'M' : Number(f.minCoverage) / 1e3 + 'K'}+`);
  if (f.authority) parts.push(String(f.authority));
  if (f.lane) parts.push('Lane');
  if (f.q) parts.push(String(f.q));
  return parts.join(' · ') || 'All carriers';
}
