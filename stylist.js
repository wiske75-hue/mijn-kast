/* De stylist: stelt outfits samen op het toestel zelf, zonder internet.
   Alles hier is zuivere logica (geen DOM), zodat het los te testen is. */

import { figuurScore, figuurTips, technieken } from './figuur.js';
import { halsVan, BLOOT } from './vormen.js';

/* naam, hex, neutraal, temperatuur (w = warm, k = koel, n = beide) */
export const KLEUREN = [
  ['zwart', '#1f1d1e', 1, 'n'], ['antraciet', '#45474b', 1, 'k'], ['grijs', '#96989b', 1, 'k'], ['wit', '#f7f6f3', 1, 'n'],
  ['ecru', '#ece2cd', 1, 'w'], ['beige', '#d3bd9c', 1, 'w'], ['taupe', '#96836f', 1, 'w'], ['camel', '#bb8a52', 1, 'w'],
  ['bruin', '#65442f', 1, 'w'], ['marine', '#232f4d', 1, 'k'], ['denim', '#56749a', 1, 'k'], ['lichtblauw', '#a9c6e2', 0, 'k'],
  ['blauw', '#2f62b5', 0, 'k'], ['turkoois', '#2f9c9c', 0, 'k'], ['groen', '#2f7a48', 0, 'k'], ['salie', '#a0b091', 0, 'n'],
  ['kaki', '#6b6b41', 0, 'w'], ['geel', '#f0cf4b', 0, 'w'], ['oker', '#c4902b', 0, 'w'], ['oranje', '#e87d2d', 0, 'w'],
  ['terracotta', '#b8593a', 0, 'w'], ['rood', '#c4262d', 0, 'w'], ['bordeaux', '#6b1f31', 0, 'w'], ['fuchsia', '#cf2f7f', 0, 'k'],
  ['roze', '#efb0c0', 0, 'k'], ['oudroze', '#c48e8c', 0, 'w'], ['lila', '#bba8d6', 0, 'k'], ['paars', '#6b3f86', 0, 'k'],
  ['goud', '#c9a44c', 1, 'w'], ['zilver', '#c2c5ca', 1, 'k'], ['meerkleurig', '#c48e8c', 0, 'n'],
].map(([naam, hex, neutraal, temp]) => ({ naam, hex, neutraal: !!neutraal, temp, tint: tint(hex) }));
export const KLEUR = Object.fromEntries(KLEUREN.map(k => [k.naam, k]));

function tint(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (!d) return 0;
  const t = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (t * 60 + 360) % 360;
}

export const CATS = {
  bovenstuk: 'Bovenstukken', onderstuk: 'Broeken & rokken', kleedje: 'Kleedjes', jas: 'Jassen',
  schoenen: 'Schoenen', tas: 'Tassen', accessoire: 'Accessoires',
};
export const SEIZOENEN = ['lente', 'zomer', 'herfst', 'winter'];
export const GELEGENHEDEN = ['werk', 'casual', 'feestelijk', 'sport'];
export const PATRONEN = ['effen', 'strepen', 'ruit', 'bloemen', 'stippen', 'print'];
export const PASVORMEN = ['aansluitend', 'recht', 'ruim'];

const LZ = ['lente', 'zomer'], HW = ['herfst', 'winter'], LHW = ['lente', 'herfst', 'winter'], LZH = ['lente', 'zomer', 'herfst'];
/* f = hoe gekleed (0,5 sport – 5 gala), w = warmte (0–3), s = seizoenen, laag = draag je over iets anders */
export const SOORTEN = {
  't-shirt': { cat: 'bovenstuk', f: 1.8, w: 0, s: SEIZOENEN, g: ['casual'] },
  'longsleeve': { cat: 'bovenstuk', f: 2.3, w: 1, s: LHW, g: ['werk', 'casual'] },
  'top': { cat: 'bovenstuk', f: 2.4, w: 0, s: LZ, g: ['casual'] },
  'hemd': { cat: 'bovenstuk', f: 3.5, w: 1, s: SEIZOENEN, g: ['werk', 'casual'] },
  'blouse': { cat: 'bovenstuk', f: 3.6, w: 1, s: SEIZOENEN, g: ['werk', 'casual'] },
  'polo': { cat: 'bovenstuk', f: 2.5, w: 0, s: LZ, g: ['casual'] },
  'trui': { cat: 'bovenstuk', f: 2.4, w: 2, s: LHW, g: ['werk', 'casual'] },
  'coltrui': { cat: 'bovenstuk', f: 3, w: 2, s: HW, g: ['werk', 'casual'] },
  'hoodie': { cat: 'bovenstuk', f: 1.1, w: 2, s: LHW, g: ['casual'] },
  'sporttop': { cat: 'bovenstuk', f: .5, w: 0, s: SEIZOENEN, g: ['sport'] },
  'blazer': { cat: 'bovenstuk', f: 4, w: 1, s: SEIZOENEN, g: ['werk', 'casual', 'feestelijk'], laag: 1 },
  'cardigan': { cat: 'bovenstuk', f: 2.6, w: 1, s: LHW, g: ['werk', 'casual'], laag: 1 },
  'gilet': { cat: 'bovenstuk', f: 3.2, w: 1, s: LHW, g: ['werk', 'casual'], laag: 1 },
  'jeans': { cat: 'onderstuk', f: 2.2, w: 1, s: SEIZOENEN, g: ['casual'] },
  'geklede broek': { cat: 'onderstuk', f: 4, w: 1, s: SEIZOENEN, g: ['werk', 'feestelijk'] },
  'chino': { cat: 'onderstuk', f: 3, w: 1, s: SEIZOENEN, g: ['werk', 'casual'] },
  'wijde broek': { cat: 'onderstuk', f: 3.1, w: 1, s: SEIZOENEN, g: ['werk', 'casual'], pas: 'ruim' },
  'leren broek': { cat: 'onderstuk', f: 3, w: 1, s: HW, g: ['casual', 'feestelijk'], pas: 'aansluitend' },
  'legging': { cat: 'onderstuk', f: 1.2, w: 1, s: SEIZOENEN, g: ['casual'], pas: 'aansluitend' },
  'joggingbroek': { cat: 'onderstuk', f: .9, w: 1, s: SEIZOENEN, g: ['casual'], pas: 'ruim' },
  'sportbroek': { cat: 'onderstuk', f: .5, w: 0, s: SEIZOENEN, g: ['sport'], pas: 'aansluitend' },
  'short': { cat: 'onderstuk', f: 1.7, w: 0, s: ['zomer'], g: ['casual'] },
  'midirok': { cat: 'onderstuk', f: 3.5, w: 0, s: SEIZOENEN, g: ['werk', 'casual', 'feestelijk'] },
  'maxirok': { cat: 'onderstuk', f: 3, w: 0, s: LZH, g: ['casual'], pas: 'ruim' },
  'korte rok': { cat: 'onderstuk', f: 2.8, w: 0, s: LZH, g: ['casual', 'feestelijk'] },
  'zomerkleedje': { cat: 'kleedje', f: 2.6, w: 0, s: LZ, g: ['casual'] },
  'hemdkleedje': { cat: 'kleedje', f: 3.4, w: 1, s: LZH, g: ['werk', 'casual'] },
  'midikleedje': { cat: 'kleedje', f: 3.4, w: 1, s: SEIZOENEN, g: ['werk', 'casual', 'feestelijk'] },
  'kort kleedje': { cat: 'kleedje', f: 3.2, w: 1, s: SEIZOENEN, g: ['casual', 'feestelijk'] },
  'gebreid kleedje': { cat: 'kleedje', f: 3.1, w: 2, s: HW, g: ['werk', 'casual'], pas: 'aansluitend' },
  'maxikleedje': { cat: 'kleedje', f: 3.1, w: 0, s: LZ, g: ['casual', 'feestelijk'], pas: 'ruim' },
  'feestkleedje': { cat: 'kleedje', f: 4.8, w: 0, s: SEIZOENEN, g: ['feestelijk'] },
  'jumpsuit': { cat: 'kleedje', f: 3.6, w: 1, s: LZH, g: ['casual', 'feestelijk'] },
  'trenchcoat': { cat: 'jas', f: 4, w: 2, s: ['lente', 'herfst'], g: ['werk', 'casual', 'feestelijk'] },
  'wollen mantel': { cat: 'jas', f: 4.2, w: 3, s: HW, g: ['werk', 'casual', 'feestelijk'] },
  'kort jasje': { cat: 'jas', f: 3.3, w: 2, s: ['lente', 'herfst'], g: ['werk', 'casual'] },
  'leren jas': { cat: 'jas', f: 2.7, w: 2, s: ['lente', 'herfst'], g: ['casual', 'feestelijk'] },
  'jeansjas': { cat: 'jas', f: 2, w: 1, s: LZH, g: ['casual'] },
  'donsjas': { cat: 'jas', f: 1.8, w: 3, s: ['winter'], g: ['werk', 'casual'] },
  'parka': { cat: 'jas', f: 1.8, w: 3, s: HW, g: ['casual'] },
  'regenjas': { cat: 'jas', f: 2, w: 2, s: LHW, g: ['werk', 'casual'] },
  'bomber': { cat: 'jas', f: 1.8, w: 2, s: ['lente', 'herfst'], g: ['casual'] },
  'sneakers': { cat: 'schoenen', f: 1.9, w: 1, s: SEIZOENEN, g: ['werk', 'casual'] },
  'loafers': { cat: 'schoenen', f: 3.5, w: 1, s: LZH, g: ['werk', 'casual'] },
  "ballerina's": { cat: 'schoenen', f: 3.3, w: 0, s: LZH, g: ['werk', 'casual', 'feestelijk'] },
  'bottines': { cat: 'schoenen', f: 3, w: 2, s: LHW, g: ['werk', 'casual'] },
  'laarzen': { cat: 'schoenen', f: 3.3, w: 3, s: HW, g: ['werk', 'casual', 'feestelijk'] },
  'pumps': { cat: 'schoenen', f: 4.6, w: 0, s: SEIZOENEN, g: ['werk', 'feestelijk'], hak: 1 },
  'sandalen': { cat: 'schoenen', f: 2.3, w: 0, s: ['zomer'], g: ['casual'] },
  'sandalen met hak': { cat: 'schoenen', f: 4.2, w: 0, s: LZ, g: ['feestelijk'], hak: 1 },
  'espadrilles': { cat: 'schoenen', f: 2.2, w: 0, s: LZ, g: ['casual'] },
  'sportschoenen': { cat: 'schoenen', f: .5, w: 1, s: SEIZOENEN, g: ['sport'] },
  'handtas': { cat: 'tas', f: 3.5, w: 0, s: SEIZOENEN, g: ['werk', 'casual', 'feestelijk'] },
  'schoudertas': { cat: 'tas', f: 3, w: 0, s: SEIZOENEN, g: ['werk', 'casual'] },
  'crossbodytas': { cat: 'tas', f: 2.4, w: 0, s: SEIZOENEN, g: ['casual'] },
  'shopper': { cat: 'tas', f: 3, w: 0, s: SEIZOENEN, g: ['werk', 'casual'] },
  'rugzak': { cat: 'tas', f: 1.4, w: 0, s: SEIZOENEN, g: ['casual'] },
  'clutch': { cat: 'tas', f: 4.8, w: 0, s: SEIZOENEN, g: ['feestelijk'] },
  'sporttas': { cat: 'tas', f: .5, w: 0, s: SEIZOENEN, g: ['sport'] },
  'sjaal': { cat: 'accessoire', f: 3, w: 2, s: HW, g: ['werk', 'casual'] },
  'foulard': { cat: 'accessoire', f: 3.4, w: 0, s: LZH, g: ['werk', 'casual', 'feestelijk'] },
  'riem': { cat: 'accessoire', f: 3, w: 0, s: SEIZOENEN, g: ['werk', 'casual'] },
  'juwelen': { cat: 'accessoire', f: 3.8, w: 0, s: SEIZOENEN, g: ['werk', 'casual', 'feestelijk'] },
  'horloge': { cat: 'accessoire', f: 3.4, w: 0, s: SEIZOENEN, g: ['werk', 'casual', 'feestelijk'] },
  'muts': { cat: 'accessoire', f: 1.6, w: 2, s: ['winter'], g: ['casual'] },
  'hoed': { cat: 'accessoire', f: 3, w: 0, s: SEIZOENEN, g: ['casual'] },
  'pet': { cat: 'accessoire', f: 1.2, w: 0, s: LZ, g: ['casual', 'sport'] },
  'zonnebril': { cat: 'accessoire', f: 2.8, w: 0, s: LZ, g: ['casual'] },
};
const ANDERS = { f: 2.6, w: 1, s: SEIZOENEN, g: [] };
export const soortInfo = it => SOORTEN[it.soort] || { ...ANDERS, cat: it.categorie };

