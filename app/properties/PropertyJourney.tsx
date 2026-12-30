"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { Sky } from "three/addons/objects/Sky.js";
import { CinematicRenderer } from "./cinematicRenderer";
import { createEstate, smooth, type Estate } from "./estateScene";

const STAGES=["Empty Land","Residential Plots","Luxury Villa","Commercial Properties","Farmhouse"];
const START=[0,.185,.365,.575,.825];

// Scroll fraction -> original scene timeline. The buildings and camera
// keyframes are unchanged; faster travel segments receive more scrolling room.
// The farmhouse starts at 89% of the physical scroll distance and reaches its
// final camera position at the very end, with no extra pinned hold.
const SCROLL_TIMELINE:[number,number][]=[
  [0,0],[.16,.17],[.18,.185],
  [.32,.35],[.38,.365],
  [.46,.415],[.54,.49],[.60,.55],[.64,.575],
  [.665,.585],[.735,.65],[.81,.765],[.865,.808],[.89,.825],
  [.91,.84],[.95,.91],[1,1],
];
function sceneAtScroll(scroll:number){
  const x=THREE.MathUtils.clamp(scroll,0,1);
  for(let i=1;i<SCROLL_TIMELINE.length;i++){
    const [a,p]=SCROLL_TIMELINE[i-1], [b,q]=SCROLL_TIMELINE[i];
    if(x<=b)return THREE.MathUtils.lerp(p,q,(x-a)/(b-a));
  }
  return 1;
}
function scrollAtScene(p:number){
  const x=THREE.MathUtils.clamp(p,0,1);
  for(let i=1;i<SCROLL_TIMELINE.length;i++){
    const [a,v]=SCROLL_TIMELINE[i-1], [b,w]=SCROLL_TIMELINE[i];
    if(x<=w)return THREE.MathUtils.lerp(a,b,(x-v)/(w-v));
  }
  return 1;
}
type V=[number,number,number];
type Shot={p:number;eye:V;look:V;fov:number};
const SHOTS:Shot[]=[
  {p:0,eye:[106,62,112],look:[-4,0,0],fov:43},
  {p:.17,eye:[76,48,83],look:[-5,0,0],fov:42},
  {p:.28,eye:[45,58,69],look:[-4,0,0],fov:44},
  {p:.35,eye:[36,36,58],look:[-9,0,0],fov:43},
  {p:.415,eye:[3,10.5,29],look:[-16,2.8,2.5],fov:43},
  {p:.49,eye:[-18,5.45,30],look:[-15,3.1,2.5],fov:47},
  {p:.55,eye:[-33,7.0,27],look:[-15.5,3.15,2.5],fov:45},
  {p:.585,eye:[7,24,34],look:[18,6,-9],fov:44},
  {p:.65,eye:[65,14,13],look:[35,9.2,-22.5],fov:42},
  {p:.765,eye:[36,11.5,17],look:[35.7,9.2,-22.5],fov:43},
  {p:.808,eye:[15,13.8,19],look:[34.5,9.5,-22.5],fov:44},
  {p:.84,eye:[53,24,78],look:[72,3.4,45],fov:44},
  {p:.91,eye:[109,7,80],look:[85.5,3.1,53],fov:42},
  {p:1,eye:[78,5.85,80],look:[85.2,3.0,53],fov:47},
];
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const EYE_PATH=new THREE.CatmullRomCurve3(SHOTS.map(s=>new THREE.Vector3(...s.eye)),false,"centripetal");
const LOOK_PATH=new THREE.CatmullRomCurve3(SHOTS.map(s=>new THREE.Vector3(...s.look)),false,"centripetal");
function shotAt(p:number,camera:THREE.PerspectiveCamera,target:THREE.Vector3,aspect:number){
  let i=0;while(i<SHOTS.length-2&&p>SHOTS[i+1].p)i++;
  const a=SHOTS[i],b=SHOTS[i+1];const u=THREE.MathUtils.clamp((p-a.p)/(b.p-a.p),0,1),f=smooth(u);
  const t=(i+u)/(SHOTS.length-1);
  EYE_PATH.getPoint(t,camera.position);LOOK_PATH.getPoint(t,target);
  camera.fov=mix(a.fov,b.fov,f)+(aspect<.85?19:aspect<1.3?8:0);
  camera.updateProjectionMatrix();camera.lookAt(target);
}

