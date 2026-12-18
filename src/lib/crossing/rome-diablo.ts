import * as T from 'three'
import {base} from '../base'
import type {World} from './api'
import {cues as c,beat} from './rome-overdrive'
import {instruments} from './rome-instruments'

const {sin,cos,PI}=Math
const {clamp,smoothstep:ease,lerp:mix,damp}=T.MathUtils
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

// A local HDR light card for the clear coat. The arcades break up the warm
// windows at the horizon, with two cool skylights above. Only the paint and
// fittings use it, so switching cars doesn't change the city's light count.
export function arcades(high:boolean){
 const h=high?256:128,w=h*2,data=new Uint16Array(w*h*4)
 const half=T.DataUtils.toHalfFloat
 for(let j=0;j<h;j++){
  const y=j/h,sky=ease(y,.48,.8)
  for(let i=0;i<w;i++){
   const u=i/w,arc=Math.abs(u*32%1-.5)
   const crown=.602+.046*cos(u*PI*64)+.025*sin(u*PI*6)
   const lit=arc<.35&&y>.483&&y<crown
   const warm=lit?.74+.63*sin(i*.026):y>.401&&y<.421?.43:0
   const strip=Math.abs(y-.691-.096*cos(u*PI*4))<.021||Math.abs(y-.843-.045*sin(u*PI*6))<.009
   const cold=strip?4.6:arc<.037&&y>.416&&y<.62?1.14:0
   const k=(i+j*w)*4
   data[k]=half(.009+.036*sky+warm+cold*.54)
   data[k+1]=half(.014+.053*sky+warm*.62+cold*.93)
   data[k+2]=half(.021+.081*sky+warm*.28+cold*1.35)
   data[k+3]=half(1)
  }
 }
 const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 map.mapping=T.EquirectangularReflectionMapping
 map.needsUpdate=true
 return map
}

