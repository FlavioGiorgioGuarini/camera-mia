import * as T from 'three'
import type {Terrain} from './forest-land'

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
  const rubble=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
   metalness:metal?.53:.08,roughness:metal?.64:.97
  }),n)
  const cloud=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({
   map:glow,transparent:true,depthWrite:false,color:metal?0xefbc7c:0xbfc4c9,size:1.7
  }))
  const coords=new T.Float32BufferAttribute(new Float32Array(n*3),3)
  cloud.geometry.setAttribute('position',coords)
  cloud.frustumCulled=false
  rubble.visible=cloud.visible=false
  rubble.name=intact.name+' · detriti'
  root.add(rubble,cloud)
  // Analytic flight and bounce keep the wreckage identical on reload,
  // with reduced motion and at low frame rates.
  const piece=new T.Object3D(),tint=new T.Color()
  let age=Infinity
  function draw(t:number){
   for(let j=0;j<n;j++){
    const theta=j*2.39996,u=Math.cos(theta),v=Math.sin(theta)
    const seed=(j*31%53)/53,top=y-.16-(metal?.9:.43)*seed
    const h=metal?.024+seed*.042:.077+seed*.19
    const drop=Math.sqrt((top-.5*h)/5.7),p=Math.min(1,t/drop)
    const b=T.MathUtils.clamp((t-drop)/.32,0,1)
    const radius=.68+seed*.78+p*.95+b*.21
    const a=x+radius*u,c=z+radius*v
    const floor=field.floor(a,c)+h*.5
    piece.position.set(a,T.MathUtils.lerp(top,floor,p*p)+b*(1-b)*.71,c)
    piece.rotation.set((p-1)*theta*.29,theta+seed*3,(1-p)*6.8,'YXZ')
    piece.scale.set(.16+seed*(metal?.68:.34),h,.07+seed*.23)
    piece.updateMatrix()
    rubble.setMatrixAt(j,piece.matrix)
    coords.setXYZ(j,x+u*(1.15+t*.54),y-.26-t*(1.5+seed*2.2),z+v*(1.15+t*.54))
   }
   rubble.instanceMatrix.needsUpdate=coords.needsUpdate=true
   rubble.computeBoundingSphere()
   cloud.visible=t<1.6
   cloud.material.opacity=.56*(1-T.MathUtils.smoothstep(t,.12,1.6))
  }
  function crack(still:boolean){
   if(panel.broken)return false
   panel.broken=torn.visible=rubble.visible=true
   intact.visible=false
   for(let j=0;j<n;j++)rubble.setColorAt(j,tint.setHex(metal?
    (j%3?0xa48973:0x7d5441):(j%3?0x9b998e:0x706963)))
   draw(age=still?1.6:0)
   return true
  }
  return {crack,update(dt:number){if(age<1.6)draw(age=Math.min(1.6,age+dt))}}
 }
 const roofs=[build(2,hay),build(3,slab)]
 return {
  breakAt:(i:number,reduced=false)=>roofs[i-2]?.crack(reduced)??false,
  restore(mask:number){roofs.forEach((roof,k)=>{if(mask&(1<<(k+2)))roof.crack(true)})},
  update(dt:number){for(const roof of roofs)roof.update(dt)}
 }
}
