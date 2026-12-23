export const COLUMNS = [
  ['company_name', 'Carrier'], ['mc_number', 'MC'], ['dot_number', 'DOT'], ['phone', 'Phone'], ['email', 'Email'],
  ['website', 'Website'], ['state', 'State'], ['city', 'City'], ['zip', 'ZIP'], ['authority_status', 'Authority status'],
  ['insurance_coverage_usd', 'Insurance coverage (USD)'], ['mc_age_months', 'MC age (months)'],
  ['equipment_types', 'Equipment'], ['last_verified_at', 'Last verified'],
];
// Quotes cells and neutralises spreadsheet formulas (a cell starting with = + - @ would run in Excel).
function cell(v) {
  if (v === null || v === undefined) return '';
  let s = Array.isArray(v) ? v.join('; ') : v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
export function toCsv(rows, columns = COLUMNS) {
  const head = columns.map((c) => cell(c[1])).join(',');
  return '\uFEFF' + [head, ...rows.map((r) => columns.map((c) => cell(r[c[0]])).join(','))].join('\r\n') + '\r\n';
}
