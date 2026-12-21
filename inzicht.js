/* Kast-Inzichten: zuivere berekeningen, los te testen. Dagen zijn dagnummers (aantal dagen sinds 1970). */
import { KLEUR, SEIZOENEN, STIJLEN, soortInfo } from './stylist.js';
export const FAMILIES = [
  ['Zwart & grijs', '#3b393d', ['zwart', 'antraciet', 'grijs']], ['Wit & ecru', '#f3ebdc', ['wit', 'ecru']], ['Beige & bruin', '#b48a5f', ['beige', 'taupe', 'camel', 'bruin']],
  ['Blauw & denim', '#5b86c4', ['marine', 'denim', 'lichtblauw', 'blauw', 'turkoois']], ['Groen', '#86a873', ['groen', 'salie', 'kaki']], ['Geel & oranje', '#f0b64c', ['geel', 'oker', 'oranje']],
  ['Rood & bordeaux', '#b8404a', ['terracotta', 'rood', 'bordeaux']], ['Roze & paars', '#d69acb', ['fuchsia', 'roze', 'oudroze', 'lila', 'paars']], ['Goud & zilver', '#cbbd93', ['goud', 'zilver']], ['Meerkleurig', '', ['meerkleurig']],
].map(([naam, hex, kleuren]) => ({ naam, hex, kleuren }));

export function kleurBalans(items, keer) {
  const l = items.filter(i => i.kleuren && KLEUR[i.kleuren[0]]), draag = l.reduce((a, i) => a + keer(i), 0);
  const groepen = FAMILIES.map(f => { const x = l.filter(i => f.kleuren.includes(i.kleuren[0])), d = x.reduce((a, i) => a + keer(i), 0); return { ...f, n: x.length, deel: l.length ? x.length / l.length : 0, draagDeel: draag ? d / draag : null }; }).filter(g => g.n).sort((a, b) => b.n - a.n);
  /* te veel gekocht = veel in de kast, naar verhouding weinig gedragen; pas zinvol met genoeg gegevens */
  let teVeel = null;
  if (l.length >= 10 && draag >= 20) teVeel = groepen.filter(g => g.n >= 3 && g.deel >= .15 && g.draagDeel < g.deel * .6).sort((a, b) => (b.deel - b.draagDeel) - (a.deel - a.draagDeel))[0] || null;
  return { totaal: l.length, groepen, teVeel };
}
export function stijlBalans(items) {
  const l = items.filter(i => (i.stijlen || []).some(s => STIJLEN[s]));
  return { totaal: l.length, stijlen: Object.keys(STIJLEN).map(k => ({ k, naam: STIJLEN[k].naam, n: l.filter(i => i.stijlen.includes(k)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 5) };
}
/* minstens 3 keer gedragen, anders zegt de kost per keer nog niets */
export const besteInvesteringen = (items, keer) => items.filter(i => i.prijsCent > 0 && keer(i) >= 3).map(i => ({ i, kost: i.prijsCent / keer(i) })).sort((a, b) => a.kost - b.kost).slice(0, 3);

const HALF = 183, seizoenVanDag = n => { const m = new Date(n * 864e5).getUTCMonth(); return m < 2 || m === 11 ? 'winter' : m < 5 ? 'lente' : m < 8 ? 'zomer' : 'herfst'; };
/* Al meer dan 6 maanden in je bezit en in die tijd niet gedragen.
   Een winterjas in september telt niet mee: het stuk moet intussen minstens 60 dagen "in seizoen" geweest zijn. */
export function miskopen(items, { nu, laatst, dagNr }) {
  return items.filter(i => {
    if (soortInfo(i).cat === 'accessoire' && i.soort === 'juwelen') return false;
    if (i.kansTot && dagNr(i.kansTot) > nu) return false;
    const l = laatst(i), start = l ? dagNr(l) : !i.gedragenVooraf && i.gekochtOp ? dagNr(i.gekochtOp) : i.gemaakt ? dagNr(i.gemaakt) : nu;
    if (nu - Math.max(start, i.volgtSinds ? dagNr(i.volgtSinds) : 0) <= HALF) return false;
    const s = i.seizoenen && i.seizoenen.length ? i.seizoenen : SEIZOENEN; let n = 0;
    for (let d = Math.max(start, nu - 365); d < nu; d++) if (s.includes(seizoenVanDag(d))) n++;
    return n >= 60;
  }).map(i => ({ i, dagen: nu - (laatst(i) ? dagNr(laatst(i)) : dagNr(!i.gedragenVooraf && i.gekochtOp || i.gemaakt)), nooit: !laatst(i) && !i.gedragenVooraf })).sort((a, b) => (b.i.prijsCent || 0) - (a.i.prijsCent || 0) || b.dagen - a.dagen);
}
/* Bubbels zo dicht mogelijk bij het midden leggen, zonder overlap; oppervlakte = aantal */
export function pakBubbels(waarden, breedte) {
  const tot = waarden.reduce((a, b) => a + b, 0) || 1, r = waarden.map(v => Math.sqrt(v / tot) * 100), uit = [];
  for (let n = 0; n < r.length; n++) {
    if (!n) { uit.push({ x: 0, y: 0, r: r[0] }); continue; }
    let best = null;
    for (const c of uit) for (let h = 0; h < 72; h++) {
      const a = h / 72 * 2 * Math.PI, d = c.r + r[n] + 3, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
      if (uit.some(o => Math.hypot(o.x - x, o.y - y) < o.r + r[n] + 2.5)) continue;
      const m = Math.hypot(x, y * 1.25); if (!best || m < best.m) best = { x, y, r: r[n], m };
    }
    uit.push(best);
  }
  const x0 = Math.min(...uit.map(b => b.x - b.r)), x1 = Math.max(...uit.map(b => b.x + b.r)), y0 = Math.min(...uit.map(b => b.y - b.r)), y1 = Math.max(...uit.map(b => b.y + b.r)), f = Math.min(breedte / (x1 - x0), breedte * .95 / (y1 - y0));
  return { hoogte: (y1 - y0) * f, bubbels: uit.map(b => ({ x: (b.x - x0) * f + (breedte - (x1 - x0) * f) / 2, y: (b.y - y0) * f, r: b.r * f })) };
}
