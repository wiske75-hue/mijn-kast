/* Het stickerboek, de sticker die je na het kiezen krijgt, en "Mijn week" */
import { S, put } from './store.js';
import { onderweg, dichtste, STICKERS, verdiend, volgendeSticker, weekStand } from './stickers.js';
import { KLEUR } from './stylist.js';
import { paklijst } from './koffer.js';
import { $, h, hoofd, ic, vandaag, dagNr, datum, items, beeld, open, blad } from './hulp.js';
import { lookNaam } from './looks.js';
import { rustig, tril } from './plezier.js';

/* ---------- De tekeningen ---------- */
const L = 'stroke="#3B1520" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"', R = '#B21454', B = '#F9B9C6', N = '#F9D9C7', G = '#B7D3A2', O = '#EDBB55', W = '#fff';
const glim = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/>`;
const TEKENING = {
  eerste: `<path d="M50 38v-5a9 9 0 1 0-9-9" fill="none" ${L}/><path d="M50 38 13 66c-6 5-3 13 5 13h64c8 0 11-8 5-13z" fill="${B}" ${L}/><path d="M50 74c-14-8-13-20-5-20 3 0 5 3 5 3s2-3 5-3c8 0 9 12-5 20z" fill="${R}"/>`,
  verras: `<path d="M17 45h66v35a7 7 0 0 1-7 7H24a7 7 0 0 1-7-7z" fill="${B}" ${L}/><path d="M12 33h76v15H12z" fill="${N}" ${L}/><path d="M43 33h14v54H43z" fill="${R}" ${L}/><path d="M50 32C36 34 24 27 30 18s18 0 20 14c2-14 14-23 20-14s-6 16-20 14z" fill="${R}" ${L}/>${glim('M24 56v18')}`,
  toon: `<g ${L}><path d="M22 86 8 32l22-6 14 54z" fill="#FBE1E6"/><rect x="36" y="18" width="25" height="66" rx="4" fill="${B}" transform="rotate(3 48 50)"/><path d="M56 80l16-54 21 7-16 54z" fill="${R}"/></g><circle cx="21" cy="38" r="3" fill="#3B1520"/><circle cx="50" cy="28" r="3" fill="#3B1520"/><circle cx="79" cy="38" r="3" fill="#fff"/>`,
  inspo: `<g transform="rotate(-6 50 50)"><rect x="20" y="18" width="60" height="70" rx="6" fill="${W}" ${L}/><rect x="28" y="27" width="44" height="42" rx="3" fill="${N}"/><path d="M42 33 34 39l4 6 4-2v20h16V43l4 2 4-6-8-6a8 8 0 0 1-16 0z" fill="${R}" ${L}/></g><circle cx="52" cy="16" r="8" fill="${O}" ${L}/>`,
  tweede: `<g ${L}><path d="M48 48C38 18 10 14 10 32c0 14 16 22 38 16z" fill="${R}"/><path d="M52 48c10-30 38-34 38-16 0 14-16 22-38 16z" fill="${R}"/><path d="M48 52c-24-2-32 10-26 22 7 12 24 2 26-22z" fill="${B}"/><path d="M52 52c24-2 32 10 26 22-7 12-24 2-26-22z" fill="${B}"/><path d="M50 40v34M50 40c-1-8-5-12-9-14M50 40c1-8 5-12 9-14" fill="none"/></g><circle cx="26" cy="32" r="4" fill="${O}"/><circle cx="74" cy="32" r="4" fill="${O}"/>`,
  kost: `<circle cx="50" cy="52" r="36" fill="${O}" ${L}/><circle cx="50" cy="52" r="27" fill="none" stroke="#3B1520" stroke-opacity=".35" stroke-width="2.5"/><path d="M62 39a15 15 0 1 0 0 26M35 48h19M35 56h19" fill="none" stroke="#3B1520" stroke-width="5" stroke-linecap="round"/><path d="M34 17l6-10 10 8 10-8 6 10z" fill="${R}" ${L}/>${glim('M22 44c2-6 5-10 9-13')}`,
  zomer: `<circle cx="38" cy="38" r="17" fill="${O}" ${L}/><path d="M38 9v5M9 38h5M17 17l4 4M59 17l-4 4" ${L}/><path d="M34 74a14 14 0 0 1-1-28 19 19 0 0 1 36-2 15 15 0 0 1 2 30z" fill="${W}" ${L}/><path d="M40 82l-3 8M54 82l-3 8M68 82l-3 8" stroke="#6E9CC4" stroke-width="5" stroke-linecap="round"/>`,
  regenboog: `<g fill="none" stroke-width="9"><path d="M14 72a36 36 0 0 1 72 0" stroke="${R}"/><path d="M23 72a27 27 0 0 1 54 0" stroke="${O}"/><path d="M32 72a18 18 0 0 1 36 0" stroke="${G}"/></g><path d="M9 72a41 41 0 0 1 82 0M37 72a13 13 0 0 1 26 0" fill="none" ${L}/><path d="M12 84a9 9 0 0 1 2-17 11 11 0 0 1 20 1 8 8 0 0 1 1 16zM65 84a9 9 0 0 1 2-17 11 11 0 0 1 20 1 8 8 0 0 1 1 16z" fill="${W}" ${L}/>`,
  trouw: `<path d="M50 88C6 62 8 22 32 20c10 0 18 10 18 10s8-10 18-10c24 2 26 42-18 68z" fill="${R}" ${L}/><path d="M50 76C20 57 20 32 34 31c8 0 16 10 16 10s8-10 16-10c14 1 14 26-16 45z" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.6" stroke-dasharray="5 5" stroke-linecap="round"/>`,
  rondje: `<path d="M22 12h56a5 5 0 0 1 5 5v64H17V17a5 5 0 0 1 5-5z" fill="${N}" ${L}/><path d="M24 81v7M76 81v7M30 24h40" ${L}/><path d="M33 24v30h12V24zM48 24v38h11V24zM62 24v26h7V24z" fill="${R}" ${L}/><path d="M48 24v38h11V24z" fill="${G}" ${L}/><path d="M17 17 6 25v60l11-4zM83 17l11 8v60l-11-4z" fill="${B}" ${L}/>`,
  koffer: `<path d="M36 32v-9a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v9" fill="none" ${L}/><rect x="12" y="32" width="76" height="52" rx="13" fill="${R}" ${L}/><path d="M30 33v50M70 33v50" stroke="#fff" stroke-opacity=".5" stroke-width="5"/><rect x="42" y="50" width="16" height="12" rx="4" fill="${O}" ${L}/>${glim('M22 43c1-2 3-3 6-3')}`,
  tien: `<path d="M34 58 26 93l24-11 24 11-8-35z" fill="${B}" ${L}/><path d="M50 8l9 6 11-1 4 10 10 5-2 11 5 9-8 8-1 11-11 2-7 8-10-4-10 4-7-8-11-2-1-11-8-8 5-9-2-11 10-5 4-10 11 1z" fill="${O}" ${L}/><path d="M40 33v24M40 33l-6 5" fill="none" stroke="#3B1520" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="59" cy="45" rx="8" ry="12" fill="none" stroke="#3B1520" stroke-width="5.500"/>`,
};
export const plaatje = k => `<svg class="plaatje" viewBox="0 0 100 100" aria-hidden="true">${TEKENING[k]}</svg>`;

