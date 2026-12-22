/* Swipestapel: vijf outfits als kaarten, daarna je twee beste. Zo blijf je niet eindeloos swipen. */
import { S, putAlle } from './store.js';
import { stelVoor } from './stylist.js';
import { $, h, ic, items, beeld, beelden, open, blad, vandaag, toast } from './hulp.js';
import { stylistOpties, lookNaam, lookVan } from './looks.js';
import { pop } from './minijij.js';
import { tril, rustig } from './plezier.js';

const AANTAL = 5, Z = { dag: '', l: [], keus: [], gezien: [] };
const sleutel = ids => [...ids].sort().join(), VLAK = ['roze', 'boter', 'pist', 'lila', 'lucht'];
/* de twee beste: wat je leuk vond, volgens de stylist gerangschikt */
export const besteTwee = (l, keus) => l.filter((_, n) => keus[n]).sort((a, b) => b.score - a.score).slice(0, 2);

export function openStapel(dag) { Z.dag = dag || vandaag(); Z.gezien = []; vul(); }
function vul() {
  const vraag = vermijd => stelVoor(items(), stylistOpties(Z.dag, { zaad: Math.floor(Math.random() * 1e6), vermijd }), AANTAL).outfits;
  let l = vraag(Z.gezien); if (!l.length && Z.gezien.length) { Z.gezien = []; l = vraag([]); }
  if (!l.length) return toast('Ik vind nog geen outfits met schone stukken.');
  Z.l = l; Z.keus = []; Z.gezien.push(...l.map(o => sleutel(o.itemIds)));
  open('Swipe je outfit', `<div id="stapel"><div class="kaarten">${l.map(kaart).join('')}</div><p class="mut klein stapeltel" role="status"></p>
    <div class="stapelknoppen"><button class="rond" data-act="stapel-kies" data-v="" aria-label="Overslaan">${ic('sluit')}</button><button class="rond klein" data-act="stapel-terug" aria-label="Vorige kaart terughalen">${ic('terug')}</button><button class="rond ja" data-act="stapel-kies" data-v="1" aria-label="Leuk">${ic('hart')}</button></div></div>`);
  leg(); $('.kaarten', blad).addEventListener('pointerdown', pak);
}
const kaart = (o, n) => `<article class="skaart v-${VLAK[n % 5]}" data-n="${n}"><span class="stempel ja" aria-hidden="true">Leuk</span><span class="stempel nee" aria-hidden="true">Volgende</span>${pop(o.itemIds, {})}<div class="sstukken">${o.itemIds.slice(0, 5).map(id => beeld(S.items[id])).join('')}</div><div class="stekst"><h3>${h(o.titel)}</h3>${o.redenen[0] ? `<p>${h(o.redenen[0])}</p>` : ''}</div></article>`;
/* elke kaart op haar plek in de stapel leggen */
function leg() {
  const nu = Z.keus.length; blad.querySelectorAll('.skaart').forEach((k, n) => {
    const d = n - nu; k.style.setProperty('--d', Math.max(0, Math.min(d, 3))); k.style.zIndex = 10 - n; k.inert = d !== 0; k.classList.toggle('diep', d > 2); k.classList.remove('sleept'); k.querySelectorAll('.stempel').forEach(s => { s.style.opacity = ''; });
    k.style.transform = d < 0 ? `translateX(${Z.keus[n] ? 130 : -130}%) rotate(${Z.keus[n] ? 18 : -18}deg)` : ''; k.classList.toggle('weg', d < 0);
  });
  $('.stapeltel', blad).textContent = nu < Z.l.length ? `Outfit ${nu + 1} van ${Z.l.length}. Naar rechts is leuk, naar links is overslaan.` : ''; $('[data-act=stapel-terug]', blad).disabled = !nu;
}
function kies(ja) {
  if (Z.keus.length >= Z.l.length || !$('#stapel')) return; Z.keus.push(!!ja); tril(ja ? 'vast' : 'tik'); leg();
  if (Z.keus.length === Z.l.length) { const l = Z.l; setTimeout(() => { if (Z.l === l && Z.keus.length === l.length && $('#stapel')) uitslag(); }, rustig() || document.documentElement.classList.contains('toets') ? 0 : 240); }
}
function pak(e) {
  const k = e.target.closest('.skaart'); if (!k || k.inert || e.button || !e.isPrimary) return; const x0 = e.clientX, y0 = e.clientY, b = k.offsetWidth, [ja, nee] = k.querySelectorAll('.stempel'); let dx = 0, vast = false, punten = [[e.timeStamp, x0]]; k.style.removeProperty('--duur');
  const schuif = e => {
    if (!e.isPrimary) return; dx = e.clientX - x0; punten = [...punten.filter(p => e.timeStamp - p[0] < 90), [e.timeStamp, e.clientX]]; if (!vast) { if (Math.abs(dx) < 7) return; if (Math.abs(e.clientY - y0) > Math.abs(dx) * 1.4) return los(); vast = true; try { k.setPointerCapture(e.pointerId); } catch { /* al losgelaten */ } k.classList.add('sleept'); }
    k.style.transform = `translate(${dx}px,${Math.abs(dx) * .04}px) rotate(${dx / b * 14}deg)`; ja.style.opacity = Math.max(0, Math.min(1, dx / b * 3.5)); nee.style.opacity = Math.max(0, Math.min(1, -dx / b * 3.5));
  };
  const los = () => { k.removeEventListener('pointermove', schuif); k.removeEventListener('pointerup', klaar); k.removeEventListener('pointercancel', stop); };
  const stop = () => { los(); leg(); };
  /* ver genoeg, of een korte vlugge veeg. De kaart vliegt weg met de vaart van je vinger. */
  const klaar = e => {
    los(); const [t, x] = punten[0], snel = (e.clientX - x) / Math.max(1, e.timeStamp - t), mee = snel * dx > 0;
    if (!vast || !(Math.abs(dx) > b * .28 && (mee || Math.abs(snel) < .3) || Math.abs(dx) > 14 && mee && Math.abs(snel) > .3)) return leg();
    k.style.setProperty('--duur', Math.round(Math.max(160, Math.min(280, b * 1.3 / Math.max(.1, Math.abs(snel))))) + 'ms'); kies(dx > 0);
  };
  k.addEventListener('pointermove', schuif); k.addEventListener('pointerup', klaar); k.addEventListener('pointercancel', stop);
}
async function uitslag() {
  const top = besteTwee(Z.l, Z.keus), leuk = Z.l.filter((_, n) => Z.keus[n]), straks = Z.dag > vandaag();
  $('#stapel').innerHTML = `<h3 tabindex="-1">${top.length > 1 ? 'Jouw twee beste' : top.length ? 'Dit is hem' : 'Niets voor jou bij?'}</h3>${top.length ? `<div class="besten n${top.length}">${top.map((o, n) => { const x = h(o.itemIds.join()), vast = !!lookVan(o.itemIds); return `<article class="beste v-${VLAK[n]}">${pop(o.itemIds, {})}<button class="hart" data-act="hart" data-ids="${x}" aria-pressed="${vast}" aria-label="${vast ? 'Outfit niet meer bewaren' : 'Outfit bewaren'}">${ic('hart')}</button><b>${h(lookNaam(o.itemIds))}</b><div class="sstukken">${o.itemIds.slice(0, 4).map(id => beeld(S.items[id])).join('')}</div><button class="knop ${n ? 'blush' : 'hoofd'}" data-act="draag-outfit" data-ids="${x}" data-dag="${Z.dag}">${straks ? 'Plan in' : 'Dit wordt het'}</button></article>`; }).join('')}</div>` : '<p class="mut">Geen probleem. Ik zoek vijf andere, of vertel je stylist wat je wel wil.</p>'}<button class="knop${top.length ? '' : ' hoofd'}" data-act="stapel-nieuw">${ic('dobbel')}Vijf nieuwe kaarten</button>`;
  beelden(blad); $('#stapel h3').focus({ preventScroll: true }); if (top.length) tril('roffel');
  /* wat je leuk vond, weegt mee in volgende voorstellen; overslaan telt niet tegen een outfit */
  if (leuk.length) await putAlle('meningen', leuk.map(o => ['look-' + sleutel(o.itemIds).slice(0, 200), { itemIds: o.itemIds, goed: true }]));
}
blad.addEventListener('keydown', e => { if (!$('#stapel .kaarten') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault(); kies(e.key === 'ArrowRight'); });
export const acties = { stapel: d => openStapel(d.dag), 'stapel-kies': d => kies(!!d.v), 'stapel-terug': () => { if (!Z.keus.length || Z.keus.length === Z.l.length) return; Z.keus.pop(); leg(); }, 'stapel-nieuw': vul };
