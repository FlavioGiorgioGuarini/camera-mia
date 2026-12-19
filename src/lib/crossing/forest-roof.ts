import * as T from 'three'
import type {Terrain} from './forest-land'
import {foundation,shard} from './forest-shards.ts'

// Indices refer to the page site, independent of collection order. The
// clearance is inscribed between the remaining beams or slab edges.
const barn={x:30,z:18,y:7.645,width:11,radius:1.84}
const bunker={x:-34,z:-4,y:4.01,width:15,radius:2}
export const roofSite=(i:number)=>i===2?barn:i===3?bunker:undefined
type Roof={intact:T.Mesh;torn:T.Mesh}

export function roofDamage(field:Terrain,root:T.Group,glow:T.Texture,high:boolean,hay:Roof,slab:Roof){
 function build(i:number,{intact,torn}:Roof){
  const {x,z,y,width,radius:r}=roofSite(i)!
  torn.visible=false
  // Only release the central collider. Eaves, low doorways and walls
  // continue to obstruct a tall body, including previously cached limb rays.
  const overhead=(a:number,b:number,w:number,d:number)=>field.rect(x+a,z+b,w,d,0,0,true)
  for(const s of [-1,1]){
   const side=width/2-r,end=6.25-r
   overhead(s*(r+side/2),0,side,12.5)
   overhead(0,s*(r+end/2),2*r,end)
  }
  const panel=overhead(0,0,2*r,2*r)
  const metal=i===2,n=high?48:22
  const {geometry,corners}=shard(metal,high),ground=foundation(field)
  const rubble=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({
   metalness:metal?.53:.08,roughness:metal?.64:.97,vertexColors:true
  }),n)
  rubble.receiveShadow=true
  rubble.instanceMatrix.setUsage(T.DynamicDrawUsage)
  // Bounds cover the entire flight and slide. Avoid rescanning all instances
  // on every animation frame, including on the compact profile.
  rubble.boundingSphere=new T.Sphere(new T.Vector3(x,y*.5,z),Math.hypot(y*.5+1,4.6))
  const cloud=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({
   map:glow,transparent:true,vertexColors:true,depthWrite:false,color:metal?0xefbc7c:0xbfc4c9,size:metal?1.17:1.55
  }))
  const coords=new T.Float32BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage)
  const dust=new T.Float32BufferAttribute(new Float32Array(n*8),4).setUsage(T.DynamicDrawUsage)
  cloud.geometry.setAttribute('position',coords);cloud.geometry.setAttribute('color',dust)
  cloud.frustumCulled=false;cloud.name=intact.name+' · polvere'
  rubble.visible=cloud.visible=false
  rubble.name=intact.name+' · detriti'
  root.add(rubble,cloud)
  const piece=new T.Object3D(),tint=new T.Color(),end=1.65,g=9.81
  const {clamp,smoothstep}=T.MathUtils
  const fragments=Array.from({length:n},(_,j)=>{
   const theta=j*2.39996,u=Math.cos(theta),v=Math.sin(theta)
   const seed=(j*31%53)/53,top=y-.16-(metal?.9:.43)*seed
   const h=metal?.024+seed*.042:.077+seed*.19
   const initial=(metal?2.45:2.08)+2.17*seed
   const drop=(Math.sqrt(initial**2+2*g*(top-h*.5))-initial)/g
   const bounce=(metal?.235:.136)+.11*seed
   return {theta,u,v,seed,h,drop,bounce,initial,delay:(j%5)*.009}
  })
  let age=Infinity,soilVersion=-1
  function revision(){
   const attr=field.soil?.attributes.position
   return attr instanceof T.InterleavedBufferAttribute?attr.data.version:attr?.version??0
  }
  function draw(t:number){
   const airborne=t<end
   for(let j=0;j<n;j++){
    const {theta,u,v,seed,h,drop,bounce,initial,delay}=fragments[j]
    const elapsed=Math.max(0,t-delay),flight=Math.min(drop,elapsed)
    const p=flight/drop,b=clamp((elapsed-drop)/bounce,0,1)
    // Keep pieces inside the opening until they clear the beams. They fan
    // out at impact and skid to rest outside the raised ring of the crater.
    const sweep=smoothstep(p,.66,1)
    const radius=.37+.68*seed+.24*p+2.01*sweep+.52*b*(2-b)
    const a=x+radius*u,c=z+radius*v
    const recoil=Math.sin(Math.PI*b),spin=(j%7-3)*.74
    piece.rotation.set((1-p)*spin+.13*recoil,theta+seed*3+(1-p)*spin*.57,
      (1-p)*(j%2?1:-1)*(metal?4.8:2.9)+.11*recoil,'YXZ')
    piece.scale.set(.16+seed*(metal?.68:.34),h,.07+seed*.23)
    piece.position.set(a,0,c);piece.updateMatrix()
    const m=piece.matrix.elements
    let support=ground(a,c)+h*.5
    if(p>.72){
     let contact=-Infinity
     for(const q of corners){
      const dx=m[0]*q.x+m[4]*q.y+m[8]*q.z
      const dy=m[1]*q.x+m[5]*q.y+m[9]*q.z
      const dz=m[2]*q.x+m[6]*q.y+m[10]*q.z
      contact=Math.max(contact,ground(a+dx,c+dz)-dy)
     }
     support+=(contact-support)*smoothstep(p,.72,.92)
    }
    const lift=(drop-flight)*(initial+.5*g*(drop+flight))
    m[13]=support+lift+.5*g*b*(1-b)*bounce*bounce
    rubble.setMatrixAt(j,piece.matrix)
    if(!airborne)continue
    // Dust is released at the tear and again at each actual ground contact.
    const drift=.86+seed*.56+elapsed*.57
    const highY=y-.31-elapsed*(1.31+seed*1.73)
    coords.setXYZ(j,x+u*drift,Math.max(.16,highY),z+v*drift)
    dust.setXYZW(j,1,.95,.93,(1-smoothstep(elapsed,.16,1.35))*smoothstep(highY,.16,.9))
    const after=Math.max(0,elapsed-drop),spread=.86*after
    const puffX=a+u*spread,puffZ=c+v*spread
    coords.setXYZ(j+n,puffX,ground(puffX,puffZ)+.14+after*(.68+seed*.53),puffZ)
    dust.setXYZW(j+n,.78,.69,.59,smoothstep(after,0,.074)*(1-smoothstep(after,.12,.58)))
   }
   rubble.instanceMatrix.needsUpdate=true
   cloud.visible=airborne
   if(airborne){
    coords.needsUpdate=dust.needsUpdate=true
    cloud.material.opacity=.59*(1-smoothstep(t,end-.22,end))
   }
   soilVersion=revision()
  }
  function crack(still:boolean){
   if(panel.broken)return false
   panel.broken=torn.visible=rubble.visible=true
   intact.visible=false
   for(let j=0;j<n;j++)rubble.setColorAt(j,tint.setHex(metal?
    (j%3?0xa48973:0x7d5441):(j%3?0x9b998e:0x706963)))
   draw(age=still?end:0)
   return true
  }
  return {crack,update(dt:number){
   if(!(dt>0)||age===Infinity)return
   if(age<end)draw(age=Math.min(end,age+dt))
   // A reduced-motion collapse settles before the impact changes the soil.
   else if(soilVersion!==revision())draw(end)
  }}
 }
 const roofs=[build(2,hay),build(3,slab)]
 return {
  breakAt:(i:number,reduced=false)=>roofs[i-2]?.crack(reduced)??false,
  restore(mask:number){roofs.forEach((roof,k)=>{if(mask&(1<<(k+2)))roof.crack(true)})},
  update(dt:number){for(const roof of roofs)roof.update(dt)}
 }
}
