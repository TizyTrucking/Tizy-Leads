import { requireClient } from '../../../lib/server-auth.js';
import CarrierSearch from '../../../components/CarrierSearch.js';

export default async function DatabasePage({ searchParams } = {}) {
  await requireClient();
  const { research } = (await searchParams) || {};
  return (
    <>
      <div className="top"><h1>Carrier database</h1></div>
      <p className="note">Searching, viewing details and copying phone numbers never use your download allowance. Only downloads count.</p>
      <CarrierSearch initialResearch={typeof research === 'string' ? research : ''} />
    </>
  );
}
