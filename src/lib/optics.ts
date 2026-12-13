import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js'

export function optics(r:T.WebGLRenderer,s:T.Scene,c:T.Camera){
 const composer=new EffectComposer(r)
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
 return {resize:(ratio:number)=>{
  composer.setPixelRatio(ratio);composer.setSize(innerWidth,innerHeight)
  fxaa.uniforms.resolution.value.set(1/(innerWidth*ratio),1/(innerHeight*ratio))
 },render:(covered=false)=>{
  // There are no studio contact shadows on the opaque mercury.
  ao.enabled=!covered
  if(ao.enabled){geometryCamera.copy(c,false);geometryCamera.layers.set(0)}
  composer.render()
 }}
}
