/* Gedeelde bouwstenen: iconen, meldingen, vensters, foto's en rekenwerk per kledingstuk. */
import { S, foto } from './store.js';
export { foto };

const $ = (s, r = document) => r.querySelector(s), blad = $('#blad'), scherm = $('#scherm');
export { $, blad, scherm };
export const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const hoofd = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const nieuwId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const LANG = 60;

/* ---------- Iconen ---------- */
export const P = {
  staaf: '<path d="M5 20v-6M12 20V5M19 20v-9"/>',
  oog: '<path d="M3 12c2.200-4 5.200-6 9-6s6.800 2 9 6c-2.200 4-5.200 6-9 6s-6.800-2-9-6z"/><circle cx="12" cy="12" r="2.800"/>', oogdicht: '<path d="M3 10c2.200 3.600 5.200 5.400 9 5.400s6.800-1.800 9-5.400M5.500 13 4 15.500M12 15.500v3M18.500 13l1.500 2.500"/>', boek: '<path d="M12 6.500C10 5 7.500 4.500 4 4.800v13.400c3.500-.3 6 .2 8 1.700 2-1.500 4.500-2 8-1.700V4.800c-3.500-.3-6 .2-8 1.700zM12 6.500v13.400"/>', ster: '<path d="m12 3.800 2.400 5.200 5.600.7-4.100 3.900 1.100 5.600-5-2.800-5 2.800 1.100-5.600L4 9.700l5.600-.7z"/>', alles: '<rect x="4" y="4" width="7" height="7" rx="2.500"/><rect x="13" y="4" width="7" height="7" rx="2.500"/><rect x="4" y="13" width="7" height="7" rx="2.500"/><rect x="13" y="13" width="7" height="7" rx="2.500"/>', doos: '<path d="M4 8.500h16V17a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 17zM3.500 4.500h17v4h-17zM10 12h4"/>',
  vandaag: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  kast: '<path d="M12 8.5V8a2.2 2.2 0 1 0-2.2-2.2M12 8.5 3.4 15a1.6 1.6 0 0 0 1 2.9h15.2a1.6 1.6 0 0 0 1-2.9z"/>',
  outfits: '<rect x="3.5" y="3.5" width="9" height="11" rx="3"/><rect x="14.5" y="6" width="6" height="7" rx="2.4"/><rect x="8.5" y="16.5" width="10" height="4.5" rx="2.2"/>',
  inpakken: '<rect x="4" y="7.5" width="16" height="12.5" rx="4"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M9 12v4M15 12v4"/>',
  slot: '<rect x="5" y="10.500" width="14" height="9.500" rx="3.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', slotopen: '<rect x="5" y="10.500" width="14" height="9.500" rx="3.500"/><path d="M8 10.500V8a4 4 0 0 1 7.700-1.500"/>', hart: '<path d="M12 20s-7.500-4.600-7.500-10.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/>', dobbel: '<path d="M4 8h3.500c4 0 5 8 9 8H20M4 16h3.500c1.500 0 2.600-1.100 3.500-2.600M14 9.600c.8-1 1.700-1.600 2.500-1.600H20M17.500 5.500 20 8l-2.500 2.500M17.500 13.500 20 16l-2.500 2.500"/>', links: '<path d="m14 6-6 6 6 6"/>', rechts: '<path d="m10 6 6 6-6 6"/>', zon: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.400"/>', wolk: '<path d="M7.500 18a4 4 0 0 1-.4-8 5.200 5.200 0 0 1 10-.6A4.300 4.300 0 0 1 16.500 18z"/>', regen: '<path d="M7.500 14.500a3.800 3.800 0 0 1-.4-7.500 5.200 5.200 0 0 1 10-.6 4.100 4.100 0 0 1-.6 8.100zM8.500 17.500l-1 2.500M12.500 17.500l-1 2.500M16.500 17.500l-1 2.500"/>', sneeuw: '<path d="M12 3.500v17M4.600 7.800l14.800 8.500M19.400 7.800 4.600 16.300M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500"/>', onweer: '<path d="M7.500 14.500a3.800 3.800 0 0 1-.4-7.500 5.200 5.200 0 0 1 10-.6 4.100 4.100 0 0 1-.6 8.100M12.500 11 10 15.500h3.500L11.500 20"/>', mist: '<path d="M5 8h14M4 12h12M8 16h12"/>', duim: '<path d="M7.500 11v8.500M7.500 11l3.800-7c1.600 0 2.500 1.100 2.200 2.600L13 9.500h4.700a2 2 0 0 1 2 2.400l-1.200 6a2 2 0 0 1-2 1.600H7.500M4.500 11v8.500"/>',
  mij: '<circle cx="12" cy="8.500" r="5"/><path d="M7 8c2.500 0 4-1.300 5-3 1 1.700 2.500 3 5 3M5 20c.6-3.800 3.300-6 7-6s6.400 2.200 7 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', sluit: '<path d="m6 6 12 12M18 6 6 18"/>', zoek: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  tandwiel: '<path d="M4 7h16M4 12h16M4 17h16"/>', camera: '<path d="M4 9a2.5 2.5 0 0 1 2.5-2.5H8L9.5 4.5h5L16 6.5h1.5A2.5 2.5 0 0 1 20 9v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17z"/><circle cx="12" cy="13" r="3.4"/>',
  beeld: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="9" cy="9.5" r="1.4"/><path d="m5 17 4.5-4.5 3.5 3.5 2.5-2.5 4 4"/>', pen: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', vink: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  bovenstuk: '<path d="M8.5 4 4 6.5l1.5 4L8 9.7V20h8V9.7l2.5.8L20 6.500 15.500 4a3.500 3.500 0 0 1-7 0z"/>', onderstuk: '<path d="M7 4h10l1.500 16h-4.500L12 9.500 10 20H5.500z"/>',
  kleedje: '<path d="M9 3v3l1.500 4L6 20h12l-4.500-10L15 6V3M9 6c2 1.500 4 1.500 6 0"/>', jas: '<path d="M9 4 5 6 3.500 17H7v3h10v-3h3.500L19 6l-4-2-3 4zM12 8v12"/>',
  schoenen: '<path d="M4 8v8.500h16V15c0-2-2-2.500-4-3l-4-4-2 1.500z"/>', tas: '<path d="M5 10h14l1 10H4zM8.500 10V8a3.500 3.500 0 0 1 7 0v2"/>', accessoire: '<circle cx="7" cy="13" r="3.500"/><circle cx="17" cy="13" r="3.500"/><path d="M10.500 12.500c1-.8 2-.8 3 0"/>',
};
export const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

