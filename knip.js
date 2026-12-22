/* Koppelt de knip-worker aan foto's: geeft een doek terug waarop enkel het kledingstuk staat. */
let w = null, nr = 0; const wacht = new Map();
function vraag(pixels) {
  if (!w) {
    w = new Worker('knip-worker.js', { type: 'module' });
    w.onmessage = ({ data }) => { const p = wacht.get(data.nr); wacht.delete(data.nr); if (p) data.fout ? p[1](new Error(data.fout)) : p[0](data); };
    w.onerror = () => { wacht.forEach(p => p[1](new Error('worker'))); wacht.clear(); w.terminate(); w = null; };
  }
  return new Promise((res, rej) => { wacht.set(++nr, [res, rej]); w.postMessage({ nr, pixels }, [pixels.buffer]); });
}
export function stopKnip() { if (w && !wacht.size) { w.terminate(); w = null; } }
/* waar staat het onderwerp? Een vlak van 320 × 320, over de hele foto uitgerekt */
export async function masker(bron) {
  const N = 320, k = document.createElement('canvas'); k.width = k.height = N;
  const g = k.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(bron, 0, 0, N, N);
  let r;
  try { r = await vraag(g.getImageData(0, 0, N, N).data); }
  catch (e) { throw new Error(!navigator.onLine || /fetch|download/i.test(e.message) ? 'De uitkniphulp kon niet geladen worden. De eerste keer heb je internet nodig (ongeveer 8 MB).' : 'Uitknippen lukte niet op dit toestel.'); }
  if (r.deel < .02 || r.deel > .97) throw new Error('Ik vind geen duidelijk kledingstuk op deze foto.');
  /* masker iets harder maken: weg met de waas, zachte rand behouden */
  const md = new ImageData(N, N); for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(1, (r.masker[i] / 255 - .25) / .5)); md.data[i * 4 + 3] = v * v * (3 - 2 * v) * 255; }
  g.putImageData(md, 0, 0);
  return { N, k, md };
}
export async function knipUit(bron) {
  const { N, k, md } = await masker(bron);
  const c = document.createElement('canvas'); c.width = bron.width; c.height = bron.height; const d = c.getContext('2d');
  d.imageSmoothingQuality = 'high'; d.drawImage(k, 0, 0, c.width, c.height); d.globalCompositeOperation = 'source-in'; d.drawImage(bron, 0, 0);
  /* bijsnijden rond het stuk */
  let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (md.data[(y * N + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const fx = c.width / N, fy = c.height / N, u = document.createElement('canvas');
  u.width = Math.max(1, Math.round((x1 - x0 + 1) * fx)); u.height = Math.max(1, Math.round((y1 - y0 + 1) * fy));
  u.getContext('2d').drawImage(c, -x0 * fx, -y0 * fy);
  return u;
}
