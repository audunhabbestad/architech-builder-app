// Materialene. Moensteret legges paa etter hvor flaten er i verden, slik det gjoeres i Unreal, saa ingenting trenger egne uv-er.
import * as T from "three";
const last = new T.TextureLoader(), teks = new Map(); export let skarphet = { value: 8 };
export function tekstur(navn, farge = true) {
  if (!teks.has(navn)) { const t = last.load(`teksturer/${navn}.jpg`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = skarphet.value; t.colorSpace = farge ? T.SRGBColorSpace : T.NoColorSpace; t.flipY = false; teks.set(navn, t); }
  return teks.get(navn);
}
export const VERDEN = { v: "varying vec3 vWP; varying vec3 vWN;\n", v2: "\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);", f: "varying vec3 vWP; varying vec3 vWN;\n" };
export const NORMALKODE = `
vec3 tilVisning(vec3 n) { return normalize((viewMatrix * vec4(n, 0.0)).xyz); }`;
function flate(m) {
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 1, metalness: m.metall || 0 }), f = m.srgb && !m.farge ? new T.Color().setRGB(...m.srgb, T.SRGBColorSpace) : m.srgb ? new T.Color().setRGB(...m.srgb, T.SRGBColorSpace) : new T.Color(...m.farge);
  mat.color = f; mat.envMapIntensity = 1;
  const u = { ruhet: { value: new T.Vector2(...m.ruhet) } };
  if (m.tekstur) Object.assign(u, { fk: { value: tekstur(m.tekstur + "_C") }, nk: { value: tekstur(m.tekstur + "_N", false) }, str: { value: m.str }, vinkel: { value: new T.Vector2(Math.cos(m.vinkel), Math.sin(m.vinkel)) }, staaende: { value: m.staaende }, norm: { value: m.norm } });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = VERDEN.v + s.vertexShader.replace("#include <project_vertex>", VERDEN.v2 + "\n#include <project_vertex>");
    s.fragmentShader = VERDEN.f + NORMALKODE + "uniform vec2 ruhet;" + (m.tekstur ? "uniform sampler2D fk, nk; uniform float str, staaende, norm; uniform vec2 vinkel; vec3 tU, tV; vec2 fUV; float lysh;" : "") + "\n" + s.fragmentShader
      .replace("#include <map_fragment>", m.tekstur ? `vec3 wn = normalize(vWN) * faceDirection, n0 = wn.xzy, w0 = vWP.xzy;
        if (abs(n0.z) > 0.7) { tU = vec3(vinkel.x, vinkel.y, 0.0); tV = vec3(-vinkel.y, vinkel.x, 0.0); fUV = vec2(dot(w0, tU), dot(w0, tV)); }
        else { vec2 t = normalize(vec2(-n0.y, n0.x) + 1e-5); tU = vec3(t, 0.0); tV = vec3(0.0, 0.0, -1.0); fUV = vec2(dot(w0.xy, t), -w0.z); }
        if (staaende > 0.5) { fUV = fUV.yx; vec3 k = tU; tU = tV; tV = k; } fUV /= str;
        vec3 tx = texture2D(fk, fUV).rgb; lysh = dot(tx, vec3(0.3, 0.6, 0.1)); diffuseColor.rgb *= tx;` : "")
      .replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nfloat faceDirection = gl_FrontFacing ? 1.0 : - 1.0;")
      .replace("#include <roughnessmap_fragment>", m.tekstur ? "float roughnessFactor = mix(ruhet.x, ruhet.y, clamp(0.55 + (lysh - 0.5) * 0.5, 0.0, 1.0));" : "float roughnessFactor = mix(ruhet.x, ruhet.y, 0.5);")
      .replace("#include <normal_fragment_begin>", T.ShaderChunk.normal_fragment_begin.replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", ""))
      .replace("#include <normal_fragment_maps>", m.tekstur ? "vec3 tn = texture2D(nk, fUV).xyz * 2.0 - 1.0; vec3 nn = normalize(n0 * max(tn.z, 0.05) + (tU * tn.x + tV * tn.y) * norm); normal = tilVisning(nn.xzy);" : "");
  };
  mat.customProgramCacheKey = () => "flate" + !!m.tekstur; return mat;
}
function glass(m) {
  const [a, b] = m.tetthet, mat = new T.MeshStandardMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, roughness: Math.max(m.ruhet[0], .03), metalness: 0 });
  mat.color = m.srgb ? new T.Color().setRGB(...m.srgb, T.SRGBColorSpace) : new T.Color(...m.farge); mat.envMapIntensity = 1.6;
  mat.onBeforeCompile = s => { s.uniforms.tett = { value: new T.Vector2(a, b) }; s.fragmentShader = "uniform vec2 tett;\n" + s.fragmentShader.replace("#include <opaque_fragment>", "float fr = 0.04 + 0.96 * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 4.0); diffuseColor.a = mix(tett.x, max(tett.x, tett.y), fr);\n#include <opaque_fragment>"); };
  mat.customProgramCacheKey = () => "glass"; mat.userData.glass = true; return mat;
}
export function lagMateriale(m) {
  if (m.slag === "glass" || m.slag === "vann") return glass(m);
  if (m.slag === "lampe") return new T.MeshStandardMaterial({ color: new T.Color(...m.farge), emissive: new T.Color(...m.lys), emissiveIntensity: 2.2, side: T.DoubleSide });
  return flate({ ruhet: [.7, .95], ...m });
}
