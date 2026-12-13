import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// A sculpted right-handed mouse. All control profiles below are millimetres.
export function ergonomic(parent:T.Group,lite:boolean) {
 const shell=new T.Group();shell.scale.setScalar(.001);shell.position.y=-.025;parent.add(shell)
 const graphite=new T.MeshStandardMaterial({color:0x24252a,roughness:.5})
 const grip=new T.MeshStandardMaterial({color:0x17181c,roughness:.84})
 const inset=new T.MeshStandardMaterial({color:0x07080b,roughness:.62})
 const metal=new T.MeshStandardMaterial({color:0x87878a,metalness:.65,roughness:.29})
 const add=(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);shell.add(mesh);return mesh
 }
 // Outline, crest height and thumb-side flare along the palm.
 const stations=[
  [-60,  1, 3, 5,0],[-58,  1,18,16,0],[-53, 1,27,19,0],
  [-37,  0,30,26,2],[-16, 0,30,35,7],[ 9,-1,31,45,13],
  [ 26, -1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5, 2,7,0]
 ]
 const width=new T.CatmullRomCurve3(stations.map(([z,x,w])=>new T.Vector3(x,w,z)),false,'catmullrom')
 const relief=new T.CatmullRomCurve3(stations.map(([z,,,h,f])=>new T.Vector3(h,f,z)),false,'catmullrom')
 function profile(t:number,u:number){
  const w=width.getPoint(t),h=relief.getPoint(t)
  const x=w.x+u*w.y
  const y=5+(h.x-5)*(1-.32*u**4-.156*u-.088*u*u)
  return new T.Vector3(x,y,w.z)
 }
 function patch(m:T.Material,at:(t:number,u:number)=>T.Vector3){
  const cols=lite?12:26,rows=lite?28:52,points=[],ix=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const k=i*(cols+1)+j
   points.push(at(i/rows,j/cols))
   if(i<rows&&j<cols)ix.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)
  }
  const geo=new T.BufferGeometry().setFromPoints(points)
  geo.setIndex(ix);geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(points.length*2),2));geo.computeVertexNormals()
  return add(geo,m)
 }
 // The two click plates and the palm rest are separated by a recessed seam.
 patch(inset,(t,u)=>profile(t,u*2-1).add(new T.Vector3(0,-1.7,0)))
 patch(graphite,(t,u)=>profile(.445+.555*t,u*2-1))
 for(const s of [-1,1]){
  patch(graphite,(t,u)=>profile(.436*t,s<0?u*.977-1:.023+u*.977))
  patch(grip,(t,u)=>{
   const p=profile(t,s),k=s<0?1-u:u
   const wing=s<0?relief.getPoint(t).y:0
   p.x+=s*(wing*k**5+1.6*Math.sin(k*Math.PI*2))
   p.y=p.y*(1-k)+2*k
   return p
  })
 }
 patch(inset,(t,u)=>{const a=profile(t,1-u*2);a.y=1.98;a.x-=u*relief.getPoint(t).y;return a})
 for(const end of [0,1])patch(grip,(_,u)=>{const p=profile(end,(end?1-2*u:2*u-1));p.y=2+_*(p.y-2);return p})
 // PTFE glides meet the underside at 1.98 mm. The neutral pivot
 // lies exactly 25 mm above the shelf in the assembled workstation.
 for(const z of [-39,36])for(const x of [-16,13]){
  add(new RoundedBoxGeometry(11,1.98,14,1,.95),grip,x,.99,z)
 }
 function roller(x:number,y:number,z:number,r:number,d:number,side=false){
  const assembly=new T.Group();shell.add(assembly);assembly.position.set(x,y,z)
  if(side)assembly.rotation.y=Math.PI/2
  const cylinder=new T.Mesh(new T.CylinderGeometry(r,r,d,32),metal)
  cylinder.rotation.z=Math.PI/2;assembly.add(cylinder)
  for(let j=0;j<28;j++){
   const a=j*Math.PI/14
   const ridge=new T.Mesh(new T.BoxGeometry(d-.5,.48,.68),grip)
   ridge.position.set(0,Math.sin(a)*r,Math.cos(a)*r);ridge.rotation.x=-a;assembly.add(ridge)
  }
 }
 add(new RoundedBoxGeometry(11,7,23,2,3),inset,0,24,-33).rotation.x=-.37
 roller(0,26,-32,7.3,8)
 roller(-31,20,-17,5.3,19,true)
 add(new RoundedBoxGeometry(8,3,7,2,1.4),inset,0,36,-13).rotation.x=-.35
 for(const z of [-19,-5])add(new RoundedBoxGeometry(4,4,12,2,1.5),inset,-30,12,z)
 add(new RoundedBoxGeometry(12,2,11,2,1),graphite,-36,3,9)
 for(let row=0;row<8;row++){
  const path=[]
  for(let i=0;i<=12;i++){
   const p=profile(.45+i*.019+row*.012,-1),k=.15+row*.075
   const wing=relief.getPoint(.45+i*.019+row*.012).y
   p.x-=wing*k**5+1.6*Math.sin(k*Math.PI*2)+.08
   p.y=p.y*(1-k)+2*k;path.push(p)
  }
  add(new T.TubeGeometry(new T.CatmullRomCurve3(path),14,.38,4,false),graphite)
 }
}
