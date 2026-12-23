/* Halslijn, taillehoogte en pasvorm: de keuzes, een tekeningetje per keuze en wat bij je figuur past. Geen DOM, dus los te testen. */
import { soortInfo } from './stylist.js';

export const HALZEN = {
  rond: ['Ronde hals', 'crewneck'], v: ['V-hals', 'v-neck'], scoop: ['Diepe ronde hals', 'scoop neck'], vierkant: ['Vierkante hals', 'square neck'], boot: ['Boothals', 'boat neck'], halfhoog: ['Halfhoge col', 'mock neck'],
  col: ['Hoge col', 'turtleneck'], kraag: ['Kraag', 'hemd of polo'], hart: ['Hartvorm', 'strapless'], bandjes: ['Smalle bandjes', 'spaghetti'], halter: ['Halter', 'halter neck'], off: ['Blote schouders', 'off-shoulder'],
};
export const TAILLES = { laag: ['Low waist', 'op je heupen'], midden: ['Mid waist', 'net onder je navel'], hoog: ['High waist', 'op of boven je navel'] };
export const PASSEN = { aansluitend: ['Aansluitend', 'volgt je lijn'], recht: ['Recht', 'valt gewoon'], ruim: ['Ruim', 'los of oversized'] };
/* hoeveel huid er te zien is: niet voor het werk of in de kou zonder laagje */
export const BLOOT = ['hart', 'bandjes', 'halter', 'off'];

export const heeftHals = i => i.categorie === 'kleedje' || i.categorie === 'bovenstuk' && !soortInfo(i).laag;
export const heeftTaille = i => i.categorie === 'onderstuk';
/* wat de soort of de naam al zegt, hoef je niet meer aan te duiden */
const ZEKER = { coltrui: 'col', hemd: 'kraag', polo: 'kraag', hemdkleedje: 'kraag' };
const HALSNAAM = [[/v-?(hals|neck)/i, 'v'], [/crew ?neck|ronde hals/i, 'rond'], [/off[- ]?shoulder/i, 'off'], [/boothals|boat ?neck/i, 'boot'], [/vierkante hals|square ?neck/i, 'vierkant'], [/strapless/i, 'hart'], [/halter/i, 'halter'], [/bandjes/i, 'bandjes'], [/turtle ?neck|rolkraag/i, 'col'], [/mock ?neck/i, 'halfhoog']];
const TAILLENAAM = [[/high[- ]?(waist|rise)|hoge taille/i, 'hoog'], [/low[- ]?(waist|rise)|lage taille/i, 'laag'], [/mid[- ]?(waist|rise)/i, 'midden']];
const uitNaam = (i, l) => (l.find(([re]) => re.test(i.naam || '')) || [])[1] || '';
export const halsVan = i => !i || !heeftHals(i) ? '' : HALZEN[i.hals] ? i.hals : uitNaam(i, HALSNAAM) || ZEKER[i.soort] || '';
export const tailleVan = i => !i || !heeftTaille(i) ? '' : TAILLES[i.taille] ? i.taille : uitNaam(i, TAILLENAAM);
export const nogVorm = i => !i.gearchiveerd && soortInfo(i).f > .5 && (heeftHals(i) && !halsVan(i) && i.soort !== 'hoodie' || heeftTaille(i) && !tailleVan(i));

