import * as T from 'three'

// Cross section in mm, travelling from the inside backboard, over the lip
// and around the outside to the rear. The material describes the next face.
type Finish='ivory'|'steel'|'slate'
type Section=[radius:number, depth:number, finish:Finish, tide?:number]
const profile:Section[]=[
 [307,-23,'slate'],[307,7,'slate'],[304,9,'steel'],
 [304,12,'steel'],[304.5,14,'steel'],[305.5,15,'steel'],[307,15.4,'steel'],
 [308.5,15,'slate'],[309,14.4,'slate'],[310,14.4,'steel'],
 [310.5,15.5,'steel'],[311.5,16,'slate'],
 // A small silver wave and a finer wake set into the dark channel.
 [312.65,16,'slate',0],[314.8,16,'steel',1],[315.1,16.26,'steel',1],[315.45,16,'slate',1],
 [316.65,16,'steel',1],[317.2,16.52,'steel',1],[317.9,16.52,'steel',1],
 [318.45,16,'slate',1],[320.85,16,'slate',0],[322,16,'steel'],
 [322.8,17.2,'steel'],[324.6,17.2,'slate'],[325,16.4,'ivory'],
 [326,17.4,'ivory'],[327,19.1,'ivory'],[329,21.4,'ivory'],
 [331.5,22.7,'ivory'],[334,23,'ivory'],[336.5,22.65,'ivory'],
 [339,21.6,'ivory'],[341,19.5,'ivory'],[342,17.3,'ivory'],
 [342.2,14,'steel'],[342.2,11,'ivory'],[342.2,-28,'ivory'],
 [341.7,-30,'ivory'],[340.4,-31.6,'slate'],[338,-32,'slate'],
 [336,-33,'slate'],[336,-49,'slate'],[335,-51,'slate'],[333,-52,'slate']
]

function stock(color:number,roughness:number,metalness:number){
 const xyz:number[]=[],uv:number[]=[],indices:number[]=[]
 function point(x:number,y:number,z:number,u:number,v:number){
  xyz.push(x*.001,y*.001,z*.001)
  uv.push(u/240,v/240)
  return xyz.length/3-1
 }
 function finish(parent:T.Group,name:string){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}))
  part.name=name
  part.castShadow=part.receiveShadow=true
  parent.add(part)
  return part
 }
 return {point,indices,finish}
}

// Each corner follows the same diagonal across every section. Adjacent
// rails therefore meet at a 45° mitre, with no overlapping box ends.
export function portalFrame(mir:T.Group,lite:boolean){
 const slate=stock(0x263336,.43,.34)
 const parts={slate,ivory:stock(0xe4ddca,.39,.04),steel:stock(0xb9c7c5,.31,.81)}
 // The glass is 612 × 1120. Its edge at z=6 fits into the rebate
 // between the lip and the rear plate without intersecting either.
 function plate([r,z]:Section,front:boolean){
  const h=r+254
  const [a,b,c,d]=[[-r,-h],[r,-h],[r,h],[-r,h]].map(([x,y])=>slate.point(x,y,z,x,y))
  if(front)slate.indices.push(a,b,c,a,c,d)
  else slate.indices.push(a,c,b,a,d,c)
 }
 plate(profile[0],true)
 plate(profile[profile.length-1],false)
 for(const [nx,ny] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const waves=nx?9:5,steps=waves*(lite?10:20)
  function row(kind:Finish,[r,z,,tide]:Section,arc:number){
   const half=r+254*Math.abs(nx),n=tide===undefined?1:steps
   return Array.from({length:n+1},(_,i)=>{
    const t=i/n,u=(2*t-1)*half
    // Ease the chasing to zero at each joint, including its derivative.
    const phase=t*waves*Math.PI*2
    const offset=tide?2.45*Math.sin(phase)*Math.sin(phase*.5)**2:0
    return parts[kind].point(nx*(r+offset)-ny*u,ny*(r+254+offset)+nx*u,z,u,arc)
   })
  }
  let arc=0,previous:number[]=[]
  for(let i=0;i<profile.length-1;i++){
   const [r,z,kind]=profile[i],next=profile[i+1]
   // Share normals along a curved section, split them at material seams.
   const a=profile[i-1]?.[2]===kind?previous:row(kind,profile[i],arc)
   arc+=Math.hypot(next[0]-r,next[1]-z)
   const b=row(kind,next,arc)
   const index=parts[kind].indices
   // Only the two wave crests need longitudinal subdivisions. A fan on
   // the flat channel floor keeps its boundary welded to each long edge.
   if(a.length===b.length){
    for(let j=1;j<a.length;j++)index.push(a[j-1],b[j-1],b[j],a[j-1],b[j],a[j])
   }else if(a.length===2){
    for(let j=1;j<b.length;j++)index.push(a[0],b[j-1],b[j])
    index.push(a[0],b[b.length-1],a[1])
   }else{
    for(let j=1;j<a.length;j++)index.push(a[j-1],b[1],a[j])
    index.push(a[0],b[0],b[1])
   }
   previous=b
  }
 }
 slate.finish(mir,'Tide · recessed backing')
 parts.ivory.finish(mir,'Tide · satin ivory')
 return parts.steel.finish(mir,'Tide · brushed nickel')
}
