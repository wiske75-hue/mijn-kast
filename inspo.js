/* Inspo-Match, het rekenwerk (geen DOM): welke stukken uit je kast lijken het meest op wat er op de foto staat?
   Een gezocht stuk = { soort, pasvorm, kleur: '#hex', keus: itemId of null } */
import { SOORTEN, soortInfo } from './stylist.js';
import { kleurAfstand, kleurNaam } from './foto.js';

/* soorten die elkaar goed kunnen vervangen */
const FAMILIE = [['blouse', 'hemd'], ['t-shirt', 'polo'], ['t-shirt', 'top'], ['longsleeve', 't-shirt'], ['longsleeve', 'coltrui'], ['trui', 'coltrui'], ['trui', 'hoodie'], ['trui', 'cardigan'], ['blazer', 'kort jasje'], ['cardigan', 'kort jasje'], ['jeans', 'chino'], ['geklede broek', 'chino'], ['geklede broek', 'wijde broek'], ['leren broek', 'legging'],
  ['joggingbroek', 'sportbroek'], ['midirok', 'maxirok'], ['kort kleedje', 'zomerkleedje'], ['kort kleedje', 'feestkleedje'], ['midikleedje', 'maxikleedje'], ['midikleedje', 'hemdkleedje'], ['midikleedje', 'gebreid kleedje'], ['midikleedje', 'feestkleedje'], ['trenchcoat', 'wollen mantel'], ['leren jas', 'bomber'], ['jeansjas', 'bomber'], ['donsjas', 'parka'], ['parka', 'regenjas'],
  ['sneakers', 'sportschoenen'], ['bottines', 'laarzen'], ['loafers', "ballerina's"], ['pumps', 'sandalen met hak'], ['sandalen', 'espadrilles'], ['handtas', 'schoudertas'], ['schoudertas', 'crossbodytas'], ['handtas', 'shopper'], ['sjaal', 'foulard']];
const verwant = (a, b) => FAMILIE.some(f => f.includes(a) && f.includes(b));
const PAS = ['aansluitend', 'recht', 'ruim'], metPas = c => ['bovenstuk', 'onderstuk', 'kleedje', 'jas'].includes(c);
export const GOED = .62, KAN = .42;

export function lijktOp(zoek, item) {
  const a = SOORTEN[zoek.soort], b = soortInfo(item), wijd = /wijd|flare/i.test(item.naam || '') ? 'ruim' : null;
  const soort = zoek.soort === item.soort ? 1 : verwant(zoek.soort, item.soort) ? .78 : a.cat === item.categorie && !!a.laag === !!b.laag ? (a.cat === 'accessoire' ? 0 : .3) : 0;
  if (!soort) return { score: 0, kleur: 0, soort: 0, pas: 0 };
  const d = [item.tint, item.tweede].filter(Boolean).map(t => kleurAfstand(zoek.kleur, t)), kleur = Math.max(0, 1 - Math.min(d[0] ?? 60, (d[1] ?? 60) + 14) / 50);
  const pas = metPas(a.cat) ? 1 - Math.abs(PAS.indexOf(zoek.pasvorm || 'recht') - PAS.indexOf(wijd || item.pasvorm || 'recht')) * .5 : 1;
  /* een andere kleur of een heel ander stuk kan de rest niet goedmaken */
  return { score: (.5 * kleur + .34 * soort + .16 * pas) * (kleur < .35 || soort < .5 ? .72 : 1), kleur, soort, pas };
}
export const kandidaten = (zoek, kast, max = 8) => kast.filter(i => !i.gearchiveerd && !i.verborgen).map(i => ({ id: i.id, ...lijktOp(zoek, i) })).filter(k => k.score > .2).sort((a, b) => b.score - a.score || (a.id < b.id ? 1 : -1)).slice(0, max);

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
  const w = r => GEWICHT[SOORTEN[r.zoek.soort].cat] || 1, tot = rijen.reduce((a, r) => a + w(r), 0);
  return { rijen, itemIds: rijen.map(r => r.id).filter(Boolean), procent: tot ? Math.round(rijen.reduce((a, r) => a + w(r) * (r.id ? r.score : 0), 0) / tot * 100) : 0, mist: rijen.filter(r => r.mist) };
}

/* ---------- "een lichtblauwe blouse", "een wit hemd", "zwarte bottines" ---------- */
const BIJV = { zwart: ['zwart', 'zwarte'], grijs: ['grijs', 'grijze'], wit: ['wit', 'witte'], bruin: ['bruin', 'bruine'], marine: ['marineblauw', 'marineblauwe'], denim: ['jeansblauw', 'jeansblauwe'], lichtblauw: ['lichtblauw', 'lichtblauwe'], blauw: ['blauw', 'blauwe'], groen: ['groen', 'groene'], salie: ['saliegroen', 'saliegroene'], geel: ['geel', 'gele'], oker: ['okergeel', 'okergele'], rood: ['rood', 'rode'], paars: ['paars', 'paarse'], turkoois: ['turquoise', 'turquoise'], goud: ['gouden', 'gouden'], zilver: ['zilveren', 'zilveren'] };
const HET = /(shirt|hemd|kleedje|jasje|gilet|horloge)$/, MV = /^(sneakers|loafers|ballerina's|bottines|laarzen|pumps|sandalen.*|espadrilles|sportschoenen|juwelen)$/;
export function omschrijf(zoek) {
  const s = zoek.soort, k = kleurNaam(zoek.kleur), n = k === 'denim' && /^jeans/.test(s) ? 'blauw' : k, [a, b] = BIJV[n] || [n, n], w = zoek.pasvorm === 'ruim' && ['jeans', 'chino', 'geklede broek'].includes(s) ? 'wijde ' : '';
  return MV.test(s) ? `${b} ${s}` : HET.test(s) ? `een ${a} ${s}` : `een ${w}${b} ${s}`;
}
