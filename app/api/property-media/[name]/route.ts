type Context = { params: Promise<{ name: string }> };

async function mediaResponse(request: Request, { params }: Context) {
  const { name } = await params;
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf|svg)$/.test(name)) return new Response('File not found', { status: 404 });
  try {
    const backend = process.env.BACKEND_URL || 'https://api.gdhomes.in';
    const response = await fetch(new URL(`/api/property-media/${name}`, backend), { method: request.method === 'HEAD' ? 'HEAD' : 'GET', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(60000) });
    if (!response.ok) return new Response('File not found', { status: response.status === 404 ? 404 : 502 });
    const extension = name.split('.').pop();
    const headers = new Headers({
      'Content-Type': extension === 'jpg' ? 'image/jpeg' : extension === 'pdf' ? 'application/pdf' : `image/${extension === 'svg' ? 'svg+xml' : extension}`,
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': extension === 'pdf' ? 'noindex, follow' : 'index, follow',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': `inline; filename="${name}"`,
    });
    if (extension === 'svg') headers.set('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'");
    const length = response.headers.get('content-length');
    if (length && /^\d+$/.test(length)) headers.set('Content-Length', length);
    return new Response(request.method === 'HEAD' ? null : response.body, { headers });
  } catch { return new Response('Media temporarily unavailable', { status: 502 }); }
}

export const GET = mediaResponse;
export const HEAD = mediaResponse;
