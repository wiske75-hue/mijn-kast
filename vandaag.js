/* Vandaag: weer, weekplanning, outfit van de dag en de stylist */
import { S, put } from './store.js';
import { stelVoor, vergeten, REGELS, seizoenVan, leesVraag, CATS, STIJLEN, DOELEN, KLEURTYPES, KLEUREN, KLEUR, GELEGENHEDEN } from './stylist.js';
import { TECHNIEKEN } from './figuur.js';
import { profielKnop, gatenNu, gatRij } from './advies-scherm.js';
import { zoekPlaats, haalWeer, soortWeer, advies, rond, weerSpul, kortAdvies } from './weer.js';
import { wacht, $, h, hoofd, ic, scherm, blad, vandaag, dagNr, dagPlus, laatst, items, beeld, beelden, toast, veilig, open, dicht, chipje, app } from './hulp.js';
import { profiel, weerOp, stylistOpties, lookVan, lookNaam, voorstelKaart, pasOutfit, kiesKop } from './looks.js';
import { kopNr } from './stickers.js';
import { pop, mij, kleedAan } from './minijij.js';
import { leegeKast, poseKnop, poseer, tril } from './plezier.js';
import { selfieStrook, selfiesVan } from './profiel.js';
import { weekRij } from './stickerboek.js';
import { bouwer, sluitKeuze, acties as aBouw } from './bouwer.js';

const V = { dag: vandaag(), gel: '', regel: '', shop: 0, la: {}, tekst: '', vraag: null, zaad: 0, gezien: [], bezig: false, fout: '', nr: 0, pas: null, verras: '' };
const fmt = (k, o) => new Intl.DateTimeFormat('nl-BE', { timeZone: 'UTC', ...o }).format(dagNr(k) * 864e5);

