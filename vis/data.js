// Henter og pakker ut det visning.py har laget.
const lager = new Map(); let kilde = null, hentet = 0, venter = 0, fremdrift = () => {};
export const settKilde = (k, f) => { kilde = k; if (f) fremdrift = f; };
/** Hele innholdsfortegnelsen, og naar den sist ble endret. Tom hvis lenken er slaatt av. */
export async function lesInnhold() { return kilde.innhold(); }
export function hent(navn) {
  if (!/^[0-9a-f]{64}\.(gz|jpg|png)$/.test(navn)) return Promise.reject(new Error("ukjent fil"));
  if (!lager.has(navn)) {
    venter++; fremdrift(hentet, venter);
    const p = (async () => { for (let i = 0; ; i++) { try { const r = await fetch(kilde.fil(navn)); if (!r.ok) throw new Error(`svaret var ${r.status}`); const b = await r.arrayBuffer(); hentet++; fremdrift(hentet, venter); return b; } catch (e) { if (i === 3) throw e; await new Promise(f => setTimeout(f, 600 << i)); } } })();
    p.catch(() => lager.delete(navn)); lager.set(navn, p);
  }
  return lager.get(navn);
}
export const glem = brukt => { for (const n of lager.keys()) if (!brukt.has(n)) lager.delete(n); };
/** Tallene ligger som forskjellen fra det forrige, byte for byte, se pakk() i visning.py. */
export async function pakke(navn) {
  const s = new Blob([await hent(navn)]).stream().pipeThrough(new DecompressionStream("gzip")), d = new Uint8Array(await new Response(s).arrayBuffer()), n = new DataView(d.buffer).getUint32(0, true), ut = {};
  for (const [felt, antall, k, byte, steg, start] of JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + n)))) {
    const T = steg !== 1 ? Float32Array : felt === "maske" || felt === "farge" || felt.startsWith("vann") ? Uint8Array : Uint32Array, a = new T(antall * k);
    for (let c = 0; c < k; c++) {
      let o = 4 + n + start + c * byte * antall, v = 0;
      for (let i = 0, j = c; i < antall; i++, j += k) { let u = 0; for (let b = 0, m = 1; b < byte; b++, m *= 256) u += d[o + i + b * antall] * m; v += u & 1 ? -(u + 1) / 2 : u / 2; a[j] = v * steg; }
    }
    ut[felt] = a;
  }
  return ut;
}
