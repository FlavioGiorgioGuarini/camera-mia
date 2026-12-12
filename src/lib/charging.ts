import * as T from 'three'
import {parts} from './fittings.ts'

// Local units for the parts below are millimetres. Rotate the lid about
// the metal hinge at the back, rather than translating a second solid box.
export function charging(root:T.Group,lite:boolean){
 const {panel,disc,pivot,mesh}=parts(lite)
 const scale=pivot(root);scale.scale.setScalar(.001)
 const glaze=new T.MeshStandardMaterial({color:0xe9e9ee,roughness:.245})
 const lining=new T.MeshStandardMaterial({color:0xc2c3c7,roughness:.41})
 const nickel=new T.MeshStandardMaterial({color:0x9ea0a6,roughness:.28,metalness:.65})
 const gasket=new T.MeshStandardMaterial({color:0x4e5053,roughness:.54})
 const port=new T.MeshStandardMaterial({color:0x0b0c0e,roughness:.59})
 const lamp=new T.MeshStandardMaterial({color:0x818682,emissive:0x36ee78,emissiveIntensity:0})
 const bulge=(g:T.Group,m:T.Material,x:number,y:number,z:number,a:number,b:number,c:number)=>{
  const o=mesh(g,new T.SphereGeometry(1,lite?13:24,lite?9:16),m,x,y,z)
  o.scale.set(a,b,c);return o
 }
 // Sweep the rounded racetrack contour through the lower and upper shells.
 function shell(g:T.Group,profile:number[][]){
  const n=lite?28:56,pos:number[]=[],uv:number[]=[],ind:number[]=[]
  const round=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),.77)
  for(const [j,[w,d,h]] of profile.entries())for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n
   pos.push(w*round(Math.cos(a)),h,d*round(Math.sin(a)));uv.push(i/n,j/profile.length)
   const k=n*j+i,b=n*j+(i+1)%n
   if(j)ind.push(k-n,k,b,b,b-n,k-n)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ind);geo.computeVertexNormals()
  mesh(g,geo,glaze)
 }
 shell(scale,[[0,0,-16],[18,6,-16],[23,8,-15.8],[26.8,9.3,-14.5],[29,10.38,-12],[30.1,10.99,-8],[30.3,11.3,-1],[30.25,11.2,9],[30,11,10],[28,9.7,10],[27,9.2,8],[0,0,7]])
 const lid=pivot(scale,0,10,-11.45),cap=pivot(lid,0,-10,11.45)
 shell(cap,[[0,0,23.5],[17,5.75,23.5],[22,7.85,22.9],[25,8.88,20.78],[27.2,9.3,18.3],[27.7,9.45,12.5],[27.9,9.7,10.3],[29.8,11,10.3],[30.12,11.16,11],[29.92,10.99,17.4],[29,10.75,21],[26.4,9.38,24],[23,8.14,25.25],[19,6,25.82],[12,4,26],[0,0,26]])
 // Two separate sockets receive the silicone tips under the dome.
 for(const d of [-1,1]){
  const cup=new T.SphereGeometry(1,lite?14:28,lite?6:14,0,2*Math.PI,0,Math.PI/2)
  cup.scale(11.9,10.96,9.13)
  // The inside of the bowl faces down with the lid closed.
  cup.scale(-1,1,1)
  const n=cup.attributes.normal
  for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
  mesh(cap,cup,lining,d*13.3,11.8,0)
 }
 bulge(cap,glaze,0,17.4,0,2.1,5.6,8.7)
 panel(scale,nickel,0,9,-11.18,24,3.8,.87,.38)
 disc(scale,nickel,0,10,-11.45,1.1,24).rotation.z=Math.PI/2
 bulge(scale,lining,0,8.2,0,29,1.93,10.2)
 bulge(scale,gasket,0,9.25,11,9,.67,.34)
 bulge(scale,lamp,0,1.7,11.26,.78,.78,.17)
 panel(scale,nickel,0,-15.9,0,10,.39,3.64,.17)
 panel(scale,port,0,-16.081,0,8.3,.16,2.52)
 const buds:T.Group[]=[]
 for(const s of [-1,1]){
  const ear=pivot(scale,13.3*s,9.3,-.25)
  buds.push(ear)
  bulge(scale,gasket,s*13.4,9.76,0,11,.59,8.5)
  bulge(ear,glaze,0,4,.5,8,7.36,8.1).rotation.z=-.49*s
  bulge(ear,glaze,s*3,-1,4,3.8,6,3.87)
  bulge(ear,lining,-6.8*s,3,-.45,4.7,4.8,5.6)
  bulge(ear,port,-10*s,3,-.5,1.65,2.8,3.3)
  bulge(ear,port,-s,10.9,1,1.24,.52,3).rotation.y=-.44*s
  bulge(ear,port,3.7*s,3.5,7.62,1.15,2.57,.54).rotation.z=-.43*s
  bulge(ear,nickel,-3.3*s,5.4,7.9,.8,.86,.27)
 }
 return {moving:[lid,...buds],pose:(t:number)=>{
  lid.rotation.x=-1.87*t
  lamp.emissiveIntensity=2.2*t
  for(const [i,ear] of buds.entries()){
   const k=T.MathUtils.smoothstep(t,.7+.04*i,1)
   ear.rotation.z=(i?1:-1)*k*.16;ear.position.y=9.3+.64*k
  }
 }}
}
