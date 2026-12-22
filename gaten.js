/* Wat ontbreekt er nog in je kast? Geen DOM, dus los te testen.
   basis   = zonder dit stuk lukt een gelegenheid of seizoen niet
   sterker = dit stuk combineert met veel van wat je al hebt */
import { flatteert } from './figuur.js';
import { SOORTEN, STIJLEN, KLEUREN, KLEUR, KLEURTYPES, SEIZOENEN, LEEG_PROFIEL, soortInfo, bijGezicht, kleurenPassen } from './stylist.js';

export const MINSTENS = 5;
/* basisstukken met hun klassieke kleur: zonder zo'n duwtje wint zwart overal, want dat past bij alles */
const KLASSIEK = { 't-shirt': 'wit', hemd: 'wit', trui: 'ecru', blazer: 'marine', cardigan: 'grijs', jeans: 'denim', 'geklede broek': 'zwart', 'wijde broek': 'marine', midirok: 'camel', midikleedje: 'groen', trenchcoat: 'beige', 'wollen mantel': 'camel', sneakers: 'wit', loafers: 'bruin', bottines: 'zwart', handtas: 'bruin' };
const BASIS = Object.keys(KLASSIEK), VAN_DENIM = ['jeans', 'jeansjas', 'hemd', 'korte rok', 'midirok', 'maxirok', 'short', 'hemdkleedje'];
const ROL = { jas: 'jas', schoenen: 'schoenen', bovenstuk: 'bovenstuk', onderstuk: 'broek of rok', kleedje: 'kleedje' }, VOOR = { werk: 'het werk', casual: 'een gewone dag', feestelijk: 'een feestje' };
const lijst = (a, en = 'en') => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ` ${en} ` + a.at(-1);
const past = (i, veld, v) => !(i[veld] || []).length || i[veld].includes(v), laag = i => !!soortInfo(i).laag, sport = i => soortInfo(i).f <= .5;
const wanneer = s => s.length === 4 ? '' : `in de ${lijst(s, 'of')}`;

/* de stukken uit je kast die met dit nieuwe stuk samengaan */
export function partnersVan(kast, soort, kleur) {
  const n = SOORTEN[soort];
  return kast.filter(i => !i.gearchiveerd && !i.verborgen && !sport(i) && i.categorie !== 'accessoire' && (i.categorie !== n.cat || laag(i) !== !!n.laag)
    && !(n.cat === 'kleedje' && ['bovenstuk', 'onderstuk'].includes(i.categorie) && !laag(i)) && !(i.categorie === 'kleedje' && ['bovenstuk', 'onderstuk'].includes(n.cat) && !n.laag)
    && n.s.some(s => past(i, 'seizoenen', s)) && Math.abs(soortInfo(i).f - n.f) < 1.9 && (i.kleuren || [])[0] && kleurenPassen(kleur, i.kleuren[0]));
}
/* alle kleuren voor een soort, wat jou het best staat en het meest combineert eerst */
export function kleurenVoor(kast, soort, profiel = {}, extra = '') {
  const p = { ...LEEG_PROFIEL, ...profiel }, info = SOORTEN[soort], type = KLEURTYPES[p.kleurtype], gezicht = bijGezicht({ soort, categorie: info.cat }), stijl = p.stijlen.flatMap(s => STIJLEN[s] ? STIJLEN[s].kleuren : []);
  const heb = new Set(kast.filter(i => !i.gearchiveerd && i.soort === soort).flatMap(i => (i.kleuren || []).slice(0, 1)));
  const r = KLEUREN.filter(k => !['goud', 'zilver', 'meerkleurig'].includes(k.naam)).map(k => ({ kleur: k.naam, n: partnersVan(kast, soort, k.naam).length, heb: heb.has(k.naam), jouw: !!type && type.ja.includes(k.naam), ver: gezicht && !!type && type.nee.includes(k.naam), liefstNiet: p.liefstNiet.includes(k.naam) }));
  const max = Math.max(1, ...r.map(x => x.n)), wens = extra || KLASSIEK[soort], kern = kast.filter(i => !i.gearchiveerd && i.categorie !== 'accessoire'), deel = k => kern.filter(i => (i.kleuren || [])[0] === k).length / Math.max(1, kern.length);
  return r.map(x => ({ ...x, score: x.n / max + (x.jouw ? gezicht ? .6 : .15 : 0) - (x.ver ? .8 : 0) + (stijl.includes(x.kleur) ? .25 : 0) + (p.graag.includes(x.kleur) ? .3 : 0) + (x.kleur === wens ? .45 : 0) - deel(x.kleur) - (x.kleur === 'denim' && !VAN_DENIM.includes(soort) ? 1 : 0) + (KLEUR[x.kleur].neutraal ? gezicht ? .1 : .35 : 0) - (x.liefstNiet ? 3 : 0) - (x.heb ? 2 : 0) })).sort((a, b) => b.score - a.score);
}

