import { S, laad, put, putAlle, del, foto, ruimFotosOp, zetTerug, bijWijziging } from './store.js';
import { KLEUREN, KLEUR, CATS, SOORTEN, STIJLEN, SEIZOENEN, GELEGENHEDEN, PATRONEN, MATERIALEN } from './stylist.js';
import { openFoto, teken, maakFoto, hoofdkleurVan } from './foto.js';
import { knipUit, stopKnip } from './knip.js';
import { maakBackup, leesBackup } from './backup.js';
import { meetTinten, metTint, acties as aMij } from './minijij.js';
import { toonVandaag, vraagStylist, pasAan, zoekPlaatsen, ververs, probeerRegel, acties as aVandaag } from './vandaag.js';
import { nieuweInspo, acties as aInspo } from './inspo-scherm.js';
import { lijktOpStuk } from './inspo.js';
import { HALZEN, TAILLES, VELDEN, halsVan, tailleVan, heeftHals, heeftTaille } from './vormen.js';
import { vormKnoppen, vormBalk, acties as aVorm } from './vorm-scherm.js';
import { toonStudio, naarStudio, naarSlot, naarInspo, inInspo, naarBeste, inBeste, acties as aStudio } from './studio.js';
import { acties as aBeste } from './beste.js';
import { kleurFoto, acties as aAdvies } from './advies-scherm.js';
import { profielKop, deelHtml, boekChips, jaarBalk, nieuweSelfie, acties as aProfiel } from './profiel.js';
import { toonPak, pakPlek, naarPak, bewaarReis, pakSubmit, acties as aPak } from './pak-scherm.js';
import { geefSticker, acties as aBoek } from './stickerboek.js';
import { acties as aStapel } from './stapel.js';
import { tafereel, tril, kanTrillen } from './plezier.js';
import { inzichten, zetBalk, kleurenVan, acties as aInzicht } from './inzicht-scherm.js';
import { wisselLook, metWeer, acties as aLooks } from './looks.js';
import { wacht, knopBezig, foutTekst, app, $, blad, scherm, h, hoofd, nieuwId, ic, vandaag, datum, euro, leesPrijs, toast, vraag, veilig, items, gedragen, telDagen, keer, laatst, langNiet, draagtVandaag, kostPerKeer, urls, beelden, beeld, open, dicht, openVanuit, isBewaard } from './hulp.js';

/* ---------- Schermen ---------- */
const TABS = { vandaag: 'Vandaag', kast: 'Kast', outfits: 'Studio', inpakken: 'Inpakken' };
let tab = 'vandaag';
app.tab = () => tab; app.boekChips = boekChips; zetBalk(jaarBalk);
app.naarDeel = d => { tab = 'kast'; st.deel = d; toon(); scrollTo(0, 0); };
const leegFilter = () => ({ seizoenen: [], kleuren: [], stijlen: [], gelegenheden: [], merken: [], was: '', lang: false });
const st = { deel: 'kleren', zoek: '', cat: '', sorteer: 'nieuw', f: leegFilter() };
const nFilters = () => st.f.seizoenen.length + st.f.kleuren.length + st.f.stijlen.length + st.f.gelegenheden.length + st.f.merken.length + !!st.f.was + st.f.lang;
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function gefilterd() {
  const f = st.f, w = norm(st.zoek).split(/\s+/).filter(Boolean), een = (a, b) => !a.length || (b || []).some(x => a.includes(x));
  const l = items().filter(i => !!i.gearchiveerd === (st.cat === 'archief') && (!st.cat || st.cat === 'archief' || (st.cat === 'fav' ? i.favoriet : st.cat === 'verborgen' ? i.verborgen : i.categorie === st.cat))
    && een(f.seizoenen, i.seizoenen) && een(f.kleuren, i.kleuren) && een(f.stijlen, i.stijlen) && een(f.gelegenheden, i.gelegenheden) && een(f.merken, [i.merk]) && (!f.was || i.was === f.was) && (!f.lang || langNiet(i))
    && w.every(x => norm([i.naam, i.merk, i.soort, CATS[i.categorie], ...(i.kleuren || [])].join(' ')).includes(x)));
  const s = { nieuw: (a, b) => b.id.localeCompare(a.id), naam: (a, b) => a.naam.localeCompare(b.naam, 'nl'), meest: (a, b) => keer(b) - keer(a), minst: (a, b) => (laatst(a) || '').localeCompare(laatst(b) || ''), kost: (a, b) => (kostPerKeer(b) ?? -1) - (kostPerKeer(a) ?? -1) }[st.sorteer];
  return l.sort(s);
}
const kaartje = i => { const k = kostPerKeer(i);
  return `<div class="stukvak${i.verborgen ? ' weggestopt' : ''}"><button class="stuk" data-act="open" data-id="${h(i.id)}">${beeld(i, i.verborgen ? 'Verborgen' : i.was === 'wasmand' ? 'In de was' : langNiet(i) && !i.gearchiveerd ? 'Lang niet gedragen' : '')}<b>${h(i.naam)}</b><small>${keer(i)}× gedragen${k == null ? '' : ' · ' + euro(k)}</small></button>${hartje(i)}</div>`; };