export async function ververs(nu) {
  const w = S.settings.weer; if (!w || !w.plaats || V.bezig || (!nu && w.data && Date.now() - w.data.op < 36e5 && w.data.dagen[vandaag()])) return;
  if (V.fout && !nu && Date.now() - V.foutOp < 6e4) return;
  V.bezig = true;
  try { const data = await haalWeer(w.plaats); V.fout = ''; if (S.settings.weer.plaats === w.plaats) await put('settings', 'weer', { plaats: w.plaats, data }); }
  catch { V.fout = 'Het weer kon niet vernieuwd worden.'; V.foutOp = Date.now(); }
  V.bezig = false; if (app.tab() === 'vandaag') app.toon();
}
/* ---------- De held: weer + Mini-Jij in je outfit ---------- */
const lucht = (w, s) => !w ? '' : `<div class="lucht" aria-hidden="true">${s.bril ? '<b class="zonnetje"></b>' : '<b class="wolkje"></b><b class="wolkje twee"></b>'}${s.plu || s.kap ? Array.from({ length: 14 }, (_, n) => `<i class="drup" style="left:${(n * 37) % 100}%;animation-delay:-${(n * .37) % 1.3}s"></i>`).join('') : ''}${s.muts ? Array.from({ length: 16 }, (_, n) => `<i class="vlok" style="left:${(n * 41) % 100}%;animation-delay:-${(n * .9) % 6}s"></i>`).join('') : ''}</div>`;
function weerTekst(w) {
  const s = S.settings.weer;
  if (!s || !s.plaats) return ['', '<p class="klein">Kies je plaats, dan let ik op regen, wind en kou.</p><button class="knop klein" data-act="plaats">Plaats kiezen</button>'];
  if (!w) return ['', `<p class="klein"><b>${h(s.plaats.naam)}</b><br>${V.dag < vandaag() ? 'Geen weer bewaard voor deze dag.' : V.fout ? h(V.fout) + ' Ik ga uit van het seizoen.' : '<span class="laadregel"><i class="draaier" aria-hidden="true"></i>Weer ophalen…</span>'}</p>${V.dag < vandaag() ? '' : '<button class="knop klein" data-act="weer-nu">Weer vernieuwen</button>'}`];
  const t = soortWeer(w.code)[1], oud = Date.now() - s.data.op > 6 * 36e5, nu = V.dag === vandaag() && s.data.nu != null && !oud;
  return [`<p class="advies">${h(advies(w))}</p><p class="klein bron"><button data-act="plaats">${h(s.plaats.naam)}</button> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Weer van Open-Meteo</a>${oud ? ` · van ${new Date(s.data.op).toLocaleString('nl-BE', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}` : ''}</p>`,
    `<p class="graden">${nu ? `${h(s.data.nu)}°<small> nu</small>` : `${h(w.max)}°`}</p><p class="klein"><b>${t}</b><br>${h(w.min)}° tot ${h(w.max)}°<br>${h(w.regen)}% kans op regen<br>wind ${h(w.wind)} km/u</p>`];
}
/* een vorige dag invullen: outfits die je al droeg of bewaarde, of zelf stukken aantikken */
function watDroegJe() {
  const m = new Map(), bij = l => { const ids = l.filter(id => S.items[id]); if (ids.length > 1 && ids.length === l.length) { const k = [...ids].sort().join(); if (!m.has(k)) m.set(k, ids); } };
  Object.keys(S.dagen).sort().reverse().forEach(k => S.dagen[k].outfits.forEach(o => o.gedragen && bij(o.itemIds))); Object.values(S.looks).sort((a, b) => b.id.localeCompare(a.id)).forEach(l => bij(l.stukken.map(s => s.itemId)));
  const l = [...m.values()].slice(0, 8);
  return `<div class="kop2"><h2>Wat droeg je?</h2></div>${l.length ? `<div class="veeg droeg">${l.map(ids => `<button data-act="draag-outfit" data-ids="${h(ids.join())}" data-dag="${V.dag}">${pop(ids, {})}<small>${h(lookNaam(ids))}</small></button>`).join('')}</div>` : ''}<button class="knop${l.length ? '' : ' hoofd'}" data-act="droeg-kies">${ic('kast')}Zelf stukken aantikken</button>`;
}
/* titel en knoppen apart, zodat ze mee veranderen terwijl je stukken wisselt */
function heldKop(o, ids) {
  const straks = V.dag > vandaag(), voorbij = V.dag < vandaag(), x = h(ids.join()), vast = ids.length > 1 && !!lookVan(ids);
  const titel = !ids.length ? 'Stel je outfit samen' : V.pas ? V.verras ? 'Verrassing!' : 'Jouw outfit' : o ? straks ? 'Ligt klaar' : voorbij ? 'Wat ik droeg' : 'Mijn outfit' : straks ? 'Idee voor deze dag' : 'Idee voor vandaag';
  return `<div class="kop2"><h2>${titel}</h2>${ids.length > 1 ? `<button class="rond hartknop" data-act="hart" data-ids="${x}" aria-pressed="${vast}" aria-label="${vast ? 'Outfit niet meer bewaren' : 'Outfit bewaren'}">${ic('hart')}</button>` : ''}</div>${V.pas && V.verras ? `<p class="klein">${h(V.verras)}</p>` : ''}<p class="mut klein bouwtip">${ids.length ? 'Tik op een stuk om te wisselen.' : 'Kies stuk voor stuk, ik toon eerst wat er het best bij past.'}${!o && ids.length ? ' <button data-act="bouw-leeg">Begin leeg</button>' : ''}</p>`;
}
function heldKnop(o, ids) {
  const straks = V.dag > vandaag(), voorbij = V.dag < vandaag(), a = o && `data-id="${h(o.id)}" data-dag="${V.dag}"`;
  return `<div class="rij${o ? '' : ' kiesrij'}">${o ? `${straks ? '' : `<button class="knop ${o.gedragen ? 'aan' : 'hoofd'} groot" data-act="o-gedragen" ${a} aria-pressed="${!!o.gedragen}">${o.gedragen ? ic('vink') + 'Gedragen' : voorbij ? 'Dit droeg ik' : 'Dit draag ik vandaag'}</button>`}${o.gedragen ? `<button class="knop" data-act="o-was" ${a}>In de was</button>` : ''}<button class="knop smal rood" data-act="o-weg" ${a}>Verwijderen</button>` : `<button class="knop hoofd groot" data-act="draag-outfit" data-ids="${h(ids.join())}" data-dag="${V.dag}"${V.pas && V.verras ? ' data-via="verras"' : ''}${ids.length ? '' : ' disabled'}>${voorbij ? 'Dit droeg ik' : 'Dit wordt het'}</button>${voorbij ? '' : `<button class="knop" data-act="iets-anders">Iets anders</button><button class="knop" data-act="verras">${ic('dobbel')}Verras me</button>`}${V.pas && !V.verras ? '<button class="knop terugknop" data-act="pas-weg">Terug naar mijn voorstel</button>' : ''}`}</div>`;
}
/* een gewisseld stuk: bij een genoteerde outfit meteen bewaren, anders gewoon laten passen */
async function zetOutfit(o, ids) {
  if (o) { if (!ids.length || !await pasOutfit(V.dag, o.id, ids)) return false; kleedAan($(`.dag[data-v="${V.dag}"] [data-pop]`, scherm), ids); } else { V.pas = ids; V.verras = ''; }
  kleedAan($('.held .podium [data-pop]', scherm), ids); $('#heldkop').innerHTML = heldKop(o, ids); $('#heldknop').innerHTML = heldKnop(o, ids); return true;
}
let droeg = [];
function kiesStukken() {
  droeg = []; const l = items().filter(i => !i.gearchiveerd).sort((a, b) => (laatst(b) || '').localeCompare(laatst(a) || ''));
  open('Wat droeg je?', `${Object.entries(CATS).map(([k, t]) => { const x = l.filter(i => i.categorie === k); return x.length ? `<section class="veld"><h3>${h(t)}</h3><div class="veeg kiesstukken">${x.map(i => `<button data-act="droeg-stuk" data-id="${h(i.id)}" aria-pressed="false" aria-label="${h(i.naam)}">${beeld(i)}</button>`).join('')}</div></section>` : ''; }).join('')}<div class="onder"><button class="knop hoofd breed" id="droegok" data-act="draag-outfit" data-dag="${V.dag}" data-ids="" disabled>Tik je stukken aan</button></div>`);
}
function kiesStuk(d, b) { const aan = !droeg.includes(d.id), k = $('#droegok'); droeg = aan ? [...droeg, d.id] : droeg.filter(x => x !== d.id); b.setAttribute('aria-pressed', aan); tril('tik'); k.dataset.ids = droeg.join(); k.disabled = !droeg.length; k.textContent = droeg.length ? `Dit droeg ik (${droeg.length})` : 'Tik je stukken aan'; }
function held(best) {
  const w = weerOp(V.dag), s = weerSpul(w), l = ((S.dagen[V.dag] || {}).outfits || []).filter(o => o.itemIds.some(id => S.items[id])), straks = V.dag > vandaag(), voorbij = V.dag < vandaag();
  /* net iets gekozen? toon dan die outfit */
  if (V.telDag === V.dag && l.length > V.tel) { V.nr = l.length - 1; V.pas = null; sluitKeuze(); } else if (V.telDag !== V.dag) V.nr = l.indexOf((d => d && d.outfits[kopNr(d)])(S.dagen[V.dag])); V.telDag = V.dag; V.tel = l.length; V.nr = Math.max(0, Math.min(V.nr, l.length - 1));
  const zelfde = V.pas ? l.findIndex(o => [...o.itemIds].sort().join() === [...V.pas].sort().join()) : -1; if (zelfde >= 0) { V.nr = zelfde; V.pas = null; }
  const o = V.pas ? null : l[V.nr], ids = (o ? o.itemIds : V.pas || (best ? best.itemIds : [])).filter(id => S.items[id]), [onder, boven] = weerTekst(w), bouw = ids.length || V.pas || !voorbij && items().some(i => !i.gearchiveerd);
  return `<section class="held weer"><div class="podium">${lucht(w, s)}<div class="stand">${boven}</div>${pop(ids, s)}${poseKnop}<button class="rond pen" data-act="mini-jij" aria-label="Mini-Jij aanpassen">${ic('pen')}</button>${w ? `<p class="wolkpraat">${h(kortAdvies(s))}</p>` : ''}</div>
    ${l.length > 1 ? `<div class="chips">${l.map((_, n) => `<button class="chip" data-act="outfit-nr" data-v="${n}" data-id="${h(l[n].id)}" aria-pressed="${!V.pas && n === V.nr}">Outfit ${n + 1}</button>`).join('')}</div>` : ''}
    ${bouw ? `<div id="heldkop">${heldKop(o, ids)}</div>${bouwer(ids, V.dag, nieuw => zetOutfit(o, nieuw))}<div id="heldknop">${heldKnop(o, ids)}</div>` : voorbij ? watDroegJe() : ''}${onder}${o || selfiesVan(V.dag).length ? selfieStrook(V.dag) : ''}</section>`;
}
const strook = () => `<div class="chips veeg dagen">${Array.from({ length: 8 }, (_, n) => dagPlus(vandaag(), n - 1)).map(k => { const w = weerOp(k), n = ((S.dagen[k] || {}).outfits || []).length;
  return `<button class="dag" data-act="dag" data-v="${k}" aria-pressed="${k === V.dag}" aria-label="${h(fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }))}${n ? ', outfit klaar' : ''}"><small>${k === vandaag() ? 'nu' : fmt(k, { weekday: 'short' })}</small><b>${fmt(k, { day: 'numeric' }).replace(/\D/g, '')}</b>${n ? `<span class="dagpop">${pop(S.dagen[k].outfits[kopNr(S.dagen[k])].itemIds.filter(id => S.items[id]), {})}</span>` : w ? ic(soortWeer(w.code)[0]) + `<small>${h(w.max)}°</small>` : '<small>&nbsp;</small>'}</button>`; }).join('')}</div>`;
/* lades onder je outfit: enkel open als je ze nodig hebt, en ze blijven zoals je ze liet */
const la = (k, i, t, u, open) => `<details class="la" data-la="${k}"${V.la[k] ?? open ? ' open' : ''}><summary><span>${ic(i)}</span><span><b>${t}</b><small>${h(u)}</small></span>${ic('rechts')}</summary><div>`;
/* Shop je eigen kast: elke dag drie andere stukken die liggen te wachten */
function shopKast() {
  const n = dagNr(V.dag), l = vergeten(items(), { seizoen: seizoenVan(new Date(V.dag + 'T12:00:00')), zaad: n * 31 + V.shop, dagen: i => laatst(i) && laatst(i) >= (i.volgtSinds || '') ? n - dagNr(laatst(i)) : null }).filter(() => items().length >= 8);
  return l.length ? `${la('shop', 'kast', 'Shop je eigen kast', `${l.length === 1 ? 'Eén stuk ligt' : `${l.length} stukken liggen`} op je te wachten`)}<div class="kop2"><p class="mut klein">Tik en ik maak er een outfit mee.</p><button class="knop klein" data-act="shop">Andere stukken</button></div><div class="lijst">${l.map(({ i, d }) => `<button class="regel" data-act="style" data-id="${h(i.id)}">${beeld(i)}<span><b>${h(i.naam)}</b><small>${d == null ? 'Nog niet genoteerd dat je dit droeg' : `Al ${Math.round(d / 7)} weken niet gedragen`}</small></span>${ic('rechts')}</button>`).join('')}</div></div></details>` : '';
}
function stylist() {
  if (V.dag < vandaag()) return ['', null];
  const p = profiel(), q = V.vraag, extra = { gelegenheid: V.gel || null, regel: V.regel || null, zaad: V.zaad, vermijd: V.gezien };
  if (q) { Object.assign(extra, { stijlen: q.stijlen, kleuren: q.kleuren, soorten: q.soorten, nietSoorten: q.nietSoorten, nietKleuren: q.nietKleuren, comfort: q.comfort, geenHakken: q.geenHakken }); if (q.regel) extra.regel = q.regel; if (q.gelegenheid) extra.gelegenheid = q.gelegenheid; if (q.seizoen) { extra.seizoen = q.seizoen; extra.weer = null; } }
  const o = stylistOpties(V.dag, extra); let r = stelVoor(items(), o, 3);
  if (!r.outfits.length && V.gezien.length) { V.gezien = []; r = stelVoor(items(), { ...o, vermijd: [] }, 3); }
  V.best = r.outfits[0] && r.outfits[0].itemIds; V.laatst = r.outfits.map(x => [...x.itemIds].sort().join());
  const mis = p.stijlen.length && !p.doelen.includes('minder') && items().length >= 8 ? gatenNu() : null, tips = mis ? [...mis.basis, ...mis.sterker].slice(0, 3) : [];
  return [`<div class="groep">${r.outfits.length > 1 ? `<button class="la swipeknop" data-act="stapel" data-dag="${V.dag}"><span>${ic('stapel')}</span><span><b>Swipe je outfit</b><small>Vijf kaarten, daarna je twee beste</small></span>${ic('rechts')}</button>` : ''}${la('stylist', 'dobbel', 'Vraag je stylist', r.outfits.length ? 'Drie ideeën, of vertel me wat je zoekt' : 'Vertel me wat je zoekt', !r.outfits.length)}
    ${p.stijlen.length ? '' : '<div class="balk"><span>Vertel me welke stijl je zoekt, dan stem ik mijn voorstellen daarop af.</span><button class="knop" data-act="stijl">Stijl kiezen</button></div>'}
    <form id="vraagform" class="zoek"><label><input id="svraag" name="svraag" maxlength="140" autocomplete="off" enterkeyhint="search" aria-label="Wat zoek je?" placeholder="Bv. etentje, stoer, geen hakken…" value="${h(V.tekst)}"></label><button class="rond" aria-label="Vraag de stylist">${ic('zoek')}</button></form>
    ${q ? `<p class="mut klein begrepen">${q.begrepen.length ? 'Ik zoek: ' + h(q.begrepen.join(' · ')) : 'Dat begrijp ik nog niet. Probeer een gelegenheid, stijl, kleur of kledingstuk.'} <button data-act="vraag-weg">Wissen</button></p>` : ''}
    <div class="chips veeg">${GELEGENHEDEN.map(g => chipje('gel', 'gel', g, hoofd(g), (q && q.gelegenheid || V.gel) === g)).join('')}${Object.entries(REGELS).map(([k, t]) => chipje('regel', 'regel', k, t, extra.regel === k)).join('')}</div>
    ${extra.regel ? `<p class="mut klein begrepen">${r.outfits.length && !r.outfits[0].regels.includes(extra.regel) ? `“${REGELS[extra.regel]}” lukt niet met wat nu schoon is en past. Dit komt in de buurt.` : h(TECHNIEKEN.find(t => t[0] === extra.regel)[2])}</p>` : ''}
    ${r.outfits.length ? `${r.soepel ? `<p class="mut klein begrepen">Er is te weinig aangeduid voor ${r.soepel === 1 && o.gelegenheid ? `“${h(o.gelegenheid)}”` : 'dit seizoen'}, dus ik keek ook naar andere stukken.</p>` : ''}<div class="voorstellen">${r.outfits.map((x, n) => voorstelKaart(x, V.dag, n)).join('')}</div><button class="knop breed" data-act="anders">${ic('dobbel')}Andere ideeën</button>`
      : `<div class="leeg"><h3>Nog geen outfit</h3><p class="mut">${r.mist && r.mist.length ? `Ik mis nog ${h(r.mist.join(' en '))} dat past en schoon is.` : 'Ik vind niets dat bij je vraag past. Probeer minder voorwaarden.'}</p><button class="knop hoofd" data-act="nieuw">Kledingstuk toevoegen</button></div>`}<button class="knop" data-act="stijl">Mijn stijl aanpassen</button></div></details>
    ${profielKnop()}
    ${shopKast()}
    ${tips.length ? `${la('sterker', 'ster', 'Wat ontbreekt er nog?', 'Stukken die je kast sterker maken')}<div class="lijst">${tips.map(gatRij).join('')}</div><button class="knop" data-act="naar-inzichten">Alles bekijken in Kast-Inzichten</button></div></details>` : ''}</div>`, r.outfits[0]];
}
/* onthouden welke lade je zelf opende of sloot */
scherm.addEventListener('click', e => { const d = e.target.closest('summary') && e.target.closest('[data-la]'); if (d) V.la[d.dataset.la] = !d.open; });
export function toonVandaag() {
  if (!V.vast || V.dag < dagPlus(vandaag(), -6)) V.dag = vandaag();
  const [html, best] = stylist(), naam = mij().naam;
  scherm.innerHTML = `<header class="kop"><div><h1>${V.dag === vandaag() ? naam ? `Dag ${h(naam)}!` : 'Vandaag' : h(hoofd(fmt(V.dag, { weekday: 'long' })))}</h1><p class="mut">${h(fmt(V.dag, { weekday: V.dag === vandaag() ? 'long' : undefined, day: 'numeric', month: 'long' }))}</p></div><button class="rond" data-act="instellingen" aria-label="Instellingen en back-up">${ic('tandwiel')}</button></header>${strook()}${held(best)}${V.dag === vandaag() ? weekRij() : ''}${items().length ? html : leegeKast('Welkom in je kast', 'Voeg eerst een paar kledingstukken toe. Met een bovenstuk, een broek of rok en schoenen stel ik meteen je eerste outfit voor.', '')}`;
  beelden(scherm); ververs();
}
/* een outfit laten passen op het podium */
export function pasAan(ids, dag) { V.pas = ids; V.verras = ''; if (dag) { V.dag = dag; V.vast = dag !== vandaag(); V.telDag = ''; } }
const wissel = () => { const y = scrollY; app.toon(); scrollTo(0, y); const p = $('.held .pop', scherm); if (p) p.classList.add('wissel'); };
/* de volgende beste; wat je net zag, komt niet meteen terug */
function ietsAnders() { if (!V.pas && V.best) V.gezien.push([...V.best].sort().join()); V.pas = null; V.verras = ''; sluitKeuze(); tril('tik'); wissel(); }
/* een outfit rond een stuk dat ligt te wachten */
function verras() {
  const n = dagNr(V.dag), sinds = i => laatst(i) && laatst(i) >= (i.volgtSinds || '') ? n - dagNr(laatst(i)) : null, zaad = Math.floor(Math.random() * 1e6), seizoen = seizoenVan(new Date(V.dag + 'T12:00:00')), toen = [...(V.pas || V.best || [])].sort().join();
  const l = vergeten(items(), { seizoen, zaad, dagen: sinds, vanaf: 14 }).map(x => x.i).sort(() => Math.random() - .5), rest = items().filter(i => !i.gearchiveerd && !i.verborgen && i.was !== 'wasmand' && ['bovenstuk', 'onderstuk', 'kleedje', 'schoenen'].includes(i.categorie) && (!(i.seizoenen || []).length || i.seizoenen.includes(seizoen))).sort(() => Math.random() - .5).slice(0, 5);
  for (const i of [...l, ...rest]) {
    const r = stelVoor(items(), stylistOpties(V.dag, { metId: i.id, zaad }), 3).outfits.filter(o => [...o.itemIds].sort().join() !== toen); if (!r.length) continue;
    const d = sinds(i); V.pas = r[Math.floor(Math.random() * r.length)].itemIds; V.verras = d > 13 ? `Met je ${i.naam}, die al ${Math.round(d / 7)} weken ligt te wachten.` : `Rond je ${i.naam}.`; sluitKeuze(); tril('vast'); return wissel();
  }
  toast('Ik vind geen andere outfit met schone stukken.');
}
export function vraagStylist(t) { V.tekst = t.trim(); V.vraag = V.tekst ? leesVraag(V.tekst) : null; V.gezien = []; app.toon(); }

/* ---------- Plaats ---------- */
async function zetPlaats(p) { await put('settings', 'weer', { plaats: p, data: null }); V.fout = ''; await dicht(true); app.toon(); await ververs(true); }
function toonPlaats() {
  open('Waar ben je?', `<form id="plaatsform" class="zoek"><label>${ic('zoek')}<input id="plaatsnaam" name="plaatsnaam" spellcheck="false" autocomplete="address-level2" aria-label="Gemeente" placeholder="Bv. Gent…"></label><button class="rond" aria-label="Zoeken">${ic('rechts')}</button></form><div id="plaatsen" class="lijst"></div><button class="knop" data-act="hier">Gebruik mijn locatie</button><p class="mut klein">Enkel de plaats, afgerond op ongeveer 10 km, gaat naar Open-Meteo. Niets over je kast.</p>`);
}
let gevonden = [];
export async function zoekPlaatsen(n) {
  if (n.trim().length < 2) return; $('#plaatsen').innerHTML = '<p class="mut laadregel"><i class="draaier" aria-hidden="true"></i>Zoeken…</p>';
  try { gevonden = await zoekPlaats(n.trim()); } catch { gevonden = []; if ($('#plaatsen')) $('#plaatsen').innerHTML = `<p class="fout">${navigator.onLine === false ? 'Je hebt nu geen internet.' : 'Zoeken lukte niet.'} De rest van de app werkt gewoon verder.</p><button class="knop" data-act="plaats-weer">Opnieuw zoeken</button>`; return; }
  if ($('#plaatsen')) $('#plaatsen').innerHTML = gevonden.length ? gevonden.map((p, i) => `<button class="regel" data-act="plaats-kies" data-v="${i}"><span><b>${h(p.naam)}</b><small>${h(p.uitleg)}</small></span></button>`).join('') : `<p class="mut">Ik vind geen “${h(n.trim())}”. Kijk de spelling na of kies een grotere gemeente in de buurt.</p>`;
}

/* ---------- Stijlprofiel ---------- */
export function toonStijl() {
  const p = profiel(), y = blad.open ? blad.scrollTop : 0, g = (t, u, html) => `<fieldset class="veld"><legend>${t}</legend>${u ? `<p class="mut klein">${u}</p>` : ''}<div class="chips">${html}</div></fieldset>`, bol = k => `<i class="${k.naam === 'meerkleurig' ? 'bont' : ''}" style="background:${k.hex}"></i>`;
  open('Mijn stijl', `${g('Welke stijl zoek je?', 'Kies er één tot drie.', Object.entries(STIJLEN).map(([k, s]) => chipje('p-chip', 'stijlen', k, s.naam, p.stijlen.includes(k))).join(''))}
    ${p.stijlen.length ? `<p class="mut klein">${p.stijlen.map(s => `<b>${h(STIJLEN[s].naam)}:</b> ${h(STIJLEN[s].uitleg.toLowerCase())}`).join('<br>')}</p>` : ''}
    ${g('Wat wil je bereiken?', '', Object.entries(DOELEN).map(([k, t]) => chipje('p-chip', 'doelen', k, t, p.doelen.includes(k))).join(''))}
    ${g('Mijn kleurtype', 'Kleuren die bij je type passen, krijgen voorrang dicht bij je gezicht. Alle andere kleuren blijven mogelijk.', Object.entries(KLEURTYPES).map(([k, t]) => chipje('p-chip', 'kleurtype', k, t.naam, p.kleurtype === k)).join(''))}
    ${p.kleurtype ? `<div class="type"><b>${KLEURTYPES[p.kleurtype].uitleg}</b><div class="stalen">${KLEURTYPES[p.kleurtype].ja.map(k => `<span title="${k}" style="background:${KLEUR[k].hex}"></span>`).join('')}</div></div>` : ''}<button class="knop" data-act="kl-open">Mijn stijlprofiel bekijken</button>
    ${g('Mijn lievelingskleuren', `Kies er tot vijf (${p.graag.length}/5).`, KLEUREN.map(k => chipje('p-chip', 'graag', k.naam, hoofd(k.naam), p.graag.includes(k.naam), bol(k))).join(''))}
    ${g('Liever niet', '', KLEUREN.map(k => chipje('p-chip', 'liefstNiet', k.naam, hoofd(k.naam), p.liefstNiet.includes(k.naam), bol(k))).join(''))}
    ${g('Schoenen', '', chipje('p-chip', 'geenHakken', '1', 'Geen hakken voorstellen', p.geenHakken))}<div class="onder"><button class="knop hoofd breed" data-act="dicht">Klaar</button></div>`);
  blad.scrollTop = y;
}
/* vanuit het stijlprofiel een techniek uitproberen */
export function probeerRegel(v) { V.regel = v; V.vraag = null; V.tekst = ''; V.gezien = []; V.la.stylist = true; V.dag = vandaag(); V.vast = false; }
export const acties = {
  ...aBouw,
  'iets-anders': ietsAnders, verras, poseer: (d, b) => poseer(b), 'droeg-kies': kiesStukken, 'droeg-stuk': kiesStuk, 'week-dag': async d => { await dicht(true); acties.dag(d); scrollTo(0, 0); },
  'outfit-nr': async d => { V.nr = +d.v; V.pas = null; app.toon(); const dag = V.dag; await kiesKop(dag, d.id); const k = S.dagen[dag], o = k && k.outfits[kopNr(k)]; if (o) kleedAan($(`.dag[data-v="${dag}"] [data-pop]`, scherm), o.itemIds.filter(id => S.items[id])); }, 'pas-weg': () => { V.pas = null; V.verras = ''; sluitKeuze(); app.toon(); },
  dag: d => { V.dag = d.v; V.telDag = ''; V.pas = null; V.vast = d.v !== vandaag(); V.gezien = []; app.toon(); }, plaats: toonPlaats, 'weer-nu': () => ververs(true), stijl: toonStijl,
  gel: d => { V.gel = V.gel === d.v ? '' : d.v; if (V.vraag) V.vraag.gelegenheid = undefined; V.gezien = []; app.toon(); },
  regel: d => { V.regel = (V.vraag && V.vraag.regel || V.regel) === d.v ? '' : d.v; if (V.vraag) V.vraag.regel = undefined; V.gezien = []; app.toon(); }, shop: () => { V.shop++; const y = scrollY; app.toon(); scrollTo(0, y); },
  'vraag-weg': () => vraagStylist(''), anders: () => { V.zaad++; V.gezien.push(...(V.laatst || [])); app.toon(); },
  'plaats-weer': () => zoekPlaatsen($('#plaatsnaam').value),
  'plaats-kies': d => zetPlaats(gevonden[+d.v]),
  hier: async () => {
    if (!navigator.geolocation) return toast('Je toestel geeft geen locatie door. Zoek je gemeente.');
    const p = await wacht('Locatie zoeken…', new Promise(r => navigator.geolocation.getCurrentPosition(r, e => r({ fout: e.code }), { timeout: 12000, maximumAge: 36e5 })));
    if (p.fout) return toast(p.fout === 1 ? 'Je locatie staat uit voor deze app. Typ hierboven je gemeente, dat werkt even goed.' : 'Ik vind je locatie nu niet. Typ hierboven je gemeente.', null, null, 5000);
    return zetPlaats({ naam: 'Mijn omgeving', lat: rond(p.coords.latitude), lon: rond(p.coords.longitude) });
  },
  'p-chip': async d => {
    const p = profiel(), { g, v } = d;
    if (g === 'kleurtype') p.kleurtype = p.kleurtype === v ? '' : v; else if (g === 'geenHakken') p.geenHakken = !p.geenHakken;
    else { const max = { stijlen: 3, graag: 5 }[g]; if (!p[g].includes(v) && max && p[g].length >= max) return toast(`Je kan er ${max} kiezen. Tik er eerst één uit.`); p[g] = p[g].includes(v) ? p[g].filter(x => x !== v) : [...p[g], v]; const ander = { graag: 'liefstNiet', liefstNiet: 'graag' }[g]; if (ander) p[ander] = p[ander].filter(x => x !== v); }
    await put('settings', 'profiel', p); app.toon(); toonStijl();
  },
};