/* ---------- Hulpjes ---------- */
export const vandaag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dagNr = k => { const [j, m, d] = k.split('-').map(Number); return Date.UTC(j, m - 1, d) / 864e5; };
export const datum = k => new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dagNr(k) * 864e5);
export const euro = c => new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' }).format(c / 100);
/* "49,95", "49.95", "1.250" en "1.250,00" → centen; leeg → null; onzin → NaN */
export function leesPrijs(t) {
  let s = String(t).replace(/[€\s]/g, ''); if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d{0,2})?$/.test(s) ? Math.round(+s * 100) : NaN;
}
export let toastT;
export function toast(tekst, knop, actie, duur) {
  const t = $('#toast'); clearTimeout(toastT); t.innerHTML = `<span>${h(tekst)}</span>${knop ? `<button>${h(knop)}</button>` : ''}`;
  /* een open venster ligt boven alles: zet de melding dan erin */
  (blad.open ? blad : document.body).append(t); t.className = 'aan';
  const weg = () => { t.className = ''; };
  if (knop) $('button', t).onclick = () => { weg(); actie(); };
  toastT = setTimeout(weg, duur || (knop ? 7000 : 3200));
}
export function vraag(titel, tekst, ja, nee = 'Annuleren') {
  const d = $('#vraag'); d.innerHTML = `<div class="bin"><h2>${h(titel)}</h2><p>${h(tekst)}</p><div class="rij"><button class="knop" value="">${h(nee)}</button><button class="knop hoofd" value="ja">${h(ja)}</button></div></div>`;
  return new Promise(r => { d.returnValue = ''; d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); }); d.onclose = () => r(d.returnValue === 'ja'); d.showModal(); });
}
export const veilig = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(e && e.name === 'QuotaExceededError' ? 'Je opslag is vol. Maak eerst plaats op je toestel.' : (e && e.message) || 'Er ging iets mis.'); } };

/* ---------- Gegevens ---------- */
export const items = () => Object.values(S.items);
export let gedragen = {};
export function telDagen() {
  gedragen = {};
  for (const [dag, d] of Object.entries(S.dagen)) for (const id of new Set((d.outfits || []).filter(o => o.gedragen).flatMap(o => o.itemIds))) {
    const g = gedragen[id] = gedragen[id] || { n: 0, laatst: '' }; g.n++; if (dag > g.laatst) g.laatst = dag;
  }
}
export const keer = it => (it.gedragenVooraf || 0) + (gedragen[it.id] ? gedragen[it.id].n : 0);
export const laatst = it => gedragen[it.id] ? gedragen[it.id].laatst : null;
/* volgtSinds: overgezet uit een andere app; pas vanaf dan weten we echt wat je draagt */
export const sindsWanneer = it => [laatst(it) || it.gemaakt || vandaag(), it.volgtSinds || ''].sort()[1];
export const langNiet = it => dagNr(vandaag()) - dagNr(sindsWanneer(it)) >= LANG;
export const draagtVandaag = it => laatst(it) === vandaag();
export const kostPerKeer = it => it.prijsCent == null || !keer(it) ? null : it.prijsCent / keer(it);

