import * as T from 'three'
import {theatreFlavio} from './theatre-players'
import {theatreCues} from './theatre-cues'
import {base} from '../base'
import {sceneAsset} from './scene-fetch'
import {release} from './scene-release'
import type {World} from './api'

// The actor belongs to this encounter, so a late download must never
// attach to a second run. One absolute clock drives the camera and rig.
export const proclamation=11.377,rewindLength=proclamation+14
export function reversal(w:World){
 const root=new T.Group(),pucci=new T.Group()
 root.add(pucci)
 pucci.position.set(.82,0,0);pucci.rotation.y=-1.24
 pucci.name='IX · Enrico Pucci'
 const abort=new AbortController()
 w.audio?.prepareRewind?.(abort.signal)
 let mixer:T.AnimationMixer|undefined
 const closeImages=(model:T.Group)=>model.traverse(o=>{
  if(o instanceof T.Mesh)o.material.map?.image?.close?.()
 })
 async function load(){
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const {scene,animations}=await sceneAsset(new GLTFLoader(),base+'crossing/pucci.glb',abort.signal,true)
  if(abort.signal.aborted){closeImages(scene);release(scene);return}
  scene.traverse(o=>{
   if(!(o instanceof T.SkinnedMesh))return
   o.frustumCulled=false
   const m=o.material
   if(m instanceof T.MeshStandardMaterial){
    // Retain the ink and painted highlights against the unlit horizon.
    m.emissiveMap=m.map;m.emissive.setScalar(.52);m.color.setScalar(.36)
    if(m.name==='eyelash_diffuse'){m.alphaTest=.19;m.transparent=false}
   }
  })
  pucci.add(scene)
  mixer=new T.AnimationMixer(pucci)
  const action=mixer.clipAction(animations[0])
  action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
  mixer.setTime(0)
  if(w.ui)w.ui.dataset.meridian='ready'
 }
 void load().catch(e=>{if(!abort.signal.aborted)console.warn('IX · Pucci',e)})
 const animate=theatreFlavio(root,w.high,w.reduced)
 const flavio=root.getObjectByName('IX · Flavio')!
 const eyes=new T.Vector3(.72,1.79,.04)
 const face=flavio.getObjectByName('Flavio · volto')!,target=new T.Vector3()
 flavio.position.x=-.76;flavio.rotation.y=1.19
 const line=theatreCues()('incident',14.3)
 const brass=new T.MeshStandardMaterial({color:0xffc15c,roughness:.22,metalness:.65})
 const shine=new T.MeshBasicMaterial({color:0x96edff})
 const tau=2*Math.PI
 function part(parent:T.Group,g:T.BufferGeometry,m:T.Material,y:number,z=0){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(0,y,z);return o
 }
 const dial=new T.Group()
 dial.position.set(1.48,1.75,-.4);dial.rotation.y=-1.08;root.add(dial)
 const iris=part(dial,new T.TorusGeometry(.61,.009,8,90),shine,0)
 part(dial,new T.TorusGeometry(.648,.005,8,90),brass,0)
 const marks=new T.InstancedMesh(new T.BoxGeometry(.012,.068,.015),brass,60)
 const mark=new T.Object3D()
 for(let i=0;i<60;i++){
  const a=i*tau/60
  mark.position.set(.58*Math.sin(a),.58*Math.cos(a),0)
  mark.rotation.z=-a;mark.scale.y=i%5?.4:1.55
  mark.updateMatrix();marks.setMatrixAt(i,mark.matrix)
 }
 dial.add(marks)
 const needle=part(dial,new T.BoxGeometry(.012,.63,.01).translate(0,.204,0),brass,0,.01)
 const orbits=Array.from({length:7},(_,i)=>part(root,new T.TorusGeometry(2.15+i*.51,.013+i*.002,6,96),i%2?brass:shine,1.8,-1.6))
 const stars=new T.InstancedMesh(new T.OctahedronGeometry(1),shine,w.high?1100:410)
 const p=new T.Object3D()
 for(let i=0;i<stars.count;i++){
  const r=3+((i*47)%133)/7
  p.position.set(Math.sin(i*2.39)*r,Math.cos(i*2.39)*r,i%23-17)
  p.scale.set(.008,.015,.1+(i%13)*.02)
  p.updateMatrix();stars.setMatrixAt(i,p.matrix)
 }
 root.add(stars)
 const glint=new T.PointLight(0xffc176,7,9);glint.position.set(0,2,1.5);root.add(glint)
 const dark=new T.Color(0x030417),amber=new T.Color(0xbc510f),indigo=new T.Color(0x070b4a)
 const dawn=new T.Color(0xffaf44),night=new T.Color(0x4783ff)
 const key=new T.DirectionalLight(0xffaa44,2.4)
 root.add(key)
 // A single transparent pass across the live meshes. Sweeping ink shadows
 // mark the turn of the sky, then horizontal streaks announce the cut.
 const time={value:0},look=new T.Quaternion()
 const ink=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{time},depthTest:false,depthWrite:false,transparent:true,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 v;uniform float time;
  void main(){
   if(time>13.55){
    vec2 uv=2.*v-1.;
    float t=time-13.55;
    float d=length(uv);
    float phi=atan(uv.y,uv.x);
    float k=floor(phi*104.);
    float seed=fract(sin(k*12.9898)*4375.54);
    float ray=pow(max(0.,cos(phi*654.)),10.);
    float x=fract(d*.59+t*t*.037*(.7+seed*.56)+seed*17.);
    float tail=pow(1.-x,7.)*ray*seed*smoothstep(.22,.91,d);
    float stream=smoothstep(.12,6.35,t);
    float pull=pow(clamp((t-5.8)/2.03,0.,1.),3.);
    float rim=abs(d-.24-.69*(1.-stream)-.019*sin(phi*6.-t*3.));
    float whirl=exp(-rim*18.)*(.44+.31*cos(phi*7.+t*4.+d*31.));
    vec3 cyan=vec3(.39,.84,1.);
    vec3 hue=mix(cyan,vec3(1.,.61,.14),.5+.5*cos(phi*3.-t*1.6));
    float glare=pull*(.49/(d*d+.18)+.21);
    gl_FragColor=vec4(mix(hue,vec3(1.),pull),min(.96,stream*(tail+.31*whirl)+glare));
    return;
   }
   float a=time*(2.45+.19*time);
   float dark=smoothstep(-.06,.06,cos(a+v.x*1.35-v.y*.55));
   float row=floor(v.y*440.);
   float rand=fract(sin(row*23.38)*1234.56);
   float streak=smoothstep(.86,.99,rand)*smoothstep(.42,.9,fract(v.x*.8+rand*8.+time*2.7));
   float edge=smoothstep(.2,.72,length(v-.5));
   float crosscut=smoothstep(9.92,10.,time);
   vec3 tint=mix(vec3(.86,.31,.025),vec3(.013,.019,.19),dark);
   float shadow=mix(.08+.52*dark,.04+.18*step(.6,rand),crosscut);
   float scratch=(crosscut*(.31+edge)+.23*edge)*streak;
   gl_FragColor=vec4(mix(tint,vec3(.89,.94,.98),min(1.,scratch*2.)),min(.78,shadow+.22*edge+scratch)*(1.-smoothstep(12.56,13.55,time)));
  }`
 }))
 ink.frustumCulled=false;ink.renderOrder=999;root.add(ink)
 function tick(t:number){
  const still=w.reduced||w.mild
  const after=Math.max(0,t-proclamation)
  const motion=still?0:after
  const lift=T.MathUtils.smoothstep(after,2,5)
  const c=w.camera
  const view=Math.max(1,.9/c.aspect)
  const sky=t*(2.45+.19*t)
  const pulse=still?.2:.5+.5*Math.cos(sky)
  const opening=t<9.98
  dark.setHex(0x030417)
  if(opening)dark.lerpColors(amber,indigo,pulse)
  else if(t<13.51)dark.setHex(0x183f39)
  w.scene.background=dark
  time.value=t;ink.visible=!still
  glint.intensity=opening?1.1:4.7
  key.position.set(1,1.7,.3)
  if(opening&&!still)key.position.set(Math.sin(sky),.75,Math.cos(sky))
  key.color.lerpColors(dawn,night,opening?pulse:.31)
  key.intensity=opening?3.2:.68
  dial.visible=pucci.visible=!opening
  if(mixer)mixer.setTime(still?Math.min(after,1.8):after)
  animate(line,14.2+t,0,0,eyes)
  flavio.visible=opening||!mixer||t>=13.46
  if(opening||!mixer){
   const zoom=still?0:T.MathUtils.smoothstep(t,4.92,5.19)
   const d=(.54-.447*zoom)*Math.min(1.48,view)
   target.set(.012*zoom,-.118+.108*zoom,.097)
   face.localToWorld(target)
   c.position.set(0,.35-.33*zoom,d).applyQuaternion(face.getWorldQuaternion(look)).add(target)
   c.lookAt(target)
   if(!still)c.rotateZ(-.14+.078*Math.sin(t*1.8))
  }else if(t<13.46){
   const turn=still?1:T.MathUtils.smoothstep(t,9.98,11.46)
   const zoom=(.39-.117*turn)*Math.min(1.6,view)
   const a=-.3-1.245*turn
   const x=.72+.084*(1-turn)
   c.position.set(x+Math.sin(a)*zoom,1.77-.033*turn,.032+Math.cos(a)*zoom)
   c.lookAt(x,1.774,.032)
  }else if(after<4.2&&!still){
   c.position.set(-.71+.46*view,1.68,.22*view);c.lookAt(-.69,1.67,.022)
  }else{
   const distance=(2.18+Math.max(0,motion-5)*.81)*view
   const angle=still?0:-.28+Math.max(0,motion-5)**2*.089
   c.position.set(distance*Math.sin(angle),1.42+lift*.28+Math.max(0,motion-6)**2*.135,distance*Math.cos(angle))
   c.lookAt(0,1.32,0)
  }
  iris.scale.setScalar(1+.036*Math.cos(motion*7))
  needle.rotation.z=motion*motion*.57
  stars.rotation.z=.055*motion*motion
  orbits.forEach((o,i)=>{
   o.rotation.set(.5*Math.sin(i+motion*.4),.6*Math.cos(i-motion*.43),-motion*tau/(5+i))
   o.scale.setScalar(1+Math.pow(Math.max(0,motion-6),2)*.052)
  })
 }
 return {root,tick,dispose(){
  if(w.ui)delete w.ui.dataset.meridian
  abort.abort();mixer?.stopAllAction();mixer?.uncacheRoot(pucci);closeImages(pucci)
 }}
}
