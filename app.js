import { S, laad, put, putAlle, del, foto, ruimFotosOp, zetTerug, bijWijziging } from './store.js';
import { KLEUREN, KLEUR, CATS, SOORTEN, STIJLEN, SEIZOENEN, GELEGENHEDEN, PATRONEN, PASVORMEN } from './stylist.js';
import { openFoto, teken, maakFoto, hoofdkleurVan } from './foto.js';
import { knipUit, stopKnip } from './knip.js';
import { maakBackup, leesBackup } from './backup.js';

const $ = (s, r = document) => r.querySelector(s), blad = $('#blad'), scherm = $('#scherm');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const hoofd = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const nieuwId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const LANG = 60;

/* ---------- Iconen ---------- */
const P = {
  vandaag: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  kast: '<path d="M12 8.5V8a2.2 2.2 0 1 0-2.2-2.2M12 8.5 3.4 15a1.6 1.6 0 0 0 1 2.9h15.2a1.6 1.6 0 0 0 1-2.9z"/>',
  outfits: '<rect x="3.5" y="3.5" width="9" height="11" rx="3"/><rect x="14.5" y="6" width="6" height="7" rx="2.4"/><rect x="8.5" y="16.5" width="10" height="4.5" rx="2.2"/>',
  inpakken: '<rect x="4" y="7.5" width="16" height="12.5" rx="4"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M9 12v4M15 12v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', sluit: '<path d="m6 6 12 12M18 6 6 18"/>', zoek: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  tandwiel: '<path d="M4 7h16M4 12h16M4 17h16"/>', camera: '<path d="M4 9a2.5 2.5 0 0 1 2.5-2.5H8L9.5 4.5h5L16 6.5h1.5A2.5 2.5 0 0 1 20 9v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17z"/><circle cx="12" cy="13" r="3.4"/>',
  beeld: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="9" cy="9.5" r="1.4"/><path d="m5 17 4.5-4.5 3.5 3.5 2.5-2.5 4 4"/>', pen: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', vink: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  bovenstuk: '<path d="M8.5 4 4 6.5l1.5 4L8 9.7V20h8V9.7l2.5.8L20 6.500 15.500 4a3.500 3.500 0 0 1-7 0z"/>', onderstuk: '<path d="M7 4h10l1.500 16h-4.500L12 9.500 10 20H5.500z"/>',
  kleedje: '<path d="M9 3v3l1.500 4L6 20h12l-4.500-10L15 6V3M9 6c2 1.500 4 1.500 6 0"/>', jas: '<path d="M9 4 5 6 3.500 17H7v3h10v-3h3.500L19 6l-4-2-3 4zM12 8v12"/>',
  schoenen: '<path d="M4 8v8.500h16V15c0-2-2-2.500-4-3l-4-4-2 1.500z"/>', tas: '<path d="M5 10h14l1 10H4zM8.500 10V8a3.500 3.500 0 0 1 7 0v2"/>', accessoire: '<circle cx="7" cy="13" r="3.500"/><circle cx="17" cy="13" r="3.500"/><path d="M10.500 12.500c1-.8 2-.8 3 0"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ---------- Hulpjes ---------- */
const vandaag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dagNr = k => { const [j, m, d] = k.split('-').map(Number); return Date.UTC(j, m - 1, d) / 864e5; };
const datum = k => new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dagNr(k) * 864e5);
const euro = c => new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' }).format(c / 100);
/* "49,95", "49.95", "1.250" en "1.250,00" → centen; leeg → null; onzin → NaN */
export function leesPrijs(t) {
  let s = String(t).replace(/[€\s]/g, ''); if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d{0,2})?$/.test(s) ? Math.round(+s * 100) : NaN;
}
let toastT;
function toast(tekst, knop, actie, duur) {
  const t = $('#toast'); clearTimeout(toastT); t.innerHTML = `<span>${h(tekst)}</span>${knop ? `<button>${h(knop)}</button>` : ''}`;
  /* een open venster ligt boven alles: zet de melding dan erin */
  (blad.open ? blad : document.body).append(t); t.className = 'aan';
  const weg = () => { t.className = ''; };
  if (knop) $('button', t).onclick = () => { weg(); actie(); };
  toastT = setTimeout(weg, duur || (knop ? 7000 : 3200));
}
function vraag(titel, tekst, ja, nee = 'Annuleren') {
  const d = $('#vraag'); d.innerHTML = `<div class="bin"><h2>${h(titel)}</h2><p>${h(tekst)}</p><div class="rij"><button class="knop" value="">${h(nee)}</button><button class="knop hoofd" value="ja">${h(ja)}</button></div></div>`;
  return new Promise(r => { d.returnValue = ''; d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); }); d.onclose = () => r(d.returnValue === 'ja'); d.showModal(); });
}
const veilig = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(e && e.name === 'QuotaExceededError' ? 'Je opslag is vol. Maak eerst plaats op je toestel.' : (e && e.message) || 'Er ging iets mis.'); } };

/* ---------- Gegevens ---------- */
const items = () => Object.values(S.items);
let gedragen = {};
function telDagen() {
  gedragen = {};
  for (const [dag, d] of Object.entries(S.dagen)) for (const id of new Set((d.outfits || []).filter(o => o.gedragen).flatMap(o => o.itemIds))) {
    const g = gedragen[id] = gedragen[id] || { n: 0, laatst: '' }; g.n++; if (dag > g.laatst) g.laatst = dag;
  }
}
const keer = it => (it.gedragenVooraf || 0) + (gedragen[it.id] ? gedragen[it.id].n : 0);
const laatst = it => gedragen[it.id] ? gedragen[it.id].laatst : null;
const langNiet = it => dagNr(vandaag()) - dagNr(laatst(it) || it.gemaakt || vandaag()) >= LANG;
const draagtVandaag = it => laatst(it) === vandaag();
const kostPerKeer = it => it.prijsCent == null || !keer(it) ? null : it.prijsCent / keer(it);

