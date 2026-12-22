/* Inspo-Match: links je inspiratiefoto, rechts jouw stukken en Mini-Jij die de look aantrekt */
import { S, put, del, foto } from './store.js';
import { SOORTEN } from './stylist.js';
import { openFoto, maakInspo, kleurenVanInspo, kleurOp } from './foto.js';
import { match, omschrijf } from './inspo.js';
import { $, h, hoofd, ic, nieuwId, scherm, items, beeld, beelden, fotoUrl, toast, veilig, app, vandaag } from './hulp.js';
import { lookVan } from './looks.js';
import { pop, metTint } from './minijij.js';

const VLOT = ['t-shirt', 'top', 'blouse', 'trui', 'blazer', 'cardigan', 'trenchcoat', 'wollen mantel', 'leren jas', 'jeans', 'wijde broek', 'geklede broek', 'korte rok', 'midirok', 'kort kleedje', 'midikleedje', 'sneakers', 'bottines', 'laarzen', 'loafers', 'handtas'];
const PAS = [['aansluitend', 'Smal'], ['recht', 'Recht'], ['ruim', 'Wijd']];
const I = { id: null, actief: -1, meer: false, doek: null, bezig: false };
const nu = () => S.inspo[I.id], alle = () => Object.values(S.inspo).sort((a, b) => b.id.localeCompare(a.id));
const bewaar = async d => { await put('inspo', d.id, d); const y = scrollY; app.toon(); scrollTo(0, y); };
const metPas = s => ['bovenstuk', 'onderstuk', 'kleedje', 'jas'].includes(SOORTEN[s].cat);
const en = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l.at(-1);

/* de foto in het geheugen, om kleuren uit te prikken */
async function doek(d) {
  if (I.doek && I.doek.id === d.fotoId) return I.doek.c;
  const f = await foto(d.fotoId); if (!f) throw new Error('Deze foto vind ik niet meer.');
  const c = await openFoto(f.groot); I.doek = { id: d.fotoId, c }; return c;
}
export async function nieuweInspo(bestand) {
  if (I.bezig) return; I.bezig = true; toast('Foto bekijken…', null, null, 15000);
  try {
    const c = await openFoto(bestand), f = await maakInspo('insp-' + nieuwId(), c), d = { id: nieuwId(), fotoId: f.id, kleuren: kleurenVanInspo(c), stukken: [], gemaakt: vandaag() };
    await put('inspo', d.id, d, f); I.id = d.id; I.actief = -1; I.meer = false; I.doek = { id: f.id, c };
    app.toon(); scrollTo(0, 0); toast('Duid nu aan welke stukken je ziet');
  } finally { I.bezig = false; }
}
export async function plak() {
  if (!navigator.clipboard || !navigator.clipboard.read) return toast('Plakken lukt niet in deze browser. Kies de foto uit je galerij.', null, null, 5000);
  let l; try { l = await navigator.clipboard.read(); } catch { return toast('Ik mag je klembord niet lezen. Kies de foto uit je galerij.', null, null, 5000); }
  for (const x of l) { const t = x.types.find(t => t.startsWith('image/')); if (t) return nieuweInspo(await x.getType(t)); }
  toast('Er staat geen foto op je klembord. Kopieer eerst de afbeelding zelf, niet de link.', null, null, 5000);
}

const start = () => `<section class="leeg inspoleeg"><div class="bubbels"><span>${ic('beeld')}</span><span>${ic('hart')}</span><span>${ic('mij')}</span></div><h2>Maak die look na</h2><p class="mut">Neem een screenshot van een outfit op Pinterest of Instagram. Ik zoek in jouw kast wat er het dichtst bij komt.</p><button class="knop hoofd groot" data-act="in-foto">${ic('beeld')}Foto kiezen</button><button class="knop" data-act="in-plak">Plakken</button><p class="mut klein">De foto blijft op je toestel.</p></section>`;
const vorige = l => l.length ? `<section class="blok"><h2>Mijn inspiratie <span class="mut">${l.length}</span></h2><div class="inspolijst">${l.map(d => `<button class="polaroid" data-act="in-open" data-id="${h(d.id)}" aria-pressed="${d.id === I.id}" aria-label="Inspiratie openen"><span class="beeld" data-foto="${h(d.fotoId)}">${ic('beeld')}</span></button>`).join('')}</div></section>` : '';

