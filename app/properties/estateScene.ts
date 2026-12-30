import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Kind = "grass" | "earth" | "asphalt" | "stone" | "plaster" | "wood" | "roof";
type MapSet = { map: THREE.DataTexture; normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture };
const TAU = Math.PI * 2;
export const clamp = (x: number, a=0, b=1) => Math.max(a,Math.min(b,x));
export const smooth = (x:number) => { const t=clamp(x);return t*t*(3-2*t); };
function random(seed:number) {
  return () => { seed |= 0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296; };
}
const hash=(x:number,y:number,seed:number)=>{let a=Math.imul(x+seed,374761393)+Math.imul(y,668265263);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295;};
function noise(u:number,v:number,n:number,seed:number) {
  const x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy);
  const w=(a:number)=>((a%n)+n)%n;
  const a=hash(w(ix),w(iy),seed),b=hash(w(ix+1),w(iy),seed),c=hash(w(ix),w(iy+1),seed),d=hash(w(ix+1),w(iy+1),seed);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a,b,fx),THREE.MathUtils.lerp(c,d,fx),fy);
}
function maps(kind:Kind, anisotropy:number):MapSet {
  const n=kind==="grass"||kind==="wood"?1024:512, count=n*n, height=new Float32Array(count), rgb=new Uint8Array(count*4), rough=new Uint8Array(count*4), norm=new Uint8Array(count*4);
  const colors:Record<Kind,[number,number,number]>={grass:[89,111,48],earth:[139,111,78],asphalt:[69,72,73],stone:[191,179,157],plaster:[217,211,197],wood:[133,87,46],roof:[153,75,44]};
  const base=colors[kind];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n,v=j/n,k=j*n+i,p=k*4;
    const large=noise(u,v,5,22),med=noise(u,v,19,93),fine=noise(u,v,77,14),grain=hash(i,j,551);
    let detail=(large-.5)*.2+(med-.5)*.22+(fine-.5)*.24+(grain-.5)*.17;
    let h=med*.22+fine*.48+grain*.3,r=.82;
    if(kind==="grass"){detail+=(noise(u,v,37,130)-.5)*.31;h=.2*med+.38*fine+.42*grain;r=.93;}
    if(kind==="earth"){detail+=(grain-.5)*.25;h=.52*fine+.48*grain;r=.94;}
    if(kind==="asphalt"){detail=(grain-.5)*.46+(fine-.5)*.22+(large-.5)*.12;h=.73*grain+.27*fine;r=.92;}
    if(kind==="wood"){
      const warped=u+0.006*Math.sin(v*TAU*3)+.005*Math.sin(v*TAU*13);
      const seam=Math.min((u*7)%1,1-(u*7)%1)<.013;
      const grainLine=Math.sin(warped*TAU*116+med*2)*.5+.5;
      detail=(grainLine-.5)*.34+(large-.5)*.31+(fine-.5)*.12+(seam?-.33:0);
      h=grainLine*.68+fine*.32-(seam?.3:0);r=.58+.18*med;
    }
    if(kind==="stone"){const vein=Math.sin((u*3+v*7+med*.68)*TAU);detail*=.53;detail+=Math.pow(Math.abs(vein),18)*.08;h=.4*fine+.6*grain;r=.57+.18*med;}
    if(kind==="plaster"){detail*=.30;h=.55*fine+.45*grain;r=.78+.15*fine;}
    if(kind==="roof"){detail*=.9;h=.5*fine+.5*grain;r=.8+.15*fine;}
    height[k]=h;
    for(let c=0;c<3;c++)rgb[p+c]=Math.round(clamp((base[c]*(1+detail))/255)*255);
    rgb[p+3]=255;rough[p]=rough[p+1]=rough[p+2]=Math.round(r*255);rough[p+3]=255;
  }
  const strength=kind==="wood"?1.3:kind==="asphalt"?.95:kind==="grass"?1.1:.55;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const z=(x:number,y:number)=>height[((y+n)%n)*n+((x+n)%n)];
    const x=(z(i-1,j)-z(i+1,j))*strength,y=(z(i,j+1)-z(i,j-1))*strength,l=Math.hypot(x,y,1),p=(j*n+i)*4;
    norm[p]=Math.round((x/l*.5+.5)*255);norm[p+1]=Math.round((y/l*.5+.5)*255);norm[p+2]=Math.round((1/l*.5+.5)*255);norm[p+3]=255;
  }
  const texture=(a:Uint8Array,srgb=false)=>{
    const t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=anisotropy;
    if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;
  };
  return {map:texture(rgb,true),normalMap:texture(norm),roughnessMap:texture(rough)};
}
export type BuildLayer={node:THREE.Group;start:number;end:number;mode:"rise"|"spread";baseY:number};
export type Estate={root:THREE.Group;layers:BuildLayer[];treeTask:Promise<void>;updateDetail:(camera:THREE.PerspectiveCamera,p:number)=>void;dispose:()=>void};
export function createEstate(anisotropy:number, onTrees?:()=>void):Estate {
  const root=new THREE.Group(),layers:BuildLayer[]=[];
  const mats:Record<string,THREE.MeshStandardMaterial>={};
  const resources=new Set<{dispose:()=>void}>();
  const mapCache=new Map<Kind,MapSet>();
  const cachedMaps=(kind:Kind)=>{let m=mapCache.get(kind);if(!m){m=maps(kind,anisotropy);mapCache.set(kind,m);}return m;};
  const mat=(name:string,color:string,roughness=.75,metalness=0,kind?:Kind)=>{
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,...(kind?cachedMaps(kind):{})});
    if(kind){resources.add(m.map!);resources.add(m.normalMap!);resources.add(m.roughnessMap!);m.normalScale.setScalar(kind==="grass"?.75:.42);}
    mats[name]=m;resources.add(m);return m;
  };
  const turf=mat("living meadow","#ffffff",1,0,"grass"),soil=mat("surveyed earth","#e0d6c4",1,0,"earth"),
    asphalt=mat("road aggregate","#efeff0",1,0,"asphalt"),stone=mat("limestone and paving","#ffffff",.86,0,"stone"),
    plaster=mat("warm mineral render","#ffffff",.9,0,"plaster"),wood=mat("teak boards","#ffffff",.8,0,"wood"),
    roof=mat("terracotta roof","#ffffff",.9,0,"roof"), dark=mat("blackened bronze","#343934",.31,.65),
    metal=mat("brushed aluminium","#727d7c",.26,.8),line=mat("road paint","#f5eee0",.7),
    gravel=mat("compacted gravel","#c3b699",.96,0,"earth"),fabric=mat("linen","#c9c0ae",.92),
    bark=mat("bark","#635040",.94),leaf=mat("leaves","#739347",.91),
    grassMat=mat("grass blades","#a1bb57",.91),light=new THREE.MeshStandardMaterial({name:"warm recessed lighting",color:"#f8d9a6",emissive:"#ffb45c",emissiveIntensity:2.3,roughness:.47}),
    water=new THREE.MeshPhysicalMaterial({name:"pool water",color:"#246c77",metalness:.18,roughness:.13,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.5}),
    windowMat=new THREE.MeshPhysicalMaterial({name:"architectural low-e glass",color:"#899ca4",metalness:.54,roughness:.115,clearcoat:.8,clearcoatRoughness:.06,envMapIntensity:1.8}),
    railGlass=new THREE.MeshPhysicalMaterial({name:"clear balcony glass",color:"#b6d8d9",roughness:.13,metalness:.05,transparent:true,opacity:.30,depthWrite:false,side:THREE.DoubleSide});
  [light,water,windowMat,railGlass].forEach(m=>resources.add(m));
  grassMat.side=THREE.DoubleSide;leaf.side=THREE.DoubleSide;
  const terrainMat=turf.clone();terrainMat.vertexColors=true;resources.add(terrainMat);
  // Stochastic multi-scale UV blending removes the visible grid of repeating meadow tiles.
  terrainMat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`
      #ifdef USE_MAP
        vec2 a=vMapUv;
        vec2 b=mat2(.82,.57,-.57,.82)*a*.41+vec2(14.7,8.3);
        vec2 c=mat2(.31,-.95,.95,.31)*a*.13+vec2(42.3,15.1);
        float blend=.5+.20*sin(a.x*.11+sin(a.y*.078)*2.7)+.13*cos(a.y*.13+a.x*.067);
        vec4 aa=texture2D(map,a),bb=texture2D(map,b),cc=texture2D(map,c);
        diffuseColor *= mix(mix(aa,bb,clamp(blend,.12,.87)),cc,.37);
      #endif
    `);
  };terrainMat.customProgramCacheKey=()=>"nexus-meadow-stochastic-v1";
  function height(x:number,z:number) {
    const outside=smooth((Math.max(Math.abs(x)-140,Math.abs(z)-112))/110);
    return -.055+outside*(7*Math.sin(x*.019)*Math.cos(z*.016)+6*Math.sin((x+z)*.023)+4*Math.sin(z*.008)+9);
  }
  const terrain=new THREE.PlaneGeometry(860,860,250,250);terrain.rotateX(-Math.PI/2);
  const pos=terrain.attributes.position,uv=terrain.attributes.uv,cols=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),h=height(x,z);pos.setY(i,h);uv.setXY(i,x/3.8,z/3.8);
    const v=.86+.14*Math.sin(x*.031+Math.cos(z*.038)*2)+.055*Math.cos((x+z)*.19);
    cols.set([clamp(v*.99,.52,1),clamp(v,.56,1),clamp(v*.91,.45,1)],i*3);
  }
  terrain.setAttribute("color",new THREE.BufferAttribute(cols,3));terrain.computeVertexNormals();resources.add(terrain);
  const land=new THREE.Mesh(terrain,terrainMat);land.receiveShadow=true;root.add(land);
  const dummy=new THREE.Object3D(), color=new THREE.Color();
  const geometries=new Map<string,THREE.BufferGeometry>();
  const batches=new Map<THREE.Group,Map<string,{geometry:THREE.BufferGeometry;material:THREE.Material;matrices:THREE.Matrix4[]}>>();
  function boxGeometry(w:number,h:number,d:number,bevel:number){
    const key=[w,h,d,bevel].join("/");
    let g=geometries.get(key);if(g)return g;
    g=bevel>0?new RoundedBoxGeometry(w,h,d,1,Math.min(bevel,w*.23,h*.23,d*.23)):new THREE.BoxGeometry(w,h,d);
    // Meter-scaled UVs keep material grain at real-world size on every surface.
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    if(uv)for(let i=0;i<p.count;i++){
      const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
      if(b>=a&&b>=c)uv.setXY(i,p.getX(i)*.6,p.getZ(i)*.6);
      else if(a>=c)uv.setXY(i,p.getZ(i)*.6,p.getY(i)*.6);
      else uv.setXY(i,p.getX(i)*.6,p.getY(i)*.6);
    }
    geometries.set(key,g);resources.add(g);return g;
  }
  function batch(group:THREE.Group,geo:THREE.BufferGeometry,ma:THREE.Material,x:number,y:number,z:number,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    let b=batches.get(group);if(!b){b=new Map();batches.set(group,b);}
    const key=geo.uuid+ma.uuid;let e=b.get(key);if(!e){e={geometry:geo,material:ma,matrices:[]};b.set(key,e);}
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();e.matrices.push(dummy.matrix.clone());
  }
  function box(g:THREE.Group,ma:THREE.Material,w:number,h:number,d:number,x:number,y:number,z:number,bevel=.018,rx=0,ry=0,rz=0){
    batch(g,boxGeometry(w,h,d,bevel),ma,x,y,z,rx,ry,rz);
  }
  function cylinder(g:THREE.Group,ma:THREE.Material,r:number,h:number,x:number,y:number,z:number,r2=r,rx=0,rz=0){
    const key="cyl/"+[r,h,r2].join("/");let geo=geometries.get(key);if(!geo){geo=new THREE.CylinderGeometry(r2,r,h,12);geometries.set(key,geo);resources.add(geo);}
    batch(g,geo,ma,x,y,z,rx,0,rz);
  }
  function group(parent:THREE.Group,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
  function layer(parent:THREE.Group,start:number,end:number,mode:BuildLayer["mode"]="rise",y=0){const g=group(parent,0,y,0);layers.push({node:g,start,end,mode,baseY:y});return g;}
  function glazing(g:THREE.Group,x:number,y:number,z:number,w:number,h:number,warm=false){
    box(g,windowMat,w,h,.065,x,y,z,.007);
    box(g,dark,.065,h+.12,.12,x-w/2,y,z+.04,.009);box(g,dark,.065,h+.12,.12,x+w/2,y,z+.04,.009);
    box(g,dark,w+.13,.065,.12,x,y-h/2,z+.04,.009);box(g,dark,w+.13,.065,.12,x,y+h/2,z+.04,.009);
    if(warm)box(g,light,w*.78,.055,.09,x,y+h/2-.15,z-.13,.006);
  }
  // Rural lane appears in undeveloped land; all other surfaces emerge with the survey.
  const rural=group(root);
  for(let i=0;i<24;i++){
    const x=-135+i*6,z=86+5*Math.sin(i*.15);
    box(rural,gravel,6.35,.04,4.1,x,.014,z,0,0,-Math.atan(.125*Math.cos(i*.15)));
  }
  const urban=group(root);
  const roads=layer(urban,.195,.285,"spread"),markings=layer(urban,.235,.31,"spread"),parcels=layer(urban,.27,.35,"spread");
  const roadWidth=7.4;
  for(const z of [-35,-10,15,40]){
    box(roads,asphalt,113,.12,roadWidth,0,.03,z,.015);
    for(const s of [-1,1]){
      box(roads,stone,113,.18,1.20,0,.095,z+s*4.3,.03);
      box(markings,line,113,.012,.095,0,.099,z+s*3.23,0);
    }
    for(let x=-53;x<54;x+=6.4)if(![-52,-26,0,26,52].some(v=>Math.abs(v-x)<4.2))box(markings,line,2.75,.012,.13,x,.101,z,0);
  }
  for(const x of [-52,-26,0,26,52]){
    box(roads,asphalt,roadWidth,.14,82,x,.041,2.5,.015);
    for(const s of [-1,1])box(roads,stone,1.20,.18,82,x+s*4.3,.096,2.5,.03);
    for(let z=-36;z<41;z+=5.8)if(![-35,-10,15,40].some(v=>Math.abs(v-z)<4.3))box(markings,line,.13,.012,2.55,x,.119,z,0);
  }
  for(const x of [-39,-13,13,39])for(const z of [-22.5,2.5,27.5]){
    if(!(x===-13&&z===2.5)&&!(x===39&&z===-22.5))box(parcels,soil,15.6,.025,14.6,x,0,z,0);
    for(const s of [-1,1]){
      box(parcels,stone,.16,.13,15.5,x+s*8.1,.045,z,.012);
      box(parcels,stone,16.3,.13,.16,x,.045,z+s*7.65,.012);
    }
    for(const dx of [-8,8])for(const dz of [-7.6,7.6]){
      box(parcels,plaster,.16,.48,.16,x+dx,.24,z+dz,.014);box(parcels,line,.18,.07,.18,x+dx,.51,z+dz,.012);
    }
  }
  // Real curb-height street lights: light surfaces, not decorative neon.
  for(const [x,z] of [[-47,-31],[-21,-6],[5,19],[31,-31],[46,36],[-47,36]]){
    cylinder(parcels,metal,.071,5.4,x,2.7,z,.044);box(parcels,metal,1.16,.075,.09,x+.54,5.32,z,.018);
    box(parcels,dark,.48,.11,.25,x+1.04,5.28,z,.035);box(parcels,light,.35,.021,.18,x+1.04,5.211,z,.009);
  }
  // Villa: offset floor plates, deep recesses, timber screens, pool deck and visible structure.
  const villa=group(root,-13,0,.5),vf=layer(villa,.374,.41),vg=layer(villa,.415,.454),vplate=layer(villa,.451,.475),vu=layer(villa,.475,.511),vr=layer(villa,.509,.537),vp=layer(villa,.519,.55);
  box(vf,stone,15.7,.36,12.7,0,.18,-.45,.045);
  for(let i=0;i<3;i++)box(vf,stone,2.45,.12,.57,5.4,.06+i*.12,6.6-i*.49,.021);
  box(vg,plaster,13.6,3.14,.28,0,1.95,-5.22,.03);
  box(vg,stone,.31,3.14,10.5,-6.65,1.95,0,.03);
  box(vg,plaster,.3,3.14,4,6.65,1.95,-3.24,.027);
  for(const x of [-6.46,6.46])for(const z of [-4.95,4.95])box(vg,plaster,.36,3.18,.36,x,1.95,z,.03);
  for(let i=0;i<7;i++)glazing(vg,-5.55+i*1.85,1.94,4.95,1.77,2.75,i%3===1);
  for(let i=0;i<3;i++){const side=group(vg,6.66,0,0);side.rotation.y=Math.PI/2;glazing(side,-1.1+i*1.7,1.94,.0,1.62,2.75);}
  for(let i=0;i<22;i++)box(vg,wood,.079,2.76,.23,-6.28+i*.119,1.94,5.1,.014);
  box(vg,stone,13.2,.09,10.25,0,.39,-.08,.017);
  // Interior behind glazing has a raised seating area and actual furniture geometry.
  box(vg,fabric,3.3,.44,.94,1.2,.68,1.35,.11);box(vg,fabric,3.3,.58,.24,1.2,1.03,.99,.08);
  box(vg,wood,1.7,.12,.75,1.2,.69,2.62,.035);
  for(const x of [.51,1.89])for(const z of [2.37,2.87])box(vg,dark,.065,.28,.065,x,.49,z,.009);
  box(vplate,plaster,15.7,.42,11.85,0,3.58,.05,.06);
  box(vplate,wood,15.35,.12,1.16,0,3.34,5.28,.016);
  for(const x of [-5.4,-1.8,1.8,5.4])box(vplate,light,.22,.025,.22,x,3.26,5.25,.032);
  box(vu,plaster,10.2,2.77,.27,1.15,5.19,-4.3,.03);
  for(const x of [-3.84,6.14])box(vu,stone,.26,2.77,7.8,x,5.19,-.36,.03);
  for(let i=0;i<6;i++)glazing(vu,-3+i*1.73,5.19,3.58,1.64,2.36,i%3===0);
  for(let i=0;i<27;i++)box(vu,wood,.082,2.43,.23,2.24+i*.137,5.21,3.8,.01);
  for(let i=0;i<7;i++){
    box(vu,railGlass,1.97,.93,.045,-6.2+i*2.06,4.29,5.77,.005);
    box(vu,dark,.044,.99,.069,-7.24+i*2.06,4.28,5.77,.006);
  }
  box(vu,dark,14.63,.055,.064,0,4.79,5.77,.009);
  box(vr,dark,11.75,.39,9.32,1.1,6.79,-.33,.047);
  box(vr,plaster,11.7,.11,9.25,1.1,6.99,-.33,.026);
  box(vr,wood,11.64,.13,.18,1.1,6.65,4.36,.012);
  // Pool coping has a recessed, visibly separate water plane, not a blue painted block.
  box(vp,stone,11.1,.15,3.7,-1.48,.09,8.12,.035);
  box(vp,water,9.85,.035,2.54,-1.48,.17,8.12,.001);
  for(const x of [-6.61,3.65])box(vp,stone,.39,.18,3.09,x,.2,8.12,.028);
  for(const z of [6.64,9.60])box(vp,stone,10.6,.18,.39,-1.48,.2,z,.028);
  for(let i=0;i<4;i++)box(vp,stone,.9,.11,.7,6.8,.06,6.8+i*.8,.035);
  // Commercial: layered masonry podium, deeply recessed curtain walls, louvres and rooftop detail.
  const commerce=group(root,39,0,-22.5);
  const cf=layer(commerce,.593,.62),cp=layer(commerce,.622,.655);
  box(cf,stone,19.5,.22,18.7,0,.11,0,.04);box(cf,stone,16.5,.48,13.3,0,.45,-.25,.06);
  box(cp,plaster,16.0,3.6,.32,0,2.35,-6.15,.025);box(cp,stone,.31,3.6,12.3,-7.9,2.35,0,.03);
  for(let i=0;i<8;i++)glazing(cp,-6.9+i*1.97,2.35,6.14,1.87,3.3,true);
  for(const x of [-6.7,-3.5,3.5,6.7])box(cp,stone,.32,3.58,.43,x,2.35,6.97,.04);
  box(cp,dark,14.7,.28,2.2,0,4.15,6.67,.03);for(const x of [-5,-2.5,0,2.5,5])box(cp,light,.21,.026,.21,x,3.99,6.8,.018);
  for(let f=0;f<5;f++){
    const y=4.28+f*3.24,g=layer(commerce,.65+f*.025,.68+f*.025,"rise",y),w=15.85-f*.12,d=12.6-f*.12;
    box(g,plaster,w,.27,d,0,.135,0,.025);box(g,stone,3.9,2.96,3.5,0,1.75,0,.026);
    for(let side=0;side<4;side++){
      const s=group(g);s.rotation.y=side*Math.PI/2;const width=side%2?d:w,depth=side%2?w:d,num=side%2?7:9,step=(width-.36)/num;
      for(let i=0;i<num;i++){
        const x=-width/2+.18+step*(i+.5);
        glazing(s,x,1.65,depth/2,step-.072,2.70,(i+f)%4===1);
        if(i%3===0)box(s,metal,.14,2.98,.37,x-step*.45,1.68,depth/2+.18,.014);
      }
      box(s,dark,width,.29,.19,0,3.0,depth/2+.06,.026);
      for(const x of [-width/2+.17,width/2-.17])box(s,stone,.26,3.05,.26,x,1.66,depth/2,.026);
    }
  }
  const cr=layer(commerce,.777,.805,"rise",20.48);
  box(cr,dark,16,.38,13.0,0,.12,0,.037);
  for(const z of [-6.3,6.3])box(cr,stone,15.45,.56,.23,0,.47,z,.022);
  for(let i=0;i<3;i++){
    box(cr,metal,1.75,.64,1.5,-3+i*3,.57,-1.8,.05);
    for(let j=0;j<6;j++)box(cr,dark,1.4,.038,.06,-3+i*3,.32+j*.079,-1.01,.006);
  }
  // Farmhouse: country courtyard, deep veranda, tiled pitched roof, garden and orchard.
  const farm=group(root,88,0,53),ff=layer(farm,.839,.865),fw=layer(farm,.865,.902),fr=layer(farm,.90,.943),fg=layer(farm,.931,.97);
  box(ff,turf,27,.07,26,0,.005,0,0);
  box(ff,stone,16.1,.38,13.1,0,.19,0,.047);
  for(let i=0;i<8;i++)box(ff,stone,2.8,.10,.74,0,.06,7.2+i*.86,.045);
  box(fw,plaster,13.8,3.42,.29,0,2.09,-5.5,.031);
  for(const x of [-6.9,6.9])box(fw,stone,.29,3.42,10.96,x,2.09,0,.032);
  for(const x of [-6.27,-2.27,2.27,6.27])box(fw,plaster,.92,3.42,.3,x,2.09,5.49,.028);
  for(const x of [-4.3,4.3]){
    glazing(fw,x,2.05,5.52,2.94,2.42,true);
    for(const dx of [-1.62,1.62])box(fw,wood,.43,2.48,.15,x+dx,2.05,5.63,.02);
    for(const dz of [-.79,0,.79])box(fw,wood,2.94,.079,.115,x,2.05+dz,5.61,.012);
  }
  box(fw,wood,2.17,2.81,.18,0,1.82,5.59,.028);
  for(const x of [-5.9,-2,2,5.9])box(fw,wood,.26,3.0,.26,x,1.93,7.01,.032);
  box(fw,wood,14.4,.31,.31,0,3.41,7.01,.027);box(fw,stone,15.1,.19,2.48,0,.49,6.15,.035);
  for(const x of [-5.2,5.2]){
    box(fw,wood,2.0,.16,.57,x,.97,6.2,.036);box(fw,wood,2.0,.52,.12,x,1.20,5.98,.027);
    for(const dx of [-.77,.77])box(fw,dark,.07,.5,.07,x+dx,.7,6.2,.009);
    cylinder(fw,light,.12,.15,x,3.09,6.6,.105);
  }
  const pitch=.48,half=6.67,slant=half/Math.cos(pitch);
  for(const s of [-1,1]){
    const ro=group(fr,0,5.46,s*half/2);ro.rotation.x=s*pitch;
    box(ro,wood,15.6,.17,slant,0,0,0,.035);
    // Repeated curved barrel tiles are real geometry, one GPU draw per batch.
    for(let j=0;j<19;j++)for(let i=0;i<34;i++){
      const x=-7.55+i*.456,z=-slant/2+.20+j*(slant-.35)/19;
      box(ro,roof,.458,.092,.47,x,.126,z,.04);
      cylinder(ro,roof,.065,.45,x+.16,.193,z,.065,Math.PI/2);
    }
  }
  for(let i=0;i<34;i++)cylinder(fr,roof,.17,.46,-7.52+i*.455,7.11,0,.17,0,Math.PI/2);
  for(const x of [-6.88,6.88]){
    const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute([x,3.64,-5.58,x,3.64,5.58,x,7.0,0],3));geo.setIndex(x>0?[0,2,1]:[0,1,2]);geo.computeVertexNormals();geo.setAttribute("uv",new THREE.Float32BufferAttribute([0,0,3,0,1.5,2],2));resources.add(geo);
    const m=new THREE.Mesh(geo,plaster);m.castShadow=m.receiveShadow=true;fr.add(m);
  }
  for(const x of [-11.8,11.8])for(let z=-11;z<=11;z+=2.6)box(fg,wood,.15,1.2,.15,x,.6,z,.021);
  for(const x of [-11.8,11.8])for(const y of [.43,.89])box(fg,wood,.12,.14,22.5,x,y,0,.019);
  for(const z of [-11.4,11.4])for(let x=-10.5;x<=10.5;x+=2.7)if(z<0||Math.abs(x)>2.5)box(fg,wood,.15,1.2,.15,x,.6,z,.021);
  for(const y of [.43,.89]){
    box(fg,wood,23.5,.14,.12,0,y,-11.4,.019);
    for(const x of [-7.9,7.9])box(fg,wood,7.7,.14,.12,x,y,11.4,.019);
  }
  const drive=layer(farm,.83,.875,"spread");
  box(drive,gravel,4.4,.041,19.5,-.1,.023,20.5,.01);
  // Maintain instancing for high-count batches. Merge small batches by material
  // within EACH construction layer, so construction timing and material UVs remain intact.
  for(const [g,b] of batches){
    const merged=new Map<THREE.Material,THREE.BufferGeometry[]>();
    for(const e of b.values()){
      if(e.matrices.length>=10 || e.material.transparent){
        const m=new THREE.InstancedMesh(e.geometry,e.material,e.matrices.length);
        e.matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
        m.castShadow=!e.material.transparent;m.receiveShadow=true;g.add(m);resources.add(m);
      }else{
        let list=merged.get(e.material);if(!list){list=[];merged.set(e.material,list);}
        for(const matrix of e.matrices){const geo=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();geo.applyMatrix4(matrix);list.push(geo);}
      }
    }
    for(const [material,list] of merged){
      const geo=mergeGeometries(list,false);
      if(geo){const m=new THREE.Mesh(geo,material);m.castShadow=m.receiveShadow=true;g.add(m);resources.add(geo);}
      else for(const item of list){const m=new THREE.Mesh(item,material);m.castShadow=m.receiveShadow=true;g.add(m);resources.add(item);}
      if(geo)list.forEach(item=>item.dispose());
    }
  }
  // Real blade silhouettes (not points or screen sprites); GPU per-instance transforms and colors.
  const blade=new THREE.BufferGeometry();blade.setAttribute("position",new THREE.Float32BufferAttribute([-.033,0,0,.033,0,0,-.025,.16,.02,.023,.16,.02,-.009,.31,.065,.009,.31,.065,0,.41,.15],3));blade.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6]);blade.computeVertexNormals();resources.add(blade);
  type GrassTile={mesh:THREE.InstancedMesh;center:THREE.Vector3;count:number;raw:boolean};
  const grassTiles:GrassTile[]=[];
  function grassBatch(points:[number,number,number][],seed:number,isRaw=false){
    // Spatially split blades so invisible fields do not consume vertex/shading budget.
    const tiles=new Map<string,[number,number,number][]>();
    points.forEach(v=>{const k=Math.floor(v[0]/18)+"/"+Math.floor(v[1]/18);let a=tiles.get(k);if(!a){a=[];tiles.set(k,a);}a.push(v);});
    const r=random(seed);
    for(const [key,entries] of tiles){
      const [tx,tz]=key.split("/").map(Number);
      const mesh=new THREE.InstancedMesh(blade,grassMat,entries.length);
      for(let i=0;i<entries.length;i++){
        const [x,z,s]=entries[i];dummy.position.set(x,height(x,z)+.05,z);dummy.rotation.set(0,r()*TAU,0);dummy.scale.set(s*(.7+r()*.6),s*(.55+r()*.8),s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
        color.setHSL(.23+r()*.055,.29+r()*.19,.24+r()*.15);mesh.setColorAt(i,color);
      }
      mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
      mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();root.add(mesh);resources.add(mesh);
      grassTiles.push({mesh,center:new THREE.Vector3((tx+.5)*18,0,(tz+.5)*18),count:entries.length,raw:isRaw});
    }
  }
  const r=random(98142),wild:[number,number,number][]=[],raw:[number,number,number][]=[];
  for(let i=0;i<145000;i++){
    const x=(r()-.5)*280,z=(r()-.5)*218;
    if(z>82&&z<90)continue;
    const cluster=.48+.29*Math.sin(x*.21+Math.sin(z*.1)*4)+.22*Math.cos(z*.33+x*.18);
    if(r()>cluster)continue;
    if(Math.abs(x)<58&&z>-40&&z<45)raw.push([x,z,.36+r()*.72]);
    else if(!(x>73&&x<103&&z>38&&z<68))wild.push([x,z,.55+r()*.75]);
  }
  // Higher density tufts near ground-level shots, along property edges, not on paving.
  for(const [cx,cz] of [[-22,0],[-4,0],[29,-23],[49,-24],[75,51],[101,53],[79,64],[99,39]]){
    for(let i=0;i<3200;i++){const dx=(r()-.5)*3.6,dz=(r()-.5)*11.8;if((dx/1.8)**2+(dz/5.9)**2>1)continue;const x=cx+dx+.45*Math.sin(dz),z=cz+dz;wild.push([x,z,.23+r()*.54]);}
  }
  grassBatch(raw,19,true);grassBatch(wild,71);
  // Irregular groves and property's landscaping. The natural tree asset is shared by instancing.
  const fixed:[number,number,number][]=[[-23,-1,.68],[-4,-3,.85],[-23,10,.71],[29,-29,.80],[48,-29,.8],[76,48,1.05],[101,47,.91],[80,41,1.07],[94,41,.87],[76,61,.85],[100,61,.91]];
  const treePoints:[number,number,number][]=[];
  for(const [cx,cz] of [[-81,-48],[-85,38],[-22,-70],[47,-70],[107,-37],[125,55],[-84,79],[32,90],[119,108]]){
    for(let i=0;i<4;i++)treePoints.push([cx+(r()-.5)*24,cz+(r()-.5)*23,.68+r()*.76]);
  }
  // One compressed GLB with three LOD scenes sharing the original texture resolution.
  // Selection is per tree, based on screen-space size/distance. No duplicated textures.
  const points=[...fixed,...treePoints].map(([x,z,s])=>{
    dummy.position.set(x,height(x,z)+.04,z);dummy.rotation.set(0,r()*TAU,0);dummy.scale.set(s,s,s);dummy.updateMatrix();
    return {matrix:dummy.matrix.clone(),center:new THREE.Vector3(x,height(x,z)+3.4*s,z),scale:s,lod:-1};
  });
  type TreeBatch={mesh:THREE.InstancedMesh;local:THREE.Matrix4};
  const lods:TreeBatch[][]=[[],[],[]];let cancelled=false;
  const treeTask=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/models/nexus-trees-opt.glb").then(gltf=>{
    if(cancelled){
      for(const sc of gltf.scenes)sc.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{for(const v of Object.values(m))if(v instanceof THREE.Texture)v.dispose();m.dispose();});}});return;
    }
    gltf.scenes.slice(0,3).forEach((sc,lod)=>{
      sc.updateMatrixWorld(true);
      sc.traverse(o=>{
        if(!(o instanceof THREE.Mesh))return;
        resources.add(o.geometry);const ms=Array.isArray(o.material)?o.material:[o.material];
        ms.forEach(m=>{resources.add(m);for(const v of Object.values(m))if(v instanceof THREE.Texture){v.anisotropy=anisotropy;resources.add(v);}});
        const mesh=new THREE.InstancedMesh(o.geometry,o.material,points.length);
        // Quantized GLB node transforms belong in the instance matrix, not baked into
        // integer position accessors. This preserves Meshopt's precision and silhouette.
        mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=lod<2;mesh.receiveShadow=true;root.add(mesh);resources.add(mesh);
        lods[lod].push({mesh,local:o.matrixWorld.clone()});
      });
    });
    onTrees?.();
  }).catch(e=>{console.warn("Nexus tree asset unavailable:",e);onTrees?.();});
  const frustum=new THREE.Frustum(),viewProjection=new THREE.Matrix4(),sphere=new THREE.Sphere(),m=new THREE.Matrix4();
  function updateDetail(camera:THREE.PerspectiveCamera,p:number){
    camera.updateMatrixWorld();viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(viewProjection);
    for(const t of grassTiles){
      sphere.center.copy(t.center);sphere.radius=15;
      const dist=camera.position.distanceTo(t.center);
      t.mesh.visible=(!t.raw||p<.22)&&dist<150&&frustum.intersectsSphere(sphere);
      if(t.mesh.visible){
        // Full detail near camera; randomly distributed subpixel blades are thinned
        // only in the distance, where the procedural ground still supplies the detail.
        const count=dist<36?t.count:Math.max(1,Math.round(t.count*Math.max(.12,1-(dist-36)/110)));
        t.mesh.count=count;
      }
    }
    const counts=[0,0,0];
    for(const pt of points){
      sphere.center.copy(pt.center);sphere.radius=10*pt.scale+8;
      const d=camera.position.distanceTo(pt.center)/pt.scale;
      // Hysteresis prevents rapid LOD flipping while scrubbing back and forth.
      const near=pt.lod===0?44:38,mid=pt.lod===1?142:130;
      const lod=d<near?0:d<mid?1:2;pt.lod=lod;
      if(d>260||!frustum.intersectsSphere(sphere))continue;
      const i=counts[lod]++;
      for(const b of lods[lod]){m.multiplyMatrices(pt.matrix,b.local);b.mesh.setMatrixAt(i,m);}
    }
    lods.forEach((list,i)=>list.forEach(b=>{b.mesh.count=counts[i];b.mesh.instanceMatrix.needsUpdate=true;}));
  }
  return {root,layers,treeTask,updateDetail,dispose:()=>{cancelled=true;root.clear();resources.forEach(x=>x.dispose());}};
}
