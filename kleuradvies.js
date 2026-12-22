/* Welke kleuren passen bij jou? Rekent met huid, haar, ogen en twee proefjes. Geen DOM, dus los te testen. */
import { KLEUREN, KLEURTYPES } from './stylist.js';

/* w = warm (+) of koel (-), d = hoe donker (0 tot 1) */
export const HAAR = {
  zwart: { hex: '#2b2226', w: -1, d: 1 }, donkerbruin: { hex: '#4b2e26', w: -.25, d: .85 }, bruin: { hex: '#7a4a35', w: .25, d: .65 }, kastanje: { hex: '#93472c', w: 1.5, d: .6 }, koper: { hex: '#c4622d', w: 2, d: .45 },
  donkerblond: { hex: '#a97f4f', w: 0, d: .4 }, blond: { hex: '#e3b566', w: .75, d: .2 }, platina: { hex: '#f1dfb8', w: -.75, d: .05 }, grijs: { hex: '#a9a4ab', w: -1.5, d: .3 },
};
export const OGEN = {
  blauw: { hex: '#6f9bc4', w: -.75, d: .3, op: ['camel', 'terracotta', 'bruin', 'marine'] }, grijs: { hex: '#8d99a3', w: -1, d: .3, op: ['lichtblauw', 'antraciet', 'lila', 'marine'] }, groen: { hex: '#6f8f5a', w: .25, d: .45, op: ['bordeaux', 'paars', 'oudroze', 'groen'] },
  hazelaar: { hex: '#8a7038', w: .75, d: .55, op: ['groen', 'kaki', 'bordeaux', 'paars'] }, lichtbruin: { hex: '#9a6230', w: .75, d: .65, op: ['turkoois', 'camel', 'groen', 'marine'] }, donkerbruin: { hex: '#46291c', w: 0, d: 1, op: ['marine', 'paars', 'groen', 'bordeaux'] },
};
export const METAAL = { goud: ['Goud', 2], zilver: ['Zilver', -2], beide: ['Allebei even goed', 0] };
export const WIT = { room: ['Roomwit', 1.5], helder: ['Helder wit', -1.5], beide: ['Geen verschil', 0] };

/* k = { huid: 0-7, haar, ogen, metaal, wit }. Geeft null zolang er te weinig bekend is. */
export function bepaalKleurtype(k = {}) {
  const haar = HAAR[k.haar], ogen = OGEN[k.ogen], huid = Number.isInteger(k.huid) ? k.huid / 7 : null, proef = [METAAL[k.metaal], WIT[k.wit]].filter(Boolean);
  if ([haar, ogen, huid != null].filter(Boolean).length < 2 || !proef.length) return null;
  const warm = Math.tanh((proef.reduce((a, p) => a + p[1], 0) + (haar ? haar.w : 0) + (ogen ? ogen.w : 0)) / 3);
  const delen = [haar && [haar.d, .5], huid != null && [huid, .25], ogen && [ogen.d, .25]].filter(Boolean), donker = delen.reduce((a, [d, g]) => a + d * g, 0) / delen.reduce((a, [, g]) => a + g, 0);
  const contrast = haar && huid != null ? Math.abs(haar.d - huid) : .4, diep = (donker - .5) * 2;
  const punten = { lente: warm - diep, herfst: warm + diep, zomer: -warm - diep - (contrast - .4) * .6, winter: -warm + diep + (contrast - .4) * .6 };
  const [a, b] = Object.entries(punten).sort((x, y) => y[1] - x[1]);
  return { type: a[0], tweede: a[1] - b[1] < .6 ? b[0] : null,
    waarom: [warm > .2 ? 'warme ondertoon' : warm < -.2 ? 'koele ondertoon' : 'neutrale ondertoon', donker > .5 ? 'eerder donkere kleuren in haar, huid en ogen' : 'eerder lichte kleuren in haar, huid en ogen', haar && huid != null && (contrast > .5 ? 'veel contrast tussen haar en huid' : contrast < .25 ? 'weinig contrast tussen haar en huid' : '')].filter(Boolean) };
}
/* het palet van een type, met wat verder ook kan en wat je beter niet vlak bij je gezicht draagt */
export function paletVan(type, ogen) {
  const t = KLEURTYPES[type]; if (!t) return null;
  return { best: t.ja, ook: KLEUREN.map(k => k.naam).filter(n => !t.ja.includes(n) && !t.nee.includes(n) && !['goud', 'zilver', 'meerkleurig'].includes(n)), ver: t.nee, ogen: OGEN[ogen] ? OGEN[ogen].op.filter(k => !t.nee.includes(k)).slice(0, 3) : [] };
}
