import type {Profile} from './crossing/quality'
import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'

export function optics(r:T.WebGLRenderer,s:T.Scene,c:T.Camera){
 const composer=new EffectComposer(r)
 // Size postprocessing targets once in physical pixels, just like the canvas.
 composer.setPixelRatio(1)
 composer.addPass(new RenderPass(s,c))
 // The light pools and contact decals have no depth. Keeping their quads out of
 // the normal pass prevents rectangular occlusion shadows around each diode.
 const geometryCamera=c.clone()
 const ao=new GTAOPass(s,geometryCamera,innerWidth,innerHeight)
 ao.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:false})
 ao.updatePdMaterial({radius:5,rings:2,samples:12})
 ao.blendIntensity=.96
 composer.addPass(ao)
 const finish=new ShaderPass({
  uniforms:{tDiffuse:{value:null}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`
 })
 composer.addPass(finish)
 composer.addPass(new OutputPass())
 const fxaa=new ShaderPass(FXAAShader);composer.addPass(fxaa)
 let tier:Profile='auto'
 return {prepare(){
  const previous=r.getRenderTarget()
  try{
   r.setRenderTarget(composer.readBuffer)
   r.compile(s,c)
   r.getContext().flush()
  }finally{r.setRenderTarget(previous)}
 },park:()=>composer.setSize(1,1),resize:(ratio:number,mode:Profile='auto')=>{
  if(mode!==tier){
   // Shader variants only change on explicit selection, never on a slow frame.
   ao.updateGtaoMaterial({samples:mode==='cinematic'?24:mode==='ultra'?18:mode==='high'?12:14})
   ao.updatePdMaterial({samples:mode==='cinematic'?18:mode==='ultra'?14:mode==='high'?10:12})
   tier=mode
  }
  const w=Math.max(1,Math.floor(innerWidth*ratio)),h=Math.max(1,Math.floor(innerHeight*ratio))
  composer.setSize(w,h)
  fxaa.uniforms.resolution.value.set(1/w,1/h)
 },render:(covered=false)=>{
  // Once the mercury fills the view, release the normal, occlusion and
  // denoise targets before the next scene allocates its own buffers.
  // An interrupted reveal can return here without an intervening resize.
  if(covered&&ao.enabled)ao.setSize(1,1)
  if(!covered&&!ao.enabled)ao.setSize(composer.readBuffer.width,composer.readBuffer.height)
  ao.enabled=!covered
  if(ao.enabled){geometryCamera.copy(c,false);geometryCamera.layers.set(0)}
  composer.render()
 }}
}