const hartje = i => `<button class="hart fav" data-act="fav" data-id="${h(i.id)}" aria-pressed="${!!i.favoriet}" aria-label="${h(i.naam)} als favoriet">${ic('hart')}</button>`;
/* ronde knoppen met een foto uit je eigen kast: je favoriet, anders wat je het meest draagt */
function catKnoppen() {
  const l = items().filter(i => !i.gearchiveerd), arch = items().length - l.length, best = x => x.filter(i => i.fotoId).sort((a, b) => !!b.favoriet - !!a.favoriet || keer(b) - keer(a) || (a.id < b.id ? 1 : -1))[0];
  const c = [['', 'Alles', l.length, 'alles'], ['fav', 'Favorieten', l.filter(i => i.favoriet).length, 'hart'], ...Object.entries(CATS).map(([k, t]) => [k, t, l.filter(i => i.categorie === k).length, k]), ['verborgen', 'Verborgen', l.filter(i => i.verborgen).length, 'oogdicht'], ['archief', 'Archief', arch, 'doos']].filter(x => x[2] || !x[0] || x[0] === 'fav');
  if (!c.some(x => x[0] === st.cat)) st.cat = '';
  return c.map(([k, t, n, i]) => { const f = CATS[k] && best(l.filter(x => x.categorie === k)); return `<button class="catknop" data-act="cat" data-v="${k}" aria-pressed="${st.cat === k}">${f ? beeld(f) : `<span class="beeld c-${k || 'alles'}">${ic(i)}</span>`}<b>${h(t)}</b><small>${n}</small></button>`; }).join('');
}
const klein = () => !!(S.settings.app || {}).klein, SORT = { nieuw: 'nieuwste eerst', naam: 'op naam', meest: 'meest gedragen eerst', minst: 'langst niet gedragen eerst', kost: 'hoogste kost per keer eerst' };
function rooster() {
  const l = gefilterd(), was = items().filter(i => i.was === 'wasmand' && !i.gearchiveerd).length, el = $('#rooster'); if (!el) return;
  const tot = items().filter(i => !i.gearchiveerd).length, deel = st.cat !== 'archief' && l.length < tot;
  $('#telling').textContent = `${l.length}${deel ? ` van ${tot}` : ''} ${(deel ? tot : l.length) === 1 ? 'stuk' : 'stuks'}${l.length > 1 ? ', ' + SORT[st.sorteer] : ''}`;
  el.innerHTML = (st.f.was === 'wasmand' && was ? `<div class="balk"><span>${was} ${was === 1 ? 'stuk' : 'stuks'} in de wasmand</span><button class="knop" data-act="gewassen">Alles is schoon</button></div>` : '')
    + (l.length ? `<div class="rooster${klein() ? ' dicht' : ''}">${(n => l.slice(0, n).map(kaartje).join('') + (nFilters() || st.zoek || ['fav', 'archief'].includes(st.cat) ? '' : vormBalk()) + l.slice(n).map(kaartje).join(''))(klein() ? 12 : 4)}</div>` : `<div class="leeg"><h2>${st.zoek || nFilters() ? 'Niets gevonden' : st.cat === 'fav' ? 'Nog geen favorieten' : st.cat === 'archief' ? 'Je archief is leeg' : 'Hier hangt nog niets'}</h2><p class="mut">${st.cat === 'fav' && !st.zoek && !nFilters() ? 'Tik op het hartje bij een stuk dat je graag draagt.' : st.cat === 'archief' && !st.zoek && !nFilters() ? 'Stukken die je archiveert, vind je hier terug.' : st.zoek || nFilters() ? 'Probeer een ander zoekwoord of minder filters.' : 'Voeg een stuk toe met de plusknop.'}</p>${st.zoek || nFilters() ? '<button class="knop" data-act="wis-filters">Alles tonen</button>' : ''}</div>`);
  beelden(el);
}
/* wat er nu aan filters staat, elk met één tik weg; enkel een getal zegt niet waarom je iets niet ziet */
function actief() {
  const f = st.f, uit = (g, v, t) => `<button class="chip" data-act="filter-weg" data-g="${g}" data-v="${h(v)}" aria-label="Filter ${h(t)} weghalen">${h(t)}${ic('sluit')}</button>`;
  const l = [f.was && uit('was', f.was, f.was === 'schoon' ? 'Schoon' : 'In de was'), f.lang && uit('lang', '1', 'Lang niet gedragen'), ...['seizoenen', 'gelegenheden', 'kleuren', 'stijlen', 'merken'].flatMap(g => f[g].map(v => uit(g, v, g === 'stijlen' ? STIJLEN[v].naam : g === 'merken' ? v : hoofd(v))))].filter(Boolean);
  return l.length ? `<div class="actief" role="group" aria-label="Actieve filters">${l.join('')}${l.length > 1 ? '<button class="chip wisalles" data-act="wis-filters">Alles wissen</button>' : ''}</div>` : '';
}
function toonKast() {
  const n = items().filter(i => !i.gearchiveerd).length;
  const bk = S.settings.app || {}, oud = n >= 5 && (!bk.backup || Date.now() - bk.backup > 14 * 864e5);
  const kop = items().length ? profielKop(st.deel, n, oud) : `<header class="kop"><div><h1>Mijn kast</h1><p class="mut">Je digitale garderobe</p></div><button class="rond" data-act="instellingen" aria-label="Instellingen en back-up">${ic('tandwiel')}</button></header>`;
  if (!items().length) { scherm.innerHTML = kop + `<section class="leeg">${tafereel('rek')}<h2>Vul je kast</h2><p class="mut">Kies meteen meerdere foto’s. De app haalt de achtergrond weg en herkent de kleur, jij duidt aan wat het is.</p><button class="knop hoofd" data-act="nieuw">${ic('plus')}Kledingstukken toevoegen</button><button class="knop" data-act="terug">Back-up terugzetten</button><p class="mut klein">Tip: leg elk stuk plat op een effen ondergrond en zorg dat het volledig in beeld is.</p></section>`; return; }
  if (['looks', 'selfies', 'boeken'].includes(st.deel)) { scherm.innerHTML = kop + deelHtml(st.deel); beelden(scherm); return; }
  if (st.deel === 'inzichten') { scherm.innerHTML = kop + `<h2 class="deelkop">Kast-Inzichten</h2><div class="inzichten">${inzichten()}</div>`; beelden(scherm); return; }
  scherm.innerHTML = kop + `<div class="zoek"><label>${ic('zoek')}<input id="zoek" name="zoek" type="search" autocomplete="off" enterkeyhint="search" placeholder="Zoek op naam, merk of kleur…" aria-label="Zoeken in je kast" value="${h(st.zoek)}"></label><button class="rond" data-act="filters" aria-label="Filteren en sorteren">${ic('filter')}${nFilters() ? `<span class="stip">${nFilters()}</span>` : ''}</button></div>
    <div class="cats">${catKnoppen()}</div>${actief()}
    <div class="telrij"><p class="mut" id="telling" role="status"></p><button data-act="dichtheid" aria-pressed="${klein()}" aria-label="Kleine foto’s">${ic(klein() ? 'vakken2' : 'vakken3')}</button></div>
    <div id="rooster"></div>${oud ? '<div class="balk onderaan"><span>Je kast staat enkel op dit toestel. Tijd voor een back-up?</span><button class="knop" data-act="backup">Back-up maken</button></div>' : ''}<button class="plus" data-act="nieuw" aria-label="Kledingstukken toevoegen">${ic('plus')}</button>`;
  beelden($('.cats', scherm)); rooster();
}
/* Het adres volgt waar je bent, zodat de terugknop, herladen en een bladwijzer doen wat je verwacht. */
const DELEN = ['looks', 'selfies', 'boeken', 'inzichten']; let stil = true;
const plek = () => { const s = { kast: DELEN.includes(st.deel) ? st.deel : '', outfits: inInspo() ? 'inspo' : inBeste() ? 'beste' : '', inpakken: pakPlek() }[tab]; return '#' + tab + (s ? '/' + s : ''); };
app.adres = () => { const n = plek(); if (n !== location.hash) history[stil ? 'replaceState' : 'pushState'](null, '', n); };
function leesAdres() {
  const [t, s = ''] = location.hash.slice(1).split('/'); tab = TABS[t] ? t : 'vandaag';
  if (tab === 'kast') st.deel = DELEN.includes(s) ? s : 'kleren'; if (tab === 'outfits') ({ inspo: naarInspo, beste: naarBeste }[s] || naarSlot)(); if (tab === 'inpakken') naarPak(s);
}
/* onthouden waar je op elk scherm was, zodat je er na een uitstapje weer staat. Tik op de tab waar je al bent om naar boven te gaan. */
const plekOp = {}; history.scrollRestoration = 'manual'; addEventListener('scroll', () => { if (!blad.open) plekOp[location.hash] = scrollY; }, { passive: true });
addEventListener('popstate', () => {
  /* eerst het open venster sluiten, dan pas terug */
  if (blad.open) { history.pushState(null, '', plek()); if (!$('#vraag').open) dicht(); return; }
  const y = plekOp[location.hash] || 0; stil = true; leesAdres(); toon(); stil = false; scrollTo(0, y);
});
function toon() {
  telDagen(); app.adres(); document.documentElement.classList.toggle('rustig', !!(S.settings.app || {}).rustig);
  $('.pil').innerHTML = Object.entries(TABS).map(([k, t]) => `<button data-act="tab" data-v="${k}"${tab === k ? ' aria-current="page"' : ''}>${ic(k)}${t}</button>`).join('');
  $('.pil').style.setProperty('--n', Object.keys(TABS).indexOf(tab));
  veilig(meetTinten)();
  if (tab === 'kast') return toonKast();
  if (tab === 'vandaag') return toonVandaag();
  if (tab === 'outfits') return toonStudio();
  return toonPak();
}

app.toon = toon;

