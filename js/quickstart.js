"use strict";(function(){const D="bihar-bawaal-save-v1",w="bihar-bawaal-slots-v1",v=h=>{try{const s=JSON.parse(h);return!!s&&typeof s=="object"&&!Array.isArray(s)}catch{return!1}};try{const h=localStorage.getItem(w);if(h===null)return;let s=null;try{s=JSON.parse(h)}catch{s=null}if(!s||!Array.isArray(s.slots)){localStorage.setItem(w+"-damaged",h);return}const E=s.slots[s.active|0],p=E&&E.data;if(!p||!v(p[D])||v(localStorage.getItem(D)))return;for(const g in p)typeof p[g]=="string"&&g.indexOf("bihar-bawaal-")===0&&!v(localStorage.getItem(g))&&localStorage.setItem(g,p[g]);console.warn("[save] the live save was missing or damaged: taken from slot "+((s.active|0)+1))}catch{}})(),(function(){const w={golghar:{x:3190.3,z:1137.8,h:-1.85,scooter:[3189.8,1135.4,-2.95]},maidan:{x:3591,z:1394,h:-2.18},fraser:{x:3196.3,z:2068,h:-2.8,scooter:[3194,2066.9,1.987]},station:{x:3005,z:3022,h:-1.57},airport:{x:-1623.2,z:3802,h:1.19},river:{x:3500,z:712,h:/[?&]riverface=0/.test(location.search)?-2.72:-1.8}};/[?&]home2=1/.test(location.search)&&(w.home={x:2712.6,z:1361.9,h:3.02,hour:7.6});const v={gfxTip:"If it lags, set Graphics to Low. For better looks, choose High.",pcTip:"Play on a computer for better graphics",keys:["Press "," for keys and controls"],page:"Play without full screen",how:"How to play",tag:`Drive an auto, deliver tiffins or play cricket in Patna
Free. No download, no account.`,play:"Play",full:"Play full screen",turn:"Turn your phone sideways for a wider view",cont:"Continue",at:"Start at",look:"Look around (your save stays as it is)",more:"More",load:"Building Patna",golghar:"Golghar",maidan:"Gandhi Maidan",airport:"Patna Airport",fraser:"Fraser Road",river:"River front",station:"Patna Junction",home:"Home"},h={gfxTip:"Game atke to Graphics Low karo. Behtar dikhe, iske liye High chuno.",pcTip:"Behtar graphics ke liye computer par khelo",keys:[""," dabao: keys aur controls"],page:"Bina full screen khelo",how:"Kaise khelein",tag:`Patna mein auto chalao, tiffin pahunchao ya cricket khelo
Muft. Na download, na account.`,play:"Khelo",full:"Full screen mein khelo",turn:"Phone ko aada ghumaiye, zyada dikhega",cont:"Jaari rakho",at:"Yahan se shuru",look:"Ghoom ke dekho (save waisa hi rahega)",more:"Aur",load:"Patna ban raha hai",golghar:"Golghar",maidan:"Gandhi Maidan",airport:"Patna Airport",fraser:"Fraser Road",river:"Ganga kinara",station:"Patna Junction",home:"Ghar"},s=e=>{try{return JSON.parse(localStorage.getItem(e)||"null")}catch{return null}},E=(e,t,o)=>!!(o||e&&(Object.keys(e.done||{}).length||typeof e.money=="number"&&e.money!==250)||t&&Object.keys(t.cards||{}).length),p=E(s("bihar-bawaal-save-v1"),s("bihar-bawaal-story-v1"),s("bihar-bawaal-place-v1")),g=e=>{if(!e||!e.data)return!1;const t=o=>{try{return JSON.parse(e.data[o]||"null")}catch{return null}};return E(t("bihar-bawaal-save-v1"),t("bihar-bawaal-story-v1"),t("bihar-bawaal-place-v1"))},N=s("bihar-bawaal-slots-v1"),F=p||!!(N&&Array.isArray(N.slots)&&N.slots.some(g));let T="";try{T=sessionStorage.getItem("bb-menu-autostart")}catch{}const V=T==="gfx"||T==="gfx-hold",R=V||T==="1",Z=(/[?&]place=([a-z]+)/.exec(location.search)||[])[1],O=!V&&w[Z]?Z:null,n=window.BB_QS={places:w,live:p,any:F,direct:O,hour:17.25,place:O||"golghar",evening:!p||!!O,want:O?{place:O}:null,cover:!0,front:!0,hold:T==="gfx-hold",walked:0,moved:!1,t0:0};window.BB_SLICE_MS=24;const ee=document.querySelector('script[src*="v="]'),te=ee&&/[?&]v=([^&#]+)/.exec(ee.src),z=te?"?v="+te[1]:"";if(!((window.matchMedia&&matchMedia("(pointer: coarse)").matches||/[?&]touch=1/.test(location.search))&&!/[?&]phoneplay=0/.test(location.search)))for(const e of["render3d","people3d","props3d","vehicles3d","landmarks3d","traffic","landmarks-extra","lm-named","events","story","police","drive"]){const t=document.createElement("link");t.rel="preload",t.as="script",t.fetchPriority="low",t.href="js/"+e+".js"+z,document.head.appendChild(t)}const k=document.createElement("style");k.textContent=`
    #qs-still { position: fixed; inset: 0; z-index: 30; background: #b98d5e url(assets/ui/front.webp) 50% 60% / cover no-repeat; transition: opacity .45s ease-out; }
    @media (max-aspect-ratio: 3/4) { #qs-still { background-image: url(assets/ui/front-tall.webp); } }
    #qs { position: fixed; inset: 0; z-index: 45; box-sizing: border-box; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 14px;
      padding: max(20px, env(safe-area-inset-top)) max(5vw, env(safe-area-inset-right)) max(5vh, env(safe-area-inset-bottom)) max(5vw, env(safe-area-inset-left));
      background: linear-gradient(75deg, rgba(27,16,8,.78), rgba(27,16,8,.34) 42%, rgba(27,16,8,0) 66%);
      color: #fff3dc; font-family: Trebuchet MS, sans-serif; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
    #qs h1 { margin: 0; font: 900 clamp(38px, 6vw, 92px)/.92 Trebuchet MS, sans-serif; letter-spacing: -.01em; color: #ff9d3c; text-shadow: 0 2px 22px rgba(27,16,8,.55); }
    #qs p { white-space: pre-line; margin: 0 0 8px; font: italic clamp(15px, 1.5vw, 20px)/1.35 Georgia, serif; text-shadow: 0 1px 8px rgba(27,16,8,.8); }
    #qs button { font: bold 16px/1.2 Trebuchet MS, sans-serif; color: inherit; background: none; border: 0; margin: 0; cursor: pointer; touch-action: manipulation; min-height: 44px; outline: none; }
    #qs .go { position: relative; overflow: hidden; min-width: min(300px, 78vw); min-height: 64px; padding: 0 34px; border-radius: 10px; background: #e8541e; color: #fff; font-size: 26px; }
    #qs .go i { position: absolute; left: 0; bottom: 0; height: 5px; width: 100%; transform: scaleX(0); transform-origin: 0 50%; will-change: transform; background: #ffd9a0; }
    #qs .go:hover { background: #f2632b; }
    #qs .run { display: flex; flex-wrap: wrap; gap: 10px; }
    /* phones: everything in the middle, not down the left side */
    @media (pointer: coarse), (max-aspect-ratio: 3/4) { #qs { align-items: center; text-align: center; background: linear-gradient(0deg, rgba(27,16,8,.82), rgba(27,16,8,.4) 55%, rgba(27,16,8,.12)); }
      #qs > div { justify-content: center; text-align: center; max-width: 100%; } #qs p { text-wrap: balance; } }
    /* phones held upright: the name at the top; then Play, the places as a grid, one panel of small choices, the credit */
    @media (pointer: coarse) and (orientation: portrait) {
      #qs { gap: 10px; padding-top: max(7vh, env(safe-area-inset-top)); padding-bottom: max(16px, env(safe-area-inset-bottom));
        background: linear-gradient(180deg, rgba(27,16,8,.6), rgba(27,16,8,0) 28%, rgba(27,16,8,0) 52%, rgba(27,16,8,.9) 78%); }
      #qs > p { margin-bottom: auto; }
      #qs .run, #qs .at, #qs .end { width: min(320px, 100%); }
      #qs .run .go, #qs .run .fs { width: 100%; }
      /* the places stay folded under "Start at" until asked for; no panels, no extra lines */
      #qs .at { justify-content: center; gap: 8px; }
      #qs .at span { flex: 1 0 100%; min-height: 40px; display: flex; align-items: center; justify-content: center; font-size: 15px; cursor: pointer; }
      #qs .at span::after { content: '\\25BE'; margin-left: 7px; }
      #qs.places .at span::after { content: '\\25B4'; }
      #qs .at button { display: none; }
      #qs.places .at button { display: block; flex: 1 0 calc(50% - 4px); }
      #qs .end { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 14px; }
      #qs .end button { min-height: 40px; font-size: 15px; padding: 0 4px; }
      #qs .end button:nth-child(n+4) { font-size: 13px; opacity: .75; }
      #qs .tip { display: none; }
      #qs > a { margin-top: 4px; transform: scale(.86); } }
    @media (pointer: coarse) and (max-height: 430px) { #qs { gap: 8px; padding-top: max(10px, env(safe-area-inset-top)); padding-bottom: max(8px, env(safe-area-inset-bottom)); }
      #qs h1 { font-size: 30px !important; } #qs p { font-size: 13px !important; margin: 0 !important; } #qs .go { min-height: 48px !important; } }
    #qs .run .fs { min-height: 52px; min-width: min(300px, 78vw); padding: 0 24px; border-radius: 10px; background: rgba(27,16,8,.72); box-shadow: inset 0 0 0 2px #ff9d3c; font-size: 18px; }
    #qs .run .fs:active { background: rgba(27,16,8,.92); }
    #qs .turn { display: none; align-items: center; gap: 12px; font-size: 15px; line-height: 1.3; text-shadow: 0 1px 6px rgba(27,16,8,.9); }
    #qs .turn i { flex: none; box-sizing: border-box; width: 16px; height: 27px; margin: 0 6px; border: 2px solid #ffd9a0; border-radius: 4px; animation: qs-turn 2.8s ease-in-out infinite; }
    @keyframes qs-turn { 0%, 25% { transform: none; } 55%, 85% { transform: rotate(-90deg); } 100% { transform: none; } }
    @media (orientation: portrait) { #qs .turn { display: flex; } }
    #qs .hint { min-height: 32px; padding: 0 4px; font-weight: normal; font-size: 15px; text-shadow: 0 1px 6px rgba(27,16,8,.9); }
    #qs .hint:hover { text-decoration: underline; text-underline-offset: 5px; }
    #qs .hint b { display: inline-block; min-width: 14px; padding: 1px 6px; margin: 0 2px; border-radius: 5px; background: #fff3dc; color: #2b1a0c; text-align: center; text-shadow: none; }
    #qs .tip { font-size: 14px; line-height: 1.3; color: #ffe2b6; text-shadow: 0 1px 6px rgba(27,16,8,.9); }
    #qs.gfx .tip { margin-top: -8px; }
    #qs.offer .tip { display: none; }
    #qs .at { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
    #qs .at span { flex: 1 0 100%; font-size: 14px; color: #ffe2b6; text-shadow: 0 1px 6px rgba(27,16,8,.9); }
    #qs .at button { padding: 0 15px; border-radius: 8px; background: rgba(27,16,8,.62); }
    #qs .at button:hover { background: rgba(27,16,8,.86); }
    #qs .end { display: flex; gap: 4px 18px; align-items: center; }
    #qs .end button { padding: 0 6px; font-weight: normal; text-shadow: 0 1px 6px rgba(27,16,8,.9); }
    #qs.gfx { overflow: auto; justify-content: safe flex-end; }
    #qs.gfx > * { flex-shrink: 0; max-width: 100%; }
    #qs.gfx .end { flex-wrap: wrap; }
    #qs .end .gfx { background: rgba(27,16,8,.68); border-radius: 8px; padding: 0 14px; font-weight: bold; }
    #qs .end .gfx:hover { background: #58290e; }
    #qs .end .on { font-weight: bold; text-decoration: underline; text-underline-offset: 5px; }
    #qs.ph .end { flex-wrap: wrap; }
    #qs.keys button:focus { box-shadow: 0 0 0 3px #1b1008, 0 0 0 6px #ffd9a0; }
    #qs.busy .at, #qs.busy .tip, #qs.busy .hint, #qs.busy .end, #qs.busy .fs { visibility: hidden; }
    @media (orientation: landscape) and (max-height: 480px) { #qs { gap: 7px; padding-bottom: max(12px, env(safe-area-inset-bottom)); } #qs h1 { font-size: 38px; } #qs p { margin: 0; font-size: 14px; } #qs .go { min-height: 52px; min-width: 40vw; font-size: 21px; } #qs .at button { padding: 0 9px; } #qs .run .fs { min-width: 0; } }
    @media (max-aspect-ratio: 3/4) { #qs { background: linear-gradient(0deg, rgba(27,16,8,.86), rgba(27,16,8,.4) 46%, rgba(27,16,8,0) 68%); } }
    @media (prefers-reduced-motion: reduce) { #qs-still { transition: none; } #qs .turn i { animation: none; transform: rotate(-90deg); } }
  `,/[?&]livestart=0/.test(location.search)||(k.textContent+=`
    @media (prefers-reduced-motion: no-preference) {
      #qs:not(.busy) .go i { will-change: auto; }
      #qs:not(.busy)::after {
        content: ''; position: absolute; pointer-events: none; left: 0; top: 11%;
        width: 60px; height: 19px; color: rgba(49,34,29,.8);
        --left: radial-gradient(100% 100% at bottom left, transparent 68%, currentColor 77% 90%, transparent);
        --right: radial-gradient(100% 100% at bottom right, transparent 68%, currentColor 77% 90%, transparent);
        background: var(--left) 0 4px / 10px 6px, var(--right) 9px 2px / 10px 8px,
                    var(--left) 20px 11px / 13px 8px, var(--right) 31px 9px / 13px 10px,
                    var(--left) 44px 0 / 9px 7px, var(--right) 51px 2px / 9px 5px;
        background-repeat: no-repeat;
        animation: qs-glide 23s -9s linear infinite;
      }
      @keyframes qs-glide {
        from { transform: translate(-100%, 0); }
        45% { transform: translate(calc(45vw - 55%), 3vh); }
        to { transform: translate(100vw, -3vh); }
      }
    }
  `),
  k.textContent += `
    #qs.pc-menu {
      inset:0; display:block; align-items:unset; justify-content:unset;
      padding:0; overflow:hidden;
      background:linear-gradient(90deg,rgba(5,20,48,.58) 0%,rgba(5,20,48,.18) 43%,rgba(5,20,48,.08) 100%);
      font-family:Trebuchet MS,Arial,sans-serif;
    }
    #qs.pc-menu::before {
      content:""; position:absolute; inset:0; pointer-events:none;
      background:linear-gradient(180deg,rgba(4,13,35,.20),transparent 38%,rgba(4,13,35,.08) 70%,rgba(4,13,35,.60));
    }
    #qs.pc-menu::after {
      content:""; position:absolute; inset:-20%; pointer-events:none; opacity:.16;
      background:repeating-linear-gradient(115deg,transparent 0 80px,rgba(255,255,255,.12) 82px,transparent 84px 170px);
      mix-blend-mode:screen; animation:pcSunSweep 12s ease-in-out infinite alternate;
    }
    #qs.pc-menu > h1,#qs.pc-menu > p,#qs.pc-menu > .run,#qs.pc-menu > .at,#qs.pc-menu > .end,
    #qs.pc-menu > .tip,#qs.pc-menu > .hint,#qs.pc-menu > a.by,#qs.pc-menu > #qs-friends { display:none!important; }
    #qs.pc-menu > #qs-friends { display:none!important; }
    #pc-brand { position:absolute; z-index:3; left:clamp(28px,4.6vw,72px); top:clamp(105px,14vh,150px); }
    #pc-brand .dev { display:flex; align-items:center; gap:12px; color:#fff; font-weight:800; margin:0 0 22px 8px; text-shadow:0 3px 12px rgba(0,0,0,.75); cursor:pointer; text-decoration:none; }
    #pc-brand .dev:hover b { color:#ffe17a; }
    #pc-brand .dev:focus-visible { outline:3px solid #ffd45a; outline-offset:6px; border-radius:10px; }
    #pc-brand .dev .crown { color:#ffd12d; font-size:44px; line-height:.8; filter:drop-shadow(0 4px 9px rgba(255,181,31,.55)); transform:rotate(-4deg); }
    #pc-brand .dev small { display:block; color:#fff; font-size:13px; letter-spacing:.02em; }
    #pc-brand .dev b { display:block; color:#ffb52a; font-size:22px; line-height:1.05; }
    #pc-brand .title { position:relative; margin:0; color:#f8f9ff; font:italic 900 clamp(64px,7.4vw,112px)/.78 Impact,Arial Black,sans-serif;
      letter-spacing:.012em; text-transform:uppercase; -webkit-text-stroke:1px rgba(255,255,255,.5);
      text-shadow:0 5px 0 rgba(5,15,35,.55),0 12px 28px rgba(0,0,0,.62);
      filter:drop-shadow(0 7px 12px rgba(0,0,0,.38)); }
    #pc-brand .title::after { content:""; position:absolute; left:-8px; right:-10%; bottom:-27px; height:9px;
      background:linear-gradient(90deg,#ffe082,#ffb12b 45%,#e77b13); clip-path:polygon(0 78%,11% 20%,100% 100%,0 100%);
      box-shadow:0 0 18px rgba(255,177,43,.9); transform:skewX(-18deg); }
    #pc-brand .strap { margin:40px 0 0 102px; color:#fff; font:900 italic clamp(14px,1.45vw,20px)/1 Impact,Arial,sans-serif;
      letter-spacing:.38em; text-shadow:0 3px 8px rgba(0,0,0,.9); }
    #pc-brand .tagline { margin:12px 0 0 0; max-width:620px; color:#fff5d8; font:italic 800 16px/1.35 Georgia,serif;
      text-shadow:0 2px 8px rgba(0,0,0,.95); }
    #pc-actions { position:absolute; z-index:4; left:clamp(28px,4.6vw,72px); top:clamp(390px,52vh,520px); width:min(420px,38vw); display:grid; gap:10px; }
    #pc-actions button { position:relative; height:52px; border:2px solid rgba(95,168,255,.78); border-radius:12px;
      background:linear-gradient(100deg,rgba(15,37,82,.98),rgba(25,58,112,.94)); color:#fff; font:italic 900 17px/1 Trebuchet MS,sans-serif;
      letter-spacing:.08em; text-transform:uppercase; text-align:left; padding:0 58px 0 58px; cursor:pointer;
      box-shadow:inset 0 0 16px rgba(69,146,255,.18),0 6px 16px rgba(4,10,26,.34); clip-path:polygon(0 0,92% 0,100% 50%,92% 100%,0 100%,4% 50%); }
    #pc-actions button::before { content:attr(data-icon); position:absolute; left:20px; top:50%; transform:translateY(-50%); font-size:22px; font-style:normal; }
    #pc-actions button::after { content:"››"; position:absolute; right:20px; top:50%; transform:translateY(-54%); color:#75b4ff; font-size:24px; }
    #pc-actions button:hover,#pc-actions button:focus-visible { outline:none; border-color:#9ad0ff; background:linear-gradient(100deg,rgba(24,67,135,.98),rgba(38,91,166,.95)); transform:translateX(5px); }
    #pc-actions .continue { height:64px; border:3px solid #ffd45a; border-radius:14px;
      background:linear-gradient(100deg,#ffb700,#f58a17); color:#271900; text-align:center; padding:0 58px;
      font-size:25px; box-shadow:0 0 18px rgba(255,174,36,.72),0 8px 22px rgba(24,12,3,.58); clip-path:polygon(7% 0,93% 0,100% 50%,93% 100%,7% 100%,0 50%);
      animation:pcPulse 2.4s ease-in-out infinite; }
    #pc-actions .continue::before { content:"▶"; left:42px; color:#2b1a00; font-size:24px; }
    #pc-actions .continue::after { content:"››"; right:34px; color:#fff1a4; }
    #pc-actions .subgrid { display:grid; grid-template-columns:1fr 1.25fr 1fr; gap:10px; }
    #pc-actions .subgrid button { height:48px; padding:0 38px 0 42px; font-size:15px; clip-path:polygon(0 0,92% 0,100% 50%,92% 100%,0 100%,6% 50%); }
    #pc-actions .subgrid button::before { left:15px; font-size:17px; }
    #pc-actions .subgrid button::after { right:12px; font-size:18px; }
    #pc-controls { position:absolute; z-index:3; right:clamp(24px,3.5vw,58px); top:clamp(18px,3vh,34px); min-width:min(420px,38vw);
      border:2px solid rgba(87,166,255,.95); border-radius:18px; padding:14px 18px 12px;
      background:linear-gradient(135deg,rgba(25,58,108,.78),rgba(8,24,56,.72)); color:#fff;
      box-shadow:inset 0 0 18px rgba(73,151,255,.22),0 8px 22px rgba(3,9,26,.38); backdrop-filter:blur(5px); }
    #pc-controls .cap { display:flex; align-items:center; gap:10px; color:#ffd13a; font:italic 900 18px/1 Trebuchet MS,sans-serif; letter-spacing:.06em; }
    #pc-controls .keys { display:grid; grid-template-columns:1.35fr .75fr 1fr .55fr; gap:10px; margin-top:11px; }
    #pc-controls .keycol { text-align:center; font-size:12px; color:#f4f7ff; }
    #pc-controls .keybox { display:flex; justify-content:center; gap:5px; margin-bottom:5px; }
    #pc-controls kbd { min-width:30px; height:28px; display:inline-flex; align-items:center; justify-content:center;
      border:1px solid rgba(255,255,255,.55); border-radius:7px; background:rgba(2,12,33,.78); color:#fff; font:900 14px Trebuchet MS,sans-serif;
      box-shadow:0 3px 0 rgba(0,0,0,.45); }
    #pc-location { position:absolute; z-index:4; left:clamp(28px,4.6vw,72px); bottom:clamp(18px,3vh,34px); width:min(390px,34vw);
      display:flex; align-items:center; gap:13px; border-radius:999px 18px 18px 999px; padding:8px 18px 8px 8px;
      background:linear-gradient(90deg,rgba(30,38,50,.96),rgba(14,23,40,.86)); border:1px solid rgba(255,185,55,.62);
      color:#fff;       box-shadow:0 8px 22px rgba(2,8,20,.4); pointer-events:none; }
    #pc-location .pin { width:52px; height:52px; flex:none; display:grid; place-items:center; border-radius:50%;
      background:linear-gradient(135deg,#f6c94e,#c96b10); color:#241806; font-size:28px; box-shadow:0 0 14px rgba(255,187,50,.4); }
    #pc-location b { display:block; font-size:17px; } #pc-location small { color:#ffca3a; font-size:13px; }
    #pc-tagline { position:absolute; z-index:4; right:clamp(28px,4vw,70px); bottom:clamp(28px,4vh,48px); color:#fff;
      font:italic 900 clamp(20px,2.4vw,38px)/1 Georgia,serif; text-align:right; text-shadow:0 4px 12px rgba(0,0,0,.9);
      transform:rotate(-3deg); }
    #pc-tagline::after { content:""; display:block; height:4px; margin:10px -10px 0 30px;
      background:linear-gradient(90deg,transparent,#ffc32e 35%,#ff9d27); clip-path:polygon(0 100%,100% 0,100% 100%,0 100%);
      box-shadow:0 0 10px rgba(255,176,39,.8); }
    @keyframes pcPulse { 0%,100%{filter:brightness(1)} 50%{filter:brightness(1.12);box-shadow:0 0 26px rgba(255,174,36,.92),0 8px 22px rgba(24,12,3,.58)} }
    @keyframes pcSunSweep { from{transform:translate3d(-2%,0,0)} to{transform:translate3d(3%,1%,0)} }
    @media(max-width:900px),(max-height:600px) {
      #pc-controls{transform:scale(.78);transform-origin:top right}
      #pc-brand{top:64px} #pc-brand .title{font-size:clamp(48px,10vw,78px)}
      #pc-brand .dev{margin-bottom:14px} #pc-brand .strap{margin-top:28px}
      #pc-actions{top:44%;width:min(390px,48vw)} #pc-actions button{height:46px}
      #pc-actions .continue{height:56px;font-size:21px} #pc-actions .subgrid button{height:43px}
      #pc-location{width:min(330px,42vw)} #pc-location .pin{width:42px;height:42px}
      #pc-tagline{font-size:22px}
    }
    @media(max-width:620px),(max-height:430px) {
      #pc-controls{display:none} #pc-brand{left:18px;top:26px}
      #pc-brand .dev .crown{font-size:32px} #pc-brand .dev b{font-size:16px}
      #pc-brand .title{font-size:52px} #pc-brand .strap,#pc-brand .tagline{display:none}
      #pc-actions{left:18px;top:155px;width:min(330px,86vw)}
      #pc-location{left:18px;bottom:12px;width:260px} #pc-location b{font-size:13px}
      #pc-tagline{right:18px;bottom:14px;max-width:200px;font-size:16px}
    }
  `,document.head.appendChild(k);const A=document.createElement("div");A.id="qs-still";const r=document.createElement("div");r.id="qs";const a=(e,t,o)=>{const l=document.createElement(e);return t&&(l.className=t),(o||r).appendChild(l),l},we=a("h1"),ye=a("p"),q=a("div","run"),x=a("button","go",q),ne=a("b","",x),ve=a("i","",x);we.textContent="PATNACITY";const u=!/[?&]fsstart=0/.test(location.search)&&(/[?&]touch=1/.test(location.search)||!!(window.matchMedia&&matchMedia("(pointer: coarse)").matches)),Y=document.documentElement,ae=Y.requestFullscreen||Y.webkitRequestFullscreen,oe=!!(ae&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)),ie=oe&&!!(screen.orientation&&screen.orientation.lock),m=u&&oe?a("button","fs",q):null,_=u&&!ie?a("div","turn"):null,ke=_&&(a("i","",_),a("span","",_)),H=!!m&&!/[?&]fsplay=0/.test(location.search),j=()=>{const e=()=>{try{const t=screen.orientation.lock("landscape");t&&t.catch&&t.catch(()=>{})}catch{}};try{const t=ae.call(Y,{navigationUI:"hide"});t&&t.then?t.then(e,()=>{}):e()}catch{}};m&&m.addEventListener("click",()=>{H?n.noFS=!0:j(),x.click()}),n.full=j,n.canLock=u&&ie,n.ver=z,n.lang=()=>f;const se=a("div","at"),I=a("span","",se),qe=Object.keys(w).map(e=>{const t=a("button","",se);return t.addEventListener("click",()=>{H&&j(),pe({place:e})}),[e,t]});I.setAttribute("role","button"),I.tabIndex=0,I.addEventListener("click",()=>r.classList.toggle("places"));const B=a("div","end"),$=a("button","",B),J=a("button","",B),re=a("button","",B),L=a("a","by");L.href="https://www.linkedin.com/in/pawan-kumar-a09062437/",L.target="_blank",L.rel="noopener",L.setAttribute("aria-label","Developed by Pawan Kumar, opens LinkedIn"),L.style.cssText="display:inline-flex;align-items:center;gap:10px;padding:6px 14px 6px 6px;border-radius:999px;background:rgba(27,16,8,.66);box-shadow:inset 0 0 0 1px rgba(255,180,94,.45);text-decoration:none;flex:none",L.innerHTML='<i style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#ff9d3c,#c0392b);color:#fff;font:bold 14px Trebuchet MS,sans-serif;font-style:normal">PK</i><span style="display:block;text-align:left;line-height:1.2"><small style="display:block;font-size:11px;letter-spacing:.09em;color:#d9c69a">DEVELOPED BY</small><b style="font-size:15px;color:#fff">Pawan Kumar</b></span><span aria-hidden="true" style="font-size:15px;color:#ffb45e;padding-left:2px">↗</span>';        const U=s("bihar-bawaal-settings-v1")||{};if(U.preset==="high"&&U.presetTier==="high"&&U.quality==="high"&&U.sharp===!0&&U.presetBench===null&&/intel|uhd|iris/i.test(U.presetGpu||"")){U.preset="auto",U.presetTier="low",U.quality="low",U.sharp=!1;try{localStorage.setItem("bihar-bawaal-settings-v1",JSON.stringify(U))}catch{}}m&&H&&(B.appendChild(m),m.className=""),u&&r.classList.add("ph");const P=window.matchMedia&&matchMedia("(pointer: coarse)").matches||"ontouchstart"in window&&navigator.maxTouchPoints>0||/[?&]touch=1/.test(location.search);if((!P||!/[?&](phonegfx|phonehq)=0/.test(location.search))&&!/[?&]gfxbutton=0/.test(location.search)){r.classList.add("gfx");const e=a("button","gfx",B),t=/^(low|medium|high)$/.test(U.preset)?U.preset:"auto";e.textContent="Graphics · "+t[0].toUpperCase()+t.slice(1),n.graphicsLabel=o=>{e.textContent=o},e.addEventListener("click",()=>{n.want||(c="graphics")})}const le=!P&&!/[?&]keyhint=0/.test(location.search);let y=null,S=!1;if(le&&!R&&!n.want){let e=0;try{e=+localStorage.getItem("bb-keyhint")||0,e<6&&localStorage.setItem("bb-keyhint",e+1)}catch{}e<6&&(y=a("button","hint"),q.after(y),y.style.opacity=e<4?1:e<5?.8:.6,y.addEventListener("click",()=>{!n.want&&!c&&(S=!0)}))}const K=/[?&]gfxtip=0/.test(location.search)||!P&&!n.graphicsLabel?null:a("div","tip");K&&P&&q.after(K),$.textContent="English",J.textContent="Hindi";let f=U.lang==="hi"?"hi":"en",W=!1,c=!1;{const e=/[?&]lang=(en|hi)/.exec(location.search);e&&(f=e[1])}const G=u&&!/[?&]howto=0/.test(location.search)?a("button","",B):null;if(G&&G.addEventListener("click",()=>{window.BB_HOWTO&&BB_HOWTO.open&&BB_HOWTO.open()}),u){const e=document.createElement("script");e.src="js/howto.js"+z,e.async=!0,document.head.appendChild(e)}function M(){const e=f==="hi"?h:v;ye.textContent=e.tag,ne.textContent=n.want?e.load:F?e.cont:e.play,I.textContent=p?e.look:e.at,m&&(m.textContent=H?e.page:e.full),G&&(G.textContent=e.how),_&&(ke.textContent=e.turn),re.textContent=e.more,K&&(K.textContent=P?e.pcTip:e.gfxTip),y&&y.replaceChildren(e.keys[0],Object.assign(document.createElement("b"),{textContent:"?"}),e.keys[1]);for(const[t,o]of qe)o.textContent=e[t];$.classList.toggle("on",f==="en"),J.classList.toggle("on",f==="hi")}n.offerLight=(e,t)=>{if(!n.cover||!n.front||c)return;k.textContent+=`
      #qs.offer { overflow: auto; justify-content: safe flex-end; gap: 8px; }
      #qs.offer > * { flex-shrink: 0; max-width: 100%; }
      #qs.offer p { display: none; }
      #qs .light { box-sizing: border-box; width: 320px; padding: 10px; border-radius: 12px;
        background: #27190ff5; color: #fff3dc; font: 15px/1.3 Trebuchet MS, sans-serif; }
      #qs .light div { display: flex; gap: 8px; margin-top: 8px; }
      #qs .light button { padding: 0 8px; font-size: 14px; border-radius: 8px; background: #50372a; flex: auto; }
      #qs .light button:first-child { background: #ffab55; color: #27190f; }
      @media (max-height: 620px) {
        #qs.offer { gap: 5px; padding-block: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-bottom)); }
        #qs.offer .go, #qs.offer .run .fs { min-height: 44px; }
        #qs.offer .at button { padding: 0 6px; font-size: 14px; }
      }
      @media (max-height: 510px) and (orientation: portrait) { #qs.offer h1 { display: none; } }
      @media (max-height: 370px) and (orientation: landscape) {
        #qs.offer h1, #qs.offer .at span { display: none; }
        #qs.offer .light { width: 100%; display: flex; align-items: center; gap: 10px; padding: 6px 10px; }
        #qs.offer .light div { margin: 0; flex: none; }
      }
    `;const o=a("section","light"),l=a("span","",o),d=a("div","",o),C=a("button","",d),b=a("button","",d);l.textContent="Lighter graphics may help the game run more smoothly. Switching reloads the game.",C.textContent="Use light graphics",b.textContent="Keep as is",q.before(o),r.classList.add("offer"),e();function be(){o.remove(),r.classList.remove("offer")}b.onclick=be,C.onclick=()=>{t()?be():l.textContent="Could not save. Check your browser storage and try again."}};const i=/[?&]loadhow=0/.test(location.search)?null:document.createElement("button");if(i&&(i.id="qs-how",i.type="button",i.style.display="none",k.textContent+="#qs-how { position: fixed; z-index: 47; top: max(12px, env(safe-area-inset-top)); left: max(16px, env(safe-area-inset-left)); min-height: 46px; padding: 0 18px; border: 2px solid #ffb45e; border-radius: 23px; background: rgba(27,16,8,.8); color: #fff3dc; font: bold 16px/1 Trebuchet MS, sans-serif; cursor: pointer; -webkit-tap-highlight-color: transparent; } #qs-how:hover { background: #58290e; } #qs-how.wait { opacity: .65; }",i.addEventListener("click",()=>{i.blur(),u?window.BB_HOWTO&&BB_HOWTO.open&&BB_HOWTO.open():ce()}),document.body.appendChild(i)),!0){const e=document.createElement("button");e.id="qs-friends",e.type="button",e.textContent="👥 Play with friends",e.style.cssText="flex:none;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#e8541e;color:#fff;font:bold 16px/1 Trebuchet MS,sans-serif;cursor:pointer",e.addEventListener("click",()=>{window.BB_WANT_FRIENDS=!0,window.BB&&BB.Friends?BB.Friends.open():e.textContent="👥 Opening when the game is ready…"}),q.after(e)}function ce(){if(window.BB_KEYS){BB_KEYS.open();return}if(i.classList.contains("wait"))return;i.classList.add("wait");const e=document.createElement("script");e.src="js/keysheet.js"+z,e.onload=()=>{i.classList.remove("wait"),n.cover&&window.BB_KEYS&&BB_KEYS.open()},e.onerror=()=>{i.classList.remove("wait"),e.remove()},document.head.appendChild(e)}const de=e=>{f=e,W=!0,M()};$.addEventListener("click",()=>de("en")),J.addEventListener("click",()=>de("hi")),x.addEventListener("click",()=>{H&&!n.noFS&&!n.want&&!c&&j(),pe(F?{cont:!0}:{place:n.place})}),re.addEventListener("click",()=>{c="main"});function pe(e){n.want||c||(n.want=e,e.place&&(n.place=e.place),window.BB_HOWTO&&BB_HOWTO.play(!F),r.classList.add("busy"),M())}    n.back=()=>{n.want=null,r.classList.remove("busy"),M()},
    (n.want||R)&&r.classList.add("busy"),R&&!n.want&&(n.want={auto:!0}),M(),
    r.classList.add("pc-menu"),
    r.insertAdjacentHTML("beforeend",`
      <div id="pc-brand">
        <a class="dev" href="https://www.linkedin.com/in/pawan-kumar-a09062437/" target="_blank" rel="noopener noreferrer" aria-label="Developed by Pawan Kumar, opens LinkedIn"><span class="crown">♛</span><span><small>Developed by</small><b>Pawan Kumar</b></span></a>
        <div class="title">PATNACITY</div>
        <div class="strap">EXPLORE · DRIVE · PLAY</div>
        <div class="tagline">Drive an auto, deliver tiffins or play cricket in Patna.<br>Free. No download, no account.</div>
      </div>
      <div id="pc-controls">
        <div class="cap"><span>🎮</span><span>CONTROLS</span></div>
        <div class="keys">
          <div class="keycol"><div class="keybox"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div>Walk &amp; Turn</div>
          <div class="keycol"><div class="keybox"><kbd>Shift</kbd></div>Run</div>
          <div class="keycol"><div class="keybox"><kbd>Space</kbd></div>Jump</div>
          <div class="keycol"><div class="keybox"><kbd>◉</kbd></div>Look</div>
        </div>
      </div>
      <div id="pc-actions">
        <button class="continue" type="button" data-action="continue">CONTINUE</button>
        <button type="button" data-icon="👥" data-action="friends">PLAY WITH FRIENDS</button>
        <button type="button" data-icon="⚙" data-action="settings">SETTINGS</button>
        <button type="button" data-icon="🎮" data-action="controls">CONTROLS</button>
        <button type="button" data-icon="⌖" data-action="map">MAP</button>
        <div class="subgrid">
          <button type="button" data-icon="▥" data-action="stats">STATS</button>
          <button type="button" data-icon="🏆" data-action="achievements">ACHIEVEMENTS</button>
          <button type="button" data-icon="⏻" data-action="quit">QUIT</button>
        </div>
      </div>
      <div id="pc-location"><span class="pin">📍</span><span><b>Gandhi Maidan, Patna</b><small>Explore the pride of Bihar</small></span></div>
      <div id="pc-tagline">Apni Patna. Apni Pehchaan.</div>
    `);
    r.querySelector('[data-action="continue"]').addEventListener("click",()=>x.click());
    r.querySelector('[data-action="friends"]').addEventListener("click",()=>{window.BB_WANT_FRIENDS=!0;window.BB&&BB.Friends?BB.Friends.open():window.BB&&BB.toast&&BB.toast("Opening friends room…","#ffd166")});
    r.querySelector('[data-action="settings"]').addEventListener("click",()=>{c="settings"});
    r.querySelector('[data-action="controls"]').addEventListener("click",()=>{c="controls"});
    r.querySelector('[data-action="map"]').addEventListener("click",()=>{n.cover=!1;n.show(!1);A.style.opacity=0;A.style.pointerEvents="none";setTimeout(()=>{A.remove();r.remove();k.remove()},500);window.BB&&(BB.mode="map")});
    r.querySelector('[data-action="stats"]').addEventListener("click",()=>{c="main";window.BB&&BB.toast&&BB.toast("Player stats","#ffd166")});
    r.querySelector('[data-action="achievements"]').addEventListener("click",()=>{c="main";window.BB&&BB.toast&&BB.toast("Achievements","#ffd166")});
    r.querySelector('[data-action="quit"]').addEventListener("click",()=>{try{if(window.close()){return}}catch{}location.reload()});
    document.body.appendChild(A);
    document.body.appendChild(r);
    n.want||x.focus({preventScroll:!0}),/[?&]loadslides=0(?:&|$)/.test(location.search)||setTimeout(()=>{if(!n.cover)return;const e=document.createElement("script");e.src="js/loadslides.js"+z,e.async=!0,document.head.appendChild(e)},1200);const fe=()=>[...r.querySelectorAll("button")].filter(e=>getComputedStyle(e).visibility!=="hidden");function Q(e){const t=fe();if(!t.length)return;const o=t.indexOf(document.activeElement);r.classList.add("keys"),t[o<0?0:(o+e+t.length)%t.length].focus({preventScroll:!n.graphicsLabel})}const he=()=>{const e=fe(),t=document.activeElement;(e.indexOf(t)>=0?t:x).click()};window.addEventListener("keydown",e=>{if(!n.front||(e.stopImmediatePropagation(),e.ctrlKey||e.metaKey||e.altKey))return;const t=e.code;if(n.sheet){e.preventDefault(),e.repeat||n.sheet(t);return}if(le&&(t==="Slash"||t==="F1"||e.key==="?")){e.preventDefault(),n.want?i&&!u&&ce():c||(S=!0);return}/^(ArrowDown|ArrowRight|KeyS|KeyD)$/.test(t)||t==="Tab"&&!e.shiftKey?(e.preventDefault(),Q(1)):/^(ArrowUp|ArrowLeft|KeyW|KeyA)$/.test(t)||t==="Tab"?(e.preventDefault(),Q(-1)):/^(Enter|NumpadEnter|Space|KeyE)$/.test(t)&&(e.preventDefault(),e.repeat||he())},!0),r.addEventListener("pointerdown",()=>r.classList.remove("keys"));let ue=0,X=!0;function Be(){const e=navigator.getGamepads&&[...navigator.getGamepads()].find(b=>b&&b.connected);if(!e)return;const t=b=>!!(e.buttons[b]&&e.buttons[b].pressed),o=e.axes[0]||0,l=e.axes[1]||0,d=t(13)||t(15)||l>.55||o>.55?1:t(12)||t(14)||l<-.55||o<-.55?-1:0,C=t(0)||t(9);n.sheet?(C&&!X||t(1))&&n.sheet("Escape"):(d&&d!==ue&&Q(d),C&&!X&&he()),ue=d,X=C}n.show=e=>{n.front=e,r.style.display=e?"":"none",e&&x.focus({preventScroll:!0})};let ge=-1,xe=0;n.calm=()=>n.hold&&(n.cover||performance.now()-xe<12e3);let me;n.afterPlay=new Promise(e=>{me=e}),n.reveal=()=>{n.cover&&(n.cover=!1,i&&i.remove(),n.show(!1),window.BB&&BB.R3&&(BB.R3.sliceMs=10),A.style.opacity=0,A.style.pointerEvents="none",setTimeout(()=>{A.remove(),r.remove(),k.remove()},500),requestAnimationFrame(()=>requestAnimationFrame(()=>me())),xe=performance.now(),n.hold&&window.BB&&(BB.banner=null),n.want?.place==="river"&&!/[?&]water=0/.test(location.search)&&BB.hintOnce.first("boat")&&BB.toast(BB.L("Baayen 240 m, Bans Ghat ki seedhiyon par ₹50 ki naav ki sair.","Boat ride ₹50. Head left 240 m to the Bans Ghat steps."),"#7fc8f8"))},n.fail=()=>{n.want=null,n.show(!1)};const Le={play:1,howto:1,pause:1,bbpause:1,map:1,help:1,title:1,loading:1};n.tickHold=e=>{if(!n.hold)return!1;const t=BB.player;return t&&(t.moving||t.veh)&&(n.moved=!0),n.moved&&(n.walked+=e),(n.walked>=40||BB.M&&BB.M.active)&&(n.hold=!1),n.hold},(function e(){if(n.cover){try{const t=window.BB;if(i){const o=n.want&&n.front&&!n.sheet&&!(u&&!(window.BB_HOWTO&&BB_HOWTO.open))?"":"none";i.style.display!==o&&(i.style.display=o);const l=(f==="hi"?h:v).how;i.textContent!==l&&(i.textContent=l)}if(W&&t&&t.setLang&&t.settings&&t.saveSettings&&(W=!1,t.setLang(f)),t&&t.lang&&!W&&t.i18nOn&&t.settings&&t.lang!==f&&(f=t.lang,M()),n.front&&Be(),S&&(n.want||c)&&(S=!1),S&&t&&t.titleHelp&&t.menu&&(S=!1,t.titleHelp(()=>{n.front&&(y||x).focus({preventScroll:!0})})),c&&t&&t.boot&&t.boot.done&&t.menu&&(n.show(!1),t.menu.open(c),c=!1),n.want&&t&&t.titleWaitText&&(ne.textContent=t.titleWaitText),n.want||c){const o=t&&t.boot,l=t&&t.R3,d=o?o.done?1:o.phase==="city"?.15+.65*(l&&l.progress||0):.88:.08;(d===1||d-ge>.02)&&(ge=d,ve.style.transform=`scaleX(${d.toFixed(3)})`)}}catch(t){console.error("[quickstart]",t)}requestAnimationFrame(e)}})(),n.asked=()=>{n.hold&&!Le[BB.mode]&&(n.hold=!1)}})();
