/* Inpakken: reizen met outfits per dag en een paklijst, en de 3-3-3 Challenge */
import { S, put, putAlle, del } from './store.js';
import { soortInfo, seizoenVan, GELEGENHEDEN } from './stylist.js';
import { zoekPlaats, haalReisWeer, soortWeer } from './weer.js';
import { reisDagen, momentenVoor, volgorde, weerVan, vulReis, paklijst, staatErAl, maakCapsule, tienOutfits, rekenaar, capsuleScore, keuzes, DELEN, MAXDAGEN, dagNr, dagVan } from './koffer.js';
import { $, h, hoofd, ic, nieuwId, scherm, items, beeld, beelden, toast, veilig, open, dicht, blad, app, vandaag } from './hulp.js';
import { stylistOpties, profiel, hang, lookKaart } from './looks.js';
import { pop } from './minijij.js';
import { leegeKast, tafereel, tril, vier } from './plezier.js';
import { geefSticker } from './stickerboek.js';

const P = { deel: 'reis', reis: null, blad: 'outfits', caps: null, haalt: '', fout: '' };
const fmt = (k, o) => new Intl.DateTimeFormat('nl-BE', { timeZone: 'UTC', ...o }).format(dagNr(k) * 864e5), kort = k => fmt(k, { weekday: 'short', day: 'numeric', month: 'short' });
const GEL = { casual: 'Op stap', werk: 'Werk', feestelijk: 'Uit eten of feest', sport: 'Sport' }, meerv = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const periode = r => r.van === r.tot ? kort(r.van) : `${fmt(r.van, { day: 'numeric', month: r.van.slice(0, 7) === r.tot.slice(0, 7) ? undefined : 'short' }).replace(/\.$/, '')} – ${fmt(r.tot, { day: 'numeric', month: 'long' })}`;
const reizen = () => Object.values(S.reizen).sort((a, b) => a.van.localeCompare(b.van)), nu = () => S.reizen[P.reis], caps = () => S.capsules[P.caps];
const houdPlek = f => { const y = scrollY; f(); scrollTo(0, y); };
/* wat nu in de wasmand zit, is tegen je vertrek weer schoon */
const reisKast = r => r.van > vandaag() ? items().map(i => i.was === 'wasmand' ? { ...i, was: 'schoon' } : i) : items();
const basisOpties = () => ({ profiel: profiel(), paren: stylistOpties(vandaag()).paren });
/* alles netjes na elkaar bewaren, ook bij snelle tikken */
let rij = Promise.resolve();
const beurt = f => (...a) => { const p = rij.then(() => f(...a)); rij = p.catch(() => {}); return p; };
const pas = beurt(async (id, fn) => { const r = S.reizen[id]; if (!r) return; await put('reizen', id, { ...r, ...fn(r) }); });
const pasC = beurt(async (id, fn) => { const c = S.capsules[id]; if (!c) return; const w = fn(c); if (w) await put('capsules', id, { ...c, ...w }); });

const kop = u => `<header class="kop"><div><h1>Inpakken</h1><p class="mut">${u}</p></div></header><div class="seg deel">${[['reis', 'Kofferlijsten'], ['caps', '3-3-3 Challenge']].map(([k, t]) => `<button data-act="pak-deel" data-v="${k}" aria-pressed="${P.deel === k}">${t}</button>`).join('')}</div>`;
export const pakPlek = () => P.deel === 'caps' ? 'challenge' : P.reis && nu() ? 'reis-' + P.reis : '';
export const naarPak = s => { P.deel = s === 'challenge' ? 'caps' : 'reis'; if (P.deel === 'reis') P.reis = s.startsWith('reis-') && S.reizen[s.slice(5)] ? s.slice(5) : null; };
export function toonPak() {
  if (P.deel === 'caps') scherm.innerHTML = kop('9 stukken, 10 outfits') + capsHtml();
  else { if (P.reis && !nu()) P.reis = null; scherm.innerHTML = P.reis ? reisHtml(nu()) : kop('Slim inpakken, minder sleuren') + reizenHtml(); }
  app.adres(); beelden(scherm); if (P.deel === 'reis' && P.reis) weerVers(nu());
}

/* ---------- Overzicht van reizen ---------- */
const voortgang = r => { const l = paklijst(r, items()), k = [...l.kleren, ...l.rest], n = k.filter(x => (r.gepakt || {})[x.k]).length; return { n, tot: k.length, deel: k.length ? n / k.length : 0 }; };
const balkje = (v, naam) => `<span class="voortgang" role="progressbar" aria-label="${naam}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v * 100)}"><i style="width:${v * 100}%"></i></span>`;
function reizenHtml() {
  const l = reizen(), straks = l.filter(r => r.tot >= vandaag()), voorbij = l.filter(r => r.tot < vandaag()).reverse();
  if (!l.length && !items().length) return leegeKast('Waar ga je naartoe?', 'Voeg eerst je kleren toe. Daarna vertel je me wanneer en waarheen, en maak ik per dag een outfit en een paklijst.', 'koffer');
  if (!l.length) return `<section class="leeg">${tafereel('koffer')}<h2>Waar ga je naartoe?</h2><p class="mut">Vertel me wanneer en waarheen. Ik kijk naar het weer, stel per dag een outfit samen en maak een paklijst zonder dubbels.</p><button class="knop hoofd groot" data-act="reis-nieuw">Reis toevoegen</button></section>`;
  const kaart = r => { const v = voortgang(r), n = dagNr(r.van) - dagNr(vandaag()); return `<button class="reiskaart" data-act="reis" data-id="${h(r.id)}"><span class="koffertje">${ic('inpakken')}</span><span class="ptekst"><b>${h(r.naam)}</b><small>${h(periode(r))}${n > 0 ? ` · nog ${meerv(n, 'dag', 'dagen')}` : r.tot >= vandaag() ? ' · nu bezig' : ''}</small>${r.tot >= vandaag() ? balkje(v.deel, 'Ingepakt') : ''}</span>${ic('rechts')}</button>`; };
  return `<div class="lijst">${straks.map(kaart).join('')}</div><button class="knop hoofd breed deelknop" data-act="reis-nieuw">${ic('plus')}Reis toevoegen</button>${voorbij.length ? `<section class="blok"><h2>Voorbij</h2><div class="lijst">${voorbij.map(kaart).join('')}</div></section>` : ''}`;
}

