import { publicSiteSettings, validateSiteSettings } from '@shared/site-settings-public';
export async function GET() {
  try {
    const response = await fetch(new URL('/api/site-settings', process.env.BACKEND_URL || 'https://api.gdhomes.in'), { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Settings unavailable');
    return Response.json(validateSiteSettings(publicSiteSettings(await response.json())), { headers: { 'Cache-Control': 'no-store' } });
  } catch { return Response.json({ error: 'Website settings are temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
}