/* ---------- Detail ---------- */
const naamKleur = k => `<i class="${k === 'meerkleurig' ? 'bont' : ''}" style="background:${KLEUR[k] ? KLEUR[k].hex : '#ccc'}"></i>`;
function toonStuk(id) {
  const i = S.items[id]; if (!i) return dicht(true);
  const k = kostPerKeer(i), l = laatst(i), net = lijktOpStuk(metTint(i), items().map(metTint)).map(x => S.items[x]), feit = (l, k = '') => { const t = l.filter(Boolean).join(' · '); return t ? `<p${k ? ` class="${k}"` : ''}>${h(t)}</p>` : ''; };
  open(i.naam, `<div class="fotovlak">${beeld(i, i.verborgen ? 'Verborgen voor de stylist' : i.was === 'wasmand' ? 'In de was' : langNiet(i) ? 'Lang niet gedragen' : '', 'groot')}${hartje(i)}<button class="hart links" data-act="verberg" data-id="${h(id)}" aria-pressed="${!!i.verborgen}" aria-label="Verbergen voor de stylist">${ic(i.verborgen ? 'oogdicht' : 'oog')}</button></div>
    <button class="knop breed ${draagtVandaag(i) ? 'aan' : 'hoofd'}" data-act="draag" data-id="${h(id)}" aria-pressed="${draagtVandaag(i)}">${draagtVandaag(i) ? ic('vink') + 'Vandaag gedragen' : 'Dit draag ik vandaag'}</button>
    <div class="rij">${i.gearchiveerd ? '' : `<button class="knop" data-act="style" data-id="${h(id)}">${ic('dobbel')}Outfit maken</button>`}<button class="knop" data-act="was" data-id="${h(id)}">${i.was === 'wasmand' ? 'Weer schoon' : 'In de wasmand'}</button></div>
    <div class="cijfers"><div><b>${keer(i)}×</b><span>gedragen</span></div><div><b>${k == null ? '–' : euro(k)}</b><span>per keer</span></div><div><b>${i.prijsCent == null ? '–' : euro(i.prijsCent)}</b><span>gekocht</span></div></div>
    <div class="feiten">${feit([hoofd(i.soort) || CATS[i.categorie], i.merk, (i.kleuren || []).join(' en '), i.patroon !== 'effen' && i.patroon, i.materiaal, i.pasvorm && `pasvorm ${i.pasvorm}`, halsVan(i) && HALZEN[halsVan(i)][0].replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()), tailleVan(i) && TAILLES[tailleVan(i)][0].toLowerCase()], 'eerst')}${feit([(i.seizoenen || []).length === 4 ? 'Het hele jaar' : hoofd((i.seizoenen || []).join(', ')), (i.gelegenheden || []).join(', '), (i.stijlen || []).filter(s => STIJLEN[s]).map(s => STIJLEN[s].naam).join(', ')])}${feit([i.regenbestendig && 'Kan tegen regen', i.kap && (i.regenbestendig ? 'heeft een kap' : 'Heeft een kap')])}${feit([l && `Laatst gedragen: ${l === vandaag() ? 'vandaag' : datum(l)}`, i.gekochtOp && `gekocht op ${datum(i.gekochtOp)}`])}${i.notitie ? `<p class="notitie">${h(i.notitie)}</p>` : ''}</div>
    ${net.length ? `<section class="lijkt"><h3>Lijkt hierop</h3><div class="vakkeuzes">${net.map(x => `<button data-act="open" data-id="${h(x.id)}" aria-label="${h(x.naam)}">${beeld(x)}</button>`).join('')}</div></section>` : ''}
    <div class="zelden"><button data-act="bewerk" data-id="${h(id)}">Bewerken</button><button data-act="archief" data-id="${h(id)}">${i.gearchiveerd ? 'Terug in de kast' : 'Archiveren'}</button><button class="rood" data-act="weg" data-id="${h(id)}">Verwijderen</button></div>`);
}
async function draag(id) {
  const k = vandaag(), d = structuredClone(S.dagen[k] || { id: k, outfits: [] }), aan = d.outfits.some(o => o.gedragen && o.itemIds.includes(id));
  if (aan) d.outfits = d.outfits.map(o => o.gedragen ? { ...o, itemIds: o.itemIds.filter(x => x !== id) } : o).filter(o => o.itemIds.length);
  else { let o = d.outfits.find(o => o.id === 'los'); if (!o) d.outfits.push(o = { id: 'los', lookId: null, itemIds: [], gedragen: true }); o.itemIds.push(id); }
  await put('dagen', k, metWeer(k, d)); toon(); toonStuk(id); if (!aan) geefSticker(); toast(aan ? 'Niet meer geteld voor vandaag' : `Genoteerd: ${keer(S.items[id])}× gedragen`);
}

/* ---------- Formulier ---------- */
let F = null;
const metSoort = (i, soort) => { const d = SOORTEN[soort]; return { ...i, soort, categorie: d ? d.cat : i.categorie, seizoenen: d ? [...d.s] : i.seizoenen, gelegenheden: d ? [...d.g] : i.gelegenheden, stijlen: autoStijl(soort, i.kleuren), pasvorm: (d && d.pas) || i.pasvorm, regenbestendig: ['regenjas', 'parka'].includes(soort) || i.regenbestendig, kap: ['regenjas', 'parka', 'hoodie'].includes(soort) || !!i.kap }; };
const autoStijl = (soort, kl) => Object.entries(STIJLEN).filter(([, s]) => s.soorten.includes(soort) && (kl || []).some(k => s.kleuren.includes(k))).map(([k]) => k);
/* herkennen in plaats van onthouden: wat je al gebruikte, het vaakst eerst */
const vaakst = f => { const t = new Map(); items().forEach(i => { const v = f(i); if (v) t.set(v, (t.get(v) || 0) + 1); }); return [...t].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'nl')).map(x => x[0]); };
const autoNaam = i => hoofd([i.soort || (CATS[i.categorie] || '').toLowerCase(), i.kleuren && i.kleuren[0]].filter(Boolean).join(' '));
const leegStuk = () => ({ id: nieuwId(), naam: '', merk: '', categorie: '', soort: '', kleuren: [], patroon: 'effen', pasvorm: 'recht', stijlen: [], seizoenen: [...SEIZOENEN], gelegenheden: [], prijsCent: null, gekochtOp: '', gedragenVooraf: 0, was: 'schoon', materiaal: '', regenbestendig: false, kap: false, fotoId: null, bron: 'app', gearchiveerd: false, notitie: '', gemaakt: vandaag() });
const chip = (g, v, t, aan, extra = '') => `<button type="button" class="chip" data-act="f-chip" data-g="${h(g)}" data-v="${h(v)}" aria-pressed="${!!aan}">${extra}${h(t)}</button>`;
const groep = (t, html) => `<fieldset class="veld"><legend>${t}</legend><div class="chips">${html}</div></fieldset>`;
const meer = (t, g, l, a, naam = x => hoofd(x)) => groep(t, l.map(v => chip(g, v, naam(v), a.includes(v))).join(''));
const soortenVan = c => Object.keys(SOORTEN).filter(s => SOORTEN[s].cat === c);

