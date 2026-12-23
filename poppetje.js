/* Mini-Jij: tekent een SVG-poppetje dat dezelfde soort kleding draagt, in de kleuren van je eigen stukken.
   Zuivere tekst-uitvoer (geen DOM), zodat het los te testen is.
   Een stuk = { categorie, soort, naam, pasvorm, patroon, kap, tint: '#hex', tweede: '#hex' } */
export const HAREN = { lang: 'Lang', golvend: 'Golvend', bob: 'Bob', krullen: 'Krullen', staart: 'Paardenstaart', knot: 'Knot', vlechten: 'Vlechten', kort: 'Kort', hoofddoek: 'Hoofddoek' };
export const HAARKLEUREN = { zwart: '#2b2226', donkerbruin: '#4b2e26', bruin: '#7a4a35', kastanje: '#93472c', koper: '#c4622d', donkerblond: '#a97f4f', blond: '#e3b566', platina: '#f1dfb8', grijs: '#a9a4ab', roze: '#ef93b4', lila: '#b295e6' };
export const HUIDEN = ['#fde4d3', '#f8d5bd', '#eebf9d', '#dba57c', '#c08657', '#9a6440', '#74462c', '#553223'];
export const GEZICHT = { geen: 'Zonder', bril: 'Bril', sproeten: 'Sproeten' };
export const STANDAARD = { naam: '', haar: 'lang', haarkleur: 'bruin', huid: 1, gezicht: 'geen' };

const INKT = '#4a2f45', rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
export const meng = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const licht = x => { const [r, g, b] = rgb(x); return (.299 * r + .587 * g + .114 * b) / 255; };
const echt = (x, anders) => /^#[0-9a-f]{6}$/i.test(x || '') ? x : anders;
const st = (k = INKT, w = 2.6) => `stroke="${k}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const vorm = (d, v, x = '') => `<path d="${d}" fill="${v}" ${st()}${x}/>`;
const lijn = (d, k, w = 2.2) => `<path d="${d}" fill="none" ${st(k, w)}/>`;
const spiegel = s => `${s}<g transform="matrix(-1 0 0 1 240 0)">${s}</g>`;
let teller = 0;

/* verf: effen kleur of een patroon, plus een lijnkleur die ook op zwart zichtbaar blijft */
function verf(i, defs) {
  const k = echt(i.tint, '#c9c2cc'), t = echt(i.tweede, licht(k) > .55 ? meng(k, INKT, .55) : meng(k, '#ffffff', .6)), id = 'mj' + ++teller, d = licht(k) < .32 ? meng(k, '#ffffff', .42) : meng(k, INKT, .72);
  const pat = (b, h, s) => { defs.push(`<pattern id="${id}" width="${b}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${b}" height="${h}" fill="${k}"/>${s}</pattern>`); return `url(#${id})`; };
  const staand = ['hemd', 'blouse', 'blazer', 'gilet', 'hemdkleedje', 'trenchcoat', 'wollen mantel'].includes(i.soort) || i.categorie === 'onderstuk';
  const v = { strepen: () => staand ? pat(9, 9, `<path d="M4 0V9" stroke="${t}" stroke-width="1.8"/>`) : pat(16, 16, `<path d="M0 5H16" stroke="${t}" stroke-width="5"/>`),
    ruit: () => ['trui', 'gilet', 'cardigan'].includes(i.soort) ? pat(20, 28, `<path d="M10 1l9 13-9 13L1 14z" fill="${t}"/>`) : pat(16, 16, `<path d="M4 0V16M0 4H16" stroke="${t}" stroke-width="4" opacity=".65"/><path d="M12 0V16M0 12H16" stroke="${t}" stroke-width="1" opacity=".7"/>`),
    stippen: () => pat(12, 12, `<circle cx="3" cy="3" r="1.9" fill="${t}"/><circle cx="9" cy="9" r="1.9" fill="${t}"/>`),
    bloemen: () => pat(22, 22, [[6, 6], [17, 16]].map(([x, y]) => `<g fill="${t}"><circle cx="${x - 2.6}" cy="${y}" r="2.3"/><circle cx="${x + 2.6}" cy="${y}" r="2.3"/><circle cx="${x}" cy="${y - 2.6}" r="2.3"/><circle cx="${x}" cy="${y + 2.6}" r="2.3"/></g><circle cx="${x}" cy="${y}" r="1.4" fill="${k}"/>`).join('')),
    print: () => i.categorie === 'kleedje' || i.categorie === 'onderstuk' || i.soort === 'trui' ? pat(24, 24, `<path d="M2 8q5-8 10 0t10 0M4 20q4-6 8 0" stroke="${t}" stroke-width="3" fill="none" stroke-linecap="round"/>`) : k }[i.patroon];
  return { v: v ? v() : k, k, t, d };
}

