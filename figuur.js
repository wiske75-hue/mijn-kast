/* Wat flatteert jou? Lengte, lichaamsbouw, verhoudingen, contrast en wat je wil laten zien. Geen DOM, dus los te testen.
   Alles is een duwtje in de score, nooit een verbod. Een soort zegt genoeg over lengte (maxirok, short). Hals en taille staan in vormen.js. */
import { KLEUR, soortInfo, hoofdkleur, pasvorm, heeftPrint, tonSurTon } from './stylist.js';
import { HAAR } from './kleuradvies.js';
import { halsVan, tailleVan, vormAdvies, vormTips } from './vormen.js';

/* vorm = breedte van schouders, taille en heupen, voor het tekeningetje */
export const LENGTE = { klein: ['Klein', 'Tot ongeveer 1,63 m'], gemiddeld: ['Gemiddeld', '1,64 tot 1,72 m'], lang: ['Lang', 'Vanaf 1,73 m'] };
export const BOUW = {
  heupen: ['Heupen breder dan schouders', '', [30, 24, 44]], schouders: ['Schouders breder dan heupen', '', [44, 30, 32]], taille: ['Even breed, met een duidelijke taille', '', [40, 22, 40]],
  recht: ['Vrij recht, weinig taille', '', [36, 33, 36]], midden: ['Voller in het midden', '', [36, 42, 38]],
};
export const VERHOUDING = { benen: ['Lange benen, kort bovenlijf', ''], balans: ['In evenwicht', ''], romp: ['Lang bovenlijf, kortere benen', ''] };
export const ACCENT = { taille: ['Mijn taille', ''], benen: ['Mijn benen', ''], boven: ['Mijn schouders en gezicht', ''], niets: ['Maakt me niet uit', ''] };

const licht = i => { const k = KLEUR[hoofdkleur(i)]; if (!k) return .5; const [r, g, b] = [1, 3, 5].map(n => parseInt(k.hex.slice(n, n + 2), 16)); return (.299 * r + .587 * g + .114 * b) / 255; };
const ROK = ['midirok', 'maxirok', 'wijde broek'], KORT = ['short', 'korte rok', 'kort kleedje'], LANG = ['maxirok', 'maxikleedje', 'wijde broek', 'midirok', 'midikleedje', 'gebreid kleedje'];
const deel = l => ({ boven: l.find(i => i.categorie === 'bovenstuk' && !soortInfo(i).laag), onder: l.find(i => i.categorie === 'onderstuk'), kleed: l.find(i => i.categorie === 'kleedje'), laag: l.find(i => i.categorie === 'bovenstuk' && soortInfo(i).laag), schoen: l.find(i => i.categorie === 'schoenen'), riem: l.find(i => i.soort === 'riem') });
const naam = i => i.soort || 'stuk';
/* huid en haar: veel of weinig contrast, null als we het niet weten */
export const contrastVan = k => HAAR[k.haar] && Number.isInteger(k.huid) ? (c => c > .5 ? 'veel' : c < .25 ? 'weinig' : null)(Math.abs(HAAR[k.haar].d - k.huid / 7)) : null;

/* Stylingtechnieken die je aan de stukken zelf kan aflezen */
export function technieken(items) {
  const { boven, onder, kleed, laag } = deel(items), uit = [], kern = items.filter(i => i.categorie !== 'accessoire' && hoofdkleur(i)), a = boven && hoofdkleur(boven), b = onder && hoofdkleur(onder);
  if (laag && a && b && a !== 'meerkleurig' && hoofdkleur(laag) && hoofdkleur(laag) !== a && (a === b || tonSurTon([boven, onder]))) uit.push(['kolom', 1.07, `Kleurkolom: je ${naam(boven)} en ${naam(onder)} vormen één lijn, je ${naam(laag)} geeft het contrast.`, .35]);
  if (laag && (kleed || boven && onder)) uit.push(['derde', .84, `Het derde stuk: je ${naam(laag)} maakt van een eenvoudige basis een echte outfit.`, .15]);
  const op = kern.filter(i => heeftPrint(i) || KLEUR[hoofdkleur(i)] && !KLEUR[hoofdkleur(i)].neutraal);
  if (kern.length >= 3 && op.length === 1) uit.push(['blikvanger', .82, `Eén blikvanger: je ${naam(op[0])} krijgt alle aandacht.`, .1]);
  return uit;
}

