/* Stickerboek en weekstand: zuivere berekeningen, los te testen. Geen punten, geen levels, en een dag missen kost niets. */
import { FAMILIES } from './inzicht.js';
import { tonSurTon } from './stylist.js';
const nr = k => Date.parse(k + 'T00:00:00Z') / 864e5, dagVan = n => new Date(n * 864e5).toISOString().slice(0, 10), uniek = l => [...new Set(l)];

/* k, naam, hoe je hem krijgt */
/* welke outfit staat voor een dag? Die je het laatst koos of aanpaste (kop), anders de laatste. */
export const kopNr = d => { const l = (d && d.outfits) || [], n = l.findIndex(o => o.id === d.kop); return n < 0 ? l.length - 1 : n; };
export const STICKERS = [
  ['eerste', 'Eerste outfit', 'Noteer voor het eerst wat je draagt.'],
  ['verras', 'Durfal', 'Draag een outfit van de knop Verras me.'],
  ['toon', 'Ton-sur-ton', 'Draag verschillende tinten van dezelfde kleur.'],
  ['inspo', 'Van foto naar kast', 'Draag een outfit die je met Inspo-Match namaakte.'],
  ['tweede', 'Tweede leven', 'Draag een stuk dat minstens drie maanden bleef hangen.'],
  ['kost', 'Kost-per-keer-kampioen', 'Draag een stuk zo vaak dat het minder dan € 1 per keer kost.'],
  ['zomer', 'Belgische zomer', 'Trotseer zon, regen en felle wind binnen één week.'],
  ['regenboog', 'Regenboog', 'Draag zes kleurgroepen binnen één week.'],
  ['trouw', 'Trouwe vriend', 'Draag hetzelfde stuk dertig keer.'],
  ['rondje', 'Rondje kast', 'Draag de helft van je kast binnen drie maanden.'],
  ['koffer', 'Koffer dicht', 'Vink alles af op een paklijst.'],
  ['tien', 'Tien op tien', 'Draag alle outfits van een 3-3-3 Challenge.'],
].map(([k, naam, hoe]) => ({ k, naam, hoe }));

