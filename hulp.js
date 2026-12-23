/* Gedeelde bouwstenen: iconen, meldingen, vensters, foto's en rekenwerk per kledingstuk. */
import { S, foto } from './store.js';
import { ic, isKledij } from './iconen.js';
import { KLEUR } from './stylist.js';
export { foto };

const $ = (s, r = document) => r.querySelector(s), blad = $('#blad'), scherm = $('#scherm');
export { $, blad, scherm };
export const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const hoofd = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const nieuwId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const LANG = 60;

export { ic };

/* ---------- Hulpjes ---------- */
export const vandaag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dagNr = k => { const [j, m, d] = k.split('-').map(Number); return Date.UTC(j, m - 1, d) / 864e5; };
export const datum = k => new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dagNr(k) * 864e5);
export const euro = c => new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' }).format(c / 100);
/* "49,95", "49.95", "1.250" en "1.250,00" → centen; leeg → null; onzin → NaN */
export function leesPrijs(t) {
  let s = String(t).replace(/[€\s]|euro?s?|,-+$/gi, ''); if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d+(\.\d{0,2})?$/.test(s) ? Math.round(+s * 100) : NaN;
}
export let toastT;
export function toast(tekst, knop, actie, duur) {
  const t = $('#toast'); clearTimeout(toastT); t.innerHTML = `<span>${h(tekst)}</span>${knop ? `<button>${h(knop)}</button>` : ''}`;
  /* een open venster ligt boven alles: zet de melding dan erin */
  const thuis = blad.open ? blad : document.body; if (t.parentElement !== thuis) thuis.append(t); t.style.transform = ''; t.className = 'aan';
  /* niet verdwijnen terwijl je naar een andere app kijkt */
  const weg = () => { if (document.hidden) { toastT = setTimeout(weg, 1500); return; } t.className = ''; };
  if (knop) $('button', t).onclick = () => { weg(); actie(); };
  toastT = setTimeout(weg, duur || (knop ? 7000 : 3200));
}
/* Vegen om te sluiten, in de richting waarlangs iets binnenkwam. Zolang je vinger er is, volgt het precies; daarna beslist afstand of snelheid. */
export function veegWeg(el, greep, kant, sluit) {
  el.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || !greep(e)) return; const y0 = e.clientY; let dy = 0, vast = false, punten = [[e.timeStamp, y0]];
    const schuif = e => {
      if (!e.isPrimary) return; const d = (e.clientY - y0) * kant; if (!vast) { if (Math.abs(d) < 6) return; vast = true; try { el.setPointerCapture(e.pointerId); } catch { /* al losgelaten */ } el.classList.add('sleept'); }
      /* de verkeerde kant op: steeds meer weerstand */
      dy = d > 0 ? d : -Math.sqrt(-d) * 1.6; punten = [...punten.filter(p => e.timeStamp - p[0] < 90), [e.timeStamp, e.clientY]]; el.style.transform = `translateY(${dy * kant}px)`;
    };
    const stop = async e => {
      el.removeEventListener('pointermove', schuif); el.removeEventListener('pointerup', stop); el.removeEventListener('pointercancel', stop); if (!vast) return; el.classList.remove('sleept');
      const [t, y] = punten[0], snel = (e.clientY - y) * kant / Math.max(1, e.timeStamp - t);
      if (e.type === 'pointerup' && dy > 0 && (dy > el.offsetHeight * .35 || dy > 12 && snel > .2)) await sluit(); el.style.transform = '';
    };
    el.addEventListener('pointermove', schuif); el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
  });
}
veegWeg($('#toast'), e => !e.target.closest('button'), 1, () => { clearTimeout(toastT); $('#toast').className = ''; });
veegWeg(blad, e => innerWidth < 700 && e.target.closest('.bkop') && !e.target.closest('button'), 1, () => { thuis = null; return dicht(); });
/* met het toetsenbord gaat alles meteen */
addEventListener('keydown', e => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) document.documentElement.classList.add('toets'); }, true);
addEventListener('pointerdown', () => document.documentElement.classList.remove('toets'), true);
export function vraag(titel, tekst, ja, nee = 'Annuleren') {
  const d = $('#vraag'); d.innerHTML = `<div class="bin"><h2>${h(titel)}</h2><p>${h(tekst)}</p><div class="rij"><button class="knop" value="">${h(nee)}</button><button class="knop hoofd" value="ja">${h(ja)}</button></div></div>`;
  return new Promise(r => { d.returnValue = ''; d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); }); d.onclose = () => r(d.returnValue === 'ja'); d.showModal(); });
}
/* Een fout in gewone taal. Onze eigen fouten zijn al Nederlands (gewone Error); al de rest komt van de browser. */
export function foutTekst(e) {
  const n = (e && e.name) || '', m = String((e && e.message) || '');
  if (n === 'QuotaExceededError') return 'Je opslag is vol, dus dit is niet bewaard. Maak plaats vrij op je toestel en probeer opnieuw.';
  if (/^(TimeoutError|AbortError|NetworkError)$/.test(n) || /failed to fetch|load failed|networkerror|importing a module/i.test(m)) return navigator.onLine === false ? 'Je hebt geen internet. Probeer het opnieuw zodra je verbinding hebt.' : 'De verbinding lukte niet. Probeer het zo meteen opnieuw.';
  if (/^(InvalidStateError|UnknownError|VersionError|TransactionInactiveError|DataError)$/.test(n)) return 'Bewaren lukte even niet. Sluit de app helemaal, open ze opnieuw en probeer het nog eens.';
  if (/^(NotAllowedError|SecurityError)$/.test(n)) return 'Je toestel geeft hiervoor geen toestemming. Je kan dat aanpassen in de instellingen van je browser.';
  return n === 'Error' && m ? m : 'Er ging iets mis. Er is niets gewist. Probeer het nog eens.';
}
export const veilig = fn => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(foutTekst(e), 'Oké', () => {}, 6e5); } };
/* Laat zien dat er iets bezig is. Pas na even wachten, zodat snelle dingen niet flitsen. */
export async function wacht(tekst, belofte) {
  const t = $('#toast'); let ik = null; const k = setTimeout(() => { toast(tekst, null, null, 12e4); ik = document.createElement('i'); ik.className = 'draaier'; ik.setAttribute('aria-hidden', 'true'); t.prepend(ik); }, 250);
  try { return await belofte; } finally { clearTimeout(k); if (ik && t.contains(ik)) { clearTimeout(toastT); t.className = ''; } }
}
export async function knopBezig(b, belofte) {
  const k = setTimeout(() => { if (!$('#vraag').open) { b.classList.add('wacht'); b.setAttribute('aria-busy', 'true'); } }, 350);
  try { return await belofte; } finally { clearTimeout(k); b.classList.remove('wacht'); b.removeAttribute('aria-busy'); }
}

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
  const i = new Image(); i.alt = ''; i.width = 360; i.height = 480; i.src = r.url; el.classList.toggle('los', !!r.los); el.replaceChildren(i, ...el.querySelectorAll('.label'));
}
export const kijker = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { kijker.unobserve(e.target); vulBeeld(e.target); } }), { rootMargin: '400px' });
export const beelden = r => r.querySelectorAll('[data-foto]').forEach(e => kijker.observe(e));
/* zonder foto: het silhouet van de soort, in de kleur van het stuk */
const icoonVan = it => { const k = (KLEUR[(it.kleuren || [])[0]] || {}).hex; return ic(isKledij(it.soort) ? it.soort : isKledij(it.categorie) ? it.categorie : 'kast', it.fotoId ? '' : k); };
/* een licht stuk krijgt een iets donkerder vakje, zodat wit niet wegvalt */
const isLicht = it => { const x = (KLEUR[(it.kleuren || [])[0]] || {}).hex; return !!x && (parseInt(x.slice(1, 3), 16) * .3 + parseInt(x.slice(3, 5), 16) * .59 + parseInt(x.slice(5, 7), 16) * .11) > 178; };
export const beeld = (it, label = '', maat = 'klein') => `<span class="beeld t-${h(it.categorie)}${isLicht(it) ? ' licht' : ''}"${it.fotoId ? ` data-foto="${h(it.fotoId)}" data-maat="${maat}"` : ''}>${icoonVan(it)}${label ? `<span class="label">${h(label)}</span>` : ''}</span>`;

