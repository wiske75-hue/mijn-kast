/* Outfits & Stylist-studio: de outfit-slotmachine en je bewaarde looks */
import { S } from './store.js';
import { beoordeelLook, maakContext, soortInfo } from './stylist.js';
import { app, $, h, ic, scherm, vandaag, items, beeld, beelden, fotoUrl } from './hulp.js';
import { stylistOpties, lookKaart, lookVan, weerOp } from './looks.js';
import { pop, kleedAan } from './minijij.js';
import { weerSpul } from './weer.js';
import { tril, rustig, poseKnop } from './plezier.js';
import { toonInspo } from './inspo-scherm.js';
import { toonBeste, bijTonen } from './beste.js';

/* banen: top + jas/laagje, broek/rok/kleedje, schoenen + tas. Elke rij heeft één slotje. */
const RIJ = [['top', 'jas'], ['mid'], ['sch', 'tas']], TITEL = ['Boven', 'Onder of kleedje', 'Schoenen & tas'];
const NAAM = { top: 'Bovenstuk', jas: 'Jas of laagje', mid: 'Broek, rok of kleedje', sch: 'Schoenen', tas: 'Tas' }, ZONDER = { jas: 'Zonder jas', tas: 'Zonder tas' };
const G = { rolt: 0, deel: 'slot', k: {}, slot: [false, false, false], seizoen: true, schoon: true, ctx: null, schaal: null };
let L = {};
const isKleed = id => id && S.items[id] && S.items[id].categorie === 'kleedje';
function lijsten() {
  const ok = i => !i.gearchiveerd && !i.verborgen && soortInfo(i).f > .5 && (!G.schoon || i.was !== 'wasmand') && (!G.seizoen || !(i.seizoenen || []).length || i.seizoenen.some(s => G.ctx.seizoenen.includes(s)));
  const van = (baan, f) => { const r = RIJ.findIndex(x => x.includes(baan)); return items().filter(i => f(i) && (ok(i) || (G.slot[r] || i.verborgen && !i.gearchiveerd) && G.k[baan] === i.id)).sort((a, b) => b.id.localeCompare(a.id)).map(i => i.id); };
  const c = x => i => i.categorie === x, laag = i => !!soortInfo(i).laag;
  L = { top: van('top', i => c('bovenstuk')(i) && !laag(i)), jas: [null, ...van('jas', i => c('jas')(i) || laag(i))], sch: van('sch', c('schoenen')), tas: [null, ...van('tas', c('tas'))] };
  /* bovenste rij op slot met een bovenstuk: dan enkel nog broeken en rokken */
  L.mid = [...van('mid', c('onderstuk')), ...(G.slot[0] && !isKleed(G.k.mid) ? [] : van('mid', c('kleedje')))];
  for (const b in L) if (!L[b].includes(G.k[b] ?? null)) G.k[b] = L[b][0] ?? null;
}
const nuIds = (k = G.k) => [isKleed(k.mid) ? null : k.top, k.mid, k.jas, k.sch, k.tas].filter(Boolean);
const kies = l => l[Math.floor(Math.random() * l.length)] ?? null;
/* een echte jas kiest de gebruiker zelf: draaien voegt er geen toe en haalt er geen weg */
const isJas = id => (S.items[id] || {}).categorie === 'jas';
function gok() { const k = { ...G.k }; RIJ.forEach((r, n) => { if (!G.slot[n]) r.forEach(b => { k[b] = b !== 'jas' ? kies(L[b]) : isJas(k.jas) ? k.jas : kies(L.jas.filter(id => !isJas(id))); }); }); return k; }
const score = k => beoordeelLook(nuIds(k).map(id => S.items[id]), G.ctx);
function oordeel() {
  const ids = nuIds(), el = $('#oordeel'); if (!el) return;
  const vol = G.k.mid && (isKleed(G.k.mid) || G.k.top);
  if (!vol) { $('.podium.klein', scherm).classList.remove('goud'); el.innerHTML = '<b>Nog niet compleet</b><span>Voeg een bovenstuk en een broek of rok toe, of een kleedje.</span>'; return; }
  if (!G.schaal) { const slot = G.slot; G.slot = [false, false, false]; G.schaal = Array.from({ length: 90 }, () => score(gok()).score).sort((a, b) => a - b); G.slot = slot; }
  const r = score(G.k), deel = G.schaal.filter(s => s < r.score).length / G.schaal.length;
  const [t, n] = deel > .8 && r.kleur >= .7 ? ['Topmatch!', 4] : deel > .55 ? ['Mooie match', 3] : deel > .25 ? ['Kan zeker', 2] : ['Schuurt een beetje', 1];
  const top = n === 4; $('.podium.klein', scherm).classList.toggle('goud', top); if (G.net) { G.net = false; if (top) tril('roffel'); }
  el.innerHTML = `<b>${t}</b><span class="punten" aria-hidden="true">${[1, 2, 3, 4].map(x => `<i${x <= n ? ' class="vol"' : ''}></i>`).join('')}</span><span>${h(r.letOp.find(x => !/^Neem een paraplu/.test(x)) || r.redenen[0] || 'Probeer eens een andere kleur bij de schoenen of tas.')}</span>`;
  const b = $('#studiohart'), vast = !!lookVan(ids); b.dataset.ids = $('#studiodraag').dataset.ids = ids.join(); b.setAttribute('aria-pressed', vast); b.setAttribute('aria-label', vast ? 'Outfit niet meer bewaren' : 'Outfit bewaren');
}
const tegel = (b, id) => `<div class="tegel">${id ? beeld(S.items[id], S.items[id].was === 'wasmand' ? 'In de was' : '') : `<span class="beeld zonder">${ZONDER[b]}</span>`}</div>`;
const baan = b => `<div class="baanvak${b === 'top' && isKleed(G.k.mid) ? ' uit' : ''}" data-b="${b}">${L[b].length ? `<div class="baan" data-baan="${b}" tabindex="0" role="group" aria-label="${NAAM[b]}, swipe om te kiezen">${L[b].map(id => tegel(b, id)).join('')}</div>${L[b].length > 1 ? `<button class="pijl l" data-act="schuif" data-b="${b}" data-n="-1" aria-label="Vorige: ${NAAM[b]}">${ic('links')}</button><button class="pijl r" data-act="schuif" data-b="${b}" data-n="1" aria-label="Volgende: ${NAAM[b]}">${ic('rechts')}</button>` : ''}` : `<div class="tegel"><span class="beeld zonder">Nog geen ${NAAM[b].toLowerCase()}</span></div>`}${b === 'top' ? '<span class="nietnodig">Je draagt een kleedje</span>' : ''}</div>`;

