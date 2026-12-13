import * as T from 'three'

// Night birds leave the upper arcade in waves. Each wing has a hinged elbow,
// a lagging wrist and separated pinions. A single dynamic mesh for the flock.
export function flightFromXII(parent:T.Group,high:boolean){
 const count=high?53:27
 const geo=new T.BufferGeometry(),indices:number[]=[]
 const per=7+2*16
 const vertices=new T.BufferAttribute(new Float32Array(count*per*3),3)
 vertices.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<count;i++){
  const n=i*per
  indices.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4,n+2,n+4,n+5,n+6,n+3,n+4)
  for(const off of [n+7,n+23]){
   indices.push(n+1,off,off+1,n+1,n+4,off+1,off,off+2,off+3,off,off+1,off+3)
   for(let j=0;j<6;j++)indices.push(off+2,off+4+j*2,off+5+j*2)
   for(let j=1;j<6;j++)indices.push(off+2,off+4+j*2,off+3+j*2)
  }
 }
 geo.setAttribute('position',vertices);geo.setIndex(indices)
 const birds=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:0x100f16}))
 birds.visible=false;birds.frustumCulled=false;parent.add(birds)
 let seed=1273
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pattern=Array.from({length:count},(_,i)=>({
  delay:(i%4)*.26+rand()*.63,phase:rand()*Math.PI*2,
  z:(rand()-.5)*23,y:7+12*(i%3)+rand()*1.72,speed:13+rand()*5,
  size:.91+.42*rand(),beat:21.3+rand()*4.25,side:i%4===0?-1:1
 }))
 return (time:number)=>{
  birds.visible=time>0&&time<9
  if(!birds.visible)return
  let k=0
  for(const b of pattern){
   const t=Math.max(0,time-b.delay)
   const theta=b.phase+t*b.beat
   const x=94.4+b.speed*t-1.42*t*t
   const y=b.y+3.45*t+t*t*.27+.15*Math.sin(theta-.57)
   const z=b.z+b.side*(t*3.86+t*t*1.41)
   const dir=Math.atan2(b.side*(3.86+2.82*t),b.speed-2.84*t)
   const ax=Math.cos(dir)*b.size,az=Math.sin(dir)*b.size
   function point(f:number,v:number,r:number){
    vertices.setXYZ(k++,x+ax*f-az*r,y+(v+f*.23)*b.size,z+az*f+ax*r)
   }
   point(.386,0,0);point(.167,.051,0);point(.151,-.034,-.087);point(.15,-.034,.087)
   point(-.183,-.049,0);point(-.422,-.078,-.151);point(-.422,-.078,.151)
   const hinge=Math.sin(theta)*.293,wrist=Math.sin(theta-.912)*.221
   for(const side of [-1,1]){
    point(.129,hinge,.29*side);point(-.133,hinge,.29*side)
    point(.088,hinge+wrist*.49,.438*side);point(-.124,hinge+wrist*.49,.438*side)
    for(let j=0;j<6;j++){
     const span=.77-.024*j-.012*(j-2)**2,u=.045-.053*j
     point(u,hinge+wrist,side*span);point(u-.043,hinge+wrist*.74,side*(span-.083))
    }
   }
  }
  vertices.needsUpdate=true
 }
}