/* Elke stijl: typische stukken, kleuren, vaste formules en sleutelstukken */
export const STIJLEN = {
  klassiek: { naam: 'Tijdloos klassiek', uitleg: 'Strakke basics die nooit uit de mode gaan',
    soorten: ['hemd', 'blouse', 'blazer', 'coltrui', 'geklede broek', 'chino', 'midirok', 'hemdkleedje', 'midikleedje', 'kort jasje', 'trenchcoat', 'wollen mantel', 'loafers', 'pumps', "ballerina's", 'handtas', 'horloge', 'foulard', 'juwelen'],
    kleuren: ['marine', 'wit', 'camel', 'beige', 'zwart', 'grijs', 'bordeaux', 'ecru'],
    formules: [[['hemd', 'blouse'], ['geklede broek', 'chino']], [['coltrui', 'trui'], ['geklede broek', 'midirok']]],
    kern: [['blazer', 'marine'], ['hemd', 'wit'], ['geklede broek', 'zwart'], ['trenchcoat', 'beige'], ['loafers', 'bruin']] },
  minimaal: { naam: 'Scandinavisch minimalistisch', uitleg: 'Rustige kleuren, mooie snit, geen franjes',
    soorten: ['t-shirt', 'longsleeve', 'hemd', 'trui', 'coltrui', 'midikleedje', 'wijde broek', 'jeans', 'geklede broek', 'gebreid kleedje', 'midirok', 'wollen mantel', 'sneakers', 'bottines', 'loafers', 'shopper', 'schoudertas', 'sjaal'],
    kleuren: ['zwart', 'wit', 'grijs', 'antraciet', 'ecru', 'beige', 'taupe', 'camel', 'salie'],
    formules: [[['trui', 'coltrui'], ['wijde broek', 'midirok']], [['t-shirt', 'hemd'], ['wijde broek', 'geklede broek']]], ruimMag: 1, effen: 1,
    kern: [['trui', 'ecru'], ['wijde broek', 'zwart'], ['wollen mantel', 'grijs'], ['sneakers', 'wit'], ['t-shirt', 'wit']] },
  parijs: { naam: 'Parijse chic', uitleg: 'Nonchalant maar altijd af',
    soorten: ['blouse', 'hemd', 't-shirt', 'longsleeve', 'midikleedje', 'kort jasje', 'trui', 'blazer', 'cardigan', 'jeans', 'midirok', 'trenchcoat', 'leren jas', "ballerina's", 'loafers', 'bottines', 'handtas', 'schoudertas', 'foulard', 'riem'],
    kleuren: ['zwart', 'wit', 'marine', 'ecru', 'denim', 'camel', 'rood', 'bordeaux'],
    formules: [[['blazer'], ['jeans']], [['blouse', 't-shirt', 'hemd'], ['jeans']], [['trui', 'cardigan'], ['midirok']]],
    kern: [['blazer', 'zwart'], ['jeans', 'denim'], ['trenchcoat', 'beige'], ["ballerina's", 'zwart'], ['blouse', 'ecru']] },
  smart: { naam: 'Smart casual', uitleg: 'Verzorgd zonder stijf te zijn',
    soorten: ['hemd', 'polo', 't-shirt', 'longsleeve', 'gilet', 'kort jasje', 'trui', 'coltrui', 'blazer', 'cardigan', 'chino', 'jeans', 'wijde broek', 'hemdkleedje', 'trenchcoat', 'sneakers', 'loafers', 'bottines', 'shopper', 'schoudertas', 'horloge', 'riem'],
    kleuren: ['marine', 'wit', 'grijs', 'camel', 'denim', 'lichtblauw', 'kaki', 'beige'],
    formules: [[['blazer'], ['jeans', 'chino']], [['hemd', 'trui'], ['chino', 'jeans']]], mix: 1,
    kern: [['blazer', 'marine'], ['chino', 'beige'], ['sneakers', 'wit'], ['hemd', 'lichtblauw'], ['trui', 'grijs']] },
  luxe: { naam: 'Stille luxe', uitleg: 'Zachte tinten, rijke stoffen, geen logo’s',
    soorten: ['coltrui', 'trui', 'blouse', 'cardigan', 'blazer', 'geklede broek', 'wijde broek', 'midirok', 'gebreid kleedje', 'wollen mantel', 'trenchcoat', 'loafers', 'laarzen', 'handtas', 'juwelen', 'sjaal'],
    kleuren: ['ecru', 'beige', 'camel', 'taupe', 'bruin', 'wit', 'marine', 'grijs', 'goud'],
    formules: [[['coltrui', 'trui', 'blouse'], ['geklede broek', 'wijde broek', 'midirok']]], effen: 1,
    kern: [['coltrui', 'ecru'], ['wijde broek', 'beige'], ['wollen mantel', 'camel'], ['loafers', 'bruin'], ['handtas', 'bruin']] },
  romantisch: { naam: 'Romantisch', uitleg: 'Zacht, vrouwelijk, met beweging',
    soorten: ['blouse', 'top', 'cardigan', 'midikleedje', 'midirok', 'maxirok', 'zomerkleedje', 'maxikleedje', 'gebreid kleedje', "ballerina's", 'sandalen', 'bottines', 'handtas', 'juwelen', 'foulard'],
    kleuren: ['roze', 'oudroze', 'ecru', 'wit', 'lila', 'lichtblauw', 'salie', 'bordeaux'], patronen: ['bloemen', 'stippen'],
    formules: [[['blouse', 'top', 'cardigan'], ['midirok', 'maxirok']]],
    kern: [['midirok', 'oudroze'], ['blouse', 'ecru'], ['cardigan', 'ecru'], ["ballerina's", 'beige'], ['zomerkleedje', 'meerkleurig']] },
  boho: { naam: 'Boho', uitleg: 'Losse lagen, aardetinten en prints',
    soorten: ['blouse', 'top', 'cardigan', 'gilet', 'maxirok', 'wijde broek', 'jeans', 'maxikleedje', 'zomerkleedje', 'jeansjas', 'bottines', 'laarzen', 'sandalen', 'espadrilles', 'crossbodytas', 'hoed', 'juwelen', 'riem'],
    kleuren: ['terracotta', 'oker', 'camel', 'bruin', 'ecru', 'kaki', 'salie', 'bordeaux', 'turkoois'], patronen: ['bloemen', 'print'], ruimMag: 1,
    formules: [[['blouse', 'top'], ['maxirok', 'jeans', 'wijde broek']]],
    kern: [['maxirok', 'terracotta'], ['blouse', 'ecru'], ['bottines', 'camel'], ['maxikleedje', 'meerkleurig'], ['riem', 'bruin']] },
  stoer: { naam: 'Stoer & rock', uitleg: 'Leer, donker en een scherpe rand',
    soorten: ['t-shirt', 'longsleeve', 'coltrui', 'hoodie', 'kort kleedje', 'blazer', 'jeans', 'leren broek', 'korte rok', 'leren jas', 'bomber', 'bottines', 'laarzen', 'sneakers', 'crossbodytas', 'riem', 'juwelen'],
    kleuren: ['zwart', 'antraciet', 'grijs', 'wit', 'denim', 'bordeaux', 'rood', 'zilver'],
    formules: [[['t-shirt', 'coltrui', 'longsleeve'], ['jeans', 'leren broek']], [['leren jas'], ['jeans', 'korte rok', 'midirok', 'zomerkleedje']]],
    kern: [['leren jas', 'zwart'], ['jeans', 'zwart'], ['bottines', 'zwart'], ['t-shirt', 'wit'], ['leren broek', 'zwart']] },
  sportief: { naam: 'Sportief casual', uitleg: 'Comfortabel, fris en ongedwongen',
    soorten: ['t-shirt', 'polo', 'hoodie', 'trui', 'jeans', 'chino', 'joggingbroek', 'legging', 'short', 'bomber', 'jeansjas', 'donsjas', 'parka', 'sneakers', 'rugzak', 'crossbodytas', 'pet', 'muts'],
    kleuren: ['wit', 'grijs', 'marine', 'zwart', 'denim', 'blauw', 'groen', 'kaki'], ruimMag: 1,
    formules: [[['t-shirt', 'hoodie', 'trui'], ['jeans', 'joggingbroek', 'chino']]],
    kern: [['sneakers', 'wit'], ['t-shirt', 'wit'], ['jeans', 'denim'], ['trui', 'grijs'], ['bomber', 'kaki']] },
  kleurrijk: { naam: 'Kleurrijk & speels', uitleg: 'Durven combineren met kleur en print',
    soorten: ['blouse', 'trui', 'top', 'wijde broek', 'midirok', 'korte rok', 'zomerkleedje', 'kort kleedje', 'jumpsuit', 'sneakers', "ballerina's", 'sandalen', 'crossbodytas', 'foulard', 'juwelen'],
    kleuren: ['fuchsia', 'oranje', 'geel', 'groen', 'blauw', 'rood', 'lila', 'turkoois', 'roze', 'meerkleurig'], patronen: ['bloemen', 'print', 'stippen', 'strepen'], durf: 1,
    formules: [[['blouse', 'trui', 'top'], ['midirok', 'wijde broek']]],
    kern: [['trui', 'fuchsia'], ['midirok', 'groen'], ['blouse', 'meerkleurig'], ['sneakers', 'wit'], ['crossbodytas', 'geel']] },
};