/* ---------- Armen en mouwen ---------- */
const ARM = { l: [[90, 141], [69, 166], [67, 203]], r: [[150, 141], [171, 166], [173, 203]], op: [[150, 141], [177, 176], [190, 141]] };
const tussen = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function stukArm(w, t) { const [a, b, c] = ARM[w], q = tussen(a, b, t), e = tussen(q, tussen(b, c, t), t), f = p => p.map(v => +v.toFixed(1)).join(' '); return `M${f(a)}Q${f(q)} ${f(e)}`; }
const buis = (w, t, dik, v) => `<path d="${stukArm(w, t)}" fill="none" stroke="${INKT}" stroke-width="${dik + 5.2}"/><circle cx="${ARM[w][0][0]}" cy="${ARM[w][0][1]}" r="${dik / 2 + 2.6}" fill="${INKT}"/><path d="${stukArm(w, Math.max(0, t - .035))}" fill="none" stroke="${v}" stroke-width="${dik}"/><circle cx="${ARM[w][0][0]}" cy="${ARM[w][0][1]}" r="${dik / 2}" fill="${v}"/>`;
const huidArm = (w, h) => `<path d="${stukArm(w, 1)}" fill="none" stroke="${INKT}" stroke-width="17.2" stroke-linecap="round"/><path d="${stukArm(w, 1)}" fill="none" stroke="${h}" stroke-width="12" stroke-linecap="round"/><circle cx="${ARM[w][2][0]}" cy="${ARM[w][2][1]}" r="8.4" fill="${h}" ${st()}/><circle cx="${ARM[w][0][0]}" cy="${ARM[w][0][1]}" r="6" fill="${h}"/>`;
const RUIM = { aansluitend: -3, recht: 2, ruim: 8 }, wijdte = i => RUIM[i.pasvorm] ?? 2;
const mouw = (i, laag = 0) => 16 + (wijdte(i) + 3) * .55 + laag;

/* ---------- Romp ---------- */
const HALS = { rond: 'Q120 143 137 125', v: 'L120 154 137 125', recht: 'V134H137V125' };
function romp(w, zoom, hals = 'rond', los = false, heup = w) {
  return los ? `M99 126L103 125${HALS[hals]}L141 126Q138 146 ${149 + w * .5} 157L${153 + heup} ${zoom}Q120 ${zoom + 8} ${87 - heup} ${zoom}L${91 - w * .5} 157Q102 146 99 126Z`
    : `M${88 - w * .4} 134Q94 126 103 125${HALS[hals]}Q146 126 ${152 + w * .4} 134L${153 + heup} ${zoom}Q120 ${zoom + 8} ${87 - heup} ${zoom}Z`;
}
const kraag = v => spiegel(`<path d="M104 121L120 139 110 150 97 128Z" fill="${v}" ${st()}/>`);
const knopen = (k, ys, x = 120) => ys.map(y => `<circle cx="${x}" cy="${y}" r="1.9" fill="${k}"/>`).join('');
const isKort = i => /\b(kort|korte|crop)/i.test(i.naam || '');
/* mouwlengte: 0 = geen, 1 = tot de pols */
function mouwLengte(i) {
  const n = (i.naam || '').toLowerCase();
  if (/mouwloos|mouwloze|bandjes|één schouder|strapless/.test(n)) return 0; if (/korte mouw|pofmouw/.test(n)) return .42; if (/lange mouw|met mouwen/.test(n)) return .97;
  return { 't-shirt': .4, polo: .4, top: 0, sporttop: 0, gilet: 0, zomerkleedje: .3, midikleedje: 0, 'kort kleedje': 0, maxikleedje: 0, feestkleedje: 0, jumpsuit: 0, hemdkleedje: .97, 'gebreid kleedje': .97 }[i.soort] ?? .97;
}
function top(i, c, arm) {
  const w = wijdte(i), z = isKort(i) || i.soort === 'top' && w < 0 ? 190 : w > 4 ? 206 : 201, s = i.soort, m = mouwLengte(i), dun = /bandjes/i.test(i.naam || ''), hals = i.hals === 'v' || i.hals === 'scoop' ? 'v' : i.hals === 'vierkant' ? 'recht' : i.hals ? 'rond' : /v-hals/i.test(i.naam || '') ? 'v' : /strik|vierkant/i.test(i.naam || '') ? 'recht' : 'rond';
  let u = '';
  if (dun) u += `<path d="M103 126V148M137 126V148" stroke="${INKT}" stroke-width="6.500"/><path d="M103 124V150M137 124V150" stroke="${c.k}" stroke-width="2.600"/>` + vorm(`M97 148Q109 141 120 148Q131 141 143 148L${151 + w * .5} 160L${153 + w} ${z}Q120 ${z + 8} ${87 - w} ${z}L${89 - w * .5} 160Z`, c.v);
  else u += vorm(romp(w, z, hals, !m), c.v);
  if (['trui', 'coltrui', 'hoodie'].includes(s)) u += lijn(`M${89 - w} ${z - 7}Q120 ${z + 1} ${151 + w} ${z - 7}`, c.d);
  if (s === 'hoodie') u += lijn('M101 184L107 170H133L139 184', c.d) + lijn('M112 142V160M128 142V158', licht(c.k) > .5 ? INKT : '#ffffff', 2);
  if (['hemd', 'blouse', 'polo'].includes(s)) u += lijn(`M120 142V${s === 'polo' ? 162 : z + 2}`, c.d) + knopen(c.d, s === 'polo' ? [150, 158] : [154, 168, 182]);
  if (i.patroon === 'print' && s !== 'trui') u += `<path d="M120 176c-13-8-13-19-5-19 3 0 5 3 5 3s2-3 5-3c8 0 8 11-5 19z" fill="${c.t}"/>`;
  if (s === 'sporttop') u += lijn('M99 150Q94 170 92 190M141 150Q146 170 148 190', c.t, 3);
  if (/kant/i.test(i.naam || '')) u += lijn(`M${90 - w} ${z}q5 6 10 1t10 1 10 0 10 0 10 0 10-2`, c.d, 1.8);
  const am = m ? ['l', arm].map(a => buis(a, m, mouw(i) + (m < .5 ? 4 : 0) + (/pofmouw/i.test(i.naam || '') ? 6 : 0), c.v)).join('') : '';
  let na = ''; if (s === 'coltrui') na = vorm('M101 112Q120 120 139 112V130Q120 139 101 130Z', c.k) + lijn('M103 123Q120 131 137 123', c.d, 1.8);
  if (s === 'hoodie') na = capuchon(c); if (['hemd', 'blouse', 'polo'].includes(s)) na = kraag(c.k);
  return { u, am, na };
}
const capuchon = c => vorm('M88 130Q92 112 120 114Q148 112 152 130Q142 148 120 146Q98 148 88 130Z', c.k) + `<path d="M100 127Q120 117 140 127Q134 138 120 138Q106 138 100 127Z" fill="${meng(c.k, '#20121d', .3)}"/>`;

