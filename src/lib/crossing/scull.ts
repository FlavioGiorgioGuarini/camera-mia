import * as T from 'three'
import {level,noise} from './ocean.ts'
import type {World} from './api'

// Capillary fronts ride the moving surface. A dark inner trough, a broken
// sky reflection and two trailing crests, without a second layer of hull foam.
const rippleFragment=noise+`
varying vec4 pulse;
varying vec2 worldXZ;
void main(){
 vec2 p=pulse.xy;
 float r=length(p);
 float aa=min(.031,.5*fwidth(r));
 if(r>pulse.z+.068) discard;
 float crest=r-pulse.z;
 float chop=n(worldXZ*20.3);
 crest+=.019*(chop-.5)+.011*sin(p.x*24.+p.y*17.);
 float width=.009+aa+.016*r;
 vec2 dir=p/max(.002,r);
 float gleam=dot(dir,vec2(.4,.91));
 float lobe=.33+.67*abs(gleam);
 float front=1.-smoothstep(.0,width,abs(crest));
 float back=1.-smoothstep(.0,width*1.35,abs(crest+.033));
 float falloff=smoothstep(-.19,-.048,crest)*(1.-smoothstep(-.03,.0,crest));
 float trail=(.5+.5*cos(98.*crest))*falloff;
 float light=front+.48*trail;
 vec3 rim=mix(vec3(.29,.61,.72),vec3(.99,.78,.51),pow(max(.0,gleam),7.));
 vec3 c=mix(vec3(.004,.038,.061),rim,light);
 float fade=pulse.w*lobe*(.42+.58*chop)*smoothstep(.0,.046,r);
 gl_FragColor=vec4(c,fade*(.77*light+.44*back));
}`

// View-aligned droplets stretch in the projected direction of their velocity.
// The darker core and sunlit lip remain readable against a bright horizon.
const dropVertex=`
attribute vec4 centre;
attribute vec4 motion;
varying vec2 point;
varying float opacity;
void main(){
 vec4 v=modelViewMatrix*vec4(centre.xyz,1.);
 vec3 speed=mat3(modelViewMatrix)*motion.xyz;
 vec2 flow=speed.xy+speed.z*v.xy/max(.1,-v.z);
 float s=length(flow);
 vec2 axis=s>.001?flow/s:vec2(0.,1.);
 vec2 across=vec2(axis.y,-axis.x);
 v.xy+=across*position.x*centre.w+axis*position.y*(centre.w+.0037*s);
 point=position.xy;opacity=motion.w;
 gl_Position=projectionMatrix*v;
}`
const dropFragment=`
varying vec2 point;
varying float opacity;
void main(){
 float r=dot(point,point);
 float edge=1.-smoothstep(.55,1.,r);
 float rim=smoothstep(.03,.61,r);
 float glint=max(0.,1.-length(point-vec2(-.27,.39))*2.);
 vec3 c=mix(vec3(.06,.22,.29),vec3(.65,.86,.92),rim)+vec3(1.,.75,.41)*glint;
 gl_FragColor=vec4(c,opacity*edge*(.55+.45*rim));
}`