export const DOELEN = {
  verzorgder: 'Verzorgder voor de dag komen',
  comfort: 'Comfortabel, maar toch stijlvol',
  kleur: 'Meer kleur durven dragen',
  variatie: 'Meer variëren met wat ik heb',
  minder: 'Minder kopen, meer dragen',
};
export const LEEG_PROFIEL = { stijlen: [], doelen: [], graag: [], liefstNiet: [], geenHakken: false, kleurtype: '', kenmerken: {}, nietNodig: [] };
export const MATERIALEN = ['katoen', 'linnen', 'wol', 'leder', 'suède', 'denim', 'synthetisch'];
/* Kleurtypes uit de seizoensanalyse: kleuren die je gezicht doen oplichten, en kleuren die minder flatteren */
export const KLEURTYPES = {
  lente: { naam: 'Lente', uitleg: 'Warm, licht en fris', ja: ['ecru', 'beige', 'camel', 'geel', 'oranje', 'turkoois', 'roze', 'lichtblauw', 'groen'], nee: ['zwart', 'antraciet', 'bordeaux'] },
  zomer: { naam: 'Zomer', uitleg: 'Koel, zacht en gedempt', ja: ['lichtblauw', 'lila', 'oudroze', 'roze', 'grijs', 'marine', 'denim', 'salie', 'taupe'], nee: ['oranje', 'oker', 'zwart'] },
  herfst: { naam: 'Herfst', uitleg: 'Warm, diep en aards', ja: ['terracotta', 'oker', 'kaki', 'bruin', 'camel', 'ecru', 'bordeaux', 'oranje', 'groen'], nee: ['fuchsia', 'lila', 'zwart'] },
  winter: { naam: 'Winter', uitleg: 'Koel, helder en contrastrijk', ja: ['zwart', 'wit', 'marine', 'blauw', 'rood', 'fuchsia', 'paars', 'antraciet', 'bordeaux'], nee: ['oker', 'beige', 'camel'] },
};
/* wat er bij je gezicht zit, telt voor het kleurtype */
export const bijGezicht = i => ['bovenstuk', 'kleedje', 'jas'].includes(i.categorie) || ['sjaal', 'foulard'].includes(i.soort);

export function seizoenVan(datum = new Date()) {
  const m = datum.getMonth();
  return m < 2 || m === 11 ? 'winter' : m < 5 ? 'lente' : m < 8 ? 'zomer' : 'herfst';
}