function stukRij(r, n, d) {
  const s = d.stukken[n], aan = n === I.actief, it = S.items[r.id], cat = SOORTEN[s.soort].cat;
  const status = !it ? 'Niet in je kast' : r.mist && !s.keus ? `Komt in de buurt: ${it.naam}` : it.naam;
  return `<div class="zoekstuk${aan ? ' aan' : ''}"><div class="zkop"><button data-act="in-actief" data-n="${n}" aria-expanded="${aan}"><i class="staal mini-staal" style="background:${h(s.kleur)}"></i><span><b>${h(hoofd(s.soort))}</b><small>${h(status)}</small></span>${it ? beeld(it) : `<span class="beeld gemis t-${h(cat)}">${ic(cat)}</span>`}</button></div>
    ${aan ? `<div class="zbin"><p class="klein">${s.punt ? 'Kleur niet juist? Tik opnieuw op de foto of kies een kleur.' : `<b>Tik op de foto op de ${h(s.soort)}</b>, dan neem ik precies die kleur. Of kies hier:`}</p><div class="stalen">${d.kleuren.map(([k]) => `<button class="staal" data-act="in-kleur" data-n="${n}" data-v="${h(k)}" aria-pressed="${k === s.kleur}" aria-label="Kleur ${h(k)}" style="background:${h(k)}"></button>`).join('')}</div>
      ${metPas(s.soort) ? `<div class="seg">${PAS.map(([v, t]) => `<button data-act="in-pas" data-n="${n}" data-v="${v}" aria-pressed="${s.pasvorm === v}">${t}</button>`).join('')}</div>` : ''}
      ${r.keuzes.length ? `<p class="klein"><b>Uit jouw kast</b></p><div class="keuzes">${r.keuzes.map(k => `<button data-act="in-keus" data-n="${n}" data-id="${h(k.id)}" aria-pressed="${k.id === r.id}" aria-label="${h(S.items[k.id].naam)}">${beeld(S.items[k.id], S.items[k.id].was === 'wasmand' ? 'In de was' : '')}</button>`).join('')}</div>` : '<p class="mut klein">In je kast hangt nog niets van deze soort.</p>'}
      <button class="mini" data-act="in-min" data-n="${n}">Stuk weghalen</button></div>` : ''}</div>`;
}
function gemis(m) {
  if (!m.rijen.length) return '';
  const l = m.mist.filter(r => !r.zoek.keus).map(r => omschrijf(r.zoek)), mv = l.length === 1 && !/^een /.test(l[0]);
  if (!l.length) return '<p class="gemisin vol"><b>Je hebt alles in huis!</b> Deze look hangt gewoon al in je kast.</p>';
  if (l.length === 1 && m.rijen.length > 1) return `<p class="gemisin"><b>Nog één stuk</b>${h(hoofd(l[0]))} ${mv ? 'zouden' : 'zou'} de look helemaal compleet maken.</p>`;
  return l.length === m.rijen.length ? `<p class="gemisin"><b>Dit ligt nog ver van je kast</b>Ik vind geen goede match voor ${h(en(l))}.</p>` : `<p class="gemisin"><b>Nog ${l.length} stukken</b>Je mist ${h(en(l))}.</p>`;
}
export function toonInspo(kop) {
  const l = alle(); if (I.id && !nu()) I.id = null;
  const d = nu(), oud = $('.soortrij', scherm), x0 = oud ? oud.scrollLeft : 0;
  if (!d) { scherm.innerHTML = kop + start() + vorige(l); beelden(scherm); return; }
  const m = match(d.stukken, items().map(metTint)), ids = m.itemIds, x = h(ids.join()), vast = ids.length > 1 && !!lookVan(ids), chip = s => `<button class="chip bol" data-act="in-soort" data-v="${h(s)}" aria-pressed="${d.stukken.some(q => q.soort === s)}">${ic(SOORTEN[s].cat)}${h(hoofd(s))}</button>`;
  const meer = Object.keys(SOORTEN).filter(s => !VLOT.includes(s) && SOORTEN[s].f > .5), gekozenMeer = meer.filter(s => d.stukken.some(q => q.soort === s));
  scherm.innerHTML = `${kop}<section class="slot inspo"><div class="splits"><div class="helft"><p>Inspiratie</p><div class="inspofoto"><div id="prik" role="img" aria-label="Je inspiratiefoto. Tik op een kledingstuk om de kleur over te nemen."><img id="inspobeeld" alt="">${d.stukken.map((s, n) => s.punt ? `<i class="punt${n === I.actief ? ' aan' : ''}" style="left:${s.punt[0] * 100}%;top:${s.punt[1] * 100}%;background:${h(s.kleur)}"></i>` : '').join('')}</div></div>
      <div class="kleurbalk" role="img" aria-label="Kleuren in de foto: ${h(d.kleuren.map(k => Math.round(k[1] * 100) + '%').join(', '))}">${d.kleuren.map(([k, a]) => `<i style="background:${h(k)};flex:${Math.max(.08, +a)}"></i>`).join('')}</div></div>
    <div class="helft"><p>Jouw kast</p><div class="spiegel">${pop(ids, {})}</div><p class="procent">${m.rijen.length ? `${m.procent}% match` : 'Duid stukken aan'}</p></div></div>
    <fieldset class="veld"><legend>Wat zie je op de foto?</legend><div class="chips soortrij${I.meer ? ' open' : ''}">${[...VLOT, ...gekozenMeer].map(chip).join('')}<button class="chip" data-act="in-meer" aria-expanded="${I.meer}">${I.meer ? 'Minder' : 'Meer…'}</button>${I.meer ? meer.filter(s => !gekozenMeer.includes(s)).map(chip).join('') : ''}</div></fieldset>
    ${m.rijen.length ? `<div class="zoekstukken">${m.rijen.map((r, n) => stukRij(r, n, d)).join('')}</div>${gemis(m)}` : ''}
    ${ids.length ? `<div class="rij"><button class="knop hoofd" data-act="draag-outfit" data-ids="${x}">Dit draag ik vandaag</button><button class="knop hartknop" data-act="hart" data-ids="${x}" aria-pressed="${vast}">${ic('hart')}${vast ? 'Bewaard' : 'Bewaar look'}</button></div><button class="knop" data-act="naar-studio" data-ids="${x}">Verder in de slotmachine</button>` : ''}
    <div class="rij"><button class="knop smal" data-act="in-foto">Andere foto</button><button class="knop smal" data-act="in-plak">Plakken</button><button class="knop smal rood" data-act="in-weg">Verwijderen</button></div></section>${vorige(l)}`;
  beelden(scherm); $('.soortrij', scherm).scrollLeft = x0;
  fotoUrl(d.fotoId, 'groot').then(r => { const i = $('#inspobeeld'); if (r && i && nu() === d) i.src = r.url; });
  $('#prik').onclick = veilig(async e => {
    if (!d.stukken.length) return toast('Duid eerst hieronder aan welk stuk je ziet');
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, n = I.actief < 0 ? 0 : I.actief, c = await doek(d), v = nu(); if (!v || v.id !== d.id || !v.stukken[n]) return;
    await wijzig(n, { kleur: kleurOp(c, x, y), punt: [+x.toFixed(3), +y.toFixed(3)], keus: null });
    toast(`Kleur van de ${v.stukken[n].soort} aangepast`, null, null, 1600);
  });
}
/* snelle tikken netjes na elkaar, zodat geen enkele verloren gaat */
let rij = Promise.resolve();
const beurt = f => (...a) => { const p = rij.then(() => f(...a)); rij = p.catch(() => {}); return p; };
const wijzig = beurt((n, w) => { const d = nu(); if (d && d.stukken[n]) return bewaar({ ...d, stukken: d.stukken.map((s, i) => i === n ? { ...s, ...w } : s) }); });
/* eerste gok: de grootste kleur die nog geen ander stuk kreeg */
const vrijeKleur = d => (d.kleuren.find(([k]) => !d.stukken.some(s => s.kleur === k)) || d.kleuren[0] || ['#96989b'])[0];
export const acties = {
  'in-plak': plak, 'in-open': d => { I.id = d.id; I.actief = -1; app.toon(); scrollTo(0, 0); }, 'in-meer': () => { I.meer = !I.meer; const y = scrollY; app.toon(); scrollTo(0, y); },
  'in-actief': d => { I.actief = I.actief === +d.n ? -1 : +d.n; const y = scrollY; app.toon(); scrollTo(0, y); },
  'in-soort': beurt(async ({ v }) => {
    const d = nu(); if (!d) return; const n = d.stukken.findIndex(s => s.soort === v), aan = n < 0;
    I.actief = aan ? d.stukken.length : -1;
    await bewaar({ ...d, stukken: aan ? [...d.stukken, { soort: v, pasvorm: SOORTEN[v].pas || 'recht', kleur: vrijeKleur(d), punt: null, keus: null }] : d.stukken.filter((_, i) => i !== n) });
    const b = scherm.querySelector(`[data-act=in-soort][data-v="${CSS.escape(v)}"]`); if (b) b.focus({ preventScroll: true });
  }),
  'in-kleur': d => wijzig(+d.n, { kleur: d.v, punt: null, keus: null }), 'in-pas': d => wijzig(+d.n, { pasvorm: d.v, keus: null }), 'in-keus': d => wijzig(+d.n, { keus: d.id }),
  'in-min': beurt(async d => { const v = nu(); if (!v) return; I.actief = -1; await bewaar({ ...v, stukken: v.stukken.filter((_, i) => i !== +d.n) }); }),
  'in-weg': beurt(async () => { const d = nu(); if (!d) return; await del('inspo', d.id); I.id = null; I.actief = -1; app.toon(); scrollTo(0, 0); toast('Inspiratie verwijderd', 'Ongedaan maken', veilig(async () => { await put('inspo', d.id, d); I.id = d.id; app.toon(); })); }),
};