export function figuurScore(items, k = {}) {
  const { boven, onder, kleed, laag, schoen, riem } = deel(items), r = [], plus = (s, w, t) => { r.push([s, w, t]); };
  const pb = boven && pasvorm(boven), po = onder && pasvorm(onder), ko = onder || kleed, verschil = boven && onder ? licht(boven) - licht(onder) : 0, lijn = boven && onder && (hoofdkleur(boven) === hoofdkleur(onder) || tonSurTon([boven, onder]));
  const beenlijn = schoen && onder && hoofdkleur(schoen) && hoofdkleur(schoen) === hoofdkleur(onder), broek = onder && !/rok|short/.test(onder.soort);
  if (k.lengte === 'klein') {
    if (lijn) plus(.6, 1, `Eén kleurlijn van ${naam(boven)} tot ${naam(onder)} laat je langer lijken.`);
    if (beenlijn && broek) plus(.4, .9, `Schoenen in de kleur van je ${naam(onder)} maken je benen langer.`);
    if (pb === 'ruim' && po === 'ruim') plus(-.6); if (ko && ['maxirok', 'maxikleedje'].includes(ko.soort) && pb === 'ruim') plus(-.4);
  }
  if (k.lengte === 'lang' && ko) { if (LANG.includes(ko.soort)) plus(.45, .95, `Een ${naam(ko)} komt met jouw lengte mooi tot ${ko.categorie === 'kleedje' ? 'zijn' : 'haar'} recht.`); }
  if (k.verhouding === 'romp' && k.lengte !== 'klein' && beenlijn && broek) plus(.45, .92, `Schoenen in de kleur van je ${naam(onder)} maken je benen langer.`);
  if (k.verhouding === 'romp' && onder && pb === 'ruim' && po === 'ruim') plus(-.3);
  if (k.verhouding === 'benen' && boven && pb !== 'aansluitend' && onder && po === 'aansluitend') plus(.3, .8, 'Een losser bovenstuk op een smalle onderkant verdeelt je lengte mooi.');
  if (k.bouw === 'heupen') {
    if (boven && onder && (verschil > .2 || heeftPrint(boven) && !heeftPrint(onder))) plus(.6, 1, `${heeftPrint(boven) ? 'Print' : 'Licht'} bovenaan en rustig onderaan trekt de blik naar je gezicht.`);
    if (ko && [...ROK, 'hemdkleedje'].includes(ko.soort)) plus(.3, .85, `Je ${naam(ko)} valt soepel langs je heupen.`); if (onder && heeftPrint(onder) && boven && !heeftPrint(boven)) plus(-.35);
  }
  if (k.bouw === 'schouders') {
    if (boven && onder && verschil < -.2) plus(.55, 1, 'Donker bovenaan en lichter onderaan brengt je schouders en heupen in evenwicht.');
    if (onder && ROK.includes(onder.soort)) plus(.35, .9, `Je ${naam(onder)} geeft volume onderaan en brengt je schouders in evenwicht.`); if (laag && laag.soort === 'blazer') plus(-.15);
  }
  if (k.bouw === 'taille') {
    if (riem || boven && pb === 'aansluitend' || kleed && pasvorm(kleed) === 'aansluitend') plus(.45, .95, riem ? 'De riem legt de nadruk op je taille.' : `Je aansluitende ${naam(boven && pb === 'aansluitend' ? boven : kleed)} volgt je taille.`);
    if (pb === 'ruim' && po === 'ruim') plus(-.5);
  }
  if (k.bouw === 'recht') { if (riem) plus(.45, .95, 'De riem geeft je meer taille.'); else if (onder && ROK.includes(onder.soort) && pb !== 'ruim') plus(.4, .9, `Smal bovenaan met een ${naam(onder)} geeft je meer vorm.`); if (laag && laag.soort !== 'cardigan') plus(.15); }
  if (k.bouw === 'midden') { if (laag) plus(.55, 1, `Open gedragen maakt je ${naam(laag)} één lange lijn.`); if (pb === 'aansluitend' && !laag) plus(-.35); if (riem) plus(-.25); }
  if (k.accent === 'taille' && k.bouw !== 'taille' && k.bouw !== 'recht' && (riem || pb === 'aansluitend' && onder)) plus(.35, .88, riem ? 'De riem legt de nadruk op je taille.' : `Je aansluitende ${naam(boven)} laat je taille zien.`);
  if (k.accent === 'benen' && ko && (KORT.includes(ko.soort) || po === 'aansluitend')) plus(.4, .88, `Je ${naam(ko)} laat je benen zien.`);
  if (k.accent === 'boven') { const x = items.find(i => ['foulard', 'juwelen', 'top'].includes(i.soort)); if (x) plus(.3, .86, `${x.soort === 'top' ? 'Je top toont je schouders' : x.soort === 'foulard' ? 'Je foulard brengt de aandacht naar je gezicht' : 'Je juwelen brengen de aandacht naar je gezicht'}.`); }
  for (const [veld, v] of [['hals', halsVan(boven || kleed)], ['taille', tailleVan(onder)]]) if (v) { const a = vormAdvies(veld, v, k); if (a.s) plus(a.s, .96, a.t); }
  const c = contrastVan(k); if (c && boven && onder && hoofdkleur(boven) && hoofdkleur(onder)) { const v = Math.abs(verschil); if (c === 'veel' && v > .45) plus(.35, .87, 'Licht met donker past bij het contrast tussen je haar en je huid.'); if (c === 'weinig' && v < .25) plus(.35, .87, 'Zachte overgangen passen bij het kleine contrast tussen je haar en je huid.'); }
  const goud = items.find(i => i.categorie === 'accessoire' && ['goud', 'zilver'].includes(hoofdkleur(i))); if (goud && ['goud', 'zilver'].includes(k.metaal)) hoofdkleur(goud) === k.metaal ? plus(.3, .85, `${k.metaal === 'goud' ? 'Goud' : 'Zilver'} staat je het best, dus je ${naam(goud)} ${goud.soort === 'juwelen' ? 'passen' : 'past'} erbij.`) : plus(-.15);
  const s = Math.max(-1.2, Math.min(1.6, r.reduce((a, x) => a + x[0], 0)));
  /* de sterkste persoonlijke reden mag bovenaan staan, de rest wacht haar beurt af */
  return { s, redenen: r.filter(x => x[2]).sort((a, b) => b[1] - a[1]).map((x, n) => [n ? x[1] - .1 : 1.16, x[2]]) };
}

