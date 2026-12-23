/* Hals, taille en pasvorm aanduiden met tekeningen: de knoppen voor het formulier, en een snelle ronde langs je hele kast */
import { S, put } from './store.js';
import { VELDEN, teken, nogVorm, heeftTaille, halsVan, tailleVan } from './vormen.js';
import { h, ic, items, beeld, open, dicht, blad, app, toast, keer, vandaag, dagPlus, veilig } from './hulp.js';
import { tril } from './plezier.js';

export const vormKnoppen = (veld, i, nu, act) => `<div class="vormen${veld === 'hals' ? ' veel' : ''}">${Object.entries(VELDEN[veld][1]).map(([v, [naam, uitleg]]) => `<button type="button" class="vorm" data-act="${act}" data-g="${veld}" data-v="${v}" aria-pressed="${nu === v}">${teken(veld, v, i)}<span><b>${naam}</b><small>${uitleg}</small></span></button>`).join('')}</div>`;
/* broeken en rokken eerst, dan bovenstukken en kleedjes: dezelfde vraag na elkaar, en wat je het vaakst draagt vooraan */
const RIJ = ['onderstuk', 'bovenstuk', 'kleedje'];
export const nogTeDoen = () => items().filter(nogVorm).sort((a, b) => RIJ.indexOf(a.categorie) - RIJ.indexOf(b.categorie) || keer(b) - keer(a) || a.id.localeCompare(b.id));

export function vormBalk() {
  const n = nogTeDoen().length, later = (S.settings.app || {}).vormLater; if (n < 3 || later && later > vandaag()) return '';
  return `<div class="vormbalk"><button data-act="vorm-start">Hals of taille aanduiden <span class="mut">(${n} stukken)</span></button><button class="later" data-act="vorm-later" aria-label="Later aanduiden">${ic('sluit')}</button></div>`;
}
const R = { ids: [], n: 0, gedaan: 0 };
function toonStap() {
  while (R.n < R.ids.length && !S.items[R.ids[R.n]]) R.ids.splice(R.n, 1);
  const i = S.items[R.ids[R.n]]; if (!i) return klaar();
  const veld = heeftTaille(i) ? 'taille' : 'hals', nu = veld === 'taille' ? tailleVan(i) : halsVan(i);
  open(veld === 'taille' ? 'Hoe hoog zit de taille?' : 'Welke halslijn heeft dit?', `<div class="quizstap"><p class="mut klein">Stuk ${R.n + 1} van ${R.ids.length}</p><span class="voortgang" role="progressbar" aria-label="Snelle ronde" aria-valuemin="0" aria-valuemax="${R.ids.length}" aria-valuenow="${R.n}"><i style="width:${R.n / R.ids.length * 100}%"></i></span></div>
    <div class="vormstuk">${beeld(i)}<div><b>${h(i.naam)}</b><span class="mut klein">Kies hieronder eerst hoe het valt, als dat niet klopt. Een tik op ${veld === 'taille' ? 'de taille' : 'de hals'} gaat naar het volgende stuk.</span></div></div>
    <fieldset class="veld"><legend>Hoe valt het?</legend>${vormKnoppen('pasvorm', i, i.pasvorm || 'recht', 'vorm-zet')}</fieldset>
    <fieldset class="veld"><legend>${veld === 'taille' ? 'Taille' : 'Halslijn'}</legend>${vormKnoppen(veld, i, nu, 'vorm-zet')}</fieldset>
    <div class="onder"><div class="rij">${R.n ? '<button class="knop" data-act="vorm-vorige">Vorig stuk</button>' : ''}<button class="knop" data-act="vorm-volgende">${nu ? 'Volgend stuk' : 'Stuk overslaan'}</button></div></div>`, { sluit: () => { if (R.gedaan) app.toon(); } });
}
async function klaar() { const n = R.gedaan; await dicht(true); toast(n ? `Klaar. ${n === 1 ? 'Eén stuk' : `${n} stukken`} aangeduid, de stylist gebruikt het meteen.` : 'Je kan dit later altijd nog doen.'); }
let bezig = false;
export const acties = {
  'vorm-start': () => { Object.assign(R, { ids: nogTeDoen().map(i => i.id), n: 0, gedaan: 0 }); return toonStap(); },
  'vorm-zet': async d => { if (bezig) return; bezig = true; try {
    const id = R.ids[R.n], i = S.items[id]; if (!i) return; const eerst = !i[d.g]; await put('items', id, { ...i, [d.g]: d.v }); tril('tik');
    if (d.g === 'pasvorm') { blad.querySelectorAll('[data-g=pasvorm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); return; }
    if (eerst) R.gedaan++; R.n++; await toonStap();
  } finally { bezig = false; } },
  'vorm-volgende': () => { R.n++; return toonStap(); }, 'vorm-vorige': () => { R.n--; return toonStap(); },
  'vorm-later': async () => { const oud = S.settings.app || {}; await put('settings', 'app', { ...oud, vormLater: dagPlus(vandaag(), 30) }); app.toon(); toast('Ik vraag het over een maand opnieuw', 'Ongedaan maken', veilig(async () => { await put('settings', 'app', { ...S.settings.app, vormLater: null }); app.toon(); })); },
};
