import * as T from 'three'
import type {World,Frame} from './api'

// Visual and acoustic reactions only. The hunter retains ownership of movement,
// line of sight, warning duration, invulnerability, collision and damage.
interface Reaction {
 mode:string;changed:boolean;age:number;distortion:number;seen:boolean
 dissolve:number;landing?:{x:number;z:number};beam:boolean;spent:boolean
}
type Point={x:number;z:number;y?:number}
const ease=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp
const TAU=Math.PI*2
const durations={brush:.41,step:.63,breath:1.55,whisper:1.32,thread:.68,snap:.82}
type Cue=keyof typeof durations

// A short bank of nonverbal Foley. The noise comes from the current game's
// buffer. One bounded PCM pass per cue, no downloads or worklets.
export function dreadPCM(name:Cue,noise:Float32Array){
 const rate=24000,n=Math.ceil(rate*durations[name]),data=new Float32Array(n)
 let low=0,mid=0,peak=.02,phase=0
 const tail=(t:number,a:number,d:number)=>t<a?0:Math.exp(-(t-a)/d)
 for(let i=0;i<n;i++){
  const t=i/rate,k=i/n,x=noise[i%noise.length]
  low+=.032*(x-low);mid+=.295*(x-mid)
  const high=x-mid,air=mid-low
  let value=0
  if(name==='step'){
   const earth=tail(t,.012,.14),leaves=tail(t,0,.026)+.6*tail(t,.088,.055)+.32*tail(t,.23,.09)
   phase+=TAU*(47+72*earth)/rate
   value=earth*(low+Math.sin(phase)*.24)+leaves*(.26*air+.06*high)
  }else if(name==='brush'){
   const stroke=.72*tail(t,.016,.047)+tail(t,.094,.069)+.44*tail(t,.26,.048)
   value=stroke*(air+.16*high)*(.65+.26*Math.sin(161*t)+.09*Math.sin(87*t))
  }else if(name==='breath'){
   const inhale=Math.sin(Math.PI*clamp(k/.53,0,1))**2
   const exhale=Math.sin(Math.PI*clamp((k-.55)/.45,0,1))**1.5
   value=(inhale*.77+exhale)*(1+.17*Math.sin(42*t))*(low+.21*air+.012*high)
  }else if(name==='whisper'){
   // Air through two moving resonances, with no words or instructions.
   const syllable=.5-.5*Math.cos(TAU*k*2),lip=.3+.7*syllable
   phase+=TAU*(520+340*syllable-213*k)/rate
   value=Math.sin(Math.PI*k)*lip*(low*(Math.sin(phase)+.61*Math.sin(phase*2.15))+.27*air+.08*high)
  }else if(name==='thread'){
   // Taut fibres wind up before the crossing, cutting to quiet at the end.
   phase+=TAU*(127+410*k*k)/rate
   value=Math.sin(Math.PI*k)**.62*(.72*low+.13*high+(.14+low)*Math.sin(phase)*Math.sin(phase*1.037))
  }else{
   // A dry split, then a short chest resonance and an unpitched tail.
   const crack=tail(t,.018,.062)+.42*tail(t,.084,.026)
   phase+=TAU*(48+129*tail(t,0,.077))/rate
   value=crack*(.3*high+.76*air)+tail(t,.022,.18)*(.39*Math.sin(phase)+low)+.48*tail(t,.158,.2)*air
  }
  data[i]=value*ease(i,0,184)*(1-ease(k,.79,1))
  peak=Math.max(peak,Math.abs(data[i]))
 }
 for(let i=0;i<n;i++)data[i]*=.83/peak
 data[n-1]=0
 return data
}

