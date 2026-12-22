/* Zelf een outfit samenstellen: welk stuk hoort waar, en wat gebeurt er als je wisselt. Zuiver rekenwerk, los te testen. */
import { soortInfo, beoordeelLook, maakContext } from './stylist.js';
/* plek: [naam van het vakje, "kies ...", silhouet, hoort er altijd bij] */
export const PLEKKEN = {
  top: ['Boven', 'een bovenstuk', 'bovenstuk', 1], mid: ['Onder', 'een broek, rok of kleedje', 'onderstuk', 1], sch: ['Schoenen', 'schoenen', 'schoenen', 1],
  laag: ['Laagje', 'een laagje', 'cardigan'], jas: ['Jas', 'een jas', 'jas'], tas: ['Tas', 'een tas', 'tas'], acc: ['Accessoire', 'een accessoire', 'accessoire'],
};
const RANG = Object.keys(PLEKKEN);
export const plekVan = i => i.categorie === 'bovenstuk' ? soortInfo(i).laag ? 'laag' : 'top' : { onderstuk: 'mid', kleedje: 'mid', schoenen: 'sch', jas: 'jas', tas: 'tas' }[i.categorie] || 'acc';
export const opVolgorde = (ids, ken) => ids.filter(id => ken[id]).sort((a, b) => RANG.indexOf(plekVan(ken[a])) - RANG.indexOf(plekVan(ken[b])));
const isKleed = i => i.categorie === 'kleedje';
/* oud eruit en nieuw erin (allebei mogen leeg zijn). Een kleedje vervangt boven en onder, en omgekeerd. */
export function wissel(ids, oud, nieuw, ken) {
  let l = ids.filter(id => id !== oud && ken[id]); if (!nieuw || !ken[nieuw]) return opVolgorde(l, ken);
  const n = ken[nieuw], p = plekVan(n);
  l = l.filter(id => { const i = ken[id], q = plekVan(i); return id !== nieuw && !(q === p && p !== 'acc') && !(isKleed(n) && q === 'top') && !(p === 'top' && isKleed(i)); });
  return opVolgorde([...l, nieuw], ken);
}
/* vaste plekken die nog leeg zijn; met een kleedje aan is een bovenstuk niet nodig */
export function leegVan(ids, ken) { const l = ids.map(id => ken[id]).filter(Boolean), vol = new Set(l.map(plekVan)); return RANG.filter(p => PLEKKEN[p][3] && !vol.has(p) && !(p === 'top' && l.some(isKleed))); }
/* alles voor één plek, wat het best bij de rest past eerst; in de was of buiten het seizoen achteraan */
export function keuzesVoor(plek, ids, oud, kast, opties) {
  const ken = Object.fromEntries(kast.map(i => [i.id, i])), ctx = maakContext(opties);
  const later = i => (i.was === 'wasmand' ? 2 : 0) + ((i.seizoenen || []).length && !i.seizoenen.some(s => ctx.seizoenen.includes(s)) ? 1 : 0) + (soortInfo(i).f <= .5 ? 1 : 0);
  return kast.filter(i => plekVan(i) === plek && !i.gearchiveerd && (!i.verborgen || i.id === oud) && (i.id === oud || !ids.includes(i.id)))
    .map(i => ({ id: i.id, nu: i.id === oud, later: later(i), s: beoordeelLook(wissel(ids, oud, i.id, ken).map(id => ken[id]), ctx).score }))
    .sort((a, b) => b.nu - a.nu || a.later - b.later || b.s - a.s).map(x => x.id);
}
