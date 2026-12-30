// Kameraet: rundt modellen, eller til fots. Mus, styreflate, touch og tastatur.
import * as T from "three";
const { PI, cos, sin, min, max, hypot, exp, abs } = Math, klem = (v, a, b) => min(max(v, a), b);
export class Styring {
  constructor(lerret, kamera) {
    Object.assign(this, { l: lerret, k: kamera, gaar: false, yaw: 0, pitch: -.2, maal: new T.Vector3(), avst: 60, taster: new Set(), glid: null, bakke: () => null, gulv: () => null, roert: false, fart: new T.Vector3(), finger: new Map(), ro: 0, vedBytte: () => {}, grense: 450, ovenfra: false });
    const o = (e, f, v) => lerret.addEventListener(e, f, v), skriver = () => /^(input|textarea|select)$/i.test(document.activeElement?.tagName) && document.activeElement.type !== "range";
    lerret.addEventListener("contextmenu", e => e.preventDefault());
    o("pointerdown", e => { lerret.setPointerCapture(e.pointerId); lerret.focus({ preventScroll: true }); this.finger.set(e.pointerId, [e.clientX, e.clientY]); this.trykk = this.finger.size === 1 && e.button === 0 ? [e.clientX, e.clientY, performance.now()] : null; this.knapp = e.button; lerret.classList.add("dra"); this.roert = true; });
    o("pointermove", e => { const f = this.finger.get(e.pointerId); if (!f) return; const dx = e.clientX - f[0], dy = e.clientY - f[1]; if (this.finger.size === 2) { const a = [...this.finger.values()], foer = hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); f[0] = e.clientX; f[1] = e.clientY; const naa = hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (this.gaar) this.gaa(0, (naa - foer) * .02); else { this.zoom(foer / max(naa, 1)); this.flytt(dx / 2, dy / 2); } this.trykk = null; return; } f[0] = e.clientX; f[1] = e.clientY; if (this.trykk && hypot(e.clientX - this.trykk[0], e.clientY - this.trykk[1]) > 6) this.trykk = null; this.stopp(); if (!this.gaar && (this.knapp === 2 || this.knapp === 1 || e.shiftKey) !== this.ovenfra) this.flytt(dx, dy); else this.snu(dx, dy); });
    const opp = e => { this.finger.delete(e.pointerId); if (!this.finger.size) lerret.classList.remove("dra"); if (e.type === "pointerup" && this.trykk && performance.now() - this.trykk[2] < 350) this.vedTrykk?.(e.clientX, e.clientY); this.trykk = null; }; o("pointerup", opp); o("pointercancel", opp);
    o("wheel", e => { e.preventDefault(); this.roert = true; this.stopp(); const s = e.deltaMode === 1 ? 16 : 1; if (this.gaar) this.gaa(0, -e.deltaY * s * .012); else if (e.ctrlKey) this.zoom(exp(e.deltaY * s * .01)); else this.zoom(exp(klem(e.deltaY * s, -120, 120) * .0022)); }, { passive: false });
    addEventListener("keydown", e => { if (skriver() || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.code; if (/^(Key[WASDQE]|Arrow\w+|Shift\w+)$/.test(k) && document.activeElement?.type !== "range") { this.taster.add(k); if (!k.startsWith("Shift")) { this.stopp(); this.roert = true; } if (k.startsWith("Arrow")) e.preventDefault(); } if (k === "KeyG" && !e.repeat) this.bytt(!this.gaar); });
    addEventListener("keyup", e => this.taster.delete(e.code)); addEventListener("blur", () => this.taster.clear());
  }
  stopp() { this.glid = null; }
  frem() { return new T.Vector3(cos(this.pitch) * cos(this.yaw), sin(this.pitch), cos(this.pitch) * sin(this.yaw)); }
  snu(dx, dy) { if (this.ovenfra) { this.yaw += dx * .0052; return; } const s = (this.gaar ? .0032 : .0052); this.yaw += (this.gaar ? -dx : dx) * s; this.pitch = klem(this.pitch + (this.gaar ? dy : -dy) * s, this.gaar ? -1.45 : -1.54, this.gaar ? 1.45 : .25); }
  zoom(f) { this.avst = klem(this.avst * f, 2, 900); }
  flytt(dx, dy) { const s = this.avst / this.l.clientHeight * 1.1, h = new T.Vector3(-sin(this.yaw), 0, cos(this.yaw)), f = new T.Vector3(cos(this.yaw), 0, sin(this.yaw)); this.maal.addScaledVector(h, -dx * s).addScaledVector(f, dy * s); this.innenfor(this.maal); }
  innenfor(p) { const d = hypot(p.x, p.z); if (d > this.grense) { p.x *= this.grense / d; p.z *= this.grense / d; } }
  gaa(h, f) { const p = this.k.position; p.x += cos(this.yaw) * f - sin(this.yaw) * h; p.z += sin(this.yaw) * f + cos(this.yaw) * h; this.innenfor(p); }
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
      else { this.maal.x += (cos(this.yaw) * this.fart.z - sin(this.yaw) * this.fart.x) * dt; this.maal.z += (sin(this.yaw) * this.fart.z + cos(this.yaw) * this.fart.x) * dt; this.maal.y += this.fart.y * dt; this.innenfor(this.maal); const f2 = this.frem(), oe = this.maal.clone().addScaledVector(f2, -this.avst); const y = this.bakke(oe.x, oe.z); if (y !== null && oe.y < y + .6) oe.y = y + .6; p.lerp(oe, 1 - exp(-dt * 16)); }
    }
    const f = this.glid || this.gaar ? this.frem() : this.maal.clone().sub(p).normalize(); this.k.up.set(0, 1, 0); this.k.lookAt(p.x + f.x, p.y + f.y, p.z + f.z);
  }
}