function spatial(audio:NonNullable<World['audio']>,high:boolean){
 const {ctx,fx,noise}=audio,bank=new Map<Cue,AudioBuffer>()
 const gate=ctx.createGain(),filter=ctx.createBiquadFilter()
 gate.gain.value=0;gate.connect(fx);filter.type='lowpass';filter.Q.value=.4
 // Keep the shared listener untouched. Feed it a position in the player's
 // local coordinates. Distance rolloff is applied exactly once, by gate.
 let head:PannerNode|undefined
 if(high&&typeof ctx.createPanner==='function'){
  let p:PannerNode|undefined
  try{
   p=ctx.createPanner()
   if(p.positionX){
    p.panningModel='HRTF';p.rolloffFactor=0
    if(p.panningModel==='HRTF')head=p
   }
  }catch{/* Older WebViews expose only equal-power panning. */}
  if(!head)p?.disconnect()
 }
 const stereo=head?undefined:ctx.createStereoPanner()
 const ear=head??stereo!
 filter.connect(ear);ear.connect(gate)
 // Reflections from two staggered stands of trees. Finite, feed-forward
 // paths keep the forest dry compared with the vaulted theatre. Both taps
 // are downstream of occlusion, upstream of the existing pause/FX gate.
 const echoes:{delay:DelayNode;pan:StereoPannerNode;gain:GainNode}[]=[]
 if(high&&typeof ctx.createDelay==='function'){
  for(const ms of [23,51]){
   const delay=ctx.createDelay(.09),pan=ctx.createStereoPanner(),gain=ctx.createGain()
   delay.delayTime.value=ms*.001;gain.gain.value=0
   filter.connect(delay);delay.connect(pan);pan.connect(gain);gain.connect(gate)
   echoes.push({delay,pan,gain})
  }
 }
 const playing=new Map<Cue,{source:AudioBufferSourceNode;gain:GainNode}>()
 let last=-1
 function place(time:number,side:number,front:number,pitch:number,vol:number,clear:boolean,lit:boolean,force:boolean,
  distance:number,ground:number,height:number,safe:boolean){
  if(!force&&time-last<.034&&time>=last)return
  last=time
  const now=ctx.currentTime
  const behind=Math.max(0,-front),c=Math.cos(pitch),s=Math.sin(pitch)
  const far=clamp((distance-2)/30,0,1)
  // Keep the footfalls down among the leaves and lift the whispered air
  // to the growing chest. The single panner follows the dominant sound.
  const step=(playing.has('step')||playing.has('brush'))&&!playing.has('whisper')&&!playing.has('breath')
  const up=clamp((ground+(step?.13:height))/Math.max(.7,distance),-1.6,1.6)
  const spread=safe?.59:1
  if(head){
   head.positionX.setTargetAtTime(side*spread,now,.032)
   head.positionY.setTargetAtTime((up*c-front*s)*spread,now,.051)
   head.positionZ.setTargetAtTime(safe?-.86:-front*c-up*s,now,.032)
  }else stereo!.pan.setTargetAtTime(clamp(side*spread,-1,1),now,.032)
  const air=(lit?9800:7800)*(1-.58*far)
  filter.frequency.setTargetAtTime((clear?air:1160-420*far)*(1-.5*behind)*(safe?.72:1),now,.047)
  gate.gain.setTargetAtTime(vol*(clear?1:.42)*(1-.13*behind),now,.031)
  for(let i=0;i<echoes.length;i++){
   const tap=echoes[i]
   tap.pan.pan.setTargetAtTime((i?.51:-.49)-side*.28,now,.07)
   tap.gain.gain.setTargetAtTime(safe?0:(i?.052:.094)*(1+.44*far)*(clear?1:.57),now,.045)
  }
 }
 function end(cue:Cue){
  const voice=playing.get(cue)
  if(!voice)return
  playing.delete(cue)
  voice.source.onended=null
  voice.source.stop();voice.source.disconnect();voice.gain.disconnect()
 }
 function play(cue:Cue,volume:number,speed:number){
  if(playing.has(cue))return
  let sample=bank.get(cue)
  if(!sample){
   const data=dreadPCM(cue,noise.getChannelData(0))
   sample=ctx.createBuffer(1,data.length,24000);sample.getChannelData(0).set(data)
   bank.set(cue,sample)
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=sample;source.playbackRate.value=speed;gain.gain.value=volume
  source.connect(gain);gain.connect(filter);playing.set(cue,{source,gain})
  source.onended=()=>{
   if(playing.get(cue)?.source!==source)return
   playing.delete(cue);source.disconnect();gain.disconnect()
  }
  source.start()
 }
 function silence(){
  for(const name of playing.keys())end(name)
  gate.gain.cancelScheduledValues(ctx.currentTime);gate.gain.value=0;last=-1
 }
 function dispose(){
  silence();gate.disconnect();ear.disconnect();filter.disconnect()
  for(const {delay,pan,gain} of echoes){delay.disconnect();pan.disconnect();gain.disconnect()}
  echoes.length=0;bank.clear()
 }
 return {place,play,end,silence,dispose}
}

// Apply to the vertex-coloured ground and to the batched tuft/fern material
// only. A single uniform moves the disturbance through real rooted plants.
// Tile bounds, collisions, bark, foliage cutouts and the torch remain intact.
function wake(woods:T.Group){
 const center={value:new T.Vector4(0,0,1,0)},ripple={value:new T.Vector2()}
 const restore:(()=>void)[]=[],materials=new Set<T.Material>()
 woods.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  const m=obj.material
  if(!m.vertexColors||materials.has(m))return
  const fern=obj instanceof T.InstancedMesh&&m instanceof T.MeshLambertMaterial&&m.side===T.DoubleSide
  const soil=obj.geometry instanceof T.PlaneGeometry&&m instanceof T.MeshStandardMaterial
  if(!fern&&!soil)return
  materials.add(m)
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey,sig=key.call(m)
  m.customProgramCacheKey=()=>sig+(fern?'_fibre_grass':'_fibre_earth')
  m.onBeforeCompile=(shader,renderer)=>{
   prior.call(m,shader,renderer)
   shader.uniforms.dreadSpot=center;shader.uniforms.dreadWave=ripple
   const shared='uniform vec4 dreadSpot; uniform vec2 dreadWave; varying vec2 dreadOffset;\n'
   shader.vertexShader=shared+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec4 rootPosition = vec4(transformed, 1.);
    #ifdef USE_INSTANCING
     rootPosition = instanceMatrix[3];
    #endif
    dreadOffset = ((modelMatrix * rootPosition).xz - dreadSpot.xy) / dreadSpot.z;
    #ifdef USE_INSTANCING
     float waveR = dot(dreadOffset,dreadOffset);
     if (waveR < 1. && dreadWave.x > .0) {
      float bend = (1.-waveR)*dreadWave.x*max(0.,position.y);
      vec2 direction = dreadOffset*inversesqrt(.015+waveR);
      transformed.x += .86*bend*dot(direction,instanceMatrix[0].xz);
      transformed.z += .86*bend*dot(direction,instanceMatrix[2].xz);
      transformed.y -= .24*bend;
     }
    #endif
   `)
   shader.fragmentShader=shared+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float shadeR = dot(dreadOffset,dreadOffset);
    if(shadeR < 1. && dreadSpot.w > .0) {
     float shadeD = sqrt(shadeR);
     float arm = atan(dreadOffset.y,dreadOffset.x+.0001)*7. + shadeD*3.;
     float fray = abs(sin(arm + .49*sin(dreadWave.y-shadeD*9.)));
     float filament = (1.-smoothstep(.032,.21,fray))*(1.-shadeD);
     float shade = (1.-smoothstep(.015,.66,shadeD))*.84+filament*.65;
     diffuseColor.rgb *= 1.-min(.87,shade*dreadSpot.w);
    }
   `)
  }
  m.needsUpdate=true
  restore.push(()=>{m.onBeforeCompile=prior;m.customProgramCacheKey=key;m.needsUpdate=true})
 })
 return {center:center.value,ripple:ripple.value,dispose(){restore.forEach(f=>f())}}
}

