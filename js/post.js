"use strict";(function(){const Ut=(e,a,t)=>e<a?a:e>t?t:e,k=(e,a,t)=>e+(a-e)*t,L=(e,a,t)=>{const r=Ut((t-e)/(a-e),0,1);return r*r*(3-2*r)},Mt=BB.U||8,T=e=>e*Mt,u=BB.Post={ok:!1,enabled:!0,low:!1,cpuMs:0,err:null,grade:null,tone:"neutral",tmExp:1.5,msaa:0};try{const e=parseInt(new URLSearchParams(location.search).get("msaa"),10);e>=0&&e<=8&&(u.msaa=e)}catch{}let ce=!0;try{ce=new URLSearchParams(location.search).get("grade")==="old"}catch{}BB.gradeOld=ce;try{const e=new URLSearchParams(location.search).get("tone");(e==="agx"||e==="neutral")&&(u.tone=e)}catch{}let ye=null;try{ye=new URLSearchParams(location.search).get("postlite")}catch{}function Ft(e){if(ye==="0")return!1;if(ye==="1"||e)return!0;const a=BB.Gfx3D;return!!(a&&a.igpu&&a.tier!=="high")}let F,E,Re,Ie,te,S=null,M=null,N=null,U=null,h=[],o={},fe="",De="",Qe=!1,Ue=!1,Xe=!1,Ke=0,ae=!1,ve=!0,Ye="",Ze=-1,Je=!1,Me=0,Fe=0,oe=!1,pe=0,et=!1;const Ae=new THREE.Vector2,tt=new THREE.Matrix3,Q=new THREE.Vector3,at=new THREE.Vector3;u.glow11=/[?&]glow11=1/.test(location.search);const At=BB.PHONE?!/[?&]dropdepth=0/.test(location.search):/[?&]dropdepth=1/.test(location.search);let ot=null;try{ot=new URLSearchParams(location.search).get("post")}catch{}function Ct(){const e=BB.MEM&&BB.MEM.firstSafe?"0":ot;return e==="0"||e==="off"?"off":e==="low"||e==="high"?e:BB.TOUCH&&!BB.PHQ||BB.settings&&BB.settings.quality==="low"?"low":"high"}const re=BB.PHONE&&!/[?&](phonefinish|sharpen|sharpdirect)=0/.test(location.search),Ce=BB.PHONE&&!/[?&]phonewires=0/.test(location.search),me={value:new THREE.Vector4(1,1,1,1)},He=e=>`uniform vec4 uArea;
    vec4 readArea(sampler2D tex, vec2 p){ return texture2D(tex, min(p * uArea.xy, uArea.zw)); }
    `+e,Ht="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",rt=`uniform float uNear, uFar; uniform vec2 uPinv;
    float viewDist(float d){ return -(uNear * uFar) / ((uFar - uNear) * d - uFar); }
    vec3 viewPos(vec2 uv, float d){ float z = viewDist(d); return vec3((uv * 2.0 - 1.0) * uPinv * z, -z); }`,de="float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }",A=!/[?&]dayreal=0/.test(location.search)&&!/[?&]light2=0/.test(location.search),ze=!/[?&]highfast=0/.test(location.search),z=A||ze,zt=e=>A?`
      float nl = dot(n, uSunV);
      if (uCS > 0.0 && nl > 0.05 && dist < ${T(45).toFixed(1)}) {
        float hit = 0.0, jt = fract(ang * 0.8 + 0.37); vec3 s0 = p + n * (0.002 * dist + ${T(.012).toFixed(3)});
        for (int i = 0; i < ${e}; i++) {
          float q = (float(i) + 0.3 + 0.7 * jt) / ${e}.0; vec3 s = s0 + uSunV * (${T(.5).toFixed(2)} * q * q + ${T(.015).toFixed(3)});
          vec2 u = s.xy / (-s.z * uPinv) * 0.5 + 0.5; float gap = -s.z - viewDist(texture2D(tDepth, u).x);
          if (gap > 0.0015 * dist && gap < ${T(.3).toFixed(2)}) { hit = 1.0 - 0.6 * q; break; }
        }
        ao *= 1.0 - uCS * hit * smoothstep(0.05, 0.25, nl) * (1.0 - smoothstep(${T(25).toFixed(1)}, ${T(45).toFixed(1)}, dist));
      }`:"",Nt=!/[?&]aosnap=0/.test(location.search),Ne=(e,a)=>Pt(`uniform sampler2D tDepth; ${a?"uniform float uNz;":""} ${A?"uniform float uL2, uCS; uniform vec3 uSunV;":""} uniform vec2 uTexel; uniform float uRadius, uFade;
    varying vec2 vUv; ${rt} ${de}
    vec3 vp(vec2 uv){ return viewPos(uv, texture2D(tDepth, uv).x); }
    void main(){
      float d0 = texture2D(tDepth, vUv).x;
      if (d0 >= 0.99999) { gl_FragColor = vec4(1.0${z?", uFar, 0.0, 1.0":""}); return; }
      vec3 p = viewPos(vUv, d0);
      vec3 px1 = vp(vUv + vec2(uTexel.x, 0.0)), px0 = vp(vUv - vec2(uTexel.x, 0.0)), py1 = vp(vUv + vec2(0.0, uTexel.y)), py0 = vp(vUv - vec2(0.0, uTexel.y));
      vec3 dx = abs(px1.z - p.z) < abs(p.z - px0.z) ? px1 - p : p - px0;
      vec3 dy = abs(py1.z - p.z) < abs(p.z - py0.z) ? py1 - p : p - py0;
      vec3 n = normalize(cross(dx, dy)); if (dot(n, p) > 0.0) n = -n;
      float dist = -p.z;
      vec2 rUV = 0.5 * uRadius / (uPinv * dist);
      if (rUV.y < uTexel.y * 1.5) { gl_FragColor = vec4(1.0${z?", dist, 0.0, 1.0":""}); return; }
      float ang = ign(gl_FragCoord.xy${a?" + uNz":""}) * 6.2832, occ = 0.0, r2 = uRadius * uRadius;
      for (int i = 0; i < ${e}; i++) {
        float t = (float(i) + 0.5) / ${e}.0${A?"; t = mix(t, t * t, uL2); float":","} a = ang + float(i) * 2.39996;
        vec3 v = vp(vUv + vec2(cos(a), sin(a)) * rUV * t) - p;
        float vv = dot(v, v);
        occ += max(0.0, dot(v, n) - 0.012 * dist) / (vv + 0.02 * r2) * uRadius * (1.0 - smoothstep(0.6 * r2, r2, vv));
      }
      float ao = clamp(1.0 - occ * ${(.16*10/e).toFixed(4)}${A?" * (1.0 + 0.45 * uL2)":""}, 0.0, 1.0);
      ${zt(e<10?5:8)}
      gl_FragColor = vec4(mix(ao, 1.0, smoothstep(uFade * 0.5, uFade, dist)), ${z?"dist":"0.0"}, 0.0, 1.0);
    }`);function Pt(e){return Nt?e.replace("vec3 vp(vec2 uv){ return","vec2 tx(vec2 uv){ vec2 ft = 0.5 * uTexel; return (floor(uv / ft) + 0.5) * ft; } vec3 vp(vec2 uv){ uv = tx(uv); return").replace("float d0 = texture2D(tDepth, vUv).x;","vec2 uv0 = tx(vUv + 0.25 * uTexel); float d0 = texture2D(tDepth, uv0).x;").replace("viewPos(vUv, d0)","viewPos(uv0, d0)").replaceAll("vp(vUv","vp(uv0").replace("float gap = -s.z - viewDist(texture2D(tDepth, u).x);","vec3 g = vp(u); float gap = -s.z + g.z;").replace("if (gap > ","if (dot(g - p, n) > 0.004 * dist + 0.08 && gap > "):e}const ut=`uniform sampler2D tColor; uniform vec2 uSunUV; uniform float uAspect, uOn; varying vec2 vUv;
    void main(){
      float v = 0.0;
      for (int i = 0; i < 24; i++) {
        float t = (float(i) + 0.5) / 24.0, a = float(i) * 2.39996;
        vec2 uv = uSunUV + vec2(cos(a) / uAspect, sin(a)) * sqrt(t) * 0.022;
        float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        v += mix(0.6, 1.0 - texture2D(tColor, uv).a, inside);
      }
      gl_FragColor = vec4(vec3(clamp(v / 24.0, 0.0, 1.0) * uOn), 1.0);
    }`,nt=`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uExp, uThresh, uKnee, uDiffuse; varying vec2 vUv;
    vec3 tap(vec2 o, out float w){ vec3 c = min(texture2D(tSrc, vUv + o * uTexel).rgb * uExp, vec3(10.0)); w = 1.0 / (1.0 + dot(c, vec3(0.2126, 0.7152, 0.0722))); return c * w; }
    void main(){
      float w0, w1, w2, w3;
      vec3 c = tap(vec2(-1.0, -1.0), w0) + tap(vec2(1.0, -1.0), w1) + tap(vec2(-1.0, 1.0), w2) + tap(vec2(1.0, 1.0), w3);
      c /= (w0 + w1 + w2 + w3);
      float br = max(c.r, max(c.g, c.b));
      float soft = clamp(br - uThresh + uKnee, 0.0, 2.0 * uKnee); soft = soft * soft / (4.0 * uKnee + 1e-4);
      float k = max(soft, br - uThresh) / max(br, 1e-4);
      gl_FragColor = vec4(c * k + c * uDiffuse, 1.0);
    }`,_t=`uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tSrc, vUv).rgb * 4.0 + texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb
        + texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb;
      gl_FragColor = vec4(c / 8.0, 1.0);
    }`,Ot=`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uW; varying vec2 vUv;
    void main(){
      vec2 t = uTexel;
      vec3 c = texture2D(tSrc, vUv).rgb * 4.0
        + (texture2D(tSrc, vUv + vec2(t.x, 0.0)).rgb + texture2D(tSrc, vUv - vec2(t.x, 0.0)).rgb + texture2D(tSrc, vUv + vec2(0.0, t.y)).rgb + texture2D(tSrc, vUv - vec2(0.0, t.y)).rgb) * 2.0
        + texture2D(tSrc, vUv + t).rgb + texture2D(tSrc, vUv - t).rgb + texture2D(tSrc, vUv + vec2(t.x, -t.y)).rgb + texture2D(tSrc, vUv + vec2(-t.x, t.y)).rgb;
      gl_FragColor = vec4(c / 16.0 * uW, 1.0);
    }`,lt=!/[?&]speedblur=0/.test(location.search),st=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null,it=`
      float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
      ${re||Ce?"float delta = lM - .25 * (lNW + lNE + lSW + lSE);":""}
      ${re?`float detail = clamp(delta * (2.4 * uSharp), -.095, .095) * (1.0 - smoothstep(.12, .42, lMax - lMin));
      m.rgb += detail;`:""}
      if (lMax - lMin < max(0.04, lMax * 0.12)) { gl_FragColor = vec4(m.rgb, 1.0); return; }
      vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
      ${Ce?`if (delta < -.2 && dot(dir,dir) < .08) {
        gl_FragColor = vec4(m.rgb - vec3(.18 * delta), 1.0); return;
      }`:""}
      float red = max((lNW + lNE + lSW + lSE) * 0.03125, 1.0 / 128.0);
      dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * uTexel;
      vec3 a = 0.5 * (texture2D(tSrc, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tSrc, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tSrc, vUv - dir * 0.5).rgb + texture2D(tSrc, vUv + dir * 0.5).rgb);
      float lb = dot(b, vec3(0.299, 0.587, 0.114));
      vec3 edge = (lb < lMin || lb > lMax) ? a : b;
      ${re?"edge = mix(edge + detail, m.rgb, uSharp * .34);":""}
      ${Ce?"if (delta > .1 && lM > .55) edge -= vec3(.06 * delta);":""}
      gl_FragColor = vec4(edge, 1.0);
    `,Vt=`uniform sampler2D tSrc; uniform vec2 uTexel, uPinv; uniform vec3 uMove, uTurn; varying vec2 vUv; ${de}
    float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
    void main(){
      vec4 m = texture2D(tSrc, vUv);
      if (m.a > 0.002) {
        vec3 q = vec3((vUv * 2.0 - 1.0) * uPinv, -1.0), d = -uMove * m.a - cross(uTurn, q);
        vec2 v = (d.xy + q.xy * d.z) * 0.5 / uPinv, s = v / uTexel; float px = length(s), lim = 0.024 / uTexel.y;
        if (px > 2.0) {
          v *= min(1.0, lim / px); float j = ign(gl_FragCoord.xy) - 0.5; vec4 c = vec4(m.rgb, 1.0);
          ${[0,1,2,3].map(e=>`{ vec4 t = texture2D(tSrc, vUv + v * (${((e+.5)/4-.5).toFixed(3)} + 0.25 * j)); c += vec4(t.rgb, 1.0) * step(0.002, t.a); }`).join(" ")}
          gl_FragColor = vec4(c.rgb / c.a, 1.0); return;
        }
      }
      
      float lNW = lum(texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb), lNE = lum(texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb);
      float lSW = lum(texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb), lSE = lum(texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb), lM = lum(m.rgb);
      ${it}
    }`,ct=e=>`${e.depth?"#define USE_DEPTH":""}
    ${e.ao?"#define USE_AO":""}
    ${e.atmos?"#define USE_ATMOS":""}
    ${e.ldr?"#define OUT_LDR":""}
    ${e.taa?"uniform float uNz;":""} ${A&&e.depth?"uniform float uL2;":""} ${e.blur?"uniform vec4 uCar0, uCar1;":""}
    uniform sampler2D tColor, tBloom, tSun; ${e.depth||e.taa?"uniform sampler2D tDepth;":""} ${e.ao?"uniform sampler2D tAO; uniform vec2 uAOTexel; uniform float uAOI, uAONear;":""}
    uniform float uExp, uBloomI, uAspect, uFogNear, uFogFar, uHasFog, uDust, uDustK, uDustH, uVig, uVeil, uSat, uCon, uGamma, uVib;
    uniform vec2 uSunUV; uniform mat3 uCamRot; uniform vec3 uCamPos, uSunCol, uFogCol, uWB, uLift, uGain, uShTint, uHiTint, uDustTint;
    varying vec2 vUv;
    ${rt} ${de}
    ${e.atmos?BB.Atmos.glsl:"vec3 atmHorizon(vec3 d){ return uFogCol; }"}
    // three's own Khronos PBR Neutral or AgX curve (ACES shifted bright warm colours to yellow-orange); exposure is uTmExp (declared by the chunk)
    ${THREE.ShaderChunk.tonemapping_pars_fragment.replace(/toneMappingExposure/g,"uTmExp")}
    vec3 tone(vec3 c){ ${e.agx?"return AgXToneMapping(c);":"return NeutralToneMapping(c);"} }
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main(){
      vec4 src = texture2D(tColor, vUv);
      vec3 c = src.rgb;
      ${e.blur?"float sbA = 0.004;":""}
      #ifdef USE_DEPTH
      float d = texture2D(tDepth, vUv).x;
      if (d < 0.99999) {
        vec3 vd = vec3((vUv * 2.0 - 1.0) * uPinv, -1.0);
        vec3 wd = normalize(uCamRot * vd);
        float z = viewDist(d), len = z * length(vd);
        ${e.blur?`{ // 3 m / distance, 0 inside the box of the player's vehicle (uCar0: middle and half height, uCar1: heading, half length, half width)
          vec3 cp = uCamPos + wd * len - uCar0.xyz; vec2 cl = vec2(dot(cp.xz, uCar1.xy), dot(cp.xz, vec2(-uCar1.y, uCar1.x)));
          sbA = abs(cl.x) < uCar1.z && abs(cl.y) < uCar1.w && abs(cp.y) < uCar0.w ? 0.0 : clamp(${T(3).toFixed(1)} / z, 0.004, 1.0); }`:""}
        // aerial perspective: three.js fog used one colour, the sky behind each pixel is warmer toward the sun
        float f = uHasFog * smoothstep(uFogNear, uFogFar, z);
        vec3 hz = atmHorizon(wd);
        // height haze: undo three's fog (c = mix(colour, fog, f)) and re-apply it thinner for fragments high above the street,
        // so towers and domes rise out of the dust instead of fading the same as the ground
        float wy0 = max(uCamPos.y + wd.y * len, 0.0);
        float f2 = f * mix(0.55, 1.0, exp(-wy0 / ${T(45).toFixed(1)}));
        if (f > 0.001 && f < 0.97) c = (c - f * uFogCol) / (1.0 - f);
        ${A?`// layers: high things rise out of the dust sooner, and haze over the middle distance is bluer and darker than the bright dust at the horizon,
        // so one row of trees or roofs stands out from the next. At the far end it is the horizon colour again, which hides the edge of the drawn world
        f2 = mix(f2, f * mix(0.42, 1.0, exp(-wy0 / ${T(24).toFixed(1)})), uL2);
        vec3 hzL = hz * mix(vec3(1.0), mix(vec3(0.66, 0.75, 0.88), vec3(1.0), smoothstep(0.3, 0.95, f)), uL2);
        c = max(mix(c, hzL, f2), 0.0);`:"c = max(mix(c, hz, f2), 0.0);"}
        #ifdef USE_AO
        // depth-aware 3x3 blur of the half-res AO: neighbours at a different depth (a wall behind a person) do not bleed in
        float aoS = ${z?"0.002, aoW = 0.002; // a thin far pole can miss the half-size picture altogether: then nothing darkens it":"0.0, aoW = 0.0;"}
        ${e.blur?["vec2(0.0)","vec2(1.0, 0.0)","vec2(-1.0, 0.0)","vec2(0.0, 1.0)","vec2(0.0, -1.0)"].map((a,t)=>`{ vec2 ao2 = ${a} * uAOTexel; // at speed 5 points are enough: the blur evens out the rest
          ${z?"vec2 at = texture2D(tAO, vUv + ao2).rg; float zt = at.y;":`float zt = ${t?"viewDist(texture2D(tDepth, vUv + ao2).x)":"z"};`}
          float wt = exp(-abs(zt - z) / (0.02 * z + 2.0) * 4.0) * ${t?"1.0":"2.0"}; aoS += ${z?"at.x":"texture2D(tAO, vUv + ao2).r"} * wt; aoW += wt; }`).join(`
        `):`for (int ai = -1; ai <= 1; ai++) for (int aj = -1; aj <= 1; aj++) {
          vec2 ao2 = vec2(float(ai), float(aj)) * uAOTexel;
          ${z?"vec2 at = texture2D(tAO, vUv + ao2).rg; float zt = at.y;":"float zt = viewDist(texture2D(tDepth, vUv + ao2).x);"}
          float wt = exp(-abs(zt - z) / (0.02 * z + 2.0) * 4.0) * (ai == 0 && aj == 0 ? 2.0 : 1.0);
          aoS += ${z?"at.x":"texture2D(tAO, vUv + ao2).r"} * wt; aoW += wt;
        }`}
        float ao = aoS / max(aoW, 1e-4);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c *= mix(1.0, ao, uAOI * step(uAONear, z) * (1.0 - f) * (1.0 - 0.5 * smoothstep(0.4, 1.6, l)));
        #endif
        // dust hanging over the streets: thick near the ground, thin over the rooftops
        float wy = uCamPos.y + wd.y * len;
        float dust = uDust * (1.0 - exp(-len * uDustK)) * exp(-max(wy, 0.0) / uDustH) * (1.0 - f);
        c = mix(c, hz * uDustTint, dust);
      }
      #endif
      c *= uExp;
      c += texture2D(tBloom, vUv).rgb * uBloomI;
      // sun glare: halo, six soft rays, lens ghosts on the line through the centre, veil when facing it
      float vis = texture2D(tSun, vec2(0.5)).r;
      if (vis > 0.002) {
        vec2 dv = (vUv - uSunUV) * vec2(uAspect, 1.0); float r = length(dv), an = atan(dv.y, dv.x);
        vec3 g = 0.22 * exp(-r * 16.0) + 0.035 * exp(-r * 3.5) + 0.06 * exp(-r * 5.0) * pow(abs(cos(an * 3.0 + 0.4)), 60.0) * (0.6 + 0.4 * sin(an * 17.0)) + vec3(0.0);
        vec2 axis = vec2(0.5) - uSunUV;
        vec2 g1 = vUv - (uSunUV + axis * 1.35), g2 = vUv - (uSunUV + axis * 1.75), g3 = vUv - (uSunUV + axis * 2.4);
        g += vec3(0.5, 0.8, 1.0) * 0.016 * smoothstep(0.07, 0.05, length(g1 * vec2(uAspect, 1.0)));
        g += vec3(1.0, 0.75, 0.4) * 0.012 * smoothstep(0.035, 0.02, length(g2 * vec2(uAspect, 1.0)));
        g += vec3(0.6, 1.0, 0.7) * 0.01 * smoothstep(0.13, 0.11, length(g3 * vec2(uAspect, 1.0)));
        c += uSunCol * vis * (g + uVeil);
      }
      c = clamp(tone(c), 0.0, 1.0);
      c = toSRGB(c);
      // grade (display space): white balance, lift and gain, gamma, contrast, saturation, split toning
      c *= uWB;
      c = c * uGain + uLift * (1.0 - c);
      c = pow(max(c, 0.0), vec3(uGamma));
      c = clamp((c - 0.5) * uCon + 0.5, 0.0, 1.0);
      float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
      ${ce?"c = mix(vec3(y), c, uSat);":"float chroma = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); c = mix(vec3(y), c, uSat + uVib * (0.3 - chroma));"} // vibrance: dull colours gain a little, loud ones (signboards, shutters) calm down; without ?grade=new: plain saturation
      c *= mix(uShTint, vec3(1.0), smoothstep(0.0, 0.45, y)) * mix(vec3(1.0), uHiTint, smoothstep(0.45, 1.0, y));
      vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
      c *= 1.0 - uVig * smoothstep(0.35, 1.1, length(q));
      c += (ign(gl_FragCoord.xy${e.taa?" + uNz":""}) - 0.5) / 255.0;
      c = clamp(c, 0.0, 1.0);
      #ifdef OUT_LDR
      ${e.taa?`gl_FragColor = vec4(c, ${D.NEARC});`:`gl_FragColor = vec4(c, ${e.blur?"sbA":"dot(c, vec3(0.299, 0.587, 0.114))"});`}
      #else
      gl_FragColor = vec4(c, 1.0);
      #endif
    }`,$t=`uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
    void main(){
      vec4 m = texture2D(tSrc, vUv);
      float lNW = texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).a, lNE = texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).a;
      float lSW = texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).a, lSE = texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).a, lM = m.a;
      ${it}
    }`;function ft(e,a=$t){const t=re?`uniform float uSharp;
`+a:a;return e?He(t.replaceAll("texture2D(tSrc,","readArea(tSrc,")):t}const C=(e,a,t)=>new THREE.ShaderMaterial(Object.assign({uniforms:a,vertexShader:Ht,fragmentShader:e,depthTest:!1,depthWrite:!1,toneMapped:!1},t||{})),vt=()=>({uNear:{value:1},uFar:{value:1e3},uPinv:{value:new THREE.Vector2(1,1)}});u.bytes=()=>{let e=0;for(const a of[S,M,N,U,...h,...D?D.hist:[]])a&&(e+=a.width*a.height*((a.texture.type===THREE.HalfFloatType?8:4)+(a.depthBuffer?4:0)));return e};function O(e,a,t){const r=new THREE.WebGLRenderTarget(Math.max(1,e),Math.max(1,a),Object.assign({type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1},t||{}));return r.texture.colorSpace=THREE.NoColorSpace,r}const D=BB.makeTaa?BB.makeTaa({P:u,M:T,rt:O,sm:C,pass:x,tb:$,te:P,IGN:de,gl:()=>E,rebuild:()=>{fe=""}}):null,G=D&&D.T;function kt(){for(const e of[S,M,N,U,...h,...D?D.hist:[]])e&&(e.depthTexture&&e.depthTexture.dispose(),e.dispose());S=M=N=U=null,h=[],D&&(D.hist=[]);for(const e in o)o[e].dispose();o={}}function Lt(e,a,t){ae=!1,ve=!0;const r=S.depthTexture;r&&(r.image.width=e,r.image.height=a,r.needsUpdate=!0),S.setSize(e,a),U.setSize(e,a),M&&M.setSize(Math.ceil(e/2),Math.ceil(a/2));const l=t?4:2;let n=Math.ceil(e/l),v=Math.ceil(a/l);for(const s of h)s.setSize(n,v),n=Math.max(1,Math.ceil(n/2)),v=Math.max(1,Math.ceil(v/2));o.fxaa&&o.fxaa.uniforms.uTexel.value.set(1/e,1/a),o.taa&&o.taa.uniforms.uIn.value.set(e,a),o.pre.uniforms.uTexel.value.set(1/e,1/a),o.sun.uniforms.uAspect.value=e/a,o.ao&&o.ao.uniforms.uTexel.value.set(2/e,2/a),o.comp.uniforms.uAOTexel&&o.comp.uniforms.uAOTexel.value.set(2/e,2/a),oe=!1,u.resizes=(u.resizes||0)+1}function Gt(e,a,t,r){kt(),ae=!1,ve=!0;const l=t&&!r&&!!BB.R3.res.flex,n=!!(BB.Atmos&&BB.Atmos.ok&&BB.Atmos.uniforms),v=F.capabilities.maxSamples||0,s=r?0:Math.min(u.msaa,v);if(t&&!r)S=O(e,a,{depthBuffer:!0,samples:s});else{const H=new THREE.DepthTexture(e,a);H.type=THREE.UnsignedIntType,S=O(e,a,{depthBuffer:!0,samples:s,depthTexture:H})}N=O(1,1,{type:THREE.UnsignedByteType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});const m=t?4:u.lite?5:6,f=t?4:2;let i=Math.ceil(e/f),c=Math.ceil(a/f);const R=u.glow11&&!r&&E.R11F_G11F_B10F&&F.extensions.has("EXT_color_buffer_float")?{format:THREE.RGBFormat,internalFormat:"R11F_G11F_B10F"}:null;for(let H=0;H<m;H++)h.push(O(i,c,R)),i=Math.max(1,Math.ceil(i/2)),c=Math.max(1,Math.ceil(c/2));if(U=O(e,a,{type:THREE.UnsignedByteType}),r?D.build(o,e,a,t,U,S):o.fxaa=C(ft(l),{uSharp:{value:0},uArea:me,tSrc:{value:U.texture},uTexel:{value:new THREE.Vector2(1/e,1/a)}}),!t){M=O(Math.ceil(e/2),Math.ceil(a/2),z?{format:THREE.RGFormat}:{type:THREE.UnsignedByteType});const H=u.lite?6:A&&!(BB.Gfx3D&&BB.Gfx3D.tier==="high")?8:10,b=Object.assign(vt(),r?{uNz:{value:0}}:{},A?{uL2:{value:0},uCS:{value:0},uSunV:{value:new THREE.Vector3(0,1,0)}}:{},{tDepth:{value:S.depthTexture},uTexel:{value:new THREE.Vector2(2/e,2/a)},uRadius:{value:T(1.1)},uFade:{value:T(170)}});o.ao=C(Ne(H,r),b),lt&&!r&&H>(z?4:6)&&(o.aoB=C(Ne(z?4:6,!1),b)),BB.CarShine&&z&&!r&&H>6&&(o.aoC=C(Ne(6,!1),b))}const p=lt&&!t&&!r;Pe=_e=!1,p&&(o.blur=C(ft(!1,Vt),{uSharp:o.fxaa.uniforms.uSharp,tSrc:{value:U.texture},uTexel:o.fxaa.uniforms.uTexel,uPinv:{value:new THREE.Vector2(1,1)},uMove:{value:new THREE.Vector3},uTurn:{value:new THREE.Vector3}})),o.sun=C(l?He(ut.replace("texture2D(tColor,","readArea(tColor,")):ut,{uArea:me,tColor:{value:S.texture},uSunUV:{value:new THREE.Vector2},uAspect:{value:e/a},uOn:{value:0}}),o.pre=C(l?He(nt.replace("texture2D(tSrc,","readArea(tSrc,")):nt,{uArea:me,tSrc:{value:S.texture},uTexel:{value:new THREE.Vector2(1/e,1/a)},uExp:{value:1},uThresh:{value:1},uKnee:{value:.5},uDiffuse:{value:0}}),o.down=C(_t,{tSrc:{value:null},uTexel:{value:new THREE.Vector2}}),o.up=C(Ot,{tSrc:{value:null},uTexel:{value:new THREE.Vector2},uW:{value:1}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation,transparent:!0});const d=Object.assign(vt(),{tColor:{value:S.texture},tBloom:{value:h[0].texture},tSun:{value:N.texture},uExp:{value:1},uTmExp:{value:1},uBloomI:{value:.1},uAspect:{value:e/a},uFogNear:{value:1},uFogFar:{value:2},uHasFog:{value:0},uDust:{value:0},uDustK:{value:1/T(400)},uDustH:{value:T(22)},uVig:{value:.2},uVeil:{value:0},uSat:{value:1},uCon:{value:1},uGamma:{value:1},uVib:{value:0},uSunUV:{value:new THREE.Vector2(-9,-9)},uCamRot:{value:new THREE.Matrix3},uCamPos:{value:new THREE.Vector3},uSunCol:{value:new THREE.Color},uFogCol:{value:new THREE.Color},uWB:{value:new THREE.Vector3(1,1,1)},uLift:{value:new THREE.Vector3},uGain:{value:new THREE.Vector3(1,1,1)},uShTint:{value:new THREE.Vector3(1,1,1)},uHiTint:{value:new THREE.Vector3(1,1,1)},uDustTint:{value:new THREE.Vector3(1.02,1,.97)}});A&&!t&&(d.uL2={value:0}),t||(d.tDepth={value:S.depthTexture},d.tAO={value:M.texture},d.uAOTexel={value:new THREE.Vector2(2/e,2/a)},d.uAOI={value:.8},d.uAONear={value:0}),p&&(d.uCar0={value:new THREE.Vector4},d.uCar1={value:new THREE.Vector4}),n&&Object.assign(d,BB.Atmos.uniforms),r&&(d.tDepth={value:S.depthTexture},d.uNz={value:0});const _=ct({taa:r,depth:!t,ao:!t,atmos:n&&!t,ldr:!0,agx:u.tone==="agx"});o.comp=C(l?_.replace("texture2D(tColor, vUv)","texelFetch(tColor, ivec2(gl_FragCoord.xy), 0)"):_,d),u.flex=l,p&&(o.compB=C(ct({blur:p,depth:!0,ao:!0,atmos:n,ldr:!0,agx:u.tone==="agx"}),d)),u.low=t,oe=!1}function Wt(e,a){const t=o.ao.uniforms,r=e&&e.ok&&e.light2?e.light2.k.y:0,l=BB.weather&&BB.weather.params||le;t.uL2.value=e&&e.dayreal?e.dayreal.k:0,t.uCS.value=.5*r*(1-(l.cloud||0)*(l.cloud||0)),r>0&&BB.R3.sunDir&&t.uSunV.value.copy(BB.R3.sunDir).transformDirection(a.matrixWorldInverse)}let Pe=!1,_e=!1,Oe=!1,pt=0,V=0;const mt=new THREE.Vector3,he=new THREE.Vector3,ge=new THREE.Vector3,dt=new THREE.Quaternion,X=new THREE.Quaternion,xe=new THREE.Vector3;u.blur=0,u.blurMax=1,u.setBlur=e=>{BB.settings&&(BB.settings.speedblur=!!e,BB.saveSettings&&BB.saveSettings())};function jt(e){if(u.blurHold!==void 0)return u.blurHold;const a=performance.now(),t=Math.min(.25,(a-pt)/1e3),r=BB.player,l=BB.mode==="play"&&r&&r.veh,n=BB.settings&&BB.settings.speedblur;pt=a,xe.copy(e.position).sub(mt),mt.copy(e.position),X.copy(dt).invert().multiply(e.quaternion),dt.copy(e.quaternion);const v=l&&(n===void 0?!(st&&st.matches):n)?u.blurMax*L(T(8),T(17),Math.abs(l.speed)):0;if(!v&&!V)return u.blur=0,he.set(0,0,0),ge.set(0,0,0),!1;if(t>.002){const i=xe.length()>Math.max(T(4),T(80)*t),c=1-Math.exp(-t/.08);if(i)he.set(0,0,0),ge.set(0,0,0);else{he.lerp(xe.divideScalar(t),c);const R=X.w<0?-2:2;ge.lerp(xe.set(X.x,X.y,X.z).multiplyScalar(R/t),c)}}if(V+=(v-V)*(1-Math.exp(-t/.25)),!v&&V<.02&&(V=0),u.blur=V,V<.02)return!1;const s=V/50,m=o.blur.uniforms,f=o.comp.uniforms;if(m.uPinv.value.set($e,ke),m.uMove.value.copy(he).applyQuaternion(X.copy(e.quaternion).invert()).multiplyScalar(s/T(3)),m.uTurn.value.copy(ge).multiplyScalar(s*.6),l){const i=l.spec||{},c=l.type==="scooter"||l.type==="cycle",R=l.type==="bus"||l.type==="truck"?3.7:2.1,p=(l.h||0)+.05;f.uCar0.value.set(l.x,T(p+R/2),l.y,T(R/2)),f.uCar1.value.set(Math.cos(l.angle),Math.sin(l.angle),(i.w||T(4))/2+T(.5),(i.h||T(1.8))/2+T(c?.35:.2))}return!0}let ue=!1;const ht=()=>!!(BB.Gfx3D&&BB.Gfx3D.fxLight&&BB.Gfx3D.fxLight());let Ve=null,$e=1,ke=1;function gt(e){const a=e.uniforms;a.uNear.value=Ve.near,a.uFar.value=Ve.far,a.uPinv.value.set($e,ke)}const qt=(()=>{try{return new URLSearchParams(location.search).get("postprof")==="1"}catch{return!1}})();let y=null,K=null,be=null;const ne=[],Y={},Z={};function $(e){!y||K||(be=E.createQuery(),K=e,E.beginQuery(y.TIME_ELAPSED_EXT,be))}function P(){K&&(E.endQuery(y.TIME_ELAPSED_EXT),ne.push(K,be),K=null,be=null)}function xt(){if(!y)return;const e=E.getParameter(y.GPU_DISJOINT_EXT);let a=0;for(;a<ne.length;){const r=ne[a+1];if(!E.getQueryParameter(r,E.QUERY_RESULT_AVAILABLE))break;const l=ne[a];e||(Y[l]=(Y[l]||0)+E.getQueryParameter(r,E.QUERY_RESULT)/1e6,Z[l]=(Z[l]||0)+1),E.deleteQuery(r),a+=2}a&&ne.splice(0,a);const t={};for(const r in Y)t[r]=+(Y[r]/Z[r]).toFixed(3);u.gpu=t,u.gpuFrames=Z.comp||Z.direct||0}u.pairs=(e=60,a=6)=>{if(!o.blur)return null;const t=new Uint8Array(4),r=()=>{F.setRenderTarget(null),E.readPixels(0,0,1,1,E.RGBA,E.UNSIGNED_BYTE,t)},l={};for(const[n,v,s,m]of[["ao",M,o.ao,o.aoB||o.ao],["comp",U,o.comp,o.compB],["last",null,o.fxaa,o.blur]]){const f=[[],[],[]],i=[s,m,s];x(o.compB,U);for(let c=0;c<e;c++)for(let R=0;R<3;R++){const p=(R+c)%3;x(i[p],v),v&&(o.pre.uniforms.tSrc.value=v.texture,x(o.pre,h[h.length-1])),r();const d=performance.now();for(let _=0;_<a;_++)x(i[p],v),v&&x(o.pre,h[h.length-1]);v&&F.readRenderTargetPixels(N,0,0,1,1,t),r(),f[p].push((performance.now()-d)/a)}o.pre.uniforms.tSrc.value=S.texture,ae=!1,l[n]=f.map(c=>{c.sort((p,d)=>p-d);const R=Math.ceil(e/5);return+(c.slice(0,R).reduce((p,d)=>p+d,0)/R).toFixed(3)})}return l.glow=u.bench(12,!1).bloom,l},u.bench=(e=30,a=!0)=>{if(!o.comp||!F)return null;const t=F,r=new Uint8Array(4),l=i=>{i?i.texture.type!==THREE.HalfFloatType?t.readRenderTargetPixels(i,0,0,1,1,r):(v.uniforms.tSrc.value=i.texture,x(v,n),t.readRenderTargetPixels(n,0,0,1,1,r)):(t.setRenderTarget(null),E.readPixels(0,0,1,1,E.RGBA,E.UNSIGNED_BYTE,r))},n=O(1,1,{type:THREE.UnsignedByteType}),v=C("uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tSrc, vec2(0.5)).rgb, 1.0); }",{tSrc:{value:null}}),s=(i,c,R)=>{i(),l(R);const p=performance.now();for(let d=0;d<c;d++)i();return l(R),+((performance.now()-p)/c).toFixed(3)},m=()=>{x(o.pre,h[0]);for(let i=1;i<h.length;i++)o.down.uniforms.tSrc.value=h[i-1].texture,o.down.uniforms.uTexel.value.set(1/h[i-1].width,1/h[i-1].height),x(o.down,h[i]);t.autoClear=!1;for(let i=h.length-1;i>0;i--)o.up.uniforms.tSrc.value=h[i].texture,o.up.uniforms.uTexel.value.set(1/h[i].width,1/h[i].height),x(o.up,h[i-1]);t.autoClear=!0},f={w:S.width,h:S.height,low:u.low};if(o.ao&&(f.ao=s(()=>x(o.ao,M),e,M)),f.sun=s(()=>x(o.sun,N),e,N),f.bloom=s(m,e,h[0]),f.comp=s(()=>x(o.comp,U),e,U),o.taa?D.bench(f,(i,c)=>s(()=>x(i,c),e,c)):f.fxaa=s(()=>x(o.fxaa,null),e),o.blur&&(o.aoB&&(f.aoB=s(()=>x(o.aoB,M),e,M)),f.compB=s(()=>x(o.compB,U),e,U),f.blur=s(()=>x(o.blur,null),e),x(o.comp,U)),f.post=+((f.ao||0)+f.sun+f.bloom+f.comp+(f.fxaa||0)+(f.taa||0)+(f.show||0)).toFixed(3),a&&BB.R3.scene&&BB.R3.camera){const i=t.shadowMap.autoUpdate;t.shadowMap.autoUpdate=!1,f.sceneHDR=s(()=>{t.setRenderTarget(S),t.render(BB.R3.scene,BB.R3.camera)},Math.max(3,e/5|0),S),f.sceneLDR=s(()=>{t.setRenderTarget(null),t.render(BB.R3.scene,BB.R3.camera)},Math.max(3,e/5|0)),t.shadowMap.autoUpdate=i}return n.dispose(),v.dispose(),f},u.gpuReset=()=>{for(const e in Y)delete Y[e],delete Z[e]};function x(e,a){te.material=e,ue=!0,F.setRenderTarget(a),F.render(Re,Ie),ue=!1}const It={noon:{wb:[1.015,1,.98],lift:[.008,.007,.006],gain:[1,1,1],gamma:1.02,sat:1.08,con:1.12,sh:[.98,.98,1],hi:[1.02,1,.97],vig:.18,bloom:.06,thr:1.1,dif:.014,dust:.13,ao:.9,vib:.35},morning:{wb:[1.01,1,.98],lift:[.014,.013,.013],gain:[1,1,1],gamma:1,sat:1.06,con:1.08,sh:[.97,.98,1.01],hi:[1.03,1,.97],vig:.18,bloom:.08,thr:1,dif:.025,dust:.14,ao:.8,vib:.35},golden:{wb:[1.06,1,.9],lift:[.012,.009,.008],gain:[1,1,1],gamma:1,sat:1.1,con:1.12,sh:[.96,.96,1],hi:[1.08,1,.88],vig:.22,bloom:.12,thr:.95,dif:.03,dust:.15,ao:.8,vib:.3},blue:{wb:[.97,.98,1.03],lift:[.012,.013,.02],gain:[1,1,1],gamma:1,sat:1.06,con:1.08,sh:[.92,.96,1.08],hi:[1.12,.98,.82],vig:.26,bloom:.13,thr:.95,dif:.02,dust:.1,ao:.65,vib:.2},night:{wb:[1,1,1],lift:[.017,.017,.022],gain:[1,1,1],gamma:1,sat:1.04,con:1.16,sh:[.95,.97,1.05],hi:[1.12,1,.84],vig:.28,bloom:.13,thr:.95,dif:.012,dust:.06,ao:.6,vib:.2}},Qt={noon:{wb:[1,1,1],lift:[.004,.005,.008],gain:[1,1,1],gamma:1.03,sat:1.2,con:1.2,sh:[.95,.98,1.04],hi:[1,1,1],vig:.18,bloom:.06,thr:1.1,dif:.012,dust:.08,ao:.9,vib:0},morning:{wb:[1,1,1],lift:[.014,.014,.016],gain:[1,1,1],gamma:1,sat:1.12,con:1.12,sh:[.95,.98,1.04],hi:[1.02,1,.98],vig:.18,bloom:.08,thr:1,dif:.025,dust:.1,ao:.8,vib:0},golden:{wb:[1.03,1,.96],lift:[.008,.008,.014],gain:[1,1,1],gamma:1,sat:1.18,con:1.14,sh:[.92,.96,1.08],hi:[1.06,1,.92],vig:.22,bloom:.12,thr:.95,dif:.03,dust:.1,ao:.8,vib:0},blue:{wb:[.95,.98,1.06],lift:[.016,.017,.03],gain:[1,1,1],gamma:1,sat:1.06,con:1.04,sh:[.88,.95,1.15],hi:[1.12,.97,.82],vig:.26,bloom:.13,thr:.95,dif:.02,dust:.1,ao:.65,vib:0},night:{wb:[1,1,1],lift:[.024,.024,.036],gain:[1,1,1],gamma:1,sat:1,con:1.08,sh:[.9,.96,1.12],hi:[1.1,.99,.86],vig:.28,bloom:.13,thr:.95,dif:.012,dust:.06,ao:.6,vib:0}},Ee={noon:{sat:.9,vib:.55,con:1.04,lift:[.018,.017,.015],sh:[1.01,1,.98],hi:[1.01,1,.975],dust:.34,gamma:.97},morning:{sat:.9,vib:.5,con:1.03,lift:[.02,.018,.016],sh:[1.01,1,.99],hi:[1.02,1,.97],dust:.38,gamma:.96},golden:{sat:1.02,vib:.4,con:1.07,lift:[.018,.015,.013],sh:[1,.99,1],hi:[1.07,1,.9],dust:.34,wb:[1.05,1,.93],gamma:.95}};A&&(Object.assign(Ee.noon,{sat:.92,con:1.12,lift:[.01,.01,.011],sh:[.97,.99,1.02],hi:[1.025,1,.965],dust:.17,gamma:.98,ao:1}),Object.assign(Ee.morning,{sat:.92,con:1.07,lift:[.016,.016,.017],sh:[.97,.99,1.02],hi:[1.035,1,.955],dust:.2,gamma:.97,ao:1}),Object.assign(Ee.golden,{sat:.97,con:1.09,lift:[.015,.014,.015],sh:[.96,.98,1.03],dust:.2,ao:1}));const W=ce?Qt:It,le=Object.freeze({}),w={};for(const e in W.noon)w[e]=Array.isArray(W.noon[e])?W.noon[e].slice():W.noon[e];u.grade=w,u.presets=W;const Le=Object.keys(w),Xt=Le.map(e=>Array.isArray(w[e])),Te=["night","blue","golden","morning","noon"],J=Te.map(e=>W[e]),Ge=Te.map(e=>Object.assign({},W[e],Ee[e])),j=new Float64Array(Te.length);u.presetsDay={},Te.forEach((e,a)=>{u.presetsDay[e]=Ge[a]});const Kt=[.012,.013,.016],Yt=[.96,1,1.03],Zt=!!BB.PHONE&&!/[?&]phonelook=0/.test(location.search);function Jt(){const e=BB.Atmos&&BB.Atmos.dayreal,a=e?e.k:0;for(let t=0;t<Le.length;t++){const r=Le[t];if(Xt[t]){const l=w[r];for(let n=0;n<3;n++){let v=0;for(let s=0;s<J.length;s++)v+=(a>0?k(J[s][r][n],Ge[s][r][n],a):J[s][r][n])*j[s];l[n]=v}}else{let l=0;for(let n=0;n<J.length;n++)l+=(a>0?k(J[n][r],Ge[n][r],a):J[n][r])*j[n];w[r]=l}}}function ea(){const e=BB.sky||le,a=e.elevation!==void 0?e.elevation:.6,t=BB.clock?BB.clock.hour:12,r=BB.weather&&BB.weather.params||le,l=r.haze||0,n=r.mist||0,v=r.rain||0,s=r.cloud||0,m=L(-.07,-.2,a),f=(1-m)*L(.03,-.06,a),i=(1-m-f)*L(.22,.05,a),c=Math.max(0,1-m-f-i),R=t<12?L(11,8.5,t):0;j[0]=m,j[1]=f,j[2]=i,j[3]=c*R,j[4]=c*(1-R),Jt();for(let p=0;p<3;p++)w.lift[p]+=Kt[p]*l*(1-m)+.04*n*(1-.6*m),w.wb[p]=k(w.wb[p],Yt[p],v*.8),w.hi[p]=k(w.hi[p],1,(v+n)*.5*(1-m));if(w.con*=(1-.08*l)*(1-.05*v)*(1-.18*n),w.sat*=(1-.1*l)*(1-.16*v)*(1-.25*n),w.dust+=.05*l+.04*s,w.dif+=.05*n+.02*v,w.bloom*=1+.4*v*m+.5*n,Zt){const p=m+f;w.gamma=k(w.gamma,.8,p),w.con=k(w.con,1,p),w.vig=k(w.vig,.16,p);for(let d=0;d<3;d++)w.lift[d]+=.012*p}return w}let se=null;function ta(e){se=[],e.traverse(a=>{const t=a.isMesh&&a.material&&a.material.uniforms;t&&t.lift&&t.on&&t.maxDist&&se.push(t.on)})}let Be=0;function bt(e,a,t){if(pe||E.isContextLost())return;const r=BB.Atmos,l=Ct();if(!u.ok||!u.enabled||l==="off"){D&&D.idle(),r&&(r.postActive=!1,r.skyMask=!1),r&&r.prepare&&r.prepare(e,a,t),e.toneMapping=u.tone==="agx"?THREE.AgXToneMapping:THREE.NeutralToneMapping;const b=e.toneMappingExposure;e.toneMappingExposure=b*u.tmExp,y&&(xt(),$("direct")),e.render(a,t),y&&P(),e.toneMappingExposure=b;return}const n=l==="low";y&&xt(),r&&(r.postActive=!n,r.skyMask=!0),r&&r.prepare&&r.prepare(e,a,t);let v=performance.now();e.getDrawingBufferSize(Ae);let s=Ae.x|0,m=Ae.y|0;const f=s,i=m,c=!!G&&G.want&&G.ok,R=!!(r&&r.ok);if(D&&D.frame(c),c){const b=G.scaleNow();s=G.w=Math.max(1,Math.round(s*b)),m=G.h=Math.max(1,Math.round(m*b))}const p=Ft(n);u.flex!==(n&&!c&&!!BB.R3.res.flex)||n!==Qe||p!==Ue||R!==Xe||u.tone!==Ye||u.msaa!==Ze||c!==Je||!fe?(c&&D.size(f,i),u.lite=p,Gt(s,m,n,c),Je=c,Qe=n,Ue=p,Xe=R,Ye=u.tone,Ze=u.msaa,fe=""+n+p+R+u.tone+u.msaa,Me=s,Fe=m,De=s+"x"+m,u.builds=(u.builds||0)+1):(s!==Me||m!==Fe)&&(Lt(s,m,n),Me=s,Fe=m,De=s+"x"+m),c&&D.size(f,i);const d=e.info,_=d.autoReset;d.autoReset=!1,d.reset();const H=e.shadowMap.autoUpdate;try{se||ta(a);for(const B of se)B.value*=.45;if(u.flex){const B=BB.R3,Dt=B.resScale<1?Math.max(.5625,B.resScale*.75):BB.Gfx3D.dyn.detail.k,ee=Math.max(1,Math.floor(s*Dt)),I=Math.max(1,Math.floor(m*Dt));S.viewport.set(0,0,ee,I),U.viewport.copy(S.viewport),me.value.set(ee/s,I/m,(ee-.5)/s,(I-.5)/m),o.pre.uniforms.uTexel.value.set(1/ee,1/I),o.fxaa.uniforms.uTexel.value.set(1/ee,1/I),B.res.w=ee,B.res.h=I,B.res.scale=I/Math.max(1,B.res.dispH)}if(e.setRenderTarget(S),y&&$("scene"),c?D.draw(e,a,t,s,m):e.render(a,t),At&&n&&!c&&E.invalidateFramebuffer(E.FRAMEBUFFER,[E.DEPTH_ATTACHMENT]),y&&P(),!oe){oe=!0;const B=E.checkFramebufferStatus(E.FRAMEBUFFER);if(B!==E.FRAMEBUFFER_COMPLETE&&!E.isContextLost())throw new Error("post: framebuffer incomplete "+B)}e.shadowMap.autoUpdate=!1,v=performance.now();const b=ea(),ie=e.toneMappingExposure||1,Et=t.projectionMatrix.elements;Ve=t,$e=1/Et[0],ke=1/Et[5],t.updateMatrixWorld(),tt.setFromMatrix4(t.matrixWorld),n||(gt(o.ao),A&&Wt(r,t),y&&$("ao"),_e||(_e=!0,o.aoB&&x(o.aoB,M),o.aoC&&x(o.aoC,M)),x(Oe&&o.aoB?o.aoB:o.aoC&&(BB.CarShine.on>0||ht())?o.aoC:o.ao,M),y&&P());const oa=BB.sky||le,we=BB.weather&&BB.weather.params||le,We=r&&r.ok?r.sunDir:Q.set(0,1,0);t.getWorldDirection(at);const Tt=at.dot(We);Q.copy(t.position).addScaledVector(We,t.far*.5).project(t);const Bt=L(-.035,.02,We.y),ra=(1-.9*(we.cloud||0)*(we.cloud||0))*(1-.85*(we.mist||0))*(1-.6*(we.rain||0)),je=(Tt>0?L(1.6,1.05,Math.max(Math.abs(Q.x),Math.abs(Q.y))):0)*Bt*ra;o.sun.uniforms.uSunUV.value.set(Q.x*.5+.5,Q.y*.5+.5),o.sun.uniforms.uOn.value=je,(je>0||ve)&&(y&&$("sun"),x(o.sun,N),y&&P()),ve=je>0,y&&$("bloom");const Se=o.pre.uniforms;Se.uExp.value=ie,Se.uThresh.value=b.thr,Se.uKnee.value=b.thr*.5,Se.uDiffuse.value=b.dif,Ke++;const wt=Ue||!n&&(ze||A&&r&&r.light2&&r.light2.k.x>.5),St=!n&&(Oe||!!BB.CarShine&&BB.CarShine.on>0);if(!(wt||St)||!ae||Ke%(wt&&(St||ht())?3:ze&&n&&Bt>.5?4:2)===0){ae=!0,u.bloomFrames=(u.bloomFrames||0)+1,x(o.pre,h[0]);for(let B=1;B<h.length;B++)o.down.uniforms.tSrc.value=h[B-1].texture,o.down.uniforms.uTexel.value.set(1/h[B-1].width,1/h[B-1].height),x(o.down,h[B]);e.autoClear=!1;for(let B=h.length-1;B>0;B--)o.up.uniforms.tSrc.value=h[B].texture,o.up.uniforms.uTexel.value.set(1/h[B].width,1/h[B].height),o.up.uniforms.uW.value=.85,x(o.up,h[B-1]);e.autoClear=!0}y&&P();const g=o.comp.uniforms;(!n||c)&&gt(o.comp);const yt=Oe=!!o.blur&&jt(t);g.uExp.value=ie,g.uTmExp.value=u.tmExp,g.uBloomI.value=b.bloom,g.uAspect.value=s/m;const q=a.fog;g.uHasFog.value=q&&q.isFog?1:0,q&&q.isFog&&(g.uFogNear.value=q.near,g.uFogFar.value=q.far,g.uFogCol.value.copy(q.color)),g.uCamRot.value.copy(tt),g.uCamPos.value.copy(t.position),g.uSunUV.value.copy(o.sun.uniforms.uSunUV.value);const ua=r&&r.ok?r.sunTrans:1;r&&r.ok?g.uSunCol.value.copy(r.sunColor).multiplyScalar(Math.min(1.4,ua*1.3)*(1-(oa.night||0))):g.uSunCol.value.setRGB(1,.9,.75),g.uVeil.value=.025*Math.pow(Math.max(0,Tt),6),g.uDust.value=b.dust,g.uVig.value=b.vig,g.uSat.value=b.sat,g.uVib.value=b.vib,g.uCon.value=b.con,g.uGamma.value=b.gamma,g.uWB.value.fromArray(b.wb),g.uLift.value.fromArray(b.lift),g.uGain.value.fromArray(b.gain),g.uShTint.value.fromArray(b.sh),g.uHiTint.value.fromArray(b.hi),g.uAOI&&(g.uAOI.value=b.ao),g.uAONear&&(g.uAONear.value=u.aoNear||0),g.uL2&&(g.uL2.value=r&&r.dayreal?r.dayreal.k:0);const qe=re&&!c;qe&&(o.fxaa.uniforms.uSharp.value=BB.R3.res.sharpen);const Rt=!qe&&!c&&BB.R3.sharpTarget?BB.R3.sharpTarget(f,i):null;y&&$("comp"),o.blur&&!Pe&&(Pe=!0,x(o.compB,U),x(o.blur,Rt)),x(yt?o.compB:o.comp,U),y&&P(),c?D.resolve(t):(y&&$("fxaa"),x(yt?o.blur:o.fxaa,Rt),BB.R3.sharpenPass.combined=qe,y&&P()),Be=0}catch(b){if(K&&P(),E.isContextLost()){e.autoClear=!0,e.shadowMap.autoUpdate=H,d.autoReset=_;return}Be++,BB.R3.sharpenPass&&(BB.R3.sharpenPass.fresh=!1),console.error("[post]",b),u.err=String(b.message||b),e.autoClear=!0,e.setRenderTarget(null),(Be>2||/framebuffer/.test(u.err))&&(u.ok=!1,r&&(r.postActive=!1),console.warn("[post] turned off, falling back to three.js with the same Neutral tone curve and exposure:",u.err)),r&&r.uniforms&&(r.skyMask=!1,r.uniforms.uAtmAlpha.value=1),e.shadowMap.autoUpdate=H,d.autoReset=_,e.toneMapping=u.tone==="agx"?THREE.AgXToneMapping:THREE.NeutralToneMapping;const ie=e.toneMappingExposure;e.toneMappingExposure=ie*u.tmExp,e.render(a,t),e.toneMappingExposure=ie;return}e.shadowMap.autoUpdate=H,e.setRenderTarget(null),u.calls=d.render.calls,u.tris=d.render.triangles,d.autoReset=_,u.cpuMs=performance.now()-v}function aa(){const e=BB.R3;if(!e||!e.renderer||!e.scene){console.warn("[post] no 3D renderer");return}F=e.renderer,E=F.getContext();const a=F.extensions;if(!(a.has("EXT_color_buffer_float")||a.has("EXT_color_buffer_half_float"))){console.warn("[post] no half float render targets: post off, three.js draws with the same Neutral curve"),e.renderHook=bt;return}try{F.debug.onShaderError=function(t,r,l,n){if(t.isContextLost()||pe)return;const v=(t.getProgramInfoLog(r)||"")+`
`+(t.getShaderInfoLog(n)||"")+`
`+(t.getShaderInfoLog(l)||"");if(ue&&te.material.userData.taa){D.fail("shader error: "+v.trim().slice(0,300));return}console.error("[post] shader error"+(ue?" in a post pass: post turned off, three.js fallback with the same tone curve":""),v),ue&&(u.ok=!1,u.err="shader error",BB.Atmos&&(BB.Atmos.postActive=!1))}}catch{}try{const t=F.domElement;t.addEventListener("webglcontextlost",()=>{pe=performance.now()}),t.addEventListener("webglcontextrestored",()=>{pe=0,fe="",De="",oe=!1,Be=0,se=null,S=M=N=U=null,h=[],o={},D&&(D.hist=[],G.n=0),et&&(u.ok=!0,u.err=null),u.restores=(u.restores||0)+1})}catch{}qt&&(y=E.getExtension("EXT_disjoint_timer_query_webgl2"),u.gpuProf=!!y,y||console.warn("[post] ?postprof=1: no EXT_disjoint_timer_query_webgl2")),et=!0,Re=new THREE.Scene,Ie=new THREE.OrthographicCamera(-1,1,1,-1,0,1),te=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),te.frustumCulled=!1,Re.add(te),u.ok=!0,e.renderHook=bt}u.setEnabled=e=>{u.enabled=!!e,!e&&BB.Atmos&&(BB.Atmos.postActive=!1,BB.Atmos.skyMask=!1)},BB.modules=BB.modules||[],BB.modules.push({id:"post",init:aa})})();