// Stitched leather gauntlet. Section centres run along each digit from
// the knuckle over the back of the rim, curling under to meet the thumb.
type Section=[number,number,number,number,number]
function glove(high:boolean){
 const vertices:number[]=[],triangles:number[]=[],rgb:number[]=[]
 const tint=new T.Color(),count=high?10:7
 const a=vec(),b=vec(),tangent=vec(),up=vec(0,1,0)
 function skin(color:number,rows:Section[]){
  let index=vertices.length/3
  for(let k=0;k<rows.length;k++){
   const [x,y,z,rx,ry]=rows[k],p=rows[Math.max(0,k-1)],q=rows[Math.min(k+1,rows.length-1)]
   tangent.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
   a.crossVectors(up,tangent).normalize()
   b.crossVectors(tangent,a)
   for(let j=0;j<count;j++){
    const u=j*2*PI/count,dx=rx*cos(u),dy=ry*sin(u)
    vertices.push(x+dx*a.x+dy*b.x,y+dx*a.y+dy*b.y,z+dx*a.z+dy*b.z)
    tint.setHex(color).multiplyScalar(.92+.08*cos(4*u))
    rgb.push(tint.r,tint.g,tint.b)
    if(!k)continue
    const l=index+j,m=index+(j+1)%count
    triangles.push(l-count,m-count,m,l-count,m,l)
   }
   index+=count
  }
 }
 skin(0x302c30,[[39,-38,91,32,28],[33,-26,69,34,32],[29,-12,44,28,44],[22,-3,25,22,47],[25,0,9,16,42],[28,0,1,8,36]])
 for(let j=0;j<4;j++){
  const y=31-20*j,r=[10,10.6,9.7,8.5][j],reach=25-2*Math.abs(j-1)
  skin(0x252327,[[28,y,18,r,r],[31,y,2,r*1.1,r],[27,y,-14,r,r],[16,y,-24,r,r],
   [2,y,-27,r*1.06,r],[-14,y,-23,r,r],[-reach,y,-12,r,r],[-reach,y,1,r*.78,r*.84],[-reach+3,y,6,.4,.4]])
  skin(0x615555,[[39,y,4,1,1],[35,y,19,1,1],[39,y,31,.7,.7]])
 }
 skin(0x373136,[[26,12,43,17,17],[11,28,33,16,16],[-6,34,26,13,14],[-22,36,17,12,12],[-28,32,5,9,10],[-28,28,-1,.4,.4]])
 skin(0x161a20,[[31,-24,67,36,35],[41,-38,94,37,35]])
 skin(0x709b9c,[[37,-33,84,37,36],[38,-34,86,37,36]])
 const g=new T.BufferGeometry()
 g.setIndex(triangles)
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.scale(.001,.001,.001);g.computeVertexNormals()
 return g
}
function driver(parent:T.Object3D,column:T.Object3D,wheel:T.Object3D,high:boolean){
 const gl=glove(high)
 const leather=new T.MeshStandardMaterial({vertexColors:true,roughness:.57,side:T.DoubleSide})
 const fabric=new T.MeshStandardMaterial({color:0x1e2830,roughness:.86,side:T.DoubleSide})
 const sleeve=new T.LatheGeometry([[.078,0],[.074,.12],[.058,.41],[.063,.48],[.055,.52],[.057,.67],[.047,.79],[.05,.82],[.04,.93],[.032,1]].map(([r,t])=>new T.Vector2(r,t)),high?16:9)
 const wrist=vec(),grip=vec(),up=vec(0,1,0),idle=new T.Quaternion()
 return [-1,1].map(side=>{
  const hand=new T.Mesh(gl,leather),arm=new T.Mesh(sleeve,fabric)
  hand.scale.x=side
  const elbow=vec(-.397+side*.227,.413,.264)
  parent.add(hand,arm)
  return (reach:number,shift:number,knob:T.Vector3)=>{
   hand.visible=arm.visible=reach>.001
   if(!hand.visible)return
   hand.quaternion.copy(column.quaternion).multiply(wheel.quaternion)
   grip.set(side*.167,0,0).applyQuaternion(hand.quaternion).add(column.position)
   if(side>0&&shift>0){
    grip.lerp(knob,shift)
    grip.y+=.087*sin(shift*PI)
    hand.quaternion.slerp(idle,shift)
   }
   hand.position.set(-.397+side*.135,.343,.142).lerp(grip,reach)
   hand.position.y+=.066*sin(PI*reach)
   wrist.set(side*.039,-.038,.09).applyQuaternion(hand.quaternion).add(hand.position).sub(elbow)
   arm.position.copy(elbow);arm.scale.y=wrist.length()
   arm.quaternion.setFromUnitVectors(up,wrist.normalize())
  }
 })
}

function disposeModel(group:T.Object3D){
 group.removeFromParent()
 const resources=new Set<T.BufferGeometry|T.Material>()
 group.traverse(o=>{
  if(o instanceof T.Mesh){
   resources.add(o.geometry)
   for(const material of Array.isArray(o.material)?o.material:[o.material])resources.add(material)
  }
 })
 for(const r of resources)r.dispose()
}


