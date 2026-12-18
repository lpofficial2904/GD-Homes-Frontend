import { companyDealer } from '@shared/company-contact';
import 'server-only';
import type { Property } from '@shared/properties';

export async function getProperties(): Promise<Property[]> {
  const origin = process.env.BACKEND_URL || 'https://api.gdhomes.in';
  const response = await fetch(new URL('/api/properties', origin), { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Property service is unavailable.');
  const properties: Property[] = await response.json();
  return properties.map(property => ({ ...property, dealer: companyDealer(property.dealer) }));
}