/* ---------- Laagjes en jassen (open vooraan) ---------- */
function jas(i, c, arm, over) {
  const w = wijdte(i) + 3 + over, s = i.soort, lang = { trenchcoat: 262, 'wollen mantel': 264, parka: 240, donsjas: 214, regenjas: 236 }[s] || (s === 'kort jasje' || isKort(i) ? 194 : 208), z = lang, h = z > 230 ? 6 : 0;
  if (s === 'gilet') return { u: vorm(`M97 126L104 124L120 160L136 124L143 126Q140 146 ${149 + w * .4} 158L${151 + w * .5} 200L128 210L120 201L112 210L${89 - w * .5} 200L${91 - w * .4} 158Q100 146 97 126Z`, c.v) + knopen(c.d, [168, 180, 192]), am: '', na: '' };
  const pand = `M106 122Q92 125 ${87 - w * .4} 134Q${84 - w} 160 ${86 - w - h} ${z}Q100 ${z + 6} ${s === 'cardigan' ? 113 : 110} ${z + 3}Q113 165 106 122Z`;
  let d = '', na = '';
  const revers = (l = 158) => `<path d="M106 122L${111} ${l}L98 ${l - 14}L103 ${l - 18}L95 ${l - 23}Q97 126 106 122Z" fill="${meng(c.k, licht(c.k) < .3 ? '#ffffff' : '#20121d', .1)}" ${st()}/>`, zak = y => lijn(`M${88 - w * .4} ${y}H102`, c.d);
  if (s === 'blazer') d = revers() + zak(184);
  else if (s === 'cardigan') d = lijn(`M107 128Q113 165 109 ${z}`, c.d, 2) + knopen(c.d, [160, 175, 190], 108);
  else if (s === 'trenchcoat') d = revers(154) + lijn(`M${84 - w} 190H109M${84 - w} 197H109`, c.d) + knopen(c.d, [166, 180, 212], 103);
  else if (s === 'wollen mantel') d = revers(166) + zak(210) + knopen(c.d, [180, 198], 104);
  else if (s === 'donsjas') d = [148, 164, 180, 196].map(y => lijn(`M${86 - w * .8} ${y}Q99 ${y + 6} 110 ${y}`, c.d, 2)).join('');
  else if (s === 'leren jas') d = revers(148) + lijn(`M${90 - w * .4} 178L101 170M107 154V200`, c.d);
  else if (s === 'jeansjas') d = kraagje(c) + `<path d="M${90 - w * .4} 154H105M95 154V165H104V154" fill="none" ${st(c.d, 2)}/>` + knopen(c.d, [170, 184, 198], 107);
  else if (s === 'bomber') d = lijn(`M${87 - w} ${z - 8}Q99 ${z - 3} 110 ${z - 6}`, c.d) + zak(180);
  else if (s === 'kort jasje') d = kraagje(c) + zak(178) + knopen(c.d, [150, 164, 180], 107);
  else if (s === 'parka' || s === 'regenjas') d = lijn(`M${90 - w} 184H106V204H${90 - w}`, c.d) + knopen(c.d, [156, 172], 108);
  else d = kraagje(c) + zak(184);
  if (i.kap || s === 'parka' || s === 'regenjas') na = capuchon(c);
  const dik = s === 'donsjas' || s === 'parka' ? 6 : 3, am = ['l', arm].map(a => buis(a, .96, mouw(i, dik + over), c.v)).join('');
  return { u: spiegel(vorm(pand, c.v) + d), am, na };
}
const kraagje = c => `<path d="M106 122L108 138L94 134Q96 125 106 122Z" fill="${c.k}" ${st()}/>`;

