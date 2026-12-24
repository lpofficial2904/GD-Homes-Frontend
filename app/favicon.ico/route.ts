// Browsers and crawlers may request this legacy URL even when metadata supplies
// the configured brand icon. Reuse the existing icon instead of rendering a 404.
export function GET() {
  return new Response(null, { status: 307, headers: { Location: '/icon.svg' } });
}
