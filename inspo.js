/* Inspo-Match, het rekenwerk (geen DOM): welke stukken uit je kast lijken het meest op wat er op de foto staat?
   Een gezocht stuk = { groep, soort, pasvorm, kleur: '#hex', keus: itemId of null }. Soort en pasvorm mogen leeg blijven: dan telt elk stuk van die groep. */
import { SOORTEN, soortInfo } from './stylist.js';
import { kleurAfstand, kleurNaam, groepeer, isHuid } from './foto.js';

/* soorten die elkaar goed kunnen vervangen */
const FAMILIE = [['blouse', 'hemd'], ['t-shirt', 'polo'], ['t-shirt', 'top'], ['longsleeve', 't-shirt'], ['longsleeve', 'coltrui'], ['trui', 'coltrui'], ['trui', 'hoodie'], ['trui', 'cardigan'], ['blazer', 'kort jasje'], ['cardigan', 'kort jasje'], ['jeans', 'chino'], ['geklede broek', 'chino'], ['geklede broek', 'wijde broek'], ['leren broek', 'legging'],
  ['joggingbroek', 'sportbroek'], ['midirok', 'maxirok'], ['kort kleedje', 'zomerkleedje'], ['kort kleedje', 'feestkleedje'], ['midikleedje', 'maxikleedje'], ['midikleedje', 'hemdkleedje'], ['midikleedje', 'gebreid kleedje'], ['midikleedje', 'feestkleedje'], ['trenchcoat', 'wollen mantel'], ['leren jas', 'bomber'], ['jeansjas', 'bomber'], ['donsjas', 'parka'], ['parka', 'regenjas'],
  ['sneakers', 'sportschoenen'], ['bottines', 'laarzen'], ['loafers', "ballerina's"], ['pumps', 'sandalen met hak'], ['sandalen', 'espadrilles'], ['handtas', 'schoudertas'], ['schoudertas', 'crossbodytas'], ['handtas', 'shopper'], ['sjaal', 'foulard']];
const verwant = (a, b) => FAMILIE.some(f => f.includes(a) && f.includes(b));
const PAS = ['aansluitend', 'recht', 'ruim'], metPas = c => ['bovenstuk', 'onderstuk', 'kleedje', 'jas'].includes(c);
export const GROEPEN = { top: ['Bovenstuk', 'bovenstuk'], jas: ['Jas of blazer', 'jas'], broek: ['Broek', 'onderstuk'], rok: ['Rok', 'onderstuk'], kleedje: ['Kleedje', 'kleedje'], schoenen: ['Schoenen', 'schoenen'], tas: ['Tas', 'tas'], extra: ['Accessoire', 'accessoire'] };
export const soortGroep = s => { const i = SOORTEN[s]; return i.laag || i.cat === 'jas' ? 'jas' : i.cat === 'onderstuk' ? /rok/.test(s) ? 'rok' : 'broek' : { bovenstuk: 'top', accessoire: 'extra' }[i.cat] || i.cat; };
export const groepVan = z => z.soort ? soortGroep(z.soort) : z.groep;
const itemGroep = i => SOORTEN[i.soort] ? soortGroep(i.soort) : { bovenstuk: 'top', onderstuk: 'broek', accessoire: 'extra' }[i.categorie] || i.categorie;
/* wie gewoon "broek" of "bovenstuk" aanduidt, bedoelt zelden deze */
const APART = { short: .45, sportbroek: .6, joggingbroek: .7, legging: .7 };
export const GOED = .62, KAN = .42;

