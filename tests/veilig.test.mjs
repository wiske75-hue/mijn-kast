/* Beschadigde of vervalste gegevens: niets loopt vast, eigen gegevens blijven gelijk */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { schoon, isDatum } from '../vorm.js'; import { maakZip, leesBackup } from '../backup.js';
import { momentenVoor } from '../koffer.js'; import { SOORTEN } from '../stylist.js';
const st = (id, soort, kleur) => ({ id, naam: soort, merk: '', categorie: SOORTEN[soort].cat, soort, kleuren: [kleur], patroon: 'effen', pasvorm: 'recht', stijlen: [], seizoenen: SOORTEN[soort].s, gelegenheden: SOORTEN[soort].g, prijsCent: null, gekochtOp: '', gedragenVooraf: 0, was: 'schoon', materiaal: '', regenbestendig: false, kap: false, fotoId: 'f1', bron: 'app', gearchiveerd: false, notitie: '', gemaakt: '2026-12-01' });
const w = { max: 10, min: 4, voelt: 7, code: 3, regen: 50, mm: 2, wind: 20, vlagen: 30, sneeuw: false }, D = '2026-12-23';
const reis = { id: 'r1', eigen: [{ id: 'e1', tekst: 'Boek' }], weg: ['i-boek'], gepakt: { 'k-a': true }, extra: ['a'], gemaakt: D, naam: 'Gent', eigenNaam: false, plaats: { naam: 'Gent', uitleg: 'België', lat: 51, lon: 3.7 }, van: D, tot: '2026-12-25', doen: ['casual', 'werk'], bagage: 'hand', temp: '', weer: { op: 5, dagen: { [D]: { ...w, bron: 'verwacht' } } }, planWeer: { [D]: [7, true] } };
reis.momenten = momentenVoor(reis);
const echt = [['items', 'a', st('a', 't-shirt', 'wit')], ['dagen', D, { id: D, outfits: [{ id: 'o', lookId: null, itemIds: ['a', 'b'], gedragen: true, via: 'verras' }], weer: { max: 1, min: 0, code: 3, regen: 0, mm: 0, vlagen: 0 } }],
  ['looks', 'l', { id: 'l', naam: 'Look', achtergrond: 'lila', stijlen: ['parijs'], seizoenen: ['winter'], stukken: [{ itemId: 'a', x: 31, y: 27, schaal: 50, draai: 0, laag: 4 }], gemaakt: D }], ['reizen', 'r1', reis], ['meningen', 'look-a,b', { itemIds: ['a', 'b'], goed: false }],
  ['tinten', 'f1', { k: [['#aabbcc', .5]] }], ['tinten', 'f2', { k: [] }], ['inspo', 'i', { id: 'i', fotoId: 'f1', kleuren: [['#aabbcc', .5]], stukken: [{ groep: 'top', soort: null, pasvorm: null, kleur: '#aabbcc', punt: [.5, .2], keus: null }], gemaakt: D }], ['selfies', 's', { id: 's', dag: D, fotoId: 'f1', itemIds: [], gemaakt: D }],
  ['boeken', 'b', { id: 'b', naam: 'Werk', kleur: 'lila', lookIds: ['l'], gemaakt: D }], ['capsules', 'c', { id: 'c', top: ['a'], onder: ['b'], schoen: ['c'], vast: [], outfits: [{ ids: ['a', 'b', 'c'], dag: null }, { ids: ['a'], dag: D }], gemaakt: D }], ['stickers', 'toon', { id: 'toon', op: D, uit: 'x' }],
  ['settings', 'profiel', { stijlen: ['parijs'], doelen: ['minder'], graag: ['wit'], liefstNiet: [], geenHakken: true, kleurtype: '', kenmerken: { huid: 3, haar: 'bruin' }, nietNodig: [] }], ['settings', 'avatar', { naam: 'An', huid: 2, haar: 'lang' }], ['settings', 'weer', { plaats: reis.plaats, data: { op: 5, nu: null, dagen: { [D]: w } } }], ['settings', 'app', { klein: true, backup: 5, vormLater: null }]];
