// Bakken og vannet: gress, grus, stein, veier, det fjerne kartet og vannflaten i ett materiale, regnet som M_Tomt i Unreal.
import * as T from "three"; import { tekstur, VERDEN, NORMALKODE } from "./flater.js";
export const tid = { value: 0 };
export function lagBakke(o) {
  const tom = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); tom.needsUpdate = true;
  const u = { gressK: { value: tekstur("Jordgress_C") }, gressN: { value: tekstur("Jordgress_N", false) }, grusK: { value: tekstur("Grus_C") }, grusN: { value: tekstur("Grus_N", false) }, steinK: { value: tekstur("Stein_C") }, steinN: { value: tekstur("Stein_N", false) }, boelger: { value: tekstur("Boelger_N", false) },
    maske: { value: o.maske || tom }, harMaske: { value: o.maske ? 1 : 0 }, fin: { value: o.fin || tom }, grov: { value: o.grov || tom }, finV: { value: o.finV || tom }, grovV: { value: o.grovV || tom }, harKart: { value: o.fin ? 1 : 0 }, hele: { value: o.hele ? 1 : 0 },
    plass: { value: new T.Vector4(...(o.plass || [0, 0, 0, 0])) }, tid, dypt: { value: new T.Color(.0055, .0150, .0185) }, fotoA: { value: new T.Vector4() }, fotoB: { value: new T.Vector4() } };
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 1, metalness: 0 }); mat.userData.u = u; if (o.foto) { const t = new T.DataArrayTexture(new Uint8Array(8), 1, 1, 2); t.needsUpdate = true; u.foto = { value: t }; }
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VERDEN.v + "uniform float hele; attribute vec4 farge; attribute vec2 stroem; varying vec4 vF; varying vec2 vS;\n" + s.vertexShader.replace("#include <project_vertex>", VERDEN.v2 + "\nvF = hele > 0.5 ? vec4(1.0) : farge; vS = stroem;\n#include <project_vertex>");
    s.fragmentShader = VERDEN.f + NORMALKODE + `
uniform sampler2D gressK, gressN, grusK, grusN, steinK, steinN, boelger, maske, fin, grov, finV, grovV; uniform float harMaske, harKart, hele, tid; uniform vec4 plass; uniform vec3 dypt; varying vec4 vF; varying vec2 vS;
${o.foto ? "uniform highp sampler2DArray foto; uniform vec4 fotoA, fotoB;" : ""} // begge bildene i ett, for det er bare plass til 16. A og B: midten i kartet, siden i meter og hvor mye det synes
vec3 bn; float tort, land0; vec2 M; float vei;
vec3 boelge(vec2 p, vec2 F, float O) {
  vec2 sum = vec2(0.0); float fart = length(F), f0 = fract(tid * 0.2), f1 = fract(f0 + 0.5), w = abs(1.0 - 2.0 * f0); vec2 dx = dFdx(p), dy = dFdy(p);
  vec4 L[4]; L[0] = vec4(23.0, 0.90, 0.35, 0.36); L[1] = vec4(8.3, 0.35, 0.42, 0.66); L[2] = vec4(3.1, -0.45, 0.30, 0.75); L[3] = vec4(1.27, 1.30, 0.20, 0.50);
  for (int i = 0; i < 4; i++) { vec2 a = vec2(cos(L[i].y), sin(L[i].y)), b = vec2(-a.y, a.x); float s = 1.0 / L[i].x; vec2 q = p - a * tid * L[i].z, q0 = q - F * (f0 - 0.5) * 5.0, q1 = q - F * (f1 - 0.5) * 5.0 + 3.7; vec2 gx = vec2(dot(dx, a), dot(dx, b)) * s, gy = vec2(dot(dy, a), dot(dy, b)) * s;
    vec2 n = textureGrad(boelger, vec2(dot(q0, a), dot(q0, b)) * s, gx, gy).xy * 2.0 - 1.0; if (fart > 0.02) n = mix(n, textureGrad(boelger, vec2(dot(q1, a), dot(q1, b)) * s, gx, gy).xy * 2.0 - 1.0, w); sum += (a * n.x + b * n.y) * L[i].w; }
  float vind = mix(0.35, 1.25, smoothstep(0.03, 0.15, texture2D(gressK, vec2(p.x * 0.6 + p.y * 0.8, p.y * 0.6 - p.x * 0.8) / 430.0).g));
  return normalize(vec3(sum * 0.55 * mix(vind, 0.8, min(fart * 3.0, 1.0)) * mix(0.35, 1.0, smoothstep(0.05, 1.5, -O)), 1.0));
}
` + s.fragmentShader
      .replace("#include <map_fragment>", `
vec3 N0 = normalize(vWN); float D = length(vViewPosition); vec2 p = vWP.xz; vec2 q = p - plass.xz; vec2 K = vec2(cos(plass.w) * q.x + sin(plass.w) * q.y, cos(plass.w) * q.y - sin(plass.w) * q.x);
float ut = harKart * smoothstep(380.0, 500.0, max(abs(K.x), abs(K.y))); vec4 kart = vec4(0.0);
if (harKart > 0.5) { float r = max(abs(K.x), abs(K.y)), g = smoothstep(0.44, 0.49, r / 10240.0); vec2 a = K / 10240.0 + 0.5, b = K / 40960.0 + 0.5; vec3 c = mix(texture2D(fin, a).rgb, texture2D(grov, b).rgb, g); kart = vec4(c * c * 0.40, smoothstep(0.35, 0.65, mix(texture2D(finV, a).r, texture2D(grovV, b).r, g))); }
float O = mix(vF.b * 7.0 - 6.0, mix(1.0, -6.0, kart.a), ut); O -= (1.0 - smoothstep(0.05, 0.35, abs(O))) * 0.028 * (sin(tid * 0.85 + dot(p, vec2(0.31, 0.23))) + 0.5 * sin(tid * 1.45 + dot(p, vec2(-0.52, 0.41)))) * (1.0 - ut);
tort = mix(smoothstep(-0.02, 0.02, O), 1.0 - kart.a, ut);
M = vec2(max(smoothstep(0.45, 0.6, abs(N0.y)), 1.0 - vF.r), 1.0 - vF.g);
bn = boelge(p, vS, O); float dd = clamp(-O, 0.0, 6.0) * (1.0 - tort); vec3 V = normalize(cameraPosition - vWP), br = refract(-V, normalize(vec3(bn.x, 1.0, bn.y) * vec3(1.0, bn.z, 1.0)), 0.75); vec2 pb = p + br.xz / max(-br.y, 0.25) * min(dd, 2.5); float gang = dd * (1.0 / max(-br.y, 0.25) + 1.0);
vec3 G = texture2D(gressK, pb / 3.0).rgb, R = texture2D(grusK, pb / 1.2).rgb, S = texture2D(steinK, abs(N0.x) > abs(N0.z) ? vec2(vWP.z, -vWP.y) / 2.4 : vec2(vWP.x, -vWP.y) / 2.4).rgb;
vec3 B = texture2D(gressK, vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8) / 37.0).rgb, C = texture2D(gressK, vec2(p.x * 0.6 + p.y * 0.8, p.y * 0.6 - p.x * 0.8) / 310.0).rgb;
vec2 ve = vec2(0.0); if (harMaske > 0.5 && hele < 0.5) { vec2 uv = K / 1024.0 + 0.5, inne = step(abs(uv - 0.5), vec2(0.499)); vec2 d = texture2D(maske, uv).rg * 8.0 - 4.0; float w = 0.05 + D * 0.002, ru = (R.g - 0.5) * 0.5; ve = vec2(smoothstep(-w, w, d.x + ru * 0.15), max(smoothstep(-w - 0.12, w + 0.12, d.y + ru), smoothstep(-0.5 - w, -0.3 + w, d.x + ru))) * inne.x * inne.y * vF.a; }
M = vec2(max(M.x, max(ve.x, ve.y)), max(M.y, ve.y)); vei = ve.x;
vec3 gress = mix(G, vec3(0.074, 0.108, 0.022), smoothstep(15.0, 120.0, D) * 0.75) * mix(0.72, 1.22, clamp((B.g - 0.05) / 0.12, 0.0, 1.0)) * mix(vec3(0.70, 0.76, 0.72), vec3(1.16, 1.14, 0.95), clamp((C.g - 0.05) / 0.12, 0.0, 1.0)) * 0.85;
vec3 land = mix(S * 0.8, mix(gress, R, M.y), M.x), langt = kart.rgb * mix(0.8, 1.2, min(B.g * 5.0, 1.0)) * mix(0.75, 1.25, min(C.g * 5.0, 1.0)); float W = max(ut, 0.25 * harKart);
land = mix(land, langt, W * (1.0 - M.y) * mix(M.x, 1.0, ut));
vec3 asf = mix(vec3(0.052, 0.053, 0.055), vec3(0.074, 0.074, 0.075), min(R.g * 1.6, 1.0)) * mix(0.85, 1.12, min(B.g * 4.0, 1.0)); vec3 bakke = mix(land, asf, ve.x); land0 = M.x * (1.0 - M.y) * (1.0 - ve.x);
bakke *= mix(1.0, 0.72, land0 * (1.0 - smoothstep(2.5, 24.0, D)) * (1.0 - ut)); bakke *= mix(vec3(1.0), vec3(0.42, 0.40, 0.38), (1.0 - smoothstep(0.03, 0.42, O + (B.g - 0.08) * 1.6)) * (1.0 - ut));
if (tort < 0.999) { float d = max(-O, 0.0), t = min(C.g * 6.0, 1.0), k = min(B.g * 6.0, 1.0); vec3 bunn = R * mix(0.35, 0.75, k) * vec3(0.95, 0.92, 0.78);
  bunn = mix(bunn, vec3(0.030, 0.027, 0.009) * (0.5 + 6.0 * R.g), smoothstep(0.12, 0.35, d) * (1.0 - smoothstep(1.4, 2.6, d)) * smoothstep(0.38, 0.62, k * 0.6 + t * 0.4));
  vec3 vann = mix(dypt, bunn, exp(-vec3(0.70, 0.27, 0.29) * gang)); float kant = (1.0 - smoothstep(0.0, 0.055 + 0.03 * sin(tid * 0.8 + k * 9.0), d)) * (1.0 - ut); vann = mix(vann, vec3(0.42), kant * smoothstep(0.02, 0.10, texture2D(gressK, p / 2.3 + vec2(tid, -tid) * 0.013).g) * 0.5); bakke = mix(vann, bakke, tort); }
diffuseColor.rgb = bakke;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(0.045, 0.16, smoothstep(30.0, 900.0, D)), mix(mix(0.92, 0.82, vei), 0.38, (1.0 - smoothstep(0.03, 0.30, O)) * (1.0 - ut)), tort);")
      .replace("#include <normal_fragment_maps>", `
vec3 tg = texture2D(gressN, pb / 3.0).xyz * 2.0 - 1.0, tr = texture2D(grusN, pb / 1.2).xyz * 2.0 - 1.0, ts = texture2D(steinN, abs(N0.x) > abs(N0.z) ? vec2(vWP.z, -vWP.y) / 2.4 : vec2(vWP.x, -vWP.y) / 2.4).xyz * 2.0 - 1.0; vec3 t = mix(mix(ts, mix(tg, tr, M.y), M.x), mix(vec3(0.0, 0.0, 1.0), tr, 0.1), vei); t = mix(t, vec3(0.0, 0.0, 1.0), smoothstep(40.0, 220.0, D));
vec3 tu = vec3(1.0, 0.0, 0.0), tv = vec3(0.0, 0.0, 1.0); if (M.x < 0.5) { tv = vec3(0.0, -1.0, 0.0); if (abs(N0.x) > abs(N0.z)) tu = vec3(0.0, 0.0, 1.0); }
vec3 ln = normalize(N0 * max(t.z, 0.05) + tu * t.x + tv * t.y); normal = tilVisning(normalize(mix(vec3(bn.x, bn.z, bn.y), ln, tort)));`)
      .replace("#include <dithering_fragment>", !o.foto ? "#include <dithering_fragment>" : `#include <dithering_fragment>
if (fotoA.w > 0.0) { vec2 a = (K - fotoA.xy) / fotoA.z + 0.5, b = (K - fotoB.xy) / max(fotoB.z, 1.0) + 0.5, i = smoothstep(vec2(0.5), vec2(0.494), abs(a - 0.5)), j = smoothstep(vec2(0.5), vec2(0.485), abs(b - 0.5)); vec3 f = mix(texture(foto, vec3(a, 0.0)).rgb, texture(foto, vec3(b, 1.0)).rgb, j.x * j.y * fotoB.w); gl_FragColor.rgb = mix(gl_FragColor.rgb, f, i.x * i.y * fotoA.w); }`);
  };
  mat.customProgramCacheKey = () => "bakke" + !!o.foto; return mat;
}
/** Hoeyden og om det er gress, i et rutenett. Det er raskere enn aa lete i trekantene hver gang. */
export class Hoydekart {
  constructor(pos, tri, farge, halv = 300, rute = .5) {
    this.h = halv; this.r = rute; const n = this.n = Math.round(2 * halv / rute), z = this.z = new Float32Array(n * n).fill(-1e9), g = this.g = new Uint8Array(n * n); let mx = 0, mz = 0; this.x0 = mx - halv; this.y0 = mz - halv;
    for (let i = 0; i < tri.length; i += 3) {
      const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3, ax = (pos[a] - this.x0) / rute, ay = (pos[a + 2] - this.y0) / rute, bx = (pos[b] - this.x0) / rute, by = (pos[b + 2] - this.y0) / rute, cx = (pos[c] - this.x0) / rute, cy = (pos[c + 2] - this.y0) / rute;
      const xa = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), xb = Math.min(n - 1, Math.floor(Math.max(ax, bx, cx) - .5)), ya = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), yb = Math.min(n - 1, Math.floor(Math.max(ay, by, cy) - .5)); if (xa > xb || ya > yb) continue;
      const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (!det) continue;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const u = ((by - cy) * (x + .5 - cx) + (cx - bx) * (y + .5 - cy)) / det, v = ((cy - ay) * (x + .5 - cx) + (ax - cx) * (y + .5 - cy)) / det, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue; const j = y * n + x, h = u * pos[a + 1] + v * pos[b + 1] + w * pos[c + 1]; if (h > z[j]) { z[j] = h; const f = tri[i] * 4; g[j] = farge[f] > 200 && farge[f + 1] > 200 && farge[f + 2] > 224 ? 1 : 0; } }
    }
  }
  /** Hoeyden i et punkt, eller null utenfor. */
  ved(x, y) { const i = (x - this.x0) / this.r - .5, j = (y - this.y0) / this.r - .5, a = Math.floor(i), b = Math.floor(j), n = this.n; if (a < 0 || b < 0 || a > n - 2 || b > n - 2) return null; const u = i - a, v = j - b, k = b * n + a, q = [this.z[k], this.z[k + 1], this.z[k + n], this.z[k + n + 1]]; if (Math.min(...q) < -1e8) { const m = Math.max(...q); return m < -1e8 ? null : m; } return (q[0] * (1 - u) + q[1] * u) * (1 - v) + (q[2] * (1 - u) + q[3] * u) * v; }
  gress(x, y) { const a = Math.floor((x - this.x0) / this.r), b = Math.floor((y - this.y0) / this.r); return a >= 0 && b >= 0 && a < this.n && b < this.n && this.g[b * this.n + a] === 1; }
}