function basis(l, p, niet) {
  const open = [], heb = (c, g, s) => l.some(i => i.categorie === c && !laag(i) && past(i, 'gelegenheden', g) && past(i, 'seizoenen', s)), mis = (rol, g, s) => { const sleutel = `${rol}|${g || s}`; if (!niet.has(sleutel)) open.push({ rol, g, s, sleutel }); };
  for (const s of ['herfst', 'winter', 'lente']) if (!l.some(i => i.categorie === 'jas' && past(i, 'seizoenen', s))) mis('jas', '', s);
  for (const g of Object.keys(VOOR)) for (const s of SEIZOENEN) {
    if (!heb('schoenen', g, s)) mis('schoenen', g, s);
    if (heb('kleedje', g, s)) continue;
    const boven = heb('bovenstuk', g, s), onder = heb('onderstuk', g, s);
    if (!boven && (!onder || g === 'feestelijk')) mis('kleedje', g, s); else if (!boven) mis('bovenstuk', g, s); else if (!onder) mis('onderstuk', g, s);
  }
  /* telkens het stuk dat de meeste gaten tegelijk vult */
  const uit = [], stijl = p.stijlen.flatMap(s => STIJLEN[s] ? STIJLEN[s].soorten : []);
  while (open.length && uit.length < 6) {
    let top = null;
    for (const [soort, i] of Object.entries(SOORTEN)) {
      if (i.laag || i.f <= .5 || p.geenHakken && i.hak || niet.has('soort|' + soort)) continue;
      const vult = open.filter(o => o.rol === i.cat && i.s.includes(o.s) && (!o.g || i.g.includes(o.g))), n = vult.length + (stijl.includes(soort) ? .5 : 0) + (BASIS.includes(soort) ? .25 : 0);
      if (vult.length && (!top || n > top.n)) top = { soort, vult, n };
    }
    if (!top) break;
    for (const o of top.vult) open.splice(open.indexOf(o), 1);
    const rol = top.vult[0].rol, per = {}; for (const o of top.vult) (per[o.g] = per[o.g] || []).push(o.s);
    const groep = {}; for (const [g, s] of Object.entries(per)) { const k = SEIZOENEN.filter(x => s.includes(x)).join(); (groep[k] = groep[k] || []).push(g); }
    uit.push({ groep: 'basis', soort: top.soort, n: top.vult.length, sleutels: [...new Set(top.vult.map(o => o.sleutel)), 'soort|' + top.soort], reden: `Je hebt nog geen ${ROL[rol]} ${lijst(Object.entries(groep).map(([s, g]) => [g[0] && `voor ${lijst(g.map(x => VOOR[x]), 'of')}`, wanneer(s.split(','))].filter(Boolean).join(' ')))}.` });
  }
  return uit;
}