/* gedragen dagen, oud naar nieuw: [{ dag, n, outfits, ids, weer }] */
function gedragenDagen(dagen, ken, nu) {
  return Object.keys(dagen).filter(k => k <= nu).sort().map(k => {
    const o = (dagen[k].outfits || []).filter(o => o.gedragen).map(o => ({ ...o, itemIds: o.itemIds.filter(id => ken[id]) })).filter(o => o.itemIds.length);
    return { dag: k, n: nr(k), outfits: o, ids: uniek(o.flatMap(o => o.itemIds)), weer: dagen[k].weer };
  }).filter(d => d.outfits.length);
}
/* { sleutel: uitleg } voor alles wat je verdiende. koffers = [{ naam, vol }] */
export function verdiend({ items, dagen, capsules = [], koffers = [] }, nu) {
  const ken = Object.fromEntries(items.map(i => [i.id, i])), l = gedragenDagen(dagen, ken, nu), alle = l.flatMap(d => d.outfits), uit = {}, keer = {}, vorig = {};
  if (l.length) uit.eerste = 'Je eerste outfit staat genoteerd.';
  if (alle.some(o => o.via === 'verras')) uit.verras = 'Je liet je verrassen en droeg het ook.';
  if (alle.some(o => o.via === 'inspo')) uit.inspo = 'Dezelfde outfit, maar dan uit je eigen kast.';
  const toon = alle.map(o => tonSurTon(o.itemIds.map(id => ken[id]))).find(Boolean); if (toon) uit.toon = `Van ${toon[0]} tot ${toon.at(-1)}.`;
  for (const d of l) for (const id of d.ids) {
    const i = ken[id], start = Math.max(vorig[id] ?? (i.gemaakt ? nr(i.gemaakt) : d.n), i.volgtSinds ? nr(i.volgtSinds) : 0);
    if (d.n - start >= 90 && !uit.tweede) uit.tweede = `${i.naam} mocht na ${Math.floor((d.n - start) / 30)} maanden weer mee.`;
    vorig[id] = d.n; keer[id] = (keer[id] || 0) + 1;
  }
  /* enkel stukken die je hier al droeg: een beloning hoort bij iets wat je zelf deed */
  const tot = id => keer[id] + (ken[id].gedragenVooraf || 0), op = Object.keys(keer);
  const kost = op.filter(id => ken[id].prijsCent > 0 && tot(id) >= 5 && ken[id].prijsCent / tot(id) < 100)[0]; if (kost) uit.kost = `${ken[kost].naam} kost je nog ${Math.floor(ken[kost].prijsCent / tot(kost))} cent per keer.`;
  const trouw = op.find(id => tot(id) >= 30); if (trouw) uit.trouw = `${ken[trouw].naam} ging al ${tot(trouw)} keer mee.`;
  const kast = items.filter(i => !i.gearchiveerd), inKast = new Set(kast.map(i => i.id));
  l.forEach((d, x) => {
    const week = [], kwartaal = new Set(); for (let y = x; y >= 0 && d.n - l[y].n < 90; y--) { if (d.n - l[y].n < 7) week.push(l[y]); l[y].ids.forEach(id => inKast.has(id) && kwartaal.add(id)); }
    const w = week.map(d => d.weer).filter(Boolean);
    if (w.some(w => w.code <= 1) && w.some(w => w.mm >= 1 && w.regen > 40) && w.some(w => w.vlagen >= 38)) uit.zomer = 'Zon, regen en wind in één week. Typisch België.';
    if (new Set(week.flatMap(d => d.ids).map(id => FAMILIES.findIndex(f => f.naam !== 'Meerkleurig' && f.kleuren.includes((ken[id].kleuren || [])[0]))).filter(f => f >= 0)).size >= 6) uit.regenboog = 'Zes kleurgroepen in één week.';
    if (kast.length >= 20 && kwartaal.size * 2 >= kast.length) uit.rondje = `Je droeg ${kwartaal.size} van je ${kast.length} stukken.`;
  });
  const vol = koffers.find(k => k.vol); if (vol) uit.koffer = `Alles zat erin voor ${vol.naam}.`;
  if (capsules.some(c => (c.outfits || []).length >= 10 && c.outfits.every(o => o.dag))) uit.tien = 'Negen stukken, tien outfits, allemaal gedragen.';
  return uit;
}
/* hoever je al bent, enkel waar tellen zin heeft: { sleutel: { n, doel, tekst } }. koffers = [{ naam, n, tot }] */
export function onderweg({ items, dagen, capsules = [], koffers = [] }, nu) {
  const ken = Object.fromEntries(items.map(i => [i.id, i])), l = gedragenDagen(dagen, ken, nu), uit = {}, keer = {}, zet = (k, n, doel, tekst) => { if (n > 0 && n < doel) uit[k] = { n, doel, tekst }; };
  l.forEach(d => d.ids.forEach(id => { keer[id] = (keer[id] || 0) + 1; }));
  const tot = id => keer[id] + (ken[id].gedragenVooraf || 0), best = Object.keys(keer).filter(id => !ken[id].gearchiveerd).sort((a, b) => tot(b) - tot(a))[0]; if (best) zet('trouw', tot(best), 30, `keer ${ken[best].naam} gedragen`);
  const sinds = n => uniek(l.filter(d => nr(nu) - d.n < n).flatMap(d => d.ids)), kast = items.filter(i => !i.gearchiveerd);
  zet('regenboog', new Set(sinds(7).map(id => FAMILIES.findIndex(f => f.naam !== 'Meerkleurig' && f.kleuren.includes((ken[id].kleuren || [])[0]))).filter(f => f >= 0)).size, 6, 'kleurgroepen de laatste zeven dagen');
  if (kast.length >= 20) zet('rondje', sinds(90).filter(id => !ken[id].gearchiveerd).length, Math.ceil(kast.length / 2), 'stukken gedragen in drie maanden');
  const deel = x => x.n / x.tot, k = koffers.filter(k => k.tot && k.n < k.tot).sort((a, b) => deel(b) - deel(a))[0]; if (k) zet('koffer', k.n, k.tot, `ingepakt voor ${k.naam}`);
  const c = capsules.map(c => ({ n: (c.outfits || []).filter(o => o.dag).length, tot: (c.outfits || []).length })).filter(c => c.tot >= 10 && c.n < c.tot).sort((a, b) => deel(b) - deel(a))[0]; if (c) zet('tien', c.n, c.tot, 'outfits van je challenge gedragen');
  return uit;
}
/* de sticker waar je het dichtst bij bent, als je al over de helft zit */
export const dichtste = (weg, boek) => Object.keys(weg).filter(k => !boek[k] && weg[k].n * 2 >= weg[k].doel).sort((a, b) => weg[b].n / weg[b].doel - weg[a].n / weg[a].doel)[0] || null;
/* hoogstens één sticker per dag; wat net gebeurde, gaat voor */
export function volgendeSticker(uit, boek, nu, voorkeur) {
  if (Object.values(boek).some(s => s.op === nu)) return null;
  const l = STICKERS.map(s => s.k).filter(k => uit[k] && !boek[k]); return l.includes(voorkeur) ? voorkeur : l[0] || null;
}
/* de laatste zeven dagen, vandaag inbegrepen: een venster dat meeschuift en dus nooit op nul springt */
export function weekStand(dagen, items, nu) {
  const ken = Object.fromEntries(items.map(i => [i.id, i])), n = nr(nu), l = gedragenDagen(dagen, ken, nu);
  const dagenL = Array.from({ length: 7 }, (_, x) => { const d = l.find(d => d.n === n - 6 + x), o = d && d.outfits[kopNr(d)].itemIds, hoofd = d && (o.find(id => ['kleedje', 'bovenstuk'].includes(ken[id].categorie)) || o[0]); return { dag: dagVan(n - 6 + x), ids: o || [], kleur: hoofd ? (ken[hoofd].kleuren || [])[0] || '' : null }; });
  const aantal = dagenL.filter(d => d.ids.length).length;
  return { dagen: dagenL, aantal, tekst: aantal === 7 ? 'Elke dag genoteerd deze week' : `${aantal} van de laatste 7 dagen genoteerd` };
}
