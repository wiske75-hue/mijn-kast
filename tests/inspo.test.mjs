import test from 'node:test';
import assert from 'node:assert/strict';
import { lijktOp, match, omschrijf } from '../inspo.js';
import { SOORTEN, tonSurTon, sandwich, vergeten, stelVoor, leesVraag, KLEUR } from '../stylist.js';
import { zonderAchtergrond, kleurNaam } from '../foto.js';
let n = 0;
const it = (soort, kleur, x = {}) => ({ id: 'i' + ++n, naam: soort, soort, categorie: SOORTEN[soort].cat, kleuren: [kleur], tint: KLEUR[kleur].hex, pasvorm: 'recht', patroon: 'effen', seizoenen: ['lente', 'zomer', 'herfst', 'winter'], gelegenheden: ['casual'], was: 'schoon', ...x });
const z = (soort, kleur, pasvorm = 'recht') => ({ soort, pasvorm, kleur: KLEUR[kleur].hex });
test('soort, kleur en pasvorm bepalen samen wat lijkt', () => {
  const s = (a, b) => lijktOp(a, b).score;
  assert.ok(s(z('blazer', 'beige'), it('blazer', 'beige')) > .99);
  assert.ok(s(z('blouse', 'wit'), it('hemd', 'wit')) > s(z('blouse', 'wit'), it('blouse', 'zwart')));
  assert.ok(s(z('jeans', 'denim', 'ruim'), it('jeans', 'denim', { pasvorm: 'ruim' })) > s(z('jeans', 'denim', 'ruim'), it('jeans', 'denim', { pasvorm: 'aansluitend' })));
  assert.equal(s(z('blouse', 'wit'), it('jeans', 'wit')), 0); assert.equal(s(z('trui', 'wit'), it('blazer', 'wit')), 0); assert.equal(s(z('riem', 'zwart'), it('muts', 'zwart')), 0);
});
test('kiest per stuk het beste item en benoemt wat ontbreekt', () => {
  const kast = [it('blazer', 'beige'), it('wijde broek', 'ecru', { pasvorm: 'ruim' }), it('blouse', 'zwart'), it('jeans', 'zwart'), it('blazer', 'beige', { gearchiveerd: true })];
  const m = match([z('blazer', 'beige'), z('wijde broek', 'ecru', 'ruim'), z('blouse', 'lichtblauw')], kast);
  assert.equal(m.rijen[0].id, kast[0].id); assert.equal(m.rijen[1].id, kast[1].id); assert.equal(m.mist.length, 1); assert.equal(omschrijf(m.mist[0].zoek), 'een lichtblauwe blouse'); assert.ok(m.procent > 50 && m.procent < 90);
  assert.deepEqual(match([], kast).itemIds, []); assert.equal(match([z('blazer', 'beige')], []).procent, 0);
});
test('één item vult nooit twee plaatsen en een eigen keuze gaat voor', () => {
  const a = it('t-shirt', 'wit'), b = it('t-shirt', 'zwart'), m = match([z('t-shirt', 'wit'), z('top', 'wit')], [a, b]);
  assert.equal(new Set(m.itemIds).size, m.itemIds.length);
  const v = match([{ ...z('t-shirt', 'wit'), keus: b.id }, z('top', 'wit')], [a, b]); assert.equal(v.rijen[0].id, b.id); assert.equal(v.rijen[1].id, a.id);
  assert.equal(match([{ ...z('t-shirt', 'wit'), keus: 'weg' }], [a, b]).rijen[0].id, a.id);
});
test('omschrijving in correct Nederlands', () => {
  assert.equal(omschrijf(z('hemd', 'wit')), 'een wit hemd'); assert.equal(omschrijf(z('bottines', 'zwart')), 'zwarte bottines'); assert.equal(omschrijf(z('midikleedje', 'groen')), 'een groen midikleedje'); assert.equal(omschrijf(z('jeans', 'denim', 'ruim')), 'een wijde blauwe jeans'); assert.equal(omschrijf(z('handtas', 'camel')), 'een camel handtas');
});
test('achtergrond die van de rand doorloopt, telt niet mee', () => {
  const b = 40, h = 60, d = new Uint8ClampedArray(b * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) d.set(x > 12 && x < 28 && y > 10 ? [180, 30, 40, 255] : [235, 235, 232, 255], (y * b + x) * 4);
  const p = zonderAchtergrond(d, b, h); assert.equal(p.length, 15 * 49); assert.ok(p.every(q => q[0] === 180)); assert.equal(kleurNaam('#a9c6e2'), 'lichtblauw');
});
test('ton-sur-ton en kleurensandwich', () => {
  const tr = it('trui', 'lichtblauw'), je = it('jeans', 'marine'), sn = it('sneakers', 'lichtblauw'), zw = it('jeans', 'zwart');
  assert.deepEqual(tonSurTon([tr, je, sn]), ['lichtblauw', 'marine']); assert.equal(tonSurTon([tr, zw]), null); assert.equal(tonSurTon([it('trui', 'zwart'), zw]), null);
  assert.equal(sandwich([tr, je, sn]).broer, tr); assert.equal(sandwich([it('trui', 'zwart'), zw, it('sneakers', 'zwart')]), null); assert.equal(sandwich([tr, je]), null);
});
test('op vraag volgt elk voorstel de gekozen kleurregel', () => {
  const kast = [it('trui', 'lichtblauw'), it('trui', 'rood'), it('t-shirt', 'wit'), it('jeans', 'marine'), it('chino', 'beige'), it('sneakers', 'wit'), it('bottines', 'zwart'), it('loafers', 'rood')];
  for (const regel of ['toon', 'sandwich']) { const r = stelVoor(kast, { seizoen: 'herfst', regel }, 3); assert.ok(r.outfits.length); for (const o of r.outfits) assert.ok(o.regels.includes(regel), regel); }
  assert.equal(leesVraag('iets ton-sur-ton voor het werk').regel, 'toon'); assert.equal(leesVraag('kleurensandwich').regel, 'sandwich');
});
test('vergeten stukken: in seizoen, schoon, elk uit een andere categorie', () => {
  const kast = [it('trui', 'rood', { d: 90 }), it('hemd', 'wit', { d: null }), it('jeans', 'denim', { d: 200 }), it('jeans', 'zwart', { d: 2 }), it('short', 'wit', { d: null, seizoenen: ['zomer'] }), it('sneakers', 'wit', { d: 60, was: 'wasmand' })];
  const v = vergeten(kast, { seizoen: 'winter', dagen: i => i.d }); assert.equal(v.length, 2); assert.equal(new Set(v.map(x => x.i.categorie)).size, 2); assert.ok(v.every(x => x.d == null || x.d >= 45));
});