/* Tips bij deze outfit die rekening houden met wie je bent */
export function figuurTips(items, k = {}) {
  const { boven, onder, kleed, laag, riem } = deel(items), t = vormTips(items), hoogte = tailleVan(onder), hals = halsVan(boven || kleed);
  if (boven && onder && !hoogte && (k.lengte === 'klein' || k.verhouding === 'romp')) t.push(`Stop je ${naam(boven)} vooraan in: je benen beginnen dan hoger.`);
  if (boven && onder && hoogte !== 'hoog' && k.verhouding === 'benen') t.push(`Laat je ${naam(boven)} los over je ${naam(onder)} vallen, zo lijkt je bovenlijf langer.`);
  if (laag && k.bouw === 'midden') t.push(`Laat je ${naam(laag)} open, dat geeft één lange lijn van boven tot onder.`);
  if (!riem && (k.bouw === 'recht' || k.bouw === 'taille' || k.accent === 'taille') && k.bouw !== 'midden' && (kleed || laag)) t.push(kleed ? 'Een riem in de taille geeft je kleedje meer vorm.' : `Draag een riem over je ${naam(laag)} voor een duidelijke taille.`);
  if (k.bouw === 'heupen' || k.accent === 'boven') t.push('Opvallende oorbellen of een foulard trekken de aandacht naar je gezicht.');
  if (k.bouw === 'schouders' && boven && !hals) t.push('Een V-hals verzacht brede schouders. Heb je de keuze, neem die dan.');
  if (k.lengte === 'lang' && boven && onder) t.push('Rol je mouwen of draag een riem: zo verdeel je je lengte.');
  return t;
}

