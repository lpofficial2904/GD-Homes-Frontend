import { test } from 'node:test';
import assert from 'node:assert/strict';
import { responsiveImageProps } from '../lib/responsive-images.ts';

test('responsive photos preserve provider settings and offer smaller viewport downloads', () => {
  const props = responsiveImageProps('https://images.unsplash.com/photo-test?w=2200&fit=crop&q=85', '100vw');
  assert.equal(props.sizes, '100vw');
  const candidates = props.srcSet.split(', ');
  assert.equal(candidates.length, 5);
  const first = new URL(candidates[0].split(' ')[0]);
  assert.equal(first.searchParams.get('w'), '400');
  assert.equal(first.searchParams.get('fit'), 'crop');
  assert.equal(first.searchParams.get('q'), '85');
});

test('owner image URLs are never rewritten', () => {
  for (const source of ['https://owner.example/photo.jpg?token=keep', 'invalid', 'https://images.unsplash.com.evil.example/photo']) {
    assert.deepEqual(responsiveImageProps(source, '100vw'), {});
  }
});

test('our public uploaded and bundled images offer optimized small-screen downloads', () => {
  for (const source of ['/api/property-media/12345678-1234-4000-8000-123456789012.png', '/images/properties/hero.jpg', '/properties/generated-covers/golden-city.png']) {
    const props = responsiveImageProps(source, '50vw');
    assert.equal(props.sizes, '50vw');
    const first = new URL(props.srcSet.split(', ')[0].split(' ')[0], 'https://gdhomes.in');
    assert.equal(first.pathname, '/_next/image');
    assert.equal(first.searchParams.get('url'), source);
    assert.equal(first.searchParams.get('w'), '384');
    assert.equal(first.searchParams.get('q'), '75');
  }
  assert.deepEqual(responsiveImageProps('/api/enquiries', '100vw'), {});
  assert.deepEqual(responsiveImageProps('/api/property-media/layout.pdf', '100vw'), {});
});