const lijst = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
const hoofd = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const uniek = a => [...new Set(a)];
export const hoofdkleur = it => it.kleuren && it.kleuren[0];
export const pasvorm = it => it.pasvorm || soortInfo(it).pas || 'recht';
export const heeftPrint = it => !!it.patroon && it.patroon !== 'effen';
const FDOEL = { werk: 3.5, casual: 2.5, feestelijk: 4.4, sport: .5 };
const WDOEL = { winter: 7, herfst: 5, lente: 4.5, zomer: 1.5 };
/* de, het of meervoud, voor zinnen als "je hemd" en "ze" */
const MEERVOUD = /^(jeans|sneakers|loafers|ballerina's|bottines|laarzen|pumps|sandalen.*|espadrilles|sportschoenen|juwelen)$/;

/* ---------- Kleurregels ---------- */
const TONEN = [['lichtblauw', 'blauw', 'denim', 'marine'], ['ecru', 'beige', 'camel', 'taupe', 'bruin'], ['grijs', 'antraciet', 'zwart'], ['salie', 'groen', 'kaki'], ['roze', 'oudroze', 'bordeaux', 'rood'], ['lila', 'paars'], ['geel', 'oker', 'oranje', 'terracotta']];
export const REGELS = { toon: 'Ton-sur-ton', sandwich: 'Kleurensandwich', kolom: 'Kleurkolom', derde: 'Het derde stuk', blikvanger: 'Eén blikvanger' };
/* verschillende tinten van dezelfde kleur, van boven tot onder */
export function tonSurTon(items) {
  const l = items.filter(i => ['bovenstuk', 'onderstuk', 'kleedje', 'jas'].includes(i.categorie) && hoofdkleur(i)), ks = uniek(l.map(hoofdkleur)), f = TONEN.find(t => ks.every(k => t.includes(k)));
  return f && l.length > 1 && ks.length > 1 ? ks.sort((a, b) => f.indexOf(a) - f.indexOf(b)) : null;
}
/* schoenen in de kleur van je bovenstuk, laagje, jas of tas, met iets anders ertussen */
export function sandwich(items) {
  const s = items.find(i => i.categorie === 'schoenen'), midden = items.find(i => i.categorie === 'onderstuk') || items.find(i => i.categorie === 'kleedje'), k = s && hoofdkleur(s);
  if (!k || k === 'meerkleurig' || !midden || hoofdkleur(midden) === k) return null;
  const b = items.find(i => i !== midden && i.categorie === 'bovenstuk' && !soortInfo(i).laag && hoofdkleur(i) === k) || items.find(i => i !== midden && (['bovenstuk', 'jas', 'tas'].includes(i.categorie) || bijGezicht(i) && i.categorie === 'accessoire') && hoofdkleur(i) === k);
  return b ? { schoen: s, broer: b, midden, kleur: k } : null;
}

/* ---------- Beoordelen ---------- */
function kleurScore(items, durf) {
  const zicht = items.filter(i => hoofdkleur(i) && KLEUR[hoofdkleur(i)]);
  if (zicht.length < 2) return { s: .5 };
  const ks = uniek(zicht.map(hoofdkleur)).map(n => KLEUR[n]);
  const acc = ks.filter(k => !k.neutraal), neu = ks.filter(k => k.neutraal);
  if (!acc.length) {
    const warm = neu.some(k => k.temp === 'w'), koel = neu.some(k => k.temp === 'k');
    if (ks.length === 1) return { s: .8, t: `Van kop tot teen in ${ks[0].naam}: sterk en slank in één lijn.` };
    if (ks.length <= 3 && !(warm && koel)) return { s: .95, t: `${hoofd(lijst(ks.map(k => k.naam)))} vormen een rustig, doordacht palet.` };
    if (ks.some(k => k.naam === 'marine') && ks.some(k => k.naam === 'camel' || k.naam === 'ecru' || k.naam === 'bruin')) return { s: .92, t: `Marine met ${ks.find(k => ['camel', 'ecru', 'bruin'].includes(k.naam)).naam} is een klassieker die altijd werkt.` };
    return { s: ks.length > 4 ? .55 : .75, t: ks.length > 4 ? '' : 'Neutrale tinten die makkelijk samengaan.' };
  }
  if (acc.length === 1) {
    const n = neu.slice(0, 2).map(k => k.naam);
    return { s: .92, t: n.length ? `${hoofd(acc[0].naam)} is het enige accent, met ${lijst(n)} als rustige basis.` : `${hoofd(acc[0].naam)} in één lijn: eenvoudig en opvallend.` };
  }
  if (acc.length === 2) {
    const [a, b] = acc;
    if (a.naam === 'meerkleurig' || b.naam === 'meerkleurig') return { s: durf ? .75 : .5 };
    let d = Math.abs(a.tint - b.tint); d = Math.min(d, 360 - d);
    if (d < 45) return { s: .85, t: `${hoofd(a.naam)} en ${b.naam} liggen dicht bij elkaar en vloeien mooi in elkaar over.` };
    if (d > 140) return { s: durf ? .88 : .65, t: `${hoofd(a.naam)} en ${b.naam} zijn tegenpolen en versterken elkaar.` };
    return { s: durf ? .75 : .4, t: durf ? `${hoofd(a.naam)} met ${b.naam}: een speelse kleurcombinatie.` : '' };
  }
  return { s: durf ? .5 : .1 };
}

/* gaan twee kleuren goed samen? Eén keer rekenen per paar. */
const PAREN = new Map();
export function kleurenPassen(a, b) { const k = a < b ? a + '|' + b : b + '|' + a; if (!PAREN.has(k)) PAREN.set(k, kleurScore([{ kleuren: [a] }, { kleuren: [b] }], false).s >= .7); return PAREN.get(k); }

function stijlScore(items, stijl) {
  const d = STIJLEN[stijl];
  let tot = 0; const dragers = [];
  for (const it of items) {
    let x = 0;
    if (d.soorten.includes(it.soort)) { x += .6; dragers.push(it); }
    if ((it.kleuren || []).some(k => d.kleuren.includes(k))) x += .3;
    if (d.patronen && heeftPrint(it) && d.patronen.includes(it.patroon)) x += .2;
    else if (!heeftPrint(it)) x += .1;
    else if (d.effen) x -= .2;
    tot += Math.min(1, x);
  }
  let s = tot / items.length;
  const formule = d.formules.some(([a, b]) => items.some(i => a.includes(i.soort)) && items.some(i => b.includes(i.soort)));
  if (formule) s = Math.min(1, s + .12);
  return { s, dragers, formule };
}

function beoordeel(items, ctx) {
  const redenen = [];
  const durf = ctx.stijlen.some(s => STIJLEN[s].durf) || ctx.profiel.doelen.includes('kleur');
  const kern = items.filter(i => i.categorie !== 'accessoire');
  let score = 0;

  const kl = kleurScore(kern, durf), toon = tonSurTon(items), sw = sandwich(items), tech = technieken(items), regels = [toon && 'toon', sw && 'sandwich', ...tech.map(t => t[0])].filter(Boolean);
  for (const [, w, t, s] of tech) { score += s; redenen.push([w, t]); }
  /* veel bloot: liever niet voor het werk, en in de kou enkel met een laagje */
  if (items.some(i => BLOOT.includes(halsVan(i))) && !items.some(i => soortInfo(i).laag)) score -= (ctx.gelegenheid === 'werk' ? .7 : 0) + (ctx.warmte >= 5 ? .7 : 0);
  const fig = figuurScore(items, ctx.profiel.kenmerken); score += fig.s; redenen.push(...fig.redenen);
  if (toon) { kl.s = Math.max(kl.s, .95); kl.t = ''; redenen.push([1.12, `Ton-sur-ton: ${lijst(toon)} zijn tinten van dezelfde kleur, dat oogt lang en doordacht.`]); }
  if (sw) { const zelfdeTas = sw.broer.categorie === 'tas'; score += zelfdeTas ? .15 : .55; if (!zelfdeTas) redenen.push([1.08, `Kleurensandwich: je ${sw.schoen.soort} ${MEERVOUD.test(sw.schoen.soort) ? 'herhalen' : 'herhaalt'} het ${sw.kleur} van je ${sw.broer.soort || 'bovenstuk'}, met ${hoofdkleur(sw.midden) || 'een andere kleur'} ertussen.`]); }
  if (ctx.regel) score += regels.includes(ctx.regel) ? 2.6 : -1.2;
  score += 2.6 * kl.s; if (kl.t) redenen.push([kl.s * 1.1, kl.t]);

  let stijl = null;
  if (ctx.stijlen.length) {
    const alle = ctx.stijlen.map(k => ({ k, ...stijlScore(items, k) })).sort((a, b) => b.s - a.s);
    stijl = alle[0]; score += 3.2 * stijl.s;
    if (stijl.s > .6 && stijl.dragers.length) redenen.push([1.05, `${hoofd(lijst(stijl.dragers.slice(0, 2).map(i => 'je ' + i.soort)))} ${stijl.dragers.length > 1 || MEERVOUD.test(stijl.dragers[0].soort) ? 'geven' : 'geeft'} dit die ${STIJLEN[stijl.k].naam.toLowerCase().replace(/^(parijse|scandinavisch)/, hoofd)}-toets.`]);
  }

  /* hoe gekleed: onderling in evenwicht en passend bij de gelegenheid */
  const f = kern.map(i => soortInfo(i).f), gem = f.reduce((a, b) => a + b, 0) / f.length, spreid = Math.max(...f) - Math.min(...f);
  let doel = FDOEL[ctx.gelegenheid];
  if (doel && ctx.gelegenheid !== 'sport') { if (ctx.profiel.doelen.includes('verzorgder')) doel += .3; if (ctx.comfort) doel -= .4; }
  if (doel) score += 2.2 * Math.max(-1, 1 - Math.abs(gem - doel) / 1.4);
  const mix = items.some(i => i.soort === 'blazer') && items.some(i => i.soort === 'sneakers' || i.soort === 'jeans');
  score -= Math.max(0, spreid - (mix ? 2.4 : 1.7)) * 1.1;
  if (mix && ctx.gelegenheid !== 'feestelijk') { score += .35; redenen.push([.93, 'De blazer maakt het verzorgd, de rest houdt het ontspannen.']); }

  /* verhoudingen */
  const boven = items.find(i => i.categorie === 'bovenstuk' && !soortInfo(i).laag), onder = items.find(i => i.categorie === 'onderstuk');
  if (boven && onder) {
    const a = pasvorm(boven), b = pasvorm(onder);
    if ((a === 'ruim') !== (b === 'ruim')) { score += .8; redenen.push([.9, a === 'ruim' ? `Ruim bovenaan, ${b === 'aansluitend' ? 'smal' : 'strakker'} onderaan: dat geeft een mooie verhouding.` : 'Een strakker bovenstuk brengt de ruime onderkant mooi in balans.']); }
    else if (a === 'ruim' && !ctx.stijlen.some(s => STIJLEN[s].ruimMag)) score -= .7;
    if (hoofdkleur(boven) && hoofdkleur(boven) === hoofdkleur(onder) && hoofdkleur(boven) === 'denim') score -= .5;
  }

  /* patronen */
  const pr = kern.filter(heeftPrint);
  if (pr.length === 1) { score += .25; redenen.push([.86, `De ${{ strepen: 'strepen', ruit: 'ruit', bloemen: 'bloemen', stippen: 'stippen', print: 'print' }[pr[0].patroon] || 'print'} ${/strepen|bloemen|stippen/.test(pr[0].patroon) ? 'krijgen' : 'krijgt'} alle aandacht, de rest blijft effen.`]); }
  if (pr.length > 1) score -= (pr.length - 1) * (durf ? .5 : 1.4);

  /* schoenen en tas of riem in dezelfde kleur */
  const sch = items.find(i => i.categorie === 'schoenen'), tas = items.find(i => i.categorie === 'tas' || i.soort === 'riem');
  if (sch && tas && hoofdkleur(sch) && hoofdkleur(sch) === hoofdkleur(tas)) { score += .4; redenen.push([.88, `Je ${sch.soort} en ${tas.soort} in ${hoofdkleur(sch)} maken het geheel af.`]); }

  /* warmte */
  const warm = items.reduce((a, i) => a + soortInfo(i).w, 0), nodig = items.some(i => i.categorie === 'jas') ? ctx.warmte : zonderJas(ctx.warmte);
  if (ctx.gelegenheid !== 'sport') score -= Math.min(1.5, Math.max(0, Math.abs(warm - nodig) - 1) * .35);

  /* weer: regen, wind en grote verschillen op één dag */
  if (ctx.weer) {
    const w = weerScore(items, ctx.weer); score += w.s; redenen.push(...w.redenen);
  }
  const type = KLEURTYPES[ctx.profiel.kleurtype];
  if (type) {
    const g = items.filter(i => bijGezicht(i) && hoofdkleur(i)), goed = g.filter(i => type.ja.includes(hoofdkleur(i)));
    if (g.length) score += .9 * goed.length / g.length - .7 * g.filter(i => type.nee.includes(hoofdkleur(i))).length / g.length;
    if (goed.length) redenen.push([.94, `${hoofd(hoofdkleur(goed[0]))} dicht bij je gezicht past bij je ${type.naam.toLowerCase()}type.`]);
  }

  /* voorkeuren, doelen en wat je lang niet droeg */
  const alleKl = items.flatMap(i => i.kleuren || []);
  if (alleKl.some(k => ctx.profiel.graag.includes(k))) score += .4;
  score -= 1.5 * uniek(alleKl.filter(k => ctx.profiel.liefstNiet.includes(k) && !ctx.kleuren.includes(k))).length;
  if (ctx.profiel.doelen.includes('kleur') && kern.some(i => KLEUR[hoofdkleur(i)] && !KLEUR[hoofdkleur(i)].neutraal)) score += .6;
  /* op reis: liever iets wat al in de koffer zit */
  if (ctx.meegenomen) score += items.reduce((a, i) => a + (!ctx.meegenomen.has(i.id) ? 0 : i.categorie === 'bovenstuk' && !soortInfo(i).laag || i.categorie === 'kleedje' ? .5 : 1.3), 0);
  score += .3 * Math.min(2, kern.filter(i => i.favoriet).length);
  if (ctx.kleuren.length) score += ctx.kleuren.some(k => alleKl.includes(k)) ? 2 : -2;
  const rust = ctx.dagenGeleden ? kern.map(i => [i, ctx.dagenGeleden(i.id)]) : [];
  const gewicht = ctx.profiel.doelen.some(d => d === 'variatie' || d === 'minder') ? 1.2 : .6;
  if (rust.length) {
    score += gewicht * rust.reduce((a, [, d]) => a + (d == null ? .6 : Math.min(1, d / 45)), 0) / rust.length;
    score -= .9 * rust.filter(([i, d]) => d != null && d < 2 && (i.categorie === 'bovenstuk' || i.categorie === 'onderstuk' || i.categorie === 'kleedje')).length;
    const oud = rust.filter(([, d]) => d != null && d >= 45).sort((a, b) => b[1] - a[1])[0];
    if (oud) redenen.push([.97, `${hoofd(oud[0].naam)} droeg je al ${Math.round(oud[1] / 7)} weken niet: tijd om dat weer boven te halen.`]);
  }

  /* wat je eerder goed of niet goed vond */
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) score += (ctx.paren[paar(items[i].id, items[j].id)] || 0) * .8;
  return { score, redenen: redenen.sort((a, b) => b[0] - a[0]).map(r => r[1]), stijl: stijl && stijl.s > .45 ? stijl.k : null, kleur: kl.s, regels };
}
/* Meer dan 40% kans op regen telt als regenweer; vanaf 50 km/u windstoten klapt een paraplu om. */
export const regent = w => w.regen > 40;
export const stormt = w => w.vlagen >= 50;
const OPEN = ['sandalen', 'sandalen met hak', 'espadrilles', "ballerina's"], WAAIT = ['maxirok', 'korte rok', 'zomerkleedje', 'maxikleedje'];
export const heeftKap = i => !!i.kap || ['parka', 'regenjas'].includes(i.soort);
const tegenRegen = i => !!i.regenbestendig || i.soort === 'regenjas';
function weerScore(items, w) {
  let s = 0; const redenen = [], jas = items.find(i => i.categorie === 'jas'), sch = items.find(i => i.categorie === 'schoenen');
  if (regent(w)) {
    s -= 3 * items.filter(i => i.materiaal === 'suède').length;
    if (sch && OPEN.includes(sch.soort)) s -= 2;
    if (sch && ['bottines', 'laarzen'].includes(sch.soort) && sch.materiaal !== 'suède') s += .6;
    if (jas && tegenRegen(jas)) s += 1.1;
    if (jas && heeftKap(jas)) s += stormt(w) ? 1.4 : .9;
    if (jas && (tegenRegen(jas) || heeftKap(jas))) redenen.push([1.2, `Met ${w.regen}% kans op regen ben je goed af met je ${jas.soort}${heeftKap(jas) ? ' met kap' : ''}.`]);
  }
  if (w.wind >= 35 || stormt(w)) s -= 1.1 * items.filter(i => WAAIT.includes(i.soort) || i.soort === 'hoed').length;
  if (w.sneeuw || w.min <= 0) { if (sch && soortInfo(sch).hak) s -= 2; if (sch && sch.soort === 'laarzen') s += .5; }
  if (w.max - w.min >= 9 && items.some(i => soortInfo(i).laag)) { s += .8; redenen.push([1.1, `Tussen ${w.min}° en ${w.max}° is een laagje dat je kan uitdoen slim.`]); }
  return { s, redenen };
}
/* Concrete waarschuwingen bij deze outfit en dit weer */
export function letOp(items, w) {
  if (!w) return [];
  const uit = [], jas = items.find(i => i.categorie === 'jas'), sch = items.find(i => i.categorie === 'schoenen');
  if (regent(w)) {
    const su = items.filter(i => i.materiaal === 'suède');
    if (su.length) uit.push(`${w.regen}% kans op regen: laat je ${lijst(su.map(i => i.soort))} van suède beter thuis.`);
    else if (sch && OPEN.includes(sch.soort)) uit.push(`${w.regen}% kans op regen: je ${sch.soort} houden je voeten niet droog.`);
    if (!jas || !heeftKap(jas)) uit.push(stormt(w) ? 'Te veel wind voor een paraplu: neem liever een jas met kap.' : jas ? 'Neem een paraplu mee.' : 'Neem een jas met kap of een paraplu mee.');
  }
  if (w.wind >= 35 || stormt(w)) { const x = items.find(i => WAAIT.includes(i.soort) || i.soort === 'hoed'); if (x) uit.push(`Het waait stevig: hou je ${x.soort} in de gaten.`); }
  if ((w.sneeuw || w.min <= 0) && sch && soortInfo(sch).hak) uit.push('Kans op gladheid: hakken zijn vandaag geen goed idee.');
  return uit;
}
/* gevoelstemperatuur → hoeveel warmte een outfit samen mag hebben */
/* geen jas in de outfit: de jas die de gebruiker zelf kiest, neemt een deel van de warmte op zich */
const zonderJas = w => w - Math.min(3, Math.max(0, (w - 2) * .6));
export function warmteVoor(t) {
  const P = [[-5, 9], [2, 8], [8, 6.5], [13, 5], [17, 3.8], [21, 2.3], [26, 1], [32, 0]];
  if (t <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * (t - a) / (b - a); }
  return 0;
}
const paar = (a, b) => a < b ? a + '|' + b : b + '|' + a;
/* meningen: [{itemIds, goed}] → gewicht per paar, zodat de stylist leert welke stukken je samen (niet) mooi vindt */
export function paarGewichten(meningen) {
  const p = {};
  for (const m of meningen) {
    const w = (m.goed ? 1 : -1) / Math.max(1, m.itemIds.length - 1);
    m.itemIds.forEach((a, i) => m.itemIds.slice(i + 1).forEach(b => { const k = paar(a, b); p[k] = Math.max(-1.5, Math.min(1.5, (p[k] || 0) + w)); }));
  }
  return p;
}

