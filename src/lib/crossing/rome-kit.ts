import * as T from 'three'
import type {Build,CarId} from './rome-fleet'

// Measured in the original GLB scene, metres, looking down -Z. Follow the
// bumper sweep, rocker line and wing mounting points of each individual car.
type Fit={
 width:number; nose:[number,number,number]; sill:[number,number]; tail:[number,number,number]
 deck:[number,number,number]; span:number
}
const shapes:Record<CarId,Fit>={
 dodge:  {width:.93,nose:[2.512,.23,.098],sill:[.906,.105],tail:[2.414,.09,.224],deck:[.455,2.185,1.016],span:.95},
 ferrari:{width:1.02,nose:[2.343,.415,.101],sill:[1.02,.124],tail:[2.255,.217,.132],deck:[.435,2.135,.835],span:1.04},
 diablo: {width:.995,nose:[2.346,.242,.105],sill:[.989,.094],tail:[2.031,.066,.329],deck:[.943,2.14,1.095],span:.95},
 panda:  {width:.738,nose:[1.758,.231,.222],sill:[.74,.214],tail:[1.718,.078,.256],deck:[.41,1.394,1.415],span:.794},
 twingo: {width:.777,nose:[1.746,.277,.162],sill:[.795,.155],tail:[1.718,.111,.16],deck:[.405,1.285,1.327],span:.807}
}
type Point=[number,number,number]
const carbon=0x293039,edge=0x687382,recess=0x0d1117,alloy=0xc4cfdd,trim=0x51f3b2

