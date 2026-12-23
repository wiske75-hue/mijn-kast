/* Outfits tonen, als look bewaren en aan een dag hangen. Gedeeld door Vandaag, de studio en de detailpagina. */
import { S, put, del, putAlle } from './store.js';
import { stelVoor, REGELS, seizoenVan, paarGewichten, LEEG_PROFIEL, soortInfo } from './stylist.js';
import { $, h, hoofd, ic, nieuwId, vandaag, dagNr, laatst, items, beeld, toast, veilig, open, dicht, blad, app, datum } from './hulp.js';
import { pop } from './minijij.js';
import { vier, tril } from './plezier.js';
import { geefSticker } from './stickerboek.js';

export const profiel = () => ({ ...LEEG_PROFIEL, ...(S.settings.profiel || {}) });
export const weerOp = dag => { const w = (S.settings.weer || {}).data; return w && w.dagen && w.dagen[dag] || null; };
const datumVan = dag => new Date(dag + 'T12:00:00');
/* alles wat de stylist moet weten voor een bepaalde dag */
export function stylistOpties(dag, extra = {}) {
  const n = dagNr(dag), dichtst = {};
  for (const [k, d] of Object.entries(S.dagen)) for (const o of d.outfits || []) for (const id of o.itemIds) { const v = Math.abs(dagNr(k) - n); if (!(dichtst[id] <= v)) dichtst[id] = v; }
  return { profiel: profiel(), seizoen: seizoenVan(datumVan(dag)), weer: weerOp(dag), paren: paarGewichten(Object.values(S.meningen)),
    dagenGeleden: id => dichtst[id] < 2 ? dichtst[id] : laatst({ id }) && laatst({ id }) >= ((S.items[id] || {}).volgtSinds || '') ? Math.max(0, n - dagNr(laatst({ id }))) : null, ...extra };
}

/* ---------- Collage ---------- */
const PLEK = { bovenstuk: [31, 27, 50], onderstuk: [32, 70, 47], kleedje: [33, 46, 62], jas: [74, 27, 45], laag: [73, 33, 42], schoenen: [75, 84, 31], tas: [77, 60, 30], accessoire: [52, 9, 19] };
const LAAG = { jas: 1, onderstuk: 2, kleedje: 3, bovenstuk: 4, laag: 5, tas: 6, schoenen: 7, accessoire: 8 };
export function plaats(ids) {
  const heeftJas = ids.some(id => (S.items[id] || {}).categorie === 'jas'); let acc = 0;
  return ids.filter(id => S.items[id]).map(id => {
    const i = S.items[id], soort = soortInfo(i).laag ? 'laag' : i.categorie; let [x, y, schaal] = PLEK[soort] || PLEK.accessoire;
    if (soort === 'laag' && heeftJas) { x = 56; y = 42; schaal = 36; } if (soort === 'accessoire') x += 20 * acc++;
    return { itemId: id, x, y, schaal, draai: soort === 'schoenen' ? -4 : soort === 'tas' ? 4 : 0, laag: LAAG[soort] || 1 };
  });
}
export const collage = stukken => `<div class="collage" role="img" aria-label="${h(stukken.map(s => (S.items[s.itemId] || {}).naam).filter(Boolean).join(', '))}">${stukken.filter(s => S.items[s.itemId]).map(s => `<div style="left:${+s.x}%;top:${+s.y}%;width:${+s.schaal}%;rotate:${+s.draai}deg;z-index:${+s.laag}">${beeld(S.items[s.itemId])}</div>`).join('')}</div>`;