/* ---------- Tips ---------- */
function tipVoor(items, ctx, stijl) {
  const h = s => items.some(i => s.includes(i.soort)), t = figuurTips(items, ctx.profiel.kenmerken);
  if (h(['hemd', 'blouse']) && h(['jeans', 'chino', 'wijde broek', 'short'])) t.push('Stop enkel de voorkant losjes in: nonchalant, en je taille komt mooi uit.');
  if (h(['hemd']) && h(['trui', 'cardigan'])) t.push('Laat de kraag en manchetten van je hemd net zichtbaar.');
  if (h(['trui', 'coltrui']) && h(['midirok', 'maxirok'])) t.push('Stop de voorkant van je trui in je rok, zo blijft je silhouet zichtbaar.');
  if (h(['blazer'])) t.push('Schuif de mouwen van je blazer op tot net onder de elleboog, dat oogt meteen losser.');
  if (h(['t-shirt']) && h(['jeans', 'wijde broek'])) t.push('Rol de mouwen van je T-shirt één keer om voor een scherpere lijn.');
  if (h(['jeans']) && h(['loafers', "ballerina's", 'bottines'])) t.push('Laat een stukje enkel vrij, of laat je jeans precies tot op de schoen vallen.');
  if (h(['wijde broek'])) t.push('Laat je wijde broek tot net boven de grond vallen: dat maakt lange benen.');
  if (h(['zomerkleedje', 'maxikleedje', 'hemdkleedje', 'gebreid kleedje']) && !h(['riem'])) t.push('Een riem in de taille geeft je kleedje meer vorm.');
  if (h(['feestkleedje'])) t.push('Kies één blikvanger: opvallende oorbellen óf een ketting.');
  if (h(['wollen mantel', 'trenchcoat'])) t.push('Laat je mantel openvallen, zo zie je de lagen eronder.');
  if (stijl === 'stoer') t.push('Voeg een zilveren ketting of brede riem toe voor een scherp randje.');
  if (stijl === 'luxe' || stijl === 'klassiek') t.push('Strijk of stoom alles kort op: verzorgde stof doet hier het werk.');
  if (stijl === 'boho') t.push('Draag een paar fijne kettingen in verschillende lengtes door elkaar.');
  if (!t.length) t.push(ctx.gelegenheid === 'sport' ? 'Neem een extra laag mee voor na het sporten.' : 'Herhaal één kleur uit je outfit in je juwelen of tas.');
  return t[(ctx.zaad || 0) % t.length];
}

