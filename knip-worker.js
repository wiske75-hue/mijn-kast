/* Achtergrond verwijderen op het toestel zelf (U²-Netp via ONNX Runtime), in een aparte thread zodat de app vlot blijft. */
import * as ort from './vendor/knip/ort.wasm.bundle.min.mjs';
const N = 320, G = [.485, .456, .406], A = [.229, .224, .225];
let sessie = null;
async function start() {
  const [w, m] = await Promise.all([fetch('vendor/knip/ort.wasm.gz'), fetch('vendor/knip/u2netp.onnx')]);
  if (!w.ok || !m.ok) throw new Error('download');
  let b = new Uint8Array(await w.arrayBuffer());
  /* sommige servers pakken .gz zelf al uit */
  if (b[0] === 0x1f && b[1] === 0x8b) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = b;
  return ort.InferenceSession.create(new Uint8Array(await m.arrayBuffer()), { executionProviders: ['wasm'] });
}
/* invoer: ImageData van 320×320; uitvoer: masker van 320×320 met waarden 0–255 */
self.onmessage = async ({ data: { nr, pixels } }) => {
  try {
    sessie = sessie || start().catch(e => { sessie = null; throw e; });
    const s = await sessie, x = new Float32Array(3 * N * N);
    let mx = 1; for (let i = 0; i < pixels.length; i++) if (i % 4 < 3 && pixels[i] > mx) mx = pixels[i];
    for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) x[c * N * N + i] = (pixels[i * 4 + c] / mx - G[c]) / A[c];
    const uit = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }))[s.outputNames[0]].data;
    let lo = Infinity, hi = -Infinity; for (const v of uit) { if (v < lo) lo = v; if (v > hi) hi = v; }
    const masker = new Uint8ClampedArray(N * N); let som = 0;
    for (let i = 0; i < N * N; i++) { const v = (uit[i] - lo) / (hi - lo || 1); masker[i] = v * 255; som += v > .5; }
    self.postMessage({ nr, masker, deel: som / (N * N), zeker: hi }, [masker.buffer]);
  } catch (e) { self.postMessage({ nr, fout: String(e && e.message || e) }); }
};