/* ---------- Onderstukken en kleedjes ---------- */
function broek(i, c) {
  const n = (i.naam || '').toLowerCase(), s = i.soort, p = s === 'wijde broek' ? 'ruim' : s === 'legging' || s === 'leren broek' ? 'aansluitend' : i.pasvorm, kort = s === 'short' || s === 'sportbroek' && /short|kort/.test(n), z = kort ? (/lange/.test(n) ? 248 : 232) : s === 'sportbroek' ? 288 : 300;
  const [kn, zo, bi] = /flare/.test(n) ? [31, 43, 4] : { aansluitend: [30, 26, 6], recht: [33, 33, 4], ruim: [38, 45, 2] }[p] || [33, 33, 4];
  const o = kort ? kn + (p === 'ruim' ? 6 : 2) : zo, b = kort ? 3 : bi, f = g => 120 + g;
  let u = vorm(`M${f(-33)} 188H${f(33)}L${f(kn + 1)} ${kort ? 214 : 246}L${f(o)} ${z}Q${f((o + b) / 2)} ${z + 5} ${f(b)} ${z}L120 220L${f(-b)} ${z}Q${f(-(o + b) / 2)} ${z + 5} ${f(-o)} ${z}L${f(-kn - 1)} ${kort ? 214 : 246}Z`, c.v);
  if (s === 'jeans' || i.materiaal === 'denim') u += lijn(`M${f(-o + 3)} ${z - 5}H${f(-b - 2)}M${f(b + 2)} ${z - 5}H${f(o - 3)}`, c.d, 1.6);
  if (['geklede broek', 'chino', 'wijde broek'].includes(s)) u += lijn(`M${f(-(kn + b) / 2)} 212L${f(-(o + b) / 2)} ${z - 4}M${f((kn + b) / 2)} 212L${f((o + b) / 2)} ${z - 4}`, c.d, 1.5);
  if (s === 'joggingbroek') u += spiegel(vorm(`M${f(-zo + 6)} ${z - 8}Q${f(-zo / 2 - 1)} ${z - 3} ${f(-bi - 2)} ${z - 8}V${z + 2}Q${f(-zo / 2 - 1)} ${z + 6} ${f(-zo + 6)} ${z + 2}Z`, c.k));
  if (s === 'sportbroek') u += lijn(`M${f(-31)} 200L${f(-o + 3)} ${z - 4}M${f(31)} 200L${f(o - 3)} ${z - 4}`, c.t, 2.4);
  return u + `<path d="M${f(-23)} 210L${f(-(o + b) / 2 - 4)} ${z - 14}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".2"/>`;
}
const zwier = (p, z) => ({ aansluitend: 32, recht: 44, ruim: 54 }[p] || 44) - (z < 240 ? 3 : 0);
function rok(i, c) {
  const z = { 'korte rok': 236, midirok: 274, maxirok: 302 }[i.soort] || 256, h = zwier(i.pasvorm, z);
  let u = vorm(`M89 186H151L154 206Q${122 + h * .9} ${(z + 206) / 2} ${120 + h} ${z}Q120 ${z + 10} ${120 - h} ${z}Q${118 - h * .9} ${(z + 206) / 2} 86 206Z`, c.v);
  if (i.pasvorm === 'ruim' || /plissé|plooi/i.test(i.naam || '')) u += lijn(`M108 212L${116 - h * .5} ${z}M120 212V${z + 2}M132 212L${124 + h * .5} ${z}`, c.d, 1.6);
  if (/overslag/i.test(i.naam || '')) u += lijn(`M136 200L130 ${z + 3}`, c.d);
  return u;
}
function kleed(i, c, arm) {
  const n = (i.naam || '').toLowerCase(), s = i.soort, m = mouwLengte(i), dun = /bandjes|strapless/.test(n);
  if (s === 'jumpsuit') { const b = broek({ ...i, soort: 'wijde broek', categorie: 'onderstuk' }, c), t = vorm(romp(-2, 192, 'v', !m), c.v); return { u: b + t + lijn('M88 188Q120 196 152 188', c.d), am: m ? ['l', arm].map(a => buis(a, m, 19, c.v)).join('') : '', na: '' }; }
  const z = { zomerkleedje: 250, hemdkleedje: 252, midikleedje: 274, 'kort kleedje': 232, 'gebreid kleedje': 256, maxikleedje: 303, feestkleedje: /kort/.test(n) ? 232 : 262 }[s] || 254, h = zwier(i.pasvorm, z) + (s === 'maxikleedje' ? 3 : 0), v = /v-hals|wikkel/.test(n) || s === 'feestkleedje';
  const rand = `L150 176Q${124 + h * .95} ${(z + 190) / 2} ${120 + h} ${z}Q120 ${z + 10} ${120 - h} ${z}Q${116 - h * .95} ${(z + 190) / 2} 90 176`;
  let u = '';
  if (dun) u += `<path d="M103 126V148M137 126V148" stroke="${INKT}" stroke-width="6.500"/><path d="M103 124V150M137 124V150" stroke="${c.k}" stroke-width="2.600"/>` + vorm(`M97 148Q109 141 120 148Q131 141 143 148${rand}Z`, c.v);
  else if (/één schouder|asymmetrisch/.test(n)) u += vorm(`M97 150Q120 142 137 124L142 126Q140 146 148 156${rand}Z`, c.v);
  else u += vorm(m ? `M88 134Q94 126 103 125${HALS[v ? 'v' : 'rond']}Q146 126 152 134${rand}Z` : `M98 126L103 125${HALS[v ? 'v' : 'rond']}L142 126Q139 146 148 156${rand}L92 156Q101 146 98 126Z`, c.v);
  if (/gedrapeerd|knoop|asymmetrisch|één schouder/.test(n)) u += lijn('M96 172Q118 180 142 164M98 184Q120 190 146 174', c.d, 1.8);
  else if (/wikkel/.test(n)) u += lijn(`M120 154L98 178M100 178L112 ${z}`, c.d);
  else if (s !== 'gebreid kleedje') u += lijn('M91 177Q120 185 149 177', c.d, 2);
  if (s === 'hemdkleedje') u += lijn(`M120 142V${z + 4}`, c.d) + knopen(c.d, [156, 170, 200, 220]);
  if (s === 'gebreid kleedje') u += lijn(`M${123 - h} ${z - 8}Q120 ${z} ${117 + h} ${z - 8}`, c.d);
  if (['maxikleedje', 'zomerkleedje'].includes(s)) u += lijn(`M108 186L${114 - h * .45} ${z}M132 186L${126 + h * .45} ${z}`, c.d, 1.6);
  return { u, am: m ? ['l', arm].map(a => buis(a, m, m < .5 ? 21 : 17, c.v)).join('') : '', na: s === 'hemdkleedje' ? kraag(c.k) : '' };
}