// Camera marks in the car's rest coordinates, with -Z facing up the road.
// The entrance threads the open left aperture below the roof rail.
function coverage(w:World,car:T.Object3D,eye:T.Object3D){
 const cam=w.camera,p=vec(),q=vec()
 let prior=cam.zoom,applied=-1
 function restore(){
  if(applied===cam.zoom){cam.zoom=prior;cam.updateProjectionMatrix()}
  applied=-1
 }
 function move(t:number,kph:number,steer:number,chase:boolean){
  if(chase&&t>=c.gameplay){restore();return}
  if(applied!==cam.zoom)prior=cam.zoom
  const portrait=clamp(1-cam.aspect,0,.61)
  const quiet=w.reduced?0:w.mild?.42:1
  const phase=(a:number,b:number)=>mix(.5,ease(t,a,b),quiet)
  const pulse=quiet*beat(t)
  let fov=cam.fov,cinema=true
  if(t<c.macro){
   const u=phase(c.silhouette,c.macro)
   p.set(-1.88+u*.72,.37+u*.22, -4.92+.83*u-portrait)
   q.set(0,.52,-.27);fov=36-3*u
  }else if(t<c.paint){
   const u=phase(c.macro,c.paint)
   p.set(-.42+.45*u,.686-.131*u,-2.433+.09*u)
   q.set(-.025+.042*u,.404,-2.063);fov=28
  }else if(t<c.orbit){
   const u=phase(c.paint,c.orbit)
   p.set(-1.33,.81-.12*u,1.08-1.11*u)
   q.set(-.88,.59,.63-.97*u);fov=42
  }else if(t<c.rims){
   const u=phase(c.orbit,c.rims),a=(u-.5)*1.17,d=4.47+portrait*.84
   p.set(d*sin(a),.58+1.04*u,-d*cos(a))
   q.set(0,.49,-.13);fov=38
  }else if(t<c.tailLights){
   const u=phase(c.rims,c.tailLights)
   p.set(1.91-.17*u,.28+.21*u,.84+.76*u)
   q.set(.95,.329,1.359);fov=48
  }else if(t<c.popUp){
   const u=phase(c.tailLights,c.popUp)
   p.set(1.42-1.87*u,.35+.37*u,3.56+.69*u)
   q.set(.56-.65*u,.472,2.1);fov=41
  }else if(t<c.doorOpen){
   const u=phase(c.popUp,c.doorOpen)
   p.set(-.95+.64*u,.857-.31*u,-2.852-1.23*u-portrait*.57)
   q.set(-.555+.466*u,.515,-1.906);fov=36+7*u
  }else if(t<c.enter){
   const u=phase(c.doorOpen,c.enter)
   p.set(-2.87+.34*u,1.034+.62*u,2.86-1.12*u+portrait)
   q.set(-.29,.83,-.18);fov=47
  }else if(t<c.doorClose){
   const u=ease(t,c.enter,c.doorClose)
   const k=w.reduced?1:u
   p.set(mix(-1.786,eye.position.x,k),mix(1.129,eye.position.y,k)-.188*sin(k*PI),mix(.603,eye.position.z,k))
   q.set(mix(-.43,-1.07,k*k),mix(.485,.754,k),mix(.033,-.397,k));fov=62
  }else if(t<c.dashboard){
   const u=ease(t,c.doorClose,c.dashboard)
   p.copy(eye.position)
   q.set(mix(-1.07,-.397,u),mix(.754,.573,u),-.397);fov=62
  }else if(t<c.needles){
   const u=phase(c.dashboard,c.needles)
   p.set(.043-.323*u,.788-.053*u,.199-.042*u)
   q.set(-.125-.238*u,.54+.076*u,-.339);fov=51-12*u
  }else if(t<c.ignition){
   const u=phase(c.needles,c.ignition)
   p.set(-.464+.119*u,.69,-.118)
   q.set(-.421+.061*u,.669,-.361);fov=36
  }else{
   const advance=ease(t,c.ignition,c.gameplay),speed=clamp(kph/600,0,1)
   const rush=quiet*speed
   cinema=false
   p.copy(eye.position)
   p.x+=.018*steer*quiet
   p.y+=.014+.002*sin(t*34)*rush
   p.z+=.077*advance+.038*quiet*sin(PI*advance)
   q.set(-.397+advance*(.19+steer*.43),mix(.61,.31,advance),mix(-.333,-6.76,advance))
   // Settle into the driver's eye on the downbeat. The launch impulse
   // decays independently of steering, frame rate and subsequent bass hits.
   const burst=Math.max(0,t-c.gameplay)
   const kick=quiet*Math.exp(-burst*6)*ease(t,c.acceleration,c.gameplay)
   p.z+=.038*kick
   q.y+=.16*kick
   fov=cam.fov-7*(1-advance)+6*rush+3.1*kick
  }
  if(cinema){
   const tan=Math.tan(fov*PI/360)*Math.max(1,1.32/Math.max(.49,cam.aspect))
   fov=Math.min(103,Math.atan(tan)*360/PI)-pulse*.43
  }
  cam.position.copy(p).applyQuaternion(car.quaternion).add(car.position)
  cam.lookAt(q.applyQuaternion(car.quaternion).add(car.position))
  applied=Math.tan(cam.fov*PI/360)/Math.tan(fov*PI/360)
  if(cam.zoom!==applied){cam.zoom=applied;cam.updateProjectionMatrix()}
 }
 return {restore,move}
}