/* ---------- Verdienen ---------- */
const gegevens = () => ({ items: items(), dagen: S.dagen, capsules: Object.values(S.capsules), koffers: Object.values(S.reizen).map(r => { const l = paklijst(r, items()), k = [...l.kleren, ...l.rest]; const n = k.filter(x => (r.gepakt || {})[x.k]).length; return { naam: r.naam, n, tot: k.length, vol: k.length > 0 && n === k.length, oud: r.tot < vandaag() }; }) });
const stand = () => verdiend(gegevens(), vandaag()), weg = () => { const g = gegevens(); return onderweg({ ...g, koffers: g.koffers.filter(k => !k.oud) }, vandaag()); };
const telStickers = () => STICKERS.filter(s => S.stickers[s.k]).length;
let bezig = false;
/* na het kiezen: kijken of er een sticker bij mag. Dit mag het noteren zelf nooit in de weg zitten. */
export async function geefSticker(voorkeur) {
  if (bezig) return; bezig = true;
  try {
    const uit = stand(), k = volgendeSticker(uit, S.stickers, vandaag(), voorkeur); if (!k) return;
    await put('stickers', k, { id: k, op: vandaag(), uit: uit[k] }); setTimeout(() => toonPrijs(k), rustig() ? 0 : 1250);
  } catch (e) { console.warn(e); } finally { bezig = false; }
}
let prijsT;
function toonPrijs(k) {
  const s = STICKERS.find(s => s.k === k), oud = $('#prijs'); if (oud) oud.remove(); clearTimeout(prijsT); if (!S.stickers[k]) return;
  const d = document.createElement('div'); d.id = 'prijs'; d.setAttribute('role', 'status');
  d.innerHTML = `<button data-act="stickerboek" data-v="${k}">${plaatje(k)}<span><small>Nieuwe sticker</small><b>${h(s.naam)}</b><span>${h(S.stickers[k].uit)}</span></span></button>`;
  (blad.open ? blad : document.body).append(d); tril('roffel'); prijsT = setTimeout(() => d.remove(), 6500);
}

