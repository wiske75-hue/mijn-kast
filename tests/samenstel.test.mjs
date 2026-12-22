import test from 'node:test';
import assert from 'node:assert/strict';
import { wissel, leegVan, keuzesVoor, plekVan } from '../samenstel.js';
const st = (id, categorie, soort, kleur = 'zwart', x = {}) => ({ id, naam: id, categorie, soort, kleuren: [kleur], seizoenen: [], gelegenheden: [], ...x });
const kast = [st('trui', 'bovenstuk', 'trui'), st('hemd', 'bovenstuk', 'hemd', 'wit'), st('blazer', 'bovenstuk', 'blazer'), st('jeans', 'onderstuk', 'jeans', 'denim'), st('kleed', 'kleedje', 'midikleedje'), st('laars', 'schoenen', 'laarzen'), st('jas', 'jas', 'parka'), st('riem', 'accessoire', 'riem'), st('muts', 'accessoire', 'muts')], ken = Object.fromEntries(kast.map(i => [i.id, i]));
test('wisselen op dezelfde plek', () => assert.deepEqual(wissel(['laars', 'jeans', 'trui'], 'trui', 'hemd', ken), ['hemd', 'jeans', 'laars']));
test('een kleedje vervangt boven en onder, en omgekeerd', () => { assert.deepEqual(wissel(['trui', 'jeans', 'laars', 'blazer'], 'jeans', 'kleed', ken), ['kleed', 'laars', 'blazer']); const l = wissel(['kleed', 'laars'], null, 'trui', ken); assert.deepEqual(l, ['trui', 'laars']); assert.deepEqual(leegVan(l, ken), ['mid']); assert.deepEqual(wissel(['kleed'], 'kleed', 'jeans', ken), ['jeans']); });
test('laagje en jas mogen samen, accessoires ook', () => { assert.equal(plekVan(ken.blazer), 'laag'); assert.deepEqual(wissel(['trui', 'jas', 'riem'], null, 'blazer', ken), ['trui', 'blazer', 'jas', 'riem']); assert.deepEqual(wissel(['riem'], null, 'muts', ken), ['riem', 'muts']); assert.deepEqual(wissel(['riem', 'muts'], 'riem', null, ken), ['muts']); });
test('leeg begin en kleedje', () => { assert.deepEqual(leegVan([], ken), ['top', 'mid', 'sch']); assert.deepEqual(leegVan(['kleed'], ken), ['sch']); });
test('keuzes: huidige eerst, was en ander seizoen achteraan, niets verborgen', () => {
  const k = [...kast, st('vuil', 'bovenstuk', 'trui', 'zwart', { was: 'wasmand' }), st('zomer', 'bovenstuk', 'top', 'zwart', { seizoenen: ['zomer'] }), st('weg', 'bovenstuk', 'trui', 'wit', { verborgen: true }), st('arch', 'bovenstuk', 'trui', 'wit', { gearchiveerd: true })];
  const l = keuzesVoor('top', ['trui', 'jeans'], 'trui', k, { seizoen: 'winter' }); assert.deepEqual(l, ['trui', 'hemd', 'zomer', 'vuil']); assert.deepEqual(keuzesVoor('acc', ['riem'], null, k, { seizoen: 'winter' }), ['muts']);
});