/* ---------- Looks ---------- */
const sleutel = ids => [...ids].sort().join();
export const lookVan = ids => Object.values(S.looks).find(l => sleutel(l.stukken.map(s => s.itemId)) === sleutel(ids));
export function lookNaam(ids) {
  const l = ids.map(id => S.items[id]).filter(Boolean), v = c => l.find(i => i.categorie === c && !soortInfo(i).laag), n = i => i.soort || i.naam.toLowerCase();
  const a = v('kleedje') || v('bovenstuk'), b = a && a.categorie === 'kleedje' ? v('schoenen') : v('onderstuk');
  return hoofd([a, b].filter(Boolean).map(n).join(' met ')) || 'Mijn outfit';
}
export async function wisselLook(ids) {
  const l = lookVan(ids), mid = 'look-' + sleutel(ids).slice(0, 200);
  if (l) { await del('looks', l.id); app.toon(); toast('Outfit niet meer bewaard', 'Ongedaan maken', veilig(async () => { await put('looks', l.id, l); app.toon(); })); return false; }
  const its = ids.map(id => S.items[id]).filter(Boolean), kern = its.filter(i => i.categorie !== 'accessoire' && i.categorie !== 'tas');
  const deel = k => { const s = (kern[0] || {})[k] || []; return s.filter(x => kern.every(i => !(i[k] || []).length || i[k].includes(x))); };
  const n = { id: nieuwId(), naam: lookNaam(ids), achtergrond: ['lila', 'pist', 'boter', 'perzik', 'roze', 'lucht'][Object.keys(S.looks).length % 6], stijlen: deel('stijlen'), seizoenen: deel('seizoenen'), stukken: plaats(ids), gemaakt: vandaag() };
  tril('vast'); await put('looks', n.id, n); await put('meningen', mid, { itemIds: ids, goed: true });
  app.toon(); toast(`“${n.naam}” bewaard`, 'Naam geven', () => toonLook(n.id)); return true;
}
export const lookKaart = l => `<button class="stuk look" data-act="look" data-id="${h(l.id)}"><span class="vlak v-${h(l.achtergrond)}">${collage(l.stukken)}</span><b>${h(l.naam)}</b><small>${l.stukken.length} stuks</small></button>`;
export function toonLook(id) {
  const l = S.looks[id]; if (!l) return; const ids = l.stukken.map(s => s.itemId).filter(x => S.items[x]);
  open(l.naam, `<div class="duo"><div class="vlak v-${h(l.achtergrond)}">${collage(l.stukken)}</div>${pop(ids, {})}</div><label class="veld"><span>Naam</span><input id="looknaam" name="looknaam" autocomplete="off" maxlength="60" value="${h(l.naam)}"></label>
    <div class="rij"><button class="knop hoofd" data-act="draag-outfit" data-ids="${h(ids.join())}" data-look="${h(id)}">Dit draag ik vandaag</button><button class="knop" data-act="naar-studio" data-ids="${h(ids.join())}">In de studio</button></div>
    <label class="veld"><span>Inplannen op</span><input id="lookdag" name="lookdag" autocomplete="off" type="date" min="${vandaag()}"></label>
    ${app.boekChips(id)}
    <div class="lijst">${ids.map(x => `<button class="regel" data-act="open" data-id="${h(x)}">${beeld(S.items[x])}<span><b>${h(S.items[x].naam)}</b><small>${S.items[x].was === 'wasmand' ? 'In de was' : h(S.items[x].merk || hoofd(S.items[x].soort))}</small></span></button>`).join('')}</div>
    <button class="knop rood" data-act="look-weg" data-ids="${h(l.stukken.map(s => s.itemId).join())}">Outfit verwijderen</button>`);
  $('#looknaam').onchange = veilig(async e => { const n = e.target.value.trim(); if (!n || !S.looks[id]) return; await put('looks', id, { ...S.looks[id], naam: n }); app.toon(); const t = $('.bkop h2', blad); if (t) t.textContent = n; });
  $('#lookdag').onchange = veilig(async e => { const d = e.target.value; if (!d || d < vandaag()) return; await hang(d, ids, id, false); app.toon(); toast(`Ingepland op ${datum(d)}`); });
}

/* ---------- Outfits op een dag ---------- */
/* het weer van die dag erbij, zolang we het nog weten */
export function metWeer(dag, d) { const w = weerOp(dag); if (w && !d.weer && d.outfits.some(o => o.gedragen)) d.weer = { max: w.max, min: w.min, code: w.code, regen: w.regen, mm: w.mm, vlagen: w.vlagen }; return d; }
/* via = hoe je erbij kwam (verras, inspo): daar hangt een sticker aan vast */
export async function hang(dag, ids, lookId, gedragen, via) {
  const d = structuredClone(S.dagen[dag] || { id: dag, outfits: [] }), o = d.outfits.find(o => sleutel(o.itemIds) === sleutel(ids));
  if (o) { o.gedragen = o.gedragen || gedragen; if (via) o.via = via; d.kop = o.id; } else { d.kop = nieuwId(); d.outfits.push({ id: d.kop, lookId: lookId || (lookVan(ids) || {}).id || null, itemIds: ids, gedragen, ...(via ? { via } : {}) }); }
  await put('dagen', dag, metWeer(dag, d));
}
/* een genoteerde of geplande outfit bijsturen, zonder het scherm te hertekenen */
export async function pasOutfit(dag, id, ids) { const d = structuredClone(S.dagen[dag]), o = d && d.outfits.find(o => o.id === id); if (!o) return false; d.kop = id; o.itemIds = ids; o.lookId = (lookVan(ids) || {}).id || null; await put('dagen', dag, d); return true; }
/* een andere outfit van die dag bekijken: het poppetje in de dagenrij volgt */
export async function kiesKop(dag, id) { const d = S.dagen[dag]; if (d && d.kop !== id && d.outfits.some(o => o.id === id)) await put('dagen', dag, { ...d, kop: id }); }
async function wijzigDag(dag, fn) { const d = structuredClone(S.dagen[dag] || { id: dag, outfits: [] }); d.outfits = fn(d.outfits); await put('dagen', dag, metWeer(dag, d)); app.toon(); }