// One draw per removable component. Flat bevels retain their highlights
// independently of the adjacent faces. No changes to the imported GLB.
function panel(root:T.Group,name:string,mat:T.MeshStandardMaterial){
 const positions:number[]=[],colors:number[]=[],uv:number[]=[]
 const tint=new T.Color()
 function tri(a:Point,b:Point,c:Point,color:number){
  tint.setHex(color)
  for(const [x,y,z] of [a,b,c]){
   positions.push(x,y,z);colors.push(tint.r,tint.g,tint.b)
   uv.push((x+.41*z+.63*y)*14,(z-.46*x+y)*14)
  }
 }
 function loft(rows:Point[][],finish:number[]){
  const start=rows[0],end=rows[rows.length-1]
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length,color=finish[j]??carbon
    tri(a[j],b[j],b[k],color);tri(a[j],b[k],a[k],color)
   }
  }
  for(let j=2;j<start.length;j++){
   tri(start[0],start[j-1],start[j],carbon);tri(end[0],end[j],end[j-1],carbon)
  }
 }
 function plate(x:number,thickness:number,points:[number,number][],finish:number[]){
  loft([x-thickness/2,x+thickness/2].map(u=>points.map(([y,z])=>[u,y,z])),finish)
 }
 // Turned support or exposed fastener, with its axis in the YZ plane.
 function stay(x:number,y:number,z:number,Y:number,Z:number,r:number){
  const angle=Math.atan2(Z-z,Y-y),s=Math.sin(angle),c=Math.cos(angle)
  loft([[y,z],[Y,Z]].map(([v,w])=>Array.from({length:8},(_,i)=>{
   const a=i*Math.PI/4,b=r*Math.sin(a)
   return [x+r*Math.cos(a),v-b*s,w+b*c]
  })),[edge,alloy,alloy,edge,carbon,edge,edge,alloy])
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name=name;mesh.receiveShadow=mesh.castShadow=true
  root.add(mesh)
 }
 return {loft,plate,stay,finish}
}
function surface(){
 const data=new Uint8Array(16*16*4)
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const v=((x>>2)+(y>>2))%2?(x%4):(y%4),tone=[204,230,252,238][v]
  data.set([tone,tone,tone,255],4*(x+y*16))
 }
 const weave=new T.DataTexture(data,16,16)
 weave.wrapS=weave.wrapT=T.RepeatWrapping
 weave.generateMipmaps=true;weave.minFilter=T.LinearMipmapLinearFilter;weave.magFilter=T.LinearFilter
 weave.colorSpace=T.SRGBColorSpace;weave.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map:weave,vertexColors:true,metalness:.43,roughness:.34,side:T.DoubleSide})
 mat.name='CM Twill';return mat
}
export function fitKit(car:T.Group,build:Build):void{
 const previous=car.children.find(child=>child.name==='AeroKit')
 const level=build.tune===2?2:build.tune===1?1:0
 if(previous){
  if(previous.userData.level===level&&previous.userData.car===build.id)return
  previous.removeFromParent()
  const mat=(previous.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material
  previous.traverse(n=>{if(n instanceof T.Mesh)n.geometry.dispose()})
  mat.map?.dispose();mat.dispose()
 }
 if(!level)return
 const front=car.getObjectByName('WheelFL'),back=car.getObjectByName('WheelRL')
 if(!front||!back)return
 const kit=new T.Group(),mat=surface(),race=level===2
 kit.name='AeroKit';kit.userData={level,car:build.id}
 const {width:w,nose:[nose,sweep,lip],sill:[sill,height],tail:[tail,taper,pad],deck:[post,at,top],span}=shapes[build.id]
 // Leave the actual tyres their full turning and suspension envelopes.
 const after=front.position.z+front.position.y+.107,before=back.position.z-back.position.y-.097
 const frontLimit=front.position.z-front.position.y-.091,backLimit=back.position.z+back.position.y+.065
 const chin=panel(kit,'KitSplitter',mat),low=Math.max(.052,lip-(race?.077:.047))
 const reach=race?.178:.085
 const arc=(t:number)=>-nose+sweep*Math.abs(t)**3
 chin.loft(Array.from({length:31},(_,i)=>{
  const t=i/15-1,x=t*(w+(race?.071:.032)),z=arc(t)-reach
  const anchor=Math.min(frontLimit,arc(t)+.186)
  return [[x,low,z+.013],[x,low+.011,z],[x,low+.019,z],[x,low+.032,z+.029],
   [x,lip+.039,anchor-.04],[x,lip+.038,anchor],[x,low+.005,anchor]]
 }),[carbon,race?trim:edge,edge,carbon,recess,recess,recess])
 for(const sign of [-1,1]){
  const x=sign*(w+(race?.044:.011)),frontZ=arc(.97)-reach+.028
  chin.plate(x,.016,[[low+.014,frontZ],[low+.027,frontZ],[lip+(race?.167:.057),frontLimit-.029],
   [lip+.027,frontLimit-.006],[low+.009,frontLimit-.012]],[edge,trim,edge,edge])
  if(race){
   const z=arc(.49)
   chin.stay(sign*w*.49,low+.022,z-.137,lip+.132,z+.061,.012)
   chin.stay(sign*w*.49,low+.022,z-.137,low+.048,z-.101,.021)
  }
  const skirt=panel(kit,sign<0?'KitSkirtL':'KitSkirtR',mat)
  skirt.loft([0,.09,.62,.81,.94,1].map(t=>{
   const z=after+t*(before-after),y=Math.max(.054,height-(race?.071:.046))
   const inside=sign*(sill-.141),outer=sign*(sill+(race?.113:.067)-.047*(1-t))
   const kick=(race?.165:.062)*Math.max(0,(t-.78)/.22)
   return [[inside,y+.005,z],[outer,y,z],[outer,y+.019+kick,z],[outer-sign*.018,y+.03+kick,z],
    [outer-sign*.04,height+.029,z],[inside,height+.067,z]]
  }),[recess,carbon,race?trim:edge,edge,carbon,recess])
  skirt.finish()
 }
 chin.finish()
 const diffuser=panel(kit,'KitDiffuser',mat),base=Math.max(.074,pad-(race?.152:.101))
 const exit=(u:number)=>tail-taper*Math.abs(u)**3+(race?.155:.082)
 diffuser.loft(Array.from({length:21},(_,i)=>{
  const u=i/10-1,x=u*w*.89,z=exit(u)
  return [[x,base,backLimit],[x,base+.041,z],[x,base+.058,z],[x,pad+.076,z-.14],
   [x,pad+.062,backLimit]]
 }),[recess,edge,carbon,recess,recess])
 const fins=race?4:2
 for(let i=-fins;i<=fins;i++){
  const t=i/fins,z=exit(t)+.023
  diffuser.plate(t*w*.81,.017,[[base-.03,backLimit],[base-.02,z],[base+.089,z-.018],
   [base+.092,z-.079],[base+.029,backLimit]],[carbon,Math.abs(i)===fins?trim:edge,edge,carbon])
 }
 diffuser.finish()
 const wing=panel(kit,'KitWing',mat)
 if(build.id==='diablo'){
  // Keep the existing factory wing. Clamp new end fences to its tips.
  for(const side of [-1,1])wing.plate(side*post,.019,[[1.026,1.995],[1.042,2.321],[1.189,2.362],
   [race?1.236:1.182,2.291],[1.127,1.94]],[carbon,edge,trim,edge,carbon])
 }else{
  const roof=build.id==='panda'||build.id==='twingo'
  const high=top+(race?(roof?.205:.343):.099),mid=at+(race?.168:.086)
  for(const side of [-1,1]){
   wing.plate(side*post,.044,[[top-.042,at-.057],[top-.042,at+.05],[high,mid+.055],
    [high,mid-.043]],[recess,edge,carbon,edge])
   wing.plate(side*post,.106,[[top-.024,at-.084],[top-.024,at+.094],[top+.039,at+.088],[top+.039,at-.081]],[recess,edge,carbon,edge])
   for(const dz of [-.062,.066])wing.stay(side*post,top+.033,at+dz,top+.049,at+dz,.012)
   if(race)wing.plate(side*span,.016,[[high-.078,mid-.042],[high-.031,mid+.201],[high+.122,mid+.194],
    [high+.136,mid+.074],[high+.046,mid-.106]],[carbon,trim,edge,edge,carbon])
  }
  wing.loft(Array.from({length:21},(_,i)=>{
   const u=i/10-1,x=u*span*(race?1:.86),z=mid+.06*u*u,y=high+.042*u*u
   return [[x,y,z-.13],[x,y-.021,z-.044],[x,y+.021,z+.137],[x,y+.044,z+.137],
    [x,y+.02,z-.044],[x,y+.014,z-.12]]
  }),[edge,carbon,race?trim:edge,carbon,carbon,edge])
 }
 wing.finish()
 car.add(kit)
}
