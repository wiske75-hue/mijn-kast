/* Inpakken en de 3-3-3 Challenge: het rekenwerk (geen DOM), los te testen. */
import { stelVoor, soortInfo, seizoenVan, maakContext, beoordeelLook } from './stylist.js';
export const dagNr = k => Date.parse(k + 'T00:00:00Z') / 864e5, dagVan = n => new Date(n * 864e5).toISOString().slice(0, 10);
export const reisDagen = r => Array.from({ length: Math.max(0, dagNr(r.tot) - dagNr(r.van) + 1) }, (_, n) => dagVan(dagNr(r.van) + n));
export const MAXDAGEN = 30;
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/* ---------- Momenten: elke dag een outfit, met af en toe iets extra ---------- */
export function momentenVoor(r, oud = []) {
  const dagen = reisDagen(r), uit = [], bij = (dag, gel, n) => uit.push({ id: `${dag}-${gel}${n || ''}`, dag, gel, itemIds: [] });
  dagen.forEach((dag, n) => {
    const week = ![0, 6].includes(new Date(dag + 'T12:00:00Z').getUTCDay());
    bij(dag, r.doen.includes('werk') && week ? 'werk' : 'casual');
    if (r.doen.includes('sport') && n % 3 === Math.min(1, dagen.length - 1)) bij(dag, 'sport');
    if (r.doen.includes('feestelijk') && n % 4 === Math.min(Math.floor((dagen.length - 1) / 2), 2)) bij(dag, 'feestelijk');
  });
  /* wat er al stond en nog past, blijft staan */
  const nieuw = uit.map(m => oud.find(o => o.id === m.id) || m), zelf = oud.filter(o => o.zelf && dagen.includes(o.dag) && !nieuw.includes(o));
  return volgorde([...nieuw, ...zelf]);
}
const RANG = { casual: 0, werk: 0, sport: 1, feestelijk: 2 };
export const volgorde = l => [...l].sort((a, b) => a.dag.localeCompare(b.dag) || RANG[a.gel] - RANG[b.gel] || a.id.localeCompare(b.id));

const TEMP = { warm: { min: 19, max: 28, voelt: 26 }, zacht: { min: 11, max: 19, voelt: 16 }, koud: { min: 0, max: 6, voelt: 3 } };
export const weerVan = (r, dag) => r.temp ? { regen: 20, mm: 0, wind: 12, vlagen: 20, code: 2, sneeuw: false, bron: 'zelf', ...TEMP[r.temp] } : (r.weer && r.weer.dagen || {})[dag] || null;
/* het seizoen ter plaatse: het weer gaat voor op de kalender thuis */
export function seizoenTer(r, dag) {
  const w = weerVan(r, dag), s = seizoenVan(new Date(dagVan(dagNr(dag) + (r.plaats && r.plaats.lat < 0 ? 182 : 0)) + 'T12:00:00'));
  return !w ? s : w.voelt >= 21 ? 'zomer' : w.voelt < 8 ? 'winter' : ['lente', 'herfst'].includes(s) ? s : 'herfst';
}

