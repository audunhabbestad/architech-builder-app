// Traerne er laget her: stamme, greiner og mange smaa kort med loev eller naaler. Langt unna er de et bilde av det samme treet.
import * as T from "three"; import { tid } from "./bakke.js";
const slump = fro => () => { fro = fro + 0x6d2b79f5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const MAAL = { bartre: [23.4, 9.1], loevtre: [12.15, 9.2], busk: [1.5, 1.7] };
/** Fargen males over en groenn bunn og gjennomsiktigheten for seg, ellers blir kantene moerke naar bildet krympes. */
function kvist(slag) {
  const n = 512, c = document.createElement("canvas"), a = document.createElement("canvas"); c.width = a.width = 2 * n; c.height = a.height = n; const x = c.getContext("2d", { willReadFrequently: true }), y = a.getContext("2d", { willReadFrequently: true }), r = slump(slag === "bartre" ? 7 : 3), nal = slag === "bartre";
  x.fillStyle = nal ? "#33482a" : "#4f6b2c"; x.fillRect(0, 0, n, n); x.fillStyle = nal ? "#6d5a49" : "#746a5c"; x.fillRect(n, 0, n, n); y.fillStyle = "#fff"; y.fillRect(n, 0, n, n);
  for (let i = 0; i < 900; i++) { const px = n + r() * n, py = r() * n, h = 20 + r() * 90; x.fillStyle = `rgba(${r() < .5 ? "30,24,18" : "170,155,135"},${.05 + r() * .16})`; x.fillRect(px, py, 1 + r() * 5, h); x.fillRect(px, py - n, 1 + r() * 5, h); }
  const begge = f => { f(x, true); f(y, false); }, strek = (x0, y0, x1, y1, w, farge) => begge((k, f) => { k.strokeStyle = f ? farge : "#fff"; k.lineWidth = w; k.lineCap = "round"; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); });
  if (nal) { // en grangrein sett ovenfra. Roten er til venstre
    strek(0, n / 2, n * .97, n / 2, 7, "#4b3a2a");
    const naaler = (x0, y0, x1, y1, l) => { const d = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / d, v = (y1 - y0) / d; for (let s = 0; s < d; s += 2.1) for (const side of [-1, 1]) { const g = .65 + r() * .5, px = x0 + u * s, py = y0 + v * s, w = l * (1 - .45 * s / d) * (.8 + r() * .4), k = 70 + r() * 46 | 0; strek(px, py, px + (u * .62 - v * side * .8) * w, py + (v * .62 + u * side * .8) * w, 2.3, `rgb(${k * .62 * g | 0},${k * g | 0},${k * .5 * g | 0})`); } };
    for (let s = .05; s < .95; s += .052) for (const side of [-1, 1]) { const px = s * n, l = n * .47 * Math.min(1, (1 - s) * 1.7 + .08) * (.8 + r() * .25), v = .72 + r() * .2; strek(px, n / 2, px + Math.cos(v) * l, n / 2 + side * Math.sin(v) * l, 2.5, "#4a3b2b"); naaler(px, n / 2, px + Math.cos(v) * l, n / 2 + side * Math.sin(v) * l, 17); }
    naaler(0, n / 2, n * .98, n / 2, 20);
  } else {
    const blad = (px, py, v, l, k) => begge((c, f) => { c.save(); c.translate(px, py); c.rotate(v); if (f) { const g = c.createLinearGradient(0, -l * .3, 0, l * .3); g.addColorStop(0, `rgb(${k * .70 | 0},${k | 0},${k * .36 | 0})`); g.addColorStop(1, `rgb(${k * .54 | 0},${k * .80 | 0},${k * .28 | 0})`); c.fillStyle = g; } else c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .45, -l * .42, l, 0); c.quadraticCurveTo(l * .45, l * .42, 0, 0); c.fill(); c.restore(); });
    for (let g = 0; g < 9; g++) { const v = g / 9 * 6.283 + r() * .5, l = n * (.30 + r() * .15), ex = n / 2 + Math.cos(v) * l, ey = n / 2 + Math.sin(v) * l; strek(n / 2, n / 2, ex, ey, 3, "#5c4c39"); for (let i = 0; i < 17; i++) { const s = .12 + .9 * i / 17, w = v + (i % 2 ? 1 : -1) * (.5 + r() * .7); blad(n / 2 + Math.cos(v) * l * s, n / 2 + Math.sin(v) * l * s, w, 34 + r() * 20, 88 + r() * 58); } }
  }
  const f = x.getImageData(0, 0, 2 * n, n), m = y.getImageData(0, 0, 2 * n, n).data; for (let i = 0; i < m.length; i += 4) f.data[i + 3] = m[i + 3];
  const t = new T.DataTexture(new Uint8Array(f.data.buffer), 2 * n, n, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
class Nett {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  punkt(p, n, u, v, c) { this.p.push(...p); this.n.push(...n); this.u.push(u, v); this.c.push(c); return this.p.length / 3 - 1; }
  /** En avkortet kjegle fra a til b, med barken. */
  roer(a, b, ra, rb, k = 7) { const d = new T.Vector3().subVectors(b, a), l = d.length(); d.normalize(); const u = new T.Vector3(Math.abs(d.y) < .9 ? 0 : 1, Math.abs(d.y) < .9 ? 1 : 0, 0).cross(d).normalize(), v = new T.Vector3().crossVectors(d, u), s = this.p.length / 3; for (let i = 0; i <= k; i++) { const w = i / k * 6.2832, n = u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w)); for (const [q, r, t] of [[a, ra, 0], [b, rb, 1]]) this.punkt(q.clone().addScaledVector(n, r).toArray(), n.toArray(), .52 + .46 * i / k, t * Math.min(l / 3, 1), .8); } for (let i = 0; i < k; i++) { const j = s + 2 * i; this.i.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } }
  ferdig([h, b]) { const g = new T.BufferGeometry(), p = new Float32Array(this.p); for (let i = 0; i < p.length; i += 3) { p[i] /= b; p[i + 1] /= h; p[i + 2] /= b; } g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("normal", new T.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute("skygge", new T.BufferAttribute(new Float32Array(this.c), 1)); g.setIndex(this.i); return g; }
}
const V = (x, y, z) => new T.Vector3(x, y, z);
function loevtre(fro, busk) {
  const r = slump(fro), m = new Nett(), [H, B] = busk ? MAAL.busk : MAAL.loevtre, klaser = []; let topp = V((r() - .5) * .6, H * .52, (r() - .5) * .6);
  if (!busk) { const midt = V((r() - .5) * .3, H * .26, (r() - .5) * .3); m.roer(V(0, -.4, 0), midt, .23, .17); m.roer(midt, topp, .17, .10); m.roer(topp, V(topp.x * 1.3, H * .86, topp.z * 1.3), .10, .03, 5); for (let i = 0; i < 9; i++) { const v = i * 2.4 + r(), y = H * (.27 + .055 * i), f = B * .5 * (.45 + r() * .3) * Math.sin(Math.PI * Math.min(1, .28 + i * .075)); m.roer(V(midt.x, y, midt.z), V(Math.cos(v) * f, y + H * (.10 + r() * .08), Math.sin(v) * f), .07, .02, 5); } }
  const bunn = busk ? .02 : .24, antall = busk ? 9 : 26, y0 = H * bunn, hoey = H * (1 - bunn), mid = V(0, y0 + hoey * .46, 0);
  for (let i = 0; i < antall; i++) { const t = (i + .5) / antall, y = y0 + hoey * (.10 + .80 * t), form = Math.pow(Math.sin(Math.PI * Math.min(.97, .16 + .84 * t * .95)), .7), v = i * 2.399 + r() * .7, a = B * .5 * form * (.45 + .33 * r()); klaser.push([V(Math.cos(v) * a, y, Math.sin(v) * a), B * (busk ? .27 : .19) * (.8 + .45 * r())]); }
  for (const [k, rad] of klaser) for (let i = 0, n = busk ? 11 : 15; i < n; i++) {
    const ut = V(r() - .5, r() - .42, r() - .5).normalize(), p = k.clone().addScaledVector(ut, rad * (.45 + .6 * r())), s = (busk ? .30 : .92) * (.75 + .5 * r()), a = V(r() - .5, r() - .5, r() - .5).cross(ut).normalize(), b = V().crossVectors(ut, a).addScaledVector(ut, (r() - .5) * .9).normalize();
    const n0 = p.clone().sub(mid); n0.y *= .8; const inn = Math.min(1, n0.length() / (B * .5)); n0.normalize().addScaledVector(ut, .5).normalize(); const l = .32 + .68 * Math.min(1, inn * inn * .8 + .35 * (p.y - y0) / hoey), j = m.p.length / 3;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.punkt(p.clone().addScaledVector(a, x * s).addScaledVector(b, y * s).toArray(), n0.toArray(), (.5 + .49 * x) / 2, .5 + .49 * y, l);
    m.i.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  return m.ferdig([H, B]);
}
function bartre(fro) {
  const r = slump(fro), m = new Nett(), [H, B] = MAAL.bartre; m.roer(V(0, -.5, 0), V(.1, H * .5, .05), .27, .15); m.roer(V(.1, H * .5, .05), V(0, H * .97, 0), .15, .02, 5);
  const krans = 30; for (let k = 0; k < krans; k++) {
    const t = Math.pow(k / (krans - 1), .92), y = H * (.10 + .885 * t), l0 = B * .5 * (Math.pow(1 - t, .82) * .97 + .045) * (k < 3 ? .72 + .1 * k : 1), n = t > .9 ? 5 : 7;
    for (let i = 0; i < n; i++) {
      const v = (i + (k % 2) * .5 + (r() - .5) * .5) / n * 6.283, l = l0 * (.74 + .36 * r()), u = V(Math.cos(v), 0, Math.sin(v)), s = V(-u.z, 0, u.x), fall = (1 - t) * .34 + .04 - (t > .8 ? (t - .8) * 2.4 : 0), yy = y + (r() - .5) * .5, w = l * .40;
      const midt = u.clone().multiplyScalar(l * .55).setY(yy - l * fall * .72), ende = u.clone().multiplyScalar(l).setY(yy - l * fall + l * .10), rot = V(0, yy, 0);
      for (const [stilling, tyngde] of [[0, 1], [1, .74]]) { const j = m.p.length / 3, side = stilling ? s.clone().multiplyScalar(.45).add(V(0, -.8, 0)) : s.clone().add(V(0, (r() - .5) * .5, 0)); [[rot, 0, .40], [midt, .55, .82], [ende, 1, 1]].forEach(([q, f, ao]) => { for (const d of [-1, 1]) { const n0 = u.clone().multiplyScalar(.62).add(V(0, .62, 0)).addScaledVector(s, d * .45).normalize(); m.punkt(q.clone().addScaledVector(side, d * w * tyngde * (f ? 1 : .8)).toArray(), n0.toArray(), .004 + .49 * f, .5 + .49 * d, ao * (.72 + .28 * t) * (stilling ? .8 : 1)); } }); m.i.push(j, j + 2, j + 1, j + 1, j + 2, j + 3, j + 2, j + 4, j + 3, j + 3, j + 4, j + 5); }
    }
  }
  return m.ferdig([H, B]);
}
const VIND = "\nfloat vf = dot(instanceMatrix[3].xz, vec2(0.7, 1.3)), vh = max(position.y, 0.0); vec2 vi = vec2(sin(tid * 1.1 + vf) + 0.5 * sin(tid * 2.7 + vf * 2.1), cos(tid * 0.9 + vf * 1.3)) * vh * vh * 0.006; transformed.xz += vi + vec2(sin(tid * 3.3 + position.x * 21.0 + vf), cos(tid * 2.9 + position.z * 19.0 + vf)) * 0.0022;";
function materiale(kart) {
  const m = new T.MeshStandardMaterial({ map: kart, alphaTest: .42, side: T.DoubleSide, roughness: .85, metalness: 0, envMapIntensity: 1 }); m.alphaToCoverage = true;
  m.onBeforeCompile = s => { s.uniforms.tid = tid; s.vertexShader = "attribute float skygge; varying float vAO; uniform float tid;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvAO = skygge;" + VIND); s.fragmentShader = "varying float vAO;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= vAO;").replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.05, 1.15, 0.55) * directionalLights[0].color * pow(clamp(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0, 1.0), 3.0) * 0.10 * vAO;\n#endif"); };
  m.customProgramCacheKey = () => "tre"; return m;
}
const UTGAVER = { bartre: [bartre(11), bartre(29)], loevtre: [loevtre(5), loevtre(41)], busk: [loevtre(17, true)] };
let KART = null;
function bildeAv(r, slag) { // treet sett rett fra siden, uten lys
  const [H, B] = MAAL[slag], n = 256, rt = new T.WebGLRenderTarget(n, 2 * n, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.SRGBColorSpace, samples: 4 }), s = new T.Scene(), k = new T.OrthographicCamera(-.62, .62, 1.03, -.03, -5, 5), m = new T.MeshBasicMaterial({ map: KART[slag], alphaTest: .4, side: T.DoubleSide });
  m.onBeforeCompile = q => { q.vertexShader = "attribute float skygge; varying float vAO;\n" + q.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvAO = skygge;"); q.fragmentShader = "varying float vAO;\n" + q.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb *= vAO;"); };
  s.add(new T.Mesh(UTGAVER[slag][0], m)); const foer = [r.getRenderTarget(), r.getClearColor(new T.Color()), r.getClearAlpha(), r.toneMapping]; r.toneMapping = T.NoToneMapping; r.setRenderTarget(rt); r.setClearColor(slag === "bartre" ? 0x22301c : 0x3a4f21, 0); r.clear(); r.render(s, k); r.setRenderTarget(foer[0]); r.setClearColor(foer[1], foer[2]); r.toneMapping = foer[3]; m.dispose(); return rt.texture;
}
const TAVLE = new Map();
function tavle(r, slag, naer) {
  if (!TAVLE.has(slag)) TAVLE.set(slag, bildeAv(r, slag));
  const m = new T.MeshStandardMaterial({ map: TAVLE.get(slag), alphaTest: .35, roughness: .9, metalness: 0, envMapIntensity: 1 }); m.alphaToCoverage = true;
  m.onBeforeCompile = s => { s.uniforms.naer = naer; s.vertexShader = "uniform float naer; attribute vec4 sted; attribute vec2 maal; varying vec2 vB; varying vec3 vSide; varying vec3 vMot;\n" + s.vertexShader.replace("#include <begin_vertex>", "vec3 q = (modelMatrix * vec4(sted.xyz, 1.0)).xyz, mot = cameraPosition - q; float av = length(mot.xz); vec2 f = mot.xz / max(av, 0.01); vec3 sd = vec3(f.y, 0.0, -f.x); vB = position.xy; vSide = sd; vMot = vec3(f.x, 0.0, f.y); float paa = step(naer, av); vec3 transformed = vec3(0.0);")
    .replace("#include <project_vertex>", "vec4 vw = vec4(q + (sd * position.x * 1.24 * maal.y + vec3(0.0, (position.y * 1.06 - 0.03) * maal.x, 0.0)) * paa, 1.0); vec4 mvPosition = viewMatrix * vw; gl_Position = projectionMatrix * mvPosition;").replace("#include <worldpos_vertex>", "vec4 worldPosition = vw;").replace("#include <uv_vertex>", "vMapUv = vec2((sted.w > 0.5 ? -1.0 : 1.0) * position.x + 0.5, position.y);");
    s.fragmentShader = "varying vec2 vB; varying vec3 vSide; varying vec3 vMot;\n" + s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 wn = normalize(vSide * vB.x * 1.5 + vec3(0.0, 0.25 + vB.y * 0.55, 0.0) + vMot * 0.55); vec3 normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); vec3 nonPerturbedNormal = normal;"); };
  m.customProgramCacheKey = () => "tavle"; return m;
}
const RUTE = new T.PlaneGeometry(1, 1).translate(0, .5, 0);
/** Alle traerne et sted. rader er [slag, x, y, z, hoeyde, bredde, retning, opp?]. De naer kameraet er hele, resten er bilder. */
export class Skog extends T.Group {
  constructor(r, rader, { rekkevidde = 90, mest = 500, hele = true } = {}) {
    super(); KART ??= { bartre: kvist("bartre"), loevtre: kvist("loevtre") }; KART.busk = KART.loevtre; this.rekkevidde = rekkevidde; this.naer = { value: hele ? rekkevidde : 0 }; this.lag = []; this.sist = null;
    for (const slag of ["bartre", "loevtre", "busk"]) {
      const mine = rader.filter(x => (x[0] === "plante" ? "busk" : x[0]) === slag); if (!mine.length) continue;
      const g = new T.InstancedBufferGeometry(); g.index = RUTE.index; g.setAttribute("position", RUTE.attributes.position); g.setAttribute("normal", RUTE.attributes.normal); g.setAttribute("uv", RUTE.attributes.uv); const s = new Float32Array(mine.length * 4), m = new Float32Array(mine.length * 2); mine.forEach((x, i) => { s.set([x[1], x[2], x[3], i % 2], i * 4); m.set([x[4], x[5]], i * 2); }); g.setAttribute("sted", new T.InstancedBufferAttribute(s, 4)); g.setAttribute("maal", new T.InstancedBufferAttribute(m, 2)); g.instanceCount = mine.length;
      const b = new T.Mesh(g, tavle(r, slag, this.naer)); b.frustumCulled = false; this.add(b); if (!hele) continue;
      const mat = materiale(KART[slag]), dyp = new T.MeshDepthMaterial({ map: KART[slag], alphaTest: .42, side: T.DoubleSide, depthPacking: T.RGBADepthPacking });
      const nett = UTGAVER[slag].map(u => { const n = new T.InstancedMesh(u, mat, Math.min(mest, mine.length)); n.customDepthMaterial = dyp; n.castShadow = n.receiveShadow = true; n.frustumCulled = false; n.count = 0; n.setColorAt(0, new T.Color(1, 1, 1)); this.add(n); return n; }); this.lag.push({ mine, nett });
    }
  }
  /** Hele traer bare saa naer som dette. 0: alle er bilder. */
  kort(m) { this.naer.value = m; this.sist = null; if (!m) for (const { nett } of this.lag) for (const n of nett) { n.count = 0; n.visible = false; } }
  /** Bytter ut hvilke som er hele. Gir om noe ble endret. */
  rundt(p) {
    if (!this.lag.length || this.sist && Math.hypot(p.x - this.sist.x, p.z - this.sist.z) < 6) return false; this.sist = { x: p.x, z: p.z }; const M = new T.Matrix4(), Q = new T.Quaternion(), O = V(0, 1, 0), U = V(), F = new T.Color(), R = this.naer.value + 7;
    for (const { mine, nett } of this.lag) { for (const n of nett) n.count = 0; for (let i = 0; i < mine.length; i++) { const x = mine[i]; if (Math.hypot(x[1] - p.x, x[3] - p.z) > R) continue; const n = nett[i % nett.length]; if (n.count >= n.instanceMatrix.count) continue; Q.setFromAxisAngle(O, -(x[6] || 0) + i); if (x[7] && x[7][1] < .9999) Q.premultiply(new T.Quaternion().setFromUnitVectors(O, U.fromArray(x[7]))); M.compose(U.set(x[1], x[2], x[3]), Q, V(x[5], x[4], x[5])); n.setMatrixAt(n.count, M); const h = Math.sin(i * 12.9898 + x[1]) * 43758.5453, k = h - Math.floor(h); n.setColorAt(n.count++, F.setRGB(.86 + .30 * k, .88 + .22 * k, .82 + .2 * (1 - k))); } for (const n of nett) { n.instanceMatrix.needsUpdate = true; n.instanceColor.needsUpdate = true; } }
    return true;
  }
  dispose() { this.traverse(o => { if (o.isMesh) { o.material.dispose(); if (o.isInstancedMesh) o.dispose(); else o.geometry.dispose(); } }); }
}
/** Gresstuster rundt den som gaar. */
export class Gress extends T.InstancedMesh {
  constructor() {
    const p = [], n = [], c = [], r = slump(9); for (let i = 0; i < 7; i++) { const v = r() * 6.283, a = r() * .16, x = Math.cos(v) * a, z = Math.sin(v) * a, w = r() * 6.283, b = .006 + r() * .005, h = .5 + r() * .5, l = .22 + r() * .3; for (const [s, y, t] of [[-1, 0, 0], [1, 0, 0], [-.6, .55, .35], [.6, .55, .35], [0, 1, 1]]) { p.push(x + Math.cos(w) * b * s + Math.cos(v) * l * t * .3, y * h, z + Math.sin(w) * b * s + Math.sin(v) * l * t * .3); n.push(Math.cos(v) * .25, 1, Math.sin(v) * .25); c.push(y); } }
    const g = new T.BufferGeometry(), i = []; for (let k = 0; k < 7; k++) { const j = k * 5; i.push(j, j + 1, j + 2, j + 1, j + 3, j + 2, j + 2, j + 3, j + 4); } g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("topp", new T.Float32BufferAttribute(c, 1)); g.setIndex(i);
    const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .85 }); m.onBeforeCompile = s => { s.uniforms.tid = tid; s.vertexShader = "attribute float topp; varying float vT; uniform float tid;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvT = topp; vec3 gp = instanceMatrix[3].xyz; transformed.xz += vec2(sin(tid * 1.7 + gp.x * 0.7 + gp.z * 0.3), cos(tid * 1.4 + gp.z * 0.8)) * topp * topp * 0.10; transformed *= 1.0 - smoothstep(13.0, 17.0, distance(gp.xz, cameraPosition.xz));"); s.fragmentShader = "varying float vT;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mix(0.55, 1.2, vT);").replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); }; m.customProgramCacheKey = () => "gress";
    super(g, m, 26000); this.count = 0; this.frustumCulled = false; this.receiveShadow = true; this.setColorAt(0, new T.Color()); this.sist = null;
  }
  rundt(p, kart, opptatt) {
    if (this.sist && Math.hypot(p.x - this.sist.x, p.z - this.sist.z) < 2.5) return; this.sist = { x: p.x, z: p.z }; const S = .19, R = 17, M = new T.Matrix4(), Q = new T.Quaternion(), O = V(0, 1, 0), F = new T.Color(); let k = 0;
    for (let a = Math.floor((p.x - R) / S); a * S < p.x + R; a++) for (let b = Math.floor((p.z - R) / S); b * S < p.z + R; b++) { if (k >= 26000) break; const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453, u = h - Math.floor(h), w = u * 57.3 % 1, x = (a + u) * S, z = (b + w) * S; if (Math.hypot(x - p.x, z - p.z) > R || !kart.gress(x, z)) continue; const y = kart.ved(x, z); if (y === null || opptatt?.(x, z, y)) continue; const s = .09 + .11 * w * w; M.compose(V(x, y - .01, z), Q.setFromAxisAngle(O, u * 6.283), V(1, s, 1)); this.setMatrixAt(k, M); this.setColorAt(k++, F.setRGB(.066 + .045 * u, .098 + .035 * w, .022)); }
    this.count = k; this.instanceMatrix.needsUpdate = true; if (this.instanceColor) this.instanceColor.needsUpdate = true;
  }
}
