// Resize only our known photo provider. Preserve owner-supplied image URLs.
export function responsiveImageProps(source: string, sizes: string) {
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