/* Vult de momenten zonder outfit. Stukken die al in de koffer zitten krijgen voorrang, zodat je met weinig toekomt. */
export function vulReis(kast, r, basis = {}, zaad = 0) {
  const lang = reisDagen(r).length > 4, hand = r.bagage === 'hand', max = { schoenen: hand ? 2 : 3, jas: hand ? 1 : 2, tas: hand ? 1 : 2 };
  const vaak = i => soortInfo(i).laag ? 99 : { bovenstuk: lang ? 2 : 1, onderstuk: i.soort === 'jeans' ? 4 : 3, kleedje: lang ? 2 : 1 }[i.categorie] || 99;
  const l = r.momenten.map(m => ({ ...m, itemIds: m.itemIds.filter(id => kast.some(i => i.id === id)) }));
  for (const m of [...l].sort((a, b) => RANG[a.gel] - RANG[b.gel] || a.dag.localeCompare(b.dag))) {
    if (m.itemIds.length) continue;
    const keer = {}, dichtst = {}; for (const x of l) for (const id of x.itemIds) { keer[id] = (keer[id] || 0) + 1; const v = Math.abs(dagNr(x.dag) - dagNr(m.dag)); if (!(dichtst[id] <= v)) dichtst[id] = v; }
    const vol = Object.fromEntries(Object.entries(max).map(([c, n]) => [c, kast.filter(i => i.categorie === c && keer[i.id]).length >= n]));
    const o = { ...basis, seizoen: seizoenTer(r, m.dag), weer: weerVan(r, m.dag), gelegenheid: m.gel, dagenGeleden: id => dichtst[id] ?? null, meegenomen: Object.keys(keer), zaad: zaad + dagNr(m.dag) % 97, vermijd: [...(m.niet || []), ...l.filter(x => x.itemIds.length).map(x => [...x.itemIds].sort().join())] };
    /* echt warm: geen laagjes, tenzij voor het werk of een feest */
    const w = weerVan(r, m.dag), heet = w && w.voelt >= 23, vrij = kast.filter(i => !(keer[i.id] >= vaak(i)) && !(heet && soortInfo(i).laag && ['casual', 'sport'].includes(m.gel)));
    /* eerst binnen de limieten van je bagage, lukt dat niet dan ruimer */
    let k = null; for (const kies of [vrij.filter(i => !vol[i.categorie] || keer[i.id]), vrij, kast]) { k = stelVoor(kies, o, 1).outfits[0]; if (k) break; }
    if (k) m.itemIds = k.itemIds;
  }
  return l;
}