/* ---------- Samenstellen ---------- */
function ruis(tekst, zaad) { let h = 2166136261 ^ zaad; for (let i = 0; i < tekst.length; i++) h = Math.imul(h ^ tekst.charCodeAt(i), 16777619); return ((h ^ h >>> 13) >>> 0) / 4294967296; }

export function maakContext(o = {}) {
  const profiel = { ...LEEG_PROFIEL, ...(o.profiel || {}) }, seizoen = o.seizoen || seizoenVan();
  const w = o.weer || null, extra = !w ? [] : w.voelt >= 21 ? ['zomer'] : w.voelt >= 13 ? ['lente', 'herfst'] : w.voelt < 7 ? ['winter'] : [];
  return { weer: w, seizoenen: uniek([seizoen, ...extra]), profiel, seizoen, gelegenheid: o.gelegenheid || null,
    stijlen: (o.stijlen && o.stijlen.length ? o.stijlen : profiel.stijlen).filter(s => STIJLEN[s]),
    kleuren: o.kleuren || [], soorten: o.soorten || [], nietSoorten: o.nietSoorten || [], nietKleuren: o.nietKleuren || [],
    comfort: !!o.comfort || profiel.doelen.includes('comfort'), geenHakken: !!o.geenHakken || profiel.geenHakken,
    warmte: w ? warmteVoor(w.voelt) : WDOEL[seizoen], dagenGeleden: o.dagenGeleden, paren: o.paren || {}, zaad: o.zaad || 0, vermijd: o.vermijd || [], meegenomen: o.meegenomen && o.meegenomen.length ? new Set(o.meegenomen) : null, metId: o.metId || null, regel: REGELS[o.regel] ? o.regel : null };
}

