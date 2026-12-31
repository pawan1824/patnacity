"use strict";(function(){const r=window.BB=window.BB||{},m=window.THREE,lt=location.search;if(/[?&]carshine=0/.test(lt)||!m||r.CarShine)return;const v=r.U||8,i=512,O=120,_=40,U=Math.PI*2,f=r.CarShine={on:0,wrap:ft,builds:0,ms:0,strength:1,gain:2.2,mats:[],build:at},l=new Float32Array(i*4*4),T=new m.DataTexture(l,i,4,m.RGBAFormat,m.FloatType);T.minFilter=T.magFilter=m.NearestFilter,T.generateMipmaps=!1,T.needsUpdate=!0;const R=f.u={shT:{value:T},shK:{value:new m.Vector4},shC:{value:new m.Vector4},shG:{value:new m.Color},shA:{value:new m.Color},shW:{value:new m.Color}},ct=`
uniform sampler2D shT; uniform vec4 shK, shC; uniform vec3 shG, shA, shW;
vec4 shS, shB; vec3 shSky, shIrr = vec3(0.0); bool shDone = false; // shS: the sharp picture in lacquer and glass, shB: the soft one in the paint under it
float shH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void shStreet(vec3 R) {
  shDone = true;
  vec3 P = ((vec4(-vViewPosition, 0.0) * viewMatrix).xyz + cameraPosition) * ${(1/v).toFixed(5)};
  vec2 o = P.xz - shC.xy; o *= min(1.0, 5.0 / max(length(o), 1e-3));
  float L = max(length(R.xz), 1e-3), e = R.y / L, az = atan(R.z, R.x); vec2 dir = R.xz / L;
  int c = int((az / 6.2831853 + 1.0) * ${i}.0) & ${i-1};
  vec4 w = texelFetch(shT, ivec2(c, 0), 0), k = texelFetch(shT, ivec2(c, 1), 0), t = texelFetch(shT, ivec2(c, 2), 0);
  float D = clamp((w.z - dot(w.xy, o)) / max(dot(w.xy, dir), 0.08), 0.5, 300.0), y = P.y + e * D, f = clamp(fwidth(y), 0.02, 3.0);
  // the wall: floors of 3.2 m, a window every 3 m, darker towards the street, shop light below at night
  float a = 1.0 - smoothstep(w.w - f, w.w + f, y);
  vec2 q = vec2(dot(vec2(-w.y, w.x), o + dir * D) / 3.0 + k.a * 7.0, y / 3.2), g = abs(fract(q) - vec2(0.5, 0.55));
  float s = clamp(f / 3.2, 0.04, 0.5), win = (1.0 - smoothstep(0.22 - s, 0.22 + s, g.x)) * (1.0 - smoothstep(0.24 - s, 0.24 + s, g.y));
  vec3 flat3 = k.rgb * (0.7 + 0.3 * smoothstep(0.0, 6.0, y)), col = flat3 * (1.0 - 0.42 * win); flat3 *= 0.88;
  if (shK.w > 0.0) {
    float r = shH(floor(q) + k.a * 31.0);
    col += shK.w * step(r, shK.y) * win * mix(vec3(0.75, 0.46, 0.22), vec3(0.45, 0.5, 0.56), step(0.72, fract(r * 57.0)));
    col += shK.w * step(k.a, 0.6) * (1.0 - smoothstep(2.4, 3.0, y)) * step(0.5, y) * (0.5 + 0.5 * step(0.12, fract(q.x))) * vec3(0.5, 0.4, 0.26) * step(y, w.w);
  }
  // the road: darker right beside the car, in the wet it mirrors the sky
  float a2 = 1.0 - smoothstep(-0.18, 0.18, e - (w.w - P.y) / D), m2 = 1.0 - smoothstep(-0.2, 0.1, e);
  float m = 1.0 - smoothstep(-f - 0.02, 0.04, y - shC.z), gd = (P.y - shC.z) / max(-e, 0.01);
  vec3 rd = mix(shG, shW, shK.z * 0.4) * (0.4 + 0.6 * smoothstep(0.3, 3.0, gd));
  col = mix(col, rd, m); a = max(a, m); shB = vec4(mix(flat3, rd, m2), max(a2, m2) * shK.x);
  // a tree in front
  if (t.x > 0.0) {
    float yt = P.y + e * t.x, wb = 0.5 * sin(az * 71.0 + t.w) + 0.35 * sin(az * 190.0 + t.w * 3.0), ft = 0.35 + clamp(fwidth(yt), 0.0, 1.5);
    float c1 = (1.0 - smoothstep(t.z + wb - ft, t.z + wb + ft, yt)) * smoothstep(t.y + wb - ft, t.y + wb + ft, yt);
    col = mix(col, shA * (0.55 + 0.6 * smoothstep(t.y, t.z, yt)), c1); a = max(a, c1);
  }
  shS = vec4(col, a * shK.x);
  if (shK.w > 0.0) { vec4 l = texelFetch(shT, ivec2(c, 3), 0); float d = (e - l.x) / 0.035; shS.rgb += vec3(l.z, l.w, l.w * l.w * 0.55) * l.y * exp(-d * d) * (1.0 / max(shS.a, 0.2)); shS.a = max(shS.a, 0.2 * shK.x); }
}
vec3 shLook(vec3 V, vec3 n, float r) {
  if (shK.x <= 0.0 || r > 0.62 || vViewPosition.z > ${(30*v).toFixed(1)}) return getIBLRadiance(V, n, r);
  if (!shDone) shStreet(inverseTransformDirection(reflect(-V, n), viewMatrix));
  bool top = r <= 0.2; float g = top ? mix(1.0, shC.w, shK.x) : 1.0; vec4 s = top ? shS : shB; if (s.a > 0.99) return s.rgb * g; // the lacquer is a little better polished than real
#ifdef USE_CLEARCOAT
  if (!top) return mix(shIrr * RECIPROCAL_PI, s.rgb, s.a); // the paint under the lacquer takes the soft sky light already read: that pays for the table
#endif
  shSky = getIBLRadiance(V, n, r); return mix(shSky, s.rgb, s.a) * g;
}
`,ht=`if (shK.x > 0.0 && shDone) { // the pane itself: a plain mirror on top, faint head on and strong at a flat angle
  float gf = shK.x * (0.07 + 0.6 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0));
  outgoingLight = outgoingLight * (1.0 - gf) + min(shS.a > 0.99 ? shS.rgb : mix(shSky, shS.rgb, shS.a), 3.0) * gf; diffuseColor.a = mix(diffuseColor.a, 1.0, gf); }
#include <opaque_fragment>`;function ft(t,e){f.mats.push([t,t.onBeforeCompile,t.customProgramCacheKey]);const s=t.onBeforeCompile,a=t.customProgramCacheKey!==m.Material.prototype.customProgramCacheKey,o=t.customProgramCacheKey;return t.onBeforeCompile=(h,n)=>{s&&s(h,n),Object.assign(h.uniforms,R);const c=m.ShaderChunk.lights_fragment_maps.replace(/getIBLRadiance\(/g,"shLook(").replace(/(iblIrradiance \+= getIBLIrradiance\( geometryNormal \);)/,"$1 shIrr = iblIrradiance;");h.fragmentShader=h.fragmentShader.replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
`+ct).replace("#include <lights_fragment_maps>",(e?`#ifdef USE_CLEARCOAT
if (shK.x > 0.0) material.clearcoat *= 1.0 - 0.75 * grD * shK.x * (1.0 - 0.7 * shK.z);
#endif
`:"")+c),t.transparent&&(h.fragmentShader=h.fragmentShader.replace("#include <opaque_fragment>",ht))},t.customProgramCacheKey=()=>(a?o.call(t):t.type)+"-shine"+(e?"d":t.transparent?"g":""),t}const G=new Map,H={b:0,s:0,t:0,l:0},W={b:null,s:null,t:null,l:null},Z=(t,e,s)=>{const a=Math.floor(t/_)*4096+Math.floor(e/_);let o=G.get(a);return o||G.set(a,o={b:[],t:[],l:[]}),o};function tt(t){const e={b:r.buildings,s:r.R3&&r.R3.synthList,t:r.trees,l:f.lamps||r.lamps};for(const s in e){const a=e[s];if(a){if(W[s]&&a!==W[s]&&s!=="s"){for(const o of G.values())o[s]=[];H[s]=0}for(W[s]=a;H[s]<a.length&&t>0;t--){const o=a[H[s]++];!o||o.gone||(s==="b"||s==="s"?o.p&&o.p.length>5&&Z(o.p[0],o.p[1]).b.push(o):Z(o.x/v,o.y/v)[s].push(o))}}}}const et=new Map,P=new m.Color,ut=t=>{let e=et.get(t);if(!e){try{P.set(t||"#c8bca4")}catch{P.set("#c8bca4")}const s=.3*P.r+.6*P.g+.1*P.b;et.set(t,e=[P.r,P.g,P.b].map(a=>.8*(.5*a+.5*s)))}return e},$=new Float32Array(i),j=new Float32Array(i),N=new Float32Array(i),J=new Float32Array(i);for(let t=0;t<i;t++){const e=(t+.5)/i*U;N[t]=Math.cos(e),J[t]=Math.sin(e)}const Q=(t,e)=>(Math.atan2(e,t)/U+1)*i%i;let B=null,b=null,S=[0,0,0],p=[0,0,0],E=[0,0,0],q=null,z=1e9,k=1e9,ot=0,V=0;function mt(){const t=r.R3;B||(B=t.sun,t.scene.traverse(h=>{h.isHemisphereLight&&!b&&(b=h)})),q=t.sunDir;const e=B?B.intensity/Math.PI:0,s=b?b.intensity/Math.PI:0,a=(t.scene.environmentIntensity||0)*.3;B&&(S=[B.color.r*e,B.color.g*e,B.color.b*e]),b&&(p=[b.color.r*s+a,b.color.g*s+a,b.color.b*s+a],E=[b.groundColor.r*s,b.groundColor.g*s,b.groundColor.b*s]);const o=Math.max(0,q.y);R.shG.value.setRGB(.12*(S[0]*o+p[0]),.115*(S[1]*o+p[1]),.105*(S[2]*o+p[2])),R.shA.value.setRGB(.075*(S[0]*.6+p[0]),.115*(S[1]*.6+p[1]),.04*(S[2]*.6+p[2])),R.shW.value.setRGB(p[0]*.5,p[1]*.52,p[2]*.56)}function pt(t){const e=t.p,s=e.length;if(!s||Math.abs(e[0]-z)>O||Math.abs(e[1]-k)>O)return;const a=(t.h?t.h/v:(t.floors||1)*3.2)+.9,o=ut(t.wall),h=Math.abs(e[0]*13.7+e[1]*7.3)%1;for(let n=0;n<s;n+=2){const c=n+2<s?n+2:0,x=e[n]-z,u=e[n+1]-k,g=e[c]-z,d=e[c+1]-k,M=g-x,I=d-u,w=Math.sqrt(M*M+I*I);if(w<.4)continue;let y=I/w,K=-M/w,C=y*x+K*u;if(C<0&&(y=-y,K=-K,C=-C),C<.3)continue;let F=Q(x,u),rt=Q(g,d),A=rt-F;A>i/2?A-=i:A<-i/2&&(A+=i),A<0&&(F=rt,A=-A);const X=q?Math.max(0,-(y*q.x+K*q.z)):0,gt=o[0]*(S[0]*X+.6*p[0]+.4*E[0]),dt=o[1]*(S[1]*X+.6*p[1]+.4*E[1]),wt=o[2]*(S[2]*X+.6*p[2]+.4*E[2]);for(let Y=Math.ceil(F-.5),yt=Math.floor(F+A-.5);Y<=yt;Y++){const D=Y&i-1,xt=C/Math.max(.02,y*N[D]+K*J[D]),it=a/xt;if(it<=$[D])continue;$[D]=it;let L=D*4;l[L]=y,l[L+1]=K,l[L+2]=C,l[L+3]=a,L+=i*4,l[L]=gt,l[L+1]=dt,l[L+2]=wt,l[L+3]=h}}}function st(t,e,s,a){const o=Math.sqrt(t*t+e*e),h=Q(t,e),n=Math.atan2(s,o)/U*i;for(let c=Math.floor(h-n);c<=h+n;c++)a(c&i-1,o,(c+.5-h)/n)}function at(){const t=performance.now(),e=i*8,s=i*12;mt(),$.fill(0),j.fill(1e9),l.fill(0);for(let n=0;n<i;n++){const c=n*4;l[c]=N[n],l[c+1]=J[n],l[c+2]=400}const a=Math.ceil(O/_),o=Math.floor(z/_),h=Math.floor(k/_);for(let n=o-a;n<=o+a;n++)for(let c=h-a;c<=h+a;c++){const x=G.get(n*4096+c);if(x){for(const u of x.b)!u.gone&&u.p&&pt(u);if(!(Math.abs(n-o)>1||Math.abs(c-h)>1)){for(const u of x.t){const g=u.x/v-z,d=u.y/v-k,M=u.s||1;if(g*g+d*d<6||g*g+d*d>3600)continue;const I=(g*3.1+d*1.7)%6.28;st(g,d,2.6*M,(w,y,K)=>{if(y<j[w]){j[w]=y;const C=e+w*4,F=Math.sqrt(Math.max(0,1-K*K));l[C]=y,l[C+1]=5.2*M-2.6*M*F,l[C+2]=5.2*M+3*M*F,l[C+3]=I}})}if(V>0)for(const u of x.l){if(u.down)continue;const g=u.x/v+Math.cos(u.a||0)*1.85-z,d=u.y/v+Math.sin(u.a||0)*1.85-k;g*g+d*d>3e3||st(g,d,.55,(M,I)=>{const w=s+M*4,y=V*26/(1+I*.05);y>l[w+1]&&(l[w]=(8.84-.9)/I,l[w+1]=y,l[w+2]=1,l[w+3]=.68)})}}}}R.shC.value.set(z,k,f.y0||0,R.shC.value.w),T.needsUpdate=!0,f.builds++,f.ms+=performance.now()-t}const nt=()=>!!(r.settings&&r.settings.quality==="low");r.modules=r.modules||[],r.modules.push({id:"carshine",init(){const t=(r.lightSpots||[]).filter(e=>e&&e.kind==="lamp");t.length&&(f.lamps=t),nt()||tt(1e9)},update(t){const e=r.player,s=e&&r.mode!=="title"&&e.veh,a=nt(),o=R.shK.value;if(a){o.x=f.on=0;return}if(tt(200),f.on+=((s&&!a&&!f.off?1:0)-f.on)*Math.min(1,(t||.016)*5),f.on<.004||a?f.on=0:f.on>.996&&(f.on=1),o.x=f.on*f.strength,!s||!f.on)return;const h=r.sky&&r.sky.elevation!==void 0?r.sky.elevation:1,n=r.clock?r.clock.hour:12;V=Math.min(1,Math.max(0,(.06-h)/.12)),o.y=n>=17&&n<23?.55:.25,o.z=r.weather?Math.min(1,r.weather.wet||0):0,o.w=V,R.shC.value.w=f.gain*(1+.15*o.z);const c=s.x/v,x=s.y/v;f.y0=s.h||0,((c-z)*(c-z)+(x-k)*(x-k)>1.44||++ot>40)&&(z=c,k=x,ot=0,at())}})})();