const urls = new Map();
async function fotoUrl(id, maat) {
  const k = id + maat; if (urls.has(k)) return urls.get(k);
  const f = await foto(id); if (!f) return null;
  if (!urls.has(k)) urls.set(k, { url: URL.createObjectURL(f[maat]), los: f.uitgeknipt }); return urls.get(k);
}
async function vulBeeld(el) {
  const r = await fotoUrl(el.dataset.foto, el.dataset.maat || 'klein').catch(() => null);
  if (!r || !el.isConnected) return;
  const i = new Image(); i.alt = ''; i.src = r.url; el.classList.toggle('los', !!r.los); el.replaceChildren(i, ...el.querySelectorAll('.label'));
}
const kijker = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { kijker.unobserve(e.target); vulBeeld(e.target); } }), { rootMargin: '400px' });
const beelden = r => r.querySelectorAll('[data-foto]').forEach(e => kijker.observe(e));
const beeld = (it, label = '', maat = 'klein') => `<span class="beeld t-${h(it.categorie)}"${it.fotoId ? ` data-foto="${h(it.fotoId)}" data-maat="${maat}"` : ''}>${ic(P[it.categorie] ? it.categorie : 'kast')}${label ? `<span class="label">${h(label)}</span>` : ''}</span>`;

/* ---------- Schermen ---------- */
const TABS = { vandaag: 'Vandaag', kast: 'Kast', outfits: 'Outfits', inpakken: 'Inpakken' };
let tab = 'kast';
const leegFilter = () => ({ seizoenen: [], kleuren: [], stijlen: [], gelegenheden: [], was: '', lang: false });
const st = { zoek: '', cat: '', sorteer: 'nieuw', f: leegFilter() };
const nFilters = () => st.f.seizoenen.length + st.f.kleuren.length + st.f.stijlen.length + st.f.gelegenheden.length + !!st.f.was + st.f.lang;
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function gefilterd() {
  const f = st.f, w = norm(st.zoek).split(/\s+/).filter(Boolean), een = (a, b) => !a.length || (b || []).some(x => a.includes(x));
  const l = items().filter(i => !!i.gearchiveerd === (st.cat === 'archief') && (!st.cat || st.cat === 'archief' || i.categorie === st.cat)
    && een(f.seizoenen, i.seizoenen) && een(f.kleuren, i.kleuren) && een(f.stijlen, i.stijlen) && een(f.gelegenheden, i.gelegenheden) && (!f.was || i.was === f.was) && (!f.lang || langNiet(i))
    && w.every(x => norm([i.naam, i.merk, i.soort, CATS[i.categorie], ...(i.kleuren || [])].join(' ')).includes(x)));
  const s = { nieuw: (a, b) => b.id.localeCompare(a.id), naam: (a, b) => a.naam.localeCompare(b.naam, 'nl'), meest: (a, b) => keer(b) - keer(a), minst: (a, b) => (laatst(a) || '').localeCompare(laatst(b) || ''), kost: (a, b) => (kostPerKeer(b) ?? -1) - (kostPerKeer(a) ?? -1) }[st.sorteer];
  return l.sort(s);
}
const kaartje = i => { const k = kostPerKeer(i);
  return `<button class="stuk" data-act="open" data-id="${h(i.id)}">${beeld(i, i.was === 'wasmand' ? 'In de was' : langNiet(i) && !i.gearchiveerd ? 'Lang niet gedragen' : '')}<b>${h(i.naam)}</b><small>${keer(i)}× gedragen${k == null ? '' : ' · ' + euro(k)}</small></button>`; };