function formulier(it, bestand) {
  F = { nieuw: !it, i: it ? structuredClone(it) : leegStuk(), prijs: it && it.prijsCent != null ? (it.prijsCent / 100).toFixed(2).replace('.', ',') : '', vuil: false, bron: null, knip: null, geknipt: false, stand: { zoom: 1, x: 0, y: 0 }, bezig: '', fout: '', meer: !!it };
  open(it ? 'Bewerken' : 'Nieuw kledingstuk', '<form id="form" novalidate class="bin" style="padding:0"></form>', { vuil: () => F && F.vuil, sluit: () => { F = null; stopKnip(); } });
  tekenForm(); if (bestand) nieuweFoto(bestand);
}
const vormVeld = (v, i) => `<fieldset class="veld"><legend>${VELDEN[v][0]}${v === 'pasvorm' ? '' : ' <span class="mut klein">(mag je overslaan)</span>'}</legend>${vormKnoppen(v, i, { hals: halsVan, taille: tailleVan }[v] ? { hals: halsVan, taille: tailleVan }[v](i) : i.pasvorm, 'f-chip')}</fieldset>`;
function tekenForm() {
  const el = $('#form'); if (!el || !F) return; const i = F.i;
  /* de fout staat bij het veld waar ze over gaat */
  const mis = v => F.fout && F.foutBij === v ? ` aria-invalid="true" aria-describedby="fout-${v}"><span class="fout" id="fout-${v}" role="alert">${h(F.fout)}</span>` : '>';
  el.innerHTML = `<div id="fotovak" class="veld"></div>
    ${groep('Wat is het?', Object.entries(CATS).map(([k, t]) => chip('categorie', k, t, i.categorie === k, ic(k))).join(''))}
    ${i.categorie ? groep('Soort', soortenVan(i.categorie).map(s => chip('soort', s, hoofd(s), i.soort === s, ic(s))).join('')) : ''}
    ${i.soort || !F.nieuw ? [heeftHals(i) && 'hals', heeftTaille(i) && 'taille', ['bovenstuk', 'onderstuk', 'kleedje', 'jas'].includes(i.categorie) && 'pasvorm'].filter(Boolean).map(v => vormVeld(v, i)).join('') : ''}
    ${groep('Kleur <span class="mut klein">(eerst de hoofdkleur)</span>', KLEUREN.map(k => chip('kleuren', k.naam, hoofd(k.naam), i.kleuren.includes(k.naam), naamKleur(k.naam))).join(''))}
    <label class="veld"><span>Naam</span><input name="naam" maxlength="80" autocomplete="off" value="${h(i.naam)}" placeholder="${h(autoNaam(i) || 'Bv. linnen hemd…')}"></label>
    <div class="twee"><label class="veld"><span>Merk</span><input name="merk" list="merken" maxlength="60" autocomplete="off" value="${h(i.merk)}"></label><datalist id="merken">${vaakst(x => x.merk).map(m => `<option value="${h(m)}"></option>`).join('')}</datalist><label class="veld"><span>Prijs (€)</span><input name="prijs" inputmode="decimal" autocomplete="off" value="${h(F.prijs)}" placeholder="Bv. 49,95…"${mis('prijs')}</label></div>
    <details${F.meer ? ' open' : ''}><summary>Meer details voor de stylist</summary><div>
      ${meer('Seizoen', 'seizoenen', SEIZOENEN, i.seizoenen)}${meer('Gelegenheid', 'gelegenheden', GELEGENHEDEN, i.gelegenheden)}${meer('Stijl', 'stijlen', Object.keys(STIJLEN), i.stijlen, s => STIJLEN[s].naam)}
      ${groep('Patroon', PATRONEN.map(p => chip('patroon', p, hoofd(p), i.patroon === p)).join(''))}
      ${groep('Materiaal', MATERIALEN.map(p => chip('materiaal', p, hoofd(p), i.materiaal === p)).join(''))}${groep('Weer', chip('regenbestendig', '1', 'Kan tegen regen', i.regenbestendig) + chip('kap', '1', 'Heeft een kap', i.kap))}
      <div class="twee"><label class="veld"><span>Al gedragen</span><input name="gedragenVooraf" inputmode="numeric" autocomplete="off" value="${h(i.gedragenVooraf || '')}" placeholder="Bv. 12…"${mis('gedragenVooraf')}</label><label class="veld"><span>Gekocht op</span><input name="gekochtOp" type="date" autocomplete="off" max="${vandaag()}" value="${h(i.gekochtOp)}"></label></div>
      <label class="veld"><span>Notitie</span><textarea name="notitie" autocomplete="off" maxlength="500">${h(i.notitie)}</textarea></label></div></details>
    <div class="onder">${F.fout && !F.foutBij ? `<p class="fout" role="alert" style="margin-bottom:10px">${h(F.fout)}</p>` : ''}<button class="knop hoofd breed"${F.bezig ? ' disabled' : ''}>Bewaren</button></div>`;
  $('details', el).ontoggle = e => { if (F) F.meer = e.target.open; };
  tekenFoto();
}
function tekenFoto() {
  const v = $('#fotovak'); if (!v || !F) return; const i = F.i, kies = `<div class="rij"><button type="button" class="knop" data-act="f-camera">${ic('camera')}Foto nemen</button><button type="button" class="knop" data-act="f-kies">${ic('beeld')}${F.bron || i.fotoId ? 'Andere foto' : 'Foto kiezen'}</button></div>`;
  if (F.bron) {
    v.innerHTML = `<div class="beeld kader t-${h(i.categorie)}"><canvas width="450" height="600" aria-label="Versleep om de foto te verschuiven"></canvas>${F.bezig ? `<div class="bezig">${h(F.bezig)}</div>` : ''}</div>
      <div class="seg"><button type="button" data-act="f-knip" data-v="1" aria-pressed="${F.geknipt}"${F.bezig ? ' disabled' : ''}>Uitgeknipt</button><button type="button" data-act="f-knip" data-v="" aria-pressed="${!F.geknipt}"${F.bezig ? ' disabled' : ''}>Gewone foto</button></div>
      <label class="veld"><span class="klein">Zoom</span><input type="range" name="zoom" min="0.5" max="3" step="0.02" value="${F.stand.zoom}"></label>${kies}`;
    const c = $('canvas', v), kader = c.parentElement, verf = () => teken(c, F.geknipt ? F.knip : F.bron, F.stand, F.geknipt); let p = null; verf(); F.verf = verf;
    kader.onpointerdown = e => { p = [e.clientX, e.clientY, F.stand.x, F.stand.y]; kader.setPointerCapture(e.pointerId); };
    kader.onpointermove = e => { if (!p) return; const r = kader.getBoundingClientRect(), g = x => Math.max(-1, Math.min(1, x)); F.stand.x = g(p[2] + (e.clientX - p[0]) / r.width); F.stand.y = g(p[3] + (e.clientY - p[1]) / r.height); F.vuil = true; verf(); };
    kader.onpointerup = kader.onpointercancel = () => { p = null; };
  } else { v.innerHTML = (i.fotoId ? `<div class="kader" style="cursor:default">${beeld(i, '', 'groot')}</div><button type="button" class="knop" data-act="f-pasaan">Foto aanpassen of uitknippen</button>` : '') + kies; beelden(v); }
}
async function nieuweFoto(blob, knip = true) {
  const f = F; if (!f) return; f.vuil = true;
  try { f.bron = await wacht('Foto openen…', openFoto(blob)); } catch (e) { toast(foutTekst(e)); return; }
  if (F !== f) return;
  f.knip = null; f.geknipt = false; f.stand = { zoom: 1, x: 0, y: 0 };
  if (knip) await knipForm(true); else tekenForm();
}
async function knipForm(stel) {
  const f = F; if (!f.knip) {
    f.bezig = 'Achtergrond weghalen…'; tekenForm();
    try { f.knip = await knipUit(f.bron); } catch (e) { if (F === f) toast(foutTekst(e), null, null, 5000); }
    if (F !== f) return; f.bezig = '';
  }
  f.geknipt = !!f.knip; f.stand = { zoom: 1, x: 0, y: 0 };
  if (stel && !f.i.kleuren.length) { const k = hoofdkleurVan(f.knip || f.bron, !!f.knip); if (k) f.i.kleuren = [k]; }
  tekenForm();
}
function fChip(g, v) {
  const i = F.i; F.vuil = true; F.fout = F.foutBij = '';
  if (g === 'categorie') { if (i.categorie !== v) Object.assign(i, { categorie: v, soort: '', hals: '', taille: '' }); }
  else if (g === 'soort') { if (F.nieuw) F.i = metSoort(i, v); else i.soort = v; }
  else if (g === 'patroon' || g === 'pasvorm') i[g] = v;
  else if (g === 'materiaal' || g === 'hals' || g === 'taille') i[g] = i[g] === v ? '' : v;
  else if (g === 'regenbestendig' || g === 'kap') i[g] = !i[g];
  else { i[g] = i[g].includes(v) ? i[g].filter(x => x !== v) : [...i[g], v]; if (g === 'kleuren' && F.nieuw && i.soort) i.stijlen = autoStijl(i.soort, i.kleuren); }
  tekenForm(); const b = blad.querySelector(`[data-g="${g}"][data-v="${CSS.escape(v)}"]`); if (b) b.focus({ preventScroll: true });
}
async function bewaarForm() {
  const f = F; if (!f || f.bezig) return; const i = { ...f.i }, mis = (t, veld) => { f.fout = t; f.foutBij = veld; if (veld === 'gedragenVooraf') f.meer = true; tekenForm(); const e = veld ? $(`[name=${veld}]`, blad) : $('[data-g=categorie]', blad); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); } };
  if (!i.categorie) return mis('Duid eerst aan wat voor kledingstuk het is.');
  i.prijsCent = leesPrijs(f.prijs); if (Number.isNaN(i.prijsCent)) return mis('Die prijs klopt niet. Schrijf bijvoorbeeld 49,95.', 'prijs');
  const n = String(i.gedragenVooraf || 0).trim(); if (!/^\d{1,4}$/.test(n)) return mis('“Al gedragen” moet een getal zijn, bijvoorbeeld 12.', 'gedragenVooraf');
  i.gedragenVooraf = +n; i.naam = i.naam.trim() || autoNaam(i); i.merk = i.merk.trim(); /* zelfde merk, zelfde schrijfwijze: anders krijg je twee filters */ i.merk = vaakst(x => x.id !== i.id && x.merk).find(m => norm(m) === norm(i.merk)) || i.merk; i.notitie = i.notitie.trim();
  f.bezig = 'Bewaren…'; let nf = null;
  try {
    if (f.bron) { nf = await maakFoto(nieuwId(), f.geknipt ? f.knip : f.bron, f.stand, f.geknipt); i.fotoId = nf.id; }
    await put('items', i.id, i, nf);
  } catch (e) { f.bezig = ''; throw e; }
  blijvend(); toon();
  if (f.nieuw) { await dicht(true); toast(`${i.naam} hangt in je kast`); } else { isBewaard(); F = null; stopKnip(); toonStuk(i.id); }
}
const blijvend = () => { try { navigator.storage.persist().catch(() => {}); } catch { /* oudere browser */ } };

