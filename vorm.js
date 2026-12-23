/* Vormcontrole: kijkt gegevens na die uit een back-up of uit de opslag komen.
   Wat niet klopt, valt weg of krijgt een lege waarde, zodat geen enkel scherm erop vastloopt. Wat klopt, blijft exact zoals het was.
   Nieuw veld dat ergens een lijst, getal of datum moet zijn? Zet het hier bij. */
import { STIJLEN, KLEUR, KLEURTYPES, CATS } from './stylist.js';
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x), eigen = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const isDatum = x => { if (typeof x !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(x)) return false; const d = new Date(x + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === x; };
const okId = x => typeof x === 'string' && x.length > 0 && x.length <= 300 && !['__proto__', 'constructor', 'prototype'].includes(x) && !/[<>"'`&\\\u0000-\u001f]/.test(x);
const MIS = undefined;
/* elke soort geeft de waarde terug als ze klopt, anders MIS */
const T = x => typeof x === 'string' ? x : MIS, G = x => typeof x === 'number' && Number.isFinite(x) ? x : MIS, B = x => typeof x === 'boolean' ? x : MIS, D = x => isDatum(x) ? x : MIS;
const leeg = f => x => x === null || x === '' ? x : f(x), een = l => x => typeof x === 'string' && l.includes(x) ? x : MIS, uit = o => x => typeof x === 'string' && (x === '' || eigen(o, x)) ? x : MIS;
const lijst = f => x => Array.isArray(x) ? x.map(f).filter(y => y !== MIS) : MIS, L = lijst(T), IDS = lijst(x => okId(x) ? x : MIS), bekend = o => lijst(x => typeof x === 'string' && eigen(o, x) ? x : MIS);
const kaart = (f, sleutel = okId) => x => isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => sleutel(k)).map(([k, v]) => [k, f(v)]).filter(([, v]) => v !== MIS)) : MIS;
/* nodig = moet er zijn, anders valt het hele stuk weg; vast = wat er staat als het ontbreekt of niet klopt */
const vorm = (velden, { nodig = [], vast = {} } = {}) => x => {
  if (!isObj(x)) return MIS; const o = { ...x };
  for (const k in velden) if (eigen(o, k)) { const v = velden[k](o[k]); if (v === MIS) delete o[k]; else o[k] = v; }
  if (nodig.some(k => !eigen(o, k))) return MIS;
  for (const k in vast) if (!eigen(o, k)) o[k] = structuredClone(vast[k]);
  return o;
};
const WEER = vorm({ max: G, min: G, voelt: G, code: G, regen: G, mm: G, wind: G, vlagen: G, sneeuw: B, bron: T }, { nodig: ['max', 'min', 'code'], vast: { regen: 0, mm: 0, vlagen: 0 } });
const VERWACHT = x => { const w = WEER(x); return w && { voelt: Math.round((w.max + w.min) / 2), wind: 0, sneeuw: false, ...w }; };
const DAGWEER = kaart(VERWACHT, isDatum), PLAATS = vorm({ naam: T, uitleg: T, lat: G, lon: G }, { nodig: ['naam', 'lat', 'lon'] }), hex = x => typeof x === 'string' && /^#[0-9a-f]{3,8}$/i.test(x) ? x : MIS;
const getallen = x => Array.isArray(x) ? x.every(y => getallen(y) !== MIS) ? x : MIS : G(x);
const VORM = {
  items: vorm({ naam: T, merk: T, categorie: uit(CATS), soort: T, kleuren: L, patroon: T, pasvorm: leeg(T), hals: leeg(T), taille: leeg(T), stijlen: bekend(STIJLEN), seizoenen: L, gelegenheden: L, prijsCent: leeg(G), gekochtOp: leeg(D), gedragenVooraf: G, was: T, materiaal: leeg(T), regenbestendig: B, kap: B, fotoId: leeg(T), bron: leeg(T), gearchiveerd: B, verborgen: B, favoriet: B, notitie: T, gemaakt: leeg(D), volgtSinds: leeg(D), kansTot: leeg(D) },
    { nodig: ['categorie'], vast: { naam: 'Kledingstuk', merk: '', notitie: '', soort: '', kleuren: [], stijlen: [], seizoenen: [], gelegenheden: [] } }),
  dagen: vorm({ outfits: lijst(vorm({ id: T, lookId: leeg(T), itemIds: IDS, gedragen: B, via: leeg(T) }, { nodig: ['id', 'itemIds'], vast: { gedragen: false } })), weer: leeg(WEER), kop: leeg(T) }, { nodig: ['outfits'] }),
  looks: vorm({ naam: T, achtergrond: T, stijlen: L, seizoenen: L, stukken: lijst(vorm({ itemId: T, x: G, y: G, schaal: G, draai: G, laag: G }, { nodig: ['itemId', 'x', 'y', 'schaal'], vast: { draai: 0, laag: 1 } })), gemaakt: leeg(D) }, { nodig: ['stukken'], vast: { naam: 'Outfit' } }),
  reizen: x => { const r = vorm({ naam: T, eigenNaam: B, plaats: leeg(PLAATS), van: D, tot: D, doen: L, bagage: T, temp: een(['', 'warm', 'zacht', 'koud']), weer: leeg(vorm({ op: G, dagen: DAGWEER }, { nodig: ['op', 'dagen'] })), planWeer: leeg(kaart(y => Array.isArray(y) && G(y[0]) !== MIS && B(y[1]) !== MIS ? y : MIS, isDatum)),
    eigen: lijst(vorm({ id: T, tekst: T }, { nodig: ['id', 'tekst'] })), weg: L, extra: IDS, gepakt: kaart(B), gemaakt: leeg(D), momenten: lijst(vorm({ id: T, dag: D, gel: een(['casual', 'werk', 'sport', 'feestelijk']), itemIds: IDS }, { nodig: ['id', 'dag', 'gel'], vast: { itemIds: [] } })) }, { nodig: ['van', 'tot'], vast: { naam: 'Mijn reis', doen: ['casual'], momenten: [], eigen: [], weg: [], extra: [], gepakt: {} } })(x);
    /* omgekeerd of eindeloos lang zou de app laten vastlopen */
    return r && r.tot >= r.van && (Date.parse(r.tot) - Date.parse(r.van)) / 864e5 < 60 ? r : MIS; },
  meningen: vorm({ itemIds: IDS, goed: B }, { nodig: ['itemIds', 'goed'] }),
  tinten: vorm({ k: x => Array.isArray(x) && x.every(g => Array.isArray(g) && hex(g[0]) && G(g[1]) !== MIS) ? x : MIS }, { nodig: ['k'] }),
  inspo: vorm({ fotoId: T, kleuren: lijst(g => Array.isArray(g) && hex(g[0]) && G(g[1]) !== MIS ? g : MIS), stukken: lijst(vorm({ groep: T, soort: leeg(T), pasvorm: leeg(T), kleur: hex, punt: leeg(p => Array.isArray(p) && p.length === 2 && getallen(p) !== MIS ? p : MIS), keus: leeg(T) }, { nodig: ['groep', 'kleur'] })), gemaakt: leeg(D) }, { nodig: ['fotoId'], vast: { stukken: [], kleuren: [] } }),
  selfies: vorm({ dag: D, fotoId: T, itemIds: IDS, gemaakt: leeg(D) }, { nodig: ['dag', 'fotoId'], vast: { itemIds: [] } }),
  boeken: vorm({ naam: T, kleur: T, lookIds: IDS, gemaakt: leeg(D) }, { vast: { naam: 'Lookbook', lookIds: [] } }),
  capsules: vorm({ top: IDS, onder: IDS, schoen: IDS, vast: IDS, outfits: lijst(vorm({ ids: IDS, dag: leeg(D) }, { nodig: ['ids'] })), gemaakt: leeg(D) }, { nodig: ['top', 'onder', 'schoen', 'outfits'], vast: { vast: [] } }),
  stickers: vorm({ op: D, uit: T }, { nodig: ['op'], vast: { uit: '' } }),
};
const INSTELLING = {
  profiel: vorm({ stijlen: bekend(STIJLEN), doelen: L, graag: bekend(KLEUR), liefstNiet: bekend(KLEUR), geenHakken: B, kleurtype: uit(KLEURTYPES), kenmerken: kaart(x => T(x) ?? G(x)), nietNodig: L }),
  avatar: vorm({ naam: T, haar: T, haarkleur: T, huid: G, gezicht: T }),
  weer: x => { const w = vorm({ plaats: leeg(PLAATS), data: leeg(vorm({ op: G, nu: leeg(G), dagen: DAGWEER }, { nodig: ['op', 'dagen'], vast: { nu: null } })) })(x); return w && (w.plaats ? w : { ...w, plaats: null, data: null }); },
  app: vorm({ klein: B, rustig: B, tril: B, backup: leeg(G), vormLater: leeg(D) }),
};
const MET_ID = ['items', 'dagen', 'looks', 'reizen', 'inspo', 'selfies', 'boeken', 'capsules', 'stickers'];
/* → de gegevens zoals de app ze mag gebruiken, of null als er niets bruikbaars in zit */
export function schoon(kind, id, data) {
  if (!okId(id) || kind === 'dagen' && !isDatum(id)) return null;
  const f = kind === 'settings' ? INSTELLING[id] || (x => isObj(x) ? x : MIS) : eigen(VORM, kind) ? VORM[kind] : null, o = f && f(data); if (!o) return null;
  return MET_ID.includes(kind) ? { ...o, id } : o;
}
