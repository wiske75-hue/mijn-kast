/* Klein plezier: trillen met betekenis, het rondje na het kiezen, poseren en de tafereeltjes op lege schermen. Niets hiervan houdt je op. */
import { S } from './store.js';
import { $, scherm, ic } from './hulp.js';
import { pop } from './minijij.js';

export const rustig = () => matchMedia('(prefers-reduced-motion:reduce)').matches || !!(S.settings.app || {}).rustig;
const RITME = { tik: 8, vast: [14, 55, 22], los: 14, roffel: [10, 35, 10, 35, 12, 35, 34], feest: [16, 60, 30] };
export const kanTrillen = () => !!navigator.vibrate && matchMedia('(pointer:coarse)').matches;
export function tril(soort = 'tik') {
  if ((S.settings.app || {}).tril === false || !navigator.vibrate || !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return;
  navigator.vibrate(RITME[soort]);
}
const opnieuw = (el, k, duur) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); setTimeout(() => el.classList.remove(k), duur); };
const KLEUR = ['var(--knop)', 'var(--boter)', 'var(--pist)', 'var(--lila)', 'var(--kaart)'];
function snippers(vak) {
  const s = document.createElement('div'); s.className = 'snippers'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = Array.from({ length: 12 }, (_, n) => { const a = n / 12 * Math.PI * 2, r = 62 + n * 37 % 34; return `<i style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * 1.3)}px;--d:${n * 13 % 90}ms;background:${KLEUR[n % 5]};border-radius:${n % 3 ? '50%' : '3px'}"></i>`; }).join('');
  vak.append(s); setTimeout(() => s.remove(), 1100);
}
/* gekozen! Mini-Jij draait een rondje en plakt daarna als sticker op de dag */
export function vier(dag) {
  tril('feest'); if (rustig()) return;
  const p = $('.held .pop, .podium.klein .pop, .spiegel .pop', scherm); if (!p) return;
  opnieuw(p, 'zwier', 900); snippers(p);
  const doel = dag && $(`.dag[data-v="${CSS.escape(dag)}"] .dagpop`, scherm); if (!doel) return;
  const a = p.getBoundingClientRect(), b = doel.getBoundingClientRect(); if (!a.width || !b.width || b.right < 0 || b.left > innerWidth) return;
  const k = document.createElement('div'); k.className = 'vlieger'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = p.innerHTML; Object.assign(k.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(k); doel.style.opacity = 0; const z = b.height / a.height, x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  const klaar = () => { k.remove(); doel.style.opacity = ''; if (doel.isConnected) opnieuw(doel, 'plak', 500); };
  k.animate([{ transform: 'none', opacity: 0 }, { transform: 'scale(.92) rotate(-4deg)', opacity: 1, offset: .16 }, { transform: `translate(${x * .55}px,${y * .75}px) scale(${(1 + z) / 2.4}) rotate(9deg)`, opacity: 1, offset: .62 }, { transform: `translate(${x}px,${y}px) scale(${z})`, opacity: 1 }], { duration: 720, delay: 420, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }).finished.then(klaar, klaar);
}
let poseNr = 0;
export function poseer(b) { const p = b.parentElement.querySelector('.pop'); if (!p) return; tril('tik'); if (!rustig()) opnieuw(p, ['zwier', 'hup', 'knik'][poseNr++ % 3], 900); }
export const poseKnop = '<button class="poseknop" data-act="poseer" aria-label="Laat Mini-Jij poseren"></button>';

/* ---------- Lege schermen ---------- */
const L = 'stroke="#4a2f45" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
const hanger = (x, k) => `<g class="hang" style="transform-origin:${x}px 34px"><path d="M${x} 34v7m0 0l-24 17q-4 4 2 4h44q6 0 2-4z" fill="${k}" ${L}/></g>`;
const REK = `<svg viewBox="0 0 300 230" aria-hidden="true"><path d="M112 34H290M126 34V216M276 34V216M106 216H146M256 216H296" fill="none" ${L}/>${hanger(158, 'none')}${hanger(204, 'none')}${hanger(248, 'none')}</svg>`;
const KOFFER = `<svg viewBox="0 0 300 230" aria-hidden="true"><path d="M128 136q0-16 22-16t22 16" fill="none" ${L}/><rect x="62" y="136" width="176" height="84" rx="22" fill="var(--knop)" ${L}/><path d="M96 137V219M204 137V219" stroke="#fff" opacity=".45" stroke-width="7"/><path d="M80 150q4-6 14-6h70" stroke="#fff" opacity=".55" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="136" y="164" width="28" height="18" rx="7" fill="var(--boter)" ${L}/></svg>`;
const LIJST = `<svg viewBox="0 0 300 230" aria-hidden="true"><rect x="98" y="122" width="104" height="84" rx="16" fill="#fff" ${L}/><rect x="109" y="132" width="82" height="54" rx="9" fill="var(--boter)"/><path d="M109 178l22-22 16 14 14-12 30 28z" fill="var(--pist)"/><circle cx="173" cy="146" r="7" fill="var(--knop)"/><circle cx="98" cy="166" r="9" fill="var(--hand,#ffd9bd)" ${L}/><circle cx="202" cy="166" r="9" fill="var(--hand,#ffd9bd)" ${L}/></svg>`;
export const tafereel = s => `<div class="tafereel t3-${s}" aria-hidden="true">${s === 'rek' ? REK : ''}${pop([], {})}${s === 'koffer' ? KOFFER : s === 'lijst' ? LIJST : ''}</div>`;
/* de kast is nog leeg: overal dezelfde twee wegen vooruit */
export const leegeKast = (titel, uitleg, beeld = 'rek') => `<section class="leeg">${beeld ? tafereel(beeld) : ''}<h2>${titel}</h2><p class="mut">${uitleg}</p><button class="knop hoofd" data-act="nieuw">${ic('plus')}Kledingstukken toevoegen</button><button class="knop" data-act="terug">Back-up terugzetten</button></section>`;