export const urls = new Map();
export async function fotoUrl(id, maat) {
  const k = id + maat; if (urls.has(k)) return urls.get(k);
  const f = await foto(id); if (!f) return null;
  if (!urls.has(k)) urls.set(k, { url: URL.createObjectURL(f[maat]), los: f.uitgeknipt }); return urls.get(k);
}
export async function vulBeeld(el) {
  const r = await fotoUrl(el.dataset.foto, el.dataset.maat || 'klein').catch(() => null);
  if (!r || !el.isConnected) return;
  const i = new Image(); i.alt = ''; i.src = r.url; el.classList.toggle('los', !!r.los); el.replaceChildren(i, ...el.querySelectorAll('.label'));
}
export const kijker = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { kijker.unobserve(e.target); vulBeeld(e.target); } }), { rootMargin: '400px' });
export const beelden = r => r.querySelectorAll('[data-foto]').forEach(e => kijker.observe(e));
export const beeld = (it, label = '', maat = 'klein') => `<span class="beeld t-${h(it.categorie)}"${it.fotoId ? ` data-foto="${h(it.fotoId)}" data-maat="${maat}"` : ''}>${ic(P[it.categorie] ? it.categorie : 'kast')}${label ? `<span class="label">${h(label)}</span>` : ''}</span>`;

/* ---------- Venster ---------- */
export let vuil = null, bijSluiten = null;
export function open(titel, html, o = {}) {
  vuil = o.vuil || null; bijSluiten = o.sluit || null; $('#toast').className = ''; document.body.append($('#toast'));
  thuis = null;
  blad.innerHTML = `<div class="bin"><div class="bkop"><h2 tabindex="-1">${h(titel)}</h2><button class="rond" data-act="dicht" aria-label="Sluiten">${ic('sluit')}</button></div>${html}</div>`;
  blad.setAttribute('aria-label', titel);
  if (!blad.open) blad.showModal(); blad.scrollTop = 0; $('h2', blad).focus({ preventScroll: true }); beelden(blad);
}
export async function dicht(zeker) {
  if (!zeker && vuil && vuil() && !await vraag('Niet bewaren?', 'Wat je hier invulde, gaat verloren.', 'Weggooien', 'Verder invullen')) return;
  vuil = null; const t = thuis && $(thuis, scherm), foto = $('.fotovlak .beeld', blad); thuis = null;
  if (!zeker && blad.open && foto && kanGroeien() && zichtbaar(t) && zichtbaar(foto)) return groei(foto, () => blad.close(), () => t);
  blad.close();
}
/* ---------- Groeien: de foto in de kast wordt de foto in het venster, en omgekeerd ---------- */
const kanGroeien = () => !!document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches && document.visibilityState === 'visible';
const zichtbaar = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
let thuis = null, loopt = null;
async function groei(van, wissel, naar) {
  if (loopt) loopt.skipTransition(); let doel = null; van.style.viewTransitionName = 'stuk'; blad.classList.add('groeit');
  const v = loopt = document.startViewTransition(async () => { van.style.viewTransitionName = ''; await wissel(); doel = naar(); if (doel) doel.style.viewTransitionName = 'stuk'; });
  v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => { if (doel) doel.style.viewTransitionName = ''; if (loopt === v) { loopt = null; blad.classList.remove('groeit'); } });
  await v.updateCallbackDone;
}
/* van = de foto waarop je tikte; toon() vult het venster */
export async function openVanuit(van, thuisSelector, toon) {
  thuis = null; if (!kanGroeien() || !zichtbaar(van)) { toon(); return; }
  const inVenster = blad.contains(van);
  await groei(van, async () => { toon(); const d = $('.fotovlak .beeld', blad); if (d && d.dataset.foto) { kijker.unobserve(d); await Promise.race([vulBeeld(d).then(() => { const i = $('img', d); if (i) i.style.animation = 'none'; return i && i.decode().catch(() => {}); }), new Promise(r => setTimeout(r, 180))]); } }, () => $('.fotovlak .beeld', blad));
  if (!inVenster) thuis = thuisSelector;
}
/* na het bewaren: sluiten zonder nog te vragen */
export const isBewaard = () => { vuil = null; };
blad.addEventListener('cancel', e => { if (e.target !== blad) return; e.preventDefault(); dicht(); });
blad.addEventListener('close', () => { document.body.append($('#toast')); const f = bijSluiten; bijSluiten = null; blad.innerHTML = ''; if (f) f(); });
blad.addEventListener('pointerdown', e => { blad._bg = e.target === blad; });
blad.addEventListener('click', e => { if (e.target === blad && blad._bg) dicht(); });

/* De schermen zitten in aparte bestanden; app.js vult toon() in zodat elk scherm kan hertekenen. */
export const app = { toon() {} };
export const chipje = (act, g, v, t, aan, extra = '') => `<button type="button" class="chip" data-act="${act}" data-g="${g}" data-v="${h(v)}" aria-pressed="${!!aan}">${extra}${h(t)}</button>`;
export const dagPlus = (k, n) => new Date((dagNr(k) + n) * 864e5).toISOString().slice(0, 10);