function rooster() {
  const l = gefilterd(), was = items().filter(i => i.was === 'wasmand' && !i.gearchiveerd).length, el = $('#rooster'); if (!el) return;
  el.innerHTML = (st.f.was === 'wasmand' && was ? `<div class="balk"><span>${was} ${was === 1 ? 'stuk' : 'stuks'} in de wasmand</span><button class="knop" data-act="gewassen">Alles is schoon</button></div>` : '')
    + (l.length ? `<div class="rooster">${l.map(kaartje).join('')}</div>` : `<div class="leeg"><h2>Niets gevonden</h2><p class="mut">${st.cat === 'archief' && !st.zoek && !nFilters() ? 'Je archief is leeg.' : 'Probeer een ander zoekwoord of minder filters.'}</p>${st.zoek || nFilters() ? '<button class="knop" data-act="wis-filters">Alles tonen</button>' : ''}</div>`);
  beelden(el);
}
function toonKast() {
  const n = items().filter(i => !i.gearchiveerd).length, arch = items().length - n;
  const kop = `<header class="kop"><div><h1>Mijn kast</h1><p class="mut">${n ? `${n} ${n === 1 ? 'kledingstuk' : 'kledingstukken'}` : 'Je digitale garderobe'}</p></div><button class="rond" data-act="instellingen" aria-label="Instellingen en back-up">${ic('tandwiel')}</button></header>`;
  if (!items().length) { scherm.innerHTML = kop + `<section class="leeg"><div class="bubbels"><span>${ic('bovenstuk')}</span><span>${ic('kleedje')}</span><span>${ic('schoenen')}</span></div><h2>Vul je kast</h2><p class="mut">Kies meteen meerdere foto’s. De app haalt de achtergrond weg en herkent de kleur, jij duidt aan wat het is.</p><button class="knop hoofd" data-act="nieuw">${ic('plus')}Kledingstukken toevoegen</button><p class="mut klein">Tip: leg elk stuk plat op een effen ondergrond en zorg dat het volledig in beeld is.</p></section>`; return; }
  const cats = [['', 'Alles'], ...Object.entries(CATS).filter(([c]) => items().some(i => i.categorie === c && !i.gearchiveerd)), ...(arch ? [['archief', 'Archief']] : [])];
  if (!cats.some(c => c[0] === st.cat)) st.cat = '';
  const bk = S.settings.app || {}, oud = !bk.backup || Date.now() - bk.backup > 14 * 864e5;
  scherm.innerHTML = kop + `<div class="zoek"><label>${ic('zoek')}<input id="zoek" type="search" placeholder="Zoek op naam, merk of kleur" aria-label="Zoeken in je kast" value="${h(st.zoek)}"></label><button class="rond" data-act="filters" aria-label="Filteren en sorteren">${ic('filter')}${nFilters() ? `<span class="stip">${nFilters()}</span>` : ''}</button></div>
    <div class="chips veeg">${cats.map(([k, t]) => `<button class="chip" data-act="cat" data-v="${k}" aria-pressed="${st.cat === k}">${h(t)}</button>`).join('')}</div>
    ${n >= 5 && oud ? '<div class="balk"><span>Je kast staat enkel op dit toestel. Tijd voor een back-up?</span><button class="knop" data-act="backup">Bewaar</button></div>' : ''}
    <div id="rooster"></div><button class="plus" data-act="nieuw" aria-label="Kledingstukken toevoegen">${ic('plus')}</button>`;
  rooster();
}
const STRAKS = {
  vandaag: ['Vandaag & stylist', 'Hier komen het weer, je outfit van de dag, de stylist en je weekplanning. Dat is stap 2.'],
  outfits: ['Outfits', 'Hier komen je moodboard en de stylist-studio. Dat is stap 3.'],
  inpakken: ['Inpakken', 'Hier komen je kofferlijsten. Dat is stap 4.'],
};
function toon() {
  telDagen();
  $('.pil').innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-act="tab" data-v="${k}"${tab === k ? ' aria-current="page"' : ''}>${ic(k)}${t}</button>`).join('');
  if (tab === 'kast') return toonKast();
  const [t, u] = STRAKS[tab];
  scherm.innerHTML = `<header class="kop"><h1>${h(t)}</h1></header><section class="leeg"><div class="bubbels"><span>${ic('bovenstuk')}</span><span>${ic(tab)}</span><span>${ic('tas')}</span></div><h2>Binnenkort</h2><p class="mut">${h(u)} Vul intussen gerust je kast al.</p><button class="knop" data-act="tab" data-v="kast">Naar mijn kast</button></section>`;
}

/* ---------- Venster ---------- */
let vuil = null, bijSluiten = null;
function open(titel, html, o = {}) {
  vuil = o.vuil || null; bijSluiten = o.sluit || null; $('#toast').className = ''; document.body.append($('#toast'));
  blad.innerHTML = `<div class="bin"><div class="bkop"><h2 tabindex="-1">${h(titel)}</h2><button class="rond" data-act="dicht" aria-label="Sluiten">${ic('sluit')}</button></div>${html}</div>`;
  blad.setAttribute('aria-label', titel);
  if (!blad.open) blad.showModal(); blad.scrollTop = 0; $('h2', blad).focus({ preventScroll: true }); beelden(blad);
}
async function dicht(zeker) {
  if (!zeker && vuil && vuil() && !await vraag('Niet bewaren?', 'Wat je hier invulde, gaat verloren.', 'Weggooien', 'Verder invullen')) return;
  vuil = null; blad.close();
}
blad.addEventListener('cancel', e => { if (e.target !== blad) return; e.preventDefault(); dicht(); });
blad.addEventListener('close', () => { document.body.append($('#toast')); const f = bijSluiten; bijSluiten = null; blad.innerHTML = ''; if (f) f(); });
blad.addEventListener('pointerdown', e => { blad._bg = e.target === blad; });
blad.addEventListener('click', e => { if (e.target === blad && blad._bg) dicht(); });

/* ---------- Detail ---------- */
const naamKleur = k => `<i class="${k === 'meerkleurig' ? 'bont' : ''}" style="background:${KLEUR[k] ? KLEUR[k].hex : '#ccc'}"></i>`;
function toonStuk(id) {
  const i = S.items[id]; if (!i) return dicht(true);
  const k = kostPerKeer(i), l = laatst(i), rij = (t, v) => v ? `<dt>${t}</dt><dd>${h(v)}</dd>` : '';
  open(i.naam, `<div style="width:min(270px,70vw);justify-self:center">${beeld(i, i.was === 'wasmand' ? 'In de was' : langNiet(i) ? 'Lang niet gedragen' : '', 'groot')}</div>
    <div class="cijfers"><div><b>${keer(i)}×</b><span>gedragen</span></div><div><b>${i.prijsCent == null ? '–' : euro(i.prijsCent)}</b><span>aankoopprijs</span></div><div><b>${k == null ? '–' : euro(k)}</b><span>per keer</span></div></div>
    <div class="rij"><button class="knop ${draagtVandaag(i) ? 'aan' : 'hoofd'}" data-act="draag" data-id="${h(id)}" aria-pressed="${draagtVandaag(i)}">${draagtVandaag(i) ? ic('vink') + 'Vandaag gedragen' : 'Gedragen vandaag'}</button><button class="knop" data-act="was" data-id="${h(id)}">${i.was === 'wasmand' ? 'Weer schoon' : 'In de wasmand'}</button></div>
    <dl>${rij('Soort', hoofd(i.soort) || CATS[i.categorie])}${rij('Merk', i.merk)}${rij('Kleur', (i.kleuren || []).join(', '))}${rij('Patroon', i.patroon !== 'effen' && i.patroon)}${rij('Pasvorm', i.pasvorm)}${rij('Seizoen', (i.seizoenen || []).length === 4 ? 'het hele jaar' : (i.seizoenen || []).join(', '))}${rij('Gelegenheid', (i.gelegenheden || []).join(', '))}${rij('Stijl', (i.stijlen || []).filter(s => STIJLEN[s]).map(s => STIJLEN[s].naam).join(', '))}${rij('Regen', i.regenbestendig && 'kan tegen regen')}${rij('Laatst gedragen', l && (l === vandaag() ? 'vandaag' : datum(l)))}${rij('Gekocht', i.gekochtOp && datum(i.gekochtOp))}${rij('Notitie', i.notitie)}</dl>
    <div class="rij"><button class="knop" data-act="bewerk" data-id="${h(id)}">${ic('pen')}Bewerken</button><button class="knop" data-act="archief" data-id="${h(id)}">${i.gearchiveerd ? 'Terug in de kast' : 'Archiveren'}</button><button class="knop rood" data-act="weg" data-id="${h(id)}">Verwijderen</button></div>`);
}
async function draag(id) {
  const k = vandaag(), d = structuredClone(S.dagen[k] || { id: k, outfits: [] }), aan = d.outfits.some(o => o.gedragen && o.itemIds.includes(id));
  if (aan) d.outfits = d.outfits.map(o => o.gedragen ? { ...o, itemIds: o.itemIds.filter(x => x !== id) } : o).filter(o => o.itemIds.length);
  else { let o = d.outfits.find(o => o.id === 'los'); if (!o) d.outfits.push(o = { id: 'los', lookId: null, itemIds: [], gedragen: true }); o.itemIds.push(id); }
  await put('dagen', k, d); toon(); toonStuk(id); toast(aan ? 'Niet meer geteld voor vandaag' : `Genoteerd: ${keer(S.items[id])}× gedragen`);
}

/* ---------- Formulier ---------- */
let F = null;
const metSoort = (i, soort) => { const d = SOORTEN[soort]; return { ...i, soort, categorie: d ? d.cat : i.categorie, seizoenen: d ? [...d.s] : i.seizoenen, gelegenheden: d ? [...d.g] : i.gelegenheden, stijlen: autoStijl(soort, i.kleuren), pasvorm: (d && d.pas) || i.pasvorm, regenbestendig: ['regenjas', 'parka'].includes(soort) || i.regenbestendig }; };
const autoStijl = (soort, kl) => Object.entries(STIJLEN).filter(([, s]) => s.soorten.includes(soort) && (kl || []).some(k => s.kleuren.includes(k))).map(([k]) => k);
const autoNaam = i => hoofd([i.soort || (CATS[i.categorie] || '').toLowerCase(), i.kleuren && i.kleuren[0]].filter(Boolean).join(' '));
const leegStuk = () => ({ id: nieuwId(), naam: '', merk: '', categorie: '', soort: '', kleuren: [], patroon: 'effen', pasvorm: 'recht', stijlen: [], seizoenen: [...SEIZOENEN], gelegenheden: [], prijsCent: null, gekochtOp: '', gedragenVooraf: 0, was: 'schoon', regenbestendig: false, fotoId: null, bron: 'app', gearchiveerd: false, notitie: '', gemaakt: vandaag() });
const chip = (g, v, t, aan, extra = '') => `<button type="button" class="chip" data-act="f-chip" data-g="${g}" data-v="${h(v)}" aria-pressed="${!!aan}">${extra}${h(t)}</button>`;
const groep = (t, html) => `<fieldset class="veld"><legend>${t}</legend><div class="chips">${html}</div></fieldset>`;
const meer = (t, g, l, a, naam = x => hoofd(x)) => groep(t, l.map(v => chip(g, v, naam(v), a.includes(v))).join(''));
const soortenVan = c => Object.keys(SOORTEN).filter(s => SOORTEN[s].cat === c);

function formulier(it, bestand) {
  F = { nieuw: !it, i: it ? structuredClone(it) : leegStuk(), prijs: it && it.prijsCent != null ? (it.prijsCent / 100).toFixed(2).replace('.', ',') : '', vuil: false, bron: null, knip: null, geknipt: false, stand: { zoom: 1, x: 0, y: 0 }, bezig: '', fout: '', meer: !!it };
  open(it ? 'Bewerken' : 'Nieuw kledingstuk', '<form id="form" novalidate class="bin" style="padding:0"></form>', { vuil: () => F && F.vuil, sluit: () => { F = null; stopKnip(); } });
  tekenForm(); if (bestand) nieuweFoto(bestand);
}
function tekenForm() {
  const el = $('#form'); if (!el || !F) return; const i = F.i;
  el.innerHTML = `<div id="fotovak" class="veld"></div>
    ${groep('Wat is het?', Object.entries(CATS).map(([k, t]) => chip('categorie', k, t, i.categorie === k)).join(''))}
    ${i.categorie ? groep('Soort', soortenVan(i.categorie).map(s => chip('soort', s, hoofd(s), i.soort === s)).join('')) : ''}
    ${groep('Kleur <span class="mut klein">(eerst de hoofdkleur)</span>', KLEUREN.map(k => chip('kleuren', k.naam, hoofd(k.naam), i.kleuren.includes(k.naam), naamKleur(k.naam))).join(''))}
    <label class="veld"><span>Naam</span><input name="naam" maxlength="80" autocomplete="off" value="${h(i.naam)}" placeholder="${h(autoNaam(i) || 'Bv. linnen hemd')}"></label>
    <div class="twee"><label class="veld"><span>Merk</span><input name="merk" maxlength="60" autocomplete="off" value="${h(i.merk)}"></label><label class="veld"><span>Prijs (€)</span><input name="prijs" inputmode="decimal" autocomplete="off" value="${h(F.prijs)}" placeholder="49,95"></label></div>
    <details${F.meer ? ' open' : ''}><summary>Meer details voor de stylist</summary><div>
      ${meer('Seizoen', 'seizoenen', SEIZOENEN, i.seizoenen)}${meer('Gelegenheid', 'gelegenheden', GELEGENHEDEN, i.gelegenheden)}${meer('Stijl', 'stijlen', Object.keys(STIJLEN), i.stijlen, s => STIJLEN[s].naam)}
      ${groep('Patroon', PATRONEN.map(p => chip('patroon', p, hoofd(p), i.patroon === p)).join(''))}${groep('Pasvorm', PASVORMEN.map(p => chip('pasvorm', p, hoofd(p), i.pasvorm === p)).join(''))}
      ${groep('Weer', chip('regenbestendig', '1', 'Kan tegen regen', i.regenbestendig))}
      <div class="twee"><label class="veld"><span>Al gedragen</span><input name="gedragenVooraf" inputmode="numeric" value="${h(i.gedragenVooraf || '')}" placeholder="0 keer"></label><label class="veld"><span>Gekocht op</span><input name="gekochtOp" type="date" max="${vandaag()}" value="${h(i.gekochtOp)}"></label></div>
      <label class="veld"><span>Notitie</span><textarea name="notitie" maxlength="500">${h(i.notitie)}</textarea></label></div></details>
    <div class="onder">${F.fout ? `<p class="fout" role="alert" style="margin-bottom:10px">${h(F.fout)}</p>` : ''}<button class="knop hoofd breed"${F.bezig ? ' disabled' : ''}>Bewaren</button></div>`;
  $('details', el).ontoggle = e => { if (F) F.meer = e.target.open; };
  tekenFoto();
}
function tekenFoto() {
  const v = $('#fotovak'); if (!v || !F) return; const i = F.i, kies = `<div class="rij"><button type="button" class="knop" data-act="f-camera">${ic('camera')}Foto nemen</button><button type="button" class="knop" data-act="f-kies">${ic('beeld')}${F.bron || i.fotoId ? 'Andere foto' : 'Foto kiezen'}</button></div>`;
  if (F.bron) {
    v.innerHTML = `<div class="beeld kader t-${h(i.categorie)}"><canvas width="450" height="600" aria-label="Versleep om de foto te verschuiven"></canvas>${F.bezig ? `<div class="bezig">${h(F.bezig)}</div>` : ''}</div>
      <div class="seg"><button type="button" data-act="f-knip" data-v="1" aria-pressed="${F.geknipt}"${F.bezig ? ' disabled' : ''}>Uitgeknipt</button><button type="button" data-act="f-knip" data-v="" aria-pressed="${!F.geknipt}"${F.bezig ? ' disabled' : ''}>Gewone foto</button></div>
      <label class="veld"><span class="klein">Zoom</span><input type="range" name="zoom" min="0.5" max="3" step="0.02" value="${F.stand.zoom}"></label>${kies}`;
    const c = $('canvas', v), kader = c.parentElement, verf = () => teken(c, F.geknipt ? F.knip : F.bron, F.stand, F.geknipt); let p = null; verf(); F.verf = verf;
    kader.onpointerdown = e => { p = [e.clientX, e.clientY, F.stand.x, F.stand.y]; kader.setPointerCapture(e.pointerId); };
    kader.onpointermove = e => { if (!p) return; const r = kader.getBoundingClientRect(), g = x => Math.max(-1, Math.min(1, x)); F.stand.x = g(p[2] + (e.clientX - p[0]) / r.width); F.stand.y = g(p[3] + (e.clientY - p[1]) / r.height); F.vuil = true; verf(); };
    kader.onpointerup = kader.onpointercancel = () => { p = null; };
  } else { v.innerHTML = (i.fotoId ? `<div class="kader" style="cursor:default">${beeld(i, '', 'groot')}</div><button type="button" class="knop" data-act="f-pasaan">Foto aanpassen of uitknippen</button>` : '') + kies; beelden(v); }
}
async function nieuweFoto(blob, knip = true) {
  const f = F; if (!f) return; f.vuil = true;
  try { f.bron = await openFoto(blob); } catch (e) { toast(e.message); return; }
  if (F !== f) return;
  f.knip = null; f.geknipt = false; f.stand = { zoom: 1, x: 0, y: 0 };
  if (knip) await knipForm(true); else tekenForm();
}
async function knipForm(stel) {
  const f = F; if (!f.knip) {
    f.bezig = 'Achtergrond weghalen…'; tekenForm();
    try { f.knip = await knipUit(f.bron); } catch (e) { if (F === f) toast(e.message, null, null, 5000); }
    if (F !== f) return; f.bezig = '';
  }
  f.geknipt = !!f.knip; f.stand = { zoom: 1, x: 0, y: 0 };
  if (stel && !f.i.kleuren.length) { const k = hoofdkleurVan(f.knip || f.bron, !!f.knip); if (k) f.i.kleuren = [k]; }
  tekenForm();
}
function fChip(g, v) {
  const i = F.i; F.vuil = true; F.fout = '';
  if (g === 'categorie') { if (i.categorie !== v) Object.assign(i, { categorie: v, soort: '' }); }
  else if (g === 'soort') { if (F.nieuw) F.i = metSoort(i, v); else i.soort = v; }
  else if (g === 'patroon' || g === 'pasvorm') i[g] = v;
  else if (g === 'regenbestendig') i[g] = !i[g];
  else { i[g] = i[g].includes(v) ? i[g].filter(x => x !== v) : [...i[g], v]; if (g === 'kleuren' && F.nieuw && i.soort) i.stijlen = autoStijl(i.soort, i.kleuren); }
  tekenForm(); const b = blad.querySelector(`[data-g="${g}"][data-v="${CSS.escape(v)}"]`); if (b) b.focus({ preventScroll: true });
}
async function bewaarForm() {
  const f = F; if (!f || f.bezig) return; const i = { ...f.i }, mis = t => { f.fout = t; tekenForm(); };
  if (!i.categorie) return mis('Duid eerst aan wat voor kledingstuk het is.');
  i.prijsCent = leesPrijs(f.prijs); if (Number.isNaN(i.prijsCent)) return mis('Die prijs klopt niet. Schrijf bijvoorbeeld 49,95.');
  const n = String(i.gedragenVooraf || 0).trim(); if (!/^\d{1,4}$/.test(n)) return mis('“Al gedragen” moet een getal zijn.');
  i.gedragenVooraf = +n; i.naam = i.naam.trim() || autoNaam(i); i.merk = i.merk.trim(); i.notitie = i.notitie.trim();
  f.bezig = 'Bewaren…'; let nf = null;
  try {
    if (f.bron) { nf = await maakFoto(nieuwId(), f.geknipt ? f.knip : f.bron, f.stand, f.geknipt); i.fotoId = nf.id; }
    await put('items', i.id, i, nf);
  } catch (e) { f.bezig = ''; throw e; }
  blijvend(); toon();
  if (f.nieuw) { await dicht(true); toast(`${i.naam} hangt in je kast`); } else { vuil = null; F = null; stopKnip(); toonStuk(i.id); }
}
const blijvend = () => { try { navigator.storage.persist().catch(() => {}); } catch { /* oudere browser */ } };

/* ---------- Meerdere foto's tegelijk ---------- */
let Q = null;
function bulk(bestanden) {
  Q = { id: nieuwId(), l: bestanden.map(b => ({ b, i: leegStuk(), klaar: false, fout: '' })), bezig: false };
  open(`${bestanden.length} foto’s`, '<div id="qkop" class="veld"></div><div id="qlijst" class="veld" style="gap:14px"></div><div class="onder"><button class="knop hoofd breed" data-act="q-bewaar"></button></div>', { vuil: () => Q && Q.l.length, sluit: () => { Q && Q.l.forEach(x => x.url && URL.revokeObjectURL(x.url)); Q = null; stopKnip(); } });
  $('#qlijst').innerHTML = Q.l.map((x, n) => `<div class="bulk" data-n="${n}"></div>`).join(''); Q.l.forEach((x, n) => qRij(n)); qKop(); verwerk(Q);
}
const qVan = n => Q && Q.l.find(x => x.n === n);
function qRij(n) {
  const x = Q.l.find(y => (y.n ?? (y.n = Q.l.indexOf(y))) === n), el = $(`.bulk[data-n="${n}"]`); if (!x || !el) return; const i = x.i;
  el.innerHTML = `<div class="beeld t-${h(i.categorie)}${x.geknipt ? ' los' : ''}">${x.url ? `<img alt="" src="${x.url}">` : ''}${x.klaar ? '' : `<div class="bezig">${x.nu ? 'Bezig' : 'Wacht'}</div>`}</div><div>
    <select data-q="soort" aria-label="Soort kledingstuk"><option value="">Wat is het?</option>${Object.entries(CATS).map(([c, t]) => `<optgroup label="${h(t)}">${soortenVan(c).map(s => `<option value="${h(s)}"${i.soort === s ? ' selected' : ''}>${h(hoofd(s))}</option>`).join('')}<option value="cat:${c}"${i.categorie === c && !i.soort ? ' selected' : ''}>Iets anders (${h(t.toLowerCase())})</option></optgroup>`).join('')}</select>
    <select data-q="kleur" aria-label="Hoofdkleur"><option value="">Kleur</option>${KLEUREN.map(k => `<option${i.kleuren[0] === k.naam ? ' selected' : ''} value="${k.naam}">${hoofd(k.naam)}</option>`).join('')}</select>
    ${x.fout ? `<p class="fout">${h(x.fout)}</p>` : ''}<div class="rij">${x.los && x.gewoon ? `<button class="mini" data-act="q-wissel" data-n="${n}">${x.geknipt ? 'Gewone foto' : 'Uitgeknipt'}</button>` : ''}<button class="mini" data-act="q-weg" data-n="${n}">Overslaan</button></div></div>`;
}
function qKop() {
  if (!Q) return; const k = Q.l.filter(x => x.klaar).length, n = Q.l.filter(x => x.klaar && x.i.categorie && (x.los || x.gewoon)).length, b = $('[data-act=q-bewaar]');
  $('#qkop').innerHTML = `<p class="mut">${k < Q.l.length ? `Foto ${k + 1} van ${Q.l.length} wordt verwerkt. Duid intussen al aan wat het is.` : 'Alles is verwerkt. Duid bij elke foto aan wat het is.'}</p><div class="voort"><i style="width:${Q.l.length ? k / Q.l.length * 100 : 100}%"></i></div>`;
  b.textContent = n ? `${n} ${n === 1 ? 'stuk' : 'stuks'} bewaren` : 'Duid eerst de soort aan'; b.disabled = !n || Q.bezig;
}
const qUrl = x => { if (x.url) URL.revokeObjectURL(x.url); const f = x.geknipt ? x.los : x.gewoon; x.url = f ? URL.createObjectURL(f.klein) : ''; };
async function verwerk(q) {
  let hulpStuk = false;
  for (const x of [...q.l]) {
    if (Q !== q) return; if (!q.l.includes(x)) continue;
    x.nu = true; qRij(x.n);
    try {
      const bron = await openFoto(x.b); let k = null;
      x.gewoon = await maakFoto(nieuwId(), bron, {}, false);
      if (!hulpStuk) try { k = await knipUit(bron); x.los = await maakFoto(nieuwId(), k, {}, true); x.geknipt = true; } catch (e) { if (/kniphulp|toestel/.test(e.message)) { hulpStuk = true; if (Q === q) toast(e.message, null, null, 6000); } else x.fout = 'Niet uitgeknipt: geen duidelijk stuk gevonden.'; }
      if (!x.i.kleuren.length) { const kl = hoofdkleurVan(k || bron, !!k); if (kl) x.i.kleuren = [kl]; }
    } catch (e) { x.fout = e.message; }
    x.b = null; x.klaar = true; x.nu = false; if (Q !== q) return; if (q.l.includes(x)) { qUrl(x); qRij(x.n); } qKop();
  }
}
async function qBewaar() {
  const q = Q, klaar = q.l.filter(x => x.klaar && x.i.categorie && (x.los || x.gewoon)); if (!klaar.length || q.bezig) return; q.bezig = true; qKop();
  let n = 0;
  try {
    for (const x of klaar) {
      const f = x.geknipt ? x.los : x.gewoon; let i = { ...x.i, fotoId: f.id }; i.naam = autoNaam(i); i.stijlen = autoStijl(i.soort, i.kleuren);
      await put('items', i.id, i, f); n++; q.l.splice(q.l.indexOf(x), 1); if (x.url) URL.revokeObjectURL(x.url); const el = $(`.bulk[data-n="${x.n}"]`); if (el) el.remove();
    }
  } finally { q.bezig = false; blijvend(); toon(); if (Q === q) qKop(); }
  if (Q === q && !q.l.length) await dicht(true);
  toast(`${n} ${n === 1 ? 'stuk hangt' : 'stuks hangen'} in je kast`);
}

/* ---------- Filters ---------- */
function toonFilters() {
  const f = st.f, c = (g, v, t, aan, x = '') => chip(g, v, t, aan, x).replace('f-chip', 'x-chip'), m = (t, g, l, naam = hoofd, x = () => '') => groep(t, l.map(v => c(g, v, naam(v), f[g].includes(v), x(v))).join(''));
  const kl = KLEUREN.map(k => k.naam).filter(k => items().some(i => (i.kleuren || []).includes(k))), y = blad.open ? blad.scrollTop : 0;
  open('Filteren en sorteren', `${groep('Sorteren', [['nieuw', 'Nieuwste eerst'], ['naam', 'Naam'], ['meest', 'Meest gedragen'], ['minst', 'Langst niet gedragen'], ['kost', 'Hoogste kost per keer']].map(([k, t]) => c('sorteer', k, t, st.sorteer === k)).join(''))}
    ${groep('Status', c('was', 'schoon', 'Schoon', f.was === 'schoon') + c('was', 'wasmand', 'In de was', f.was === 'wasmand') + c('lang', '1', 'Lang niet gedragen', f.lang))}
    ${m('Seizoen', 'seizoenen', SEIZOENEN)}${m('Gelegenheid', 'gelegenheden', GELEGENHEDEN)}${m('Kleur', 'kleuren', kl, hoofd, naamKleur)}${m('Stijl', 'stijlen', Object.keys(STIJLEN), s => STIJLEN[s].naam)}
    <div class="onder rij"><button class="knop" data-act="wis-filters">Wissen</button><button class="knop hoofd" data-act="dicht">Toon ${gefilterd().length}</button></div>`);
  blad.scrollTop = y;
}

/* ---------- Instellingen en back-up ---------- */
async function instellingen() {
  let ruimte = ''; try { const e = await navigator.storage.estimate(), vast = await navigator.storage.persisted(); ruimte = `Deze app en andere apps op hetzelfde adres gebruiken samen ${(e.usage / 1048576).toLocaleString('nl-BE', { maximumFractionDigits: 1 })} MB. ${vast ? 'Android ruimt je kast niet vanzelf op.' : 'Zet de app op je startscherm, zodat Android je kast niet vanzelf opruimt.'}`; } catch { /* niet beschikbaar */ }
  const b = (S.settings.app || {}).backup;
  open('Instellingen', `<section class="veld"><h3>Back-up</h3><p class="mut">Eén bestand met al je kledingstukken en foto’s. ${b ? `Laatste back-up: ${datum(vandaag(new Date(b)))}.` : 'Je maakte nog geen back-up.'}</p><button class="knop hoofd" data-act="backup">Back-up maken</button><button class="knop" data-act="terug">Back-up terugzetten</button><p class="mut klein">Bewaar het bestand ook buiten je telefoon, bijvoorbeeld in Google Drive.</p></section><section class="veld"><h3>Opslag</h3><p class="mut">${ruimte}</p></section><section class="veld"><h3>Privacy</h3><p class="mut">Je foto’s en gegevens blijven op dit toestel. Ook het uitknippen gebeurt hier.</p></section>`);
}
let bkBezig = false;
async function backup() {
  if (bkBezig) return; bkBezig = true; toast('Back-up wordt gemaakt…', null, null, 60000);
  try {
    const z = await maakBackup(), a = document.createElement('a'); a.href = URL.createObjectURL(z); a.download = `mijn-kast-${vandaag()}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    await put('settings', 'app', { ...(S.settings.app || {}), backup: Date.now() }); toon(); toast('Back-up staat bij je downloads');
  } finally { bkBezig = false; }
}
async function terugzetten(bestand) {
  const b = await leesBackup(bestand), n = items().length;
  open('Back-up terugzetten', `<p>Deze back-up${b.gemaakt && !isNaN(Date.parse(b.gemaakt)) ? ` van ${datum(vandaag(new Date(b.gemaakt)))}` : ''} bevat <b>${b.aantal}</b> kledingstukken.</p><button class="knop hoofd" id="bk1">${n ? 'Samenvoegen met mijn kast' : 'Terugzetten'}</button>${n ? '<p class="mut klein">Bij dubbels blijft de laatst gewijzigde versie over.</p><button class="knop rood" id="bk2">Alles vervangen</button>' : ''}`);
  const doe = v => veilig(async () => { if (v && !await vraag('Alles vervangen?', `De ${n} kledingstukken die nu in je kast hangen, verdwijnen. Dit kan je niet ongedaan maken.`, 'Vervangen')) return; await zetTerug(b.docs, b.fotos, v); urls.forEach(u => URL.revokeObjectURL(u.url)); urls.clear(); blijvend(); toon(); await dicht(true); toast('Je back-up is teruggezet'); });
  $('#bk1').onclick = doe(false); if ($('#bk2')) $('#bk2').onclick = doe(true);
}