/* ---------- Kaart met een voorstel ---------- */
export function voorstelKaart(o, dag, n) {
  const ids = h(o.itemIds.join()), v = dag > vandaag(), vast = !!lookVan(o.itemIds);
  return `<article class="voorstel"><div class="vlak v-${['lila', 'pist', 'boter', 'perzik'][n % 4]}">${collage(plaats(o.itemIds))}<button class="hart" data-act="hart" data-ids="${ids}" aria-pressed="${vast}" aria-label="${vast ? 'Outfit niet meer bewaren' : 'Outfit bewaren'}">${ic('hart')}</button><button class="hart links" data-act="pas" data-ids="${ids}" data-dag="${dag}" aria-label="Laat Mini-Jij dit passen">${ic('mij')}</button></div>
    <h3>${h(o.titel)}</h3>${(o.regels || []).length ? `<div class="regels">${o.regels.slice(0, 2).map(r => `<span>${REGELS[r]}</span>`).join('')}</div>` : ''}${o.redenen.map(r => `<p>${h(r)}</p>`).join('')}${(o.letOp || []).map(r => `<p class="let">${h(r)}</p>`).join('')}<p class="mut klein"><b>Stylingtip:</b> ${h(o.tip)}</p>
    <div class="rij"><button class="knop blush" data-act="draag-outfit" data-ids="${ids}" data-dag="${dag}">${v ? 'Plan in' : 'Dit draag ik vandaag'}</button><button class="knop smal" data-act="niks" data-ids="${ids}">Niet mijn smaak</button></div></article>`;
}
export function styleDit(id, zaad = 0) {
  const i = S.items[id], dag = vandaag(), r = stelVoor(items(), stylistOpties(dag, { metId: id, zaad, vermijd: zaad ? gezien : [] }), 3); if (!zaad) gezien = [];
  gezien.push(...r.outfits.map(o => sleutel(o.itemIds)));
  open(`Outfits met ${i.naam}`, r.outfits.length ? `<div class="voorstellen onder-elkaar">${r.outfits.map((o, n) => voorstelKaart(o, dag, n)).join('')}</div><button class="knop" data-act="style" data-id="${h(id)}" data-zaad="${zaad + 1}">${ic('dobbel')}Andere ideeën</button>` : '<p class="mut">Ik vind geen (nieuwe) combinatie met schone stukken. Voeg meer kledingstukken toe of kijk of er iets in de was zit.</p>');
}
let gezien = [];
const ids = d => d.ids.split(',').filter(Boolean);
export const acties = {
  look: d => toonLook(d.id), style: d => styleDit(d.id, +d.zaad || 0),
  hart: async (d, b) => { const aan = await wisselLook(ids(d)); if (b.isConnected) { b.setAttribute('aria-pressed', aan); b.setAttribute('aria-label', aan ? 'Outfit niet meer bewaren' : 'Outfit bewaren'); } },
  'look-weg': async d => { await dicht(true); if (lookVan(ids(d))) await wisselLook(ids(d)); },
  'draag-outfit': async d => { const dag = d.dag || vandaag(), v = dag > vandaag(); await hang(dag, ids(d), d.look, !v, d.via); if (blad.open) await dicht(true); app.toon(); if (app.tab() === 'vandaag') scrollTo(0, 0); vier(dag); if (v) return toast(`Ingepland op ${datum(dag)}`); geefSticker(d.via); const o = S.dagen[dag].outfits.find(o => sleutel(o.itemIds) === sleutel(ids(d))); toast('Genoteerd, veel plezier ermee!', 'In de was', veilig(() => acties['o-was']({ dag, id: o.id }))); },
  niks: async d => { const k = 'look-' + sleutel(ids(d)).slice(0, 200), oud = S.meningen[k]; await put('meningen', k, { itemIds: ids(d), goed: false }); if (blad.open) await dicht(true); app.toon(); toast('Begrepen, dat stel ik minder voor', 'Ongedaan maken', veilig(async () => { await (oud ? put('meningen', k, oud) : del('meningen', k)); app.toon(); })); },
  'o-gedragen': async d => { await wijzigDag(d.dag, l => l.map(o => o.id === d.id ? { ...o, gedragen: !o.gedragen } : o)); if (S.dagen[d.dag].outfits.find(o => o.id === d.id).gedragen) vier(d.dag), geefSticker(), toast('Genoteerd: elk stuk telt één keer mee', 'In de was', veilig(() => acties['o-was'](d))); },
  'o-weg': async d => { const oud = S.dagen[d.dag]; await wijzigDag(d.dag, l => l.filter(o => o.id !== d.id)); toast('Outfit verwijderd', 'Ongedaan maken', veilig(async () => { await put('dagen', d.dag, oud); app.toon(); })); },
  'o-was': async d => {
    const o = S.dagen[d.dag].outfits.find(o => o.id === d.id), l = o.itemIds.map(x => S.items[x]).filter(i => i && i.was !== 'wasmand' && ['bovenstuk', 'onderstuk', 'kleedje'].includes(i.categorie) && !soortInfo(i).laag);
    if (!l.length) return toast('Alles zit al in de wasmand'); const zet = w => putAlle('items', l.filter(i => S.items[i.id]).map(i => [i.id, { ...S.items[i.id], was: w }]));
    await zet('wasmand'); app.toon(); toast(`${l.map(i => i.naam).join(' en ')} in de wasmand`, 'Ongedaan maken', veilig(async () => { await zet('schoon'); app.toon(); }));
  },
};
