import test from 'node:test';
import assert from 'node:assert/strict';
import { kopNr } from '../stickers.js';
import { schoon } from '../vorm.js';
const o = id => ({ id, itemIds: ['a'], gedragen: true });
test('de sticker van een dag toont de outfit die je het laatst koos', () => {
  assert.equal(kopNr({ outfits: [o('x'), o('y')], kop: 'x' }), 0);
  assert.equal(kopNr({ outfits: [o('x'), o('y')] }), 1);
  assert.equal(kopNr({ outfits: [o('x')], kop: 'weg' }), 0);
  assert.equal(schoon('dagen', '2026-12-22', { id: '2026-12-22', outfits: [o('x'), o('y')], kop: 'x' }).kop, 'x');
});