/* Jouw stijlwijzer: wat bij jou werkt, in gewone woorden */
export function stijlwijzer(k = {}) {
  const l = [], c = contrastVan(k), zet = (t, u) => l.push([t, u]);
  if (k.lengte === 'klein') zet('Hou één kleurlijn aan', 'Een bovenstuk en broek in verwante kleuren laten je langer lijken. Schoenen in dezelfde kleur versterken dat.');
  if (k.lengte === 'lang') zet('Speel met lengte', 'Maxirokken, midikleedjes en wijde broeken komen bij jou mooi tot hun recht.');
  if (k.verhouding === 'romp') zet('Laat je benen hoger beginnen', 'Stop je bovenstuk in en kies een hoge taille.');
  if (k.verhouding === 'benen') zet('Geef je bovenlijf lengte', 'Draag je bovenstuk wat langer of los over je broek.');
  if (k.bouw) zet(...{ heupen: ['Licht boven, rustig onder', 'Kleur, print of details bovenaan. Onderaan soepele stukken die niet knellen.'], schouders: ['Donker boven, volume onder', 'Een wijde broek of zwierige rok brengt alles in evenwicht. Een V-hals helpt ook.'], taille: ['Volg je taille', 'Aansluitend bovenaan of een riem. Twee ruime stukken samen verbergen je vorm.'], recht: ['Maak zelf een taille', 'Een riem, of smal bovenaan met een rok of wijde broek.'], midden: ['Laat je laagje open', 'Een open blazer of cardigan geeft lange lijnen. Kies recht vallende bovenstukken.'] }[k.bouw] || ['', '']);
  if (c) zet(...(c === 'veel' ? ['Combineer licht met donker', 'Dat past bij het contrast tussen je haar en huid.'] : ['Kies zachte overgangen', 'Tinten die dicht bij elkaar liggen, passen bij je haar en huid.']));
  if (['goud', 'zilver'].includes(k.metaal)) zet(k.metaal === 'goud' ? 'Kies gouden juwelen' : 'Kies zilveren juwelen', 'Let ook op gespen en ritsen van tassen en riemen.');
  if (k.accent && k.accent !== 'niets') zet(...{ taille: ['Toon je taille', 'Met een riem of een aansluitend bovenstuk.'], benen: ['Toon je benen', 'Met een kortere rok, een short of een smalle broek. Hou het bovenaan dan rustig.'], boven: ['Zet je gezicht in de kijker', 'Met juwelen, een foulard of een kleur uit je palet.'] }[k.accent]);
  return l.filter(x => x[0]);
}
/* soorten die extra goed bij je bouw passen, voor "Wat ontbreekt er nog?" */
export function flatteert(soort, k = {}) {
  return !!({ heupen: ['midirok', 'wijde broek', 'hemdkleedje', 'blouse'], schouders: ['midirok', 'wijde broek', 'maxirok'], taille: ['midirok', 'gebreid kleedje', 'riem'], recht: ['midirok', 'riem', 'blazer'], midden: ['blazer', 'cardigan', 'gilet', 'hemdkleedje'] }[k.bouw] || []).includes(soort) || k.lengte === 'lang' && ['maxirok', 'wijde broek', 'midikleedje'].includes(soort);
}
export const TECHNIEKEN = [
  ['kolom', 'Kleurkolom', 'Bovenstuk en broek in dezelfde kleur, met een laagje in een andere kleur erover. Oogt lang en rustig.'],
  ['derde', 'Het derde stuk', 'Broek en bovenstuk zijn een basis. Een blazer, gilet of cardigan maakt er een outfit van.'],
  ['blikvanger', 'Eén blikvanger', 'Eén stuk met kleur of print, de rest rustig.'],
  ['toon', 'Ton-sur-ton', 'Verschillende tinten van dezelfde kleur, van boven tot onder.'],
  ['sandwich', 'Kleurensandwich', 'Je schoenen herhalen de kleur van je bovenstuk, laagje of tas, met iets anders ertussen.'],
  ['', 'Een derde en twee derde', 'Een kort bovenstuk met een lange onderkant, of omgekeerd. Dat oogt boeiender dan half en half.'],
  ['', 'Halve instop', 'Stop enkel de voorkant van je bovenstuk in. Losjes, en toch zie je je taille.'],
  ['', 'Meng je stoffen', 'Zet glad naast ruw, zoals zijde bij denim of wol bij leer. Zo blijft één kleur boeiend.'],
];