/* ---------- Meerdere foto's tegelijk ---------- */
let Q = null;
function bulk(bestanden) {
  Q = { id: nieuwId(), l: bestanden.map(b => ({ b, i: leegStuk(), klaar: false, fout: '' })), bezig: false };
  open(`${bestanden.length} foto’s`, '<div id="qkop" class="veld"></div><div id="qlijst" class="veld" style="gap:14px"></div><div class="onder"><button class="knop hoofd breed" data-act="q-bewaar"></button></div>', { vuil: () => Q && Q.l.length, sluit: () => { Q && Q.l.forEach(x => x.url && URL.revokeObjectURL(x.url)); Q = null; stopKnip(); } });
  $('#qlijst').innerHTML = Q.l.map((x, n) => `<div class="bulk" data-n="${n}"></div>`).join(''); Q.l.forEach((x, n) => qRij(n)); qKop(); verwerk(Q);
}
const qVan = n => Q && Q.l.find(x => x.n === n);
function qRij(n) {
  const x = Q.l.find(y => (y.n ?? (y.n = Q.l.indexOf(y))) === n), el = $(`.bulk[data-n="${n}"]`); if (!x || !el) return; const i = x.i, vaak = items().length >= 10 ? vaakst(x => x.soort).slice(0, 6) : [];
  el.innerHTML = `<div class="beeld t-${h(i.categorie)}${x.geknipt ? ' los' : ''}">${x.url ? `<img alt="" src="${x.url}">` : ''}${x.klaar ? '' : `<div class="bezig">${x.nu ? 'Bezig…' : 'Wacht…'}</div>`}</div><div>
    <select name="soort" autocomplete="off" data-q="soort" aria-label="Soort kledingstuk"><option value="">Wat is het?</option>${vaak.length ? `<optgroup label="Vaak in jouw kast">${vaak.map(s => `<option value="${h(s)}"${i.soort === s ? ' selected' : ''}>${h(hoofd(s))}</option>`).join('')}</optgroup>` : ''}${Object.entries(CATS).map(([c, t]) => `<optgroup label="${h(t)}">${soortenVan(c).map(s => `<option value="${h(s)}"${i.soort === s && !vaak.includes(s) ? ' selected' : ''}>${h(hoofd(s))}</option>`).join('')}<option value="cat:${c}"${i.categorie === c && !i.soort ? ' selected' : ''}>Iets anders (${h(t.toLowerCase())})</option></optgroup>`).join('')}</select>
    <select name="kleur" autocomplete="off" data-q="kleur" aria-label="Hoofdkleur"><option value="">Kleur</option>${KLEUREN.map(k => `<option${i.kleuren[0] === k.naam ? ' selected' : ''} value="${k.naam}">${hoofd(k.naam)}</option>`).join('')}</select>
    ${x.fout ? `<p class="fout">${h(x.fout)}</p>` : ''}<div class="rij">${x.los && x.gewoon ? `<button class="mini" data-act="q-wissel" data-n="${n}">${x.geknipt ? 'Gewone foto' : 'Uitgeknipt'}</button>` : ''}<button class="mini" data-act="q-weg" data-n="${n}">Overslaan</button></div></div>`;
}
function qKop() {
  if (!Q) return; const k = Q.l.filter(x => x.klaar).length, n = Q.l.filter(x => x.klaar && x.i.categorie && (x.los || x.gewoon)).length, b = $('[data-act=q-bewaar]');
  $('#qkop').innerHTML = `<p class="mut">${k < Q.l.length ? `Foto ${k + 1} van ${Q.l.length} wordt verwerkt. Duid intussen al aan wat het is.` : 'Alles is verwerkt. Duid bij elke foto aan wat het is.'}</p><div class="voort"><i style="width:${Q.l.length ? k / Q.l.length * 100 : 100}%"></i></div>`;
  b.textContent = n ? `${n} ${n === 1 ? 'stuk' : 'stuks'} bewaren` : 'Bewaren'; b.disabled = !!Q.bezig;
}
const qUrl = x => { if (x.url) URL.revokeObjectURL(x.url); const f = x.geknipt ? x.los : x.gewoon; x.url = f ? URL.createObjectURL(f.klein) : ''; };
async function verwerk(q) {
  let hulpStuk = false;
  for (const x of [...q.l]) {
    if (Q !== q) return; if (!q.l.includes(x)) continue;
    x.nu = true; qRij(x.n);
    try {
      const bron = await openFoto(x.b); let k = null;
      x.gewoon = await maakFoto(nieuwId(), bron, {}, false);
      if (!hulpStuk) try { k = await knipUit(bron); x.los = await maakFoto(nieuwId(), k, {}, true); x.geknipt = true; } catch (e) { if (/kniphulp|toestel/.test(e.message)) { hulpStuk = true; if (Q === q) toast(e.message, null, null, 6000); } else x.fout = 'Niet uitgeknipt: geen duidelijk stuk gevonden.'; }
      if (!x.i.kleuren.length) { const kl = hoofdkleurVan(k || bron, !!k); if (kl) x.i.kleuren = [kl]; }
    } catch (e) { x.fout = e.message; }
    x.b = null; x.klaar = true; x.nu = false; if (Q !== q) return; if (q.l.includes(x)) { qUrl(x); qRij(x.n); } qKop();
  }
}
async function qBewaar() {
  const q = Q, klaar = q.l.filter(x => x.klaar && x.i.categorie && (x.los || x.gewoon)); if (q.bezig) return;
  /* de knop blijft bruikbaar en zegt zelf wat er nog ontbreekt */
  if (!klaar.length) { const x = q.l.find(x => !x.i.categorie), s = x && $(`.bulk[data-n="${x.n}"] select`); if (s) { s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'center' }); } return toast(x ? 'Duid eerst aan wat het is.' : 'De foto wordt nog verwerkt. Even geduld.'); }
  q.bezig = true; qKop();
  let n = 0;
  try {
    for (const x of klaar) {
      const f = x.geknipt ? x.los : x.gewoon; let i = { ...x.i, fotoId: f.id }; i.naam = autoNaam(i); i.stijlen = autoStijl(i.soort, i.kleuren);
      await put('items', i.id, i, f); n++; q.l.splice(q.l.indexOf(x), 1); if (x.url) URL.revokeObjectURL(x.url); const el = $(`.bulk[data-n="${x.n}"]`); if (el) el.remove();
    }
  } finally { q.bezig = false; blijvend(); toon(); if (Q === q) qKop(); }
  if (Q === q && !q.l.length) await dicht(true);
  toast(`${n} ${n === 1 ? 'stuk hangt' : 'stuks hangen'} in je kast`);
}