test('eigen gegevens gaan ongewijzigd door de controle', () => { for (const [k, id, d] of echt) assert.deepEqual(schoon(k, id, d), d, `${k}/${id}`); });
/* vervang elke waarde, op elke diepte, door iets dat niet klopt: er blijft nooit een verkeerde soort over */
const soortVan = x => x === null ? 'leeg' : Array.isArray(x) ? 'lijst' : typeof x;
test('een verkeerde soort waarde komt er nooit door', () => {
  const pad = (o, p = []) => Object.entries(o).flatMap(([k, v]) => [[...p, k], ...(v && typeof v === 'object' ? pad(v, [...p, k]) : [])]), op = (o, p) => p.reduce((x, k) => x == null ? undefined : x[k], o);
  for (const [k, id, d] of echt) for (const p of pad(d)) for (const fout of [7, '<b>x</b>', { a: 1 }, [[{}]], null, true]) {
    const oud = op(d, p); if (soortVan(oud) === soortVan(fout) || oud === null || p.includes('kenmerken')) continue;
    const x = structuredClone(d); op(x, p.slice(0, -1))[p.at(-1)] = fout; const r = schoon(k, id, x), nu = r && op(r, p);
    if (nu !== undefined && nu !== null && !/^\d+$/.test(p.at(-1))) assert.equal(soortVan(nu), soortVan(oud), `${k}.${p.join('.')} = ${JSON.stringify(fout)}`);
  }
});
test('onmogelijke datums, eindeloze reizen en rare sleutels vallen weg', () => {
  assert.ok(isDatum(D)); for (const x of ['2026-02-31', '2026-1-1', '', null, 7]) assert.ok(!isDatum(x));
  assert.equal(schoon('reizen', 'r1', { ...reis, tot: '9999-12-31' }), null); assert.equal(schoon('reizen', 'r1', { ...reis, tot: '2026-12-01' }), null); assert.equal(schoon('items', '__proto__', echt[0][2]), null); assert.equal(schoon('dagen', 'x', { outfits: [] }), null); assert.equal(schoon('constructor', 'a', {}), null);
  assert.equal(schoon('items', 'a', { ...echt[0][2], id: '"><b>' }).id, 'a');
});
const zip = g => maakZip([['gegevens.json', new TextEncoder().encode(JSON.stringify({ app: 'mijn-kast', versie: 1, ...g }))]]);
test('back-up: beschadigde delen overslaan en melden, de rest behouden', async () => {
  const b = await leesBackup(zip({ docs: [...echt.map(([kind, id, data]) => ({ kind, id, data, m: 9e15 })), { kind: 'items', id: 'z', data: 'x', m: 1 }, null, { kind: 'items', id: 'weg', data: null, m: 3, del: true }], fotos: [null, 7, { id: 'f1' }] }));
  assert.equal(b.weg, 2); assert.equal(b.docs.length, echt.length + 1); assert.deepEqual(b.fotos, []); assert.ok(b.docs.every(d => d.m <= Date.now())); assert.deepEqual(b.docs.at(-1), { kind: 'items', id: 'weg', data: null, m: 3, del: true });
  await assert.rejects(leesBackup(zip({ docs: [{ kind: 'items', id: 'z', data: 7, m: 1 }] })), /beschadigd/); assert.equal((await leesBackup(zip({ docs: [] }))).docs.length, 0);
});
test('opslag: nakijken bij het laden, foto’s van beschadigde stukken blijven, en er is een noodscherm', () => {
  const l = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), s = l('store.js'), v = l('vandaag.js');
  assert.match(s, /const data = schoon\(d\.kind, d\.id, d\.data\)/); assert.match(s, /nodig = new Set\(\(await alleDocs\(\)\)/); assert.match(l('app.js'), /catch \(e\) \{ stil = false; noodscherm\(e\); \}/);
  assert.doesNotMatch(v, /\$\{(w|s\.data)\.(max|min|regen|wind|nu)\}/, 'weercijfers gaan door h()');
});
