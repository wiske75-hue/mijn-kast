import test from 'node:test';
import assert from 'node:assert/strict';
import { STICKERS, verdiend, volgendeSticker, weekStand } from '../stickers.js';
const st = (id, categorie, kleur, extra = {}) => ({ id, naam: id, categorie, soort: '', kleuren: [kleur], gemaakt: '2026-01-01', ...extra });
const kast = [st('trui', 'bovenstuk', 'beige'), st('broek', 'onderstuk', 'bruin'), st('schoen', 'schoenen', 'zwart')], dag = (ids, o = {}, weer) => ({ outfits: [{ id: 'x', itemIds: ids, gedragen: true, ...o }], weer });
const van = (dagen, items = kast, meer = {}, nu = '2026-06-30') => verdiend({ items, dagen, ...meer }, nu);
test('niets gedragen: niets verdiend, ook niet met een geplande outfit', () => { assert.deepEqual(van({}), {}); assert.deepEqual(van({ '2026-06-30': dag(['trui'], { gedragen: false }), '2026-07-04': dag(['trui']) }), {}); });
test('eerste outfit, verrassing, inspo en ton-sur-ton', () => { const u = van({ '2026-01-02': dag(['trui', 'broek'], { via: 'verras' }), '2026-01-03': dag(['schoen'], { via: 'inspo' }) }); assert.deepEqual(Object.keys(u).sort(), ['eerste', 'inspo', 'toon', 'verras']); assert.ok(!van({ '2026-01-02': dag(['trui', 'schoen']) }).toon); });
test('tweede leven vanaf 90 dagen, en pas sinds we het echt volgen', () => {
  assert.ok(van({ '2026-04-01': dag(['trui']) }).tweede); assert.ok(!van({ '2026-03-31': dag(['trui']) }).tweede);
  assert.ok(!van({ '2026-04-01': dag(['v']) }, [st('v', 'bovenstuk', 'wit', { volgtSinds: '2026-03-01' })]).tweede); assert.ok(!van({ '2026-03-01': dag(['trui']), '2026-05-01': dag(['trui']) }).tweede);
});
test('kost per keer en trouwe vriend tellen eerdere keren mee, maar pas als je het stuk hier droeg', () => {
  const i = [st('k', 'bovenstuk', 'wit', { prijsCent: 2990, gedragenVooraf: 29 })]; assert.deepEqual(van({}, i), {}); const u = van({ '2026-01-02': dag(['k']) }, i); assert.match(u.kost, /99 cent/); assert.match(u.trouw, /30 keer/);
  assert.ok(!van({ '2026-01-02': dag(['k']) }, [st('k', 'bovenstuk', 'wit', { prijsCent: 100, gedragenVooraf: 2 })]).kost);
});
test('Belgische zomer: zon, regen en wind binnen zeven dagen', () => {
  const zon = { code: 0, mm: 0, regen: 5, vlagen: 12 }, nat = { code: 61, mm: 4, regen: 90, vlagen: 45 };
  assert.ok(van({ '2026-05-01': dag(['trui'], {}, zon), '2026-05-07': dag(['trui'], {}, nat) }).zomer); assert.ok(!van({ '2026-05-01': dag(['trui'], {}, zon), '2026-05-08': dag(['trui'], {}, nat) }).zomer);
});
test('regenboog en rondje kast', () => {
  const kl = ['zwart', 'wit', 'beige', 'blauw', 'groen', 'rood'], i = kl.map(k => st(k, 'bovenstuk', k)), d = Object.fromEntries(kl.map((k, n) => [`2026-05-0${n + 1}`, dag([k])])); assert.ok(van(d, i).regenboog); assert.ok(!van({ ...d, '2026-05-06': dag(['zwart']) }, i).regenboog);
  const g = [...i, ...Array.from({ length: 14 }, (_, n) => st('x' + n, 'tas', 'zwart'))]; assert.ok(!van(d, g).rondje); assert.ok(van({ ...d, '2026-05-10': dag(['x0', 'x1', 'x2', 'x3']) }, g).rondje); assert.ok(!van({ ...d, '2026-09-10': dag(['x0', 'x1', 'x2', 'x3']) }, g, {}, '2026-09-30').rondje);
});
test('koffer en challenge', () => { const c = n => [{ outfits: Array.from({ length: 10 }, (_, x) => ({ dag: x < n ? '2026-01-02' : null })) }]; assert.ok(van({}, kast, { capsules: c(10), koffers: [{ naam: 'Rome', vol: true }] }).tien); assert.deepEqual(van({}, kast, { capsules: c(9), koffers: [{ naam: 'Rome', vol: false }] }), {}); });
test('één sticker per dag, met voorrang voor wat net gebeurde', () => {
  const u = { eerste: 'a', toon: 'b', koffer: 'c' }; assert.equal(volgendeSticker(u, {}, '2026-01-02'), 'eerste'); assert.equal(volgendeSticker(u, {}, '2026-01-02', 'koffer'), 'koffer'); assert.equal(volgendeSticker(u, { eerste: { op: '2026-01-02' } }, '2026-01-02', 'koffer'), null);
  assert.equal(volgendeSticker(u, { eerste: { op: '2026-01-01' } }, '2026-01-02', 'tien'), 'toon'); assert.equal(volgendeSticker({}, {}, '2026-01-02'), null); assert.equal(new Set(STICKERS.map(s => s.k)).size, 12);
});
test('weekstand schuift mee en telt een verwijderd stuk niet', () => {
  const w = weekStand({ '2026-06-23': dag(['trui']), '2026-06-24': dag(['schoen', 'trui']), '2026-06-30': dag(['broek']), '2026-06-29': dag(['weg']) }, kast, '2026-06-30'); assert.equal(w.aantal, 2); assert.equal(w.dagen.length, 7); assert.equal(w.dagen[0].dag, '2026-06-24'); assert.equal(w.dagen[0].kleur, 'beige'); assert.match(w.tekst, /^2 van/);
});

test('onderweg: echte vooruitgang, en de dichtste eerst', async () => {
  const { onderweg, dichtste } = await import('../stickers.js'), items = [{ id: 'a', naam: 'Jeansjas', kleuren: ['denim'], gedragenVooraf: 25 }, { id: 'b', naam: 'Rok', kleuren: ['rood'], gedragenVooraf: 90 }];
  const dagen = { '2026-03-01': { outfits: [{ gedragen: true, itemIds: ['a'] }] }, '2026-03-02': { outfits: [{ gedragen: false, itemIds: ['b'] }] } }, w = onderweg({ items, dagen, koffers: [{ naam: 'Gent', n: 3, tot: 4 }, { naam: 'Leeg', n: 0, tot: 9 }] }, '2026-03-02');
  assert.deepEqual([w.trouw.n, w.trouw.doel, w.koffer.n], [26, 30, 3]); assert.match(w.trouw.tekst, /Jeansjas/); assert.equal(w.rondje, undefined); assert.equal(w.tien, undefined);
  assert.equal(dichtste(w, {}), 'trouw'); assert.equal(dichtste(w, { trouw: 1 }), 'koffer'); assert.equal(dichtste(w, { trouw: 1, koffer: 1 }), null); assert.deepEqual(onderweg({ items: [], dagen: {} }, '2026-03-02'), {});
});
