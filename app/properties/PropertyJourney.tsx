"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { Sky } from "three/addons/objects/Sky.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { createEstate, smooth, type Estate } from "./estateScene";

const STAGES=["Empty Land","Residential Plots","Luxury Villa","Commercial Properties","Farmhouse"];
const START=[0,.185,.365,.575,.825];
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
    gsap.registerPlugin(ScrollTrigger);
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;setReduced(motion);
    let renderer:THREE.WebGLRenderer;
    try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:"high-performance",alpha:false});}
    catch{setState("error");return;}
    let destroyed=false,frame=0,refreshFrame=0,active=true,needsRender=true,lastStage=-1;
    let trigger:gsap.core.Tween|undefined,estate:Estate|undefined,hdr:THREE.DataTexture|undefined;
    let composer:EffectComposer|undefined,bokeh:BokehPass|undefined,output:OutputPass|undefined;
    const px=Math.min(window.devicePixelRatio||1,1.65);renderer.setPixelRatio(px);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-hidden","true");container.appendChild(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color("#a7c4d5");
    scene.fog=new THREE.FogExp2("#c1d0cc",.00138);
    const camera=new THREE.PerspectiveCamera(43,1,.16,1300),target=new THREE.Vector3();
    const sun=new THREE.DirectionalLight("#fff0d1",2.7),sunDir=new THREE.Vector3(-.61,.74,.52).normalize();
    sun.castShadow=true;const shadowSize=Math.min(4096,renderer.capabilities.maxTextureSize);
    sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.camera.near=.5;sun.shadow.camera.far=250;
    sun.shadow.bias=-.000075;sun.shadow.normalBias=.035;sun.shadow.radius=2;
    sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun,sun.target,new THREE.HemisphereLight("#d0e5ff","#b7a17c",.34));
    const sky=new Sky();sky.scale.setScalar(1100);
    sky.material.uniforms.turbidity.value=2.6;sky.material.uniforms.rayleigh.value=2.4;sky.material.uniforms.mieCoefficient.value=.0024;sky.material.uniforms.mieDirectionalG.value=.79;sky.material.uniforms.sunPosition.value.copy(sunDir);scene.add(sky);
    // Reflections fall back to the procedural atmosphere if the optional HDRI is unavailable.
    const pmrem=new THREE.PMREMGenerator(renderer);
    let fallbackEnv:THREE.WebGLRenderTarget|undefined;
    try{
      const es=new THREE.Scene(),sk=new Sky();sk.scale.setScalar(500);
      for(const k of Object.keys(sky.material.uniforms))sk.material.uniforms[k].value=sky.material.uniforms[k].value;
      es.add(sk);fallbackEnv=pmrem.fromScene(es,.04,.1,1000);scene.environment=fallbackEnv.texture;scene.environmentIntensity=.64;sk.geometry.dispose();sk.material.dispose();
    }catch{ /* direct sunlight is still available */ }
    pmrem.dispose();
    const hdTask=new HDRLoader().loadAsync("/models/nexus-real-sky.hdr").then(t=>{
      if(destroyed){t.dispose();return;}hdr=t;t.mapping=THREE.EquirectangularReflectionMapping;scene.environment=t;scene.environmentIntensity=.80;needsRender=true;
    }).catch(()=>{ /* no texture dependency for the actual geometry */ });
    // Depth-of-field is a real depth-buffer effect, with gentle focus tracking.
    try{
      const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:true});
      rt.samples=Math.min(4,renderer.capabilities.maxSamples);
      composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));
      bokeh=new BokehPass(scene,camera,{focus:40,aperture:.00010,maxblur:.006});
      composer.addPass(bokeh);output=new OutputPass();composer.addPass(output);composer.setPixelRatio(px);
    }catch(e){console.warn("Cinematic depth-of-field fallback",e);composer?.dispose();composer=undefined;}
    const progress={value:motion?.55:0};
    function update(){
      const p=progress.value;shotAt(p,camera,target,camera.aspect);
      let s=0;for(let i=0;i<START.length;i++)if(p>=START[i])s=i;
      if(s!==lastStage){lastStage=s;setStage(s);}
      if(bar.current)bar.current.style.transform="scaleX("+p+")";
      if(estate){
        for(const {node,start,end,mode,baseY} of estate.layers){
          const f=smooth((p-start)/(end-start));node.visible=p>start;
          if(mode==="spread"){node.scale.set(Math.max(.001,f),1,Math.max(.001,f));node.position.y=baseY-(1-f)*.04;}
          else {node.scale.set(1,Math.max(.001,f),1);node.position.y=baseY-(1-f)*.11;}
        }
        estate.rawGrass.visible=p<.22;
      }
      sun.target.position.copy(target);sun.target.position.y=0;
      sun.position.copy(sun.target.position).addScaledVector(sunDir,103);
      const bound=THREE.MathUtils.clamp(camera.position.distanceTo(target)*.64,23,78);
      const sh=sun.shadow.camera;sh.left=-bound;sh.right=bound;sh.top=bound;sh.bottom=-bound;sh.updateProjectionMatrix();
      if(bokeh){
        (bokeh.uniforms as Record<string, THREE.IUniform<number>>).focus.value=camera.position.distanceTo(target);
        (bokeh.uniforms as Record<string, THREE.IUniform<number>>).aperture.value=s<2?.000075:.00011;
        (bokeh.uniforms as Record<string, THREE.IUniform<number>>).maxblur.value=s<2?.0035:.0055;
      }
      needsRender=true;
    }
    function resize(){
      const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);
      camera.aspect=w/h;renderer.setSize(w,h,false);composer?.setSize(w,h);update();
    }
    const observer=new ResizeObserver(resize);observer.observe(container);
    const io=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;needsRender=true;},{rootMargin:"120px"});io.observe(container);
    resize();
    // Defer the procedural build a frame so the loading state can paint.
    const buildFrame=requestAnimationFrame(()=>{
      if(destroyed)return;
      try{estate=createEstate(Math.min(16,renderer.capabilities.getMaxAnisotropy()),()=>{needsRender=true;});scene.add(estate.root);update();}
      catch(e){console.error("Nexus geometry creation failed:",e);setState("error");return;}
      Promise.allSettled([estate.treeTask,hdTask]).then(()=>{
        if(destroyed)return;setState("ready");update();
        refreshFrame=requestAnimationFrame(()=>{
          if(destroyed)return;
          if(!motion)trigger=gsap.to(progress,{value:1,ease:"none",onUpdate:update,scrollTrigger:{trigger:ele,start:"top top",end:"bottom bottom",scrub:.85,invalidateOnRefresh:true}});
          ScrollTrigger.refresh();needsRender=true;
        });
      });
    });
    function render(){
      frame=requestAnimationFrame(render);
      if(!active||!needsRender)return;
      needsRender=false;
      try{if(composer)composer.render();else renderer.render(scene,camera);}
      catch(e){console.warn("Nexus postprocessing fallback",e);composer?.dispose();composer=undefined;renderer.render(scene,camera);}
    }
    render();
    return()=>{
      destroyed=true;cancelAnimationFrame(frame);cancelAnimationFrame(buildFrame);cancelAnimationFrame(refreshFrame);
      trigger?.scrollTrigger?.kill();trigger?.kill();observer.disconnect();io.disconnect();
      estate?.dispose();hdr?.dispose();fallbackEnv?.dispose();bokeh?.dispose();output?.dispose();composer?.dispose();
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
.njp[data-ready="true"]{height:620vh}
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