/* ---------- Filters ---------- */
function toonFilters() {
  const f = st.f, c = (g, v, t, aan, x = '') => chip(g, v, t, aan, x).replace('f-chip', 'x-chip'), m = (t, g, l, naam = hoofd, x = () => '') => groep(t, l.map(v => c(g, v, naam(v), f[g].includes(v), x(v))).join(''));
  const kl = KLEUREN.map(k => k.naam).filter(k => items().some(i => (i.kleuren || []).includes(k))), mk = [...new Set(items().map(i => i.merk).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'nl')), y = blad.open ? blad.scrollTop : 0;
  open('Filteren en sorteren', `${groep('Sorteren', [['nieuw', 'Nieuwste eerst'], ['naam', 'Naam'], ['meest', 'Meest gedragen'], ['minst', 'Langst niet gedragen'], ['kost', 'Hoogste kost per keer']].map(([k, t]) => c('sorteer', k, t, st.sorteer === k)).join(''))}
    ${groep('Status', c('was', 'schoon', 'Schoon', f.was === 'schoon') + c('was', 'wasmand', 'In de was', f.was === 'wasmand') + c('lang', '1', 'Lang niet gedragen', f.lang))}
    ${m('Seizoen', 'seizoenen', SEIZOENEN)}${m('Gelegenheid', 'gelegenheden', GELEGENHEDEN)}${m('Kleur', 'kleuren', kl, hoofd, naamKleur)}${m('Stijl', 'stijlen', Object.keys(STIJLEN), s => STIJLEN[s].naam)}${mk.length ? m('Merk', 'merken', mk, x => x) : ''}
    <div class="onder rij"><button class="knop" data-act="wis-filters">Wissen</button><button class="knop hoofd" data-act="dicht">Toon ${gefilterd().length}</button></div>`);
  blad.scrollTop = y;
}

/* ---------- Instellingen en back-up ---------- */
async function instellingen() {
  let ruimte = ''; try { const e = await navigator.storage.estimate(), vast = await navigator.storage.persisted(); ruimte = `Deze app en andere apps op hetzelfde adres gebruiken samen ${(e.usage / 1048576).toLocaleString('nl-BE', { maximumFractionDigits: 1 })} MB. ${vast ? 'Android ruimt je kast niet vanzelf op.' : 'Zet de app op je startscherm, zodat Android je kast niet vanzelf opruimt.'}`; } catch { /* niet beschikbaar */ }
  const ap = S.settings.app || {}, b = ap.backup, w = S.settings.weer || {}, stijl = ((S.settings.profiel || {}).stijlen || []).filter(k => STIJLEN[k]).map(k => STIJLEN[k].naam).join(', ');
  const rij = (act, i, t, u) => `<button data-act="${act}">${ic(i)}<span><b>${t}</b><small>${h(u)}</small></span>${ic('rechts')}</button>`, schakel = (act, aan, t, u) => `<button role="switch" aria-checked="${aan}" data-act="${act}"><span><b>${t}</b><small>${u}</small></span><i class="schuif" aria-hidden="true"></i></button>`;
  open('Instellingen', `<div class="rijen">${rij('mini-jij', 'mij', 'Mijn Mini-Jij', (S.settings.avatar || {}).naam || 'Naam, kapsel en gezicht')}${rij('stijl', 'hart', 'Mijn stijl', stijl || 'Nog niet gekozen')}${rij('plaats', 'wolk', 'Plaats voor het weer', w.plaats ? w.plaats.naam : 'Nog niet gekozen')}</div><section class="veld"><h3>Back-up</h3><p class="mut">Eén bestand met al je kledingstukken en foto’s. ${b ? `Laatste back-up: ${datum(vandaag(new Date(b)))}.` : 'Je maakte nog geen back-up.'}</p><button class="knop hoofd" data-act="backup">Back-up maken</button><button class="knop" data-act="terug">Back-up terugzetten</button><p class="mut klein">Bewaar het bestand ook buiten je telefoon, bijvoorbeeld in Google Drive.</p></section><div class="rijen">${kanTrillen() ? schakel('zet-tril', ap.tril !== false, 'Trillen', 'Een zachte tik bij het kiezen en vastzetten') : ''}${schakel('zet-rustig', !!ap.rustig, 'Minder beweging', 'Mini-Jij, het weer en de knoppen staan stil')}</div><section class="veld"><h3>Opslag</h3><p class="mut">${ruimte}</p></section><section class="veld"><h3>Privacy</h3><p class="mut">Je foto’s en gegevens blijven op dit toestel. Ook het uitknippen en de stylist werken hier. Enkel voor het weer gaat je afgeronde plaats naar Open-Meteo, en bij een reis ook je reisdata.</p></section>`);
}
let bkBezig = false;
async function backup() {
  if (bkBezig) return; bkBezig = true;
  try {
    const z = await wacht('Back-up maken…', maakBackup()), a = document.createElement('a'); a.href = URL.createObjectURL(z); a.download = `mijn-kast-${vandaag()}.zip`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    await put('settings', 'app', { ...(S.settings.app || {}), backup: Date.now() }); try { toon(); } catch (e) { noodscherm(e); } toast('Back-up gemaakt. Kijk even of hij bij je downloads staat.', null, null, 5000);
  } finally { bkBezig = false; }
}
async function terugzetten(bestand) {
  const b = await wacht('Back-up nakijken…', leesBackup(bestand)), n = items().length;
  open('Back-up terugzetten', `<p>Deze back-up${b.gemaakt && !isNaN(Date.parse(b.gemaakt)) ? ` van ${datum(vandaag(new Date(b.gemaakt)))}` : ''} bevat <b>${b.aantal}</b> kledingstukken.</p>${b.weg ? `<p>${b.weg === 1 ? 'Eén onderdeel is beschadigd en wordt' : `${b.weg} onderdelen zijn beschadigd en worden`} overgeslagen.</p>` : ''}<button class="knop hoofd" id="bk1">${n ? 'Samenvoegen met mijn kast' : 'Terugzetten'}</button>${n ? '<p class="mut klein">Bij dubbels blijft de laatst gewijzigde versie over.</p><button class="knop rood" id="bk2">Alles vervangen</button>' : ''}`);
  const doe = v => veilig(async () => { if (v && !await vraag('Alles vervangen?', `De ${n} kledingstukken die nu in je kast hangen, verdwijnen. Dit kan je niet ongedaan maken.`, 'Vervangen')) return; await wacht('Back-up terugzetten…', zetTerug(b.docs, b.fotos, v)); urls.forEach(u => URL.revokeObjectURL(u.url)); urls.clear(); blijvend(); toon(); await dicht(true); toast('Je back-up is teruggezet'); });
  $('#bk1').onclick = doe(false); if ($('#bk2')) $('#bk2').onclick = doe(true);
}

