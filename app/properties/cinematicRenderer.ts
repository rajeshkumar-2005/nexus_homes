import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

/**
 * One scene render, one screen-space depth-aware resolve.
 * Reuses the color pass depth buffer: no extra geometry/depth render,
 * no multisampled half-float targets, no 41-tap BokehPass.
 */
export class CinematicRenderer {
  private target:THREE.WebGLRenderTarget;
  private material:THREE.ShaderMaterial;
  private quad:FullScreenQuad;
  constructor(private renderer:THREE.WebGLRenderer){
    const depth=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
    this.target=new THREE.WebGLRenderTarget(1,1,{
      depthTexture:depth,depthBuffer:true,type:THREE.HalfFloatType,
      minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter
    });
    this.material=new THREE.ShaderMaterial({
      depthTest:false,depthWrite:false,toneMapped:true,
      uniforms:{colorMap:{value:this.target.texture},depthMap:{value:depth},pixel:{value:new THREE.Vector2(1,1)},focus:{value:40},nearClip:{value:.16},farClip:{value:1300},blurPixels:{value:4}},
      vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D colorMap,depthMap;
        uniform vec2 pixel;
        uniform float focus,nearClip,farClip,blurPixels;
        float distanceAt(vec2 uv){
          float d=texture2D(depthMap,clamp(uv,vec2(0.),vec2(1.))).r;
          return nearClip*farClip/(farClip-d*(farClip-nearClip));
        }
        float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
        void main(){
          vec3 c=texture2D(colorMap,vUv).rgb;
          float z=distanceAt(vUv);
          float radius=clamp(abs(z-focus)/max(focus,1.),0.,1.)*blurPixels;
          // A shallow depth-of-field with edge-aware taps; focus-plane details stay sharp.
          if(radius>.65){
            vec3 sum=c*2.;float total=2.;
            for(int i=0;i<8;i++){
              float a=float(i)*.785398163;
              vec2 uv=clamp(vUv+vec2(cos(a),sin(a))*pixel*radius,vec2(0.),vec2(1.));
              float zz=distanceAt(uv);
              float weight=1.-smoothstep(.06,.26,abs(zz-z)/max(z,1.));
              sum+=texture2D(colorMap,uv).rgb*weight;total+=weight;
            }
            c=sum/total;
          }else{
            // Lightweight edge-aware antialiasing for the in-focus architecture.
            vec3 l=texture2D(colorMap,vUv-vec2(pixel.x,0.)).rgb;
            vec3 r=texture2D(colorMap,vUv+vec2(pixel.x,0.)).rgb;
            vec3 t=texture2D(colorMap,vUv-vec2(0.,pixel.y)).rgb;
            vec3 b=texture2D(colorMap,vUv+vec2(0.,pixel.y)).rgb;
            float horizontal=abs(lum(l)-lum(r)),vertical=abs(lum(t)-lum(b));
            float edge=smoothstep(.045,.28,max(horizontal,vertical));
            c=mix(c,horizontal>vertical?(l+r)*.5:(t+b)*.5,edge*.25);
          }
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    });
    this.quad=new FullScreenQuad(this.material);
  }
  setSize(width:number,height:number){
    this.target.setSize(width,height);
    this.material.uniforms.pixel.value.set(1/width,1/height);
  }
  render(scene:THREE.Scene,camera:THREE.PerspectiveCamera,focus:number,blur:number){
    const u=this.material.uniforms;u.focus.value=focus;u.nearClip.value=camera.near;u.farClip.value=camera.far;u.blurPixels.value=blur;
    this.renderer.setRenderTarget(this.target);
    this.renderer.render(scene,camera);
    this.renderer.setRenderTarget(null);
    this.quad.render(this.renderer);
  }
  dispose(){this.quad.dispose();this.material.dispose();this.target.dispose();}
}
