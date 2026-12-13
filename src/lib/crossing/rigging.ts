import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {level} from './ocean.ts'

const tau=2*Math.PI

// Coordinates in the second boat's frame. The luff is held by three
// lashings, on the near side of the mast and clear of the port stay.
export function canvasSail(high:boolean){
 const cols=high?36:20,rows=high?24:12
 const sail=new T.PlaneGeometry(1,1,cols,rows)
 const {position,uv}=sail.attributes
 for(let i=0;i<position.count;i++){
  const a=i%(cols+1)/cols,b=Math.floor(i/(cols+1))/rows
  uv.setXY(i,a*b*3.47,4.68*b-.48*a*b)
 }
 for(const attribute of [position,sail.attributes.normal]){
  if(attribute instanceof T.BufferAttribute)attribute.setUsage(T.DynamicDrawUsage)
 }
 function billow(t:number,motion:number){
  const wind=t*motion
  const pressure=.78+.22*Math.sin(wind*1.73)+.16*Math.sin(.84*wind)
  for(let i=0;i<position.count;i++){
   const a=i%(cols+1)/cols,b=Math.floor(i/(cols+1))/rows
   const crease=Math.sin(18*a+wind*1.6-4*b)
   const edge=(.032+.023*Math.sin(71*a)+.08*a**8)*b**9
   const belly=b*Math.sin(Math.PI*a)
   const flutter=a*b*(.026*crease+.028*Math.sin(3.1*wind-5*b-3*a))
   position.setXYZ(i,-.054-1.04*a*b,2.053-1.42*b+.158*a*b+edge,
    .073+belly*(.297*pressure+.023*crease)+flutter)
  }
  position.needsUpdate=true
  sail.computeVertexNormals()
 }
 billow(0,1)
 // Bound the swept volume, including the free edge in the strongest gust.
 sail.boundingSphere=new T.Sphere(new T.Vector3(-.57,1.35,.2),.99)
 return {sail,billow}
}

// Sample the ends and sides along the actual heading, not the world axes.
// A damped response separates the mast's roll from the short surface chop.
export function trimSkiff(){
 let init=false
 const x=new T.Vector3(),v=new T.Vector3(),goal=new T.Vector3()
 return (skiff:T.Group,t:number,delta:number,motion:number)=>{
  const yaw=.27+.14*Math.sin(t*.41)*motion
  const cos=Math.cos(yaw),sin=Math.sin(yaw)
  const sample=(a:number,b:number)=>level(skiff.position.x+a*cos+b*sin,skiff.position.z+b*cos-a*sin,t)
  const fore=sample(1.24,0),aft=sample(-1.24,0)
  const port=sample(0,-.485),starboard=sample(0,.485)
  goal.set(Math.atan2(port-starboard,.97)*.62,
   .131+(fore+aft+port+starboard+sample(0,0)*2)/6,Math.atan2(fore-aft,2.48)*.87)
  if(!init){x.copy(goal);init=true}
  const dt=Math.min(.05,delta)/4
  for(let i=0;i<4;i++){
   v.x+=((goal.x-x.x)*28-v.x*7.9)*dt
   v.y+=((goal.y-x.y)*83-v.y*12.7)*dt
   v.z+=((goal.z-x.z)*45-v.z*9.3)*dt
   x.addScaledVector(v,dt)
  }
  skiff.position.y=x.y
  skiff.rotation.set(x.x*motion,yaw,x.z*motion,'YXZ')
 }
}

// A rolled spare sail with a stitched selvedge, two cinches and exposed
// spiral ends. Bindings flatten underneath so they sit on the thwart.
export function spareSail(linen:T.Material,band:T.Material,brass:T.Material,high:boolean){
 const bundle=new T.Group()
 bundle.position.set(.352,.557,-.72)
 const n=high?64:32,rows=high?48:24
 const roll=new T.PlaneGeometry(1,1,n,rows)
 const {position,uv}=roll.attributes
 const curve=(x:number,a:number,extra=0)=>{
  const pleats=Math.sin(11*a+x*6)+.48*Math.sin(22*a-7*x)
  const bind=Math.exp(-((Math.abs(x)-.112)**2)/.00061)
  const r=.056+.0013*pleats-.003*bind+extra
  return new T.Vector3(x,Math.max(-.057,r*Math.cos(a)),1.12*r*Math.sin(a))
 }
 for(let i=0;i<position.count;i++){
  const u=i%(n+1)/n,x=(.5-Math.floor(i/(n+1))/rows)*.352
  const p=curve(x,u*tau)
  position.setXYZ(i,p.x,p.y,p.z);uv.setXY(i,u*1.24,x*3.33)
 }
 roll.computeVertexNormals()
 const fabric:T.BufferGeometry[]=[roll],ties:T.BufferGeometry[]=[],seams:T.BufferGeometry[]=[]
 const path=(steps:number,at:(s:number)=>T.Vector3,r:number)=>
  new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:steps+1},(_,i)=>at(i/steps))),steps,r,high?7:5)
 seams.push(path(rows,s=>curve((s-.5)*.352,1.23,.0006),.0014))
 for(const side of [-1,1]){
  const cap=new T.CircleGeometry(.054,n).scale(1.12,1,1).rotateY(side*Math.PI/2).translate(side*.176,0,0)
  fabric.push(cap)
  seams.push(path(n*3,s=>new T.Vector3(.176*side,.052*s*Math.cos(21*s),.058*s*Math.sin(21*s)),.0016))
  const belt=new T.PlaneGeometry(1,1,n,2)
  const q=belt.attributes.position
  for(let i=0;i<q.count;i++){
   const p=curve(side*.112-q.getY(i)*.018,i%(n+1)/n*tau,.003)
   q.setXYZ(i,p.x,p.y,p.z)
  }
  belt.computeVertexNormals();ties.push(belt)
  seams.push(new T.SphereGeometry(.006,12,8).scale(1,.53,1).translate(side*.112,.057,0))
 }
 function batch(parts:T.BufferGeometry[],material:T.Material){
  bundle.add(new T.Mesh(mergeGeometries(parts),material))
  parts.forEach(g=>g.dispose())
 }
 batch(fabric,linen);batch(ties,band);batch(seams,brass)
 return bundle
}
