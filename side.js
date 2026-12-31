// Glidebryteren blander de to bildene som ligger naermest klokkeslettet. De andre bildene hentes naar siden er framme.
const bilder = [...document.querySelectorAll(".sol img")], tider = bilder.map(b => +b.dataset.t), bryter = document.querySelector(".klokke input"), viser = document.querySelector(".klokke output"), skive = document.querySelector(".skive");
let naa = +bryter.value, maal = naa, gaar = 0; const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
function vis(t) {
  let i = tider.findLastIndex(x => x <= t); i = Math.min(Math.max(i, 0), tider.length - 2); const a = (t - tider[i]) / (tider[i + 1] - tider[i]);
  bilder.forEach((b, j) => { b.style.opacity = j === i ? 1 : j === i + 1 ? Math.min(1, Math.max(0, a)) : 0; }); // de ligger oppaa hverandre, saa den neste toner inn over den forrige
  const a1 = (t - 4) / 20; skive.style.setProperty("--x", .08 + .84 * a1); skive.style.setProperty("--y", Math.sin(Math.PI * a1) * 1.02); // opp i oest, ned i vest
  const min = Math.round(t * 60), tekst = `14. juni kl. ${Math.floor(min / 60)}.${String(min % 60).padStart(2, "0")}`; viser.textContent = tekst; bryter.setAttribute("aria-valuetext", tekst);
}
function skritt() { naa += (maal - naa) * (rolig ? 1 : .18); if (Math.abs(maal - naa) < .01) naa = maal; vis(naa); gaar = naa === maal ? 0 : requestAnimationFrame(skritt); }
bryter.addEventListener("input", () => { maal = +bryter.value; gaar ||= requestAnimationFrame(skritt); });
addEventListener("load", () => { vis(naa); bilder.forEach((b, i) => { if (!b.src) b.src = `bilder/sol${i + 1}.avif`; }); });
// «Last ned» gir filen til maskinen du sitter paa. Paa en telefon gaar den til siden med alle filene
{ const os = /Windows/.test(navigator.userAgent) ? "win" : /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2 ? "mac" : ""; if (os) { document.documentElement.classList.add("er-" + os); const hoved = document.querySelector("[data-mac]"), adr = hoved.dataset[os]; hoved.append(" " + hoved.dataset[os + "utg"]); for (const k of document.querySelectorAll(".last")) k.href = adr; } }