/* ---------- Het boek ---------- */
function uitleg(k, uit, w = weg()[k]) {
  const s = STICKERS.find(s => s.k === k), heb = S.stickers[k];
  return `<b>${h(s.naam)}</b><span>${heb ? `${h(heb.uit)} Geplakt op ${h(datum(heb.op))}.` : uit[k] ? 'Verdiend! Je krijgt hem bij een volgende outfit die je noteert.' : h(s.hoe)}</span>${!heb && !uit[k] && w ? `<span class="voortgang" role="progressbar" aria-label="${h(s.naam)}" aria-valuemin="0" aria-valuemax="${w.doel}" aria-valuenow="${w.n}"><i style="width:${w.n / w.doel * 100}%"></i></span><small>${w.n} van ${w.doel} ${h(w.tekst)}</small>` : ''}`;
}
export function toonBoek(kies) {
  const p = $('#prijs'); if (p) p.remove(); const uit = stand(), n = telStickers(), dicht = kies ? null : dichtste(weg(), S.stickers), k0 = kies || dicht || (STICKERS.find(s => S.stickers[s.k]) || STICKERS[0]).k;
  open('Mijn stickerboek', `<p class="mut">${n === STICKERS.length ? 'Je boek is vol. Wat een kast!' : n ? `${n} van de ${STICKERS.length} stickers geplakt.` : 'Stickers krijg je vanzelf door je kleren te dragen.'}</p>${dicht ? '<h3>Bijna van jou</h3>' : ''}<p class="stickeruitleg" role="status">${uitleg(k0, uit)}</p>
    <div class="stickerboek">${STICKERS.map((s, x) => `<button data-act="sticker" data-v="${s.k}" class="${S.stickers[s.k] ? 'heb' : uit[s.k] ? 'klaar' : ''}" aria-pressed="${s.k === k0}" aria-label="${h(s.naam)}${S.stickers[s.k] ? ', geplakt' : uit[s.k] ? ', ligt klaar' : ', nog niet geplakt'}" style="--r:${[-4, 3, -2, 5, -3, 2][x % 6]}deg">${plaatje(s.k)}<span>${h(s.naam)}</span></button>`).join('')}</div>
    <p class="mut klein">Hoogstens één sticker per dag, en een sticker raak je nooit kwijt.</p>`);
}
export const boekKnop = () => `<button class="knop" data-act="stickerboek">${ic('ster')}Stickerboek<small class="mut">${telStickers()}/${STICKERS.length}</small></button>`;

/* ---------- Mijn week ---------- */
const bol = d => `<i class="${d.kleur === 'meerkleurig' ? 'bont' : ''}${d.ids.length ? ' vol' : ''}"${d.ids.length ? ` style="background:${(KLEUR[d.kleur] || { hex: 'var(--lila)' }).hex}"` : ''}></i>`;
export function weekRij() {
  const w = weekStand(S.dagen, items(), vandaag()); if (!w.aantal) return '';
  return `<button class="weekrij" data-act="week"><span class="weekbollen" aria-hidden="true">${w.dagen.map(bol).join('')}</span><span>${w.tekst}</span>${ic('rechts')}</button>`;
}
const dagNaam = k => { const n = dagNr(vandaag()) - dagNr(k); return n === 0 ? 'Vandaag' : n === 1 ? 'Gisteren' : hoofd(new Intl.DateTimeFormat('nl-BE', { weekday: 'long', timeZone: 'UTC' }).format(dagNr(k) * 864e5)); };
function toonWeek() {
  const w = weekStand(S.dagen, items(), vandaag());
  open('Mijn week', `<p class="mut">${w.tekst}. Iets vergeten? Tik op de dag, of laat het gewoon zo.</p><div class="lijst week">${[...w.dagen].reverse().map(d => `<button class="regel" data-act="week-dag" data-v="${d.dag}">${bol(d)}<span><b>${dagNaam(d.dag)}</b><small>${d.ids.length ? h(lookNaam(d.ids)) : 'Niets genoteerd'}</small></span>${d.ids.length ? `<span class="weekstuk">${d.ids.slice(0, 3).map(id => beeld(S.items[id])).join('')}</span>` : ic('plus')}</button>`).join('')}</div>${boekKnop()}`);
}
export const acties = {
  stickerboek: d => toonBoek(d.v), week: toonWeek,
  sticker: (d, b) => { blad.querySelectorAll('[data-act=sticker]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('.stickeruitleg', blad).innerHTML = uitleg(d.v, stand()); tril('tik'); },
};
