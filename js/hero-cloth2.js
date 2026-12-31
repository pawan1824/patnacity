"use strict";(function(){const h=window.BB=window.BB||{},i=h.HeroDress;if(!i||/[?&]cloth2=0/.test(location.search))return;const n=new Set(((/[?&]c2no=([\w,]+)/.exec(location.search)||[])[1]||"").split(",")),f=h.HeroCloth2={mats:0,missed:[]},r=e=>n.has(e)?"0.0":"1.0",d=`
varying vec3 vC2p, vC2n;
float c2H = 0.0, c2Cloth = 0.0;
float c2Hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float c2Noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(c2Hash(i), c2Hash(i + vec3(1,0,0)), f.x), mix(c2Hash(i + vec3(0,1,0)), c2Hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(c2Hash(i + vec3(0,0,1)), c2Hash(i + vec3(1,0,1)), f.x), mix(c2Hash(i + vec3(0,1,1)), c2Hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
// a line of half width w round d = 0, smoothed to the pixel; it fades out where it would be thinner than a pixel
float c2Line(float d, float w) { float a = max(fwidth(d), 1e-4); return (1.0 - smoothstep(w - a * 0.5, w + a * 0.5, abs(d))) * clamp(2.5 * w / a, 0.0, 1.0); }
float c2Dash(float t) { float q = t * 2.6, a = fwidth(q); return mix(smoothstep(0.18, 0.30, abs(fract(q) - 0.5)), 0.6, clamp(a * 2.0 - 0.3, 0.0, 1.0)); }
float c2Fade(vec3 q) { vec3 w = fwidth(q); return 1.0 - smoothstep(0.4, 0.9, max(w.x, max(w.y, w.z))); }`,m=(e,a)=>`
#ifdef USE_MAP
{ vec3 p = vC2p; float x = p.x, y = p.y, z = p.z, ax = abs(x), side = x < 0.0 ? -1.0 : 1.0;
  float shirt = hdW.g, jean = hdW.b, skin = hdW.r, lum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  float arm = smoothstep(19.0, 23.0, ax) * step(70.0, y) * step(y, 150.0), along = (ax - 21.0) * 0.72 - (y - 142.8) * 0.69;
  float none = 1.0 - clamp((skin + shirt + jean) * 1.6, 0.0, 1.0);
  float gap = 2.2 + 4.6 * smoothstep(140.0, 100.0, y) + 1.2 * smoothstep(96.0, 80.0, y) + 0.8 * sin(y * 0.17 + 1.0) + (x > 0.0 ? 0.4 : -0.3); // the shirt hangs open
  float tee = none * step(0.0, z) * step(80.0, y) * step(y, 139.0) * smoothstep(gap + 0.6, gap - 0.4, ax) * smoothstep(0.10, 0.22, lum);
  float bag = none * step(z, -5.0) * step(96.0, y) * step(y, 140.0) * step(lum, 0.22);
  float worn = ${a?"hcOn":"0.0"}; // an outfit from the picker has its own placket and trim
  c2Cloth = clamp(shirt + jean + tee + bag, 0.0, 1.0);
  float nz = ${e?"0.5":"c2Noise(p * 0.22)"}, nz2 = ${e?"0.5":"c2Noise(p * 0.71)"}; // Low: the sharper check, the colours and the matte finish only

  // ---- colour: dye that has been washed a few times
  float K = ${r("colour")};
  if (K > 0.5) {
    if (worn < 0.5) { // the check, drawn again sharp over the soft one on the sheet (same places), with its thin threads
      vec2 q = vec2(vMapUv.x, 1.0 - vMapUv.y) * 1024.0 / 66.0, f = fract(q) - 0.5, a = max(fwidth(q), vec2(1e-4));
      vec2 b = smoothstep(vec2(0.25) + a, vec2(0.25) - a, abs(f));
      float cream = max(c2Line(f.x, 0.018), c2Line(f.y, 0.018)), navy = max(c2Line(abs(f.x) - 0.36, 0.022), c2Line(abs(f.y) - 0.36, 0.022));
      vec3 t = diffuseColor.rgb * (1.06 - 0.17 * b.x) * (1.06 - 0.17 * b.y);
      t = mix(t, vec3(0.50, 0.40, 0.28) * (0.20 + lum * 2.4), cream * 0.34);
      t = mix(t, vec3(0.020, 0.022, 0.045), navy * 0.45);
      t = mix(vec3(dot(t, vec3(0.2126, 0.7152, 0.0722))), t, 0.84); // a plant red, not a screen red
      diffuseColor.rgb = mix(diffuseColor.rgb, t, shirt);
    }
    // indigo: greyer and paler where it rubs, uneven warp yarns running down the leg
    float warp = ${e?"0.5":"c2Noise(vec3((x + z) * 2.6, y * 0.12, (x - z) * 2.6))"}, warpF = c2Fade(vec3((x + z) * 2.6, (x - z) * 2.6, 0.0));
    float rub = smoothstep(0.4, 0.9, nz) * 0.5 + (warp - 0.5) * warpF;
    vec3 dj = mix(vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), diffuseColor.rgb, 0.80);
    dj = dj * (1.18 + 0.36 * (warp - 0.5) * warpF) + vec3(0.012, 0.018, 0.028) * max(rub, 0.0); // a washed indigo, so the creases can be seen
    float dl = dot(dj, vec3(0.2126, 0.7152, 0.0722)); dj *= min(1.0, (0.070 + max(dl - 0.070, 0.0) * 0.40) / max(dl, 1e-4)); // no wet-looking pale streaks
    diffuseColor.rgb = mix(diffuseColor.rgb, dj, jean * (1.0 - worn * 0.5));
    float sl = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb *= 1.0 - shirt * (1.0 - worn) * (1.0 - min(1.0, (0.09 + max(sl - 0.09, 0.0) * 0.5) / max(sl, 1e-4)));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.94, 0.91, 0.84), tee); // unbleached cotton
  }

  // ---- weave and slub: cotton threads, denim twill, knit ribs, the bag's canvas
  float W = ${e?"0.0":r("weave")};
  if (W > 0.5) {
    vec3 s = vec3(x * 3.1, y * 3.1, z * 3.1); float sf = c2Fade(s);
    float slub = (c2Noise(s * vec3(1.0, 0.18, 1.0)) - 0.5) + (c2Noise(s * vec3(0.18, 1.0, 0.18)) - 0.5), grain = (c2Noise(s) - 0.5) * sf;
    float tw = (ax + z * 0.6 + y) * 2.7, twill = sin(tw * 6.2832) * (1.0 - smoothstep(0.25, 0.6, fwidth(tw)));
    float rib = sin((x + z * 0.5) * 2.4 * 6.2832) * (1.0 - smoothstep(0.25, 0.6, fwidth((x + z * 0.5) * 2.4)));
    float tone = 1.0 + shirt * (0.17 * slub * sf + 0.20 * grain) + jean * (0.13 * twill + 0.22 * grain) + tee * (0.025 * rib + 0.22 * grain) + bag * (0.30 * grain + 0.10 * slub * sf);
    diffuseColor.rgb *= tone;
    c2H += (shirt * 0.035 * grain + jean * 0.030 * twill + tee * 0.010 * rib + bag * 0.08 * grain) * sf;
  }

  // ---- creases where a body bends; the sheet's own relief stays under them
  float F = ${e||n.has("folds")?"0.0":"1.0"};
  if (F > 0.5) {
    float w1 = nz * 7.0, ridge = 0.0;
    float elbow = shirt * arm * exp(-pow((along - 24.0) / 7.0, 2.0)); ridge += elbow * sin(along * 1.55 + z * 0.55 + w1) * 0.9;
    float waist = shirt * (1.0 - arm) * smoothstep(86.0, 94.0, y) * (1.0 - smoothstep(103.0, 117.0, y)); ridge += waist * sin(y * 0.82 + x * 0.16 * side + w1) * (0.5 + 0.5 * nz2) * 0.8;
    float pit = shirt * (1.0 - arm) * exp(-pow((ax - 14.0) / 5.0, 2.0) - pow((y - 128.0) / 9.0, 2.0)); ridge += pit * sin((y - ax * 1.1) * 0.95 + w1) * 0.8;
    float lap = jean * step(0.0, z) * smoothstep(68.0, 74.0, y) * (1.0 - smoothstep(84.0, 90.0, y)) * (1.0 - smoothstep(7.0, 14.0, ax)); ridge += lap * sin((y - ax * 0.75) * 1.25 + w1 * 0.6) * 0.8; // whiskers at the hip
    float knee = jean * exp(-pow((y - 49.0) / 6.0, 2.0)) * smoothstep(3.0, -2.0, z); ridge += knee * sin(y * 1.25 + x * 0.35 + w1) * 1.0;
    float kneeF = jean * exp(-pow((y - 46.0 - 0.25 * ax) / 8.0, 2.0)) * step(0.0, z); ridge += kneeF * sin(y * 0.78 - ax * 0.45 + w1 * 0.8) * 0.75;
    float thigh = jean * smoothstep(52.0, 60.0, y) * (1.0 - smoothstep(68.0, 76.0, y)) * step(0.0, z); ridge += thigh * sin((y + ax * 1.3) * 0.62 + w1) * 0.35;
    float stack = jean * smoothstep(9.0, 13.0, y) * (1.0 - smoothstep(19.0, 29.0, y)); ridge += stack * sin(y * 1.05 + x * 0.45 * side + z * 0.3 + w1) * 1.0;
    ridge = sign(ridge) * pow(abs(ridge), 1.4); // round backs, tight valleys
    c2H += ridge * 0.34;
    diffuseColor.rgb *= 1.0 + 0.10 * ridge - 0.07 * abs(ridge) * step(ridge, 0.0);
  }

  // ---- seams and stitching
  float S = ${e?"0.0":r("stitch")};
  if (S > 0.5) {
    // one centimetre down the body, as a step on the sheet: so a hem is found wherever the cloth ends
    vec3 px = dFdx(p), py = dFdy(p); vec2 ux = dFdx(vMapUv), uy = dFdy(vMapUv);
    vec3 dn = mix(vec3(0.0, -1.0, 0.0), vec3(side * 0.69, -0.72, 0.0), arm); // down the arm on the sleeves
    float aa = dot(px, px), ab = dot(px, py), bb = dot(py, py), det = max(aa * bb - ab * ab, 1e-9), ta = dot(px, dn), tb = dot(py, dn);
    vec2 step1 = clamp((ux * (bb * ta - ab * tb) + uy * (aa * tb - ab * ta)) / det, vec2(-0.02), vec2(0.02));
    vec3 m1 = texture2D(hdMask, vMapUv + step1 * 1.1).rgb, m2 = texture2D(hdMask, vMapUv + step1 * 2.1).rgb;
    float hemS = shirt * smoothstep(0.55, 0.85, m1.g) * (1.0 - smoothstep(0.2, 0.6, m2.g)); // shirt and sleeve hems
    float hemJ = jean * step(y, 20.0) * smoothstep(0.55, 0.85, m1.b) * (1.0 - smoothstep(0.2, 0.6, m2.b));
    float run = x + z * 0.8, dash = c2Dash(run);
    // where the front and the back pieces meet: the line where the rest surface faces straight out to the side
    vec3 nn = normalize(vC2n);
    float out1 = smoothstep(0.80, 0.93, nn.x * side), inn = smoothstep(0.80, 0.93, -nn.x * side) * jean * step(y, 68.0);
    float sideD = nn.z / max(length(fwidth(nn)) / max(length(fwidth(p)), 1e-4), 0.03); // cm from that line
    float sideOn = max(out1 * (1.0 - arm) * step(y, 128.0), inn);
    float vdash = c2Dash(y);
    float seam = c2Line(sideD, 0.11) * sideOn, sideSt = c2Line(abs(sideD) - 0.55, 0.11) * sideOn * vdash;
    // shoulders, the back yoke, the middle of the back and seat
    float ah = along - 1.2, armhole = shirt * step(127.0, y) * step(15.0, ax) * step(ax, 26.0);
    seam = max(seam, c2Line(ah, 0.12) * armhole);
    float st = max(sideSt, c2Line(ah - 0.55, 0.09) * armhole * c2Dash(y + z));
    float yoke = shirt * (1.0 - arm) * step(z, -2.0) * step(ax, 17.0);
    seam = max(seam, c2Line(y - 137.6 - 0.7 * cos(x * 0.19), 0.13) * yoke);
    st = max(st, c2Line(y - 136.9 - 0.7 * cos(x * 0.19), 0.09) * yoke * c2Dash(x));
    // the open front: a band folded back, stitched twice
    float band = shirt * (1.0 - worn) * step(1.0, z) * (1.0 - arm) * step(80.0, y) * step(y, 138.0);
    seam = max(seam, c2Line(ax - gap - 2.7, 0.12) * band);
    st = max(st, max(c2Line(ax - gap - 2.2, 0.09), c2Line(ax - gap - 0.55, 0.09)) * band * vdash);
    float placketHi = band * smoothstep(gap + 0.2, gap + 0.6, ax) * (1.0 - smoothstep(gap + 2.4, gap + 2.7, ax));
    // cuffs where the sleeves are rolled, and the leg's inner and outer seams
    float cuff = shirt * arm * (1.0 - smoothstep(0.0, 0.5, abs(along - 29.0) - 2.6));
    st = max(st, shirt * arm * max(c2Line(along - 26.9, 0.09), c2Line(along - 31.0, 0.09)) * c2Dash((z + y) * 1.3) * (1.0 - worn));
    st = max(st, max(hemS, hemJ) * dash);
    // the tee's ribbed neck
    float neck = y - (136.8 + ax * ax * 0.16);
    seam = max(seam, tee * c2Line(neck + 1.6, 0.10)); st = max(st, tee * c2Line(neck + 2.05, 0.08) * c2Dash(x));

    seam *= c2Cloth * (1.0 - skin); st *= c2Cloth * (1.0 - skin);
    diffuseColor.rgb *= (1.0 - (0.42 - 0.14 * jean) * seam) * (1.0 + 0.07 * placketHi + 0.05 * cuff * sin(along * 2.4));
    // thread: tobacco gold on denim, a pale tone of the cloth elsewhere
    vec3 thread = mix(diffuseColor.rgb * 1.6 + 0.05, vec3(0.30, 0.15, 0.040), jean);
    diffuseColor.rgb = mix(diffuseColor.rgb, thread, st * mix(0.55, 0.85, jean));
    c2H += -0.14 * seam + 0.05 * st + 0.10 * placketHi + 0.08 * max(hemS, hemJ) + 0.09 * cuff;
  }
  diffuseColor.rgb = clamp(diffuseColor.rgb, 0.0, 0.9);
}
#endif`,p=`
  { vec3 sp = -vViewPosition, sx = dFdx(sp), sy = dFdy(sp), N = normal; float H = c2H * 0.08;
    vec3 R1 = cross(sy, N), R2 = cross(N, sx); float det = dot(sx, R1) * faceDirection;
    vec3 g = sign(det) * (dFdx(H) * R1 + dFdy(H) * R2);
    if (abs(det) > 1e-9) normal = normalize(abs(det) * N - g); }
`,x=`
  normal = normalize(mix(normal, normalize(vNormal) * faceDirection, 0.35 * c2Cloth)); // the sheet's relief is deep enough to read as crumpled plastic
  material.roughness = mix(material.roughness, 0.98, c2Cloth);
  material.specularColor *= 1.0 - 0.75 * c2Cloth;
  material.specularF90 *= 1.0 - 0.85 * c2Cloth;
`,s=(e,a,c,l)=>e.indexOf(a)<0?(f.missed.push(l),e):e.replace(a,()=>c),g=(e,a)=>{if(!e||e.userData.c2)return e;e.userData.c2=1,f.mats++;const c=e.onBeforeCompile,l=e.customProgramCacheKey;return e.onBeforeCompile=function(o,v){c.call(this,o,v);let t=o.fragmentShader;const b=t.indexOf("uniform float hcOn")>=0;t=s(t,"#include <roughnessmap_fragment>",m(a,b)+`
#include <roughnessmap_fragment>`,"cloth"),a||(t=s(t,"#include <emissivemap_fragment>",p+"#include <emissivemap_fragment>","bump")),n.has("matte")||(t=s(t,"#include <lights_physical_fragment>","#include <lights_physical_fragment>"+x,"matte"),t=s(t,"(1.0 - hdW.r) * (rim * 0.26 + wrap * 0.08)","(1.0 - hdW.r) * (rim * 0.10 + wrap * 0.07)","rim")),o.fragmentShader=d+`
`+t,o.vertexShader=`varying vec3 vC2p, vC2n;
`+s(o.vertexShader,"#include <begin_vertex>",`#include <begin_vertex>
  vC2p = position; vC2n = normal;`,"vertex")},e.customProgramCacheKey=function(){return l.call(this)+"-c2"},e},u=i.material;i.material=function(e,a){return g(u.apply(i,arguments),!!a)}})();
