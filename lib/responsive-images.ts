// Resize only our known photo provider. Preserve owner-supplied image URLs.
export function responsiveImageProps(source: string, sizes: string) {
  if(source==='/brand/gd-homes-logo.png')return {srcSet:[96,256,384,640].map(width=>`/_next/image?url=${encodeURIComponent(source)}&w=${width}&q=75 ${width}w`).join(', '),sizes};
  if (/^\/(?:api\/property-media\/[a-f0-9-]+|images\/properties\/[a-z0-9-]+|properties\/generated-covers\/[a-z0-9-]+)\.(?:jpg|jpeg|png|webp)$/i.test(source)) {
    const srcSet = [384, 640, 1080, 1920].map(width => `/_next/image?url=${encodeURIComponent(source)}&w=${width}&q=75 ${width}w`).join(', ');
    return { srcSet, sizes };
  }
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:' || url.hostname !== 'images.unsplash.com') return {};
    const srcSet = [400, 640, 960, 1280, 1920].map(width => {
      const resized = new URL(url);
      resized.searchParams.set('w', String(width));
      return `${resized.href} ${width}w`;
    }).join(', ');
    return { srcSet, sizes };
  } catch { return {}; }
}
