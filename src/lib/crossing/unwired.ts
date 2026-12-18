import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Reach} from './forest-space'
import type {NightmareFrame} from './forest-hunt'

const {sin,cos,atan2,PI}=Math
const {clamp,smoothstep,damp}=T.MathUtils
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
type Load={model:T.Group,maps:T.Texture[]}
export async function fetchSkin(base:string,high:boolean):Promise<Load>{
 const path=base+'crossing/night/unwired'+(high?'':'-lite')
 const load=new GLTFLoader(),loader=new T.TextureLoader()
 const [{scene:model},maps]=await Promise.all([
  load.loadAsync(path+'.glb').catch(()=>load.loadAsync(base+'crossing/night/unwired'+(high?'-lite':'')+'.glb')),
  Promise.all(['dermis','grain','pores'].map(name=>loader.loadAsync(base+'crossing/night/'+name+(high?'':'-lite')+'.webp').catch(()=>null)))
 ])
 if(maps.some(t=>!t)){maps.forEach(t=>t?.dispose());return {model,maps:[]}}
 for(const t of maps)if(t){t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2}
 maps[0]!.colorSpace=T.SRGBColorSpace
 return {model,maps:maps as T.Texture[]}
}

// Taper the fibre tips in the bind pose. Secondary movement has a longer lag
// farther from the root, never displacing the points embedded under the skin.
function strands(anchor:T.Bone,high:boolean,scalp:boolean){
 let seed=scalp?521:183
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const n=(high?54:25)+(scalp?8:0),steps=high?18:12,sides=high?5:3
 const g=new T.BufferGeometry(),v:number[]=[],indices:number[]=[],colors:number[]=[],weights:number[]=[]
 const dir=vec(),width=vec(),depth=vec(),p=vec(),up=vec(1,0,0)
 for(let i=0;i<n;i++){
  const sign=i%2?1:-1,k=rand(),curl=rand(),len=.23+rand()*.63,base=v.length/3,lit=i%11===8
  const side=i%4===0
  function strand(t:number){
   const b=sin(t*PI),wave=sin(5*t+i*.55)
   return scalp?
    vec(sign*(.065+.066*k+(.022+.065*k)*b+.025*t*wave),.23+.055*curl+.066*b-t*t*len,-.04+.095*curl-(side?-.154:.29)*t+.038*t*wave):
    vec(sign*(.054+.17*k+(.125+.16*k)*b+.15*curl*t),.226+.093*curl+b*(.04+curl*.2)-t*t*len,-.065-.1*b-.16*k*t+.04*t*wave)
  }
  for(let j=0;j<=steps;j++){
   const f=j/steps,m=strand(f)
   dir.subVectors(strand(f+.003),strand(f-.003)).normalize()
   width.crossVectors(dir,up).normalize();depth.crossVectors(dir,width)
   const r=(.003+curl**3*(scalp?.008:.017))*(1-f**1.25*.977)*(1+.12*sin(35*f+i))
   for(let a=0;a<sides;a++){
    const angle=2*PI*a/sides
    p.copy(m).addScaledVector(width,r*cos(angle)).addScaledVector(depth,r*sin(angle))
    v.push(p.x,p.y,p.z);weights.push(f*f)
    const glint=lit&&j===steps-3
    colors.push(...(glint?[.26,.34,.31]:[.017+.014*k,.019+.01*k,.019+.012*k]))
    if(j){
     const u=base+j*sides+a,w=base+j*sides+(a+1)%sides
     indices.push(u-sides,w-sides,u,u,w-sides,w)
    }
   }
  }
 }
 const pos=new T.Float32BufferAttribute(v,3)
 pos.setUsage(T.DynamicDrawUsage)
 g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 g.boundingSphere=new T.Sphere(vec(),2.1)
 const material=new T.MeshStandardMaterial({vertexColors:true,alphaHash:true,metalness:.25,roughness:.36,side:T.DoubleSide})
 const fringe=new T.Mesh(g,material);anchor.add(fringe);fringe.name=scalp?'Occipital fibres':'Scapular fibres'
 let tick=-1
 return (time:number,bias:number,growth:number,cut:number,far:boolean,drift:number)=>{
  if(tick>0&&time-tick<(far?.125:high?.025:.051)&&!cut&&material.opacity===1)return
  tick=time
  material.opacity=1-cut
  for(let i=0;i<n;i++){
   const flow=time*(1.79+.21*sin(i*.36))
   const lateral=drift*.094*sin(flow+i)+bias,displace=drift*.044*cos(flow*1.35+.44*i)
   const sign=i%2?1:-1
   for(let j=1;j<=steps;j++){
    const start=(i*(steps+1)+j)*sides,q=weights[start],wave=sin(j*.32-flow+i)*.047*drift
    for(let k=start;k<start+sides;k++)
     pos.setXYZ(k,v[k*3]+q*(lateral+sign*growth*.18+wave),v[k*3+1]+q*(displace+growth*(scalp?.16:.53)+cut*.42),v[k*3+2]+q*(wave-.15*growth))
   }
  }
  pos.needsUpdate=true
 }
}