/* Geeft { outfits, soepel, mist }. soepel = gelegenheid/seizoen losgelaten omdat er anders niets was. */
export function stelVoor(kast, opties = {}, aantal = 3) {
  const ctx = maakContext(opties);
  const basis = kast.filter(i => !i.gearchiveerd && (i.id === ctx.metId || i.was !== 'wasmand' && !i.verborgen));
  const past = (i, streng) => {
    if (i.id === ctx.metId) return true;
    const s = soortInfo(i);
    if (ctx.nietSoorten.includes(i.soort) || (i.kleuren || []).some(k => ctx.nietKleuren.includes(k))) return false;
    if (ctx.geenHakken && s.hak) return false;
    if ((ctx.gelegenheid === 'sport') !== (s.f <= .5) && (ctx.gelegenheid === 'sport' || s.f <= .5) && !(ctx.gelegenheid === 'sport' && (i.gelegenheden || []).includes('sport'))) return false;
    if (streng < 2 && i.seizoenen && i.seizoenen.length && !i.seizoenen.some(s => ctx.seizoenen.includes(s))) return false;
    if (streng < 1 && ctx.gelegenheid && i.gelegenheden && i.gelegenheden.length && !i.gelegenheden.includes(ctx.gelegenheid)) return false;
    return true;
  };
  const cat = (l, c) => l.filter(i => i.categorie === c);
  for (const streng of [0, 1, 2]) {
    const l = basis.filter(i => past(i, streng));
    const outfits = bouw(l, cat, ctx, aantal);
    if (outfits.length) return { outfits, soepel: streng, mist: null };
  }
  const l = basis.filter(i => past(i, 2)), mist = [];
  if (!cat(l, 'kleedje').length) {
    if (!cat(l, 'bovenstuk').some(i => !soortInfo(i).laag)) mist.push('een bovenstuk');
    if (!cat(l, 'onderstuk').length) mist.push('een broek of rok');
  }
  return { outfits: [], soepel: 0, mist };
}

function bouw(l, cat, ctx, aantal) {
  const met = ctx.metId && l.find(i => i.id === ctx.metId);
  const boven = cat(l, 'bovenstuk').filter(i => !soortInfo(i).laag), lagen = cat(l, 'bovenstuk').filter(i => soortInfo(i).laag);
  let set = [];
  for (const b of boven) for (const o of cat(l, 'onderstuk')) set.push([b, o]);
  for (const k of cat(l, 'kleedje')) set.push([k]);
  if (met && ['bovenstuk', 'onderstuk', 'kleedje'].includes(met.categorie) && !soortInfo(met).laag) set = set.filter(s => s.includes(met));
  /* gevraagde soorten: "met mijn jeans" */
  const vraag = c => ctx.soorten.filter(s => (SOORTEN[s] || {}).cat === c);
  const wil = (s, c) => { const v = vraag(c); return !v.length || s.some(i => v.includes(i.soort)); };
  set = set.filter(s => {
    const vk = vraag('kleedje'), vo = vraag('onderstuk'), vb = vraag('bovenstuk').filter(x => !SOORTEN[x].laag);
    if (vk.length && !vo.length && !vb.length) return s.some(i => vk.includes(i.soort));
    return (!vo.length || s.some(i => vo.includes(i.soort))) && (!vb.length || s.some(i => vb.includes(i.soort)));
  });
  const B = 48;
  const rang = x => x.map(items => ({ items, ...beoordeel(items, ctx) })).map(o => ({ ...o, score: o.score + ruis(o.items.map(i => i.id).join(), ctx.zaad) * .55 })).sort((a, b) => b.score - a.score);
  /* spreid de bundel zodat één topstuk niet alles inneemt */
  const snoei = (r, max = B) => { const n = {}; const uit = []; for (const o of r) { const k = o.items[0].id; n[k] = (n[k] || 0) + 1; if (n[k] <= 8) uit.push(o); if (uit.length >= max) break; } return uit.map(o => o.items); };
  const stap = (opties, plicht, zonder = true) => {
    if (!opties.length) return;
    const nieuw = []; for (const s of set) { if (!plicht && zonder) nieuw.push(s); for (const o of opties) nieuw.push([...s, o]); }
    set = snoei(rang(nieuw));
  };
  set = snoei(rang(set)); if (!set.length) return [];
  const kies = (c, lijst) => met && lijst.includes(met) ? [met] : wil([], c) ? lijst : lijst.filter(i => vraag(c).includes(i.soort)).length ? lijst.filter(i => vraag(c).includes(i.soort)) : lijst;
  stap(kies('schoenen', cat(l, 'schoenen')), true);
  const jasGevraagd = !!vraag('jas').length || !!met && met.categorie === 'jas';
  const vl = vraag('bovenstuk').filter(x => SOORTEN[x].laag), laagKeuze = met && lagen.includes(met) ? [met] : vl.length ? lagen.filter(i => vl.includes(i.soort)) : jasGevraagd ? lagen.filter(i => i.soort !== 'blazer') : lagen;
  if (ctx.gelegenheid !== 'sport') stap(laagKeuze, laagKeuze.includes(met) || vl.length);
  const jassen = kies('jas', cat(l, 'jas'));
  /* een jas kiest de gebruiker altijd zelf: enkel als die er een aanduidt of ernaar vraagt */
  if (jasGevraagd) stap(jassen, true);
  stap(kies('tas', cat(l, 'tas')), true);
  const acc = kies('accessoire', cat(l, 'accessoire')); stap(acc, acc.length === 1 && acc[0] === met || vraag('accessoire').length);
  const uit = [], r = rang(set).filter(o => !ctx.vermijd.includes(o.items.map(i => i.id).sort().join()));
  const volgt = ctx.regel ? r.filter(o => o.regels.includes(ctx.regel)) : []; if (volgt.length) r.splice(0, r.length, ...volgt);
  const kernIds = o => o.items.filter(i => ['bovenstuk', 'onderstuk', 'kleedje'].includes(i.categorie) && i !== met).map(i => i.id);
  /* eerst echt verschillende outfits, daarna aanvullen */
  /* kleine kast: desnoods dezelfde basis met andere schoenen, jas of tas */
  for (const max of [0, 1, 2]) for (const o of r) {
    if (uit.length >= aantal) break;
    if (max === 2 ? uit.some(u => u === o || o.items.filter(i => !u.items.includes(i)).length < 2) : uit.some(u => u === o || kernIds(u).filter(x => kernIds(o).includes(x)).length > max || kernIds(o).length && kernIds(u).join() === kernIds(o).join())) continue;
    if (max < 2 && met && !kernIds(o).length && uit.length) continue;
    uit.push(o);
  }
  return uit.map((o, n) => ({ itemIds: o.items.map(i => i.id), score: o.score, stijl: o.stijl, regels: o.regels, titel: titel(o, ctx), redenen: o.redenen.slice(0, 2), letOp: letOp(o.items, ctx.weer), tip: tipVoor(o.items, { ...ctx, zaad: ctx.zaad + n }, o.stijl) }));
}

function titel(o, ctx) {
  const s = o.stijl && STIJLEN[o.stijl].naam;
  const voor = { werk: 'voor het werk', casual: 'voor een gewone dag', feestelijk: 'voor een feestje', sport: 'om te sporten' }[ctx.gelegenheid];
  if (s) return voor ? `${s} ${voor}` : s;
  return voor ? hoofd(voor) : `Fijne ${ctx.seizoen}look`;
}

/* Eén zelfgekozen combinatie beoordelen (voor de outfit-slotmachine) */
export function beoordeelLook(items, opties = {}) {
  const ctx = opties.stijlen && opties.seizoenen ? opties : maakContext(opties), r = beoordeel(items, ctx);
  return { ...r, letOp: letOp(items, ctx.weer) };
}

/* ---------- Beste outfits: de sterkste combinaties uit je hele kast ---------- */
/* Los van het weer en van wat je laatst droeg. Strenger dan een dagvoorstel: liever weinig outfits dan zwakke opvulling. */
export function besteOutfits(kast, opties = {}, gelegenheden = ['werk', 'casual', 'feestelijk'], max = 12) {
  const ken = Object.fromEntries(kast.map(i => [i.id, i])), schoon = kast.map(i => i.was === 'wasmand' ? { ...i, was: 'schoon' } : i), per = Math.ceil(max / gelegenheden.length), uit = [], keer = {}, mist = new Set();
  const kern = ids => ids.filter(id => ['bovenstuk', 'onderstuk', 'kleedje'].includes(ken[id].categorie) && !soortInfo(ken[id]).laag);
  for (const g of gelegenheden) {
    const o = { ...opties, weer: null, dagenGeleden: null, gelegenheid: g }, ctx = maakContext(o), durf = ctx.stijlen.some(s => STIJLEN[s].durf) || ctx.profiel.doelen.includes('kleur'), r = stelVoor(schoon, o, 36);
    (r.mist || []).forEach(m => mist.add(m));
    /* soepel: er is niets dat echt bij deze gelegenheid of dit seizoen past, dus dan raden we niets aan */
    if (r.soepel) continue;
    let n = 0;
    for (const x of r.outfits) {
      if (n >= per) break;
      const l = x.itemIds.map(id => ken[id]), k = kern(x.itemIds), b = beoordeel(l, ctx), f = l.filter(i => i.categorie !== 'accessoire').map(i => soortInfo(i).f), blazer = l.some(i => i.soort === 'blazer');
      if (!l.some(i => i.categorie === 'schoenen') || b.kleur < .75 || l.filter(i => i.categorie !== 'accessoire' && heeftPrint(i)).length > (durf ? 2 : 1) || Math.max(...f) - Math.min(...f) > (blazer ? 2.4 : 1.7)) continue;
      /* zelfde basis maar één keer, en geen enkel stuk mag de lijst overnemen */
      if (uit.some(u => kern(u.itemIds).join() === k.join()) || k.some(id => (keer[id] || 0) >= 3)) continue;
      k.forEach(id => { keer[id] = (keer[id] || 0) + 1; }); uit.push({ ...x, gelegenheid: g }); n++;
    }
  }
  return { outfits: uit, mist: [...mist] };
}