/* ---------- Venster ---------- */
let leegT; const rust = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.matches('.rustig,.toets');
export let vuil = null, bijSluiten = null;
export function open(titel, html, o = {}) {
  const prijs = $('#prijs'); if (prijs) prijs.remove();
  vuil = o.vuil || null; bijSluiten = o.sluit || null; $('#toast').className = ''; document.body.append($('#toast'));
  thuis = null; clearTimeout(leegT); blad.style.transform = '';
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
const kanGroeien = () => !!document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches && !(S.settings.app || {}).rustig && document.visibilityState === 'visible';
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
/* niet ongemerkt weg terwijl je iets aan het invullen bent */
addEventListener('beforeunload', e => { if (blad.open && vuil && vuil()) e.preventDefault(); });
/* na het bewaren: sluiten zonder nog te vragen */
export const isBewaard = () => { vuil = null; };
blad.addEventListener('cancel', e => { if (e.target !== blad) return; e.preventDefault(); dicht(); });
blad.addEventListener('close', () => { document.body.append($('#toast')); const f = bijSluiten; bijSluiten = null; if (f) f();
  /* de inhoud blijft staan tot het venster weggeschoven is; heropen je eerder, dan keert het gewoon om */
  clearTimeout(leegT); const leeg = () => { if (!blad.open) blad.innerHTML = ''; }; if (blad.classList.contains('groeit') || rust()) leeg(); else leegT = setTimeout(leeg, 260); });
blad.addEventListener('pointerdown', e => { blad._bg = e.target === blad; });
blad.addEventListener('click', e => { if (e.target === blad && blad._bg) dicht(); });

/* De schermen zitten in aparte bestanden; app.js vult toon() in zodat elk scherm kan hertekenen. */
export const app = { toon() {} };
export const chipje = (act, g, v, t, aan, extra = '') => `<button type="button" class="chip" data-act="${act}" data-g="${h(g)}" data-v="${h(v)}" aria-pressed="${!!aan}">${extra}${h(t)}</button>`;
export const dagPlus = (k, n) => new Date((dagNr(k) + n) * 864e5).toISOString().slice(0, 10);
