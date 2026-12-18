import * as T from 'three'
import type {Build} from './rome-fleet'
import {powertrain} from './rome-powertrain'
import {vehicleDocs} from './rome-specs'

type Part={name:string;mesh:T.Mesh}
type Motion={mesh:T.Mesh;rest:T.Vector3;delta:T.Vector3}
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const labels:Record<string,string>={
 FL:'Front left',FR:'Front right',RL:'Rear left',RR:'Rear right'
}
const finishes:Record<string,string>={
 carpaint:'Paintwork',paint:'Paintwork',body:'Paintwork',dark_plastic:'Trim',plastics:'Trim',
 aclnt_dark:'Upholstery',alcantra:'Upholstery',alcantara:'Upholstery',stitch:'Stitching',
 int_plastic_2:'Trim',leather_2:'Leather',greenglass:'Tinted glass',darkglass:'Tinted glass',
 clearglass:'Glass',int_glass:'Glass',glass_int:'Glass',glazing:'Glass',brakedisk:'Brake disc',
 rims:'Rim',roadtyre:'Tyre',ext_tyres:'Tyre',tire:'Tyre',rimbolts:'Rim bolts',
 wheelbadge:'Badge',brakedecal:'Brake decal',steeringbadge:'Badge',seatbadge:'Badge',
 tailight:'Tail light',daytime_lights:'Running lights',glassnlights:'Lens',glossymetal:'Polished metal'
}
function finish(name:string){
 const key=name.toLowerCase().replace(/^twingo-rig/,'').replace(/\.\d+$/,'')
 if(finishes[key])return finishes[key]
 if(!key||/^(material|wire_|object|[0-9])/.test(key))return ''
 return key.replace(/[_-]+/g,' ').replace(/\b[a-z]/g,s=>s.toUpperCase())
}

// Alignment is inherited from the garage GLBs: +Y up, -Z towards the nose.
// A combined primitive stays intact. Names describe a visual assembly, not
// a manufacturer part number inferred from a material or an exporter's UUID.
function plan(path:string,mat:string,p:T.Vector3,size:T.Vector3,delta:T.Vector3){
 const side=Math.abs(p.x)<.035?0:Math.sign(p.x),end=Math.sign(p.z)
 const corner=path.match(/(?:^|\/)(?:wheel|brake)(FL|FR|RL|RR)(?:$|\/)/i)
 if(corner){
  const tag=corner[1].toUpperCase(),brake=/brake|disc|caliper|brembo/i.test(path+' '+mat)
  const axle=brake?.44:/tyre|tire/i.test(mat)?.93:/rim$|rims|wheel$/i.test(mat)?1.39:1.75
  delta.set((tag[1]==='L'?-1:1)*axle,0,tag[0]==='F'?-.34:.34)
  return labels[tag]+(brake?' brake':' wheel')
 }
 if(/KitSplitter/.test(path)){delta.set(0,-.32,-1.03);return 'Front splitter'}
 if(/KitSkirt/.test(path)){delta.set(1.34*side,-.26,0);return side<0?'Left skirt':'Right skirt'}
 if(/KitWing/.test(path)){delta.set(0,.91,.85);return 'Rear wing'}
 if(/KitDiffuser/.test(path)){delta.set(0,-.32,1.03);return 'Rear diffuser'}
 if(/steering/i.test(path)){delta.set(-.34,.93,-.33);return 'Steering'}
 if(/GearLever/.test(path)){delta.set(.1,.92,0);return 'Gear selector'}
 if(/door_?[lr]|door_frame/i.test(path)){
  delta.set(side*(/glass/i.test(mat)?1.44:1.1),.18+.45*p.y,.34*p.z)
  return side<0?'Left door':side>0?'Right door':'Door frame'
 }
 if(/mirror/i.test(mat)){delta.set(1.61*side,.73,.4*p.z);return 'Mirrors'}
 if(/trunk/i.test(path)){delta.set(.4*p.x,.5,.92);return 'Boot'}
 if(/exhaust/i.test(mat)){delta.set(.55*p.x,-.14,.91);return 'Exhaust'}
 if(/turn_signal/i.test(path)||/light|lens|signal|reverse|reflector|amber|stop|redglass|tailight/i.test(mat)){
  delta.set(.54*p.x,.27,Math.abs(p.z)>.4?1.05*end:.3*p.z)
  return p.z<-.4?'Front lighting':p.z>.4?'Rear lighting':'Lighting'
 }
 if(/DriverGlass/.test(path)||/glass|window|windshield|glazing/i.test(mat)){
  delta.set(.63*p.x,1.06,.47*p.z)
  return 'Glazing'
 }
 if(/seat/i.test(path+' '+mat)){delta.set(.89*p.x,.84,.48*p.z);return 'Seats'}
 if(/dashboard|torpedo|console|pedal/i.test(path)||/cluster|display|nav|dials|switch/i.test(mat)){
  delta.set(.64*p.x,.74+.21*p.y,-.66);return 'Controls'
 }
 if(/interior/i.test(path)||/leather|stitch|interior|_int|cloth|alc[an]|carpet|belt/i.test(mat)){
  delta.set(.88*p.x,.47+.35*p.y,.49*p.z);return 'Cockpit'
 }
 if(/body|paint/i.test(mat)){delta.set(.45*p.x,.44,.31*p.z);return 'Bodywork'}
 if(/floor/i.test(mat)||p.y<.24&&size.z>1){delta.set(.54*p.x,-.45,.32*p.z);return 'Underbody'}
 delta.set(.86*p.x,.69*(p.y-.53),.53*p.z)
 return Math.abs(p.z)>1.1?(end===1?'Rear section':'Front section'):
  Math.abs(p.x)>.48?(side===1?'Right side':'Left side'):'Bodywork'
}