/* ---------- Bestanden kiezen ---------- */
function kiesBestand(o, fn) {
  const i = document.createElement('input'); i.type = 'file'; Object.assign(i, o); if (o.camera) i.setAttribute('capture', o.camera === 'user' ? 'user' : 'environment');
  i.style.display = 'none'; document.body.append(i); i.onchange = () => { const l = [...i.files]; i.remove(); if (l.length) veilig(fn)(l); }; i.oncancel = () => i.remove(); i.click();
}
const gekozen = l => { if (l.length === 1) formulier(null, l[0]); else { if (l.length > 40) toast('Per keer 40 foto’s: de eerste 40 worden verwerkt', null, null, 5000); bulk(l.slice(0, 40)); } };

/* ---------- Acties ---------- */
const wijzig = async (id, w) => put('items', id, { ...S.items[id], ...w });
const A = {
  herlaad: () => location.reload(),
  dichtheid: async (d, b) => { const aan = !klein(); await put('settings', 'app', { ...(S.settings.app || {}), klein: aan }); b.setAttribute('aria-pressed', aan); b.innerHTML = ic(aan ? 'vakken2' : 'vakken3'); tril('tik'); rooster(); naarBegin(); },
  'zet-rustig': async (d, b) => { const aan = !(S.settings.app || {}).rustig; await put('settings', 'app', { ...(S.settings.app || {}), rustig: aan }); b.setAttribute('aria-checked', aan); toon(); },
  'zet-tril': async (d, b) => { const aan = (S.settings.app || {}).tril === false; await put('settings', 'app', { ...(S.settings.app || {}), tril: aan }); b.setAttribute('aria-checked', aan); tril('vast'); },
  ...aLooks, ...aVandaag, ...aBeste, ...aAdvies, ...aVorm, ...aStudio, ...aInzicht, ...aMij, ...aInspo, ...aProfiel, ...aPak, ...aBoek, ...aStapel,
  'selfie-foto': d => kiesBestand({ accept: 'image/*', camera: d.camera ? 'user' : '' }, l => nieuweSelfie(l[0])),
  'kl-foto': d => kiesBestand({ accept: 'image/*', camera: d.camera ? 'user' : '' }, l => kleurFoto(l[0])),
  'probeer-regel': async d => { probeerRegel(d.v); await dicht(true); A.tab({ v: 'vandaag' }); const e = $('[data-la=stylist]', scherm); if (e) { e.open = true; e.scrollIntoView({ block: 'start' }); const b = $('[data-act=regel][aria-pressed=true]', e); if (b) b.parentElement.scrollLeft = b.offsetLeft - b.parentElement.offsetLeft - 16; } },
  'naar-inzichten': async () => { if (blad.open) await dicht(true); st.deel = 'inzichten'; A.tab({ v: 'kast' }); scrollTo(0, 0); },
  'naar-slot': async () => { naarSlot(); if (blad.open) await dicht(true); A.tab({ v: 'outfits' }); }, 'naar-vandaag': async () => { await dicht(true); A.tab({ v: 'vandaag' }); },
  fav: async d => { const aan = !S.items[d.id].favoriet; await wijzig(d.id, { favoriet: aan }); document.querySelectorAll(`.fav[data-id="${CSS.escape(d.id)}"]`).forEach(b => b.setAttribute('aria-pressed', aan)); const c = $('.cats', scherm); if (c) { const x = c.scrollLeft; c.innerHTML = catKnoppen(); beelden(c); c.scrollLeft = x; } if (st.cat === 'fav' && !aan) rooster(); },
  verberg: async d => { const v = !S.items[d.id].verborgen; await wijzig(d.id, { verborgen: v }); const y = scrollY; toon(); scrollTo(0, y); toonStuk(d.id); toast(v ? 'De stylist stelt dit niet meer voor' : 'De stylist mag dit weer voorstellen'); },
  'in-foto': () => kiesBestand({ accept: 'image/*' }, l => nieuweInspo(l[0])),
  pas: async d => { pasAan(d.ids.split(','), d.dag); if (blad.open) await dicht(true); A.tab({ v: 'vandaag' }); },
  'hart-studio': d => wisselLook(d.ids.split(',')),
  'naar-studio': async d => { naarStudio(d.ids.split(',')); await dicht(true); A.tab({ v: 'outfits' }); },
  deel: d => { st.deel = d.v; toon(); },
  'i-toon': d => { st.deel = 'kleren'; st.cat = ''; st.zoek = ''; st.f = { ...leegFilter(), kleuren: kleurenVan(d.v) }; toon(); scrollTo(0, 0); },
  tab: d => { const nieuw = tab !== d.v; tab = d.v; if (nieuw) tril('tik'); toon(); scrollTo(0, nieuw ? plekOp[location.hash] || 0 : 0); },
  cat: d => { st.cat = d.v; scherm.querySelectorAll('[data-act=cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st.cat)); rooster(); },
  open: (d, b) => openVanuit($('.beeld', b), `.stuk[data-id="${CSS.escape(d.id)}"] .beeld, .stickers [data-id="${CSS.escape(d.id)}"] .beeld`, () => toonStuk(d.id)), dicht: () => dicht(), filters: toonFilters, instellingen, backup,
  terug: () => kiesBestand({ accept: '.zip,application/zip' }, l => terugzetten(l[0])),
  nieuw: () => open('Toevoegen', `<button class="knop hoofd" data-act="n-kies">${ic('beeld')}Foto’s kiezen</button><button class="knop" data-act="n-camera">${ic('camera')}Foto nemen</button><button class="knop" data-act="n-zonder">${ic('pen')}Zonder foto</button><p class="mut klein">Je kan tot 40 foto’s tegelijk kiezen. De eerste keer laadt de app de uitkniphulp (ongeveer 8 MB), daarna werkt die ook offline.</p>`),
  'n-kies': () => kiesBestand({ accept: 'image/*', multiple: true }, gekozen), 'n-camera': () => kiesBestand({ accept: 'image/*', camera: true }, gekozen), 'n-zonder': () => formulier(),
  'f-kies': () => kiesBestand({ accept: 'image/*' }, l => nieuweFoto(l[0])), 'f-camera': () => kiesBestand({ accept: 'image/*', camera: true }, l => nieuweFoto(l[0])),
  'f-pasaan': async () => { const f = await foto(F.i.fotoId); if (!f) return toast('Deze foto vind ik niet meer.'); if (f.uitgeknipt) { F.bron = await openFoto(f.groot); F.knip = await doorzichtig(f.groot); F.geknipt = true; F.stand = { zoom: 1 / .9, x: 0, y: 0 }; F.vuil = true; tekenForm(); } else await nieuweFoto(f.groot, true); },
  'f-knip': async d => { F.vuil = true; if (d.v) return knipForm(); F.geknipt = false; F.stand = { zoom: 1, x: 0, y: 0 }; tekenForm(); },
  'f-chip': d => fChip(d.g, d.v),
  'x-chip': d => { const f = st.f, g = d.g, v = d.v; if (g === 'sorteer') st.sorteer = v; else if (g === 'was') f.was = f.was === v ? '' : v; else if (g === 'lang') f.lang = !f.lang; else f[g] = f[g].includes(v) ? f[g].filter(x => x !== v) : [...f[g], v]; toon(); toonFilters(); },
  'filter-weg': d => { const f = st.f, g = d.g; if (g === 'was') f.was = ''; else if (g === 'lang') f.lang = false; else f[g] = f[g].filter(x => x !== d.v); toon(); const n = $('.actief button', scherm) || $('[data-act=filters]', scherm); if (n) n.focus({ preventScroll: true }); },
  'wis-filters': () => { st.f = leegFilter(); st.zoek = ''; toon(); if (blad.open) toonFilters(); },
  draag: d => draag(d.id), bewerk: d => formulier(S.items[d.id]),
  was: async d => { const w = S.items[d.id].was === 'wasmand'; await wijzig(d.id, { was: w ? 'schoon' : 'wasmand' }); toon(); toonStuk(d.id); },
  gewassen: async () => { const l = items().filter(i => i.was === 'wasmand' && !i.gearchiveerd), zet = w => putAlle('items', l.filter(i => S.items[i.id]).map(i => [i.id, { ...S.items[i.id], was: w }])); await zet('schoon'); st.f.was = ''; toon(); toast(`${l.length} ${l.length === 1 ? 'stuk' : 'stuks'} weer schoon`, 'Ongedaan maken', veilig(async () => { await zet('wasmand'); toon(); })); },
  archief: async d => { const a = !S.items[d.id].gearchiveerd; await wijzig(d.id, { gearchiveerd: a }); toon(); await dicht(true); toast(a ? 'Naar je archief verplaatst' : 'Hangt weer in je kast', 'Ongedaan maken', veilig(async () => { await wijzig(d.id, { gearchiveerd: !a }); toon(); })); },
  weg: async d => { const i = S.items[d.id]; await del('items', d.id); toon(); await dicht(true); toast(`${i.naam} is verwijderd`, 'Ongedaan maken', veilig(async () => { await put('items', i.id, i); toon(); })); },
  'q-bewaar': qBewaar, 'q-wissel': d => { const x = qVan(+d.n); x.geknipt = !x.geknipt; qUrl(x); qRij(x.n); },
  'q-weg': d => { const x = qVan(+d.n); Q.l.splice(Q.l.indexOf(x), 1); if (x.url) URL.revokeObjectURL(x.url); $(`.bulk[data-n="${d.n}"]`).remove(); if (Q.l.length) qKop(); else dicht(true); },
};
/* een bewaarde uitgeknipte foto opnieuw openen mét doorzichtige achtergrond */
async function doorzichtig(blob) { const b = await createImageBitmap(blob), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close(); return c; }

$('.naarinhoud').onclick = e => { e.preventDefault(); scherm.focus(); };
let open1 = false;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const f = A[b.dataset.act]; if (f) knopBezig(b, veilig(f)(b.dataset, b)); });
/* iets wat nergens opgevangen werd: toch melden, in gewone taal */
addEventListener('unhandledrejection', e => { console.error(e.reason); if (open1) toast(foutTekst(e.reason), 'Oké', () => {}, 8000); });
document.addEventListener('submit', e => { e.preventDefault(); const id = e.target.id; if (id === 'form') veilig(bewaarForm)(); else if (id === 'vraagform') { $('#svraag').blur(); vraagStylist($('#svraag').value); } else if (id === 'reisform') veilig(bewaarReis)(); else if (id === 'pakform') veilig(pakSubmit)(); else if (id === 'plaatsform') veilig(zoekPlaatsen)($('#plaatsnaam').value); });
/* wie halverwege de kast zoekt, ziet meteen het eerste resultaat */
function naarBegin() { const e = $('.telrij', scherm), z = $('.zoek', scherm); if (e && z) { const y = e.getBoundingClientRect().top - z.getBoundingClientRect().bottom; if (y < 0) scrollBy(0, y); } }
/* een fout verdwijnt zodra je ze verbetert, niet pas bij het bewaren */
function veldGoed(t) {
  if (!F.fout || F.foutBij !== t.name || (t.name === 'prijs' ? Number.isNaN(leesPrijs(t.value)) : !/^\d{0,4}$/.test(t.value.trim()))) return;
  F.fout = F.foutBij = ''; t.removeAttribute('aria-invalid'); t.removeAttribute('aria-describedby'); const f = $(`#fout-${t.name}`); if (f) f.remove();
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'zoek') { st.zoek = t.value; rooster(); naarBegin(); }
  else if (F && t.form && t.form.id === 'form') { F.vuil = true; if (t.name === 'zoom') { F.stand.zoom = +t.value; F.verf(); } else if (t.name === 'prijs') F.prijs = t.value; else if (t.name) F.i[t.name] = t.value; veldGoed(t); }
});
/* een foto laten vallen op Inspo-Match (computer) */
const opInspo = e => tab === 'outfits' && inInspo() && !blad.open && e.dataTransfer && [...e.dataTransfer.types].includes('Files');
document.addEventListener('dragover', e => { if (opInspo(e)) e.preventDefault(); });
document.addEventListener('drop', e => { if (!opInspo(e)) return; e.preventDefault(); const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) veilig(nieuweInspo)(f); });
/* een foto die je vanuit een andere app deelde: de service worker legde ze even klaar */
async function gedeeld() {
  if (!new URLSearchParams(location.search).has('gedeeld')) return; history.replaceState(null, '', './#outfits/inspo'); tab = 'outfits'; naarInspo(); toon();
  const c = await caches.open('mijn-kast-gedeeld'), r = await c.match('foto'); await caches.delete('mijn-kast-gedeeld');
  if (!r) return toast('Die app deelde enkel een link. Maak een screenshot en deel die met Mijn Kast.', null, null, 7000);
  await nieuweInspo(await r.blob());
}
document.addEventListener('paste', e => { const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(f => f.type.startsWith('image/')); if (f && tab === 'outfits' && inInspo() && !blad.open) { e.preventDefault(); veilig(nieuweInspo)(f); } });
document.addEventListener('change', e => {
  const t = e.target, q = t.dataset.q; if (!q || !Q) return; const x = qVan(+t.closest('.bulk').dataset.n);
  if (q === 'kleur') x.i.kleuren = t.value ? [t.value] : [];
  else if (t.value.startsWith('cat:')) Object.assign(x.i, { categorie: t.value.slice(4), soort: '' });
  else if (t.value) x.i = metSoort(x.i, t.value); else Object.assign(x.i, { categorie: '', soort: '' });
  t.closest('.bulk').querySelector('.beeld').className = `beeld t-${x.i.categorie}${x.geknipt ? ' los' : ''}`; qKop();
});

