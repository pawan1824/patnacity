"use strict";(function(){const a=window.BB=window.BB||{};if(/[?&]shops3d=0/.test(location.search))return;const n=window.THREE,T=2.55,r=a.Shops3D={ok:!1,state:"loading",count:0,states:[0,0,0,0]},p=!!(!a.PHQ&&(a.TOUCH||window.matchMedia&&matchMedia("(pointer: coarse)").matches||/[?&]touch=1/.test(location.search))||/[?&]low=1|[?&]preset=low/.test(location.search)||a.settings&&a.settings.quality==="low"),d=new n.DataTexture(new Uint8Array([150,135,112,0]),1,1);d.colorSpace=n.SRGBColorSpace,d.needsUpdate=!0;const c=r.U={shTex:{value:d},shGlow:{value:.22},shWin:{value:0}},v="assets/scene/shops-1k.webp",u="assets/scene/shops.webp",g=e=>{if(e.colorSpace=n.SRGBColorSpace,e.wrapS=e.wrapT=n.ClampToEdgeWrapping,e.generateMipmaps=!e.isCompressedTexture,e.minFilter=n.LinearMipmapLinearFilter,e.magFilter=n.LinearFilter,e.anisotropy=p?2:8,e.userData.noKtx=!0,e.needsUpdate=!0,r.ok&&a.R3&&a.R3.renderer)try{a.R3.renderer.initTexture(e)}catch{}const s=c.shTex.value;c.shTex.value=e,s&&s!==e&&s.dispose(),r.ok=!0,r.state="loaded"},x=e=>{r.state="failed: "+(e&&e.message),console.warn("[shops3d] plain rooms:",e&&e.message)};if(typeof createImageBitmap=="function"&&n.ImageBitmapLoader){const e=new n.ImageBitmapLoader;e.setOptions({imageOrientation:"flipY",premultiplyAlpha:"none",colorSpaceConversion:"none"});const s=i=>e.loadAsync(i).then(h=>{const l=new n.Texture(h);return l.flipY=!1,l}),t=a.KTX,o=i=>(t&&t.texfast?t.fast(i===u?"shops":"shops-1k",()=>s(i)):s(i)).then(g);if(o(v).catch(x),!p){let i=0;const h=setInterval(()=>{!r.ok||!a.mode||a.mode==="title"||a.mode==="loading"||a.R3&&a.R3.ring&&a.R3.ring.gen&&!a.R3.ring.parked||++i<4||(clearInterval(h),o(u).then(()=>{r.full=!0},()=>{}))},1e3)}}else new n.TextureLoader().loadAsync(v).then(g).catch(x);const B=[[/SAREE|TAILOR/,1],[/MISHTHAN|SWEET/,2],[/MOBILE|CYBER|JEWEL|OPTIC|BANK/,3],[/MEDICAL/,4],[/HARDWARE/,5],[/BOOK|PHOTOSTAT/,6],[/HOTEL|CHAI/,7]],m=(e,s)=>{let t=Math.imul(Math.round(e*10)|0,374761393)^Math.imul(Math.round(s*10)|0,668265263);return t=Math.imul(t^t>>>13,1274126177),(t^t>>>16)>>>0};r.hash=m,r.rect=function(e,s,t,o,i,h){const l=m(o,i);let f=0;if(e===null)f=l%8;else for(const[L,A]of B)if(L.test(e)){f=A;break}const k=Math.max(20,Math.min(62,Math.round(t*10))),C=s===2?3:s===1?1+(l>>>8&1):0;r.count++,r.states[C]++;const S=8*(f+8*(f===1?l>>>4&1:0)+16*(l>>>5&7))+1,M=16*(1+k+64*(C+(h?4:0)))+1;return[S,M,S+k/10,M+T]};const y=["#b8b0a2","#a39c90","#c4b69a","#9fa8a6","#b59f86","#8f8a82"];r.pier=(e,s)=>y[m(e,s)%y.length];const b=`
uniform sampler2D shTex; uniform float shGlow, shWin;
vec4 shCell(float rm, float layer, vec2 p, vec2 gx, vec2 gy) { p = clamp(p, 0.004, 0.996); return textureGrad(shTex, vec2((mod(rm, 4.0) + p.x) * 0.25, 1.0 - (floor(rm * 0.25 + 0.01) + layer * 2.0 + 1.0 - p.y) * 0.25), gx, gy); }
float shN2(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
float shNoise(vec2 p) { vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(shN2(p), shN2(p + vec2(1.0, 0.0)), f.x), mix(shN2(p + vec2(0.0, 1.0)), shN2(p + vec2(1.0, 1.0)), f.x), f.y); }`,w=`
float shRoom = 0.0, shRib = 0.0;
vec3 shPanel(vec2 q, vec2 dx, vec2 dy, float rm, float mir, float st, float sd, float w, vec3 rd) {
  const float H = 2.55, D = 3.0;
  float yb = st < 0.5 ? 2.33 : st < 1.5 ? 1.05 + 0.06 * sd : st < 2.5 ? 1.55 + 0.05 * sd : -1.0; // bottom edge of the shutter
  if (q.y < yb) {
    rd.x = abs(rd.x) < 1e-4 ? 1e-4 : rd.x; rd.y = abs(rd.y) < 1e-4 ? 1e-4 : rd.y;
    vec3 ro = vec3(q.x - w * 0.5, q.y, 0.0);
    float tx = (sign(rd.x) * w * 0.5 - ro.x) / rd.x, ty = ((rd.y > 0.0 ? H : 0.0) - ro.y) / rd.y, t = min(min(tx, ty), D / rd.z);
    vec3 p = ro + rd * max(t, 0.0);
    float k = 3.0 / (3.0 + p.z), fl = mir > 0.5 ? -1.0 : 1.0;
    vec2 sc = vec2(0.25 / w, 0.25 / H), gx = dx * sc, gy = dy * sc;
    vec3 c = shCell(rm, 0.0, vec2(0.5 + fl * p.x / w * k, 0.5 + (p.y / H - 0.5) * k), gx * k, gy * k).rgb;
    float tf = 0.3 / rd.z;
    if (tf < t) { vec3 pf = ro + rd * tf; vec4 f = shCell(rm, 1.0, vec2(0.5 + fl * pf.x / w, pf.y / H), gx, gy); c = mix(c, f.rgb, f.a); }
    c *= 0.84 + 0.045 * sd; // no two shops equally bright
    c *= 1.0 - 0.55 * smoothstep(0.35, 0.0, yb - q.y) * step(0.5, st); // the shutter shades what is just under it
    shRoom = 1.0; return c;
  }
  vec3 c = sd < 1.0 ? vec3(0.36, 0.39, 0.41) : sd < 2.0 ? vec3(0.07, 0.17, 0.33) : sd < 3.0 ? vec3(0.09, 0.23, 0.15) : sd < 4.0 ? vec3(0.27, 0.07, 0.05) : sd < 5.0 ? vec3(0.43, 0.44, 0.43) : sd < 6.0 ? vec3(0.13, 0.30, 0.42) : sd < 7.0 ? vec3(0.47, 0.42, 0.31) : vec3(0.29, 0.31, 0.33);
  vec2 sp = q + vec2(sd * 7.3 + rm * 3.1, rm * 1.7); float low = max(yb, 0.0);
  float fw = abs(dx.y) + abs(dy.y);
  if (q.y > 2.33) { float a = (q.y - 2.33) / 0.22; shRib = (a - 0.45) * 1.7; c *= 0.55 + 0.35 * a; } // the roll in its box
  else {
    float f = fract(q.y / 0.078), fade = 1.0 - smoothstep(0.25, 0.8, fw / 0.078);
    shRib = (f - 0.5) * 1.5 * fade; c *= mix(1.0, 0.55 + 0.45 * smoothstep(0.0, 0.22, f), fade);
    if (q.y < low + 0.07) { c = vec3(0.16); shRib = 0.0; } // bottom rail
    float hx = abs(q.x - w * 0.5); if (hx < 0.09 && abs(q.y - low - 0.16) < 0.028) { c = vec3(0.5, 0.42, 0.2); shRib = 0.4; } // handle and lock
  }
  float grime = shNoise(sp * vec2(5.0, 1.3)) * 0.6 + shNoise(sp * vec2(19.0, 4.0)) * 0.4;
  c = mix(c, vec3(0.32, 0.27, 0.2), 0.34 * smoothstep(1.1, 0.0, q.y - low) * (0.4 + grime)); // road dust
  c = mix(c, vec3(0.24, 0.1, 0.04), 0.45 * smoothstep(0.74, 0.92, grime)); // rust
  return c * (0.86 + 0.28 * grime);
}`,R=`#include <lights_fragment_end>
if (shRoom > 0.5) { reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0); } // the picture already holds the room's own light: no sun on it`,U=`#include <normal_fragment_maps>
if (shRib != 0.0) normal = normalize(normal + shUpV * shRib);`,H=`
vec3 shUpV = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
{
  vec2 shDx = dFdx(vMapUv), shDy = dFdy(vMapUv);
  if (vMapUv.y > 8.0) {
    float kx = floor(vMapUv.x * 0.125), ky = floor(vMapUv.y * 0.0625);
    vec2 q = vec2(vMapUv.x - kx * 8.0, vMapUv.y - ky * 16.0) - 1.0;
    float sd = floor(kx * 0.0625); kx -= sd * 16.0; float mir = floor(kx * 0.125), rm = kx - mir * 8.0;
    float st = floor((ky - 1.0) / 64.0 + 0.001), w = (ky - 1.0 - st * 64.0) * 0.1, pr = 1.0;
    if (st > 3.5) { st -= 4.0; q.x -= 0.15; w -= 0.3; pr = step(0.0, q.x) * step(q.x, w); }
    vec3 nV = normalize(vNormal), rv = -normalize(vViewPosition), tV = cross(shUpV, nV);
    if (pr < 0.5) diffuseColor.rgb = vColor * (0.8 + 0.2 * smoothstep(0.0, 0.05, q.x < 0.0 ? -q.x : q.x - w)); // a pier, its edge in shade
    else diffuseColor.rgb = shPanel(q, shDx, shDy, rm, mir, st, sd, w, vec3(dot(rv, tV), dot(rv, shUpV), max(0.02, -dot(rv, nV))));
    if (shRoom > 0.5) totalEmissiveRadiance += diffuseColor.rgb * (shGlow + shWin * (0.08 + 0.01 * sd)); // tube light after dark
  }
}`;r.patch=function(e){const s=e.onBeforeCompile,t=e.customProgramCacheKey?e.customProgramCacheKey():"";e.onBeforeCompile=function(o,i){s&&s.call(this,o,i),o.uniforms.shTex=c.shTex,o.uniforms.shGlow=c.shGlow,o.uniforms.shWin=c.shWin,o.fragmentShader=o.fragmentShader.replace("#include <common>","#include <common>"+b+w).replace("#include <color_fragment>","#include <color_fragment>"+H).replace("#include <normal_fragment_maps>",U).replace("#include <lights_fragment_end>",R)},e.customProgramCacheKey=()=>t.length<40?t+"|shops3d":"props|shops3d"};const q=`
          float shIn = 0.0, shB = 0.0, shRm = 0.0, shSt = 0.0, shSd = 0.0, shH = 0.0; // shB: 0 wall, 0.8 the step, 1 and a bit a board (the bit is how much it glows after dark)
          vec2 shQ = vec2(0.0), shUv = vMapUv;
          if (bbPlain < 0.5 && ((ci > 1.5 && ci < 2.5) || (ci > 3.5 && ci < 4.5))) {
            float ub = vMapUv.x * 4.0, bn = floor(ub), fx = (ub - bn) * 3.0, fy = fract(vMapUv.y) * 3.2;
            vec3 k3 = floor(vColor * 255.0 + 0.5);
            shH = fract(sin(dot(vec3(k3.x + k3.y * 3.0, k3.z + floor(vBld.y + 0.5) * 2.0, floor(vWN.x * 40.0 + 0.3) + floor(vWN.z * 40.0 + 0.3) * 1.7), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
            shRm = mod(floor(shH * 8.0) + bn * (fract(shH * 8.0) < 0.5 ? 3.0 : 5.0), 8.0); // eight kinds of shop, no two alike side by side
            float g = fract(shH * 7.0 + bn * 0.618034); shSt = g < 0.6 ? 0.0 : g < 0.71 ? 1.0 : g < 0.82 ? 2.0 : 3.0;
            shSd = floor(fract(shH * 23.0 + bn * 0.381966) * 8.0);
            if (fx > 0.12 && fx < 2.88 && fy > 0.2 && fy < 2.55) { shIn = 1.0; shQ = vec2(fx - 0.12, (fy - 0.2) * 1.0851); }
            else if (fx > 0.08 && fx < 2.92 && fy > 2.62 && fy < 3.17) { // the board that goes with the goods, one of eight wordings; the sheet holds it on its side where the openings were
              shB = shSt < 2.5 ? 1.3 : 1.04; float a = floor(fract(shH * 91.0 + bn * 0.37) * 8.0);
              off = vec2(shRm < 3.5 ? 0.0 : 0.5, 0.25); vo = vec2(mod(a, 2.0), floor(mod(a, 4.0) * 0.5)) * 0.5;
              shUv = vec2(mod(shRm, 4.0) * 3.0 + 0.12 + 1.38 * (floor(a * 0.25) + 1.0 - clamp((fy - 2.62) / 0.55, 0.03, 0.97)), 0.2 + 2.35 * clamp((fx - 0.08) / 2.84, 0.01, 0.99)) / vec2(12.0, 3.2);
              g0 = vec2(-1.338, 1.5515) * g0.yx; g1 = vec2(-1.338, 1.5515) * g1.yx;
            } else if (fy < 0.21) shB = 0.8;
          }`,E=`
          if (shIn > 0.5) {
            vec2 mS = vec2(24.0, 6.9446) / sc;
            vec3 c = shPanel(shQ, g0 * mS, g1 * mS, shRm, shRm > 0.5 && shRm < 1.5 && shH > 0.5 ? 1.0 : 0.0, shSt, shSd, 2.76, vec3(-bbVt.x, -bbVt.y, bbVz));
            float ex = min(shQ.x, 2.76 - shQ.x), vl = fract(shH * 5.0 + shRm * 0.27);
            c *= (0.6 + 0.4 * smoothstep(0.0, 0.07, ex)) * (1.0 - 0.5 * smoothstep(0.3, 0.0, 2.55 - shQ.y)); // shade from the piers and the board
            float hem = 2.2 + 0.05 * abs(sin(shQ.x * 11.38));
            if (shSt < 0.5 && vl < 0.42 && shQ.y > hem) { // a striped cloth hung across the top of the opening
              vec3 s1 = vl < 0.14 ? vec3(0.45, 0.05, 0.04) : vl < 0.28 ? vec3(0.04, 0.17, 0.38) : vec3(0.05, 0.27, 0.12);
              c = (mod(floor(shQ.x * 3.623), 2.0) < 0.5 ? s1 : vec3(0.72, 0.69, 0.6)) * (0.62 + 0.38 * smoothstep(hem, 2.55, shQ.y)); shRoom = 0.0; shRib = -0.25;
            }
            diffuseColor = vec4(c, shRoom > 0.5 ? 9.0 : 5.0 + shRib); // the unused alpha of this solid wall remembers the kind of pixel for the lighting below: 1 wall, 9 room, 5 and a bit shutter or cloth (the bit is the tilt)
            bbEmit = shRoom * c * (shGlow + uWinOn * (fract(shH * 11.0 + shRm * 0.61) < 0.85 ? 0.08 + 0.01 * shSd : 0.02));
          } else {`;r.patchFacade=function(e){let s=e.fragmentShader;const t=[],o=(i,h,l)=>{if(s.indexOf(i)<0){l?t.push(i.slice(0,50)):(r.missed=r.missed||[]).push(i.slice(0,50));return}s=s.replace(i,()=>h)};if(o("vec4 dd0 = textureGrad(dMapF, ATLAS(vMapUv), g0, g1);",q.trim(),!0),o("vec2 uvP = vMapUv;","float glassK = 0.0;"+E+`
          vec4 dd0 = textureGrad(dMapF, ATLAS(vMapUv), g0, g1);
          vec2 uvP = shUv;`,!0),o("float glassK = smoothstep(","glassK = smoothstep(",!0),o("diffuseColor.rgb *= mix(vec3(1.0), vColor, tintK);",`diffuseColor.rgb *= mix(vec3(1.0), vColor, tintK);
          if (shB > 1.0) bbEmit = facC.rgb * uWinOn * (shB - 1.0);
          else if (shB > 0.5) diffuseColor.rgb *= 1.8; // the step stands out in the open: not as dark as the foot of a wall
          }`,!0),o("#include <common>","#include <common>"+b+w,!0),o("#include <lights_fragment_end>",R.replace("shRoom > 0.5","diffuseColor.a > 8.0"),!0),o("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (diffuseColor.a > 1.5 && diffuseColor.a < 8.0) normal = normalize(normal + (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz * (diffuseColor.a - 5.0));`,!0),t.length)throw new Error("facade shader lines not found: "+t.join(" | "));o("onWall = 1.0 - 0.6 * glassK;","onWall = (1.0 - 0.6 * glassK) * (1.0 - 0.7 * min(shB, 1.0));"),o(" diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.0, 1.0, vBW.y / 8.0));"," if (diffuseColor.a < 1.5) diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.0, 1.0, vBW.y / 8.0));"),e.uniforms.shTex=c.shTex,e.uniforms.shGlow=c.shGlow,e.uniforms.shWin=c.shWin,e.fragmentShader=s,r.facade=!0}})();
