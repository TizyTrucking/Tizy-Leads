// SAMPLE DATA for screens whose database connection is not built yet.
// Each export is replaced by a real database query in the backend step. Square brackets mark placeholders.
const STATES = ['TX', 'CA', 'FL', 'IL', 'GA', 'OH'];
const EQUIP = ['Dry Van', 'Reefer', 'Flatbed', 'Step Deck', 'Power Only', 'Box Truck'];

export const carriers = [1, 2, 3, 4, 5, 6].map((i) => ({ id: i, name: `[Carrier name ${i}]`, mc: `00000${i}`, state: STATES[i - 1], equipment: EQUIP[i - 1], phone: '[phone]', quality: i === 4 ? 'Check' : 'Good', verified: '[date]' }));
export const savedLeads = [1, 3, 5].map((i) => carriers[i - 1]);
export const savedSearches = ['TX · Dry Van', 'FL · Reefer · 1–2 yr'];
export const uploadHistory = [{ date: '[date]', file: '[file].csv', rows: '[n]', accepted: '[n]', credits: '[n]', status: 'Reviewed' }, { date: '[date]', file: '[file].xlsx', rows: '[n]', accepted: '[n]', credits: '[n]', status: 'In review' }];
export const suggestions = [{ text: '[suggestion]', status: 'Under review' }, { text: '[suggestion]', status: 'Planned' }];
export const services = [['Scrapers', 'Custom data collection.'], ['CRM', 'Track leads and calls.'], ['Dialers', 'Calling tools for your team.'], ['Websites', 'Modern sites for your company.'], ['Ads and lead collection', 'US and Canada ads for hot leads.'], ['Custom package', 'Tell us what your business needs.']];

export const clients = [['[Client 1]', '[email]', 'Basic', 'Active'], ['[Client 2]', '[email]', 'Standard', 'Active'], ['[Client 3]', '[email]', 'Premium', 'Expired']];
export const proofs = [
  { name: '[Customer name 1]', plan: 'Standard', amount: '30,000', status: 'Waiting' },
  { name: '[Customer name 2]', plan: 'Basic', amount: '15,000', status: 'Waiting' },
  { name: '[Customer name 3]', plan: 'Premium', amount: '45,000', status: 'Approved' },
];
export const calls = [['[date]', '[name]', '[company]', 'Dispatch company', '[email]', 'New'], ['[date]', '[name]', '[company]', 'Independent', '[email]', 'Contacted']];
export const adminUploads = [['[date]', '[Client 1]', '[file].csv', '[n]', '[n]', '[n]']];
export const adminSuggestions = [['[date]', '[Client 1]', 'New filter', '[suggestion]', 'New'], ['[date]', '[Client 2]', 'Data request', '[suggestion]', 'Under review']];
export const adminServices = [['[date]', '[Client 1]', 'Scrapers', '[details]', 'New'], ['[date]', '[Client 2]', 'Ads and lead collection', '[details]', 'Quoted']];
export const researchCategories = [
  ['New Authority', 'Under 12 months', 'live'], ['Insurance Issues', 'Cancelled, lapsed, none on file', 'pending'], ['Authority Issues', 'Revoked, suspended, reinstated', 'pending'],
  ['Safety Indicators', 'Out-of-service rate above average', 'pending'], ['Driver Violations', 'HOS/ELD, medical card, CDL', 'pending'], ['Dispatcher Complaints', 'Review data only', 'pending'],
];
export const filterSettings = {
  'Equipment types': ['Dry Van', 'Reefer', 'Flatbed', 'Step Deck', 'Power Only', 'Box Truck', 'Other'],
  'Insurance ranges': ['$550K', '$750K', '$1M', '$2M', '$5M'],
  'MC age ranges': ['0–3 mo', '3–6 mo', '6–12 mo', '1–2 yr', '2+ yr'],
  'Authority statuses': ['Active', 'Inactive'],
};
export const plans = [
  { code: 'basic', name: 'Basic', price: 15000, monthly_cap: 10000, daily_limit: 1500, research: false },
  { code: 'standard', name: 'Standard', price: 30000, monthly_cap: 25000, daily_limit: 3000, research: false },
  { code: 'premium', name: 'Premium', price: 45000, monthly_cap: 50000, daily_limit: 5000, research: true },
];