export default function PropertyJourney() {
  const section=useRef<HTMLElement>(null),host=useRef<HTMLDivElement>(null),bar=useRef<HTMLSpanElement>(null);
  const [state,setState]=useState<"loading"|"ready"|"error">("loading"),[stage,setStage]=useState(0),[reduced,setReduced]=useState(false);

  useEffect(()=>{
    if(!section.current||!host.current)return;
    const ele=section.current,container=host.current;
    const pinnedScreen=container.parentElement;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;setReduced(motion);
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance",alpha:false});}
    catch{setState("error");return;}
    let destroyed=false,frame=0,refreshFrame=0,active=true,needsRender=true,lastStage=-1;
    let estate:Estate|undefined,hdr:THREE.DataTexture|undefined;
    let cinematic:CinematicRenderer|undefined;
    let cssW=1,cssH=1,quality=1,baseScale=1,ema=16.7,badFrames=0,goodFrames=0;
    let lastDraw=0,lastMove=0,lastShadow=-1000,lastRest=false,shadowBound=0,shadowP=-1;
    let shadowDirty=true,assetsReady=false;
    let targetProgress=0,scrollFraction=0,lastTick=0;
    const shadowTarget=new THREE.Vector3(1e6,1e6,1e6);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
    renderer.domElement.setAttribute("aria-hidden","true");container.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color("#a7c4d5");
    scene.fog=new THREE.FogExp2("#c1d0cc",.00138);
    const camera=new THREE.PerspectiveCamera(43,1,.16,1300),target=new THREE.Vector3();
    const sun=new THREE.DirectionalLight("#fff0d1",2.7),sunDir=new THREE.Vector3(-.61,.74,.52).normalize();
    sun.castShadow=true;const shadowSize=Math.min(3072,renderer.capabilities.maxTextureSize);
    sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.camera.near=.5;sun.shadow.camera.far=250;
    sun.shadow.bias=-.000075;sun.shadow.normalBias=.035;sun.shadow.radius=2;
    sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun,sun.target,new THREE.HemisphereLight("#d0e5ff","#b7a17c",.34));
    const sky=new Sky();sky.scale.setScalar(1100);
    sky.material.uniforms.turbidity.value=2.6;sky.material.uniforms.rayleigh.value=2.4;sky.material.uniforms.mieCoefficient.value=.0024;sky.material.uniforms.mieDirectionalG.value=.79;sky.material.uniforms.sunPosition.value.copy(sunDir);scene.add(sky);
    // Reflections fall back to the procedural atmosphere if the optional HDRI is unavailable.
    let fallbackEnv:THREE.WebGLRenderTarget|undefined;
    const hdTask=new HDRLoader().loadAsync("/models/nexus-lighting.hdr").then(t=>{
      if(destroyed){t.dispose();return;}hdr=t;t.mapping=THREE.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.80;needsRender=true;
    }).catch(()=>{
      if(destroyed)return;
      const pmrem=new THREE.PMREMGenerator(renderer);
      try{
        const es=new THREE.Scene(),sk=new Sky();sk.scale.setScalar(500);
        for(const k of Object.keys(sky.material.uniforms))sk.material.uniforms[k].value=sky.material.uniforms[k].value;
        es.add(sk);fallbackEnv=pmrem.fromScene(es,.04,.1,1000);scene.environment=fallbackEnv.texture;scene.environmentIntensity=.64;sk.geometry.dispose();sk.material.dispose();
      }catch{ /* directional and hemisphere lighting remain available */ }
      pmrem.dispose();
    });
    // Full-resolution output, with adaptive internal resolution while moving.
    // One shared depth buffer, rather than re-rendering the scene in BokehPass.
    try{cinematic=new CinematicRenderer(renderer);}
    catch(e){console.warn("Nexus depth resolve fallback",e);}
    function applyResolution(){
      const idleScale=lastRest?Math.min(1.18,Math.sqrt(2_800_000/(cssW*cssH*baseScale*baseScale))):1;
      const w=Math.max(1,Math.round(cssW*baseScale*quality*idleScale)),h=Math.max(1,Math.round(cssH*baseScale*quality*idleScale));
      renderer.setSize(w,h,false);cinematic?.setSize(w,h);needsRender=true;
    }
    const progress={value:motion?.55:0};
    targetProgress=progress.value;
    function readScroll(){
      if(motion||!assetsReady)return;
      // Compute the ACTUAL sticky travel, not cached window-height math.
      // Handles changing viewport heights, navbar position and layout shifts.
      const rect=ele.getBoundingClientRect();
      const pinnedHeight=pinnedScreen?.getBoundingClientRect().height||window.innerHeight;
      const travel=Math.max(1,rect.height-pinnedHeight);
      scrollFraction=THREE.MathUtils.clamp(-rect.top/travel,0,1);
      targetProgress=sceneAtScroll(scrollFraction);
    }
    function syncBounds(){readScroll();}
    window.addEventListener("scroll",readScroll,{passive:true});
    window.addEventListener("resize",syncBounds,{passive:true});
    function update(){
      const p=progress.value;shotAt(p,camera,target,camera.aspect);
      let s=0;for(let i=0;i<START.length;i++)if(p>=START[i])s=i;
      if(s!==lastStage){lastStage=s;setStage(s);}
      if(bar.current)bar.current.style.transform="scaleX("+scrollAtScene(p)+")";
      if(estate){
        for(const {node,start,end,mode,baseY} of estate.layers){
          const f=smooth((p-start)/(end-start));node.visible=p>start;
          if(mode==="spread"){node.scale.set(Math.max(.001,f),1,Math.max(.001,f));node.position.y=baseY-(1-f)*.04;}
          else {node.scale.set(1,Math.max(.001,f),1);node.position.y=baseY-(1-f)*.11;}
        }

      }
      lastMove=performance.now();
      if(lastRest){lastRest=false;applyResolution();}
      needsRender=true;
    }
    function resize(){
      const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);
      cssW=w;cssH=h;camera.aspect=w/h;
      // Keep 1080p renders sharp. Limit excessive 4K/device-pixel-ratio workloads.
      baseScale=Math.min(window.devicePixelRatio||1,1.35,Math.sqrt(2_500_000/(w*h)));
      applyResolution();update();shadowDirty=true;syncBounds();
    }
    const observer=new ResizeObserver(resize);observer.observe(container);
    const io=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;needsRender=true;},{rootMargin:"120px"});io.observe(container);
    resize();
    // Defer the procedural build a frame so the loading state can paint.
    const buildFrame=requestAnimationFrame(()=>{
      if(destroyed)return;
      try{estate=createEstate(Math.min(16,renderer.capabilities.getMaxAnisotropy()),()=>{needsRender=true;shadowDirty=true;});scene.add(estate.root);update();}
      catch(e){console.error("Nexus geometry creation failed:",e);setState("error");return;}
      Promise.allSettled([estate.treeTask,hdTask]).then(()=>{
        if(destroyed)return;assetsReady=true;setState("ready");update();shadowDirty=true;
        refreshFrame=requestAnimationFrame(()=>{
          if(destroyed)return;
          syncBounds();needsRender=true;
        });
      });
    });
    function render(now=performance.now()){
      frame=requestAnimationFrame(render);
      if(!active||!assetsReady){lastTick=now;return;}
      const dt=Math.min(250,Math.max(1,now-(lastTick||now-16.7)));lastTick=now;
      if(Math.abs(targetProgress-progress.value)>.00015 || (scrollFraction>=1 && progress.value!==1)){
        // Time-based damping is independent of frame rate. Low FPS never causes
        // a large queue of intermediate construction or camera updates.
        const delta=targetProgress-progress.value;
        // Slower, critically responsive scroll easing through the four early
        // stages. Near the exit, catch up promptly instead of leaving a long
        // stationary farmhouse shot after the user has finished scrolling.
        const timeConstant=scrollFraction>=.96?75:185;
        progress.value+=delta*(1-Math.exp(-dt/timeConstant));
        if(scrollFraction>=1 || Math.abs(targetProgress-progress.value)<.0005)
          progress.value=targetProgress;
        update();
      }
      const moving=now-lastMove<180;
      if(!moving&&!lastRest){
        lastRest=true;shadowDirty=true;needsRender=true;
        quality=1;applyResolution();
      }
      if(!needsRender)return;
      // Measure consecutive rendered animation frames, not time spent idle.
      if(moving&&lastDraw>0&&now-lastDraw<1000){
        ema=ema*.87+(now-lastDraw)*.13;
        badFrames=ema>23?badFrames+1:0;goodFrames=ema<17.5?goodFrames+1:0;
        if(badFrames>=(ema>40?3:8)&&quality>.68){quality=Math.max(.68,quality-.08);badFrames=0;goodFrames=0;applyResolution();}
        else if(goodFrames>=28&&quality<1){quality=Math.min(1,quality+.05);goodFrames=0;applyResolution();}
      }else{ema=16.7;badFrames=goodFrames=0;}
      lastDraw=now;needsRender=false;
      estate?.updateDetail(camera,progress.value);
      // Update the shadow atlas when geometry changes meaningfully or the
      // focus region moves. Retain the exact same light and soft-shadow style.
      const bound=THREE.MathUtils.clamp(camera.position.distanceTo(target)*.64,23,78);
      const p=progress.value;
      const moved=shadowTarget.distanceTo(target)>2.0||Math.abs(shadowBound-bound)>2;
      if(shadowDirty||(now-lastShadow>75&&(moved||Math.abs(p-shadowP)>.009))){
        sun.target.position.copy(target);sun.target.position.y=0;
        sun.position.copy(sun.target.position).addScaledVector(sunDir,103);
        const sh=sun.shadow.camera;sh.left=-bound;sh.right=bound;sh.top=bound;sh.bottom=-bound;sh.updateProjectionMatrix();
        renderer.shadowMap.needsUpdate=true;shadowTarget.copy(target);shadowBound=bound;shadowP=p;lastShadow=now;shadowDirty=false;
      }
      try{if(cinematic)cinematic.render(scene,camera,camera.position.distanceTo(target),lastStage<2?2.5:4);else renderer.render(scene,camera);}
      catch(e){console.warn("Nexus render resolve fallback",e);cinematic?.dispose();cinematic=undefined;renderer.setRenderTarget(null);renderer.render(scene,camera);}
    }
    render();
    return()=>{
      destroyed=true;cancelAnimationFrame(frame);cancelAnimationFrame(buildFrame);cancelAnimationFrame(refreshFrame);
      window.removeEventListener("scroll",readScroll);window.removeEventListener("resize",syncBounds);observer.disconnect();io.disconnect();
      estate?.dispose();hdr?.dispose();fallbackEnv?.dispose();cinematic?.dispose();
      sky.geometry.dispose();sky.material.dispose();sun.shadow.dispose();renderer.dispose();renderer.domElement.remove();
    };
  },[]);

  return (
    <section ref={section} className="njp" data-ready={state==="ready"&&!reduced} aria-label="Property development journey">
      <div className="njp-screen">
        <div ref={host} className="njp-canvas"/>
        <div className="njp-shade" aria-hidden="true"/>
        <div className="njp-top"><span>NEXUS HOMES</span><a href="#listings">Explore properties ↗</a></div>
        <div className="njp-copy">
          {state==="ready" ? <>
            <div className="njp-count"><span/>{String(stage+1).padStart(2,"0")} / 05</div>
            <h1 key={stage}>{STAGES[stage]}<i>.</i></h1>
            {!reduced&&<><div className="njp-progress"><span ref={bar}/></div><p>Scroll to explore <b>↓</b></p></>}
          </> : <>
            <h1>Properties<i>.</i></h1>
            <p>{state==="loading"?"Preparing the architectural environment…":"3D view is unavailable. Explore the listings below."}</p>
          </>}
        </div>
      </div>
      <style>{CSS}</style>
    </section>
  );
}
const CSS=`
.njp{position:relative;height:100svh;background:#07152f}
.njp[data-ready="true"]{height:700svh}
.njp-screen{position:sticky;top:0;height:100svh;overflow:hidden;isolation:isolate;color:white}
.njp-canvas,.njp-shade{position:absolute;inset:0}
.njp-canvas canvas{display:block;width:100%;height:100%}
.njp-shade{pointer-events:none;background:linear-gradient(0deg,rgba(5,14,29,.84),rgba(5,14,29,.28) 27%,transparent 57%),linear-gradient(90deg,rgba(5,14,29,.26),transparent 68%),linear-gradient(180deg,rgba(5,14,29,.23),transparent 20%)}
.njp-top{position:absolute;top:clamp(20px,3vw,42px);left:clamp(24px,5vw,94px);right:clamp(24px,5vw,94px);display:flex;align-items:center;justify-content:space-between;gap:20px}
.njp-top span{font-size:12px;letter-spacing:.25em;font-weight:700;text-shadow:0 2px 10px #07152f}
.njp-top a{color:#fff;font-size:12px;padding:6px 0;border-bottom:1px solid #ffffff80;text-decoration:none}
.njp-copy{position:absolute;left:clamp(24px,5vw,94px);right:clamp(24px,5vw,94px);bottom:clamp(44px,7vh,90px);pointer-events:none}
.njp-count{display:flex;align-items:center;gap:12px;color:#e9c478;font-size:12px;letter-spacing:.2em;font-weight:700}
.njp-count span{width:45px;height:1px;background:currentColor}
.njp-copy h1{margin:15px 0 23px;font-family:var(--font-heading,Arial),Arial,sans-serif;font-size:clamp(2.8rem,6.1vw,7rem);line-height:.99;font-weight:600;letter-spacing:-.05em;max-width:900px;text-wrap:balance;text-shadow:0 3px 28px #0004;animation:njp-reveal .45s cubic-bezier(.22,.64,.3,1) both}
.njp-copy h1 i{font-style:normal;color:#d4a64a}
.njp-progress{width:min(410px,70vw);height:1px;background:#ffffff50}.njp-progress span{display:block;width:100%;height:100%;transform:scaleX(0);transform-origin:left;background:#d4a64a}
.njp-copy p{margin:14px 0 0;font-size:13px;letter-spacing:.02em;color:#e9ebef}.njp-copy b{margin-left:6px;color:#e9c478}
@keyframes njp-reveal{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media(max-width:600px){.njp-copy{bottom:90px}.njp-top span{font-size:10px}.njp-top a{font-size:11px}.njp-copy h1{max-width:90%}}
@media(prefers-reduced-motion:reduce){.njp-copy h1{animation:none}}
`;