/* ---------- Schoenen ---------- */
function schoen(i, c, huid) {
  const n = (i.naam || '').toLowerCase(), s = i.soort, zool = licht(c.k) > .8 ? '#e9dfe6' : '#ffffff';
  const laag = 'M93 299Q104 294 116 299V311Q116 316 110 316H87Q79 316 82 308Q85 302 93 299Z', wit = `<path d="M84 313H113" ${st(zool, 4)}/>`;
  const schacht = y => `M94 ${y}Q105 ${y + 3} 116 ${y}V311Q116 316 110 316H87Q79 316 82 308Q85 301 94 298Z`, veters = (a, k) => lijn(a.map(y => `M95 ${y}L103 ${y + 1}`).join(''), k, 2);
  let u;
  if (s === 'laarzen') u = vorm(schacht(250), c.v) + lijn('M107 316V311H116', c.d);
  else if (s === 'bottines') u = vorm(schacht(276), c.v) + (/veter/.test(n) ? veters([283, 290, 297], c.d) + lijn('M84 311H114', /martens/i.test(i.merk || '') ? '#e9b93a' : c.d, 1.6) : lijn('M108 279V294', c.d));
  else if (['pumps', 'sandalen met hak'].includes(s)) u = `<path d="M94 288H115V304H94Z" fill="${huid}"/>` + vorm(s === 'pumps' ? 'M84 311Q84 303 94 303Q104 312 112 299H117L116 316H111L110 309Q100 318 88 316Q83 315 84 311Z' : 'M83 313Q98 314 110 305L117 300L116 316H111L110 311Q98 319 84 317Z', c.v) + (s === 'pumps' ? '' : lijn('M90 312L98 301M101 296H116', c.k, 3.4));
  else if (s === 'sandalen') u = `<path d="M93 299H116V312H86Q82 306 93 299Z" fill="${huid}" ${st()}/>` + lijn('M88 304L104 312M100 298L92 312M97 292H116', c.k, 3.8) + `<path d="M84 315H115" ${st(meng(c.k, INKT, .4), 4)}/>`;
  else if (s === "ballerina's") u = `<path d="M94 294H115V306H94Z" fill="${huid}"/>` + vorm('M84 309Q86 302 94 302Q104 310 113 300H117V310Q117 316 110 316H88Q82 316 84 309Z', c.v);
  else if (s === 'loafers') u = vorm(laag, c.v) + lijn('M91 306Q98 301 104 306', /gesp|ketting|suède/.test(n) ? '#d9b65a' : c.d, 2.6) + lijn('M84 313H115', c.d, 2);
  else if (s === 'espadrilles') u = vorm(laag, c.v) + `<path d="M84 313H113" ${st('#e2c48f', 5)}/>`;
  else u = vorm(/hoge/.test(n) ? schacht(280) : laag, c.v) + wit + veters(/hoge/.test(n) ? [286, 293, 300] : [302, 306], licht(c.k) > .6 ? c.t : '#ffffff') + (s === 'sportschoenen' ? lijn('M105 308L113 301', c.t, 2.6) : '');
  return spiegel(u);
}

/* ---------- Tas en accessoires ---------- */
function tas(i, c) {
  const s = i.soort, g = `<path d="M46 228h42" ${st(c.d, 2)}/><circle cx="67" cy="232" r="2.600" fill="${c.d}"/>`, hang = (d, x) => ({ hand: lijn('M55 218Q55 198 67 198Q79 198 79 218', INKT, 6) + lijn('M55 218Q55 198 67 198Q79 198 79 218', c.k, 2.4) + vorm(d, c.v) + x });
  if (s === 'schoudertas' || s === 'crossbodytas') { const b = s === 'crossbodytas' ? 'M146 128L84 196' : 'M92 132L76 192'; return { hand: lijn(b, INKT, 6) + lijn(b, c.k, 2.6) + vorm('M60 194H92Q97 194 96 199L93 218Q92 223 87 223H65Q60 223 59 218L56 199Q55 194 60 194Z', c.v) + lijn('M58 203Q76 214 94 203', c.d, 2) }; }
  if (s === 'rugzak') return { achter: vorm('M78 128H162Q170 128 170 140V196Q170 206 160 206H80Q70 206 70 196V140Q70 128 78 128Z', c.v), voor: spiegel(lijn('M97 126Q92 150 90 176', INKT, 9) + lijn('M97 126Q92 150 90 176', c.k, 4.6)) };
  if (s === 'clutch') return { hand: vorm('M46 200H86Q89 200 89 203V218Q89 222 85 222H47Q43 222 43 218V203Q43 200 46 200Z', c.v) + lijn('M44 203L66 212L88 203', c.d, 2) };
  if (s === 'shopper') return hang('M44 216H90L86 258Q86 261 82 261H52Q48 261 48 258Z', '');
  if (s === 'sporttas') return hang('M44 216H92Q100 216 100 226V238Q100 246 92 246H44Q36 246 36 238V226Q36 216 44 216Z', lijn('M48 217V245M88 217V245', c.d));
  return hang('M50 216H84Q88 216 89 220L93 244Q94 250 88 250H46Q40 250 41 244L45 220Q46 216 50 216Z', g);
}
const zonnebril = k => `<path d="M79 82H112V90Q109 104 96 104Q82 104 79 90ZM128 82H161V90Q158 104 144 104Q131 104 128 90ZM112 87H128" fill="${k}" ${st()}/><path d="M85 87l7 9M134 87l7 9" stroke="#fff" opacity=".55" stroke-width="3" stroke-linecap="round"/>`;
const sjaalVorm = (v, k) => vorm('M94 120Q120 136 146 120L149 134Q120 152 91 134Z', v) + vorm('M127 139L144 135L149 176L132 180Z', v) + lijn('M133 172L148 169', k, 2);

