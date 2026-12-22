/* Weer via Open-Meteo (gratis, zonder sleutel). Enkel je afgeronde plaats gaat daarheen. */
const VELD = 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max';
async function haal(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error('Het weer is even niet bereikbaar.');
  return r.json();
}
export const rond = x => Math.round(x * 10) / 10; // ongeveer 10 km nauwkeurig
export async function zoekPlaats(naam) {
  const j = await haal(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=nl&format=json&name=${encodeURIComponent(naam)}`);
  return (j.results || []).map(p => ({ naam: p.name, uitleg: [p.admin2 || p.admin1, p.country].filter(Boolean).join(', '), lat: rond(p.latitude), lon: rond(p.longitude) }));
}
export async function haalWeer({ lat, lon }) {
  return leesWeer(await haal(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=${VELD}&timezone=auto&forecast_days=7`));
}
/* Weer voor een reis: de voorspelling als ze er al is, anders wat het daar vorig jaar rond die dagen was */
const k2n = k => Date.parse(k + 'T00:00:00Z') / 864e5, n2k = n => new Date(n * 864e5).toISOString().slice(0, 10);
export async function haalReisWeer({ lat, lon }, van, tot, nu) {
  const a = Math.max(k2n(van), k2n(nu)), grens = k2n(nu) + 15, dagen = {}, q = `latitude=${lat}&longitude=${lon}&timezone=auto`; let fout = null, ok = false;
  await Promise.all([
    a <= grens && a <= k2n(tot) && haal(`https://api.open-meteo.com/v1/forecast?${q}&daily=${VELD}&start_date=${n2k(a)}&end_date=${n2k(Math.min(k2n(tot), grens))}`).then(j => { ok = true; for (const [k, w] of Object.entries(leesWeer(j).dagen)) dagen[k] = { ...w, bron: 'verwacht' }; }).catch(e => { fout = e; }),
    k2n(tot) > grens && (async () => {
      let terug = 365; while (k2n(tot) + 3 - terug > k2n(nu) - 10) terug += 365;
      const j = await haal(`https://archive-api.open-meteo.com/v1/archive?${q}&daily=${VELD.replace('precipitation_probability_max,', '')}&start_date=${n2k(k2n(van) - 3 - terug)}&end_date=${n2k(k2n(tot) + 3 - terug)}`), t = typisch(j, van, tot, terug);
      ok = true; for (const k in t) if (k2n(k) > grens) dagen[k] = t[k];
    })().catch(e => { fout = e; }),
  ]);
  if (!ok) throw fout || new Error('Het weer is even niet bereikbaar.');
  return { op: Date.now(), dagen };
}
/* per dag het gemiddelde van de week errond, één of meer jaren terug */
export function typisch(j, van, tot, terug) {
  const d = Object.entries(leesWeer(j).dagen).map(([k, w]) => ({ ...w, n: k2n(k) })), uit = {};
  for (let n = k2n(van); n <= k2n(tot); n++) {
    const l = d.filter(w => Math.abs(w.n - (n - terug)) <= 3); if (!l.length) continue;
    const g = f => Math.round(l.reduce((a, w) => a + w[f], 0) / l.length), nat = l.filter(w => w.mm >= 1).length / l.length, sneeuw = l.filter(w => w.sneeuw).length / l.length > .5;
    uit[n2k(n)] = { max: g('max'), min: g('min'), voelt: g('voelt'), wind: g('wind'), vlagen: g('vlagen'), mm: g('mm'), regen: Math.round(nat * 100), sneeuw, code: sneeuw ? 73 : nat > .5 ? 61 : [...l].map(w => Math.min(3, w.code)).sort((a, b) => a - b)[Math.floor(l.length / 2)], bron: 'typisch' };
  }
  return uit;
}
export function leesWeer(j) {
  const d = j.daily, n = (k, i, x = 0) => { const v = d[k] && d[k][i]; return Number.isFinite(v) ? Math.round(v) : x; };
  if (!d || !Array.isArray(d.time)) throw new Error('Het weer is even niet bereikbaar.');
  const dagen = {};
  d.time.forEach((t, i) => {
    if (!Number.isFinite(d.temperature_2m_max[i])) return;
    const max = n('temperature_2m_max', i), min = n('temperature_2m_min', i), code = n('weather_code', i, 3);
    /* overdag ben je buiten: het warmste deel weegt zwaarder dan de nacht */
    const voelt = Math.round(n('apparent_temperature_max', i, max) * .7 + n('apparent_temperature_min', i, min) * .3);
    dagen[t] = { max, min, voelt, code, regen: n('precipitation_probability_max', i), mm: n('precipitation_sum', i), wind: n('wind_speed_10m_max', i), vlagen: n('wind_gusts_10m_max', i), sneeuw: (code >= 71 && code <= 77) || code === 85 || code === 86 };
  });
  return { op: Date.now(), nu: j.current && Number.isFinite(j.current.temperature_2m) ? Math.round(j.current.temperature_2m) : null, dagen };
}
export function soortWeer(c) {
  if (c <= 1) return ['zon', 'Zonnig']; if (c === 2) return ['wolk', 'Half bewolkt']; if (c === 3) return ['wolk', 'Bewolkt'];
  if (c <= 48) return ['mist', 'Mistig']; if (c <= 57) return ['regen', 'Motregen']; if (c <= 67) return ['regen', 'Regen']; if (c <= 77) return ['sneeuw', 'Sneeuw'];
  if (c <= 82) return ['regen', 'Buien']; if (c <= 86) return ['sneeuw', 'Sneeuwbuien']; return ['onweer', 'Onweer'];
}
/* Laagjesadvies in één à twee zinnen */
export function advies(w) {
  const t = w.voelt, uit = [];
  uit.push(t < 3 ? 'Warm inpakken: trui, dikke jas en sjaal.' : t < 9 ? 'Een warme trui en een stevige jas.' : t < 14 ? 'Laagjes: een trui of cardigan met een jas erover.' : t < 18 ? 'Een licht laagje en een dunne jas volstaan.' : t < 23 ? 'Lichte kledij, met een laagje voor ’s avonds.' : 'Luchtig en licht, het wordt warm.');
  if (w.sneeuw) uit.push('Sneeuw op komst: kies schoenen met grip.');
  else if (w.regen > 40) uit.push(w.vlagen >= 50 ? `${w.regen}% kans op regen en stevige wind: een jas met kap werkt beter dan een paraplu. Geen suède schoenen.` : `${w.regen}% kans op regen: neem een jas met kap of een paraplu, en laat suède schoenen thuis.`);
  else if (w.vlagen >= 50) uit.push(`Windstoten tot ${w.vlagen} km/u: een winddichte jas is geen luxe.`);
  if (w.max - w.min >= 9 && t >= 9 && uit.length < 2) uit.push(`Van ${w.min}° naar ${w.max}°: zorg dat je iets kan uitdoen.`);
  return uit.join(' ');
}
/* Wat Mini-Jij erbij neemt */
export function weerSpul(w) {
  if (!w) return {};
  const nat = w.regen > 40 && !w.sneeuw, storm = w.vlagen >= 50, zon = !nat && !w.sneeuw && w.code <= 1;
  return { plu: nat && !storm, kap: nat && storm, muts: !!w.sneeuw, sjaal: w.voelt < 8, bril: zon, wind: w.vlagen >= 38, koud: w.voelt < 2, heet: w.voelt >= 26 };
}
export const kortAdvies = s => s.plu && s.wind ? 'Hou je paraplu goed vast!' : s.plu ? 'Neem je paraplu mee!' : s.kap ? 'Kap op, te veel wind voor een paraplu!' : s.muts ? 'Sneeuw! Warm inpakken.' : s.koud ? 'Brr, ijskoud! Pak je goed in.' : s.heet ? 'Pfff, warm! Hou het luchtig.' : s.sjaal && s.bril ? 'Koud maar zonnig!' : s.sjaal ? 'Brr, sjaal om!' : s.wind ? 'Hou je haar vast, het waait!' : s.bril ? 'Zonnebril op!' : 'Fijn outfitweer!';