export function explode(source:T.Group,build:Build){
 const root=new T.Group(),parts:Part[]=[],motions:Motion[]=[]
 const owned=new Set<T.Material|T.BufferGeometry>(),counts=new Map<string,number>()
 const occupied=new Set<string>(),box=new T.Box3(),point=vec(),size=vec()
 root.name='Assembly'
 function copyMaterial(m:T.Material){
  const result=m.clone()
  owned.add(result)
  return result
 }
 function register(mesh:T.Mesh,caption:string,delta:T.Vector3){
  const n=(counts.get(caption)??0)+1
  counts.set(caption,n)
  mesh.name=n===1?caption:caption+' · '+n
  parts.push({name:mesh.name,mesh})
  motions.push({mesh,rest:mesh.position.clone(),delta})
 }
 // Spread co-located material layers and tiny controls across nearby lanes.
 // All slot assignment happens once; scrubbing the slider is reversible.
 function reserve(delta:T.Vector3){
  const x=point.x+delta.x,y=point.y+delta.y,z=point.z+delta.z
  for(let i=0;i<256;i++){
   const r=.108*Math.sqrt(i),angle=i*2.39996323
   const dx=r*Math.cos(angle),dy=r*Math.sin(angle)
   const cell=Math.round((x+dx)*9)+','+Math.round((y+dy)*9)+','+Math.round(z*9)
   if(occupied.has(cell))continue
   occupied.add(cell)
   delta.x+=dx;delta.y+=dy
   return
  }
 }
 function visit(obj:T.Object3D,parent:T.Matrix4,path:string){
  const matrix=new T.Matrix4()
  if(obj.matrixAutoUpdate)matrix.compose(obj.position,obj.quaternion,obj.scale)
  else matrix.copy(obj.matrix)
  matrix.premultiply(parent)
  path+='/'+obj.name
  if(obj instanceof T.Mesh){
   const original:T.Material|T.Material[]=obj.material
   const material=Array.isArray(original)?original.map(copyMaterial):copyMaterial(original)
   const mesh=new T.Mesh(obj.geometry,material)
   // Keep the entire affine matrix. Flattening scaled nested nodes by TRS
   // alone would lose shear and could move a rim away from its brake disc.
   mesh.matrixAutoUpdate=false
   mesh.matrix.copy(matrix)
   matrix.decompose(mesh.position,mesh.quaternion,mesh.scale)
   mesh.renderOrder=obj.renderOrder
   const g:T.BufferGeometry=obj.geometry
   if(g.boundingBox)box.copy(g.boundingBox)
   else box.setFromBufferAttribute(g.getAttribute('position') as T.BufferAttribute)
   box.applyMatrix4(matrix).getCenter(point)
   box.getSize(size)
   const name=(Array.isArray(original)?original[0]:original)?.name??''
   const delta=vec(),assembly=plan(path,name,point,size,delta),surface=finish(name)
   reserve(delta)
   root.add(mesh)
   register(mesh,surface?assembly+' / '+surface:assembly,delta)
  }
  for(const child of obj.children)visit(child,matrix,path)
 }
 // Ignore the showroom turntable and its placement in the factory.
 const origin=new T.Matrix4()
 for(const child of source.children)visit(child,origin,'')
 const motorStart=parts.length,stock=vehicleDocs[build.id].cylinders
 const motor=powertrain(stock+2*build.tune,stock>=8)
 const rear=build.id==='ferrari'||build.id==='diablo'
 const deck=rear?1.42:build.id==='dodge'?-1.48:-1.07
 root.add(motor)
 for(const mesh of motor.children){
  if(!(mesh instanceof T.Mesh))continue
  owned.add(mesh.geometry)
  // Generated engine assemblies share a few materials. Assign each its own
  // instance so that isolating one piston never changes another one.
  const base:T.Material=mesh.material
  owned.add(base)
  mesh.material=copyMaterial(base)
  register(mesh,mesh.name,mesh.userData.explode)
 }
 let previous=-1,closed=false
 function spread(factor:number){
  const t=T.MathUtils.clamp(factor||0,0,1)
  if(closed||previous===t)return
  previous=t
  const lift=T.MathUtils.smoothstep(t,0,.8),open=T.MathUtils.smoothstep(t,.34,1)
  motor.visible=t>0
  motor.position.set(0,.52+lift*2.42,deck)
  for(let i=0;i<motions.length;i++){
   const {mesh,rest,delta}=motions[i]
   mesh.position.copy(rest).addScaledVector(delta,i<motorStart?t:open)
   if(!mesh.matrixAutoUpdate){
    mesh.matrix.setPosition(mesh.position)
    mesh.matrixWorldNeedsUpdate=true
   }
  }
  root.updateMatrixWorld(true)
 }
 function dispose(){
  if(closed)return
  closed=true
  root.removeFromParent()
  for(const item of owned)item.dispose()
  owned.clear();motor.clear();root.clear()
  parts.length=motions.length=0
 }
 spread(0)
 return {root,parts,motorStart,spread,dispose}
}