/* ---------- Hoofd ---------- */
function haar(m, muts) {
  const k = m.kleur, v = d => vorm(d, k), glans = muts ? '' : '<path d="M93 42q14-9 31-7" stroke="#fff" opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>';
  const VEEG = 'M73 86Q66 27 120 27Q174 27 167 86Q160 62 138 50Q114 70 87 66Q78 72 73 86Z', MIDDEN = 'M73 88Q64 27 120 27Q176 27 167 88Q160 64 120 47Q80 64 73 88Z', PONY = 'M73 90Q64 27 120 27Q176 27 167 90Q165 78 158 72Q120 82 82 72Q75 78 73 90Z';
  const lang = 'M68 80Q62 25 120 24Q178 25 172 80L178 134Q160 148 144 136H96Q80 148 62 134Z';
  const bol = l => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" ${st()}/>`).join('') + l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 1.2}" fill="${k}"/>`).join('');
  return ({
    lang: { a: v(lang), v: v(VEEG) + glans },
    golvend: { a: v('M68 80Q62 25 120 24Q178 25 172 80Q184 92 174 104Q188 118 176 130Q180 148 160 148Q148 150 144 138H96Q92 150 80 148Q60 148 64 130Q52 118 66 104Q56 92 68 80Z'), v: v(MIDDEN) + glans },
    bob: { a: v('M68 80Q62 25 120 24Q178 25 172 80Q178 104 174 122Q160 132 146 124H94Q80 132 66 122Q62 104 68 80Z'), v: v(PONY) + glans },
    krullen: { a: bol([[74, 62, 20], [92, 38, 20], [120, 28, 21], [148, 38, 20], [166, 62, 20], [64, 88, 19], [176, 88, 19], [66, 114, 18], [174, 114, 18]]), v: muts ? '' : bol([[88, 52, 13], [105, 44, 14], [124, 43, 14], [142, 48, 13], [155, 60, 11]]) },
    staart: { a: v('M150 44Q198 34 200 82Q202 118 182 132Q186 104 170 84Q158 66 146 58Z') + v('M72 84Q66 25 120 24Q174 25 168 84Q166 104 160 108H80Q74 104 72 84Z'), v: v(VEEG) + (muts ? '' : `<path d="M154 42l12 14" ${st('#ef7d99', 7)}/>`) + glans },
    knot: { a: (muts ? '' : `<circle cx="120" cy="17" r="18" fill="${k}" ${st()}/>${lijn('M110 14Q120 6 130 16', meng(k, '#ffffff', .35), 2.4)}`) + v('M72 84Q66 25 120 24Q174 25 168 84Q166 104 160 108H80Q74 104 72 84Z'), v: v(VEEG) + glans },
    vlechten: { a: v('M70 84Q64 25 120 24Q176 25 170 84Q168 108 160 114H80Q72 108 70 84Z'), v: v(MIDDEN) + glans, over: spiegel([[72, 112, 11], [70, 128, 10.5], [70, 143, 9.5], [71, 157, 8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="9.500" fill="${k}" ${st()}/>`).join('') + `<path d="M65 166h12" ${st('#ef7d99', 5)}/>` + v('M65 170H77L79 180H63Z')) },
    kort: { a: v('M71 88Q60 22 120 22Q180 22 169 88Q168 100 162 104H78Q72 100 71 88Z'), v: v('M73 88Q64 27 120 27Q176 27 167 88Q164 70 150 58L144 68L132 54L122 68L108 56L98 70L88 64Q77 72 73 88Z') + glans },
    hoofddoek: { a: v('M66 86Q58 22 120 22Q182 22 174 86Q180 122 158 142Q120 158 82 142Q60 122 66 86Z'), v: `<path d="M66 86Q58 22 120 22Q182 22 174 86Q174 118 152 134Q120 146 88 134Q66 118 66 86ZM80 88Q80 122 120 123Q160 122 160 88Q158 54 120 53Q82 54 80 88Z" fill="${k}" fill-rule="evenodd" ${st()}/>${lijn('M92 134Q120 128 146 118', meng(k, INKT, .35), 2)}`, vol: 1 },
  })[m.haar] || { a: v(lang), v: v(VEEG) + glans };
}
const gezicht = (m, bril, spul = {}) => `${bril ? zonnebril(bril) : `<g class="ogen">${m.huid > 5 ? '<ellipse cx="102" cy="90" rx="7.400" ry="9.200" fill="#fff"/><ellipse cx="138" cy="90" rx="7.400" ry="9.200" fill="#fff"/>' : ''}<ellipse cx="102" cy="90" rx="5.600" ry="7.600" fill="#3a2436"/><ellipse cx="138" cy="90" rx="5.600" ry="7.600" fill="#3a2436"/><circle cx="104" cy="87" r="2.200" fill="#fff"/><circle cx="140" cy="87" r="2.200" fill="#fff"/></g>${m.gezicht === 'bril' ? `<path d="M88 90a14 13 0 1 0 28 0a14 13 0 1 0-28 0M124 90a14 13 0 1 0 28 0a14 13 0 1 0-28 0M116 88q4-3 8 0" fill="none" ${st(m.huid > 5 ? "#f6dfc4" : INKT, 2.4)}/>` : ''}`}
  <ellipse cx="89" cy="104" rx="7.500" ry="4.800" fill="#ff7f9c" opacity=".55"/><ellipse cx="151" cy="104" rx="7.500" ry="4.800" fill="#ff7f9c" opacity=".55"/>${m.gezicht === 'sproeten' ? '<g fill="#a5603f" opacity=".7"><circle cx="86" cy="100" r="1.200"/><circle cx="92" cy="102" r="1.200"/><circle cx="88" cy="106" r="1.200"/><circle cx="148" cy="102" r="1.200"/><circle cx="154" cy="100" r="1.200"/><circle cx="152" cy="106" r="1.200"/></g>' : ''}${spul.koud ? lijn('M110 108q3-4 6 0t6 0t6 0', INKT, 2.6) + '<ellipse cx="120" cy="99" rx="5" ry="3.4" fill="#ff6f8c" opacity=".6"/><g class="adempje"><circle cx="134" cy="112" r="5" fill="#fff"/><circle cx="144" cy="108" r="7" fill="#fff"/><circle cx="155" cy="111" r="5" fill="#fff"/></g>' : spul.heet ? `<ellipse cx="120" cy="109" rx="5" ry="4.4" fill="#8a2f45" ${st(INKT, 2.2)}/>` + '<path class="zweet" d="M160 62q-6 9-6 13a6 6 0 0 0 12 0q0-4-6-13z" fill="#8fd0f5" stroke="#4a2f45" stroke-width="1.8"/>' : lijn('M112 106q8 8 16 0', INKT, 2.6)}`;

