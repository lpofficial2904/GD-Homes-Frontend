import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { defaultSiteSettings } from '@shared/public-business';
import { publicSiteSettings, validateSiteSettings } from '@shared/site-settings-public';
export const getServerBusiness = cache(async () => {
  await connection();
  try {
    const response = await fetch(new URL('/api/site-settings', process.env.BACKEND_URL || 'https://api.gdhomes.in'), { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (response.ok) return validateSiteSettings(publicSiteSettings(await response.json()));
  } catch { /* Preserve the established company details when settings are unavailable. */ }
  return { ...defaultSiteSettings };
});