/* ---------- Shop je eigen kast: stukken die al lang liggen te wachten ---------- */
/* dagen(i) = dagen sinds je het laatst droeg, of null als je dat nog nooit noteerde */
export function vergeten(kast, { seizoen, dagen, zaad = 0, max = 3, vanaf = 45 }) {
  const l = kast.filter(i => !i.gearchiveerd && !i.verborgen && i.was !== 'wasmand' && i.categorie !== 'accessoire' && soortInfo(i).f > .5 && (!(i.seizoenen || []).length || i.seizoenen.includes(seizoen)))
    .map(i => ({ i, d: dagen(i) })).filter(x => x.d == null || x.d >= vanaf).map(x => ({ ...x, r: ruis(x.i.id, zaad) + (x.d == null ? .25 : Math.min(.5, x.d / 400)) })).sort((a, b) => b.r - a.r);
  const uit = []; for (const x of l) { if (uit.length >= max) break; if (!uit.some(u => u.i.categorie === x.i.categorie)) uit.push(x); }
  return uit;
}

/* ---------- Vraag in gewone woorden: "iets chics voor een etentje, geen hakken" ---------- */
const WOORD = [
  [/^(werk|kantoor|vergadering|meeting|sollicitatie\w*|presentatie|bureau)$/, { gelegenheid: 'werk' }],
  [/^(feest\w*|etentje|trouw\w*|huwelijk|restaurant|uitgaan|communie\w*|receptie|kerst\w*|nieuwjaar\w*|oudjaar\w*|date|theater|gala)$/, { gelegenheid: 'feestelijk' }],
  [/^(casual|wandel\w*|weekend|zondag\w*|zaterdag\w*|shoppen|stad|koffie|terras\w*|school\w*|thuis|markt)$/, { gelegenheid: 'casual' }],
  [/^(sport|sporten|lopen|fitness|yoga|gym|padel|tennis\w*)$/, { gelegenheid: 'sport' }],
  [/^(klassiek\w*|tijdlo\w*)$/, { stijl: 'klassiek' }], [/^(minimal\w*|scandi\w*|strak\w*)$/, { stijl: 'minimaal' }],
  [/^(chic\w*|elegant\w*)$/, { stijl: 'parijs' }], [/^(parij\w*|frans\w*)$/, { stijl: 'parijs' }], [/^(smart|verzorgd\w*|netjes)$/, { stijl: 'smart' }],
  [/^(luxe\w*|luxueu\w*)$/, { stijl: 'luxe' }], [/^(romantisch\w*|vrouwelijk\w*|zacht)$/, { stijl: 'romantisch' }], [/^(boho|bohemien\w*|hippie\w*)$/, { stijl: 'boho' }],
  [/^(stoer\w*|rock\w*|edgy)$/, { stijl: 'stoer' }], [/^(sportie\w*)$/, { stijl: 'sportief' }], [/^(kleurrijk\w*|speels\w*|vrolijk\w*|fleurig\w*)$/, { stijl: 'kleurrijk' }],
  [/^(ton-sur-ton|tonsurton|monochroom)$/, { regel: 'toon' }], [/^(kleurensandwich|sandwich)$/, { regel: 'sandwich' }], [/^(kleurkolom|kolom)$/, { regel: 'kolom' }], [/^blikvanger$/, { regel: 'blikvanger' }],
  [/^(comfortabel\w*|comfy|gemakkelijk\w*|makkelijk\w*)$/, { comfort: true }],
  [/^(koud\w*|vriest|vriezen|winter\w*|sneeuw\w*|ijskoud)$/, { seizoen: 'winter' }], [/^(warm|heet|zomer\w*|zonnig\w*|hitte)$/, { seizoen: 'zomer' }],
  [/^(herfst\w*|fris|frisjes)$/, { seizoen: 'herfst' }], [/^lente\w*$/, { seizoen: 'lente' }],
];
const SYN = { broek: ['jeans', 'geklede broek', 'chino', 'wijde broek', 'leren broek'], rok: ['midirok', 'maxirok', 'korte rok'], rokje: ['korte rok'],
  kleed: Object.keys(SOORTEN).filter(s => /kleedje/.test(s)), kleedje: Object.keys(SOORTEN).filter(s => /kleedje/.test(s)), jurk: Object.keys(SOORTEN).filter(s => /kleedje/.test(s)),
  hakken: ['pumps', 'sandalen met hak'], hoge: [], sweater: ['trui', 'hoodie'], pull: ['trui'], 'tshirt': ['t-shirt'], enkellaarsjes: ['bottines'], enkellaarzen: ['bottines'], botten: ['laarzen'], jeansbroek: ['jeans'],
  mantel: ['wollen mantel', 'trenchcoat'], trench: ['trenchcoat'], vest: ['cardigan'], vestje: ['cardigan'], bloes: ['blouse'], ballerinas: ["ballerina's"], sacoche: ['handtas'] };
const KSYN = { witte: 'wit', zwarte: 'zwart', grijze: 'grijs', bruine: 'bruin', blauwe: 'blauw', groene: 'groen', gele: 'geel', rode: 'rood', roos: 'roze', paarse: 'paars', gouden: 'goud', zilveren: 'zilver', olijf: 'kaki', olijfgroen: 'kaki', donkerblauw: 'marine', navy: 'marine', crème: 'ecru', creme: 'ecru', mosterd: 'oker', bordeauxrood: 'bordeaux', wijnrood: 'bordeaux' };
export function leesVraag(tekst) {
  const r = { stijlen: [], kleuren: [], soorten: [], nietSoorten: [], nietKleuren: [], begrepen: [] };
  const w = String(tekst).toLowerCase().replace(/[’‘]/g, "'").split(/[^\p{L}\p{N}'-]+/u).filter(Boolean);
  let neg = 0;
  const zeg = t => { if (!r.begrepen.includes(t)) r.begrepen.push(t); };
  for (let i = 0; i < w.length; i++) {
    const x = w[i];
    if (/^(geen|zonder|niet)$/.test(x)) { neg = 3; continue; }
    if (/^(maar|wel|met|voor)$/.test(x)) { neg = 0; continue; }
    const kl = KLEUR[x] ? x : KSYN[x];
    const srt = SYN[x] || (SOORTEN[x] ? [x] : SOORTEN[x + 's'] ? [x + 's'] : null);
    if (kl) { (neg ? r.nietKleuren : r.kleuren).push(kl); zeg((neg ? 'geen ' : '') + kl); }
    else if (srt && srt.length) { (neg ? r.nietSoorten : r.soorten).push(...srt); zeg((neg ? 'geen ' : 'met ') + x); }
    else if (!neg) for (const [re, v] of WOORD) if (re.test(x)) {
      if (v.stijl) { r.stijlen.push(v.stijl); zeg(STIJLEN[v.stijl].naam.toLowerCase()); }
      if (v.gelegenheid && !r.gelegenheid) { r.gelegenheid = v.gelegenheid; zeg(v.gelegenheid); }
      if (v.seizoen && !r.seizoen) { r.seizoen = v.seizoen; zeg(v.seizoen); }
      if (v.regel) { r.regel = v.regel; zeg(REGELS[v.regel].toLowerCase()); }
      if (v.comfort) { r.comfort = r.geenHakken = true; zeg('comfortabel'); }
      break;
    }
    if (neg) neg--;
  }
  return r;
}