/* ---------- Eén reis ---------- */
function weerRegel(r) {
  const l = reisDagen(r).map(d => weerVan(r, d)).filter(Boolean); if (P.haalt === r.id) return 'Weer ophalen…';
  if (!l.length) return P.fout === r.id ? 'Het weer is even niet bereikbaar, ik ga uit van het seizoen.' : r.plaats ? 'Nog geen weer bekend, ik ga uit van het seizoen.' : 'Geen plaats gekozen, ik ga uit van het seizoen.';
  const t = `${Math.min(...l.map(w => w.min))}° tot ${Math.max(...l.map(w => w.max))}°`, nat = l.filter(w => w.regen > 40).length, typ = l.filter(w => w.bron === 'typisch').length;
  return r.temp ? `${t}, zoals je zelf koos` : `${t}${nat ? `, kans op regen op ${meerv(nat, 'dag', 'dagen')}` : ', weinig regen'} · ${typ === l.length ? 'zoals het daar vorig jaar was' : typ ? 'deels voorspelling, deels zoals vorig jaar' : 'voorspelling'}`;
}
function reisHtml(r) {
  const l = paklijst(r, items()), v = voortgang(r), voorbij = r.tot < vandaag(), in1 = l.kleren.filter(x => (r.gepakt || {})[x.k]);
  return `<header class="kop reiskop"><button class="rond" data-act="reis" aria-label="Alle reizen">${ic('links')}</button><div><h1>${h(r.naam)}</h1><p class="mut">${h(periode(r))}</p></div><button class="rond" data-act="reis-pas" aria-label="Reis aanpassen">${ic('pen')}</button></header>
    <section class="koffer${v.deel === 1 ? ' vol' : ''}"><div class="valies"><div class="inhoud">${in1.length ? in1.slice(-12).map(x => `<span>${beeld(x.i)}</span>`).join('') : '<p>Tik in de paklijst aan wat al in je koffer zit.</p>'}</div></div>
      <div class="kop2"><b class="telling">${v.deel === 1 ? 'Alles zit erin!' : !voorbij && v.n && v.tot - v.n <= 5 ? `Bijna klaar, nog ${v.tot - v.n}` : `${v.n} van ${v.tot} ingepakt`}</b><span class="mut klein">${meerv(l.kleren.length, 'kledingstuk', 'kledingstukken')}</span></div>${balkje(v.deel, 'Ingepakt')}<p class="klein mut">${h(weerRegel(r))}${r.plaats && !r.temp && r.weer ? ' · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>' : ''}</p>${r.plaats && r.plaats.uitleg ? `<p class="klein mut">${h([...new Set([r.plaats.naam, ...r.plaats.uitleg.split(', ')])].join(', '))}</p>` : ''}</section>
    ${oudPlan(r) ? '<div class="balk"><span>Er is nieuwer weer dan toen ik je outfits koos.</span><button class="knop" data-act="reis-opnieuw">Outfits bijwerken</button></div>' : ''}
    ${voorbij ? `<div class="balk"><span>Welkom terug! ${meerv(reisDagen(r).length, 'dag', 'dagen')} met ${meerv(l.kleren.length, 'kledingstuk', 'kledingstukken')}. Alles in één keer in de was?</span><button class="knop" data-act="reis-was">In de was</button></div>` : ''}
    <div class="seg deel">${[['outfits', 'Outfits'], ['lijst', 'Paklijst']].map(([k, t]) => `<button data-act="reis-blad" data-v="${k}" aria-pressed="${P.blad === k}">${t}</button>`).join('')}</div>
    ${P.blad === 'lijst' ? lijstHtml(r, l) : outfitsHtml(r)}`;
}
/* enkel melden als het echt verschil maakt */
function oudPlan(r) {
  if (r.temp || !r.planWeer || !r.weer || r.tot < vandaag()) return false;
  return reisDagen(r).some(d => { const a = r.planWeer[d], b = r.weer.dagen[d]; return b && (!a || Math.abs(a[0] - b.voelt) >= 5 || a[1] !== b.regen > 40); });
}
const planWeer = r => Object.fromEntries(reisDagen(r).map(d => [d, weerVan(r, d)]).filter(x => x[1]).map(([d, w]) => [d, [w.voelt, w.regen > 40]]));
function outfitsHtml(r) {
  const dagen = reisDagen(r);
  return `<div class="reisdagen">${dagen.map(dag => { const w = weerVan(r, dag), l = r.momenten.filter(m => m.dag === dag); return `<section class="reisdag"><div class="dagkop"><h2>${h(hoofd(fmt(dag, { weekday: 'long', day: 'numeric', month: 'short' })))}</h2>${w ? `<span class="mut klein">${ic(soortWeer(w.code)[0])}${w.min}° / ${w.max}°</span>` : ''}</div>
      ${l.map(m => { const ids = m.itemIds.filter(id => S.items[id]); return `<button class="moment" data-act="moment" data-id="${h(m.id)}"><span class="mpop">${ids.length ? pop(ids, {}) : ic('kast')}</span><span class="mtekst"><b>${GEL[m.gel]}</b>${ids.length ? `<span class="mstickers">${ids.map(id => beeld(S.items[id])).join('')}</span>` : '<small>Hiervoor vind ik niets passends in je kast. Tik om zelf te kiezen.</small>'}</span></button>`; }).join('')}<button class="mini" data-act="moment-bij" data-dag="${dag}">${ic('plus')}Extra moment</button></section>`; }).join('')}</div>
    <div class="rij deelknop"><button class="knop" data-act="reis-opnieuw" data-anders="1">${ic('dobbel')}Nieuwe outfits</button>${r.tot >= vandaag() ? '<button class="knop hoofd" data-act="reis-plan">Zet in mijn planning</button>' : ''}</div>`;
}
function lijstHtml(r, l) {
  const g = r.gepakt || {}, vak = (k, tekst, klein, b = '', weg = '') => `<div class="pakrij${g[k] ? ' in' : ''}"><button role="checkbox" aria-checked="${!!g[k]}" data-act="pak" data-k="${h(k)}"><i>${ic('vink')}</i>${b}<span><b>${h(tekst)}</b>${klein ? `<small>${h(klein)}</small>` : ''}</span></button>${weg}</div>`;
  const wegKnop = k => `<button class="wegje" data-act="pak-weg" data-k="${h(k)}" aria-label="Van de lijst halen">${ic('sluit')}</button>`, groepen = [...new Set(l.rest.map(x => x.groep))];
  return `<form id="pakform" class="zoek"><label><input id="pakbij" name="pakbij" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="Iets toevoegen" placeholder="Nog iets? Bv. zwembril…"></label><button class="rond" aria-label="Toevoegen">${ic('plus')}</button></form>
    <section class="pakgroep"><div class="kop2"><h2>Kleren</h2><button class="knop klein" data-act="pak-kleren">Stuk toevoegen</button></div>${l.kleren.map(x => vak(x.k, x.i.naam, [x.keer > 1 ? `voor ${x.keer} outfits` : x.keer ? '' : 'extra', x.i.was === 'wasmand' && r.tot >= vandaag() ? 'nog wassen' : ''].filter(Boolean).join(' · '), beeld(x.i), x.keer ? '' : wegKnop(x.k))).join('') || '<p class="mut">Nog geen kleren gekozen.</p>'}</section>
    ${groepen.map(n => `<section class="pakgroep"><h2>${n}</h2>${l.rest.filter(x => x.groep === n).map(x => vak(x.k, x.tekst, x.uitleg, '', wegKnop(x.k))).join('')}</section>`).join('')}
    ${(r.weg || []).length ? '<button class="knop breed" data-act="pak-terug">Weggehaalde regels terugzetten</button>' : ''}`;
}