export function lijktOp(zoek, item) {
  const cat = GROEPEN[groepVan(zoek)][1], a = SOORTEN[zoek.soort], b = soortInfo(item), wijd = /wijd|flare/i.test(item.naam || '') ? 'ruim' : null;
  const soort = !a ? itemGroep(item) === zoek.groep ? APART[item.soort] || .9 : 0 : zoek.soort === item.soort ? 1 : verwant(zoek.soort, item.soort) ? .78 : a.cat === item.categorie && !!a.laag === !!b.laag ? (a.cat === 'accessoire' ? 0 : .3) : 0;
  if (!soort) return { score: 0, kleur: 0, soort: 0, pas: 0 };
  const d = [item.tint, item.tweede].filter(Boolean).map(t => kleurAfstand(zoek.kleur, t)), kleur = Math.max(0, 1 - Math.min(d[0] ?? 60, (d[1] ?? 60) + 14) / 50);
  const pas = metPas(cat) && !zoek.pasvorm ? .85 : metPas(cat) ? 1 - Math.abs(PAS.indexOf(zoek.pasvorm || 'recht') - PAS.indexOf(wijd || item.pasvorm || 'recht')) * .5 : 1;
  /* een andere kleur of een heel ander stuk kan de rest niet goedmaken */
  return { score: (.5 * kleur + .34 * soort + .16 * pas) * (kleur < .35 || soort < .5 ? .72 : 1), kleur, soort, pas };
}
export const kandidaten = (zoek, kast, max = 8) => kast.filter(i => !i.gearchiveerd && !i.verborgen).map(i => ({ id: i.id, ...lijktOp(zoek, i) })).filter(k => k.score > .2).sort((a, b) => b.score - a.score || (a.id < b.id ? 1 : -1)).slice(0, max);
/* wat lijkt er in je eigen kast op dit stuk? handig om dubbels te zien, of iets om eens af te wisselen */
export const lijktOpStuk = (item, kast, max = 8) => item.tint && item.categorie ? kandidaten({ soort: SOORTEN[item.soort] ? item.soort : '', groep: itemGroep(item), kleur: item.tint, pasvorm: item.pasvorm }, kast.filter(i => i.id !== item.id), max).filter(k => k.score >= GOED).map(k => k.id) : [];

const GEWICHT = { schoenen: .8, tas: .5, accessoire: .4 };
/* → { rijen: [{zoek, keuzes, id, score, mist}], itemIds, procent, mist } */
export function match(stukken, kast) {
  const bezet = new Set(stukken.map(s => s.keus).filter(id => kast.some(i => i.id === id))), rijen = stukken.map(zoek => ({ zoek, keuzes: kandidaten(zoek, kast, 14) }));
  /* het best passende stuk eerst verdelen, zodat één item niet twee plaatsen vult */
  for (const r of [...rijen].sort((a, b) => ((b.keuzes[0] || {}).score || 0) - ((a.keuzes[0] || {}).score || 0))) {
    const vast = r.zoek.keus && kast.find(i => i.id === r.zoek.keus), k = vast ? { id: vast.id, ...lijktOp(r.zoek, vast) } : r.keuzes.find(x => !bezet.has(x.id));
    r.keuzes = r.keuzes.filter(x => !bezet.has(x.id) || k && x.id === k.id).slice(0, 8); r.id = k && (vast || k.score >= KAN) ? k.id : null; r.score = k ? k.score : 0; r.mist = r.score < GOED || k.kleur < .55;
    if (r.id) bezet.add(r.id);
  }
  const w = r => GEWICHT[GROEPEN[groepVan(r.zoek)][1]] || 1, tot = rijen.reduce((a, r) => a + w(r), 0);
  return { rijen, itemIds: rijen.map(r => r.id).filter(Boolean), procent: tot ? Math.round(rijen.reduce((a, r) => a + w(r) * (r.id ? r.score : 0), 0) / tot * 100) : 0, mist: rijen.filter(r => r.mist) };
}

