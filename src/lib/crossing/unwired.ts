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
 return (time:number,bias:number,growth:number,cut:number,far:boolean)=>{
  if(tick>0&&time-tick<(far?.125:high?.025:.051)&&!cut)return
  tick=time
  material.opacity=1-cut
  for(let i=0;i<n;i++){
   const lateral=.094*sin(2*time+i)+bias,displace=.044*cos(time*2.7+.44*i)
   const sign=i%2?1:-1
   for(let j=1;j<=steps;j++){
    const start=(i*(steps+1)+j)*sides,q=weights[start],wave=sin(j*.32-time*2.1+i)*.047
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
   float fray = fract(sin(dot(floor(vViewPosition*73.),vec3(19.21,17.32,3.98)))*157.291);
   if(sever>0. && fray < sever) discard;
  `).replace('#include <opaque_fragment>',`
   float rim = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight += rim * diffuseColor.rgb * vec3(.24,.105,.068);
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
  return {tag,s:i?1:-1,foot:bones['foot'+tag],leg:bones['femur'+tag],knee:bones['tibia'+tag],shadow,plant:vec(),lift:vec(),target:vec(),progress:1,ready:false}
 })
 const last=vec(),tip=vec(),goal=vec()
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
  const phase=gait,walk=moving?1:0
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
  hips.position.set(.03*sin(phase)*walk,1.51-sag+lift,-.066*crouch)
  hips.rotation.set(.08*crouch,.12*sin(phase)*walk,.034*sin(phase)*walk)
  lumbar.rotation.set(.13+.44*crouch+.22*attack+.112*tension+.012*inhale,.075*sin(clock*.51),-.074+.065*cos(phase)*walk)
  thorax.rotation.set(.18+.58*crouch+.27*attack+.17*change,.22*lean-.162*sin(phase)*walk,.098-.15*change+.014*inhale)
  thorax.scale.set(1+.018*inhale+.155*change,1+.012*inhale,1+.038*inhale)
  throat.rotation.set(.12-.52*crouch-.18*change,.24*lean+.09*alert,-.16+tilt*.46)
  skull.rotation.set(-.19-.5*crouch-.32*attack+clamp((h*.86-1.6)/Math.max(d,2),0,.46)+jerk+.042*inhale,.53*lean+jerk,tilt-.084-.15*alert+jerk)
  if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=clamp((.14+.068*inhale+.52*attack+.28*tension+.26*alert)*(mild?.28:1),0,1)
  const reach=clamp((d-.58)/scale,0,1.7)
  if(attack>.2&&reach<1.33)hips.position.z-=attack*(1.33-reach)*.65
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
   // Two-link sagittal solve, with a separate hip abduction correction.
   const dy=hips.position.y-tip.y,fore=tip.z-hips.position.z-.004
   const angle=Math.acos(clamp(Math.hypot(dy,fore)/1.403,.1,1))
   const thigh=-atan2(fore,dy)-angle+.073,bend=angle*2-.218
   k.leg.rotation.set(thigh,-s*.042,clamp((tip.x-.117*s)/1.35,-.34,.34))
   k.knee.rotation.x=bend;k.foot.rotation.x=-thigh-bend-.08*crouch
   const swing=sin(phase+.6)*s*walk
   const grip=attack*(s===1?1:.59)
   bones['arm'+tag].rotation.set(-.39+.29*swing-1.32*grip-.29*change-climb*(1.79+.32*s*sin(clock*3.1))-.5*crouch,-.16*s+.12*inhale,s*(.066+.23*tension+.32*change+.17*crouch))
   bones['ulna'+tag].rotation.set(-.22-.38*tension-.32*swing-.64*climb-.32*crouch,.11*s,.07*s)
   bones['palm'+tag].rotation.set(.3-.52*grip+.18*cos(breath+s),-.24*s,s*.16)
   for(let digit=0;digit<5;digit++){
    const name='digit'+tag+digit
    const curl=.22+.19*sin(clock*1.6+s+digit*.6)+.49*tension-.23*grip+.09*s
    bones[name].rotation.set(curl,0,(digit-2)*s*(.026+.071*attack))
    bones[name+'b'].rotation.x=.12+curl*.94+jerk
   }
  }
  const lag=-.052*lean-.028*walk*cos(phase)
  hair(clock,lag,change,fade,d>16);fringe(clock,lag,change,fade,d>16)
 }
 return {body,pose,comfort:(v:boolean)=>{mild=v}}
}