/* ---------- Weer en plannen ---------- */
async function weerVers(r, nu1) {
  if (!r.plaats || r.temp || r.tot < vandaag() || P.haalt) return; if (!nu1 && (r.weer && Date.now() - r.weer.op < 6 * 36e5 || P.fout === r.id && Date.now() - P.foutOp < 6e4)) return;
  P.haalt = r.id;
  try { const weer = await haalReisWeer(r.plaats, r.van, r.tot, vandaag()); P.fout = ''; await pas(r.id, x => x.plaats && x.plaats.lat === r.plaats.lat && x.van === r.van && x.tot === r.tot ? { weer: { ...weer, dagen: { ...(x.weer || {}).dagen, ...weer.dagen } } } : {}); }
  catch { P.fout = r.id; P.foutOp = Date.now(); }
  P.haalt = ''; if (!nu1 && app.tab() === 'inpakken' && P.reis === r.id && P.deel === 'reis' && !(document.activeElement && document.activeElement.id === 'pakbij')) houdPlek(toonPak);
}
const vul = (r, zaad = 0) => vulReis(reisKast(r), r, basisOpties(), zaad);
let F = null;
function reisForm(r) {
  const morgen = dagVan(dagNr(vandaag()) + 1);
  F = r ? structuredClone(r) : { id: null, naam: '', plaats: null, van: morgen, tot: dagVan(dagNr(morgen) + 3), doen: ['casual'], bagage: 'koffer', temp: '' };
  const c = (g, v, t, aan) => `<button type="button" class="chip" data-rg="${g}" data-v="${v}" aria-pressed="${aan}">${t}</button>`;
  open(r ? 'Reis aanpassen' : 'Nieuwe reis', `<form id="reisform" class="bin" style="padding:0" novalidate><label class="veld"><span>Waarheen?</span><input id="rplaats" name="rplaats" spellcheck="false" maxlength="60" autocomplete="off" placeholder="Bv. Barcelona…" value="${h(r ? (r.plaats ? r.plaats.naam : r.naam) : '')}"></label><div id="rplaatsen" class="chips" aria-live="polite"></div>
    <div class="twee"><label class="veld"><span>Van</span><input id="rvan" name="rvan" autocomplete="off" type="date" value="${F.van}"></label><label class="veld"><span>Tot en met</span><input id="rtot" name="rtot" autocomplete="off" type="date" value="${F.tot}"></label></div><p id="rfout" class="fout" role="alert"></p>
    <fieldset class="veld"><legend>Wat ga je doen?</legend><div class="chips">${[['werk', 'Werken'], ['feestelijk', 'Uit eten of feest'], ['sport', 'Sporten'], ['zwemmen', 'Zwemmen']].map(([v, t]) => c('doen', v, t, F.doen.includes(v))).join('')}</div></fieldset>
    <fieldset class="veld"><legend>Bagage</legend><div class="chips">${[['hand', 'Enkel handbagage'], ['koffer', 'Grote koffer']].map(([v, t]) => c('bagage', v, t, F.bagage === v)).join('')}</div></fieldset>
    <fieldset class="veld"><legend>Weer</legend><div class="chips">${[['', 'Zoek zelf op'], ['warm', 'Warm'], ['zacht', 'Zacht'], ['koud', 'Koud']].map(([v, t]) => c('temp', v, t, (F.temp || '') === v)).join('')}</div></fieldset>
    <label class="veld"><span>Naam <span class="mut klein">(mag leeg blijven)</span></span><input id="rnaam" name="rnaam" maxlength="40" autocomplete="off" value="${h(r && r.eigenNaam ? r.naam : '')}"></label>
    <button class="knop hoofd" id="rok">${r ? 'Bewaren' : 'Stel mijn koffer samen'}</button>${r ? '<button type="button" class="knop rood" data-act="reis-weg">Reis verwijderen</button>' : ''}<p class="mut klein">Enkel de plaats, afgerond op ongeveer 10 km, en je reisdata gaan naar Open-Meteo.</p></form>`);
  blad.querySelectorAll('[data-rg]').forEach(b => { b.onclick = () => { const { rg, v } = b.dataset; if (rg === 'doen') F.doen = F.doen.includes(v) ? F.doen.filter(x => x !== v) : [...F.doen, v]; else F[rg] = v; blad.querySelectorAll(`[data-rg=${rg}]`).forEach(x => x.setAttribute('aria-pressed', rg === 'doen' ? F.doen.includes(x.dataset.v) : x.dataset.v === (F[rg] || ''))); }; });
  let t, zoekt = 0; $('#rplaats').oninput = e => { F.plaats = null; clearTimeout(t); const v = e.target.value.trim(), z = ++zoekt; $('#rplaatsen').innerHTML = ''; if (v.length < 3) return; t = setTimeout(async () => { const l = await zoekPlaats(v).catch(() => []); if (z !== zoekt || !$('#rplaatsen') || F.plaats) return; $('#rplaatsen').innerHTML = l.slice(0, 5).map((p, n) => `<button type="button" class="chip" data-n="${n}">${h(p.naam)}<small class="mut">${h(p.uitleg)}</small></button>`).join('');
    blad.querySelectorAll('#rplaatsen [data-n]').forEach(b => { b.onclick = () => { F.plaats = l[+b.dataset.n]; $('#rplaats').value = F.plaats.naam; blad.querySelectorAll('#rplaatsen [data-n]').forEach(x => { if (x !== b) x.remove(); }); b.setAttribute('aria-pressed', true); }; }); }, 450); };
  $('#rvan').onchange = e => { const o = F.van, v = e.target.value; if (!v) return; const n = dagNr(F.tot) - dagNr(o); F.van = v; F.tot = dagVan(dagNr(v) + Math.max(0, n)); $('#rtot').value = F.tot; }; $('#rtot').onchange = e => { if (e.target.value) F.tot = e.target.value; };
  /* een fout over de datums verdwijnt zodra ze kloppen */
  blad.querySelectorAll('#rvan,#rtot').forEach(x => x.addEventListener('change', () => { const a = $('#rvan').value, b = $('#rtot').value; if (a && b && b >= a && b >= vandaag() && dagNr(b) - dagNr(a) < MAXDAGEN) { $('#rfout').textContent = ''; blad.querySelectorAll('#rvan,#rtot').forEach(y => { y.removeAttribute('aria-invalid'); y.removeAttribute('aria-describedby'); }); } }));
}
export const bewaarReis = beurt(async () => {
  const knop = $('#rok'), fout = (t, veld) => { $('#rfout').textContent = t; for (const v of ['rvan', 'rtot']) { const e = $('#' + v); if (t && v === (veld || 'rtot')) { e.setAttribute('aria-invalid', true); e.setAttribute('aria-describedby', 'rfout'); e.focus(); } else e.removeAttribute('aria-invalid'); } }; if (!knop || knop.disabled) return; const tekst = $('#rplaats').value.trim(), eigen = $('#rnaam').value.trim(), oud = F.id && S.reizen[F.id];
  F.van = $('#rvan').value; F.tot = $('#rtot').value; if (!F.van || !F.tot) return fout('Kies een begin- en einddatum.', F.van ? 'rtot' : 'rvan'); if (F.tot < F.van) return fout('De einddatum ligt vóór de begindatum.'); if (dagNr(F.tot) - dagNr(F.van) >= MAXDAGEN) return fout(`Ik plan hoogstens ${MAXDAGEN} dagen. Splits je reis in twee.`);
  if (!oud && F.tot < vandaag()) return fout('Deze reis is al voorbij.');
  fout(''); knop.disabled = true; knop.textContent = 'Even inpakken…'; const f = F, plek = p => p ? `${p.lat},${p.lon}` : '';
  try {
    /* plaats getypt maar geen voorstel aangetikt: neem ze enkel over als de naam klopt */
    if (!f.plaats && tekst.length > 1) f.plaats = (await zoekPlaats(tekst).catch(() => [])).find(p => p.naam.toLowerCase() === tekst.toLowerCase()) || null;
    const zelfde = oud && plek(oud.plaats) === plek(f.plaats) && (oud.temp || '') === (f.temp || ''), r = { eigen: [], weg: [], gepakt: {}, extra: [], gemaakt: vandaag(), ...(oud || {}), id: f.id || nieuwId(), naam: eigen || (f.plaats ? f.plaats.naam : tekst) || 'Mijn reis', eigenNaam: !!eigen, plaats: f.plaats, van: f.van, tot: f.tot, doen: [...new Set(['casual', ...f.doen])], bagage: f.bagage, temp: f.temp || '' };
    if (!zelfde) r.weer = null;
    if (r.plaats && !r.temp && r.tot >= vandaag() && !(zelfde && r.van === oud.van && r.tot === oud.tot && r.weer)) r.weer = await haalReisWeer(r.plaats, r.van, r.tot, vandaag()).catch(() => { P.fout = r.id; P.foutOp = Date.now(); return null; });
    r.momenten = momentenVoor(r, zelfde ? oud.momenten : []); r.momenten = vul(r); r.planWeer = planWeer(r);
    await put('reizen', r.id, r); P.reis = r.id; P.deel = 'reis'; if (!oud) P.blad = 'outfits'; await dicht(true); app.toon(); scrollTo(0, 0);
    if (!oud) toast(r.momenten.some(m => m.itemIds.length) ? 'Je koffer staat klaar' : 'Ik vind nog geen outfits. Hang eerst wat meer kleren in je kast.', null, null, 4000);
  } finally { if (knop.isConnected) { knop.disabled = false; knop.textContent = oud ? 'Bewaren' : 'Stel mijn koffer samen'; } }
});
function toonMoment(id) {
  const r = nu(), m = r && r.momenten.find(m => m.id === id); if (!m) return; const ids = m.itemIds.filter(x => S.items[x]), looks = Object.values(S.looks).length;
  open(`${GEL[m.gel]} · ${kort(m.dag)}`, `${ids.length ? `<div class="paskamer los">${pop(ids, {})}</div>` : ''}<fieldset class="veld"><legend>Waarvoor?</legend><div class="chips">${GELEGENHEDEN.map(g => `<button class="chip" data-act="moment-gel" data-id="${h(id)}" data-v="${g}" aria-pressed="${g === m.gel}">${GEL[g] || hoofd(g)}</button>`).join('')}</div></fieldset>
    <div class="lijst">${ids.map(x => `<div class="regel"><button class="regel vol" data-act="open" data-id="${h(x)}">${beeld(S.items[x])}<span><b>${h(S.items[x].naam)}</b></span></button><button class="mini" data-act="moment-wissel" data-id="${h(id)}" data-item="${h(x)}">Wissel</button><button class="wegje" data-act="moment-min" data-id="${h(id)}" data-item="${h(x)}" aria-label="${h(S.items[x].naam)} weghalen">${ic('sluit')}</button></div>`).join('')}</div>
    <div class="rij"><button class="knop hoofd" data-act="moment-anders" data-id="${h(id)}">${ic('dobbel')}Andere outfit</button><button class="knop" data-act="moment-wissel" data-id="${h(id)}">Stuk toevoegen</button>${looks ? `<button class="knop" data-act="moment-looks" data-id="${h(id)}">Uit mijn outfits</button>` : ''}</div><button class="knop rood" data-act="moment-weg" data-id="${h(id)}">Moment verwijderen</button>`);
}
/* kiezen uit je eigen kast; vooraan wat al mee is */
function kiezer(titel, cats, inKoffer, actie, extra) {
  const l = items().filter(i => !i.gearchiveerd && (!cats || cats.includes(i.categorie))).sort((a, b) => inKoffer.has(b.id) - inKoffer.has(a.id) || !!b.favoriet - !!a.favoriet || b.id.localeCompare(a.id));
  open(titel, l.length ? `<div class="kiesrooster">${l.map(i => `<button data-act="${actie}" ${extra} data-kies="${h(i.id)}">${beeld(i, inKoffer.has(i.id) ? 'Gaat al mee' : i.was === 'wasmand' ? 'In de was' : '')}<small>${h(i.naam)}</small></button>`).join('')}</div>` : '<p class="mut">Hier hangt nog niets van in je kast.</p>');
}
const mee = r => new Set(r.momenten.flatMap(m => m.itemIds).concat(r.extra || []));
/* past het bij de rest? een kleedje vervangt boven- en onderstuk, en omgekeerd */
function metStuk(ids, nieuw, oud) {
  const i = S.items[nieuw], groep = x => { const y = S.items[x]; return soortInfo(y).laag ? 'laag' : y.categorie; }, g = groep(nieuw); let l = ids.filter(x => x !== oud && x !== nieuw && S.items[x] && (groep(x) !== g || g === 'accessoire'));
  if (i.categorie === 'kleedje') l = l.filter(x => !['bovenstuk', 'onderstuk'].includes(groep(x))); else if (['bovenstuk', 'onderstuk'].includes(g)) l = l.filter(x => groep(x) !== 'kleedje'); return [...l, nieuw];
}

