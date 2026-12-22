import test from 'node:test';
import assert from 'node:assert/strict';
import { lijktOp, lijktOpStuk, match, omschrijf, leesLook } from '../inspo.js';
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
test('zonder soort telt elk stuk van de groep, op kleur', () => {
  const kast = [it('blouse', 'rood'), it('trui', 'groen'), it('jeans', 'denim'), it('midirok', 'zwart'), it('blazer', 'groen'), it('bottines', 'zwart')], m = match([{ groep: 'top', kleur: KLEUR.groen.hex }, { groep: 'rok', kleur: KLEUR.zwart.hex }, { groep: 'jas', kleur: KLEUR.groen.hex }, { groep: 'schoenen', kleur: KLEUR.zwart.hex }], kast);
  assert.deepEqual(m.itemIds, [kast[1], kast[3], kast[4], kast[5]].map(i => i.id)); assert.ok(m.procent > 88 && m.procent < 100);
  assert.equal(omschrijf({ groep: 'top', kleur: KLEUR.wit.hex }), 'een wit bovenstuk'); assert.equal(omschrijf({ groep: 'schoenen', kleur: KLEUR.zwart.hex }), 'zwarte schoenen'); assert.equal(omschrijf({ groep: 'jas', kleur: KLEUR.beige.hex }), 'een beige jas of blazer');
});
const figuur = (delen, b = 60, h = 90) => { const d = new Uint8ClampedArray(b * h * 4).fill(255), v = new Uint8Array(b * h); for (const [x0, y0, x1, y1, c] of delen) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { d.set([...c, 255], (y * b + x) * 4); v[y * b + x] = 1; } return [d, v, b, h]; };
const HUID = [230, 183, 150], HAAR = [90, 60, 40];
test('leest bovenstuk, broek en schoenen uit een foto', () => {
  const r = leesLook(...figuur([[25, 5, 35, 8, HAAR], [25, 8, 35, 18, HUID], [20, 18, 40, 45, [180, 30, 40]], [22, 45, 38, 80, [40, 60, 110]], [21, 80, 39, 86, [250, 250, 248]]]));
  assert.deepEqual(r.map(s => s.groep), ['top', 'broek', 'schoenen']); assert.deepEqual(r.map(s => kleurNaam(s.kleur)).map((k, i) => [/rood|bordeaux/, /marine|blauw|denim/, /wit|ecru/][i].test(k)), [true, true, true]);
  assert.ok(r[0].punt[1] < r[1].punt[1] && r[1].punt[1] < r[2].punt[1]);
});
test('blote benen: een kleedje, of een rok bij een andere kleur', () => {
  const f = rok => leesLook(...figuur([[25, 5, 35, 18, HUID], [20, 18, 40, 40, [20, 90, 60]], [18, 40, 42, 52, rok], [23, 52, 37, 81, HUID], [22, 81, 38, 86, [20, 20, 20]]])).map(s => s.groep);
  assert.deepEqual(f([20, 90, 60]), ['kleedje', 'schoenen']); assert.deepEqual(f([20, 20, 24]), ['top', 'rok', 'schoenen']); assert.deepEqual(leesLook(new Uint8ClampedArray(400), new Uint8Array(100), 10, 10), []);
});
test('een broek op de foto is geen short', () => {
  const s = it('short', 'denim'), j = it('jeans', 'marine'); assert.equal(match([{ groep: 'broek', kleur: KLEUR.denim.hex }], [s, j]).itemIds[0], j.id);
  assert.equal(match([{ soort: 'short', kleur: KLEUR.denim.hex }], [s, j]).itemIds[0], s.id);
});
test('lijkt hierop: zelfde soort en kleur, nooit zichzelf, verborgen of gearchiveerd', () => {
  const st = (id, soort, tint, x) => ({ id, soort, categorie: SOORTEN[soort].cat, tint, pasvorm: 'recht', naam: soort, ...x });
  const a = st('a', 'jeans', '#3b5a80'), kast = [a, st('b', 'jeans', '#405f86'), st('c', 'jeans', '#d9362b'), st('d', 'sneakers', '#3b5a80'), st('e', 'jeans', '#3b5a80', { verborgen: true }), st('f', 'jeans', '#3b5a80', { gearchiveerd: true })];
  assert.deepEqual(lijktOpStuk(a, kast), ['b']);
  assert.deepEqual(lijktOpStuk({ id: 'x', soort: '', categorie: '' }, kast), []);
  assert.deepEqual(lijktOpStuk({ ...a, tint: undefined }, kast), []);
});
