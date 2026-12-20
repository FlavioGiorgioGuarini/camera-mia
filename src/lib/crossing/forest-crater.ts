import * as T from 'three'
import type {Breach} from './forest-breach'
import type {Terrain} from './forest-land'

type Spot={x:number;z:number}

// Depress only the impacted patch of the actual forest grid. Read the same
// triangle as the renderer for foot IK and the walking camera in each pit.
export function deformableSoil(field:Pick<Terrain,'soil'|'floor'>){
 const soil=field.soil
 if(!soil)return
 const {width,height,widthSegments:n,heightSegments:m}=soil.parameters
 const attr=soil.attributes.position,cols=n+1
 const original=field.floor,depth=new Float32Array(attr.count)
 const cellX=(x:number)=>(x/width+.5)*n,cellZ=(z:number)=>(z/height+.5)*m
 field.floor=(x,z)=>{
  const u=cellX(x),v=cellZ(z),i=Math.floor(u),j=Math.floor(v)
  const base=original(x,z)
  if(i<0||j<0||i>=n||j>=m)return base
  const k=j*cols+i,a=u-i,b=v-j
  const d=a+b<=1?depth[k]*(1-a-b)+depth[k+1]*a+depth[k+cols]*b:
    depth[k+cols+1]*(a+b-1)+depth[k+1]*(1-b)+depth[k+cols]*(1-a)
  return base-d
 }
 return ({x,z}:Spot)=>{
  const u=cellX(x),v=cellZ(z)
  for(let j=Math.max(0,Math.floor(v)-3);j<=Math.min(m,v+3);j++){
   for(let i=Math.max(0,Math.floor(u)-3);i<=Math.min(n,u+3);i++){
    const k=j*cols+i,d=Math.hypot(attr.getX(k)-x,attr.getZ(k)-z)
    const drop=.61*(1-T.MathUtils.smoothstep(d,.42,2.1))
    if(depth[k]>=drop)continue
    attr.setY(k,attr.getY(k)-(drop-depth[k]));depth[k]=drop
   }
  }
  attr.needsUpdate=true
  soil.computeVertexNormals()
 }
}

