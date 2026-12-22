import test from 'node:test';
import assert from 'node:assert/strict';
import { poppetje, HAREN, HUIDEN, HAARKLEUREN } from '../poppetje.js';
import { SOORTEN, PATRONEN, PASVORMEN, KLEUR } from '../stylist.js';
import { groepeer, kiesTinten, kleurAfstand } from '../foto.js';
import { weerSpul } from '../weer.js';
const stuk = (soort, x = {}) => ({ soort, categorie: SOORTEN[soort].cat, pasvorm: 'recht', patroon: 'effen', naam: soort, tint: '#12ab9c', ...x });
const goed = s => { assert.ok(!/undefined|NaN|\[object/.test(s), s.match(/.{40}(undefined|NaN|\[object).{20}/)?.[0]); for (const t of ['g', 'svg', 'defs', 'pattern']) assert.equal((s.match(new RegExp(`<${t}[ >]`, 'g')) || []).length, (s.match(new RegExp(`</${t}>`, 'g')) || []).length, t); };
test('elke soort, pasvorm en patroon wordt getekend in de eigen kleur', () => {
  const leeg = poppetje([]);
  for (const s of Object.keys(SOORTEN)) for (const pasvorm of PASVORMEN) for (const patroon of PATRONEN) { const u = poppetje([stuk(s, { pasvorm, patroon })]); goed(u); assert.ok(u.includes('#12ab9c') || s === 'zonnebril', s); assert.notEqual(u, leeg); }
});
test('kapsels, huidskleuren, weer en onbekende waarden', () => {
  for (const haar of Object.keys(HAREN)) HUIDEN.forEach((h, huid) => { const u = poppetje([stuk('muts')], { haar, huid, gezicht: 'bril' }, { plu: 1, sjaal: 1, muts: 1 }); goed(u); assert.ok(u.includes(h)); });
  goed(poppetje([{ categorie: 'bovenstuk', soort: '' }, { categorie: 'jas', soort: 'poncho', kap: true, tint: 'rommel"><script>' }], { haar: 'x', haarkleur: 'x', huid: 99 }, { kap: 1, bril: 1 }));
  assert.ok(!poppetje([stuk('trui', { tint: '"><script>' })], {}, {}, '"><script>').includes('<script'));
  assert.ok(Object.keys(HAARKLEUREN).length > 5);
});
test('een kleedje vervangt broek en basisshirt', () => { const u = poppetje([stuk('midikleedje')]); assert.ok(!u.includes('fill="#ffffff" stroke="#4a2f45"')); });
test('kleuren uit de foto: grootste groep eerst, ruis valt weg', () => {
  const px = [...Array(600).fill([40, 120, 70]), ...Array(300).fill([240, 230, 210]), ...Array(8).fill([255, 0, 0])], g = groepeer(px);
  assert.equal(g.length, 2); assert.equal(g[0][0], '#287846'); assert.ok(g[0][1] > .6); assert.deepEqual(groepeer([]), []);
});
test('de aangeduide kleur stuurt de keuze, met de naam als vangnet', () => {
  const g = [['#f0f0ee', .6], ['#2a7a4a', .3]];
  assert.equal(kiesTinten(g, [KLEUR.groen])[0], '#2a7a4a'); assert.equal(kiesTinten(g, [KLEUR.groen, KLEUR.wit])[1], '#f0f0ee');
  assert.equal(kiesTinten(g, [KLEUR.fuchsia])[0], KLEUR.fuchsia.hex); assert.equal(kiesTinten([], [KLEUR.rood])[0], KLEUR.rood.hex); assert.deepEqual(kiesTinten([], []), [undefined, undefined]);
  assert.ok(kleurAfstand('#000000', '#ffffff') > 60);
});
test('paraplu, kap, sjaal en bril volgen het weer', () => {
  const w = x => weerSpul({ regen: 0, vlagen: 10, code: 3, voelt: 15, sneeuw: false, ...x });
  assert.equal(w({ regen: 41 }).plu, true); assert.equal(w({ regen: 40 }).plu, false);
  assert.deepEqual([w({ regen: 80, vlagen: 60 }).plu, w({ regen: 80, vlagen: 60 }).kap], [false, true]);
  assert.equal(w({ voelt: 3 }).sjaal, true); assert.equal(w({ code: 0 }).bril, true); assert.equal(w({ code: 0, regen: 60 }).bril, false); assert.equal(w({ sneeuw: true, regen: 70, code: 73 }).muts, true); assert.deepEqual(weerSpul(null), {});
});