let wachters = [];
export function toonStudio() {
  app.adres(); wachters.forEach(w => w.disconnect()); wachters = []; G.rolt = 0;
  const kop = u => `<header class="kop"><div><h1>Studio</h1><p class="mut">${u}</p></div><button class="rond" data-act="stijl" aria-label="Mijn stijl">${ic('filter')}</button></header><div class="seg deel">${[['slot', 'Slotmachine'], ['beste', 'Beste outfits'], ['inspo', 'Inspo-Match']].map(([k, t]) => `<button data-act="g-deel" data-v="${k}" aria-pressed="${G.deel === k}">${t}</button>`).join('')}</div>`;
  if (G.deel === 'inspo') return toonInspo(kop('Zie iets moois, draag het zelf'));
  if (G.deel === 'beste') return toonBeste(kop('De sterkste combinaties uit je kast'));
  G.ctx = maakContext(stylistOpties(vandaag())); G.schaal = null; lijsten();
  const looks = Object.values(S.looks).sort((a, b) => b.id.localeCompare(a.id)), kan = items().some(i => !i.gearchiveerd && ['bovenstuk', 'onderstuk', 'kleedje'].includes(i.categorie));
  scherm.innerHTML = `${kop('Swipe, zet vast en bewaar')}
    ${kan ? `<section class="slot"><div class="podium klein">${pop(nuIds(), weerSpul(weerOp(vandaag())))}${poseKnop}<div class="jury"><div id="oordeel" aria-live="polite"></div><div class="rij"><button class="knop hoofd" data-act="draai"${G.slot.every(Boolean) ? ' disabled' : ''}>${ic('dobbel')}Draai</button><button class="rond hartknop" id="studiohart" data-act="hart-studio" aria-label="Outfit bewaren">${ic('hart')}</button></div></div></div>${RIJ.map((r, n) => `<div class="slotrij${G.slot[n] ? ' vast' : ''}" data-rij="${n}"><div class="banen n${r.length}">${r.map(baan).join('')}</div><button class="slotje" data-act="slot" data-n="${n}" aria-pressed="${G.slot[n]}" aria-label="${TITEL[n]} ${G.slot[n] ? 'losmaken' : 'vastzetten'}">${ic(G.slot[n] ? 'slot' : 'slotopen')}</button></div>`).join('')}
      <button class="knop breed" id="studiodraag" data-act="draag-outfit" data-ids="">Dit draag ik vandaag</button><div class="chips"><button class="chip" data-act="g-filter" data-v="seizoen" aria-pressed="${G.seizoen}">Voor dit seizoen</button><button class="chip" data-act="g-filter" data-v="schoon" aria-pressed="${G.schoon}">Enkel schoon</button></div></section>` : '<section class="leeg"><h2>Eerst wat kleren</h2><p class="mut">Voeg minstens een bovenstuk en een broek, of een kleedje toe. Dan kan je hier beginnen swipen.</p><button class="knop hoofd" data-act="nieuw">Kledingstuk toevoegen</button></section>'}
    <section class="blok"><h2>Mijn outfits${looks.length ? ` <span class="mut">${looks.length}</span>` : ''}</h2>${looks.length ? `<div class="rooster">${looks.map(lookKaart).join('')}</div>` : `<p class="begin">${ic('hart')}<span>Mooie match gedraaid? Tik op het hartje en je vindt ze hier terug.</span></p>`}</section>`;
  beelden($('.blok', scherm));
  scherm.querySelectorAll('.baan').forEach(el => {
    const b = el.dataset.baan, w = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { w.unobserve(e.target); fotoIn(e.target); } }), { root: el, rootMargin: '0px 300%' });
    wachters.push(w); el.querySelectorAll('[data-foto]').forEach(x => w.observe(x));
    el.scrollLeft = Math.max(0, L[b].indexOf(G.k[b] ?? null)) * el.clientWidth;
    let t; el.addEventListener('scroll', () => { gekozen(b, el); clearTimeout(t); t = setTimeout(() => { if (el.isConnected && !G.rolt) oordeel(); }, 90); }, { passive: true });
  });
  if (kan) oordeel();
}
const fotoIn = async el => { const r = await fotoUrl(el.dataset.foto, 'klein').catch(() => null); if (r) { const i = new Image(); i.alt = ''; i.width = 360; i.height = 480; i.src = r.url; el.classList.toggle('los', !!r.los); el.replaceChildren(i, ...el.querySelectorAll('.label')); } };
function gekozen(b, el) {
  if (!el.isConnected || !el.clientWidth || el.dataset.rolt) return; const id = L[b][Math.round(el.scrollLeft / el.clientWidth)] ?? null; if (id === (G.k[b] ?? null)) return;
  G.k[b] = id; if (b === 'mid') $('[data-b=top]', scherm).classList.toggle('uit', !!isKleed(id));
  tril('tik');
  kleedAan($('.slot [data-pop]', scherm), nuIds()); $('#studiohart').dataset.ids = $('#studiodraag').dataset.ids = nuIds().join();
}
function rolNaar(b, id) {
  const el = $(`[data-baan=${b}]`, scherm), n = L[b].indexOf(id ?? null); if (!el || n < 0) return; const w = el.clientWidth, nu = Math.round(el.scrollLeft / w);
  /* ver weg? eerst dichterbij springen, dan de laatste stukken laten rollen zoals een echte slotmachine */
  if (Math.abs(n - nu) > 7) { el.style.scrollSnapType = 'none'; el.scrollLeft = (n - Math.sign(n - nu) * 6) * w; el.style.scrollSnapType = ''; }
  el.scrollTo({ left: n * w, behavior: rustig() ? 'auto' : 'smooth' });
}
/* de draai: elke rol loopt met wat vaart, schiet een tikje door en klikt vast. Raak je een rol aan, dan stopt ze meteen. */
const UIT = t => { const c = 1.35, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
function rol(b, id, nr) {
  const el = $(`[data-baan=${b}]`, scherm), n = L[b].indexOf(id ?? null); if (!el || n < 0) return;
  const vak = el.parentElement, w = el.getBoundingClientRect().width, nu = Math.round(el.scrollLeft / w), stap = Math.min(5 + nr, Math.max(n, L[b].length - 1 - n)), kant = n === nu ? n > 0 ? 1 : -1 : Math.sign(n - nu), van = Math.max(0, Math.min(L[b].length - 1, Math.abs(n - nu) > stap ? n - kant * stap : nu)), duur = 620 + nr * 210; let start = 0, stop = false;
  G.rolt++; el.dataset.rolt = 1; el.style.scrollSnapType = 'none'; el.scrollLeft = van * w; vak.classList.add('rolt');
  const klaar = echt => {
    el.removeEventListener('pointerdown', rem); if (!el.isConnected) return; delete el.dataset.rolt; if (echt) el.scrollLeft = n * w; el.style.scrollSnapType = ''; vak.classList.remove('rolt'); G.rolt = Math.max(0, G.rolt - 1); gekozen(b, el);
    if (echt) { vak.classList.remove('klik'); void vak.offsetWidth; vak.classList.add('klik'); }
    if (!G.rolt) { G.net = echt; oordeel(); }
  }, rem = () => { stop = true; };
  el.addEventListener('pointerdown', rem);
  const f = t => { if (!el.isConnected) return; start ||= t; const p = Math.min(1, (t - start) / duur); if (stop) return klaar(false); el.scrollLeft = (van + (n - van) * UIT(p)) * w; p < 1 ? requestAnimationFrame(f) : klaar(true); };
  requestAnimationFrame(f);
}
bijTonen(() => toonStudio());
export const inInspo = () => G.deel === 'inspo';
export const inBeste = () => G.deel === 'beste';
export const naarBeste = () => { G.deel = 'beste'; };
export const naarInspo = () => { G.deel = 'inspo'; };
export const naarSlot = () => { G.deel = 'slot'; };
export function naarStudio(ids) {
  G.deel = 'slot';  G.slot = [false, false, false]; G.seizoen = G.schoon = false; G.k = { jas: null, tas: null };
  for (const id of ids) { const i = S.items[id]; if (!i) continue; const b = soortInfo(i).laag || i.categorie === 'jas' ? 'jas' : { bovenstuk: 'top', onderstuk: 'mid', kleedje: 'mid', schoenen: 'sch', tas: 'tas' }[i.categorie]; if (b && (b !== 'jas' || !G.k.jas || i.categorie === 'jas')) G.k[b] = id; }
}
export const acties = {
  'g-deel': d => { G.deel = d.v; toonStudio(); scrollTo(0, 0); },
  slot: d => { G.slot[+d.n] = !G.slot[+d.n]; const y = scrollY; toonStudio(); scrollTo(0, y); tril(G.slot[+d.n] ? 'vast' : 'los'); const b = $(`.slotje[data-n="${d.n}"]`); if (b) { b.focus({ preventScroll: true }); b.classList.add(G.slot[+d.n] ? 'dichtklap' : 'openklap'); } },
  'g-filter': d => { G[d.v] = !G[d.v]; toonStudio(); },
  schuif: d => { const el = $(`[data-baan=${d.b}]`), n = L[d.b].length; const i = (Math.round(el.scrollLeft / el.clientWidth) + +d.n + n) % n; rolNaar(d.b, L[d.b][i]); },
  draai: () => {
    if (!L.mid.length || G.rolt) return; const nu = nuIds().join(), l = Array.from({ length: 70 }, gok).filter(k => k.mid && nuIds(k).join() !== nu).map(k => ({ k, s: score(k).score })).sort((a, b) => b.s - a.s).slice(0, 7);
    if (!l.length) return; const k = kies(l).k; const banen = RIJ.flat().filter(b => k[b] !== G.k[b]); if (rustig()) banen.forEach(b => rolNaar(b, k[b])); else banen.forEach((b, n) => rol(b, k[b], n));
  },
};