/* ---------- 3-3-3 Challenge ---------- */
const capsIds = c => [...c.top, ...c.onder, ...c.schoen], bestaat = c => capsIds(c).every(id => S.items[id]);
const capsOpties = () => ({ ...basisOpties(), seizoen: seizoenVan() });
function capsHtml() {
  const l = Object.values(S.capsules).sort((a, b) => b.id.localeCompare(a.id)); if (!P.caps || !S.capsules[P.caps]) P.caps = l[0] ? l[0].id : null; const c = caps();
  if (!c && !items().length) return leegeKast('9 stukken, 10 outfits', 'Voeg eerst je kleren toe. Je hebt minstens 3 bovenstukken, 3 broeken of rokken en 3 paar schoenen nodig.');
  if (!c) return `<section class="leeg">${tafereel('rek')}<h2>9 stukken, 10 outfits</h2><p class="mut">Kies 3 bovenstukken, 3 broeken of rokken en 3 paar schoenen. Draag twee weken lang enkel daaruit en ontdek hoeveel je ermee kan. Jassen, laagjes en accessoires mogen altijd.</p><button class="knop hoofd groot" data-act="caps-nieuw">Kies mijn 9 stukken</button></section>`;
  const klaar = c.outfits.filter(o => o.dag).length, vrij = !klaar, weg = !bestaat(c), nuNr = c.outfits.findIndex(o => !o.dag), alVandaag = c.outfits.some(o => o.dag === vandaag());
  return `<section class="kaart capskaart"><div class="kop2"><h2>${klaar === c.outfits.length ? 'Gelukt!' : klaar ? `${klaar} van ${c.outfits.length} gedragen` : 'Jouw 9 stukken'}</h2>${vrij ? `<button class="knop klein" data-act="caps-anders">${ic('dobbel')}Andere stukken</button>` : ''}</div>
      <div class="capsbollen" aria-hidden="true">${c.outfits.map(o => `<i${o.dag ? ' class="vol"' : ''}>${o.dag ? ic('vink') : ''}</i>`).join('')}</div>
      ${klaar === c.outfits.length ? `<p>Tien outfits uit negen stukken. Je kast kan dus meer dan je denkt!</p><button class="knop hoofd" data-act="caps-nieuw">Nieuwe challenge</button>` : ''}${weg ? '<p class="let">Een van deze stukken hangt niet meer in je kast. Tik op de lege plek en kies een ander.</p>' : ''}
      ${Object.entries(DELEN).map(([d, [cat, t]]) => `<div><p class="klein"><b>${hoofd(t)}</b></p><div class="drie">${c[d].map((id, n) => { const i = S.items[id], v = (c.vast || []).includes(id); return `<button data-act="caps-stuk" data-d="${d}" data-n="${n}" aria-label="${i ? h(i.naam) : 'Lege plek'}${v ? ', vastgezet' : ''}">${i ? beeld(i) : `<span class="beeld gemis">${ic(cat)}</span>`}${v ? `<i class="vastje">${ic('slot')}</i>` : ''}</button>`; }).join('')}</div></div>`).join('')}${vrij ? '<p class="mut klein">Tik op een stuk om het vast te zetten of te wisselen.</p>' : ''}</section>
    <section class="blok"><h2>10 outfits</h2><div class="capsoutfits">${c.outfits.map((o, n) => { const ids = o.ids.filter(id => S.items[id]), x = h(ids.join()); return `<article class="capsoutfit${o.dag ? ' klaar' : ''}${n === nuNr && !alVandaag ? ' nu' : ''}"><span class="nr">${n + 1}</span><button data-act="pas" data-ids="${x}" data-dag="${vandaag()}" aria-label="Outfit ${n + 1} passen">${pop(ids, {})}</button><div class="mstickers">${ids.map(id => beeld(S.items[id])).join('')}</div><button class="knop smal${o.dag ? ' aan' : n === nuNr && !alVandaag ? ' hoofd' : ''}" data-act="caps-draag" data-n="${n}" aria-pressed="${!!o.dag}">${o.dag ? ic('vink') + kort(o.dag) : 'Dit draag ik vandaag'}</button></article>`; }).join('')}</div></section>
    <section class="blok">${l.length > 1 ? `<h2>Mijn challenges</h2><div class="chips">${l.map(x => `<button class="chip" data-act="caps-kies" data-id="${h(x.id)}" aria-pressed="${x.id === c.id}">${h(fmt(x.gemaakt, { day: 'numeric', month: 'short', year: 'numeric' }))} · ${x.outfits.filter(o => o.dag).length}/${x.outfits.length}</button>`).join('')}</div>` : ''}<div class="rij"><button class="knop" data-act="caps-nieuw">Nieuwe challenge</button><button class="knop smal rood" data-act="caps-weg">Verwijderen</button></div></section>`;
}
const naarOutfits = (nieuw, oud = []) => [...oud.filter(o => o.dag), ...nieuw.map(ids => ({ ids, dag: null }))];
const mistTekst = m => m.map(x => `${3 - x.heb} ${{ top: x.heb === 2 ? 'bovenstuk' : 'bovenstukken', onder: x.heb === 2 ? 'broek of rok' : 'broeken of rokken', schoen: 'paar schoenen' }[x.deel]}`).join(' en ');
function capsStuk(d, n) {
  const c = caps(), id = c[d][n], i = S.items[id], kast = items(), score = rekenaar(kast, capsOpties()), ken = S.items, vast = (c.vast || []).includes(id), andere = capsIds(c).filter(x => x !== id).every(x => S.items[x]);
  const l = keuzes(kast, seizoenVan(), d).filter(x => !c[d].includes(x.id)).map(x => ({ x, s: andere ? capsuleScore({ ...c, [d]: c[d].map((y, m) => m === n ? x.id : y) }, score, ken) : 0 })).sort((a, b) => b.s - a.s).slice(0, 18);
  open(i ? i.naam : 'Kies een stuk', `${i ? `<div class="rij"><button class="knop${vast ? ' aan' : ''}" data-act="caps-vast" data-id="${h(id)}" aria-pressed="${vast}">${ic(vast ? 'slot' : 'slotopen')}${vast ? 'Staat vast' : 'Zet vast'}</button><button class="knop" data-act="open" data-id="${h(id)}">Stuk bekijken</button></div>` : ''}<h3>Wissel voor</h3>${l.length ? `<div class="kiesrooster">${l.map(({ x }) => `<button data-act="caps-wissel" data-d="${d}" data-n="${n}" data-kies="${h(x.id)}">${beeld(x, x.was === 'wasmand' ? 'In de was' : '')}<small>${h(x.naam)}</small></button>`).join('')}</div>` : '<p class="mut">Er hangt niets anders voor dit seizoen in je kast.</p>'}`);
}