/* ---------- Paklijst ---------- */
const DICHT = ['sneakers', 'bottines', 'laarzen', 'sportschoenen', 'loafers'];
/* elk kledingstuk één keer, met op hoeveel momenten je het draagt */
export function kleren(r, kast) {
  const n = new Map(); for (const m of r.momenten) for (const id of new Set(m.itemIds)) n.set(id, (n.get(id) || 0) + 1); for (const id of r.extra || []) if (!n.has(id)) n.set(id, 0);
  const C = ['bovenstuk', 'onderstuk', 'kleedje', 'jas', 'schoenen', 'tas', 'accessoire'];
  return [...n].map(([id, keer]) => ({ i: kast.find(i => i.id === id), keer })).filter(x => x.i).sort((a, b) => C.indexOf(a.i.categorie) - C.indexOf(b.i.categorie) || b.keer - a.keer);
}
export function basis(r, kast) {
  const dagen = reisDagen(r), n = dagen.length, w = dagen.map(d => weerVan(r, d)).filter(Boolean), l = kleren(r, kast).map(x => x.i), uit = [], heeft = x => l.some(i => i.soort === x || norm(i.naam).includes(x));
  const bij = (groep, k, tekst, uitleg = '') => uit.push({ k: 'b:' + k, groep, tekst, uitleg });
  const o = Math.min(8, n + 1), dicht = new Set(r.momenten.filter(m => m.itemIds.some(id => DICHT.includes((kast.find(i => i.id === id) || {}).soort))).map(m => m.dag)).size;
  bij('Ondergoed en slapen', 'ondergoed', `${o}× ondergoed`, n + 1 > 8 ? 'Onderweg eens wassen' : 'Eén reserve inbegrepen'); if (dicht) bij('Ondergoed en slapen', 'sokken', `${Math.min(8, dicht + 1)} paar sokken`); if (n > 1) bij('Ondergoed en slapen', 'pyjama', 'Pyjama');
  if (r.doen.includes('zwemmen')) bij('Ondergoed en slapen', 'zwemgoed', 'Zwemgoed'); if (n > 2) bij('Ondergoed en slapen', 'waszak', 'Zak voor vuile was');
  /* zeg het als de kast iets belangrijks niet heeft */
  if (r.momenten.some(m => { const x = weerVan(r, m.dag); return x && x.voelt < 12 && m.itemIds.length && !m.itemIds.some(id => (kast.find(i => i.id === id) || {}).categorie === 'jas'); }) && !l.some(i => i.categorie === 'jas')) bij('Voor het weer', 'jas', 'Warme jas', 'Ik vond geen passende jas in je kast');
  if (r.momenten.some(m => m.gel === 'sport' && !m.itemIds.length)) bij('Niet vergeten', 'sport', 'Sportkleren en sportschoenen', 'Hangen nog niet in je kast');
  if (w.some(x => x.regen > 40) && !heeft('paraplu')) bij('Voor het weer', 'paraplu', 'Kleine paraplu', 'Er is kans op regen');
  if (w.some(x => x.max >= 22 || x.code <= 1 && x.max >= 16)) { if (!heeft('zonnebril')) bij('Voor het weer', 'zonnebril', 'Zonnebril'); bij('Voor het weer', 'zonnecreme', 'Zonnecrème', r.bagage === 'hand' ? 'Handbagage in het vliegtuig: vaak hoogstens 100 ml' : ''); }
  if (w.some(x => x.min <= 3)) { if (!heeft('muts')) bij('Voor het weer', 'muts', 'Muts'); if (!heeft('handschoenen')) bij('Voor het weer', 'handschoenen', 'Handschoenen'); if (!heeft('sjaal')) bij('Voor het weer', 'sjaal', 'Sjaal'); }
  if (n > 1) for (const [k, t] of [['tanden', 'Tandenborstel en tandpasta'], ['wassen', 'Douchegel en shampoo'], ['deo', 'Deodorant'], ['haar', 'Haarborstel']]) bij('Toilettas', k, t); bij('Toilettas', 'medicatie', 'Medicatie');
  for (const [k, t] of [['id', 'Identiteitskaart of reispas'], ['bank', 'Bankkaart'], ['lader', 'Gsm-lader'], ['oortjes', 'Oortjes']]) bij('Niet vergeten', k, t);
  return uit.filter(x => !(r.weg || []).includes(x.k));
}
export function paklijst(r, kast) {
  const eigen = (r.eigen || []).map(e => ({ k: 'e:' + e.id, groep: 'Zelf toegevoegd', tekst: e.tekst, uitleg: '' }));
  return { kleren: kleren(r, kast).map(x => ({ ...x, k: 'i:' + x.i.id })), rest: [...basis(r, kast), ...eigen] };
}
/* staat het er al op? "2x Oortjes" en "oortjes" zijn hetzelfde */
export const staatErAl = (r, kast, tekst) => { const kaal = t => norm(t).replace(/^\d+ ?(x|paar)? ?/, ''), l = paklijst(r, kast); return [...l.rest.map(x => x.tekst), ...l.kleren.map(x => x.i.naam)].find(t => kaal(t) === kaal(tekst)) || null; };

