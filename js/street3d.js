"use strict";(function(){const o=window.BB=window.BB||{};if(/[?&]street3d=0/.test(location.search))return;const c=window.THREE,s=o.Street3D={state:"loading",mats:0};s.TONE={grey:0,dust:1,beige:2,concrete:3,dark:4},s.FOOT={broken:5,hex:6,red:7,brick:7,grey:8},s.KERB=9,s.KERBP=10,s.KERBRW=11,s.enc=(a,n,m,t,e)=>(a.r=t,a.g=(n*16+m*8+.5)/255,a.b=e,a);const i=!/[?&]scanroad=0/.test(location.search),P=i?"street2":"street",f=i&&!/[?&]streetwear=0/.test(location.search)&&(!(o.Preset&&o.Preset.weak)||/[?&]streetwear=1/.test(location.search))&&!o.TOUCH&&!/[?&]touch=1/.test(location.search)&&!/Android|Mobile|iPhone|iPad|iPod/i.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1||window.matchMedia&&matchMedia("(pointer: coarse)").matches);s.wuv=f;const h=!!(!o.PHQ&&(o.TOUCH||window.matchMedia&&matchMedia("(pointer: coarse)").matches||/[?&]touch=1/.test(location.search))||/[?&]low=1|[?&]preset=low/.test(location.search)||o.settings&&o.settings.quality==="low"),g=(a,n,m,t)=>{const e=new c.DataArrayTexture(a,n,n,m);return e.format=c.RGBAFormat,e.type=c.UnsignedByteType,t&&(e.colorSpace=c.SRGBColorSpace),e.wrapS=e.wrapT=c.RepeatWrapping,e.needsUpdate=!0,e},U=[94,91,87,255,147,139,126,255,150,131,118,255,148,106,92,255,141,137,126,255,157,151,139,255],b=[];for(let a=0;a<6;a++)b.push(128,128,226,255);b.push(0,0,0,255);const u=s.U={stC:{value:g(new Uint8Array(U),1,6,!0)},stN:{value:g(new Uint8Array(b),1,7,!1)}};s.load=async function(a){if(s.started)return;s.started=!0;const n=async(t,e,v,T,w)=>{const k=o.KTX,p=k&&k.texfast?await k.fast(t.replace(/^.*\/|\.\w+$/g,""),()=>null):null;if(p){p.colorSpace=T?c.SRGBColorSpace:c.NoColorSpace,p.wrapS=p.wrapT=c.RepeatWrapping,p.anisotropy=h?2:8,a.initTexture(p);const r=w.value;w.value=p,r.dispose();return}const y=await fetch(t);if(!y.ok)throw new Error(t+" "+y.status);const R=await y.blob(),K={premultiplyAlpha:"none",colorSpaceConversion:"none"},x=o.MEM&&o.MEM.paced&&typeof createImageBitmap=="function"?null:await Promise.all(Array.from({length:v},(r,d)=>createImageBitmap(R,d*e,0,e,e,K))),l=g(null,e,v,T);l.source.dataReady=!1;const B=new c.Vector3;l.minFilter=c.LinearMipmapLinearFilter,l.magFilter=c.LinearFilter,l.anisotropy=h?2:8,l.generateMipmaps=!0;try{for(let r=0;r<v;r++){const d=x?x[r]:await createImageBitmap(R,r*e,0,e,e,K);B.z=r,l.generateMipmaps=r===0||r===v-1;try{a.copyTextureToTexture(new c.Texture(d),l,null,B)}finally{d.close()}await new Promise(z=>setTimeout(z,0))}}catch(r){if(l.dispose(),x)for(const d of x)d.close();throw r}const N=w.value;w.value=l,N.dispose()},m=(t,e)=>Promise.all([n(`assets/scene/${P}-c${t}.webp`,e,6,!0,u.stC),n(`assets/scene/${P}-n${t}.webp`,e,7,!1,u.stN)]);try{if(await m("-s",256),s.state="ready",!h){const t=setInterval(()=>{!o.mode||o.mode==="loading"||o.MEM&&o.MEM.paced&&!(o.R3.playFrames>=4)||(clearInterval(t),m("",512).then(()=>{s.full=!0},()=>{}))},500)}}catch(t){s.state="failed: "+(t&&t.message),console.warn("[street3d] plain colours:",t&&t.message)}};const W=`
    flat varying vec4 stK; flat varying vec3 stT; varying vec3 stP; varying vec2 stU;`,M=!/[?&]light2=0/.test(location.search)&&!/[?&]dayreal=0/.test(location.search),S=a=>M?h?`
          if (!kerb) c += c * vec3(0.6, 0.52, 0.32) * (bbL2.x * (1.0 - uWet) * (mac - 0.98));`:`
          float l2g = bbL2.x * (1.0 - uWet);
          ${a&&!i?"vec4 gp = vec4(dFdx(p), dFdy(p));":""}
          if (l2g > 0.0 && !kerb) {
            float bg = smoothstep(0.72, 1.28, mac);
            c *= mix(vec3(1.0), road ? mix(${i?"vec3(0.96, 0.97, 1.0), vec3(1.3, 1.24, 1.13)":"vec3(0.72, 0.75, 0.81), vec3(1.24, 1.17, 1.04)"}, bg) : mix(vec3(0.76, 0.76, 0.77), vec3(1.14, 1.12, 1.07), bg), l2g * 0.85);
            if (road && wear > 0.002) { float seam = smoothstep(0.12, 0.4, dm.r) * (1.0 - smoothstep(0.55, 0.9, dm.r));
              c *= 1.0 - l2g * 0.36 * seam; }
            ${a?`if (road) stR.b = mix(stR.b, min(stR.b, 0.7), l2g * 0.8 * (1.0 - smoothstep(0.03, 0.17, abs(abs(across * 2.0 - 1.0) - 0.5))));
            ${i?"":`float nd = l2g * (1.0 - smoothstep(40.0, 112.0, length(vViewPosition)));
            float fz = 3.3 / 24.0;
            if (nd > 0.0) c *= mix(1.0, clamp(textureGrad(stC, vec3(p.yx * fz + 0.37, 0.0), gp.yx * fz, gp.wz * fz).g / 0.113, 0.6, 1.5), nd * (road ? 0.55 : 0.3));`}`:""}
          }`:"",C=h&&!/[?&]highfast=0/.test(location.search),$=f?`/*sw*/
            float px = max(length(dFdx(p)), length(dFdy(p))) * 0.125;
            float sw = smoothstep(0.12, 0.65, wear) * (1.0 - smoothstep(0.18, 0.65, px));
            if (sw > 0.01) {
              vec2 m = p * 0.125; bool rib = stU.y < 0.0; float W = rib ? -stU.y : 8.0;
              float a = sin(m.x * 0.21 + 1.7 * sin(m.y * 0.13)), b = sin(m.y * 0.83 + 1.9 * sin(m.x * 0.61)), j = sin(m.x * 4.1 + 2.2 * sin(m.y * 3.3)) * 0.6 + sin(m.y * 11.7 + 5.0 * m.x) * 0.4, aa = 0.02 + px, thin = open * sw / (1.0 + px * 8.0);
              c *= 1.0 - 0.45 * pt * sw * vec3(1.05, 1.0, 0.88);
              if (rib && open > 0.0) {
                // one place for a patch every 5.5 m in each half of the road: a cut right across the half, or a rectangle
                float k = stU.x / 5.5, i = floor(k), sd = step(0.5, across); vec4 r = fract(sin(vec4(i * 12.99 + sd * 78.23 + floor(wear * 255.0 + 0.5) * 0.37) + vec4(0.0, 1.7, 3.9, 5.3)) * 43758.55);
                if (r.w < 0.2 + 0.55 * sw) {
                  bool cut = r.x < 0.22; vec2 q = vec2((k - i - 0.5) * 5.5 - (r.z - 0.5) * 1.6, (across - 0.25 - 0.5 * sd) * W - (cut ? 0.0 : (r.y - 0.5) * W * 0.16));
                  q = abs(q) - (cut ? vec2(0.28 + 0.2 * r.y, W * 0.24) : vec2(0.5 + 1.7 * r.y, W * (0.07 + 0.13 * r.z)));
                  float d = max(q.x, q.y) + j * 0.05 - st * 0.07, in1 = 1.0 - smoothstep(-aa, aa, d), tn = fract(r.x * 7.3);
                  c = mix(c, mix(c, vec3(0.105), 0.3) * (tn < 0.62 ? vec3(0.5, 0.52, 0.56) * (0.9 + 0.5 * r.z) : vec3(1.42, 1.36, 1.24)), in1 * smoothstep(0.0, 0.55, sw) * open);
                  c *= 1.0 - 0.42 * thin * (1.0 - smoothstep(0.015, 0.06, abs(d + 0.02)));
                }
                // a pipe trench along the road for some 40 m, filled with rubble and cement
                float k2 = stU.x / 43.0, i2 = floor(k2); vec2 r2 = fract(sin(vec2(i2 * 9.17 + floor(wear * 255.0 + 0.5) * 0.23) + vec2(0.0, 2.3)) * 43758.55);
                if (r2.x < 0.62 * sw && abs(k2 - i2 - 0.5) < 0.47) {
                  float t = abs(across - 0.16 - 0.68 * r2.y) * W + j * 0.05 - st * 0.08;
                  c = mix(c, vec3(0.175, 0.158, 0.13) * (0.35 + 0.65 * mac + st * 1.2), (1.0 - smoothstep(0.32 - aa, 0.32 + aa, t)) * 0.8 * open * sw);
                  c *= 1.0 - 0.42 * thin * (1.0 - smoothstep(0.02, 0.1, abs(t - 0.32)));
                }
              }
              // the edge of the tar has crumbled: soil and grit up to the kerb, a dark step where the tar begins
              float ed = min(across, 1.0 - across) * W + 9.0 * (1.0 - open) - sw * (0.36 + 0.23 * b + 0.14 * a) - j * 0.09 * sw - st * 0.12, bare = 1.0 - smoothstep(-aa, aa, ed);
              vec3 soil = vec3(0.3, 0.238, 0.165) * (1.0 - 0.45 * uWet);
              c = mix(c * (1.0 - 0.42 * sw * (1.0 - smoothstep(0.0, 0.16, ed))), soil * max(0.35 + 0.35 * mac + st * 1.7, 0.1), bare * 0.92 * sw);
              // Small spalls in the loose shoulder, using the stone and grit already sampled.
              float grit = smoothstep(0.14, 0.36, st + 0.3 * dm.b + 0.1 * j);
              c = mix(c, vec3(0.24, 0.21, 0.18) * (0.6 + grit) * (1.0 - 0.4 * uWet), bare * grit * thin);
              // dust blown into drifts, and the dark tide marks of spilt and standing water
              float dd = smoothstep(0.3, 1.1, mac - 0.8 + 0.3 * b * a + 0.5 * (1.0 - smoothstep(0.2, 2.2, ed)) + st * 0.5) * sw, wa = 0.5 * b - 0.4 * a + (1.0 - mac) * 0.9 + j * 0.07 - 0.55;
              c = mix(c, soil * max(0.65 + st * 0.9 + 0.3 * mac, 0.1), 0.45 * dd);
              c *= (1.0 - vec3(0.36, 0.34, 0.29) * smoothstep(0.0, 0.05, wa) * sw) * (1.0 + 0.12 * sw * smoothstep(-0.07, 0.0, wa) * step(wa, 0.0));
            }/*ws*/`:"",A=f?`/*sw*/
            vec3 cleanFoot = c;
            if (!drain) { float fn = (c.g - 0.29) * 1.2;
              c = mix(c, vec3(0.2, 0.188, 0.165) * (0.55 + 0.5 * mac + fn), 0.85 * smoothstep(0.4, 0.55, dm.r + fn)); // mended with cement
              c = mix(c, vec3(0.17, 0.13, 0.088) * (0.6 + 0.5 * mac + fn), 0.9 * smoothstep(0.3, 0.45, dm.g + fn)); } // pavers gone, the bed shows
            c = mix(c, vec3(0.3, 0.243, 0.172) * (0.65 + 0.35 * mac) * (1.0 - 0.45 * uWet), open * 0.6 * smoothstep(0.35, 1.0, mac - 0.75 + 0.6 * max(1.0 - across * 3.5, across * 4.0 - 3.0))); // silt by the kerb and by the wall
            c *= 1.0 - vec3(0.34, 0.32, 0.27) * smoothstep(0.12, 0.2, 0.86 - mac + 0.1 * dm.b); // damp
            c = mix(cleanFoot, c, smoothstep(0.08, 0.62, stU.y));/*ws*/`:"",F=f?`/*sw*/
            float kb = fract(sin(floor(ku * 2.0) * 91.7) * 4375.5); c = mix(c, mix(c, vec3(0.2, 0.182, 0.15) * (0.7 + 0.4 * mac), 0.14 + 0.5 * kb * kb) * (0.84 + 0.24 * fract(kb * 7.3)), smoothstep(0.08, 0.62, wear) * (1.0 - far)); // no two blocks as clean/*ws*/`:"";s.material=function(a,n,m){const t=n(a({vertexColors:!0,roughness:.9}),2);return t.__gfx=!0,s.mats++,t.onBeforeCompile=e=>{e.uniforms.stC=u.stC,e.uniforms.stN=u.stN,e.uniforms.uWet=m,e.vertexShader=e.vertexShader.replace("#include <common>","#include <common>"+W).replace("#include <color_vertex>",`#include <color_vertex>
          int k = int(floor(color.g * 255.0 / 16.0 + 0.01)); if (k > 11) k = 12;
          stK = vec4(float(k), k < 5 ? (k == 3 ? 5.0 : 0.0) : k < 9 ? float(k - 4) : k == 12 ? 1.0 : 5.0, ${i?"k < 5 && k != 3 ? 1.0 / 12.0 : k == 6 ? 1.0 / 12.8 : k == 8 ? 1.0 / 14.4 : k == 5 || k == 7 || k == 12 ? 1.0 / 15.36 : 1.0 / 16.0":"k < 5 && k != 3 ? 1.0 / 24.0 : 1.0 / 16.0"}, normal.y > 0.5 ? 1.0 : 0.0);
          stT = k == 1 ? vec3(1.18, 1.1, 0.95) : k == 2 ? vec3(1.34, 1.2, 0.97) : k == 3 ? vec3(0.8) : k == 4 ? vec3(0.78, 0.79, 0.83) : vec3(1.0);
          vColor.g = color.g * 255.0 / 8.0 - floor(color.g * 255.0 / 16.0 + 0.01) * 2.0; stU = uv; stP = (modelMatrix * vec4(position, 1.0)).xyz;`).replace("#include <project_vertex>",`#include <project_vertex>
          mvPosition.xyz *= 1.0 - 3e-4 * (k < 5 ? 2.0 + 0.2 * float(k) : k > 8 && k < 12 ? 1.0 : 0.0); gl_Position = projectionMatrix * mvPosition;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
precision highp sampler2DArray; uniform sampler2DArray stC, stN; uniform float uWet; vec3 stR; float stPud = 0.0, stNk = 1.0;`+W).replace("#include <color_fragment>",`
          bool road = stK.x < 4.5, kerb = stK.x > 8.5 && stK.x < 11.5; float across = vColor.r, open = clamp(vColor.g, 0.0, 1.0), wear = vColor.b;
          vec2 p = kerb ? stU * vec2(16.0, 5.0) : stP.xz; float lay = stK.y, dOut = (1.0 - across) * wear * 10.0;
          bool foot = !road && !kerb && stK.x < 8.5, drain = foot && open > 0.5 && dOut < 0.62; if (drain) lay = 5.0;
          vec3 c = texture(stC, vec3(p * stK.z, lay)).rgb; stR = ${C?"vec3(0.5, 0.5, 0.88)":"texture(stN, vec3(p * stK.z, lay)).rgb"};
          vec3 dm = texture(stN, vec3(p / ${i?"96.0":"72.0"}, 6.0)).rgb; float mac = ${i?"clamp(texture(stC, vec3(p.yx * 0.0083, 5.0)).g * 4.2 - 0.325, 0.55, 1.5)":"clamp(texture(stC, vec3(p.yx * 0.0083, 0.0)).g / 0.113, 0.55, 1.5)"};
          c *= mix(1.0, mac, road ? 0.55 : 0.35);
          if (road && wear < 0.002) { // tidy streets (js/render3d.js): laid tar, even, a little dust by the kerb only
            float e = abs(across * 2.0 - 1.0), wh = abs(e - 0.5);
            c *= 0.9 / mix(1.0, mac, 0.45) * (1.0 + 0.05 * clamp(1.5 - abs(wh - 0.2) * 10.0, 0.0, 1.0)); stNk = 0.7;
            c = mix(c, mix(vec3(0.36, 0.29, 0.205), vec3(0.2, 0.17, 0.135), uWet), smoothstep(0.9, 1.04, e) * open * 0.3);
            c *= mix(stT, vec3(1.0), 0.6); stPud = uWet * smoothstep(0.66, 0.86, (1.6 - mac) * 0.5 + smoothstep(0.55, 1.0, e) * 0.3 * open);
          } else if (road) {
            float e = abs(across * 2.0 - 1.0); vec2 cell = floor(p / 72.0); float h = fract(sin(dot(cell, vec2(12.99, 78.23))) * 43758.55);
            c *= mix(0.8, 1.12, wear);
${i?`// the stones of the tar break up the edges of patches and cracks, so 2 cm dots look like millimetres; wheel paths are worn pale, the strip between them holds oil. Straight ramps, no distance: far off the stones average out by themselves
            float st = c.g * 4.42 - 0.5, pt = clamp((dm.r + st * 0.5 - 0.34) * 3.1, 0.0, 1.0) * (0.35 + 0.65 * clamp(wear * 2.5 - 0.25, 0.0, 1.0));
            float hole = clamp((dm.g + st * 0.3 - 0.3) * 2.5, 0.0, 1.0) * clamp(wear * 2.2 - 0.88, 0.0, 1.0) * open, wh = abs(e - 0.5); stNk = 1.0 - 0.35 * pt;
            c *= (1.0 - pt * vec3(0.38, 0.37, 0.34)) * ((1.0 + hole * (0.9 - 1.55 * hole)) * (1.0 - clamp((dm.b - st * 0.2 - 0.22) * 3.0, 0.0, 1.0) * (0.2 + 0.4 * wear)) * (1.0 + 0.16 * clamp(1.5 - abs(wh - 0.2) * 10.0, 0.0, 1.0) - 0.2 * mac * clamp(1.2 - wh * 9.0, 0.0, 1.0)));
`:`float pt = dm.r * step(0.3, h) * (0.6 + 0.35 * wear); c = mix(c, c * vec3(0.4, 0.41, 0.44), pt); stNk = 1.0 - 0.5 * pt;
            float hole = dm.g * smoothstep(0.4, 0.85, wear) * open;
            c = mix(c, c * mix(1.35, 0.4, smoothstep(0.35, 0.8, hole)), smoothstep(0.08, 0.4, hole));
            c *= 1.0 - dm.b * (0.5 + 0.35 * wear);
            c *= 1.0 - 0.14 * mac * (1.0 - smoothstep(0.02, 0.13, abs(e - 0.5)));`}
            float dust = smoothstep(0.72 + 0.16 * mac * (0.4 + stR.b * 0.6), 1.02, e) * open;
            c = mix(c, mix(vec3(0.36, 0.29, 0.205) * (0.7 + 0.4 * mac), vec3(0.2, 0.17, 0.135), uWet), dust * (0.5 + 0.35 * wear));
            c *= stT;${$} stPud = uWet * smoothstep(0.66, 0.86, (1.6 - mac) * 0.72 + smoothstep(0.55, 1.0, e) * 0.3 * open + hole * 0.7 + wear * 0.1);
          } else if (kerb) {
            float ku = stU.x * 2.0, u = fract(ku), w = fwidth(ku), top = stK.w, chip = smoothstep(0.25, 0.75, (mac - 1.0) * 1.3 + dm.b * 0.5 + (stR.b - 0.88) * 2.0 + (1.0 - c.g / 0.315) * 0.55);
            vec3 A = stK.x < 9.5 ? vec3(0.5, 0.335, 0.055) : vec3(0.56, 0.54, 0.48), B = stK.x < 9.5 ? vec3(0.035, 0.032, 0.028) : vec3(0.27, 0.05, 0.04);
            float far = clamp(w * 2.0, 0.0, 1.0); vec3 paint = mix(mix(A, B, step(0.5, u)), (A + B) * 0.5, far);
            if (stK.x < 9.5 || stK.x > 10.5) c = mix(paint * (0.75 + 0.8 * c.g), c, chip * 0.6);
            float j = min(abs(u - 0.5), min(u, 1.0 - u)) * 2.0; c *= mix(0.35, 1.0, clamp(max(smoothstep(0.004, 0.012 + w * 2.0, j), far * 1.5), 0.0, 1.0));
            float low = (1.0 - top) * (1.0 - smoothstep(0.0, 0.2, stU.y)); c = mix(c, vec3(0.15, 0.12, 0.085), low * 0.75 + 0.1 + 0.22 * smoothstep(0.8, 1.3, mac));${F}
          } else if (foot) {
            c = mix(c, c * vec3(0.6, 0.55, 0.48), (1.0 - smoothstep(0.0, 0.1, across)) * 0.6 * open);
            if (drain) { // cement slabs over the drain, some gone
              float a = stU.x / 0.6, f = fract(a), w = fwidth(a), id = floor(a), gone = step(fract(sin(id * 91.7 + floor(p.x / 400.0)) * 4375.5), 0.035), hide = clamp(w * 3.0, 0.0, 1.0);
              float edge = min(min(f, 1.0 - f) * 0.6, min(dOut, 0.62 - dOut)); c *= mix(mix(0.22, 1.0, smoothstep(0.008, 0.016 + w * 0.6, edge)), 0.86, hide) * (0.82 + 0.22 * fract(id * 0.618));
              c = mix(c, vec3(0.018, 0.017, 0.014), gone * smoothstep(0.02, 0.04, edge) * (1.0 - hide));
            }
            c = mix(c, vec3(0.13, 0.03, 0.02), dm.g * 0.35); // paan${A}
          }
${S(o.Gfx3D&&o.Gfx3D.tier==="high")}
          c = mix(c, road ? vec3(0.9, 0.95, 1.01) * dot(c, vec3(0.3, 0.59, 0.11)) : c * 0.72, uWet * (road ? 0.85 : 0.7)); // wet tar is a dark neutral grey, its colour comes from the sky it mirrors
          c = mix(c, vec3(0.03, 0.033, 0.036), stPud * 0.85); diffuseColor.rgb *= c;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(mix(stR.b, road ? 0.06 + 0.12 * stR.b : 0.3, uWet * (road ? 0.95 : 0.75)), 0.03, stPud); // a film of water on the road: smooth, a little duller on the coarse stones`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
          ${C?"if (kerb)":""} { float nf = (1.0 - smoothstep(90.0, 420.0, length(vViewPosition))) * stK.w * stNk * (1.0 - stPud) * (road ? 1.0 - 0.8 * uWet : 1.0) * (kerb ? 0.0 : 1.0); vec2 n2 = (stR.rg * 2.0 - 1.0) * nf;
            vec3 up = vec3(n2.x, kerb && stK.w < 0.5 ? smoothstep(0.24, 0.35, stU.y) * 0.9 : 0.0, n2.y); normal = normalize(normal + mat3(viewMatrix) * up); }`)},t.customProgramCacheKey=()=>"bb-street3d"+(i?"-scan":"")+(f?"-wear":""),t}})();