function sterker(l, p, niet, al) {
  const kern = p.stijlen.flatMap(s => STIJLEN[s] ? STIJLEN[s].kern.map(([soort, kleur]) => ({ soort, kleur, stijl: s })) : []), uit = [], gezien = new Set(al), perCat = {};
  const tel = {}; for (const i of l) if (!sport(i)) { const c = laag(i) ? 'laag' : i.categorie; tel[c] = (tel[c] || 0) + 1; }
  for (const c of [...kern, ...BASIS.map(soort => ({ soort, kleur: '', stijl: '' }))]) {
    const info = SOORTEN[c.soort], zelfde = l.filter(i => i.soort === c.soort); if (niet.has('soort|' + c.soort) || p.geenHakken && info.hak || c.kleur === 'meerkleurig') continue;
    let k;
    if (!zelfde.length) k = kleurenVoor(l, c.soort, p, c.kleur)[0];
    else if (c.kleur && !zelfde.some(i => (i.kleuren || []).some(x => x === c.kleur || KLEUR[x] && KLEUR[x].neutraal && KLEUR[c.kleur].neutraal && KLEUR[x].temp === KLEUR[c.kleur].temp))) k = kleurenVoor(l, c.soort, p).find(x => x.kleur === c.kleur && !x.ver);
    if (!k || k.liefstNiet || k.n < 3) continue;
    const mag = Math.max(1, ...KLEUREN.map(x => partnersVan(l, c.soort, x.naam).length));
    uit.push({ groep: 'sterker', soort: c.soort, kleur: k.kleur, stijl: c.stijl, n: k.n, sleutels: ['soort|' + c.soort], waarde: k.n / mag * .5 + 3 / (3 + (tel[info.laag ? 'laag' : info.cat] || 0)) + (c.stijl ? .5 : 0) + (flatteert(c.soort, p.kenmerken) ? .35 : 0) + (zelfde.length ? 0 : .2) });
  }
  return uit.sort((a, b) => b.waarde - a.waarde).filter(x => { const c = SOORTEN[x.soort].cat; if (gezien.has(x.soort) || (perCat[c] || 0) >= 2) return false; gezien.add(x.soort); perCat[c] = (perCat[c] || 0) + 1; return true; }).slice(0, 5)
    .map(x => ({ ...x, reden: `${x.stijl ? `${STIJLEN[x.stijl].naam}. ` : ''}Past bij ${x.n} stukken die je al hebt${flatteert(x.soort, p.kenmerken) ? ' en bij je lichaamsbouw' : ''}.` }));
}

/* Geeft { teWeinig, basis, sterker, balans, onbekend } */
export function zoekGaten(kast, profiel = {}) {
  const p = { ...LEEG_PROFIEL, ...profiel }, l = kast.filter(i => !i.gearchiveerd && !i.verborgen), niet = new Set(p.nietNodig);
  if (l.length < MINSTENS) return { teWeinig: MINSTENS - l.length, basis: [], sterker: [], balans: '', onbekend: 0 };
  const b = basis(l, p, niet).map(x => ({ ...x, kleur: kleurenVoor(l, x.soort, p)[0].kleur })), boven = l.filter(i => i.categorie === 'bovenstuk' && !laag(i) && !sport(i)).length, onder = l.filter(i => i.categorie === 'onderstuk' && !sport(i)).length;
  const balans = boven >= 8 && onder && boven >= onder * 4 ? `Je hebt ${boven} bovenstukken en maar ${onder} ${onder === 1 ? 'broek of rok' : 'broeken en rokken'}. Een extra onderstuk geeft je sneller nieuwe outfits dan nog een bovenstuk.` : onder >= 6 && boven && onder >= boven * 2 ? `Je hebt ${onder} broeken en rokken en maar ${boven} ${boven === 1 ? 'bovenstuk' : 'bovenstukken'}. Een extra bovenstuk geeft je sneller nieuwe outfits.` : '';
  return { teWeinig: 0, basis: b, sterker: l.length >= 8 ? sterker(l, p, niet, b.map(x => x.soort)) : [], balans, onbekend: l.filter(i => i.categorie !== 'accessoire' && i.categorie !== 'tas' && (!(i.gelegenheden || []).length || !(i.seizoenen || []).length)).length };
}
