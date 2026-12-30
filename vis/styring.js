// Kameraet: rundt modellen, eller til fots. Mus, styreflate, touch og tastatur.
import * as T from "three";
const { PI, cos, sin, min, max, hypot, exp, abs } = Math, klem = (v, a, b) => min(max(v, a), b);
export class Styring {
  constructor(lerret, kamera) {
    Object.assign(this, { l: lerret, k: kamera, gaar: false, yaw: 0, pitch: -.2, maal: new T.Vector3(), avst: 60, taster: new Set(), glid: null, bakke: () => null, gulv: () => null, roert: false, fart: new T.Vector3(), finger: new Map(), ro: 0, vedBytte: () => {}, grense: 450, ovenfra: false, grep: false, tak: null, sikte: null });
    const o = (e, f, v) => lerret.addEventListener(e, f, v), skriver = () => /^(input|textarea|select)$/i.test(document.activeElement?.tagName) && document.activeElement.type !== "range";
    lerret.addEventListener("contextmenu", e => e.preventDefault());
    o("pointerdown", e => { lerret.setPointerCapture(e.pointerId); lerret.focus({ preventScroll: true }); this.finger.set(e.pointerId, [e.clientX, e.clientY]); this.trykk = this.finger.size === 1 && e.button === 0 ? [e.clientX, e.clientY, e.timeStamp] : null; this.knapp = e.button; this.tak = null; lerret.classList.add("dra"); this.roert = true; });
    o("pointermove", e => { const f = this.finger.get(e.pointerId); if (!f) return; const dx = e.clientX - f[0], dy = e.clientY - f[1]; if (this.finger.size === 2) { const a = [...this.finger.values()], foer = hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); f[0] = e.clientX; f[1] = e.clientY; const naa = hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (this.gaar) this.gaa(0, (naa - foer) * .02); else if (this.grep) this.toFingre(a, dx, dy, e.pointerId, foer / max(naa, 1)); else { this.zoom(foer / max(naa, 1)); this.flytt(dx / 2, dy / 2); } this.trykk = null; return; } f[0] = e.clientX; f[1] = e.clientY; if (this.trykk && hypot(e.clientX - this.trykk[0], e.clientY - this.trykk[1]) > 6) this.trykk = null; this.stopp(); if (this.grep && !this.gaar) { if (this.trykk) return; const vri = this.knapp > 0 || e.shiftKey; if (!this.tak || this.tak.vri !== vri) { this.anker(vri); this.tak = { vri, p: vri ? null : this.stedet(f[0] - dx, f[1] - dy) }; } if (vri) this.snu(dx, dy); else this.dra(this.tak.p, f[0], f[1]); } else if (!this.gaar && (this.knapp === 2 || this.knapp === 1 || e.shiftKey) !== this.ovenfra) this.flytt(dx, dy); else this.snu(dx, dy); });
    const opp = e => { this.finger.delete(e.pointerId); if (!this.finger.size) lerret.classList.remove("dra"); if (e.type === "pointerup" && this.trykk && e.timeStamp - this.trykk[2] < 350) this.vedTrykk?.(e.clientX, e.clientY); this.trykk = null; }; o("pointerup", opp); o("pointercancel", opp);
    let mus = false, sist = -1e4; /* tiden er når det skjedde, ikke når maskinen rakk det: ellers blir klikk borte på en treg PC */ const erMus = e => { const n = e.timeStamp, w = abs(e.wheelDeltaY || 0); if (n - sist > 180) mus = !e.deltaX && (e.deltaMode === 1 || w > 0 && w % 120 === 0); sist = n; return mus; }; // et hjul går i hakk på 120, en styreflate begynner forsiktig
    o("wheel", e => { e.preventDefault(); this.roert = true; this.stopp(); if (this.grep && !this.gaar) return this.rull(e, erMus); if (this.ovenfra && !e.ctrlKey && !e.shiftKey && !erMus(e)) return this.flytt(-e.deltaX, -e.deltaY); const s = (e.deltaMode === 1 ? 16 : 1) * (e.shiftKey && !e.deltaY ? e.deltaX : e.deltaY); if (this.gaar) this.gaa(0, -s * .012); else if (e.ctrlKey) this.zoom(exp(s * .01)); else this.zoom(exp(klem(s, -120, 120) * .0022)); }, { passive: false });
    // klyp og vri med to fingre på styreflaten kommer slik i WebKit
    let kl = null; o("gesturestart", e => { e.preventDefault(); if (!this.grep || this.gaar) return; this.roert = true; this.stopp(); this.anker(); kl = { s: 1, v: 0, fri: 0 }; }); o("gesturechange", e => { e.preventDefault(); if (!kl) return; this.zoomMot(kl.s / max(e.scale, .01), e.clientX, e.clientY); kl.s = e.scale; if (!kl.fri && abs(e.rotation) > 12) kl.fri = e.rotation; if (kl.fri) { this.yaw -= (e.rotation - kl.fri - kl.v) * PI / 180; kl.v = e.rotation - kl.fri; } }); o("gestureend", e => { e.preventDefault(); kl = null; });
    addEventListener("keydown", e => { if (skriver() || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.code; if (/^(Key[WASDQE]|Arrow\w+|Shift\w+)$/.test(k) && document.activeElement?.type !== "range") { this.taster.add(k); if (!k.startsWith("Shift")) { this.stopp(); this.roert = true; } if (k.startsWith("Arrow")) e.preventDefault(); } if (k === "KeyG" && !e.repeat) this.bytt(!this.gaar); });
    addEventListener("keyup", e => this.taster.delete(e.code)); addEventListener("blur", () => this.taster.clear());
  }
  /** Tar man over mens kameraet flyr, fortsetter det derfra det er. */
  stopp() { if (this.glid && !this.gaar) { const o = this.k.position.clone(), d = this.frem(), p = this.moeter({ o, d }); this.avst = klem(p ? p.distanceTo(o) : this.avst, 2, 900); this.maal.copy(o).addScaledVector(d, this.avst); } this.glid = null; }
  frem() { return new T.Vector3(cos(this.pitch) * cos(this.yaw), sin(this.pitch), cos(this.pitch) * sin(this.yaw)); }
  snu(dx, dy) { if (this.ovenfra) { this.yaw += dx * .0052; return; } const s = (this.gaar ? .0032 : .0052); this.yaw += (this.gaar ? -dx : dx) * s; this.pitch = klem(this.pitch + (this.gaar ? dy : -dy) * s, this.gaar ? -1.45 : -1.54, this.gaar ? 1.45 : .25); }
  zoom(f) { this.avst = klem(this.avst * f, 2, 900); }
  flytt(dx, dy) { const s = this.avst / this.l.clientHeight * 1.1, h = new T.Vector3(-sin(this.yaw), 0, cos(this.yaw)), f = new T.Vector3(cos(this.yaw), 0, sin(this.yaw)); this.maal.addScaledVector(h, -dx * s).addScaledVector(f, dy * s); this.innenfor(this.maal); }
  innenfor(p) { const d = hypot(p.x, p.z); if (d > this.grense) { p.x *= this.grense / d; p.z *= this.grense / d; } }
  gaa(h, f) { const p = this.k.position; p.x += cos(this.yaw) * f - sin(this.yaw) * h; p.z += sin(this.yaw) * f + cos(this.yaw) * h; this.innenfor(p); }
  // --- grep: som i Google Earth og Kart. Man tar tak i bakken og drar, og det man zoomer mot, står stille under pekeren ---
  /** Strålen gjennom et sted på skjermen, fra der kameraet er på vei. */
  straale(x, y) {
    const b = this.l.getBoundingClientRect(), t = Math.tan(this.k.fov * PI / 360), u = ((x - b.left) / b.width * 2 - 1) * t * this.k.aspect, v = (1 - (y - b.top) / b.height * 2) * t, glir = this.glid || this.gaar, f = this.frem(), h = new T.Vector3(-sin(this.yaw), 0, cos(this.yaw)), o = h.clone().cross(f);
    return { o: glir ? this.k.position.clone() : this.maal.clone().addScaledVector(f, -this.avst), d: f.addScaledVector(h, u).addScaledVector(o, v).normalize() };
  }
  /** Der strålen møter bakken. Går langs høydekartet, og koster nesten ingenting. */
  moeter({ o, d }, langt = 1500) {
    let t = 0, foer = 0; const over = t => { const y = this.bakke(o.x + d.x * t, o.z + d.z * t); return y === null ? null : o.y + d.y * t - y; };
    for (let i = 0; i < 500 && t < langt; i++) { const g = over(t); if (g !== null && g <= 0) { if (!i) return null; let a = foer, b = t; for (let j = 0; j < 14; j++) { const m = (a + b) / 2, q = over(m); if (q !== null && q <= 0) b = m; else a = m; } return o.clone().addScaledVector(d, b); } foer = t; t += g === null ? 6 : klem(g * .7, .3, 40); }
    return null;
  }
  /** Der strålen møter en vannrett flate. Ser man mot himmelen, regnes det som langt unna. */
  flaten({ o, d }, y) { const e = d.clone(); if (e.y > -.12) { e.y = -.12; e.normalize(); } y = min(y, o.y - 1.5); return o.clone().addScaledVector(e, (y - o.y) / e.y); }
  stedet(x, y) { const s = this.straale(x, y), p = this.moeter(s) ?? this.flaten(s, this.maal.y); if (p.y > s.o.y - 1.5) p.y = s.o.y - 1.5; return p; }
  dra(p, x, y) { const q = this.flaten(this.straale(x, y), p.y); this.maal.x += p.x - q.x; this.maal.z += p.z - q.z; this.innenfor(this.maal); }
  /** Punktet det dreies og zoomes rundt, legges på det man ser midt i bildet. Kameraet står stille. */
  anker(bygg) { if (this.gaar || this.glid) return; const s = this.straale(...this.midt()), p = bygg && this.sikte?.(...this.midt()) || this.moeter(s); if (!p) return; const a = p.distanceTo(s.o); if (a < 2 || a > 900) return; this.avst = a; this.maal.copy(s.o).addScaledVector(s.d, a); }
  midt() { const b = this.l.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }
  zoomMot(f, x, y) { const ny = klem(this.avst * f, 2, 900), g = 1 - ny / this.avst, p = this.stedet(x, y); this.maal.lerp(p, g); this.avst = ny; this.innenfor(this.maal); }
  toFingre(a, dx, dy, id, f) { const m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], n = this.finger.get(id), b = a[0] === n ? a[1] : a[0], v = Math.atan2(n[1] - b[1], n[0] - b[0]) - Math.atan2(n[1] - dy - b[1], n[0] - dx - b[0]), p = this.stedet(m[0] - dx / 2, m[1] - dy / 2); this.dra(p, ...m); this.zoomMot(f, ...m); if (hypot(n[0] - b[0], n[1] - b[1]) > 60) this.yaw -= Math.atan2(sin(v), cos(v)); }
  /** To fingre fram og tilbake zoomer, og sidelengs dreier man rundt. Det man begynner med, gjelder til fingrene slipper. */
  rull(e, erMus) {
    const n = e.timeStamp, mus = erMus(e), linje = e.deltaMode === 1 ? 16 : 1, inn = e.webkitDirectionInvertedFromDevice ? 1 : -1, r = this.r2 && n - this.r2.t < 180 ? this.r2 : (this.anker(), this.r2 = { x: 0, y: 0, hva: null }); r.t = n;
    if (e.ctrlKey) return this.zoomMot(exp(klem(e.deltaY, -60, 60) * .01), e.clientX, e.clientY);
    const dx = -inn * e.deltaX * linje, dy = -inn * e.deltaY * linje, z = v => v * inn * (this.snuzoom ? 1 : -1); // hvor fingrene går: mot høyre og nedover. z: samme vei som andre kart, til man snur det
    if (e.altKey) return this.snu(dx * .6, dy * .6);
    r.x += dx; r.y += dy; let x = dx, y = dy; if (!r.hva) { if (!mus && !e.shiftKey && hypot(r.x, r.y) < 4) return; r.hva = !mus && !e.shiftKey && abs(r.x) > 1.6 * abs(r.y) ? "vri" : "zoom"; [x, y] = [r.x, r.y]; }
    if (r.hva === "vri") { if (!this.ovenfra) this.yaw += klem(x, -80, 80) * .004; } else this.zoomMot(exp(klem(z(e.shiftKey && abs(x) > abs(y) ? x : y), -120, 120) * (mus ? .004 : .0035)), e.clientX, e.clientY);
  }
  /** Bytter mellom aa gaa og aa se utenfra. */
  bytt(gaar) {
    if (gaar === this.gaar) return; this.roert = true; const p = this.k.position; if (gaar) { let q = p.clone(); if (!this.gaar && this.avst > 25) { const f = this.frem(); q = this.maal.clone().addScaledVector(new T.Vector3(f.x, 0, f.z).normalize(), -min(this.avst * .5, 26)); } const y = this.gulv(q.x, q.z, this.maal.y + 3) ?? q.y; this.til({ punkt: [q.x, y + 1.7, q.z], yaw: this.yaw, pitch: -.03, gaar: true }); }
    else { const f = this.frem(); this.til({ punkt: [p.x - f.x * 24, p.y + 14, p.z - f.z * 24], yaw: this.yaw, pitch: -.42, gaar: false }); }
  }
  /** Glir til et sted. Utenfra regnes punktet det ses paa ut av hoeyden. */
  til({ punkt, yaw, pitch, gaar, straks }) {
    const fra = { p: this.k.position.clone(), y: this.yaw, v: this.pitch }, dy = ((yaw - this.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; this.gaar = gaar; this.vedBytte(gaar);
    const slutt = () => { this.k.position.fromArray(punkt); this.yaw = fra.y + dy; this.pitch = pitch; this.glid = null; if (!gaar) { const f = this.frem(), y0 = this.bakke(punkt[0], punkt[2]) ?? 0; this.avst = klem(f.y < -.05 ? (punkt[1] - max(y0, 0) - 2) / -f.y : 40, 8, 260); this.maal.copy(this.k.position).addScaledVector(f, this.avst); } };
    if (straks || matchMedia("(prefers-reduced-motion: reduce)").matches) return slutt(); const l = fra.p.distanceTo(new T.Vector3(...punkt)), tid = klem(.5 + l / 90, .6, 2.2); this.glid = { t: 0, tid, fra, dy, punkt: new T.Vector3(...punkt), pitch, bue: l > 40 ? min(l * .12, 25) : 0, slutt };
  }
  /** Det kameraet ser på, er flyttet: D er flyttingen, og v hvor mye den vrir i samme retning som yaw. */
  medflytt(D, v) { this.k.position.applyMatrix4(D); this.maal.applyMatrix4(D); this.yaw += v; if (this.glid) { this.glid.fra.p.applyMatrix4(D); this.glid.punkt.applyMatrix4(D); this.glid.fra.y += v; } }
  oppdater(dt) {
    const p = this.k.position; if (this.glid) { const g = this.glid; g.t = min(g.t + dt / g.tid, 1); const s = g.t * g.t * g.t * (g.t * (g.t * 6 - 15) + 10); p.lerpVectors(g.fra.p, g.punkt, s); p.y += g.bue * sin(PI * s); this.yaw = g.fra.y + g.dy * s; this.pitch = g.fra.v + (g.pitch - g.fra.v) * s; if (g.t >= 1) g.slutt(); }
    else {
      const t = this.taster, a = (x, ...y) => y.some(k => t.has(k)) ? x : 0, f = a(1, "KeyW", "ArrowUp") - a(1, "KeyS", "ArrowDown"), h = a(1, "KeyD") - a(1, "KeyA"), o = a(1, "KeyE") - a(1, "KeyQ"), v = a(1, "ArrowRight") - a(1, "ArrowLeft"), rask = t.has("ShiftLeft") || t.has("ShiftRight"); this.yaw += v * dt * 1.5 * (this.gaar ? 1 : -1);
      const m = this.gaar ? (rask ? 9 : 3.6) : max(this.avst, 12) * (rask ? 1.6 : .7), oensket = new T.Vector3(h * m, o * m, f * m); this.fart.lerp(oensket, 1 - exp(-dt * 9)); if (this.fart.lengthSq() < 1e-5) this.fart.set(0, 0, 0);
      if (this.gaar) { this.gaa(this.fart.x * dt, this.fart.z * dt); const y = this.gulv(p.x, p.z, p.y - 1.7 + .55); if (y !== null) { const m2 = y + 1.7; p.y += (m2 - p.y) * (1 - exp(-dt * (m2 > p.y ? 14 : 9))); } }
      else { this.maal.x += (cos(this.yaw) * this.fart.z - sin(this.yaw) * this.fart.x) * dt; this.maal.z += (sin(this.yaw) * this.fart.z + cos(this.yaw) * this.fart.x) * dt; this.maal.y += this.fart.y * dt; this.innenfor(this.maal); const f2 = this.frem(), oe = this.maal.clone().addScaledVector(f2, -this.avst); const y = this.bakke(oe.x, oe.z); if (y !== null && oe.y < y + .6) oe.y = y + .6; p.lerp(oe, 1 - exp(-dt * (this.grep ? 30 : 16))); }
    }
    const f = this.glid || this.gaar ? this.frem() : this.maal.clone().sub(p).normalize(); this.k.up.set(0, 1, 0); this.k.lookAt(p.x + f.x, p.y + f.y, p.z + f.z);
  }
}