/* spul = { plu, kap, regenhoed, sjaal, bril, muts } volgens het weer */
export function poppetje(stukken, mij = {}, spul = {}, naam = 'Mini-Jij') {
  const m = { ...STANDAARD, ...mij }, huid = HUIDEN[m.huid] || HUIDEN[1]; m.kleur = HAARKLEUREN[m.haarkleur] || HAARKLEUREN.bruin;
  const defs = [], arm = spul.plu ? 'op' : 'r', van = f => stukken.find(f), c = i => verf(i, defs), LAAG = ['blazer', 'cardigan', 'gilet'];
  const kl = van(i => i.categorie === 'kleedje'), bo = van(i => i.categorie === 'bovenstuk' && !LAAG.includes(i.soort)), la = van(i => LAAG.includes(i.soort)), ja = van(i => i.categorie === 'jas'), on = van(i => i.categorie === 'onderstuk'), sc = van(i => i.categorie === 'schoenen'), ta = van(i => i.categorie === 'tas'), ac = s => van(i => i.soort === s);
  const k = { kl: kl && c(kl), on: on && c(on), bo: bo && c(bo), la: la && c(la), ja: ja && c(ja), sc: sc && c(sc), ta: ta && c(ta) };
  /* wat nog niet gekozen is: een eenvoudig wit basisstuk */
  const B = kl ? kleed(kl, k.kl, arm) : bo ? top(bo, k.bo, arm) : top({ soort: 't-shirt', pasvorm: 'recht' }, c({ tint: '#ffffff' }), arm);
  const O = kl ? '' : !on ? broek({ soort: 'short', pasvorm: 'recht' }, c({ tint: '#ffffff' })) : ['korte rok', 'midirok', 'maxirok'].includes(on.soort) ? rok(on, k.on) : broek(on, k.on);
  const onderKleed = kl && bo ? top({ ...bo, pasvorm: 'aansluitend' }, k.bo, arm) : null, LA = la ? jas(la, k.la, arm, 0) : null, JA = ja ? jas(ja, k.ja, arm, la && la.soort !== 'gilet' ? 3 : 0) : null, SC = sc ? schoen(sc, k.sc, huid) : spiegel(`<path d="M94 296H116V311Q116 316 110 316H88Q82 315 84 309Q87 303 94 301Z" fill="#fff" ${st()}/>`), TA = ta ? tas(ta, k.ta) : {};
  const smal = !on || kl || ['korte rok', 'midirok', 'short', 'legging'].includes(on.soort) || on.pasvorm === 'aansluitend' && !/flare/i.test(on.naam || ''), over = sc && (sc.soort === 'laarzen' ? !on || on.pasvorm !== 'ruim' : sc.soort === 'bottines' && smal && !kl);
  const rokLang = kl || on && /rok/.test(on.soort);
  const kapStuk = spul.kap && van(i => i.kap || ['parka', 'regenjas'].includes(i.soort)), kk = kapStuk && c(kapStuk), muts = ac('muts'), hoed = ac('hoed'), pet = ac('pet'), hd = muts || hoed || pet || spul.muts || spul.regenhoed || kapStuk, H = haar(m, hd && m.haar !== 'hoofddoek');
  const mk = muts ? c(muts).k : '#d42a54', sj = ac('sjaal'), fo = ac('foulard'), zb = ac('zonnebril'), ju = ac('juwelen'), ho = ac('horloge'), ri = ac('riem');
  const hoofddeksel = kapStuk ? `<path d="M58 84Q54 14 120 12Q186 14 182 84Q180 122 156 136H84Q60 122 58 84ZM80 88Q82 118 104 126H136Q158 118 160 88Q158 48 120 47Q82 48 80 88Z" fill="${kk.k}" fill-rule="evenodd" ${st()}/>${lijn('M108 128V148M132 128V146', kk.d, 2)}`
    : muts || spul.muts && !hoed && !pet ? `<circle cx="120" cy="8" r="11" fill="${meng(mk, '#ffffff', .55)}" ${st()}/>` + vorm('M72 62Q68 14 120 14Q172 14 168 62Z', mk) + vorm('M74 52H166Q173 52 173 60T166 68H74Q67 68 67 60T74 52Z', meng(mk, '#ffffff', .18)) + lijn('M88 54V66M104 54V66M120 54V66M136 54V66M152 54V66', meng(mk, INKT, .4), 1.8)
    : spul.regenhoed ? vorm('M80 50Q80 10 120 10Q160 10 160 50Z', '#ffd95e') + vorm('M58 66Q70 44 120 44Q170 44 182 66Q150 58 120 58Q90 58 58 66Z', '#ffd95e')
    : hoed ? vorm('M84 46Q82 6 120 10Q158 6 156 46Z', c(hoed).k) + vorm('M52 52Q86 38 120 40Q154 38 188 52Q154 64 120 62Q86 64 52 52Z', c(hoed).k) + lijn('M86 41Q120 34 154 41', c(hoed).d, 4)
    : pet ? vorm('M74 58Q72 16 120 16Q168 16 166 58Z', c(pet).k) + vorm('M84 54Q120 44 160 54Q196 58 194 66Q150 62 84 64Z', c(pet).k) : '';
  const p = `${TA.achter || ''}${spul.plu ? `<g class="plu"><g transform="rotate(${spul.wind ? 15 : 7} 190 90)"><path d="M190 150V20" ${st(INKT, 5)}/>${vorm('M110 56Q120 -2 190 -6Q236 -2 246 40Q236 36 226 46Q212 36 198 48Q184 38 170 52Q156 42 142 56Q126 46 110 56Z', '#ff8fb1')}<path d="M190 -5Q164 14 170 52M190 -5Q206 14 198 48" fill="none" ${st(INKT, 1.8)}/><path d="M128 30q12-18 34-24" stroke="#fff" opacity=".7" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>` : ''}${H.a}
    <path d="M95 196h20v106h-20zM125 196h20v106h-20z" fill="${huid}" ${st()}/>${over ? '' : SC}${rokLang && sc && sc.soort === 'laarzen' ? SC : ''}
    <path d="M90 132Q104 128 106 112H134Q136 128 150 132L152 200H88Z" fill="${huid}" ${st()}/>
    ${huidArm('l', huid)}${huidArm(arm, huid)}${O}${over && !rokLang ? SC : ''}
    ${onderKleed ? onderKleed.am + onderKleed.u + onderKleed.na : ''}${B.am}${B.u}${ri ? `<path d="M92 184Q120 190 148 184" fill="none" ${st(INKT, 11)}/><path d="M92 184Q120 190 148 184" fill="none" ${st(c(ri).k, 6)}/><circle cx="120" cy="187" r="4" fill="#ffe08a" ${st(INKT, 1.6)}/>` : ''}${LA ? LA.am + LA.u : ''}${JA ? JA.am + JA.u : ''}${ho ? `<path d="M62 191H73" ${st(INKT, 7)}/><path d="M62 191H73" ${st(c(ho).k, 3.4)}/>` : ''}
    ${B.na}${JA ? JA.na : ''}${TA.voor || ''}${ju ? lijn('M106 126Q120 146 134 126', c(ju).k, 2.6) + `<circle cx="120" cy="138" r="3.400" fill="${c(ju).k}" ${st(INKT, 1.4)}/>` : ''}${TA.hand || ''}
    <g class="hoofd">${H.vol ? '' : `<circle cx="74" cy="92" r="7" fill="${huid}" ${st()}/><circle cx="166" cy="92" r="7" fill="${huid}" ${st()}/>`}<ellipse cx="120" cy="82" rx="47" ry="44" fill="${huid}" ${st()}/>${gezicht(m, zb ? '#3a2436' : spul.bril ? '#3a2436' : '', spul)}${H.v}${ju && !H.vol ? `<circle cx="72" cy="102" r="3.200" fill="${c(ju).k}"/><circle cx="168" cy="102" r="3.200" fill="${c(ju).k}"/>` : ''}${hoofddeksel}</g>${H.over || ''}
    ${sj || spul.sjaal ? `<g class="sjaal">` + sjaalVorm(sj ? c(sj).v : '#ffe08a', sj ? c(sj).d : '#a8842e') + '</g>' : fo ? vorm('M98 122Q120 136 142 122L144 131Q120 146 96 131Z', c(fo).v) + vorm('M118 138L106 154L120 150L130 156L126 138Z', c(fo).v) : ''}`;
  return `<svg class="minijij${['wind', 'koud', 'heet'].filter(k => spul[k]).map(k => ' ' + k).join('')}" viewBox="0 -14 252 340" role="img" aria-label="${naam.replace(/[&<>"]/g, '')}"><defs>${defs.join('')}</defs><ellipse cx="120" cy="317" rx="56" ry="7" fill="#4a2f45" opacity=".14"/><g class="lijf">${p}</g></svg>`;
}