/* ---------- "een lichtblauwe blouse", "een wit hemd", "zwarte bottines" ---------- */
const BIJV = { zwart: ['zwart', 'zwarte'], grijs: ['grijs', 'grijze'], wit: ['wit', 'witte'], bruin: ['bruin', 'bruine'], marine: ['marineblauw', 'marineblauwe'], denim: ['jeansblauw', 'jeansblauwe'], lichtblauw: ['lichtblauw', 'lichtblauwe'], blauw: ['blauw', 'blauwe'], groen: ['groen', 'groene'], salie: ['saliegroen', 'saliegroene'], geel: ['geel', 'gele'], oker: ['okergeel', 'okergele'], rood: ['rood', 'rode'], paars: ['paars', 'paarse'], turkoois: ['turquoise', 'turquoise'], goud: ['gouden', 'gouden'], zilver: ['zilveren', 'zilveren'] };
const ALG = { top: 'bovenstuk', jas: 'jas of blazer', extra: 'accessoire' };
const HET = /(shirt|bovenstuk|accessoire|hemd|kleedje|jasje|gilet|horloge)$/, MV = /^(schoenen|sneakers|loafers|ballerina's|bottines|laarzen|pumps|sandalen.*|espadrilles|sportschoenen|juwelen)$/;
export function omschrijf(zoek) {
  const s = zoek.soort || ALG[zoek.groep] || zoek.groep, k = kleurNaam(zoek.kleur), n = k === 'denim' && /^jeans/.test(s) ? 'blauw' : k, [a, b] = BIJV[n] || [n, n], w = zoek.pasvorm === 'ruim' && ['jeans', 'chino', 'geklede broek'].includes(s) ? 'wijde ' : '';
  return MV.test(s) ? `${b} ${s}` : HET.test(s) ? `een ${a} ${s}` : `een ${w}${b} ${s}`;
}

/* ---------- Een eerste voorstel: wat staat er op de foto? ----------
   d = RGBA (b × h), voor = 1 per pixel die bij het onderwerp hoort, breed = breedte/hoogte van de echte foto. → stukken met groep, kleur en plek */
export function leesLook(d, voor, b, h, breed = b / h) {
  const rijen = [], sp = []; let n = 0;
  for (let y = 0; y < h; y++) { let a = -1, z = -1, t = 0; for (let x = 0; x < b; x++) if (voor[y * b + x]) { if (a < 0) a = x; z = x; t++; } sp[y] = t > b * .03 ? [a, z] : null; if (sp[y]) rijen.push(y); n += t; }
  if (n < b * h * .03 || rijen.length < h * .2) return [];
  const y0 = rijen[0], y1 = rijen.at(-1), H = y1 - y0 + 1, wijd = [...rijen.map(y => sp[y][1] - sp[y][0] + 1)].sort((a, b) => a - b)[Math.floor(rijen.length * .85)], slank = (H / h) / (wijd / b * breed), onderaf = y1 >= h - 1 - h * .015;
  const heel = !onderaf || slank > 2.5, plan = heel ? { top: [.2, .42], onder: [.54, .8], sch: [.93, 1] } : slank > 1.35 ? { top: [.26, .52], onder: [.72, .98] } : { top: [.52, .97] };
  /* de grootste kleur in een strook; blote huid telt enkel als er niets anders is */
  const as = rijen.reduce((a, y) => a + (sp[y][0] + sp[y][1]) / 2, 0) / rijen.length;
  const strook = ([van, tot], midden) => {
    const px = [], pl = []; for (let y = Math.round(y0 + van * H); y < Math.min(h, y0 + tot * H); y++) { const s = sp[y]; if (!s) continue; const m = (s[0] + s[1]) / 2, w = (s[1] - s[0]) / 2 * midden + 1; for (let x = s[0]; x <= s[1]; x++) if (voor[y * b + x] && Math.abs(x - m) <= w) { const i = (y * b + x) * 4; px.push([d[i], d[i + 1], d[i + 2]]); pl.push([x, y]); } }
    /* een gat in het masker (stof in de kleur van de muur)? Neem dan het midden van het lichaam */
    if (px.length < (tot - van) * H * wijd * .12) for (let y = Math.round(y0 + van * H); y < Math.min(h, y0 + tot * H); y++) for (let x = Math.round(as - wijd * .18); x <= as + wijd * .18; x++) if (x >= 0 && x < b && !voor[y * b + x]) { const i = (y * b + x) * 4; px.push([d[i], d[i + 1], d[i + 2]]); pl.push([x, y]); }
    if (px.length < 6) return null; const g = groepeer(px), huid = g.filter(k => isHuid(k[0])).reduce((a, k) => a + k[1], 0), k = g.find(k => !isHuid(k[0]) && k[1] >= .15) || g[0], hx = px.map(p => '#' + p.map(v => v.toString(16).padStart(2, '0')).join(''));
    const af = hx.map(x => kleurAfstand(x, k[0])), bij = pl.filter((_, i) => af[i] < 16), l = bij.length ? bij : pl, mx = l.reduce((a, p) => a + p[0], 0) / l.length, my = l.reduce((a, p) => a + p[1], 0) / l.length;
    /* het punt moet echt op die kleur liggen, zo dicht mogelijk bij het midden */
    const [x, y] = l.reduce((a, p) => Math.hypot(p[0] - mx, p[1] - my) < Math.hypot(a[0] - mx, a[1] - my) ? p : a);
    return { kleur: k[0], punt: [+((x + .5) / b).toFixed(3), +((y + .5) / h).toFixed(3)], huid };
  };
  const top = strook(plan.top, .62), been = plan.onder && strook(plan.onder, .9), bloot = been && been.huid > .45, onder = bloot ? strook([.44, .56], .8) || been : been, sch = plan.sch && strook(plan.sch, 1), uit = [], bij = (groep, s) => s && uit.push({ groep, kleur: s.kleur, punt: s.punt });
  if (top && onder && bloot && kleurAfstand(top.kleur, onder.kleur) < 12) bij('kleedje', { ...top, punt: [top.punt[0], +((top.punt[1] + onder.punt[1]) / 2).toFixed(3)] });
  else { bij('top', top); bij(bloot ? 'rok' : 'broek', onder); }
  bij('schoenen', sch); return uit;
}