// A dark peripheral echo only. No render target, framebuffer sampling, white
// flashes, fake hit overlay, rotation injection or obscured central reticle.
function periphery(woods:T.Group){
 const weight={value:new T.Vector4()}
 const material=new T.ShaderMaterial({
  uniforms:{dread:weight},transparent:true,depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:`varying vec2 viewEdge;
   void main(){viewEdge=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform vec4 dread; varying vec2 viewEdge;
   void main(){
    vec2 p=viewEdge;
    float edge=max(abs(p.x),abs(p.y)*.87);
    float side=.6+.38*p.x*dread.x;
    float threads=abs(sin(p.y*18.+sin(p.x*7.+dread.w)*1.8+p.x*9.));
    float sweep=smoothstep(.57,.98,edge+threads*.07);
    float fold=1.-smoothstep(.015,.19,threads);
    float alpha=side*sweep*(.29*dread.y+dread.z*(.36+.19*fold));
    gl_FragColor=vec4(.002,.005,.006,alpha);
   }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=610
 woods.add(mesh)
 return {mesh,weight:weight.value,dispose(){mesh.removeFromParent();mesh.geometry.dispose();material.dispose()}}
}

export function forestDread(w:World,woods:T.Group){
 const audio=w.audio?spatial(w.audio,w.high&&!w.touch&&!w.mild&&!w.reduced):undefined
 const soil=wake(woods),edge=periphery(woods)
 let disposed=false,quiet=0,stir=0,shock=0,clock=0,recovery=0,foot=0,breath=2.1,steps=0
 let charged=false,activeJump=false,folding=false,lastZoom=1,leftTrace=false
 const origin=new T.Vector2()
 function zoom(value:number){
  if(lastZoom===value)return
  w.camera.zoom=w.camera.zoom/lastZoom*value
  w.camera.updateProjectionMatrix();lastZoom=value
 }
 function silence(){
  if(disposed)return
  audio?.silence();zoom(1);edge.mesh.visible=false
  soil.center.w=soil.ripple.x=quiet=stir=shock=0
  activeJump=charged=folding=leftTrace=false
 }
 function dispose(){
  if(disposed)return
  silence();disposed=true;audio?.dispose();edge.dispose();soil.dispose()
 }
 function update(f:Frame,s:Reaction,boss:Point,clear:boolean,pages:number,jumps=true){
  if(disposed)return 0
  if(w.hp<=0||w.cinematic){silence();return 0}
  const dt=f.dt,mode=s.mode,entry=s.changed
  const safe=w.reduced||w.mild,allow=jumps&&!safe
  const foldingNow=mode==='distort'&&!safe,arrival=mode==='shift'&&!safe
  const chase=mode==='chase'||mode==='attack',stealth=mode==='hide'||mode==='stalk'||mode==='search'
  const focus=foldingNow&&s.landing?s.landing:boss
  const dx=focus.x-w.pos.x,dz=focus.z-w.pos.z,d=Math.hypot(dx,dz),r=Math.max(.001,d)
  const side=(dx*Math.cos(w.yaw)-dz*Math.sin(w.yaw))/r
  const front=-(dz*Math.cos(w.yaw)+dx*Math.sin(w.yaw))/r
  const near=1-ease(d,3,33),lit=s.beam&&!s.spent
  if(!arrival)leftTrace=false
  clock+=dt;recovery=Math.max(0,recovery-dt)
  const pitch=1.07-pages*.023+(lit?.16:0)
  const pressure=safe?0:clamp(s.distortion,0,1)
  if(!allow&&activeJump){shock=0;audio?.end('snap');activeJump=false}
  if(foldingNow&&!folding){
   origin.set(boss.x,boss.z)
   charged=false
   audio?.play('thread',.132,1)
  }
  if(foldingNow&&s.age>=.48)charged=true
  if(folding&&!foldingNow){
   leftTrace=arrival
   audio?.end('thread')
   if(arrival&&charged&&recovery<=0&&allow&&clock>1.8){
    recovery=13;shock=1;activeJump=true
    audio?.play('snap',.53,pitch)
   }
   charged=false
  }
  folding=foldingNow
  if(arrival&&entry)stir=1
  if(!safe&&s.spent&&!lit&&stir<.09&&entry)stir=.35
  if(entry&&mode==='retreat')audio?.play('brush',.14,pitch)
  if(entry&&mode==='freeze'&&!safe)audio?.play('whisper',.07,pitch)
  const hush=foldingNow?ease(s.age,.06,.64):mode==='observe'?.82:mode==='freeze'?.94:0
  quiet+=((safe?0:hush)-quiet)*(1-Math.exp(-dt*(foldingNow?12:5)))
  if(!foldingNow&&!arrival&&near>.01){
   if(chase||stealth){
    foot-=dt
    if(foot<=0){
     steps++
     foot=(chase?.385:1.04)+.073*Math.sin(steps*1.7)
     audio?.play(chase?'step':'brush',chase?.3:.105,pitch*(steps%2?.91:1.05))
     stir=Math.max(stir,chase?.51:.23)
    }
   }
   breath-=dt
   if(breath<=0&&mode!=='observe'&&mode!=='freeze'){
    breath=2.9+1.6*(1-near)+.31*Math.sin(clock*1.63)
    const whisper=!safe&&pages>0&&!s.seen&&!lit&&stealth
    audio?.play(whisper?'whisper':'breath',whisper?.135:.18,pitch)
   }
  }
  const strength=foldingNow||arrival?.95:near*(1-.66*quiet)
  const ground=(boss.y??w.pos.y)-w.pos.y-(w.eye??1.64)
  audio?.place(f.time,side,front,w.pitch,(safe?.34:1)*strength,clear||foldingNow,lit,entry,
    d,ground,(3+pages)*.58,safe)
  const fade=safe?0:clamp(s.dissolve,0,1)
  const trace=leftTrace&&s.age<.49
  const intensity=safe?0:Math.min(1,stir+pressure*.8+(foldingNow?.5:0))
  const anchor=trace?{x:origin.x,z:origin.y}:boss
  const width=1.65+.16*pages+intensity*2.7
  const shade=leftTrace?ease(s.age,.49,.79):1
  soil.center.set(anchor.x,anchor.z,width,trace?(1-ease(s.age,0,.49))*.87:shade*(1-fade)*(.33+.56*intensity))
  soil.ripple.set(intensity,clock*2.25)
  const impact=allow?shock*ease(1-shock,0,.29):0
  const twist=pressure*(lit?.32:1)
  edge.weight.set(side,twist,impact,clock*2.15)
  edge.mesh.visible=twist+impact>.008
  zoom(1+.021*impact+.0075*twist*(.74+.26*Math.cos(clock*3)))
  shock=Math.max(0,shock-dt*1.34);stir=Math.max(0,stir-dt*1.73)
  return quiet
 }
 return {update,silence,dispose}
}