// The rear-view mirror rides on an adjustable overhead rail. In a narrow
// viewport the stock mounting is wholly outside the driver's view. Move
// the bezel, glass and its post together, keeping the top fixed to the roof.
function mirrorRail(w:World,car:T.Group){
 const cockpit=car.getObjectByName('Cockpit')!
 const piece=(name:string)=>cockpit.children.find(o=>o instanceof T.Mesh&&o.material.name===name) as T.Mesh
 const frame=piece('Rubber'),lens=piece('MirrorCentre'),post=piece('Graphite').geometry
 const positions=post.attributes.position
 const stem:number[]=[]
 for(let i=0;i<positions.count;i++){
  const h=positions.getY(i)
  if(h>.91&&positions.getZ(i)>.03&&Math.abs(positions.getX(i))<.035)
   stem.push(i,positions.getX(i),h,positions.getZ(i))
 }
 let last=-1
 return (inside:boolean)=>{
  const aspect=inside?clamp(w.camera.aspect,.4,2):0
  if(aspect===last)return
  last=aspect
  const k=inside?clamp(aspect*.97,.48,.89):1
  const x=inside?-.386+.15*(aspect-.46):0,y=inside?.998:.947,z=inside?.076:.098
  frame.scale.setScalar(k)
  frame.position.set(x,y-.947*k,z-.098*k)
  lens.scale.copy(frame.scale)
  lens.position.copy(frame.position)
  for(let i=0;i<stem.length;i+=4){
   const h=stem[i+2],mount=ease(h,.956,1.051)
   positions.setXYZ(stem[i],x+stem[i+1]*k,mix(y+(h-.947)*k,h,mount),mix(z-.018+(stem[i+3]-.098)*k,stem[i+3],mount))
  }
  positions.needsUpdate=true
 }
}

// The GLB glass UVs start at the top. A WebGL render target starts at
// the bottom. Map the rear image once in each lens's local X/Y plane,
// reversing only X and preserving the same texel density on both axes.
// Keep the original UVs available for the parked car's silver material.
function rearGlass(g:T.BufferGeometry,side:number,aspect:number){
 const {position,normal}=g.attributes
 const uv=new T.BufferAttribute(new Float32Array(2*position.count),2)
 const tint=new T.BufferAttribute(new Uint8Array(3*position.count),3,true)
 if(!g.boundingBox)g.computeBoundingBox()
 const {min,max}=g.boundingBox!,mid=g.boundingBox!.getCenter(vec())
 const span=side?.49:.72,scale=span/(max.x-min.x),cx=.5-.2*side
 for(let i=0;i<position.count;i++){
  const u=cx-(position.getX(i)-mid.x)*scale
  const v=.395+(position.getY(i)-mid.y)*scale*aspect
  uv.setXY(i,u,v)
  // Recessed edge facets catch less light than the flat silvered face.
  const light=.12+.88*clamp(normal.getZ(i),0,1)**4
  tint.setXYZ(i,.96*light,.985*light,light)
 }
 g.setAttribute('uv1',uv);g.setAttribute('color',tint)
}

