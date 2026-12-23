// Public business settings are authoritative; generic platform home/login/share URLs
// do not identify the business and must not become sameAs entity claims.
export function socialProfileUrls(values: string[]): string[] {
  const profiles = new Set<string>();
  for (const value of values) {
    try {
      const url = new URL(value.trim());
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (!['facebook.com', 'm.facebook.com', 'instagram.com', 'youtube.com', 'linkedin.com'].includes(host)) continue;
      const parts = url.pathname.split('/').filter(Boolean);
      if (!parts.length || /^(?:login|accounts|signup|share|sharer(?:\.php)?|watch|results|feed|explore|home)$/i.test(parts[0])) continue;
      if (host === 'linkedin.com' && (!['company', 'in', 'school'].includes(parts[0]) || !parts[1])) continue;
      if (host === 'youtube.com' && !(parts[0].startsWith('@') && parts[0].length > 1 || ['channel', 'c', 'user'].includes(parts[0]) && parts[1])) continue;
      if (parts[0] === 'profile.php') {
        if (!/^[0-9]+$/.test(url.searchParams.get('id') || '')) continue;
        const id = url.searchParams.get('id')!; url.search = ''; url.searchParams.set('id', id);
      } else url.search = '';
      url.hash = '';
      profiles.add(url.href);
    } catch { /* Incomplete optional settings do not produce schema claims. */ }
  }
  return [...profiles];
}
