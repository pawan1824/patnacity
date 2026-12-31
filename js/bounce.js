"use strict";(function(){const c=window.BB=window.BB||{},s=window.THREE,D=location.search;if(!/[?&]bounce=1/.test(D)||!s||!s.ShaderChunk||c.Bounce)return;const m=/[?&]preset=low|[?&]low=1/.test(D)||!!(c.settings&&c.settings.quality==="low");if(m&&/[?&]bouncelow=0/.test(D))return;const n=c.Bounce={state:"loading",low:m,strength:1},b=c.U||8,h=e=>(e.clone=()=>e,e),C=()=>{const e=new s.Data3DTexture(new Uint8Array([255,128,128,255]),1,1,1);return e.minFilter=e.magFilter=s.LinearFilter,e.unpackAlignment=1,e.needsUpdate=!0,h(e)},l=n.u={bncSky:{value:C()},bncBox:{value:h(new s.Vector4(0,0,1,1))},bncK:{value:h(new s.Vector4(0,0,0,0))},bncSun:{value:h(new s.Vector3)},bncAmb:{value:h(new s.Vector3)},bncGnd:{value:h(new s.Vector3)}};m||(l.bncBack={value:C()});for(const e of["standard","physical"])Object.assign(s.ShaderLib[e].uniforms,l);const y=e=>e.toFixed(4),T=s.ShaderChunk;T.lights_pars_begin+=`
#ifdef STANDARD
  uniform highp sampler3D bncSky; ${m?"":"uniform highp sampler3D bncBack;"}
  uniform vec4 bncBox, bncK; uniform vec3 bncSun, bncAmb, bncGnd;
#endif`,T.lights_fragment_end=`
#if defined( STANDARD ) && defined( RE_IndirectDiffuse )
  float bncF = 0.0;
  if ( bncK.x > 0.0 ) {
    vec3 bP = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition, bN = inverseTransformDirection( geometryNormal, viewMatrix );
    bP += bN * ${y(1.6*b)}; // read in the air in front of the surface, not inside the wall
    vec3 bQ = vec3( ( bP.xz - bncBox.xy ) * bncBox.zw, ( sqrt( max( bP.y * ${y(1/b)}, 1.0 ) ) - 0.5 ) / bncK.w );
    vec2 bE = min( bQ.xy, 1.0 - bQ.xy ) / bncBox.zw;
    bncF = smoothstep( 0.0, ${y(60*b)}, min( bE.x, bE.y ) ) * smoothstep( ${y(40*b)}, ${y(25*b)}, bP.y ) * bncK.x;
    if ( bncF > 0.0 ) {
      vec4 bS = textureLod( bncSky, bQ, 0.0 );
      float bUp = max( bN.y, 0.0 ), bW = 0.5 * bN.y + 0.5;
      float bR = clamp( mix( bS.g + dot( bS.ba * 2.0 - 1.00392, bN.xz ), bS.r, bUp * bUp ), 0.0, 1.0 );
      ${m?"vec3 bC = vec3( 1.12, 1.0, 0.82 ); float bB = 0.2 * bS.r;":"vec4 bT = textureLod( bncBack, bQ, 0.0 ); vec3 bC = 3.0 * vec3( bT.b, 1.0 - bT.b - bT.a, bT.a ); float bB = max( bT.r + ( bT.g * 2.0 - 1.00392 ) * bncK.z, 0.0 ) * 0.5;"}
      float bO = mix( 1.0, bR, bncF * bncK.y );
      irradiance = max( irradiance - bncGnd * ( 1.0 - bW ) * bncF, 0.0 ) * bO // the flat "light from below" goes, the real one comes
        + bC * ( bncSun * bB + bncAmb * ( 0.3 + 0.7 * bS.r ) ) * ( ( 1.0 - bR * bW ) * bncF );
      iblIrradiance *= bO;
      #if defined( RE_IndirectSpecular )
        radiance *= bO;
      #endif
    }
  }
#endif
`+T.lights_fragment_end;const U=(/[?&]v=[^&#]+/.exec(document.currentScript&&document.currentScript.src||"")||[""])[0].replace("&","?"),I=()=>new Promise(e=>setTimeout(e,0));n.name="u1",n.metas={};const F=async e=>{const t=await fetch("assets/scene/"+e+U);if(!t.ok)throw new Error(e+" "+t.status);return t},K=async e=>n.metas[e]||(n.metas[e]=await F("bounce-"+e+".json").then(t=>t.json()));n.load=async function(e=n.name){const t=await K(e),a=t.h,o=async(S,w,r,u)=>{const g=await createImageBitmap(await F(S).then(v=>v.blob()),{colorSpaceConversion:"none"}),x=new Uint8Array(r*u*a*4),d=document.createElement("canvas");d.width=r*a,d.height=u;const B=d.getContext("2d",{willReadFrequently:!0});for(let v=0;v<4;v++){B.drawImage(g,0,-v*u);const $=B.getImageData(0,0,r*a,u).data;for(let k=0;k<a;k++)for(let R=0;R<u;R++)for(let A=(R*r*a+k*r)*4,P=(k*u+R)*r*4+v,O=A+r*4;A<O;A+=4,P+=4)x[P]=$[A];await I()}g.close(),w.dispose(),w.image={data:x,width:r,height:u,depth:a},w.needsUpdate=!0};await Promise.all([o("bounce-"+e+"-s.webp",l.bncSky.value,t.w,t.d),m?0:o("bounce-"+e+"-b.webp",l.bncBack.value,t.w/2,t.d/2)]),l.bncBox.value.set(t.x*b,t.z*b,1/(t.w*t.cell*b),1/(t.d*t.cell*b)),l.bncK.value.w=a,n.meta=t,n.name=e,n.state="ready",n.t=0};const M=e=>{const t=c.player;if(!e||!t)return-1e9;const a=t.x/b,o=t.y/b;return Math.min(a-e.x,e.x+e.w*e.cell-a,o-e.z,e.z+e.d*e.cell-o)};let p=null,E=0;const _=e=>{if(e-E<500||!n.metas.a2)return;E=e;const t=n.name==="u1"?"a2":"u1";p=M(n.metas[t])>Math.max(0,M(n.metas[n.name]))+30?t:null},N=2,L=(e,t,a)=>{const o=Math.min(1,Math.max(0,(a-e)/(t-e)));return o*o*(3-2*o)};let f=null,i=null,z=0;n.tick=function(e){if(n.state!=="ready"||((!f||!i)&&e.traverse(d=>{d.isDirectionalLight&&d.castShadow&&!f&&(f=d),d.isHemisphereLight&&!i&&(i=d)}),!f||!i))return;const t=performance.now(),a=z?Math.min(100,t-z):0;if(z=t,_(t),p?n.t=Math.max(0,n.t-a/1e3):n.t<1&&(n.t=Math.min(1,n.t+a/1500)),p&&n.t===0){const d=p;p=null,l.bncK.value.x=0,n.state="changing",n.load(d).catch(B=>{n.state="failed",console.warn("[bounce] off:",B&&B.message)});return}const o=c.Atmos&&c.Atmos.sunDir,S=c.R3&&c.R3.sunDir||o,w=o?L(-.03,.2,o.y):1,r=l.bncK.value,u=N*f.intensity*(.3+.7*Math.max(0,S.y));r.x=n.t*n.strength,r.y=.45+.4*w,r.z=S.x,l.bncSun.value.set(f.color.r*u,f.color.g*u,f.color.b*u);const g=N*.2*(i.intensity+e.environmentIntensity);l.bncAmb.value.set(i.color.r*g,i.color.g*g,i.color.b*g);const x=i.intensity*w;l.bncGnd.value.set(i.groundColor.r*x,i.groundColor.g*x,i.groundColor.b*x)},n.init=function(e){const t=e.onBeforeRender;return e.onBeforeRender=function(...a){t.apply(this,a),n.tick(e)},c.Area2&&K("a2").catch(()=>{}),n.load().catch(a=>{n.state="failed",console.warn("[bounce] off:",a&&a.message)})},(c.modules=c.modules||[]).push({id:"bounce",init(){c.R3&&c.R3.scene&&n.init(c.R3.scene)}})})();