// One rear-facing render for all three mirrors. Never include the display
// surface in its own pass.
function rearView(w:World,car:T.Group){
 const rail=mirrorRail(w,car)
 const cam=new T.PerspectiveCamera(73,1.8,.29,1060)
 const hidden:T.Object3D[]=[]
 const panes:{mesh:T.Mesh;silver:T.Material;screen:T.MeshBasicMaterial}[]=[]
 let plate:T.WebGLRenderTarget|undefined,last=-Infinity,active=false
 car.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.material.name.startsWith('Mirror'))return
  const id=o.material.name
  const side=id==='MirrorL'?-1:id==='MirrorR'?1:0
  rearGlass(o.geometry,side,cam.aspect)
  const screen=new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,vertexColors:true})
  panes.push({mesh:o,silver:o.material,screen})
 })
 function set(value:boolean,fit=value){
  rail(fit)
  if(value===active)return
  active=value;last=-Infinity
  if(!active)for(const p of panes)p.mesh.material=p.silver
 }
 function draw(r:T.WebGLRenderer,t:number,dt:number){
  if(!active||!car.visible||!car.parent?.visible)return false
  if(t>=last&&t-last<(w.high&&dt<.033?.1:.145))return false
  if(!plate){
   const width=w.high?432:288
   plate=new T.WebGLRenderTarget(width,width/1.8,{generateMipmaps:false})
   plate.texture.channel=1
   for(const p of panes){p.screen.map=plate.texture;p.screen.needsUpdate=true}
  }
  cam.position.set(-.31,1.11,2.37).applyQuaternion(car.quaternion).add(car.position)
  cam.rotation.set(.219,car.rotation.y+PI,0,'YXZ')
  cam.updateMatrixWorld()
  const back=r.getRenderTarget()
  for(const node of w.camera.children)if(node.visible&&!(node instanceof T.Light)){
   hidden.push(node);node.visible=false
  }
  car.visible=false
  try{
   r.setRenderTarget(plate);r.render(w.scene,cam)
   for(const p of panes)p.mesh.material=p.screen
   last=t
   return true
  }finally{
   car.visible=true
   for(const node of hidden)node.visible=true
   hidden.length=0
   r.setRenderTarget(back)
  }
 }
 function dispose(){
  set(false)
  for(const p of panes)p.screen.dispose()
  plate?.dispose()
 }
 return {draw,set,dispose}
}


