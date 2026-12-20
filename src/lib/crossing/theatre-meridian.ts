import * as T from 'three'
import {base} from '../base'
import {sceneFetch} from './scene-fetch'
import type {World} from './api'

// The physical wave travels from the giant down the road. Its crack,
// aftershocks and the ensuing vacuum are on the same clock as the voice.
export function meridian(w:World,root:T.Group){
 const sound=w.audio,abort=new AbortController(),still=w.reduced||w.mild
 let source:AudioBufferSourceNode|undefined,stem:AudioBuffer|undefined,origin=0
 if(sound)void sceneFetch(base+'crossing/meridiano.mp3',{signal:abort.signal,priority:'low'})
  .then(r=>{if(!r.ok)throw Error('Meridiano HTTP '+r.status);return r.arrayBuffer()})
  .then(bytes=>sound.ctx.decodeAudioData(bytes))
  .then(recording=>{if(!abort.signal.aborted)stem=recording})
  .catch(error=>{if(!abort.signal.aborted)console.warn('IX · SFX',error)})
 function pause(){
  source?.stop();source?.disconnect();source=undefined
 }
 function play(elapsed:number){
  if(!sound||!stem||elapsed>=stem.duration||sound.ctx.state!=='running')return elapsed
  const {ctx}=sound
  if(!source){
   source=ctx.createBufferSource();source.buffer=stem;source.connect(sound.fx)
   origin=ctx.currentTime-elapsed;source.start(0,elapsed)
  }
  return Math.max(elapsed,ctx.currentTime-origin)
 }
 const shape=new T.Group()
 root.add(shape);shape.visible=false
 const wave=new T.Mesh(new T.RingGeometry(.88,1,128,3),new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
   void main(){
    float rim=1.-smoothstep(.0,.07,abs(length(p)-.96));
    float rib=.67+.33*sin(atan(p.y,p.x)*49.);
    gl_FragColor=vec4(1.,.51+rim*.36,.18+rim*.46,rim*rib);
   }`
 }))
 wave.position.set(113,6,-478);wave.rotation.x=-Math.PI*.5;shape.add(wave)
 const clock={value:0},ratio={value:1},centre={value:new T.Vector3()}
 // View-space halo, diffraction spikes and advancing pressure front. One
 // pass, no extra render target and no screen readback on mobile GPUs.
 const lens=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{clock,ratio,centre},depthWrite:false,depthTest:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 p; uniform float clock,ratio;uniform vec3 centre;
   void main(){
    vec2 r=(p-centre.xy)*vec2(ratio,1.);
    float d=length(r),t=clock-1.932;
    float surge=smoothstep(-1.28,0.,t)*exp(-1.4*max(t,0.));
    float ring=abs(d-max(0.,t*1.83));
    float wave=exp(-19.*ring)*(1.-smoothstep(.5,1.55,t))*smoothstep(-.04,.09,t);
    float beam=exp(-abs(r.y)*76.)*exp(-abs(r.x)*1.12);
    float halo=.068/(d*d+.064);
    float rays=.5+.5*sin(atan(r.y,r.x)*32.+3.9*d+t*2.);
    vec3 glow=vec3(1.,.52,.23)*halo*(1.+rays*.19)+vec3(.76,.91,1.)*beam;
    gl_FragColor=vec4(glow*surge+wave*vec3(.94,.82,.59),1.);
   }`
 }))
 lens.frustumCulled=false;lens.renderOrder=920;shape.add(lens)
 const light=new T.PointLight(0xff9f40,0,45)
 shape.add(light)
 const embers=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffad48}),w.high?284:106)
 embers.frustumCulled=false;shape.add(embers)
 const dummy=new T.Object3D()
 function fall(t:number){
  shape.visible=true
  clock.value=t;ratio.value=w.camera.aspect
  w.camera.updateMatrixWorld()
  centre.value.set(113,67,-478).project(w.camera)
  const travel=T.MathUtils.clamp((t-1.93)/1.53,0,1)
  lens.visible=!still
  wave.visible=travel>0&&travel<1&&!still
  wave.scale.setScalar(2+603*travel)
  light.position.set(3,6,6-15*travel)
  light.intensity=(still?32:410)*Math.sin(Math.PI*travel)**3
  const s=Math.max(0,t-2.11)
  embers.visible=s>0
  if(s>0)for(let i=0;i<embers.count;i++){
   const k=(i*.61803)%1,a=i*2.39
   const age=s*(.76+k*.48),r=age*(37+53*((i*17)%47)/47)
   dummy.position.set(113+Math.cos(a)*r,5+age*(35+115*k)-20*age*age,-478+Math.sin(a)*r+age*90)
   dummy.scale.set(.24,.25,3+k*5);dummy.rotation.set(.6*age-.95,a*.29,.14)
   dummy.updateMatrix();embers.setMatrixAt(i,dummy.matrix)
  }
  embers.instanceMatrix.needsUpdate=true
  if(!still&&travel>.68){
   const push=Math.sin((travel-.68)*Math.PI/.32)
   w.camera.rotateX(.048*push);w.camera.rotateZ(.012*push*Math.sin(t*37))
  }
 }
 return {fall,play,pause,hide(){shape.visible=false},dispose(){abort.abort();pause();stem=undefined}}
}
