// Prosjektene til den som er logget inn, vist i nettleseren. Bare lesing: det som kan leses, avgjoeres av reglene i databasen.
// Innloggingen ligger i fanen (sessionStorage) og er borte naar den lukkes.
import oppsett from "../vis/oppsett.js";
const $ = s => document.querySelector(s), lager = sessionStorage, HER = location.origin + location.pathname, vis = (...id) => { for (const s of ["#logginn", "#tomt"]) $(s).hidden = !id.includes(s); };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
let oekt = JSON.parse(lager.getItem("oekt") ?? "null"), prosjekter = [], fornyer = null;
class Utlogget extends Error {}

async function auth(sti, kropp) {
  const r = await fetch(`${oppsett.url}/auth/v1/${sti}`, { method: "POST", headers: { "content-type": "application/json", apikey: oppsett.nokkel }, body: JSON.stringify(kropp) });
  if (!r.ok) throw new Utlogget(); const d = await r.json();
  oekt = { token: d.access_token, fornyelse: d.refresh_token, til: Date.now() + d.expires_in * 1000, navn: d.user?.user_metadata?.full_name || d.user?.email || "", epost: d.user?.email ?? "" }; lager.setItem("oekt", JSON.stringify(oekt));
}
const forny = () => fornyer ??= auth("token?grant_type=refresh_token", { refresh_token: oekt.fornyelse }).finally(() => fornyer = null);
async function les(sti, igjen = true) {
  if (Date.now() > oekt.til - 30000) await forny();
  const r = await fetch(`${oppsett.url}/rest/v1/${sti}`, { headers: { apikey: oppsett.nokkel, authorization: `Bearer ${oekt.token}` } });
  if (r.status === 401 && igjen) { await forny(); return les(sti, false); } if (r.status === 401) throw new Utlogget(); if (!r.ok) throw new Error("Svaret var " + r.status); return r.json();
}

async function loggInn() {
  const v = b64(crypto.getRandomValues(new Uint8Array(48))); lager.setItem("bevis", v); if (location.hash) lager.setItem("til", location.hash);
  const sum = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)));
  location.assign(`${oppsett.url}/auth/v1/authorize?` + new URLSearchParams({ provider: "google", redirect_to: HER, code_challenge: sum, code_challenge_method: "s256", prompt: "select_account" }));
}
function glem(melding = "") { oekt = null; prosjekter = []; lager.removeItem("oekt"); $("#visning").replaceChildren(); $("#linje").hidden = true; $("#feil").textContent = melding; vis("#logginn"); }

function tom(h, p) { $("#visning").replaceChildren(); $("#tomt h1").textContent = h; $("#tomt p").textContent = p; vis("#tomt"); }
function aapne(id) {
  const p = prosjekter.find(x => x.id === id) ?? prosjekter[0]; $("#prosjekt").value = p.id; document.title = p.navn; history.replaceState(null, "", "#" + p.id);
  if (!p.kode) return tom(p.navn, "Prosjektet vises her når lenken er slått på i appen.");
  vis(); const r = document.createElement("iframe"); r.title = p.navn; r.allow = "fullscreen"; r.src = "../vis/#" + p.kode; $("#visning").replaceChildren(r); r.addEventListener("load", () => r.contentWindow.focus());
}
async function start() {
  const [orger, alle, ute] = await Promise.all([les("organisasjoner?select=id,navn"), les("prosjekter?select=id,navn,organisasjon,endret&order=endret.desc"), les("visninger?select=prosjekt,kode&paa=is.true")]);
  const kode = Object.fromEntries(ute.map(v => [v.prosjekt, v.kode])); prosjekter = alle.map(p => ({ ...p, kode: kode[p.id] }));
  $("#profil").textContent = (oekt.navn[0] ?? "?").toUpperCase(); $("#profil").setAttribute("aria-label", oekt.navn); $("#meny b").textContent = oekt.navn; $("#meny small").textContent = [oekt.epost !== oekt.navn && oekt.epost, ...orger.map(o => o.navn)].filter(Boolean).join(" · ");
  $("#linje").hidden = false; const v = $("#prosjekt"), valg = l => l.map(p => new Option(p.navn, p.id)); v.hidden = !prosjekter.length;
  v.replaceChildren(...orger.length > 1 ? orger.map(o => { const g = document.createElement("optgroup"); g.label = o.navn; g.append(...valg(prosjekter.filter(p => p.organisasjon === o.id))); return g; }).filter(g => g.children.length) : valg(prosjekter));
  if (!orger.length) return tom("Du er ikke med i noe ennå", "Be den som eier prosjektet om en invitasjon, og åpne den i appen."); if (!prosjekter.length) return tom("Ingen prosjekter ennå", "Del et prosjekt fra appen, så kommer det hit.");
  const til = lager.getItem("til"); lager.removeItem("til"); aapne((location.hash || til || "").slice(1) || (prosjekter.find(p => p.kode) ?? prosjekter[0]).id);
}

const meny = paa => { $("#meny").hidden = !paa; $("#profil").setAttribute("aria-expanded", paa); };
$("#google").addEventListener("click", loggInn); $("#prosjekt").addEventListener("change", e => aapne(e.target.value)); $("#profil").addEventListener("click", () => meny($("#meny").hidden));
addEventListener("pointerdown", e => { if (!e.target.closest("#meny, #profil")) meny(false); }); addEventListener("blur", () => meny(false)); addEventListener("keydown", e => { if (e.key === "Escape") meny(false); });
$("#ut").addEventListener("click", () => { meny(false); if (oekt) fetch(`${oppsett.url}/auth/v1/logout?scope=local`, { method: "POST", headers: { apikey: oppsett.nokkel, authorization: `Bearer ${oekt.token}` } }).catch(() => {}); history.replaceState(null, "", location.pathname); glem(); });

const q = new URLSearchParams(location.search), kode = q.get("code"), bevis = lager.getItem("bevis"); if (location.search) history.replaceState(null, "", location.pathname + location.hash);
try {
  if (kode && bevis) { lager.removeItem("bevis"); await auth("token?grant_type=pkce", { auth_code: kode, code_verifier: bevis }); }
  if (oekt) await start(); else glem(q.has("error") ? "Innloggingen ble avbrutt." : "");
} catch (e) { glem(e instanceof Utlogget ? "Logg inn på nytt." : "Får ikke kontakt. Prøv igjen om litt."); }
