import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neighbourhoodCards } from '../lib/neighbourhood-cards.ts';
const property = (id, locality, extra = {}) => ({ id, locality, title: id, city: 'Jaipur', status: 'published', image: `/properties/${id}.png`, featured: false, ...extra });

test('locality covers come from their own published listings and counts update with catalogue', () => {
  const cards = neighbourhoodCards([
    property('ajmer-a', 'Ajmer Road, Jaipur'), property('ajmer-b', 'Ajmer Raod'),
    property('diggi', 'Diggi Road'), property('draft', 'Another Area', { status: 'draft' }),
    property('gd-demo', 'Demo'), property('outside', 'Other', { city: 'Delhi' }),
  ]);
  assert.deepEqual(cards.map(card => card.label), ['Ajmer Road', 'Diggi Road']);
  assert.equal(cards[0].count, 2);
  assert.equal(cards[0].image, '/properties/ajmer-a.png');
  assert.equal(cards[1].image, '/properties/diggi.png');
  assert.equal(cards[0].artwork, '/neighbourhoods/ajmer-road-v1.webp');
  assert.equal(cards[1].artwork, '/neighbourhoods/diggi-road-v1.webp');
});

test('each new neighbourhood artwork is distinct and unknown areas retain their own listing cover', () => {
  const cards = neighbourhoodCards(['Diggi Road', 'Ajmer Road', 'Balawala, Diggi-Bhilwara Road, Sanganer', 'Manpur Teelawala, Diggi-Bhilwara Road, Sanganer'].map((area,index)=>property(`p${index}`,area)));
  assert.equal(new Set(cards.map(card=>card.artwork)).size,4);
  assert.ok(cards.every(card=>card.artwork?.endsWith('-v1.webp')));
  assert.equal(neighbourhoodCards([property('flat','Sodala')])[0].artwork,undefined);
});

test('nearest mapped areas appear first and each cover uses the nearest member', () => {
  const cards = neighbourhoodCards([
    property('far', 'Ajmer Road', { latitude: 27, longitude: 75.8 }),
    property('near', 'Ajmer Road', { latitude: 26.901, longitude: 75.8 }),
    property('middle', 'Diggi Road', { latitude: 26.92, longitude: 75.8 }),
    property('unmapped', 'Sodala'),
  ], { latitude: 26.9, longitude: 75.8 });
  assert.deepEqual(cards.map(card => card.label), ['Ajmer Road', 'Diggi Road', 'Sodala']);
  assert.equal(cards[0].image, '/properties/near.png');
  assert.ok(cards[0].distance < cards[1].distance);
  assert.equal(cards[2].distance, undefined);
});

test('empty catalogues show no invented areas and only four real area cards are returned', () => {
  assert.deepEqual(neighbourhoodCards([]), []);
  assert.equal(neighbourhoodCards(['A','B','C','D','E'].map(name => property(name, name))).length, 4);
  assert.deepEqual(neighbourhoodCards([property('no-photo', 'Area', { image: '' })]), []);
});