// A narrow optical bloom local to the two pop-up lenses. It is depth-tested
// against the moving fairings, independent of the headlamp on the roadway.
function optics(car:T.Group){
 const glow=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
  uniforms:{power:{value:0}},toneMapped:false,
  vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;uniform float power;void main(){float a=exp(-6.*dot(p,p))+.32*exp(-2.*p.x*p.x-117.*p.y*p.y);gl_FragColor=vec4(.71,.91,1.,power*a);}'
 })
 glow.forceSinglePass=true
 const plane=new T.PlaneGeometry(.91,.42)
 const lamps:T.Mesh[]=[]
 car.traverse(o=>{if(o instanceof T.Mesh&&o.material.name==='Headlight')lamps.push(o)})
 for(const lens of lamps){
  const card=new T.Mesh(plane,glow)
  lens.geometry.computeBoundingBox()
  lens.geometry.boundingBox!.getCenter(card.position)
  card.rotation.x=PI-.52
  card.translateZ(.025)
  lens.add(card)
 }
 return glow.uniforms.power
}
// Rain beads stay in the local space of each moving panel. Vary their size
// and spacing and fade the normal perturbation before it becomes subpixel.
export function beads(paint:T.MeshStandardMaterial){
 paint.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 panelPoint;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n panelPoint=position;')
  shader.fragmentShader='varying vec3 panelPoint;\n'+shader.fragmentShader.replace(
   '#include <clearcoat_normal_fragment_maps>',`#include <clearcoat_normal_fragment_maps>
   vec3 gridPoint=panelPoint*71.0;
   vec3 cellId=floor(gridPoint);
   vec3 seed=fract(cellId*vec3(.1031,.1030,.0973));
   seed+=dot(seed,seed.yxz+33.33);
   vec3 center=fract((seed.xxy+seed.yxx)*seed.zyx);
   vec3 bead=fract(gridPoint)-.23-.54*center;
   float radius=.093+.125*center.y;
   float widthPx=length(fwidth(gridPoint));
   float dropWeight=(1.-smoothstep(.105,.4,widthPx))*
    (1.-smoothstep(.47,1.,dot(bead,bead)/(radius*radius)));
   vec3 dx=dFdx(gridPoint),dy=dFdy(gridPoint);
   vec2 slope=vec2(dot(bead,dx),dot(bead,dy))/max(vec2(1e-5),vec2(length(dx),length(dy)));
   vec3 bend=vec3(slope,0.)*(dropWeight*3.1);
   normal=normalize(normal+bend);
   roughnessFactor=mix(roughnessFactor,.093,dropWeight);
   #ifdef USE_CLEARCOAT
    clearcoatNormal=normalize(clearcoatNormal+bend);
   #endif
  `)
 }
}
function rig(w:World,roads:T.Group,car:T.Group){
 const node=(name:string)=>{
  const o=car.getObjectByName(name)
  if(!o)throw Error('Missing VT pivot '+name)
  return o
 }
 const wheel=node('SteeringWheel'),lever=node('GearLever'),wiper=node('Wiper')
 const speed=node('SpeedNeedle'),rev=node('TachNeedle'),oil=node('OilNeedle'),gas=node('FuelNeedle')
 const clutch=node('Clutch'),gasPedal=node('Throttle'),stopPedal=node('Brake')
 const corners=['FL','FR','RL','RR'].map((tag,i)=>{
  const spring=node('Susp'+tag)
  return {wheel:node('Wheel'+tag),kingpin:i<2?node('Steer'+tag):null,
   spring,rest:spring.position.clone(),radius:i<2?.314:.333}
 })
 const doors=['L','R'].map((tag,i)=>({side:i?1:-1,hinge:node('Door'+tag),lamp:node('Lamp'+tag)}))
 const materials=new Map<string,T.MeshStandardMaterial>()
 car.traverse(o=>{
  if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial)materials.set(o.material.name,o.material)
 })
 const material=(name:string)=>{
  const m=materials.get(name)
  if(!m)throw Error('Missing VT material '+name)
  return m
 }
 const paint=material('Obsidian'),shield=material('Windscreen'),window=material('SideGlass')
 if(w.high)beads(paint)
 const stop=material('Stop'),red=material('Reflector'),head=material('Headlight')
 const marks=material('DialGlow'),needles=material('Needle')
 const camera=coverage(w,car,node('DriverEye'))
 const column=node('Column'),neutralHeight=column.position.y
 const hands=driver(car,column,wheel,w.high),knob=vec()
 const mirrors=rearView(w,car),halo=optics(car)
 const dials=instruments([oil,rev,speed,gas],w.high)
 const reflections=arcades(w.high)
 const polished=[...materials.values()].filter(m=>m.metalness>.38||m===window||m===shield)
 for(const m of polished){
  m.envMap=reflections
  m.envMapIntensity=m===paint?.63:1.04
 }
 for(const m of [window,shield]){m.depthWrite=false;m.forceSinglePass=true}
 car.name='Diablo VT'
 car.visible=false;roads.add(car)
 let frontLoad=0,roll=0,bank=0,lastGear=-1,shiftTime=-1,turn=0
 function tick(time:number,kph:number,heading:number,steer:number,brake:boolean,gear:number,rpm:number,chase:boolean,dt:number){
  const active=time>=c.gameplay,inside=active&&!chase||!active&&time>=c.doorClose
  const quiet=w.reduced?0:w.mild?.42:1
  const pulse=quiet*beat(time)
  const speedRatio=clamp(kph/600,0,1)
  const moving=ease(time,c.acceleration,c.gameplay)
  const on=ease(time,c.ignition,c.acceleration)
  const awake=ease(time,c.dashboard,c.needles)
  const light=ease(time,c.popUp,c.popUp+.51)
  const shift=clamp(gear,0,6)
  if(lastGear!==shift){
   if(lastGear>=0&&active)shiftTime=time
   lastGear=shift
  }
  const elapsed=time-shiftTime
  const grabbing=ease(elapsed,0,.135)*(1-ease(elapsed,.225,.415))
  const compression=sin(time*36)*.0019*on+sin(time*21)*.0042*speedRatio
  frontLoad=damp(frontLoad,brake?-.017:.012*moving*(1-speedRatio),7,dt)
  turn=damp(turn,clamp(steer,-1,1),12,dt)
  bank=damp(bank,turn*(.027+.009*speedRatio)*moving,7,dt)
  car.visible=true
  car.position.copy(w.pos)
  car.position.y+=compression*quiet
  car.rotation.set(frontLoad*quiet,heading,bank*quiet,'YXZ')
  // Counter the sprung body's rotation at each wheel, so the four contact
  // patches stay on the street even under heavy braking and lateral load.
  roll+=kph/3.6*dt
  for(const a of corners){
   a.spring.position.y=a.rest.y+(a.rest.z*frontLoad-a.rest.x*bank-compression)*quiet
   if(a.kingpin)a.kingpin.rotation.y=-turn*mix(.34,.055,speedRatio)
   a.wheel.rotation.x=-roll/a.radius
  }
  for(const {hinge,lamp,side} of doors){
   const lift=ease(time,c.doorOpen,c.enter-.24)*(1-ease(time,c.doorClose,c.dashboard))
   hinge.rotation.set(-1.15*lift,side*.16*lift,-side*.05*lift,'YXZ')
   lamp.rotation.x=.52*light
  }
  const travel=ease(time,c.needles,c.ignition)
  const test=Math.sin(PI*travel)
  speed.rotation.z=-4.65*Math.max(test,speedRatio*moving)
  rev.rotation.z=-4.65*Math.max(test,clamp(rpm/9000,0,1)*on)
  oil.rotation.z=-2.6*on;gas.rotation.z=-3.48*awake
  dials?.(inside,awake)
  column.position.y=neutralHeight+.022*moving
  wheel.rotation.z=-turn*.61
  clutch.rotation.x=.34*grabbing
  stopPedal.rotation.x=brake?.22:0
  gasPedal.rotation.x=brake?0:.19*moving
  const gearSide=clamp(Math.ceil(shift/2)-2,-1,1)
  lever.rotation.set((shift%2?-.25:.25)*on*ease(elapsed,.124,.23),0,-gearSide*.215*on*ease(elapsed,.08,.2))
  knob.set(0,.154,0).applyQuaternion(lever.quaternion).add(lever.position)
  const reach=ease(time,c.doorClose+.09,c.dashboard)
  for(const move of hands)move(reach,grabbing,knob)
  wiper.rotation.z=w.reduced?0:-1.73*(.5-.5*cos(2*PI*clamp((Math.max(0,time-c.ignition)%2.86)/1.07,0,1)))
  const lightUp=ease(time,c.silhouette,c.macro)
  paint.envMapIntensity=.09+lightUp*(.54+.18*pulse)
  const reflectionYaw=.94*sin(time*.78)*quiet*(1-moving)+.04*roll*quiet+.017*pulse
  for(const m of polished)m.envMapRotation.y=reflectionYaw
  shield.opacity=inside?.046:.181;window.opacity=inside?.185:.31
  marks.emissiveIntensity=.08+awake*(1.33+.13*pulse)
  needles.emissiveIntensity=.07+awake*2.15
  const tail=ease(time,c.tailLights,c.tailLights+.25)
  stop.emissiveIntensity=tail*(brake?21:6.7+1.08*pulse)
  red.emissiveIntensity=tail*(brake?13:5.7)
  head.emissiveIntensity=light*(10+2*pulse)
  halo.value=inside?0:light*(.63+.13*pulse)
  mirrors.set(inside&&time>=c.dashboard)
  camera.move(time,kph,turn,chase)
 }
 function hide(){
  car.visible=false;mirrors.set(false);camera.restore()
 }
 return {tick,hide,drawMirrors:mirrors.draw,dispose(){
  hide();mirrors.dispose();reflections.dispose();disposeModel(car)
 }}
}

// The caller constructs this only for the espresso route. No GLB request,
// PMREM or rear texture exists while browsing the shop or riding the bike.
export function diablo(w:World,roads:T.Group){
 let state:ReturnType<typeof rig>|undefined
 let failed=false,disposed=false
 async function load(){
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  if(disposed)return
  const {scene}=await new GLTFLoader().loadAsync(base+'crossing/diablo/diablo-vt.glb')
  if(disposed){disposeModel(scene);return}
  try{state=rig(w,roads,scene)}
  catch(e){disposeModel(scene);throw e}
 }
 void load().catch(e=>{if(!disposed){failed=true;console.warn('Diablo VT',e)}})
 return {
  ready:()=>!!state,
  failed:()=>failed,
  tick:(...args:Parameters<ReturnType<typeof rig>['tick']>)=>state?.tick(...args),
  drawMirrors:(r:T.WebGLRenderer,t:number,dt:number)=>state?.drawMirrors(r,t,dt)??false,
  hide:()=>state?.hide(),
  dispose(){disposed=true;state?.dispose();state=undefined}
 }
}