/* ---------- 3-3-3 Challenge: 3 bovenstukken, 3 broeken of rokken, 3 paar schoenen ---------- */
export const DELEN = { top: ['bovenstuk', '3 bovenstukken'], onder: ['onderstuk', '3 broeken of rokken'], schoen: ['schoenen', '3 paar schoenen'] };
const ruisje = zaad => { let s = (zaad * 2654435761 >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; };
export function keuzes(kast, seizoen, deel) {
  const l = kast.filter(i => i.categorie === DELEN[deel][0] && !i.gearchiveerd && !i.verborgen && !soortInfo(i).laag && soortInfo(i).f > .5), s = l.filter(i => !(i.seizoenen || []).length || i.seizoenen.includes(seizoen)), schoon = s.filter(i => i.was !== 'wasmand');
  return schoon.length >= 3 ? schoon : s.length >= 3 ? s : l;
}
export function rekenaar(kast, opties) {
  const ctx = maakContext(opties), ken = Object.fromEntries(kast.map(i => [i.id, i])), mem = new Map();
  return ids => { const k = ids.join(); if (!mem.has(k)) mem.set(k, beoordeelLook(ids.map(id => ken[id]), ctx).score); return mem.get(k); };
}
/* tien outfits waarin elk stuk minstens één keer voorkomt en nooit twee keer na elkaar hetzelfde bovenstuk */
export function tienOutfits(c, score, vast = []) {
  const over = c.top.flatMap(t => c.onder.flatMap(o => c.schoen.map(s => [t, o, s]))).filter(x => !vast.some(v => v.join() === x.join())).map(ids => ({ ids, s: score(ids) })), n = {}, gekozen = [];
  vast.flat().forEach(id => { n[id] = (n[id] || 0) + 1; });
  while (gekozen.length + vast.length < 10 && over.length) {
    let b = 0, bs = -1e9; over.forEach((x, i) => { const v = x.s + x.ids.reduce((a, id) => a + (n[id] ? -.55 * n[id] : 3), 0); if (v > bs) { bs = v; b = i; } });
    const [x] = over.splice(b, 1); gekozen.push(x); x.ids.forEach(id => { n[id] = (n[id] || 0) + 1; });
  }
  const uit = []; let vorig = vast.at(-1) || [];
  while (gekozen.length) {
    /* kijk vooruit: het bovenstuk dat nog het vaakst moet, eerst; zo blijft er op het einde geen dubbel over */
    const rest = {}; gekozen.forEach(x => { rest[x.ids[0]] = (rest[x.ids[0]] || 0) + 1; }); let b = 0, bs = -1e9;
    gekozen.forEach((x, i) => { const v = (x.ids[0] === vorig[0] ? -100 : 0) + rest[x.ids[0]] * 3 - (x.ids[1] === vorig[1] ? 2 : 0) - (x.ids[2] === vorig[2] ? 1 : 0) + x.s * .1; if (v > bs) { bs = v; b = i; } });
    vorig = gekozen.splice(b, 1)[0].ids; uit.push(vorig);
  }
  return uit;
}
export function capsuleScore(c, score, ken) {
  const o = tienOutfits(c, score), l = [...c.top, ...c.onder, ...c.schoen].map(id => ken[id]), dubbel = l.reduce((a, i, x) => a + l.slice(x + 1).filter(j => j.soort === i.soort && (j.kleuren || [])[0] === (i.kleuren || [])[0]).length, 0);
  return o.reduce((a, ids) => a + score(ids), 0) / Math.max(1, o.length) - .5 * dubbel + .15 * l.filter(i => i.favoriet).length;
}
export function maakCapsule(kast, opties, { vast = [], zaad = 1 } = {}) {
  const k = Object.fromEntries(Object.keys(DELEN).map(d => [d, keuzes(kast, opties.seizoen, d)])), ken = Object.fromEntries(kast.map(i => [i.id, i]));
  const houd = Object.fromEntries(Object.keys(DELEN).map(d => [d, vast.filter(id => ken[id] && ken[id].categorie === DELEN[d][0] && !soortInfo(ken[id]).laag).slice(0, 3)]));
  const mist = Object.keys(DELEN).filter(d => new Set([...houd[d], ...k[d].map(i => i.id)]).size < 3).map(d => ({ deel: d, heb: k[d].length })); if (mist.length) return { mist };
  const r = ruisje(zaad), score = rekenaar(kast, { ...opties, zaad }), kies = l => l[Math.floor(r() * l.length)].id; let best = null, bs = -1e9;
  for (let start = 0; start < 3; start++) {
    const c = Object.fromEntries(Object.keys(DELEN).map(d => { const l = [...houd[d]]; while (l.length < 3) { const id = kies(k[d]); if (!l.includes(id)) l.push(id); } return [d, l]; })); let s = capsuleScore(c, score, ken);
    for (let n = 0; n < 90; n++) {
      const d = ['top', 'onder', 'schoen'][n % 3], p = Math.floor(r() * 3), id = kies(k[d]); if (houd[d].includes(c[d][p]) || c[d].includes(id)) continue;
      const nieuw = { ...c, [d]: c[d].map((x, i) => i === p ? id : x) }, ns = capsuleScore(nieuw, score, ken); if (ns > s) { c[d] = nieuw[d]; s = ns; }
    }
    if (s > bs) { bs = s; best = c; }
  }
  return { ...best, outfits: tienOutfits(best, score) };
}