export function scars(root:T.Group,field:Terrain,high:boolean,asphalt=false,surface?:T.MeshStandardMaterial){
 const deform=asphalt?undefined:deformableSoil(field)
 const floor=asphalt?()=>.062:field.floor
 const cap=high?8:5,sectors=high?52:32
 // Share the needles / tarmac textures. Crushed fragments scatter headlamp
 // light much more diffusely than the puddles on the unbroken tarmac.
 const rim=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:surface?.map??null,
  normalMap:surface?.normalMap??null,normalScale:new T.Vector2(.87,.87)})
 const imprints:T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>[]=[]
 const warning=new T.Mesh(new T.RingGeometry(1.81,1.98,44),new T.MeshBasicMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,color:0xbad0db,opacity:0}))
 warning.rotation.x=-Math.PI*.5;warning.visible=false
 warning.name='Impact shadow'
 root.add(warning)
 const debris=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshLambertMaterial({color:asphalt?0x48494a:0x463c32,map:surface?.map??null}),high?82:36)
 debris.visible=false;debris.frustumCulled=false;debris.name='Ejecta'
 debris.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(debris)
 const temp=new T.Object3D()
 let seed=536,elapsed=9,index=0,center:Spot={x:0,z:0}
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stones=Array.from({length:debris.count},(_,i)=>{
  const a=rand()*Math.PI*2
  debris.setColorAt(i,new T.Color().setScalar(.18+rand()*.65))
  return {x:Math.cos(a),z:Math.sin(a),vy:2+rand()*5.7,vx:1+4*rand(),s:.04+rand()**3*.17}
 })
 function impact(mark:Spot){
  center={x:mark.x,z:mark.z};elapsed=0
  deform?.(mark)
  const verts:number[]=[],colors:number[]=[],uv:number[]=[]
  // Torn dark center, steep inward wall, tilted slabs with gaps and a
  // ragged skirt. The outer two rings vary independently at every angle.
  const profile=[[0,.024,.021],[.95,.033,.047],[1.36,.06,.085],[1.57,.14,.19],[1.96,.032,.17],[2.38,-.095,.12]]
  const rings=profile.map(([radius,dy,luma],k)=>Array.from({length:sectors},(_,i)=>{
   const a=i*Math.PI*2/sectors,r=radius*(.857+.274*rand())
   const x=mark.x+Math.sin(a)*r,z=mark.z+Math.cos(a)*r
   return [x,floor(x,z)+dy+(k===3?.24:k===4?.071:k===2?.04:0)*rand(),z,luma*(.57+rand())]
  }))
  const vertex=(p:number[])=>{
   uv.push(p[0]/1.48,-p[2]/1.48)
   verts.push(p[0],p[1],p[2]);colors.push(p[3],p[3]*(asphalt?1:.84),p[3]*(asphalt?1.06:.68))
  }
  for(let i=0;i<sectors;i++){
   const j=(i+1)%sectors
   for(let k=1;k<rings.length;k++){
    const a=rings[k-1],b=rings[k]
    vertex(a[i]);vertex(b[i]);vertex(b[j])
    if(k>1){vertex(a[i]);vertex(b[j]);vertex(a[j])}
   }
  }
  // Split slabs cling to the rim and splinter outward. A fixed vertex
  // count means reused pits never reallocate GPU buffers.
  for(let i=0;i<sectors*2;i++){
   const a=rand()*Math.PI*2,r=1.19+1.57*rand()
   const x=mark.x+Math.sin(a)*r,z=mark.z+Math.cos(a)*r
   const h=floor(x,z),s=.055+rand()**2*.23,l=.06+.24*rand()
   const tip=[x+.11*s,h+(.43+rand())*s,z,l*1.35]
   const u=[x-s,h-.068,z+.4*s,l],v=[x+.3*s,h-.09,z+.88*s,l*.78],q=[x+s,h-.048,z-.82*s,l*.53]
   vertex(u);vertex(v);vertex(tip);vertex(v);vertex(q);vertex(tip);vertex(q);vertex(u);vertex(tip)
  }
  const slot=index++%cap
  if(!imprints[slot]){
   const pit=new T.Mesh(new T.BufferGeometry(),rim)
   pit.name='Fracture '+slot;pit.receiveShadow=true
   imprints[slot]=pit;root.add(pit)
  }
  const g=imprints[slot].geometry
  for(const [key,values] of [['position',verts],['color',colors],['uv',uv]] as const){
   const buffer=g.getAttribute(key)
   if(buffer){buffer.array.set(values);buffer.needsUpdate=true}
   else g.setAttribute(key,new T.Float32BufferAttribute(values,key==='uv'?2:3))
  }
  g.computeVertexNormals();g.computeBoundingSphere()
 }
 function update(dt:number,shot:Pick<Breach,'cue'|'mark'|'warn'>|undefined,reduced:boolean){
  if(shot?.cue==='impact'&&shot.mark)impact(shot.mark)
  const mark=shot?.mark
  warning.visible=!!(mark&&shot.warn)
  if(mark&&shot.warn){
   warning.position.set(mark.x,floor(mark.x,mark.z)+.074,mark.z)
   warning.scale.setScalar(reduced?1:1.55-shot.warn*.55)
   warning.material.opacity=.16+shot.warn*.53
  }
  elapsed+=dt
  debris.visible=elapsed<1.6&&!reduced
  if(!debris.visible)return
  for(const [i,s] of stones.entries()){
   const t=Math.min(elapsed,s.vy/5.5),r=1.28+t*s.vx
   const x=center.x+s.x*r,z=center.z+s.z*r
   temp.position.set(x,floor(x,z)+t*(s.vy-5.5*t),z)
   temp.rotation.set(s.x+t*11,t*s.vx,s.z-t*7)
   const size=s.s*(1-T.MathUtils.smoothstep(elapsed,.98,1.6))
   temp.scale.set(size,size*.62,size*1.35)
   temp.updateMatrix();debris.setMatrixAt(i,temp.matrix)
  }
  debris.instanceMatrix.needsUpdate=true
 }
 return {update}
}
