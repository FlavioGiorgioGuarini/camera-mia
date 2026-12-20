import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mutations} from './forest-mutations.ts'
import {sceneAsset} from './scene-fetch.ts'
import type {Reach} from './forest-space'
import type {NightmareFrame} from './forest-hunt'

const {sin,cos,atan2,PI}=Math
const {clamp,smoothstep,damp}=T.MathUtils
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
type Load={model:T.Group,maps:(T.Texture|null)[]}
type PoseState=Partial<Pick<NightmareFrame,'climb'|'dissolve'|'mode'|'tree'>> & {
 launch?:number;fall?:number;slam?:number;pounce?:number;rise?:number;glass?:boolean
}
export async function fetchSkin(base:string,high:boolean,signal?:AbortSignal):Promise<Load>{
 const folder=base+'crossing/night/',suffix=high?'':'-lite'
 const load=new GLTFLoader(),loader=new T.TextureLoader()
 // UVs are shared by both resolutions. A failed transfer must not
 // discard the other channels or upgrade a phone to the larger maps.
 async function channel(name:string){
  const file=folder+name
  const t=await sceneAsset(loader,file+suffix+'.webp',signal).catch(()=>
   high&&!signal?.aborted?loader.loadAsync(file+'-lite.webp').catch(()=>null):null)
  if(t){
   t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2
   if(name==='dermis')t.colorSpace=T.SRGBColorSpace
  }
  return t
 }
 const [{scene:model},maps]=await Promise.all([
  sceneAsset(load,folder+'unwired'+suffix+'.glb',signal).catch(()=>{
   signal?.throwIfAborted()
   return load.loadAsync(folder+'unwired'+(high?'-lite':'')+'.glb')
  }),
  Promise.all(['dermis','grain','pores'].map(channel))
 ])
 return {model,maps}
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
    vec(sign*((side?.115:.065)+.066*k+(.022+.065*k)*b+.025*t*wave),.23+.055*curl+.066*b-t*t*len,-.04+.095*curl-(side?-.154:.29)*t+.038*t*wave):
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
 g.setDrawRange(0,indices.length)
 const unfold=mutations(scalp,high,v,colors,indices)
 const pos=new T.Float32BufferAttribute(v,3)
 pos.setUsage(T.DynamicDrawUsage)
 g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 g.boundingSphere=new T.Sphere(vec(),2.1)
 const material=new T.MeshStandardMaterial({vertexColors:true,alphaHash:true,metalness:.25,roughness:.36,side:T.DoubleSide})
 const fringe=new T.Mesh(g,material);anchor.add(fringe);fringe.name=scalp?'Occipital fibres':'Scapular fibres'
 let tick=-1
 let lastForm=-1
 return (time:number,bias:number,growth:number,cut:number,far:boolean,drift:number,form:number,gape:number)=>{
  if(tick>0&&form===lastForm&&time-tick<(far?.125:high?.025:.051)&&!cut&&material.opacity===1)return
  tick=time
  if(form||lastForm>0)unfold(g,pos,form,time,drift,gape)
  lastForm=form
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

// Bind-space sockets from both editions of the GLB. The two curved patches
// sink beneath the existing orbital rims. The sculpt, lids and corneas move
// together even when the head bends around the torso or the body dissolves.
function corneas(skull:T.Bone,high:boolean,cut:{value:number},form:{value:number}){
 const points:number[]=[],field:number[]=[],index:number[]=[]
 const nx=high?16:10,ny=high?10:6
 for(const sign of [-1,1]){
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=2*i/nx-1,v=2*j/ny-1,x=.058*sign+.030*u
   const y=2.806-.075*x-.0025*sign+.021*v
   const z=.224-.019*u*u-.018*v*v-.008*sign*u
   points.push(x-.02,y-2.65,z-.105)
   field.push(u,v,sign)
   if(i&&j){
    const c=points.length/3-1,a=c-nx-2
    index.push(a,a+1,c,a,c,c-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('orbitField',new T.Float32BufferAttribute(field,3))
 g.setIndex(index);g.computeVertexNormals()
 const wet=new T.MeshStandardMaterial({roughness:.22,alphaHash:true})
 const state=new T.Vector4(),lids=new T.Vector2()
 wet.onBeforeCompile=s=>{
  s.uniforms.sever=cut
  s.uniforms.metamorphosis=form
  s.uniforms.ocular={value:state}
  s.uniforms.squeeze={value:lids}
  // The change in viewing direction is evaluated in skull space. It follows
  // the camera in close shots without solving world matrices again on the CPU.
  s.vertexShader='attribute vec3 orbitField; varying vec3 vOrbit; varying vec2 vLook;\n'+
   s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vOrbit=orbitField;
    vec3 witness=normalize(-mvPosition.xyz);
    vLook=vec2(dot(witness,normalize(modelViewMatrix[0].xyz)),dot(witness,normalize(modelViewMatrix[1].xyz)));
   `)
  s.fragmentShader=`
   uniform float sever;
   uniform float metamorphosis;
   uniform vec4 ocular;
   uniform vec2 squeeze;
   varying vec3 vOrbit;
   varying vec2 vLook;
   `+s.fragmentShader.replace('#include <alphahash_fragment>',fray).replace('#include <color_fragment>',`
    vec2 p=vOrbit.xy;
    float sideSign=vOrbit.z;
    float shut=mix(squeeze.x,squeeze.y,step(0.,sideSign));
    float aa=clamp(.65*length(fwidth(p)),.012,.21);
    float arch=max(0.,1.-1.57*p.x*p.x);
    float seam=.045*sideSign*p.x-.035;
    float opening=(.47+.113*ocular.z-.042*ocular.x)*(1.-shut)*arch;
    float edge=abs(p.y-seam)-opening;
    float aperture=(1.-smoothstep(-aa,aa,edge))*(1.-smoothstep(.62,.83,abs(p.x)))*(1.-shut);
    vec2 pupilAt=clamp(vLook*vec2(.34,.32),vec2(-.22,-.18),vec2(.22,.18));
    pupilAt+=vec2(.092*ocular.y-.019*sideSign,-.021+.025*sideSign);
    vec2 q=(p-pupilAt)*vec2(1.,.70);
    float r=length(q);
    float iris=1.-smoothstep(.28-aa*.6,.29+aa*.6,r);
    vec2 stretched=q*vec2(1.+.42*ocular.z,.9);
    float pupilSize=.173-.088*ocular.x;
    float pupil=1.-smoothstep(pupilSize-aa*.48,pupilSize+aa*.48,length(stretched));
    float stria=sin(atan(q.y,q.x+.00001)*17.+r*5.)*(1.-smoothstep(.018,.075,aa));
    float limbus=1.-smoothstep(.17,.30,r);
    vec3 shell=mix(vec3(.22,.125,.11),vec3(.63,.59,.44),arch);
    vec3 ring=mix(vec3(.046,.036,.03),vec3(.74,.59,.335),limbus*(.84+.13*stria));
    vec3 globus=mix(mix(shell,ring,iris),vec3(.004,.003,.003),pupil);
    float lip=1.-smoothstep(.016,.09+aa,abs(edge-.052));
    vec3 eyelid=mix(vec3(.020,.014,.013),vec3(.116,.061,.052),lip);
    diffuseColor.rgb=mix(eyelid,globus,aperture);
   `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=mix(.68,.182,aperture);
   `).replace('#include <opaque_fragment>',`
    // Small wet catchlight and muted retinal return. Both follow occlusion,
    // the opening of each eyelid, the torch and the scene's native fog.
    float flash=1.-smoothstep(.021,.071+aa,length(q-vec2(-.095,.084)+.054*vLook));
    float pool=.55+.65*ocular.x+.20*ocular.z;
    float returnLight=iris*(1.-pupil)*(.55+.45*limbus);
    vec3 sheen=vec3(.99,.88,.62)*(.35*returnLight+.115*arch*(1.-pupil))+vec3(.96,.95,.84)*flash;
    vec3 shine=mix(vec3(.20,.77,.69),vec3(1.,.23,.046),smoothstep(2.,3.,metamorphosis));
    shine=mix(shine,vec3(1.,.93,.74),smoothstep(3.,4.,metamorphosis));
    sheen+=shine*min(metamorphosis,1.)*(returnLight+.25*arch)*(1.-pupil);
    float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    outgoingLight=outgoingLight/(1.+1.18*peak)+sheen*aperture*pool*ocular.w;
    #include <opaque_fragment>
   `)
 }
 const eyes=new T.Mesh(g,wet);eyes.name='Lacrimal film';skull.add(eyes)
 return (time:number,alert:number,glance:number,change:number,calm:boolean,still:number,visible:number)=>{
  const t=(time+1.93)%6.73
  const blink=(v:number)=>smoothstep(v,0,.08)*(1-smoothstep(v,.09,.26))
  const rest=calm?0:(1-still)*(1-smoothstep(alert,.5,.95))
  lids.set(rest*blink(t),rest*blink(t-.034))
  state.set(alert,glance,change,(calm?.57:1)*visible)
 }
}
const fray=`
 if(sever>0.){
  float fibre=fract(sin(dot(floor(vViewPosition*73.),vec3(19.21,17.32,3.98)))*157.291);
  if(fibre<sever)discard;
 }
`

// One draw call for both rows of hooked teeth and the fibres stretched
// between them. The lips in sculpt-unwired.py are not centred or symmetric.
// Apply their exact Gasp displacement at each root in the skull's bind space.
function bite(skull:T.Bone,high:boolean,cut:{value:number}){
 const vertices:number[]=[],delta:number[]=[],colors:number[]=[],indices:number[]=[]
 const sides=high?7:4,steps=high?5:3
 const soft=(n:number)=>Math.exp(-n*n)
 function root(a:number){
  const x=.046*cos(a),v=2.69+.006*sin(45*x)-.16*Math.abs(x)+.035*sin(a)
  return {
   pos:vec(x-.02,v-.075*x-.003*sin(33*x)-2.65,.128+.006*sin(a)-.013*cos(a)**2),
   shift:vec(.12*x*soft((v-2.69)/.039),-.065*soft(x/.068)*clamp((2.699-v)*24,0,1),-.018*soft((v-2.64)/.062))
  }
 }
 function tube(a:number,b:number,length:number,radius:number,thread=false){
  const start=root(a),end=root(b),u=vec(),m=vec()
  for(let i=0;i<=steps;i++){
   const t=i/steps
   if(thread){
    u.lerpVectors(start.pos,end.pos,t);m.lerpVectors(start.shift,end.shift,t)
    u.x+=.003*sin(t*PI);u.z-=.022*sin(t*PI)
   }else{
    u.copy(start.pos);m.copy(start.shift)
    u.x-=length*cos(a)*t*.52;u.y-=length*sin(a)*t
    u.z+=.003*sin(t*PI)-.016*t*t
   }
   const r=radius*(thread?1-.69*sin(t*PI):1-.98*t**1.5)
   const enamel=thread?.13:.10+.51*smoothstep(t,0,.68)
   const base=vertices.length/3
   for(let j=0;j<sides;j++){
    const theta=j*PI*2/sides
    vertices.push(u.x+r*cos(theta),u.y,u.z+r*sin(theta))
    delta.push(m.x,m.y,m.z)
    colors.push(enamel,enamel*(.56+.31*t),enamel*(.43+.28*t))
    if(!i)continue
    const p=base+j,q=base+(j+1)%sides
    if(sin(a)>0)indices.push(p-sides,q-sides,p,p,q-sides,q)
    else indices.push(p-sides,p,q-sides,p,q,q-sides)
   }
  }
 }
 for(const sign of [-1,1]){
  for(let j=0;j<15;j++){
   const angle=sign*(PI*(j+.5)/15+.025*sin(3*j+sign))
   const fang=j===4||j===10
   tube(angle,angle,(fang?.038:.021)+.0055*sin(j*31.7+sign),fang?.005:.0039)
  }
 }
 for(const angle of [.32,.55,2.52,2.66])tube(angle,-angle+.083,0,.0013,true)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 geometry.morphAttributes.position=[new T.Float32BufferAttribute(delta,3)]
 geometry.morphTargetsRelative=true
 const enamel=new T.MeshStandardMaterial({roughness:.25,vertexColors:true,alphaHash:true,side:T.DoubleSide})
 enamel.onBeforeCompile=s=>{
  s.uniforms.sever=cut
  s.fragmentShader='uniform float sever;\n'+s.fragmentShader.replace('#include <alphahash_fragment>',fray)
   .replace('#include <opaque_fragment>',`
    float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    outgoingLight*=.73/(1.+1.47*peak);
    outgoingLight+=.065*diffuseColor.rgb;
    #include <opaque_fragment>
   `)
 }
 const teeth=new T.Mesh(geometry,enamel)
 teeth.name='Interlocking crowns'
 skull.add(teeth)
 return (gape:number,distance:number)=>{teeth.visible=distance<18;teeth.morphTargetInfluences![0]=gape}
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
  vertexColors:true,color:0xb8c3c4,roughness:orm?1:.59,map:map??null,normalMap:normalMap??null,
  normalScale:new T.Vector2(.53,.53),roughnessMap:orm??null,aoMap:orm??null,aoMapIntensity:.91,alphaHash:true
 })
 // Backlit skin and compressed highlights in the centre of the torch.
 const dissolve={value:0}
 skin.onBeforeCompile=s=>{
  s.uniforms.sever=dissolve
  s.vertexShader='varying vec3 vSuture; varying vec4 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   // Bind coordinates, so the sockets and lip stain deform with Gasp.
   float mx=abs(position.x),my=position.y+.075*position.x+.003*sin(position.x*33.);
   float front=smoothstep(.132,.205,position.z);
   float cranium=front*smoothstep(2.57,2.658,my)*(1.-smoothstep(2.885,2.969,my));
   float orbit=length(vec2((mx-.059)/.042,(my-2.807)/.031));
   float mouth=length(vec2(position.x/.051,(my-2.69-.006*sin(45.*position.x)+.16*mx)/.042));
   vFace=vec4(position.x,my-2.806,cranium,position.z);
   vSuture=cranium*vec3(smoothstep(.73,1.34,orbit)*smoothstep(.85,1.43,mouth),
    1.-smoothstep(.04,.31,abs(mouth-1.)),smoothstep(.46,.79,orbit)*(1.-smoothstep(.82,1.62,orbit)));
  `)
  s.fragmentShader='uniform float sever; varying vec3 vSuture; varying vec4 vFace;\n'+s.fragmentShader
   .replace('#include <alphahash_fragment>',fray)
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    // Vertical fissures follow both sunken orbits down the cheekbones.
    // Evaluate in the bind pose so the cuts stay put when the jaw unhinges.
    float ink=0.;
    if(vFace.z>.01){
     vec2 q=vFace.xy;
     float path=abs(q.x)-.058+.18*q.y+.003*sin(99.*q.y+sign(q.x));
     float depth=smoothstep(.002,.021,-q.y)*(1.-smoothstep(.064,.123,-q.y));
     ink=depth*vFace.z*(.93-.88*smoothstep(.001,.007,abs(path)));
     ink+=.54*depth*vFace.z*(1.-smoothstep(.001,.0035,abs(path-.014+.004*sin(93.*q.y))));
    }
    diffuseColor.rgb*=max(vec3(.02),vec3(1.)+vSuture.x*vec3(.34,.45,.52)-vSuture.y*vec3(.12,.62,.59)-vSuture.z*vec3(.49,.65,.64)-ink*vec3(.86,.95,.93));
   `).replace('#include <opaque_fragment>',`
   float rim = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   // Grazing light separates the cold outer shell from bare warm fibres.
   outgoingLight += rim * diffuseColor.rgb * mix(vec3(.24,.105,.068),vec3(.105,.205,.29),smoothstep(.06,.22,diffuseColor.g));
   float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
   outgoingLight *= .94/(1.+.92*peak);
   outgoingLight += vec3(.023,.036,.038)*vSuture.x*max(0.,1.-ink) + vec3(.027,.005,.004)*vSuture.y;
   // The player's torch is centimetres from the teeth during the jump.
   // Keep the recessed pharynx in shadow even at that distance.
   if(vFace.w>.158&&vFace.y<-.062&&vFace.y>-.171){
    float edge=length(vec2(vFace.x/.046,(vFace.y+.116-.006*sin(45.*vFace.x)+.16*abs(vFace.x))/.035));
    float recess=1.-smoothstep(.78,1.08,edge);
    vec3 throat=vec3(.002,.0008,.0006)+vec3(.029,.003,.001)*edge*edge;
    outgoingLight=mix(outgoingLight,throat,recess);
   }
   #include <opaque_fragment>
  `)
 }
 if(!Array.isArray(mesh.material))mesh.material.dispose()
 mesh.material=skin;mesh.castShadow=true;mesh.receiveShadow=high
 mesh.boundingSphere=new T.Sphere(vec(0,1.48,0),2.71)
 const form={value:0}
 let target=0,posed=false
 function evolve(phase:number){
  if(!Number.isFinite(phase))return
  target=clamp(Math.trunc(phase),0,4)
  // Restore a save with the correct silhouette from its first frame.
  if(!posed||target<form.value||target>form.value+1)form.value=target
 }
 const sight=corneas(skull,high,dissolve,form),crowns=bite(skull,high,dissolve)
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
 // The hunt and silo sequence pass the visitor's ground anchor in eye.
 // Resolve elevation in the posed collar so the attacker can lean past
 // the visitor or look up from directly beneath the bridge.
 const spine=[hips,lumbar,thorax,throat],aimInverse=new T.Quaternion(),socket=vec()
 let nod=0,brace=0,sprint=0,across=0,ahead=0
 let previousYaw=0,turn=0,drive=0,weight=0,gasp=0,drag=0,glance=0
 let clock=0,gait=0,breath=0,crouch=0,climb=0,jerk=0,freeze=0,tilt=0,lean=0,alert=0,plant=0
 function pose(dt:number,h:number,moving:boolean,attack:number,tension:number,running:boolean,still:boolean,d:number,
     floor?:(x:number,z:number)=>number,road=false,eye?:T.Vector3,beam=false,spent=false,limit?:Reach,state?:PoseState,pages=0,reduced=false){
  if(dt<=0)return
  const scale=h/3,fade=state?.dissolve??0
  body.scale.setScalar(scale)
  const mode=state?.mode
  const travelX=body.position.x-last.x,travelZ=body.position.z-last.z
  const delta=Math.hypot(travelX,travelZ),reset=delta>.64*h
  last.copy(body.position)
  const step=reset?0:delta/scale
  const calm=mild||reduced
  posed=true
  form.value=Math.min(target,form.value+dt*(target===4?2.8:1.55))
  const launch=state?.launch??0,fall=state?.fall??0,slam=state?.slam??0
  const airborne=smoothstep(state?.rise??0,.001,.89*scale)
  const leap=launch*(1-airborne),dive=fall*airborne
  const lunge=calm?0:state?.pounce??0
  const snarl=Math.max(lunge,launch,dive,slam)
  freeze=damp(freeze,mode==='freeze'||mode==='observe'||still&&spent?1:0,6,dt)
  clock+=dt*(1-smoothstep(freeze,.55,.985))
  breath+=dt*(1.79+.41*sin(clock*1.14)+tension*1.7)*(1-.91*freeze)
  const inhale=sin(breath+.13*sin(3*breath))
  // Never run the walk cycle at vehicle speed. Bound the number of strides
  // per second, then spend the remaining travel on reach and flight time.
  const speed=step/dt
  const dash=running||moving&&speed>2.8
  const cadence=clamp(speed*3.48,10,road?16:14.5)
  if(reset)sprint=0
  sprint=damp(sprint,dash&&moving&&!airborne?1:0,12,dt)
  gait+=(1-airborne)*dt*((1-sprint)*Math.min(speed*4.68,10)+sprint*cadence)
  const crawl=mode==='hide'||mode==='stalk'&&pages>=5
  const haunch=clamp(.76*attack+.26*tension+.45*sprint,0,.91)
  crouch=damp(crouch,crawl?.92:haunch,7,dt)
  climb=damp(climb,state?.climb??0,7,dt)
  jerk=calm?0:sin(clock*61)*smoothstep(sin(clock*2.89+.51*sin(clock*4)),.956,1)*.067
  const phase=gait,drift=calm?.22:1
  const yaw=body.rotation.y-previousYaw
  previousYaw=body.rotation.y
  if(reset){turn=drag=weight=drive=0;for(const k of feet)k.grip=k.carry=0}
  turn=damp(turn,reset?0:drift*clamp(atan2(sin(yaw),cos(yaw))/(dt*4),-1,1),8,dt)
  drive=damp(drive,moving?clamp(step/dt*.59,.54,1.08):0,10,dt)
  const walk=drive*(1-freeze)*(1-airborne)
  const charge=sprint*walk*(1-lunge)
  // Transfer weight over the opposite planted foot. Footfalls drive the
  // shoulders and wrists rather than resetting every time AI changes state.
  weight=damp(weight,drift*((1-sprint)*(sin(PI*feet[0].progress)-sin(PI*feet[1].progress))-
    charge*cos(phase)),15,dt)
  const scan=mode==='search'||mode==='observe'
  const notice=sin(clock*1.83+.67*sin(clock*.93))+.29*sin(clock*.77)
  glance=damp(glance,scan&&!beam?drift*clamp(notice*2.7,-1,1):0,9,dt)
  const co=cos(body.rotation.y),si=sin(body.rotation.y)
  // When the creature turns towards the driver it still travels backwards.
  // Project world velocity onto the rig, independent of where the face looks.
  const span=sprint*clamp(speed/cadence,.17,.84)/Math.max(delta,.00001)
  across=damp(across,span*(travelX*co-travelZ*si),16,dt)
  ahead=damp(ahead,span*(travelX*si+travelZ*co),16,dt)
  const aim=eye?atan2(eye.x-body.position.x,eye.z-body.position.z)-body.rotation.y:0
  const track=clamp(atan2(sin(aim),cos(aim)),-1.05,1.05)
  const listen=scan||mode==='freeze'||mode==='coil'
  const snap=drift*smoothstep(sin(clock*.97+.51),.61,.71)
  const tiltTo=listen?.54-1.11*snap:.086*sin(clock*.81)
  tilt=damp(tilt,tiltTo,listen&&!calm?9:2.9,dt)
  alert=damp(alert,beam?.94:0,4.2,dt)
  lean=damp(lean,track,6,dt)
  model.visible=fade<.995
  dissolve.value=fade;mesh.castShadow=fade<.14
  // Match the envelope of rise(). The road turn uses its own fixed
  // stature, and the rupture shot supplies height without a page count.
  const age=road?(pages||clamp(h-3,0,8)):Math.min(pages,Math.max(0,h-3))
  const strain=smoothstep(age,0,3.8),draw=smoothstep(age,2.4,6.1)
  const change=smoothstep(age,5.7,7),split=smoothstep(age,6.5,8)
  const spread=.14*strain+.31*draw+.43*change+.18*split
  const corona=mode==='hide'||mode==='shift'?.12:mode==='retreat'?.3:1
  sight(clock,Math.max(alert,snarl),glance,spread,calm,freeze,corona*(1-smoothstep(d/scale,9,18)))
  // The bridge sequence already raises the root at the silo wall. Keep
  // only the last push over the lip and brace the spine against the wall.
  const bridge=!road&&state&&!state.tree&&(state.climb??0)>0&&mode!=='hide'
  const lift=climb*(bridge ? .49 : Math.min(1.7,(state?.tree?.height??h*2)/scale*.5))
  const compress=Math.max(leap,slam)
  const load=compress*(1-.5*crouch)
  const sag=.044+.055*walk+.39*crouch+.035*sin(2*gait)*walk+.41*load+.103*charge*cos(2*phase-.31)+.17*lunge*change
  // Fold the knees before solving foot placement. The driver sits lower
  // than the walker, with a much smaller opening above the dashboard.
  const windshield=state?.glass ? .91*lunge/scale : 0
  hips.position.set(.024*sin(phase)*walk+.061*weight,1.51-sag+lift-windshield,-.066*crouch)
  hips.rotation.set(.08*crouch,.12*sin(phase)*walk-.082*turn,.034*sin(phase)*walk+.041*weight)
  lumbar.rotation.set(.13+.44*crouch+.22*attack+.112*tension+.012*inhale,.075*sin(clock*.51)-.082*turn,-.074+.065*cos(phase)*walk-.084*weight)
  thorax.rotation.set(.18+.58*crouch+.27*attack+.17*change,.22*lean-.162*sin(phase)*walk-.106*drift*attack,.098-.15*change+.014*inhale+.057*turn)
  hips.rotation.y+=.171*charge*sin(phase)
  lumbar.rotation.x+=.34*load+.13*dive-.19*airborne*launch
  thorax.rotation.x+=.45*load+.31*dive+.094*charge*cos(2*phase-.89)
  thorax.rotation.y-=.32*charge*sin(phase-.22)
  thorax.rotation.z+=.167*charge*cos(phase)+.18*drift*(dive-slam)
  if(bridge){
   lumbar.rotation.x-=.19*climb
   thorax.rotation.x-=(.16+.2*change)*climb
  }
  const width=1+.018*inhale+.036*strain+.053*draw+.113*change+.039*split
  thorax.scale.set(width,1+.012*inhale,1+.038*inhale-.079*draw)
  // The collar stretches out of the rib cage first. Compensate for the
  // widening thorax on the neck so the skull keeps its tapered silhouette.
  throat.scale.set((1-.028*draw)/width,1+.13*strain+.077*split+.29*lunge,1+.052*draw)
  skull.scale.set(1+.044*change,1-.085*strain-.032*split,1+.03*split)
  throat.rotation.set(.12-.52*crouch-.18*change,.24*lean+.09*alert+.096*turn,-.16+tilt*.46)
  skull.rotation.set(-.19-.5*crouch-.32*attack+clamp((h*.86-1.6)/Math.max(d,2),0,.46)+jerk+.042*inhale,
   .53*lean+jerk+.218*glance+.092*turn,tilt-.084-.15*alert+jerk-.081*glance)
  throat.rotation.x-=.4*load+.22*dive
  skull.rotation.x+=.085*charge*cos(2*phase-.8)-.46*launch-.27*slam
  skull.rotation.y+=.153*charge*sin(phase-.23)
  skull.rotation.z+=drift*(.29*slam-.23*dive+.21*lunge)
  const hunger=.14*smoothstep(form.value,2,3)+.21*smoothstep(form.value,3,4)
  const mouth=clamp(.14+hunger+.068*inhale+.52*attack+.28*tension+.13*draw+.125*split+.26*alert+(mode==='coil'?.18:0)+snarl*.89,0,1)
  gasp=damp(gasp,mouth,mouth>gasp?19:6,dt)
  const gape=gasp*(mild?.28:1)
  if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=gape
  crowns(gape,d/scale)
  const reach=clamp((d-.58)/scale,0,1.7)
  if(attack>.2&&reach<1.33)hips.position.z-=attack*(1.33-reach)*.65
  // The road uses camera and car anchors with a separate scripted pose.
  if((road&&!lunge)||!eye||!state||fade>.96)nod=brace=0
  else{
   const attentive=lunge>0||mode==='chase'||mode==='stalk'||mode==='coil'||mode==='attack'||mode==='observe'
   let offset=0,yawOffset=0
   if(attentive){
    const dx=eye.x-body.position.x,dz=eye.z-body.position.z
    // 1.64 is the forest camera height. No world-matrix update is needed.
    goal.set(co*dx-si*dz,eye.y+(state.glass ? 1.315 : 1.64)-body.position.y,si*dx+co*dz).divideScalar(scale)
    for(const bone of spine)goal.sub(bone.position).applyQuaternion(aimInverse.copy(bone.quaternion).invert()).divide(bone.scale)
    socket.set(-.02,.156,.119).multiply(skull.scale).applyQuaternion(skull.quaternion)
    goal.sub(skull.position).sub(socket)
    const pitch=atan2(-goal.y,Math.max(.05,goal.z))
    const lock=1-smoothstep(Math.abs(track),.74,1.05)
    offset=clamp(pitch-skull.rotation.x,-1.34,.93)*lock*(beam||bridge ? .94 : .84)
    if(bridge||lunge)yawOffset=clamp(atan2(goal.x,Math.hypot(goal.y,goal.z))-skull.rotation.y,-.59,.59)*lock
   }
   if(reset)nod=brace=0
   if(mode!=='freeze'){
    nod=damp(nod,offset,calm?4.1:7.8+10*lunge,dt)
    brace=damp(brace,yawOffset,calm?4.1:7.8+10*lunge,dt)
   }
   throat.rotation.x+=.37*nod
   skull.rotation.x+=.63*nod
   skull.rotation.y+=brace
  }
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
   const ground=road||!floor||airborne?0:(floor(k.plant.x,k.plant.z)-body.position.y)/scale
   const kick=sin(phase)*s
   const fold=smoothstep(-cos(phase)*s,-.45,.89)
   const flight=(1-sprint)*sin(k.progress*PI)+sprint*fold
   tip.set((dx*co-dz*si)/scale,ground+.128+sin(k.progress*PI)*(.155+.125*crouch),(dz*co+dx*si)/scale)
   if(sprint>.001){
    const heel=fold*(.46+.21*kick)
    goal.set(x-.41*kick*across,ground+.128+heel,-.06-kick*ahead-.19*fold)
    if(limit){
     const ratio=limit((co*goal.x+si*goal.z)*scale,(co*goal.z-si*goal.x)*scale,.064*h)
     goal.x*=ratio;goal.z*=ratio
    }
    tip.lerp(goal,sprint)
   }
   if(airborne)tip.lerp(goal.set(.24*s,.26+dive*(s<0?.59:.25),-.25+dive*s*.26),airborne)
   shadow.position.set(tip.x,ground+.012,tip.z)
   shadow.material.opacity=.52*(1-fade)*(1-climb)*(1-.92*flight)*(1-airborne)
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
   const roll=.23*sin(2*PI*k.progress)*(1-sprint)+sprint*fold*(kick*.78+.23)
   toe.set(roll*drift+.31*climb+.65*airborne,.064*s,0)
   k.foot.quaternion.copy(hips.quaternion).multiply(k.leg.quaternion).multiply(k.knee.quaternion).invert().multiply(ankle.setFromEuler(toe))
   const swing=(sin(phase+.6)*(1-sprint)+sin(phase-.22)*sprint)*s*walk+.26*weight
   const grip=Math.max(attack*(s===1?1:.59),lunge,slam*.67)
   k.grip=damp(k.grip,grip,grip>k.grip?24:7,dt)
   k.carry=damp(k.carry,swing+.64*turn*s,9,dt)
   const trail=drift*(k.carry-swing),reachArm=Math.max(grip,k.grip)
   // Expose the asymmetric forearms and fan out the long last phalanges
   // before the full shoulder collapse. Never move the feet or attack root.
   const pull=draw*(s>0?1:.72)
   bones['ulna'+tag].scale.set(1-.12*pull,1+.067*pull+.026*split,1-.068*pull)
   bones['arm'+tag].rotation.set(-.39+.29*swing-1.32*reachArm-.29*change-climb*(1.79+.32*s*sin(clock*3.1))-.5*crouch,
    -.16*s+.12*inhale-.14*turn,s*(.066+.23*tension+.088*draw+.248*change+.17*crouch+.1*trail))
   bones['ulna'+tag].rotation.set(-.22-.38*tension-.32*k.carry-.64*climb-.32*crouch,.11*s+.15*trail,.07*s)
   const arm=bones['arm'+tag].rotation,forearm=bones['ulna'+tag].rotation
   // Lower the leading shoulder, then throw the arm opposite the planted
   // leg. Elbow flex and the much lighter wrist trail the clavicle.
   arm.x+=charge*(.15-1.07*swing)+.55*launch-.86*dive-.41*slam
   arm.z+=s*(.14*charge+.49*launch+.65*dive+.21*slam-.23*lunge)
   forearm.x+=charge*(-.36+.19*trail)-.63*launch+.21*dive
   forearm.z+=s*(.34*dive-.16*charge+.22*lunge)
   if(bridge){
    // Pull up against the silo. Keep the elbow below the planks instead
    // of reaching through them with the tree-climbing animation.
    const brace=smoothstep(climb,.16,.52)
    arm.x+=brace*(-.25+.14*s*sin(clock*3.1)-arm.x)
    arm.z+=brace*(s*(.78+.12*s*cos(clock*3.1))-arm.z)
    forearm.x+=brace*(-.86-.12*s*cos(clock*3.1)-forearm.x)
   }
   bones['palm'+tag].rotation.set(.3-.52*k.grip+.18*cos(breath+s)+.28*trail-.68*dive-.33*lunge,-.24*s,s*.16-.086*trail)
   for(let digit=0;digit<5;digit++){
    const name='digit'+tag+digit
    const thumb=digit===0
    const hook=lunge*(.29+.21*sin(13*clock+s+digit*.61))-.34*dive
    const curl=(.22+.19*sin(clock*1.6+s+digit*.6)+.49*tension-.23*grip+.09*s+.062*digit*k.grip+hook)*(thumb?.52:1)
    bones[name].rotation.set(curl,thumb?s*(.36+.32*k.grip):0,(digit-2)*s*(.026+.071*attack+.028*pull+.02*split+.098*snarl))
    bones[name+'b'].scale.y=1+(thumb?.11:.26)*pull+.09*split
    bones[name+'b'].rotation.x=.12+curl*.94+jerk
   }
  }
  drag=damp(drag,-.052*lean-.028*walk*cos(phase)-.126*turn-.052*glance+.19*drift*(slam-dive),5.4,dt)
  const flare=spread+drift*(.66*snarl+.17*charge)
  hair(clock,drag,flare,fade,d>16,drift,form.value,gape)
  fringe(clock,drag*.71,flare,fade,d>16,drift,form.value,gape)
 }
 return {body,pose,evolve,comfort:(v:boolean)=>{mild=v}}
}
