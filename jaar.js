/* "Jouw jaar in kleren" en de voortgangsbalk: zuivere berekeningen, los te testen. */
import { FAMILIES } from './inzicht.js';
import { soortInfo } from './stylist.js';
const nr = k => Date.parse(k + 'T00:00:00Z') / 864e5, sleutel = ids => [...ids].sort().join();
const meeste = (o, max = 3) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, max);

/* dagen = { 'jjjj-mm-dd': { outfits: [{ itemIds, gedragen }] } }; selfies = [{ dag }] */
export function jaren(dagen, selfies, nu) {
  const l = new Set([+nu.slice(0, 4)]);
  for (const [k, d] of Object.entries(dagen)) if (k <= nu && (d.outfits || []).some(o => o.gedragen)) l.add(+k.slice(0, 4));
  for (const s of selfies) l.add(+s.dag.slice(0, 4));
  return [...l].sort((a, b) => b - a);
}
export function jaarOverzicht(jaar, { items, dagen, looks = [], selfies = [] }, nu) {
  const ken = Object.fromEntries(items.map(i => [i.id, i])), keer = {}, outfits = {}, maanden = Array(12).fill(0), lijst = [];
  for (const k of Object.keys(dagen).sort()) {
    if (!k.startsWith(jaar + '-') || k > nu) continue;
    const l = (dagen[k].outfits || []).filter(o => o.gedragen).map(o => o.itemIds.filter(id => ken[id])).filter(o => o.length); if (!l.length) continue;
    lijst.push(k); maanden[+k.slice(5, 7) - 1]++;
    for (const id of new Set(l.flat())) keer[id] = (keer[id] || 0) + 1;
    for (const s of new Set(l.filter(o => o.length > 1).map(sleutel))) outfits[s] = (outfits[s] || 0) + 1;
  }
  let reeks = 0, n = 0; lijst.forEach((k, i) => { n = i && nr(k) - nr(lijst[i - 1]) === 1 ? n + 1 : 1; reeks = Math.max(reeks, n); });
  const kast = items.filter(i => !i.gearchiveerd), gedragen = kast.filter(i => keer[i.id]).length;
  const top = meeste(keer).map(([id, n]) => ({ id, n })), fam = {};
  /* zonder gedragen stukken vertellen de kleuren iets over je kast zelf */
  for (const i of top.length ? items.filter(i => keer[i.id]) : kast) { const f = FAMILIES.find(f => f.kleuren.includes((i.kleuren || [])[0])); if (f) fam[f.naam] = (fam[f.naam] || 0) + (keer[i.id] || 1); }
  const tot = Object.values(fam).reduce((a, b) => a + b, 0), kleuren = meeste(fam).map(([naam, n]) => ({ naam, deel: n / tot, hex: FAMILIES.find(f => f.naam === naam).hex }));
  const vaak = meeste(outfits, 1)[0], drukste = lijst.length ? maanden.indexOf(Math.max(...maanden)) : null;
  /* uit een andere app overgezet? dan weten we niet wanneer het stuk echt in de kast kwam */
  const nieuw = items.filter(i => (i.gekochtOp || (i.volgtSinds ? '' : i.gemaakt) || '').startsWith(jaar + '-')).length;
  const pop = vaak ? vaak[0].split(',') : bouwPop(keer, ken);
  return { jaar, dagen: lijst.length, stukken: kast.length, gedragen, deel: kast.length ? gedragen / kast.length : 0, top, kleuren, reeks, drukste, nieuw, favoriet: vaak && vaak[1] > 1 ? { ids: vaak[0].split(','), n: vaak[1] } : null, pop,
    looks: looks.filter(l => (l.gemaakt || '').startsWith(jaar + '-')).length, selfies: selfies.filter(s => s.dag.startsWith(jaar + '-')).length };
}
/* geen volledige outfit genoteerd: kleed Mini-Jij in de meest gedragen losse stukken */
function bouwPop(keer, ken) {
  const l = Object.keys(keer).sort((a, b) => keer[b] - keer[a]).map(id => ken[id]).filter(i => !soortInfo(i).laag), van = c => l.find(i => i.categorie === c), k = van('kleedje'), b = van('bovenstuk'), o = van('onderstuk');
  return [...(k && !(b && o && keer[b.id] + keer[o.id] > 2 * keer[k.id]) ? [k] : [b, o]), van('schoenen'), van('jas')].filter(Boolean).map(i => i.id);
}

/* ---------- Profiel: wat is al klaar? ---------- */
export function voortgang({ items, looks, selfies, boeken, dagen, settings }) {
  const n = items.filter(i => !i.gearchiveerd).length, app = settings.app || {};
  const l = [
    ['stukken', n < 10 && n ? `Hang 10 stukken in je kast (${n}/10)` : 'Hang 10 stukken in je kast', n >= 10, 'nieuw'], ['mij', 'Maak je Mini-Jij', !!settings.avatar, 'mini-jij'],
    ['stijl', 'Kies je stijl', !!(settings.profiel && settings.profiel.stijlen && settings.profiel.stijlen.length), 'stijl'], ['weer', 'Kies je plaats voor het weer', !!(settings.weer && settings.weer.plaats), 'plaats'],
    ['dag', 'Noteer wat je draagt', Object.values(dagen).some(d => (d.outfits || []).some(o => o.gedragen)), 'naar-vandaag'], ['look', 'Bewaar je eerste outfit', looks.length > 0, 'naar-slot'],
    ['selfie', 'Neem een outfitselfie', selfies.length > 0, 'selfie'], ['boek', 'Maak een lookbook', boeken.length > 0, 'boek-nieuw'], ['backup', 'Maak een back-up', !!app.backup, 'backup'],
  ].map(([k, tekst, klaar, act]) => ({ k, tekst, klaar, act }));
  return { stappen: l, deel: l.filter(x => x.klaar).length / l.length, volgende: l.find(x => !x.klaar) || null };
}