function wash(w:World){
 const bus=w.audio
 if(!bus)return
 const {ctx,noise,fx}=bus
 const pan=ctx.createStereoPanner(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
 filter.type='lowpass';filter.Q.value=.7
 gain.gain.value=0;filter.connect(gain).connect(pan).connect(fx)
 const bearing=new T.Vector3(),right=new T.Vector3()
 let voice:AudioBufferSourceNode|undefined
 function stop(){
  if(!voice)return
  voice.onended=null;voice.stop();voice.disconnect();voice=undefined
  gain.gain.cancelScheduledValues(ctx.currentTime)
  filter.frequency.cancelScheduledValues(ctx.currentTime)
 }
 function play(where:T.Vector3,strength:number,release:boolean,seed:number){
  if(ctx.state!=='running'||voice)return
  const now=ctx.currentTime,span=release?.36:.61
  bearing.copy(where).sub(w.camera.position)
  const distance=Math.max(1,bearing.length())
  right.set(1,0,0).applyQuaternion(w.camera.quaternion)
  pan.pan.value=.87*bearing.dot(right)/distance
  const amp=(release?.046:.085)*strength*Math.min(1,3.3/distance)
  // Air escapes at the catch, finer grains trickle off the lifting blade.
  filter.frequency.setValueAtTime((release?2400:1250)*(1+.23*seed),now)
  filter.frequency.exponentialRampToValueAtTime(release?860:290,now+span)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(amp,now+.017)
  gain.gain.exponentialRampToValueAtTime(.32*amp,now+span*.23)
  gain.gain.linearRampToValueAtTime(.53*amp,now+span*.35)
  gain.gain.exponentialRampToValueAtTime(.00001,now+span)
  const src=ctx.createBufferSource()
  src.buffer=noise;src.connect(filter);voice=src
  src.onended=()=>{src.disconnect();voice=undefined}
  src.start(now,seed*Math.max(0,noise.duration-span),span)
 }
 return {play,stop,dispose(){stop();filter.disconnect();gain.disconnect();pan.disconnect()}}
}

export function oarWake(w:World){
 const high=w.high,sound=wash(w)
 const rings=Array.from({length:high?7:5},()=>({x:0,z:0,start:-10,life:1,energy:0}))
 const drops=Array.from({length:high?64:26},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,start:-10}))
 // Match the sea's grid spacing, diagonal and radial stretch. At the end
 // of the stroke the surface patch is released before the breaker arrives.
 const step=90/(high?450:242),side=high?8:5,count=(side+1)**2*rings.length
 const attr=(n:number,d:number)=>new T.BufferAttribute(new Float32Array(n*d),d).setUsage(T.DynamicDrawUsage)
 const pos=attr(count,3),pulse=attr(count,4),grid=new T.BufferGeometry(),indices:number[]=[]
 grid.setAttribute('position',pos);grid.setAttribute('pulseData',pulse)
 for(let i=0;i<rings.length;i++)for(let z=0;z<side;z++)for(let x=0;x<side;x++){
  const a=i*(side+1)**2+z*(side+1)+x,b=a+side+1
  indices.push(a,b,a+1,b,b+1,a+1)
 }
 grid.setIndex(indices)
 const water=new T.Mesh(grid,new T.ShaderMaterial({transparent:true,depthWrite:false,fragmentShader:rippleFragment,
  vertexShader:`attribute vec4 pulseData;varying vec4 pulse;varying vec2 worldXZ;
   void main(){pulse=pulseData;worldXZ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}))
 const mist=new T.InstancedBufferGeometry()
 mist.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 mist.setIndex([0,1,2,0,2,3])
 const data=()=>new T.InstancedBufferAttribute(new Float32Array(drops.length*4),4).setUsage(T.DynamicDrawUsage)
 const centre=data(),motion=data()
 mist.setAttribute('centre',centre);mist.setAttribute('motion',motion)
 const spray=new T.Mesh(mist,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:dropVertex,fragmentShader:dropFragment}))
 for(const obj of [water,spray]){obj.frustumCulled=false;obj.visible=false;w.scene.add(obj)}
 water.renderOrder=1;spray.renderOrder=2
 let seed=807,ring=0,drop=0
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function ripple(x:number,z:number,t:number,energy:number,life:number){
  const q=rings[ring++%rings.length]
  q.x=x;q.z=z;q.start=t;q.energy=energy;q.life=life
 }
 function draw(t:number,fade:number){
  let vertices=0,faces=0
  for(const q of rings){
   const age=t-q.start,u=age/q.life
   if(u<0||u>=1)continue
   const spread=.034+age*(.72-.24*u)
   const strength=q.energy*(1-u*u)*fade
   const baseX=Math.round(q.x/step-side*.5),baseZ=Math.round(q.z/step-side*.5)
   for(let j=0;j<=side;j++)for(let i=0;i<=side;i++){
    const a=step*(baseX+i),b=step*(baseZ+j),k=1+(a*a+b*b)*.00176,x=a*k,z=b*k
    pos.setXYZ(vertices,x,level(x,z,t)+.002,z)
    pulse.setXYZW(vertices++,x-q.x,z-q.z,spread,strength)
   }
   faces+=side*side*6
  }
  water.visible=faces>0
  if(faces){grid.setDrawRange(0,faces);pos.needsUpdate=pulse.needsUpdate=true}
  let n=0
  for(const d of drops){
   const age=t-d.start
   if(age<0||age>.62)continue
   if(w.reduced){d.start=-10;continue}
   const x=d.x+d.vx*age,z=d.z+d.vz*age,y=d.y+age*(d.vy-4.905*age)
   const height=y-level(x,z,t)
   if(height<0){
    d.start=-10
    if(d.r>.0079&&age>.095)ripple(x,z,t,.34,.29)
    continue
   }
   centre.setXYZW(n,x,y,z,d.r)
   motion.setXYZW(n++,d.vx,d.vy-9.81*age,d.vz,fade*Math.min(1,height*45,(.62-age)*12))
  }
  spray.visible=n>0
  if(n){mist.instanceCount=n;centre.needsUpdate=motion.needsUpdate=true}
 }
 const hit=new T.Vector3(),prev=new T.Vector3(),last=new T.Vector3()
 let then=-1,previousGap=0,stamp=-1,accent=-1,disposed=false
 function reset(){
  for(const q of rings)q.start=-10
  for(const d of drops)d.start=-10
  stamp=accent=-1;sound?.stop()
 }
 function tick(t:number,dt:number,blade:T.Vector3,heel:T.Vector3){
  if(disposed)return
  if(t>=68){
   if(then<68){reset();water.visible=spray.visible=false}
   then=t;return
  }
  const gap=blade.y-level(blade.x,blade.z,t)
  const elapsed=t-then
  if(then<0||elapsed<0||elapsed>.15){
   reset();prev.copy(blade);previousGap=gap;then=t
   water.visible=spray.visible=false;return
  }
  if(dt<=0||elapsed===0)return
  const fade=1-T.MathUtils.smoothstep(t,65,68)
  const dx=(blade.x-prev.x)/elapsed,dz=(blade.z-prev.z)/elapsed
  const speed=Math.hypot(dx,dz),vertical=Math.abs(gap-previousGap)/elapsed
  const catchBlade=gap<=0&&previousGap>0,release=gap>0&&previousGap<=0
  const crossing=catchBlade||release
  const straddles=gap<=0&&heel.y>=level(heel.x,heel.z,t)
  if(straddles||crossing){
   // During a stroke the contact point slides along the blade, often
   // several decimetres inboard of the tip. Intersect the actual segment.
   if(straddles){
    let lo=0,hi=1
    for(let i=0;i<7;i++){
     const a=(lo+hi)*.5
     hit.lerpVectors(blade,heel,a)
     if(hit.y<level(hit.x,hit.z,t))lo=a
     else hi=a
    }
   }else hit.lerpVectors(prev,blade,previousGap/(previousGap-gap))
   hit.y=level(hit.x,hit.z,t)
   const strong=crossing&&t-accent>.28
   const pull=t-stamp>(w.reduced?.45:high?.205:.28)&&speed>.12&&hit.distanceToSquared(last)>.008
   if(strong||pull){
    const power=Math.min(1,.38+.74*vertical+.24*speed)
    const strength=power*(strong?release?.76:1:.55)
    ripple(hit.x,hit.z,t,strength*(w.reduced?.53:1),w.reduced?.63:strong?1.08:.76)
    if(strong){
     sound?.play(hit,power*fade*(w.reduced?.68:1),release,rand())
     accent=t
    }
    const density=strong?(high?25:11):(high?6:3)
    const size=w.reduced?0:Math.ceil(density*power)
    for(let i=0;i<size;i++){
     const d=drops[drop++%drops.length],a=rand()*Math.PI*2
     const x=Math.cos(a),z=Math.sin(a),s=(.18+.82*rand())*strength
     d.x=hit.x+.034*x;d.z=hit.z+.034*z;d.y=level(d.x,d.z,t)+.009
     d.vx=x*s+dx*.44;d.vz=z*s+dz*.44
     d.vy=.39+strength*(.28+1.49*rand())
     d.r=.0027+.0047*rand()+(i===0&&strong?.0035:0);d.start=t
    }
    stamp=t;last.copy(hit)
   }
  }
  prev.copy(blade);previousGap=gap;then=t
  draw(t,fade)
 }
 function dispose(){
  if(disposed)return
  disposed=true;sound?.dispose()
  for(const obj of [water,spray]){obj.removeFromParent();obj.geometry.dispose();obj.material.dispose()}
 }
 return {tick,dispose}
}