/* ---------- Tekeningen: lichaam in een rustige tint, het kledingstuk in kleur ---------- */
const HUID = 'fill="var(--huidvorm)" stroke="var(--mut)" stroke-width="1.5" stroke-linejoin="round"', STOF = 'fill="var(--lila)" stroke="var(--acc)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"', LIJN = 'fill="none" stroke="var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const svg = x => `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">${x}</svg>`;
const BUSTE = `<path d="M27 19Q27 25 18 27Q8 29 6 40V64H58V40Q56 29 46 27Q37 25 37 19Z" ${HUID}/><path d="M22 0Q21 14 32 17.500Q43 14 42 0Z" ${HUID}/>`;
/* van de ene schouder via de halslijn naar de andere */
const shirt = (l, y, lijn) => `<path d="M${l} ${y}${lijn}Q56 29 58 40V64H6V40Q8 29 ${l} ${y}Z" ${STOF}/>`;
const HALSBEELD = {
  rond: shirt(24, 25, 'Q32 34 40 25') + `<path d="M21.500 26.200Q32 38.500 42.500 26.200" ${LIJN}/>`,
  v: shirt(23, 25.5, 'L32 43L41 25.500'), scoop: shirt(18, 27, 'C20 46 44 46 46 27'), vierkant: shirt(18, 27, 'V40H46V27'), boot: shirt(12, 28.5, 'Q32 34 52 28.500'),
  halfhoog: shirt(24, 25, 'H40') + `<path d="M26 20.500Q32 23 38 20.500L39.500 26Q32 29 24.500 26Z" ${STOF}/>`,
  col: shirt(24, 25, 'H40') + `<path d="M25 13.500Q32 18 39 13.500L40 26Q32 30 24 26Z" ${STOF}/><path d="M25 20Q32 24 39 20" ${LIJN}/>`,
  kraag: shirt(24, 25, 'L32 38L40 25') + `<path d="M26 20L32 36L24 41L17 27.500Z" ${STOF}/><path d="M38 20L32 36L40 41L47 27.500Z" ${STOF}/><path d="M32 38V64" ${LIJN}/>`,
  hart: `<path d="M13 64V43Q22 32 32 41Q42 32 51 43V64Z" ${STOF}/>`,
  bandjes: `<path d="M21 26V39M43 26V39" ${LIJN}/><path d="M13 64V45Q17 42 21 38Q32 46 43 38Q47 42 51 45V64Z" ${STOF}/>`,
  halter: `<path d="M13 64V47Q24 40 27 21H37Q40 40 51 47V64Z" ${STOF}/>`,
  off: `<path d="M5 37Q32 47 59 37L60 50Q56 52 53 50V64H11V50Q8 52 4 50Z" ${STOF}/>`,
};
const HEUPEN = `<path d="M19 0Q22 9 20 15Q14 26 13 36L15 64H30.500L32 46L33.500 64H49L51 36Q50 26 44 15Q42 9 45 0Z" ${HUID}/>`, NAVEL = '<circle cx="32" cy="20" r="1.800" fill="var(--mut)"/>';
const BAND = { hoog: [14, 11.6], midden: [24, 15.6], laag: [32, 18.2] };
const broekbeeld = (t, rok) => { const [y, b] = BAND[t], onder = rok ? 'L56 64H8L13 36' : 'L50 64H33.500L32 47L30.500 64H14L13 36'; return `${HEUPEN}${t === 'hoog' ? '' : NAVEL}<path d="M${32 - b} ${y}H${32 + b}Q51 ${y + 5} 51 38${onder}Q13 ${y + 5} ${32 - b} ${y}Z" ${STOF}/><path d="M${32 - b} ${y + 5}H${32 + b}" ${LIJN}/>`; };
const PASBEELD = {
  boven: { aansluitend: 'M18 27Q32 38 46 27L54 31L50 44L46 41Q43 50 46 62H18Q21 50 18 41L14 44L10 31Z', recht: 'M17 26Q32 38 47 26L58 32L54 46L48 43V63H16V43L10 46L6 32Z', ruim: 'M15 26Q32 37 49 26L63 36L58 52L51 47L53 63H11L13 47L6 52L1 36Z' },
  onder: { aansluitend: 'M20 14H44Q51 26 50 38L45 64H36L32 44L28 64H19L14 38Q13 26 20 14Z', recht: 'M20 14H44Q51 26 51 38V64H35L32 44L29 64H13V38Q13 26 20 14Z', ruim: 'M20 14H44Q53 26 55 40L62 64H35L32 44L29 64H2L9 40Q11 26 20 14Z' },
  rok: { aansluitend: 'M20 14H44Q51 26 50 38L47 62H17L14 38Q13 26 20 14Z', recht: 'M20 14H44Q51 26 52 38L53 62H11L12 38Q13 26 20 14Z', ruim: 'M20 14H44Q54 30 62 62H2Q10 30 20 14Z' },
};
const isRok = i => /rok/.test(i.soort || '');
export const teken = (veld, v, i = {}) => svg(veld === 'hals' ? BUSTE + HALSBEELD[v] : veld === 'taille' ? broekbeeld(v, isRok(i)) : i.categorie === 'onderstuk' ? `${HEUPEN}<path d="${PASBEELD[isRok(i) ? 'rok' : 'onder'][v]}" ${STOF}/>` : `${BUSTE}<path d="${PASBEELD.boven[v]}" ${STOF}/>`);
export const VELDEN = { hals: ['Halslijn', HALZEN], taille: ['Hoe hoog zit de taille?', TAILLES], pasvorm: ['Hoe valt het?', PASSEN] };