const opnieuwOpen = id => { app.toon(); toonMoment(id); };
export const pakSubmit = beurt(async () => {
  const inp = $('#pakbij'), t = inp.value.trim(), r = nu(); if (!t || !r) return; const al = staatErAl(r, items(), t); if (al) return toast(`“${al}” staat er al op`);
  await put('reizen', r.id, { ...r, eigen: [...(r.eigen || []), { id: nieuwId(), tekst: hoofd(t) }] }); houdPlek(toonPak); $('#pakbij').focus({ preventScroll: true }); toast(`${hoofd(t)} staat op je lijst`, null, null, 1600);
});
export const acties = {
  'pak-deel': d => { P.deel = d.v; toonPak(); scrollTo(0, 0); }, reis: d => { P.reis = d.id || null; toonPak(); scrollTo(0, 0); }, 'reis-nieuw': () => reisForm(), 'reis-pas': () => reisForm(nu()), 'reis-blad': d => { P.blad = d.v; houdPlek(toonPak); },
  'reis-weg': async () => { const r = nu(); await del('reizen', r.id); P.reis = null; await dicht(true); app.toon(); toast(`${r.naam} verwijderd`, 'Ongedaan maken', veilig(async () => { await put('reizen', r.id, r); P.reis = r.id; app.toon(); })); },
  'reis-opnieuw': async d => { const r = nu(), oud = r.momenten; const m = momentenLeeg(r, !!d.anders); await pas(r.id, x => { const y = { ...x, momenten: m }; return { momenten: vul(y, d.anders ? Date.now() % 1e4 : 0), planWeer: planWeer(x) }; }); houdPlek(toonPak); toast('Nieuwe outfits gekozen', 'Ongedaan maken', veilig(async () => { await pas(r.id, () => ({ momenten: oud })); houdPlek(toonPak); })); },
  'reis-plan': async () => { const r = nu(), l = r.momenten.filter(m => m.itemIds.length && m.dag >= vandaag()); for (const m of l) await hang(m.dag, m.itemIds.filter(id => S.items[id]), null, false); toast(`${meerv(l.length, 'outfit ligt', 'outfits liggen')} klaar bij Vandaag`, null, null, 4000); },
  'reis-was': async () => { const l = [...mee(nu())].map(id => S.items[id]).filter(i => i && i.was !== 'wasmand' && ['bovenstuk', 'onderstuk', 'kleedje'].includes(i.categorie)); if (!l.length) return toast('Alles zit al in de wasmand'); const zet = w => putAlle('items', l.filter(i => S.items[i.id]).map(i => [i.id, { ...S.items[i.id], was: w }])); await zet('wasmand'); app.toon(); toast(`${meerv(l.length, 'stuk', 'stuks')} in de wasmand`, 'Ongedaan maken', veilig(async () => { await zet('schoon'); app.toon(); })); },
  moment: d => toonMoment(d.id),
  'moment-bij': d => open(`Extra moment · ${kort(d.dag)}`, `<p class="mut">Waarvoor heb je nog een outfit nodig?</p>${GELEGENHEDEN.map(g => `<button class="knop" data-act="moment-maak" data-dag="${d.dag}" data-v="${g}">${GEL[g] || hoofd(g)}</button>`).join('')}`),
  'moment-maak': async d => { const id = nieuwId(); await pas(P.reis, r => { const y = { ...r, momenten: volgorde([...r.momenten, { id, dag: d.dag, gel: d.v, itemIds: [], zelf: true }]) }; return { momenten: vul(y) }; }); opnieuwOpen(id); },
  'moment-gel': async d => { await pas(P.reis, r => { const y = { ...r, momenten: volgorde(r.momenten.map(m => m.id === d.id ? { ...m, gel: d.v, itemIds: [], niet: [], zelf: true } : m)) }; return { momenten: vul(y) }; }); opnieuwOpen(d.id); },
  'moment-anders': async d => { await pas(P.reis, r => { const y = { ...r, momenten: r.momenten.map(m => m.id === d.id ? { ...m, itemIds: [], niet: [...(m.niet || []), [...m.itemIds].sort().join()].slice(-12) } : m) }; return { momenten: vul(y, Date.now() % 1e4) }; }); opnieuwOpen(d.id); },
  'moment-min': async d => { await pas(P.reis, r => ({ momenten: r.momenten.map(m => m.id === d.id ? { ...m, itemIds: m.itemIds.filter(x => x !== d.item) } : m) })); opnieuwOpen(d.id); },
  'moment-weg': async d => { const oud = nu().momenten, id = P.reis; await pas(id, r => ({ momenten: r.momenten.filter(m => m.id !== d.id) })); await dicht(true); houdPlek(toonPak); toast('Moment verwijderd', 'Ongedaan maken', veilig(async () => { await pas(id, () => ({ momenten: oud })); houdPlek(toonPak); })); },
  'moment-wissel': d => { const i = S.items[d.item]; kiezer(i ? `In plaats van ${i.naam}` : 'Stuk toevoegen', i ? (['bovenstuk', 'onderstuk', 'kleedje'].includes(i.categorie) ? [i.categorie, 'kleedje'] : [i.categorie]) : null, mee(nu()), 'moment-kies', `data-id="${h(d.id)}" data-oud="${h(d.item || '')}"`); },
  'moment-kies': async d => { await pas(P.reis, r => ({ momenten: r.momenten.map(m => m.id === d.id ? { ...m, itemIds: metStuk(m.itemIds, d.kies, d.oud) } : m) })); opnieuwOpen(d.id); },
  'moment-looks': d => open('Kies een outfit', `<div class="rooster kieslooks">${Object.values(S.looks).sort((a, b) => b.id.localeCompare(a.id)).map(l => lookKaart(l).replace('data-act="look"', `data-act="moment-look" data-moment="${h(d.id)}"`)).join('')}</div>`),
  'moment-look': async d => { const ids = S.looks[d.id].stukken.map(s => s.itemId).filter(x => S.items[x]); await pas(P.reis, r => ({ momenten: r.momenten.map(m => m.id === d.moment ? { ...m, itemIds: ids } : m) })); opnieuwOpen(d.moment); },
  pak: async (d, b) => { const aan = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', aan); await pas(P.reis, r => ({ gepakt: { ...(r.gepakt || {}), [d.k]: aan } })); const v = voortgang(nu()); houdPlek(toonPak); const n = scherm.querySelector(`[data-k="${CSS.escape(d.k)}"]`); if (n) n.focus({ preventScroll: true }); if (aan) tril(v.deel === 1 ? 'roffel' : 'tik'); if (aan && v.deel === 1) geefSticker('koffer'); if (aan && v.deel === 1) toast('Alles zit erin. Goede reis!', null, null, 4000); },
  'pak-weg': async d => { const [s, id] = [d.k.slice(0, 1), d.k.slice(2)], oud = nu(); await pas(P.reis, r => s === 'e' ? { eigen: r.eigen.filter(e => e.id !== id) } : s === 'i' ? { extra: (r.extra || []).filter(x => x !== id) } : { weg: [...(r.weg || []), d.k] }); houdPlek(toonPak); toast('Van je lijst gehaald', 'Ongedaan maken', veilig(async () => { await pas(oud.id, () => ({ eigen: oud.eigen, extra: oud.extra, weg: oud.weg })); houdPlek(toonPak); })); },
  'pak-terug': async () => { await pas(P.reis, () => ({ weg: [] })); houdPlek(toonPak); }, 'pak-kleren': () => kiezer('Extra stuk meenemen', null, mee(nu()), 'pak-extra', ''),
  'pak-extra': async d => { if (mee(nu()).has(d.kies)) return toast('Dat gaat al mee'); await pas(P.reis, r => ({ extra: [...(r.extra || []), d.kies] })); await dicht(true); houdPlek(toonPak); toast(`${S.items[d.kies].naam} gaat mee`); },
  'caps-nieuw': async () => { const c = maakCapsule(items(), capsOpties(), { zaad: Date.now() % 1e6 + 1 }); if (c.mist) return toast(`Je mist nog ${mistTekst(c.mist)} voor deze challenge.`, null, null, 6000); const id = nieuwId(); await put('capsules', id, { id, top: c.top, onder: c.onder, schoen: c.schoen, vast: [], outfits: naarOutfits(c.outfits), gemaakt: vandaag() }); P.caps = id; toonPak(); scrollTo(0, 0); },
  'caps-anders': async () => { await pasC(P.caps, o => { const c = maakCapsule(items(), capsOpties(), { vast: (o.vast || []).filter(id => S.items[id]), zaad: Date.now() % 1e6 + 1 }); return c.mist ? null : { top: c.top, onder: c.onder, schoen: c.schoen, outfits: naarOutfits(c.outfits) }; }); houdPlek(toonPak); },
  'caps-stuk': d => capsStuk(d.d, +d.n), 'caps-kies': d => { P.caps = d.id; toonPak(); scrollTo(0, 0); },
  'caps-vast': async d => { await pasC(P.caps, c => ({ vast: (c.vast || []).includes(d.id) ? c.vast.filter(x => x !== d.id) : [...(c.vast || []), d.id] })); await dicht(true); houdPlek(toonPak); },
  'caps-wissel': async d => { await pasC(P.caps, c => { const n = { top: c.top, onder: c.onder, schoen: c.schoen, [d.d]: c[d.d].map((x, i) => i === +d.n ? d.kies : x) }, vast = c.outfits.filter(o => o.dag); return { ...n, vast: (c.vast || []).filter(id => capsIds(n).includes(id)), outfits: bestaat(n) ? naarOutfits(tienOutfits(n, rekenaar(items(), capsOpties()), vast.map(o => o.ids)), vast) : c.outfits }; }); await dicht(true); houdPlek(toonPak); },
  'caps-draag': async d => {
    const o = caps().outfits[+d.n], ids = o.ids.filter(id => S.items[id]), k = ids.slice().sort().join();
    if (o.dag) { const dag = S.dagen[o.dag]; if (dag) await put('dagen', o.dag, { ...dag, outfits: dag.outfits.filter(x => [...x.itemIds].sort().join() !== k) }); await pasC(P.caps, c => ({ outfits: c.outfits.map((x, i) => i === +d.n ? { ...x, dag: null } : x) })); app.toon(); return; }
    if (ids.length < 3) return toast('Een stuk van deze outfit hangt niet meer in je kast. Wissel het eerst.'); const y = scrollY; await hang(vandaag(), ids, null, true); await pasC(P.caps, c => ({ outfits: c.outfits.map((x, i) => i === +d.n ? { ...x, dag: vandaag() } : x) })); app.toon(); scrollTo(0, y); vier(); geefSticker('tien'); toast(caps().outfits.every(x => x.dag) ? 'Tien op tien, wat een prestatie!' : 'Genoteerd bij Vandaag', null, null, 3500);
  },
  'caps-weg': async () => { const c = caps(); await del('capsules', c.id); P.caps = null; toonPak(); toast('Challenge verwijderd', 'Ongedaan maken', veilig(async () => { await put('capsules', c.id, c); P.caps = c.id; toonPak(); })); },
};
/* leegmaken om opnieuw te vullen; bij "alles anders" onthouden wat je net zag */
const momentenLeeg = (r, anders) => r.momenten.map(m => ({ ...m, itemIds: [], niet: anders && m.itemIds.length ? [...(m.niet || []), [...m.itemIds].sort().join()].slice(-12) : m.niet || [] }));