/* ---------- Bestanden kiezen ---------- */
function kiesBestand(o, fn) {
  const i = document.createElement('input'); i.type = 'file'; Object.assign(i, o); if (o.camera) i.setAttribute('capture', 'environment');
  i.style.display = 'none'; document.body.append(i); i.onchange = () => { const l = [...i.files]; i.remove(); if (l.length) veilig(fn)(l); }; i.oncancel = () => i.remove(); i.click();
}
const gekozen = l => { if (l.length === 1) formulier(null, l[0]); else { if (l.length > 40) toast('Per keer 40 foto’s: de eerste 40 worden verwerkt', null, null, 5000); bulk(l.slice(0, 40)); } };

/* ---------- Acties ---------- */
const wijzig = async (id, w) => put('items', id, { ...S.items[id], ...w });
const A = {
  tab: d => { tab = d.v; history.replaceState(null, '', '#' + tab); toon(); scrollTo(0, 0); },
  cat: d => { st.cat = d.v; scherm.querySelectorAll('[data-act=cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st.cat)); rooster(); },
  open: d => toonStuk(d.id), dicht: () => dicht(), filters: toonFilters, instellingen, backup,
  terug: () => kiesBestand({ accept: '.zip,application/zip' }, l => terugzetten(l[0])),
  nieuw: () => open('Toevoegen', `<button class="knop hoofd" data-act="n-kies">${ic('beeld')}Foto’s kiezen</button><button class="knop" data-act="n-camera">${ic('camera')}Foto nemen</button><button class="knop" data-act="n-zonder">${ic('pen')}Zonder foto</button><p class="mut klein">Je kan tot 40 foto’s tegelijk kiezen. De eerste keer laadt de app de uitkniphulp (ongeveer 8 MB), daarna werkt die ook offline.</p>`),
  'n-kies': () => kiesBestand({ accept: 'image/*', multiple: true }, gekozen), 'n-camera': () => kiesBestand({ accept: 'image/*', camera: true }, gekozen), 'n-zonder': () => formulier(),
  'f-kies': () => kiesBestand({ accept: 'image/*' }, l => nieuweFoto(l[0])), 'f-camera': () => kiesBestand({ accept: 'image/*', camera: true }, l => nieuweFoto(l[0])),
  'f-pasaan': async () => { const f = await foto(F.i.fotoId); if (!f) return toast('Deze foto vind ik niet meer.'); if (f.uitgeknipt) { F.bron = await openFoto(f.groot); F.knip = await doorzichtig(f.groot); F.geknipt = true; F.stand = { zoom: 1 / .9, x: 0, y: 0 }; F.vuil = true; tekenForm(); } else await nieuweFoto(f.groot, true); },
  'f-knip': async d => { F.vuil = true; if (d.v) return knipForm(); F.geknipt = false; F.stand = { zoom: 1, x: 0, y: 0 }; tekenForm(); },
  'f-chip': d => fChip(d.g, d.v),
  'x-chip': d => { const f = st.f, g = d.g, v = d.v; if (g === 'sorteer') st.sorteer = v; else if (g === 'was') f.was = f.was === v ? '' : v; else if (g === 'lang') f.lang = !f.lang; else f[g] = f[g].includes(v) ? f[g].filter(x => x !== v) : [...f[g], v]; toon(); toonFilters(); },
  'wis-filters': () => { st.f = leegFilter(); st.zoek = ''; toon(); if (blad.open) toonFilters(); },
  draag: d => draag(d.id), bewerk: d => formulier(S.items[d.id]),
  was: async d => { const w = S.items[d.id].was === 'wasmand'; await wijzig(d.id, { was: w ? 'schoon' : 'wasmand' }); toon(); toonStuk(d.id); },
  gewassen: async () => { const l = items().filter(i => i.was === 'wasmand' && !i.gearchiveerd), zet = w => putAlle('items', l.filter(i => S.items[i.id]).map(i => [i.id, { ...S.items[i.id], was: w }])); await zet('schoon'); st.f.was = ''; toon(); toast(`${l.length} ${l.length === 1 ? 'stuk' : 'stuks'} weer schoon`, 'Ongedaan maken', veilig(async () => { await zet('wasmand'); toon(); })); },
  archief: async d => { const a = !S.items[d.id].gearchiveerd; await wijzig(d.id, { gearchiveerd: a }); toon(); await dicht(true); toast(a ? 'Naar je archief verplaatst' : 'Hangt weer in je kast', 'Ongedaan maken', veilig(async () => { await wijzig(d.id, { gearchiveerd: !a }); toon(); })); },
  weg: async d => { const i = S.items[d.id]; await del('items', d.id); toon(); await dicht(true); toast(`${i.naam} is verwijderd`, 'Ongedaan maken', veilig(async () => { await put('items', i.id, i); toon(); })); },
  'q-bewaar': qBewaar, 'q-wissel': d => { const x = qVan(+d.n); x.geknipt = !x.geknipt; qUrl(x); qRij(x.n); },
  'q-weg': d => { const x = qVan(+d.n); Q.l.splice(Q.l.indexOf(x), 1); if (x.url) URL.revokeObjectURL(x.url); $(`.bulk[data-n="${d.n}"]`).remove(); if (Q.l.length) qKop(); else dicht(true); },
};
/* een bewaarde uitgeknipte foto opnieuw openen mét doorzichtige achtergrond */
async function doorzichtig(blob) { const b = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close(); return c; }

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const f = A[b.dataset.act]; if (f) veilig(f)(b.dataset); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'form') veilig(bewaarForm)(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'zoek') { st.zoek = t.value; rooster(); }
  else if (F && t.form && t.form.id === 'form') { F.vuil = true; if (t.name === 'zoom') { F.stand.zoom = +t.value; F.verf(); } else if (t.name === 'prijs') F.prijs = t.value; else if (t.name) F.i[t.name] = t.value; }
});
document.addEventListener('change', e => {
  const t = e.target, q = t.dataset.q; if (!q || !Q) return; const x = qVan(+t.closest('.bulk').dataset.n);
  if (q === 'kleur') x.i.kleuren = t.value ? [t.value] : [];
  else if (t.value.startsWith('cat:')) Object.assign(x.i, { categorie: t.value.slice(4), soort: '' });
  else if (t.value) x.i = metSoort(x.i, t.value); else Object.assign(x.i, { categorie: '', soort: '' });
  t.closest('.bulk').querySelector('.beeld').className = `beeld t-${x.i.categorie}${x.geknipt ? ' los' : ''}`; qKop();
});

/* ---------- Start ---------- */
let dagNu = vandaag();
document.addEventListener('visibilitychange', () => { if (!document.hidden && vandaag() !== dagNu) { dagNu = vandaag(); toon(); } });
bijWijziging(veilig(async () => { await laad(); toon(); }));
if (TABS[location.hash.slice(1)]) tab = location.hash.slice(1);
try { await laad(); toon(); ruimFotosOp().catch(() => {}); }
catch (e) { console.error(e); scherm.innerHTML = '<section class="leeg"><h2>Je kast gaat niet open</h2><p class="mut">De browser geeft geen toegang tot de opslag. Gebruik je een privévenster? Open de app dan in een gewoon venster.</p></section>'; }

if ('serviceWorker' in navigator) {
  let herlaad = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (herlaad) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(r => {
    const meld = w => { if (navigator.serviceWorker.controller) toast('Er is een nieuwe versie', 'Vernieuwen', () => { herlaad = true; w.postMessage('vernieuw'); }, 20000); };
    if (r.waiting) meld(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') meld(w); }); });
  }).catch(() => {});
}