/* ---------- Start ---------- */
let dagNu = vandaag();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (vandaag() !== dagNu) { dagNu = vandaag(); if (!blad.open) toon(); } else if (tab === 'vandaag') ververs(); });
addEventListener('resize', () => { if (tab === 'outfits' && innerWidth !== breedte && !blad.open) toon(); breedte = innerWidth; });
let breedte = innerWidth;
bijWijziging(veilig(async () => { await laad(); toon(); }));
/* loopt het tonen vast, dan blijven je gegevens staan en kan je altijd nog een back-up maken of terugzetten */
function noodscherm(e) {
  console.error(e); scherm.innerHTML = '<section class="leeg"><h2>Een deel van je kast gaat niet open</h2><p class="mut">Er is niets gewist. Heb je een back-up? Zet die dan terug.</p><button class="knop hoofd" data-act="terug">Back-up terugzetten</button><button class="knop" data-act="backup">Back-up maken</button><button class="knop" data-act="herlaad">Opnieuw proberen</button></section>';
}

try { await laad(); open1 = true; } catch (e) { console.error(e); scherm.innerHTML = '<section class="leeg"><h2>Je kast gaat niet open</h2><p class="mut">De browser geeft geen toegang tot de opslag. Gebruik je een privévenster? Open de app dan in een gewoon venster.</p></section>'; }
if (open1) try { if (location.hash) leesAdres(); toon(); stil = false; ruimFotosOp().catch(() => {}); veilig(gedeeld)(); } catch (e) { stil = false; noodscherm(e); }

if ('serviceWorker' in navigator) {
  let herlaad = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (herlaad) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(r => {
    const meld = w => { if (navigator.serviceWorker.controller) toast('Er is een nieuwe versie', 'Vernieuwen', () => { herlaad = true; w.postMessage('vernieuw'); }, 20000); };
    if (r.waiting) meld(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') meld(w); }); });
  }).catch(() => {});
}
