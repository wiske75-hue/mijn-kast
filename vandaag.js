/* Vandaag: weer, weekplanning, outfit van de dag en de stylist */
import { S, put } from './store.js';
import { stelVoor, leesVraag, sleutelstukken, STIJLEN, DOELEN, KLEURTYPES, KLEUREN, KLEUR, GELEGENHEDEN } from './stylist.js';
import { zoekPlaats, haalWeer, soortWeer, advies, rond } from './weer.js';
import { $, h, hoofd, ic, scherm, blad, vandaag, dagNr, dagPlus, items, beelden, toast, veilig, open, dicht, chipje, app } from './hulp.js';
import { profiel, weerOp, stylistOpties, collage, plaats, voorstelKaart } from './looks.js';

const V = { dag: vandaag(), gel: '', tekst: '', vraag: null, zaad: 0, gezien: [], bezig: false, fout: '' };
const fmt = (k, o) => new Intl.DateTimeFormat('nl-BE', { timeZone: 'UTC', ...o }).format(dagNr(k) * 864e5);

export async function ververs(nu) {
  const w = S.settings.weer; if (!w || !w.plaats || V.bezig || (!nu && w.data && Date.now() - w.data.op < 36e5 && w.data.dagen[vandaag()])) return;
  if (V.fout && !nu && Date.now() - V.foutOp < 6e4) return;
  V.bezig = true;
  try { const data = await haalWeer(w.plaats); V.fout = ''; if (S.settings.weer.plaats === w.plaats) await put('settings', 'weer', { plaats: w.plaats, data }); }
  catch { V.fout = 'Het weer kon niet vernieuwd worden.'; V.foutOp = Date.now(); }
  V.bezig = false; if (app.tab() === 'vandaag') app.toon();
}
function weerKaart() {
  const s = S.settings.weer, w = weerOp(V.dag);
  if (!s || !s.plaats) return `<section class="weer"><span class="weeric">${ic('zon')}</span><div><h2>Weer in je outfit</h2><p>Kies je plaats, dan houdt de stylist rekening met temperatuur, regen en wind.</p></div><button class="knop" data-act="plaats">Plaats kiezen</button></section>`;
  if (!w) return `<section class="weer"><span class="weeric">${ic('wolk')}</span><div><h2>${h(s.plaats.naam)}</h2><p>${V.dag < vandaag() ? 'Geen weer bewaard voor deze dag.' : V.fout ? h(V.fout) + ' Ik ga uit van het seizoen.' : 'Weer ophalen…'}</p></div><button class="knop" data-act="weer-nu">Opnieuw</button></section>`;
  const [i, t] = soortWeer(w.code), oud = Date.now() - s.data.op > 6 * 36e5;
  return `<section class="weer"><span class="weeric">${ic(i)}</span><div><h2>${V.dag === vandaag() && s.data.nu != null && !oud ? `${s.data.nu}° <small>nu</small> · ` : ''}${w.min}° tot ${w.max}°</h2><p class="feit"><span>${t}</span><span>${w.regen}% kans op regen</span><span>wind ${w.wind} km/u</span></p></div><p class="advies">${h(advies(w))}</p>
    <p class="klein bron"><button data-act="plaats">${h(s.plaats.naam)}</button> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Weer van Open-Meteo</a>${oud ? ` · van ${new Date(s.data.op).toLocaleString('nl-BE', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}` : ''}</p></section>`;
}
const strook = () => `<div class="chips veeg dagen">${Array.from({ length: 8 }, (_, n) => dagPlus(vandaag(), n - 1)).map(k => { const w = weerOp(k), n = ((S.dagen[k] || {}).outfits || []).length;
  return `<button class="dag" data-act="dag" data-v="${k}" aria-pressed="${k === V.dag}" aria-label="${h(fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }))}${n ? ', outfit klaar' : ''}"><small>${k === vandaag() ? 'nu' : fmt(k, { weekday: 'short' })}</small><b>${fmt(k, { day: 'numeric' }).replace(/\D/g, '')}</b>${w ? ic(soortWeer(w.code)[0]) + `<small>${w.max}°</small>` : '<small>&nbsp;</small>'}${n ? '<i></i>' : ''}</button>`; }).join('')}</div>`;
function dagOutfits() {
  const l = ((S.dagen[V.dag] || {}).outfits || []).filter(o => o.itemIds.some(id => S.items[id])); if (!l.length) return '';
  const straks = V.dag > vandaag();
  return `<section class="blok"><h2>${straks ? 'Ligt klaar' : V.dag === vandaag() ? 'Mijn outfit' : 'Wat ik droeg'}</h2><div class="voorstellen">${l.map((o, n) => { const look = S.looks[o.lookId], a = `data-id="${h(o.id)}" data-dag="${V.dag}"`;
    return `<article class="voorstel"><div class="vlak v-${['pist', 'lila', 'boter'][n % 3]}">${collage(look && look.stukken.length === o.itemIds.length ? look.stukken : plaats(o.itemIds))}</div><h3>${h(look ? look.naam : o.itemIds.map(id => (S.items[id] || {}).naam).filter(Boolean).slice(0, 2).join(' & '))}</h3>
      <div class="rij">${straks ? '' : `<button class="knop ${o.gedragen ? 'aan' : 'hoofd'}" data-act="o-gedragen" ${a} aria-pressed="${o.gedragen}">${o.gedragen ? ic('vink') + 'Gedragen' : 'Gedragen'}</button>`}${o.gedragen ? `<button class="knop" data-act="o-was" ${a}>In de was</button>` : ''}<button class="knop smal rood" data-act="o-weg" ${a}>Weg</button></div></article>`; }).join('')}</div></section>`;
}
function stylist() {
  if (V.dag < vandaag()) return `<section class="blok"><p class="mut">Vergeten te noteren? Kies een bewaarde look of tik een kledingstuk aan bij Outfits.</p></section>`;
  const p = profiel(), q = V.vraag, extra = { gelegenheid: V.gel || null, zaad: V.zaad, vermijd: V.gezien };
  if (q) { Object.assign(extra, { stijlen: q.stijlen, kleuren: q.kleuren, soorten: q.soorten, nietSoorten: q.nietSoorten, nietKleuren: q.nietKleuren, comfort: q.comfort, geenHakken: q.geenHakken }); if (q.gelegenheid) extra.gelegenheid = q.gelegenheid; if (q.seizoen) { extra.seizoen = q.seizoen; extra.weer = null; } }
  const o = stylistOpties(V.dag, extra); let r = stelVoor(items(), o, 3);
  if (!r.outfits.length && V.gezien.length) { V.gezien = []; r = stelVoor(items(), { ...o, vermijd: [] }, 3); }
  V.laatst = r.outfits.map(x => [...x.itemIds].sort().join());
  const mis = p.stijlen.length && !p.doelen.includes('minder') && items().length >= 8 ? sleutelstukken(items(), o) : [];
  return `<section class="blok"><div class="kop2"><h2>Je stylist</h2><button class="knop klein" data-act="stijl">Mijn stijl</button></div>
    ${p.stijlen.length ? '' : '<div class="balk"><span>Vertel me welke stijl je zoekt, dan worden mijn voorstellen veel persoonlijker.</span><button class="knop" data-act="stijl">Kies</button></div>'}
    <form id="vraagform" class="zoek"><label><input id="svraag" maxlength="140" autocomplete="off" enterkeyhint="search" aria-label="Wat zoek je?" placeholder="Bv. etentje, stoer, geen hakken" value="${h(V.tekst)}"></label><button class="rond" aria-label="Vraag de stylist">${ic('zoek')}</button></form>
    ${q ? `<p class="mut klein begrepen">${q.begrepen.length ? 'Ik zoek: ' + h(q.begrepen.join(' · ')) : 'Dat begrijp ik nog niet. Probeer een gelegenheid, stijl, kleur of kledingstuk.'} <button data-act="vraag-weg">Wissen</button></p>` : ''}
    <div class="chips veeg">${GELEGENHEDEN.map(g => chipje('gel', 'gel', g, hoofd(g), (q && q.gelegenheid || V.gel) === g)).join('')}</div>
    ${r.outfits.length ? `${r.soepel ? `<p class="mut klein begrepen">Er is te weinig aangeduid voor ${r.soepel === 1 && o.gelegenheid ? `“${h(o.gelegenheid)}”` : 'dit seizoen'}, dus ik keek ook naar andere stukken.</p>` : ''}<div class="voorstellen">${r.outfits.map((x, n) => voorstelKaart(x, V.dag, n)).join('')}</div><button class="knop breed" data-act="anders">${ic('dobbel')}Andere ideeën</button>`
      : `<div class="leeg"><h3>Nog geen outfit</h3><p class="mut">${r.mist && r.mist.length ? `Ik mis nog ${h(r.mist.join(' en '))} dat past en schoon is.` : 'Ik vind niets dat bij je vraag past. Probeer minder voorwaarden.'}</p><button class="knop hoofd" data-act="nieuw">Kledingstuk toevoegen</button></div>`}</section>
    ${mis.length ? `<section class="blok"><h2>Dit maakt je kast sterker</h2><div class="lijst">${mis.map(m => `<div class="regel"><span class="kleurbol" style="background:${KLEUR[m.kleur].hex}"></span><span><b>${h(hoofd(m.soort))} in ${m.kleur}</b><small>${h(STIJLEN[m.stijl].naam)} · past bij ${m.aantal} ${m.aantal === 1 ? 'stuk' : 'stukken'} die je al hebt</small></span></div>`).join('')}</div></section>` : ''}`;
}
export function toonVandaag() {
  if (!V.vast || V.dag < dagPlus(vandaag(), -1)) V.dag = vandaag();
  scherm.innerHTML = `<header class="kop"><div><h1>${V.dag === vandaag() ? 'Vandaag' : h(hoofd(fmt(V.dag, { weekday: 'long' })))}</h1><p class="mut">${h(fmt(V.dag, { weekday: V.dag === vandaag() ? 'long' : undefined, day: 'numeric', month: 'long' }))}</p></div><button class="rond" data-act="instellingen" aria-label="Instellingen en back-up">${ic('tandwiel')}</button></header>${strook()}${weerKaart()}${dagOutfits()}${stylist()}`;
  beelden(scherm); ververs();
}
export function vraagStylist(t) { V.tekst = t.trim(); V.vraag = V.tekst ? leesVraag(V.tekst) : null; V.gezien = []; app.toon(); }

/* ---------- Plaats ---------- */
async function zetPlaats(p) { await put('settings', 'weer', { plaats: p, data: null }); V.fout = ''; await dicht(true); app.toon(); await ververs(true); }
function toonPlaats() {
  open('Waar ben je?', `<form id="plaatsform" class="zoek"><label>${ic('zoek')}<input id="plaatsnaam" autocomplete="address-level2" aria-label="Gemeente" placeholder="Bv. Gent"></label><button class="rond" aria-label="Zoeken">${ic('rechts')}</button></form><div id="plaatsen" class="lijst"></div><button class="knop" data-act="hier">Gebruik mijn locatie</button><p class="mut klein">Enkel de plaats, afgerond op ongeveer 10 km, gaat naar Open-Meteo. Niets over je kast.</p>`);
}
let gevonden = [];
export async function zoekPlaatsen(n) {
  if (n.trim().length < 2) return; $('#plaatsen').innerHTML = '<p class="mut">Zoeken…</p>';
  try { gevonden = await zoekPlaats(n.trim()); } catch { gevonden = []; if ($('#plaatsen')) $('#plaatsen').innerHTML = '<p class="fout">Zoeken lukte niet. Heb je internet?</p>'; return; }
  if ($('#plaatsen')) $('#plaatsen').innerHTML = gevonden.length ? gevonden.map((p, i) => `<button class="regel" data-act="plaats-kies" data-v="${i}"><span><b>${h(p.naam)}</b><small>${h(p.uitleg)}</small></span></button>`).join('') : '<p class="mut">Niets gevonden.</p>';
}

/* ---------- Stijlprofiel ---------- */
export function toonStijl() {
  const p = profiel(), y = blad.open ? blad.scrollTop : 0, g = (t, u, html) => `<fieldset class="veld"><legend>${t}</legend>${u ? `<p class="mut klein">${u}</p>` : ''}<div class="chips">${html}</div></fieldset>`, bol = k => `<i class="${k.naam === 'meerkleurig' ? 'bont' : ''}" style="background:${k.hex}"></i>`;
  open('Mijn stijl', `${g('Welke stijl zoek je?', 'Kies er één tot drie.', Object.entries(STIJLEN).map(([k, s]) => chipje('p-chip', 'stijlen', k, s.naam, p.stijlen.includes(k))).join(''))}
    ${p.stijlen.length ? `<p class="mut klein">${p.stijlen.map(s => `<b>${h(STIJLEN[s].naam)}:</b> ${h(STIJLEN[s].uitleg.toLowerCase())}`).join('<br>')}</p>` : ''}
    ${g('Wat wil je bereiken?', '', Object.entries(DOELEN).map(([k, t]) => chipje('p-chip', 'doelen', k, t, p.doelen.includes(k))).join(''))}
    ${g('Mijn kleurtype', 'Kleuren die bij je type passen, krijgen voorrang dicht bij je gezicht. Weet je het niet? Laat het dan leeg.', Object.entries(KLEURTYPES).map(([k, t]) => chipje('p-chip', 'kleurtype', k, t.naam, p.kleurtype === k)).join(''))}
    ${p.kleurtype ? `<div class="type"><b>${KLEURTYPES[p.kleurtype].uitleg}</b><div class="stalen">${KLEURTYPES[p.kleurtype].ja.map(k => `<span title="${k}" style="background:${KLEUR[k].hex}"></span>`).join('')}</div></div>` : ''}
    ${g('Mijn lievelingskleuren', `Kies er tot vijf (${p.graag.length}/5).`, KLEUREN.map(k => chipje('p-chip', 'graag', k.naam, hoofd(k.naam), p.graag.includes(k.naam), bol(k))).join(''))}
    ${g('Liever niet', '', KLEUREN.map(k => chipje('p-chip', 'liefstNiet', k.naam, hoofd(k.naam), p.liefstNiet.includes(k.naam), bol(k))).join(''))}
    ${g('Schoenen', '', chipje('p-chip', 'geenHakken', '1', 'Geen hakken voorstellen', p.geenHakken))}<div class="onder"><button class="knop hoofd breed" data-act="dicht">Klaar</button></div>`);
  blad.scrollTop = y;
}
export const acties = {
  dag: d => { V.dag = d.v; V.vast = d.v !== vandaag(); V.gezien = []; app.toon(); }, plaats: toonPlaats, 'weer-nu': () => ververs(true), stijl: toonStijl,
  gel: d => { V.gel = V.gel === d.v ? '' : d.v; if (V.vraag) V.vraag.gelegenheid = undefined; V.gezien = []; app.toon(); },
  'vraag-weg': () => vraagStylist(''), anders: () => { V.zaad++; V.gezien.push(...(V.laatst || [])); app.toon(); },
  'plaats-kies': d => zetPlaats(gevonden[+d.v]),
  hier: () => new Promise(r => { if (!navigator.geolocation) { toast('Je toestel geeft geen locatie door. Zoek je gemeente.'); return r(); } toast('Locatie zoeken…', null, null, 15000); navigator.geolocation.getCurrentPosition(p => r(veilig(zetPlaats)({ naam: 'Mijn omgeving', lat: rond(p.coords.latitude), lon: rond(p.coords.longitude) })), () => { toast('Locatie niet beschikbaar. Zoek je gemeente.'); r(); }, { timeout: 12000, maximumAge: 36e5 }); }),
  'p-chip': async d => {
    const p = profiel(), { g, v } = d;
    if (g === 'kleurtype') p.kleurtype = p.kleurtype === v ? '' : v; else if (g === 'geenHakken') p.geenHakken = !p.geenHakken;
    else { const max = { stijlen: 3, graag: 5 }[g]; if (!p[g].includes(v) && max && p[g].length >= max) return toast(`Je kan er ${max} kiezen. Tik er eerst één uit.`); p[g] = p[g].includes(v) ? p[g].filter(x => x !== v) : [...p[g], v]; const ander = { graag: 'liefstNiet', liefstNiet: 'graag' }[g]; if (ander) p[ander] = p[ander].filter(x => x !== v); }
    await put('settings', 'profiel', p); app.toon(); toonStijl();
  },
};