/* ---------- Wat flatteert ---------- */
/* per halslijn of taille een plus of min, met de reden */
export function vormAdvies(veld, v, k = {}) {
  const r = [], plus = (s, t) => r.push([s, t]);
  if (veld === 'hals') {
    if (['v', 'scoop', 'kraag'].includes(v)) { if (k.bouw === 'schouders') plus(.4, `${v === 'v' ? 'Een V-hals' : v === 'scoop' ? 'Een diepe ronde hals' : 'Een open hemdkraag'} verzacht je schouderlijn.`); if (k.bouw === 'midden') plus(.35, `${v === 'v' ? 'Een V-hals' : v === 'scoop' ? 'Een diepe ronde hals' : 'Een open hemdkraag'} geeft een lange lijn bovenaan.`); if (k.lengte === 'klein' && v === 'v') plus(.25, 'Een V-hals maakt je hals en bovenlijf langer.'); }
    if (['boot', 'vierkant', 'off'].includes(v)) { if (k.bouw === 'heupen') plus(.45, `${{ boot: 'Een boothals', vierkant: 'Een vierkante hals', off: 'Blote schouders' }[v]} ${v === 'off' ? 'brengen' : 'brengt'} je schouders en heupen in evenwicht.`); if (k.bouw === 'schouders' && v !== 'vierkant') plus(-.4); }
    if (k.bouw === 'recht' && ['scoop', 'hart', 'halter'].includes(v)) plus(.25, `${{ scoop: 'Een diepe ronde hals', hart: 'Een hartvorm', halter: 'Een halter' }[v]} geeft je bovenlijf meer vorm.`);
    if (k.bouw === 'taille' && ['v', 'vierkant', 'hart'].includes(v)) plus(.3, `${{ v: 'Een V-hals', vierkant: 'Een vierkante hals', hart: 'Een hartvorm' }[v]} laat je lijn mooi uitkomen.`);
    if (k.accent === 'boven' && ['off', 'vierkant', 'hart', 'scoop', 'halter', 'boot'].includes(v)) plus(.35, 'Deze halslijn zet je schouders en gezicht in de kijker.');
  }
  if (veld === 'taille') {
    if (k.verhouding === 'romp' || k.lengte === 'klein' && k.verhouding !== 'benen') { if (v === 'hoog') plus(.5, 'Een hoge taille laat je benen hoger beginnen.'); if (v === 'laag') plus(-.4); }
    if (k.verhouding === 'benen') { if (v !== 'hoog') plus(.35, `Een ${v === 'laag' ? 'lage' : 'gewone'} taille geeft je bovenlijf meer lengte.`); else plus(-.15); }
    if (v === 'hoog' && k.verhouding !== 'benen') { if (['taille', 'recht'].includes(k.bouw) || k.accent === 'taille') plus(.3, 'Een hoge taille legt de nadruk op je smalste punt.'); if (k.bouw === 'heupen') plus(.25, 'Een hoge taille volgt je lijn en knelt niet op je heupen.'); }
    if (v === 'midden' && k.bouw === 'midden') plus(.3, 'Een gewone taillehoogte zit rustig en snijdt niet in.');
  }
  return { s: r.reduce((a, x) => a + x[0], 0), t: (r.filter(x => x[1]).sort((a, b) => b[0] - a[0])[0] || [])[1] || '' };
}
export const besteVormen = (veld, k = {}) => Object.keys(veld === 'hals' ? HALZEN : TAILLES).map(v => ({ v, ...vormAdvies(veld, v, k) })).filter(x => x.s > 0 && x.t).sort((a, b) => b.s - a.s).slice(0, veld === 'hals' ? 4 : 2);

/* Stylingtips bij een halslijn of taille */
export function vormTips(items) {
  const b = items.find(i => heeftHals(i)), o = items.find(i => heeftTaille(i)), hals = halsVan(b), taille = tailleVan(o), t = [];
  if (taille === 'hoog' && b && b.categorie === 'bovenstuk') t.push(`Stop je ${b.soort || 'bovenstuk'} in, dan zie je de hoge taille van je ${o.soort || 'broek'}.`);
  const j = { v: 'Een lange, fijne ketting volgt de lijn van je V-hals.', rond: 'Een korte ketting net boven je ronde hals maakt het af.', scoop: 'Een korte ketting of een paar laagjes vullen je diepe hals mooi op.', vierkant: 'Een korte ketting staat mooi bij een vierkante hals.', boot: 'Laat je hals vrij en kies opvallende oorbellen bij je boothals.', col: 'Een lange ketting over je col, of enkel oorbellen.', halfhoog: 'Kies oorbellen in plaats van een ketting bij een halfhoge col.', kraag: 'Zet de bovenste knoop open en draag er een fijne ketting in.', off: 'Laat je schouders het werk doen: enkel oorbellen volstaan.', hart: 'Een fijne korte ketting of enkel oorbellen, niet allebei opvallend.', halter: 'Sla de ketting over en kies oorbellen bij een halter.', bandjes: 'Een paar fijne kettingen in laagjes passen bij smalle bandjes.' }[hals]; if (j) t.push(j);
  return t;
}