export function unwired(root:T.Group,glow:T.Texture,high:boolean,mild:boolean,asset:Load){
 const body=new T.Group(),{model,maps}=asset
 body.name='The Unwired';root.add(body);body.add(model)
 const bones:Record<string,T.Bone>={}
 let mesh!:T.SkinnedMesh
 model.traverse(o=>{
  if(o instanceof T.Bone)bones[o.name]=o
  if(o instanceof T.SkinnedMesh)mesh=o
 })
 const {hips,lumbar,thorax,throat,skull}=bones
 const [map,normalMap,orm]=maps
 const skin=new T.MeshStandardMaterial({
  vertexColors:true,color:0xb8c3c4,roughness:maps.length?1:.59,map:map??null,normalMap:normalMap??null,
  normalScale:new T.Vector2(.53,.53),roughnessMap:orm??null,aoMap:orm??null,aoMapIntensity:.91,alphaHash:true
 })
 // Backlit skin and compressed highlights in the centre of the torch.
 const dissolve={value:0}
 skin.onBeforeCompile=s=>{
  s.uniforms.sever=dissolve
  s.fragmentShader='uniform float sever;\n'+s.fragmentShader.replace('#include <alphahash_fragment>',`
   if(sever>0.){
    float fray = fract(sin(dot(floor(vViewPosition*73.),vec3(19.21,17.32,3.98)))*157.291);
    if(fray < sever) discard;
   }
  `).replace('#include <opaque_fragment>',`
   float rim = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   // Grazing light separates the cold outer shell from bare warm fibres.
   outgoingLight += rim * diffuseColor.rgb * mix(vec3(.24,.105,.068),vec3(.105,.205,.29),smoothstep(.06,.22,diffuseColor.g));
   float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
   outgoingLight *= .94/(1.+.92*peak);
   #include <opaque_fragment>
  `)
 }
 if(!Array.isArray(mesh.material))mesh.material.dispose()
 mesh.material=skin;mesh.castShadow=true;mesh.receiveShadow=high
 mesh.boundingSphere=new T.Sphere(vec(0,1.48,0),2.71)
 const hair=strands(skull,high,true),fringe=strands(thorax,high,false)
 const feet=['L','R'].map((tag,i)=>{
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glow,color:0x000000,transparent:true,opacity:.43,depthWrite:false}))
  shadow.rotation.x=-PI/2;shadow.scale.set(.73,1.02,1);body.add(shadow)
  const foot=bones['foot'+tag],knee=bones['tibia'+tag]
  const a=knee.position,b=foot.position
  return {tag,s:i?1:-1,foot,leg:bones['femur'+tag],knee,shadow,plant:vec(),lift:vec(),target:vec(),progress:1,ready:false,
   upper:Math.hypot(a.y,a.z),lower:Math.hypot(b.y,b.z),offset:a.x+b.x,
   thighRest:-atan2(a.z,-a.y),shinRest:-atan2(b.z,-b.y),grip:0,carry:0}
 })
 const last=vec(),tip=vec(),goal=vec()
 const pelvisInverse=new T.Quaternion(),ankle=new T.Quaternion(),toe=new T.Euler(0,0,0,'YXZ')
 let previousYaw=0,turn=0,drive=0,weight=0,gasp=0,drag=0,glance=0
 let clock=0,gait=0,breath=0,crouch=0,climb=0,jerk=0,freeze=0,tilt=0,lean=0,alert=0,plant=0
 function pose(dt:number,h:number,moving:boolean,attack:number,tension:number,running:boolean,still:boolean,d:number,
     floor?:(x:number,z:number)=>number,road=false,eye?:T.Vector3,beam=false,spent=false,limit?:Reach,state?:Pick<NightmareFrame,'climb'|'dissolve'|'mode'> & Partial<Pick<NightmareFrame,'tree'>>,pages=0,reduced=false){
  if(dt<=0)return
  const scale=h/3,fade=state?.dissolve??0
  body.scale.setScalar(scale)
  const mode=state?.mode
  const delta=last.distanceTo(body.position),reset=delta>.64*h
  last.copy(body.position)
  const step=reset?0:delta/scale
  const calm=mild||reduced
  freeze=damp(freeze,mode==='freeze'||mode==='observe'||still&&spent?1:0,6,dt)
  clock+=dt*(1-smoothstep(freeze,.55,.985))
  breath+=dt*(1.79+.41*sin(clock*1.14)+tension*1.7)*(1-.91*freeze)
  const inhale=sin(breath+.13*sin(3*breath))
  gait+=step*4.68
  const crawl=running&&pages>=3||mode==='hide'||mode==='stalk'&&pages>=5
  crouch=damp(crouch,crawl?.92:attack*.82+tension*.27,6,dt)
  climb=damp(climb,state?.climb??0,7,dt)
  jerk=calm?0:sin(clock*61)*smoothstep(sin(clock*2.89+.51*sin(clock*4)),.956,1)*.067
  const phase=gait,drift=calm?.22:1
  const yaw=body.rotation.y-previousYaw
  previousYaw=body.rotation.y
  if(reset){turn=drag=weight=drive=0;for(const k of feet)k.grip=k.carry=0}
  turn=damp(turn,reset?0:drift*clamp(atan2(sin(yaw),cos(yaw))/(dt*4),-1,1),8,dt)
  drive=damp(drive,moving?clamp(step/dt*.59,.54,1.08):0,10,dt)
  const walk=drive*(1-freeze)
  // Transfer weight over the opposite planted foot. Footfalls drive the
  // shoulders and wrists rather than resetting every time AI changes state.
  weight=damp(weight,drift*(sin(PI*feet[0].progress)-sin(PI*feet[1].progress)),15,dt)
  const scan=mode==='search'||mode==='observe'
  const notice=sin(clock*1.83+.67*sin(clock*.93))+.29*sin(clock*.77)
  glance=damp(glance,scan&&!beam?drift*clamp(notice*2.7,-1,1):0,9,dt)
  const co=cos(body.rotation.y),si=sin(body.rotation.y)
  const aim=eye?atan2(eye.x-body.position.x,eye.z-body.position.z)-body.rotation.y:0
  const track=clamp(atan2(sin(aim),cos(aim)),-1.05,1.05)
  const tiltTo=mode==='observe'||mode==='search'?.48:.086*sin(clock*.81)
  tilt=damp(tilt,tiltTo,1.45,dt)
  alert=damp(alert,beam?.94:0,4.2,dt)
  lean=damp(lean,track,6,dt)
  model.visible=fade<.995
  dissolve.value=fade;mesh.castShadow=fade<.14
  const change=smoothstep(pages,5.7,7)
  const lift=climb*Math.min(1.7,(state?.tree?.height??h*2)/scale*.5)
  const sag=.044+.055*walk+.39*crouch+.035*sin(2*gait)*walk
  hips.position.set(.024*sin(phase)*walk+.061*weight,1.51-sag+lift,-.066*crouch)
  hips.rotation.set(.08*crouch,.12*sin(phase)*walk-.082*turn,.034*sin(phase)*walk+.041*weight)
  lumbar.rotation.set(.13+.44*crouch+.22*attack+.112*tension+.012*inhale,.075*sin(clock*.51)-.082*turn,-.074+.065*cos(phase)*walk-.084*weight)
  thorax.rotation.set(.18+.58*crouch+.27*attack+.17*change,.22*lean-.162*sin(phase)*walk-.106*drift*attack,.098-.15*change+.014*inhale+.057*turn)
  thorax.scale.set(1+.018*inhale+.155*change,1+.012*inhale,1+.038*inhale)
  throat.rotation.set(.12-.52*crouch-.18*change,.24*lean+.09*alert+.096*turn,-.16+tilt*.46)
  skull.rotation.set(-.19-.5*crouch-.32*attack+clamp((h*.86-1.6)/Math.max(d,2),0,.46)+jerk+.042*inhale,
   .53*lean+jerk+.218*glance+.092*turn,tilt-.084-.15*alert+jerk-.081*glance)
  const mouth=clamp(.14+.068*inhale+.52*attack+.28*tension+.26*alert+(mode==='coil'?.18:0),0,1)
  gasp=damp(gasp,mouth,mouth>gasp?19:6,dt)
  if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=gasp*(mild?.28:1)
  const reach=clamp((d-.58)/scale,0,1.7)
  if(attack>.2&&reach<1.33)hips.position.z-=attack*(1.33-reach)*.65
  pelvisInverse.copy(hips.quaternion).invert()
  for(const [index,k] of feet.entries()){
   const {s,tag,shadow}=k
   const x=.191*s,z=-.052+.072*s
   const stride=clamp(step/dt*.188,.13,.5)
   const desired=moving?stride:0
   goal.set(body.position.x+(co*x+si*(z+desired))*scale,0,body.position.z+(-si*x+co*(z+desired))*scale)
   if(limit){
    const dx=goal.x-body.position.x,dz=goal.z-body.position.z
    const ratio=limit(dx,dz,.064*h)
    goal.x=body.position.x+dx*ratio;goal.z=body.position.z+dz*ratio
   }
   if(!k.ready||reset){k.plant.copy(goal);k.target.copy(goal);k.ready=true;k.progress=1}
   const error=Math.hypot(goal.x-k.plant.x,goal.z-k.plant.z)/scale
   if(k.progress>=1&&error>(moving?.34:.105)&&(plant===index||error>.62||!moving)&&feet[1-index].progress>=1){
    k.lift.copy(k.plant);k.target.copy(goal);k.progress=0;plant=1-index
   }
   k.progress=Math.min(1,k.progress+dt/(running?.143:.224))
   if(k.progress<1)k.plant.lerpVectors(k.lift,k.target,smoothstep(k.progress,0,1))
   else if(k.lift.lengthSq())k.plant.copy(k.target)
   const dx=k.plant.x-body.position.x,dz=k.plant.z-body.position.z
   const ground=road||!floor?0:(floor(k.plant.x,k.plant.z)-body.position.y)/scale
   tip.set((dx*co-dz*si)/scale,ground+.128+sin(k.progress*PI)*(.155+.125*crouch),(dz*co+dx*si)/scale)
   shadow.position.set(tip.x,ground+.012,tip.z)
   shadow.material.opacity=.52*(1-fade)*(1-climb)*(1-.92*sin(k.progress*PI))
   if(climb>.001)tip.lerp(goal.set(.21*s,lift+.56+.22*s*sin(clock*3.1),.29),climb)
   // Solve in pelvis space using the GLB's non-collinear bind axes. First
   // align the limb plane with the ankle, then bend in that plane.
   tip.sub(hips.position).applyQuaternion(pelvisInverse).sub(k.leg.position)
   const side=clamp(atan2(tip.x,-tip.y)-Math.asin(clamp(k.offset/Math.max(.1,Math.hypot(tip.x,tip.y)),-1,1)),-.43,.43)
   const down=tip.x*sin(side)-tip.y*cos(side)
   const a=k.upper,b=k.lower,len=clamp(Math.hypot(down,tip.z),.14,a+b)
   const hipAngle=Math.acos(clamp((len*len+a*a-b*b)/(2*len*a),-1,1))
   const kneeAngle=Math.acos(clamp((len*len-a*a-b*b)/(2*a*b),-1,1))
   k.leg.rotation.set(-atan2(tip.z,down)-hipAngle-k.thighRest,0,side,'ZXY')
   k.knee.rotation.x=kneeAngle+k.thighRest-k.shinRest
   // During contact cancel all inherited rotation. Roll off the toe, then
   // lift it for the landing. The shadow is still at the original target.
   toe.set(.23*sin(2*PI*k.progress)*drift+.31*climb,.064*s,0)
   k.foot.quaternion.copy(hips.quaternion).multiply(k.leg.quaternion).multiply(k.knee.quaternion).invert().multiply(ankle.setFromEuler(toe))
   const swing=sin(phase+.6)*s*walk+.26*weight
   const grip=attack*(s===1?1:.59)
   k.grip=damp(k.grip,grip,grip>k.grip?24:7,dt)
   k.carry=damp(k.carry,swing+.64*turn*s,9,dt)
   const trail=drift*(k.carry-swing),reachArm=Math.max(grip,k.grip)
   bones['arm'+tag].rotation.set(-.39+.29*swing-1.32*reachArm-.29*change-climb*(1.79+.32*s*sin(clock*3.1))-.5*crouch,
    -.16*s+.12*inhale-.14*turn,s*(.066+.23*tension+.32*change+.17*crouch+.1*trail))
   bones['ulna'+tag].rotation.set(-.22-.38*tension-.32*k.carry-.64*climb-.32*crouch,.11*s+.15*trail,.07*s)
   bones['palm'+tag].rotation.set(.3-.52*k.grip+.18*cos(breath+s)+.28*trail,-.24*s,s*.16-.086*trail)
   for(let digit=0;digit<5;digit++){
    const name='digit'+tag+digit
    const thumb=digit===0
    const curl=(.22+.19*sin(clock*1.6+s+digit*.6)+.49*tension-.23*grip+.09*s+.062*digit*k.grip)*(thumb?.52:1)
    bones[name].rotation.set(curl,thumb?s*(.36+.32*k.grip):0,(digit-2)*s*(.026+.071*attack))
    bones[name+'b'].rotation.x=.12+curl*.94+jerk
   }
  }
  drag=damp(drag,-.052*lean-.028*walk*cos(phase)-.126*turn-.052*glance,5.4,dt)
  hair(clock,drag,change,fade,d>16,drift);fringe(clock,drag*.71,change,fade,d>16,drift)
 }
 return {body,pose,comfort:(v:boolean)=>{mild=v}}
}
