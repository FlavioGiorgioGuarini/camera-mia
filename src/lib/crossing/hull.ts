import * as T from 'three'
import {studioOak} from '../oak.ts'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// All contact points are boat-local, in metres. Batch the static fittings by
// material so individual planks, seams and fasteners don't cost a draw each.
export function hull(boat:T.Group,base:string,high:boolean){
 const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 const pending:Promise<T.Texture|null>[]=[]
 function texture(layer:string,material='oak'){
  const url=base+'materials/'+material+'-'+layer+'.webp'
  const borrowed=studioOak(url)
  const map=new T.Texture(),image=borrowed??new Image()
  let released=false,bitmap:ImageBitmap|undefined
  map.addEventListener('dispose',()=>{released=true;bitmap?.close()})
  pending.push(new Promise(resolve=>{
   const fallback=()=>{
    // Failed maps must not black out a hull or reverse its normals.
    if(!released&&typeof ImageData!=='undefined'){
     const neutral=new ImageData(1,1)
     neutral.data.set(layer==='normal'?[128,128,255,255]:[238,238,238,255])
     map.image=neutral;map.needsUpdate=true
    }
    resolve(null)
   }
   const ready=async()=>{
    if(released)return resolve(null)
    // Decode off the upload path. ImageBitmap ignores Texture.flipY,
    // so the inversion belongs in the decode options, exactly once.
    try{
     await image.decode()
     if(released)return resolve(null)
     if(typeof createImageBitmap==='function'){
      bitmap=await createImageBitmap(image,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
     }
    }catch{ /* Keep the browser's regular image path on older WebKit. */ }
    if(released){bitmap?.close();return resolve(null)}
    map.image=bitmap??image
    map.flipY=!bitmap;map.needsUpdate=true
    resolve(map)
   }
   if(borrowed)void ready()
   else{
    image.onerror=fallback
    image.onload=ready
    image.src=url
   }
  }))
  if(layer==='albedo')map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=high?8:2
  return map
 }
 const wood=new T.MeshStandardMaterial({map:texture('albedo'),normalMap:texture('normal'),
  roughnessMap:texture('roughness'),normalScale:new T.Vector2(.54,.54),roughness:.64,
  color:0xaf8066,side:T.DoubleSide})
 const linen=new T.MeshStandardMaterial({map:texture('albedo','flax'),normalMap:texture('normal','flax'),
  roughnessMap:texture('roughness','flax'),normalScale:new T.Vector2(2.4,2.4),
  color:0xe9f3da,roughness:.98,side:T.DoubleSide})
 const tar=new T.MeshStandardMaterial({color:0x201916,roughness:.76,side:T.DoubleSide})
 const bronze=new T.MeshStandardMaterial({color:0xa96a38,metalness:.48,roughness:.37})
 const seams=new T.MeshStandardMaterial({color:0x100e0b,roughness:.77,side:T.DoubleSide})
 const yarn=new T.MeshStandardMaterial({color:0x87674c,roughness:.84})
 // Three twisted strands and a finer ply, continuous at both UV seams.
 // Generate the small linear texture once, then let its mipmaps filter it.
 const n=64,thread=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const lay=6*Math.PI*(j-i)/n
  const shade=Math.round(185+48*Math.cos(lay)+15*Math.sin(2*lay)+7*Math.cos(2*Math.PI*(i*11+j*16)/n))
  thread.set([shade,shade,shade,255],4*(i+n*j))
 }
 const twist=new T.DataTexture(thread,n,n)
 twist.generateMipmaps=true
 twist.minFilter=T.LinearMipmapLinearFilter;twist.magFilter=T.LinearFilter
 twist.wrapS=twist.wrapT=T.RepeatWrapping
 twist.repeat.set(91,1);twist.anisotropy=high?4:2;twist.needsUpdate=true
 yarn.map=twist
 if(high){yarn.bumpMap=twist;yarn.bumpScale=.0006}
 const strakes=wood.clone()
 strakes.vertexColors=true
 const layers=new Map<T.Material,T.BufferGeometry[]>()
 function add(m:T.Material,g:T.BufferGeometry){
  if(m===wood){
   // Bake the bilge patina and plank variation only on the joined hull.
   // The oar and signal mast share the original, unshaded wood material.
   m=strakes
   const v=g.attributes.position
   const tint=new Float32Array(v.count*3)
   const cut=.97+.115*Math.sin(71*v.getX(0)+45*v.getY(0)+27*v.getZ(0))
   for(let i=0;i<v.count;i++){
    const x=Math.abs(v.getX(i)),y=v.getY(i),z=v.getZ(i)
    const wet=(1-T.MathUtils.smoothstep(y,.1,.38))*(.6+.4*T.MathUtils.smoothstep(x,.34,.7))
    const edge=T.MathUtils.smoothstep(y,.63,.74)
    const shade=cut*(.83+.28*edge+.09*g.attributes.normal.getY(i))
    tint[i*3]=shade*(1-.41*wet)
    tint[i*3+1]=shade*(1-.29*wet)
    tint[i*3+2]=shade*(1-.17*wet+.025*Math.cos(11*z))
   }
   g.setAttribute('color',new T.BufferAttribute(tint,3))
  }
  const group=layers.get(m)??[]
  group.push(g)
  layers.set(m,group)
 }
 const breadth=(z:number)=>.96*(1-.89*(z/2.63)**2)
 function plank(x:number,y:number,z:number,a:number,d:number){
  const g=new RoundedBoxGeometry(a,.076,d,high?2:1,.009)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getZ(i),h=p.getY(i)
   uv.setXY(i,(a>d?u:v)*.57+3.1*x,(a>d?v:u)*.94+h+z*2.7+x*.98)
  }
  add(wood,g.translate(x,y,z))
 }
 for(let i=-5;i<=5;i++)plank(i*.13,.066,0,.127,4.58-.075*i*i)
 const ribs=[-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12]
 const rail=(m:T.Material,r:number,pts:T.Vector3[],segments=24)=>{
  const path=new T.CatmullRomCurve3(pts)
  add(m,new T.TubeGeometry(path,segments,r,high?10:6))
  return path
 }
 for(const dir of [-1,1]){
  const side=(z:number,k:number)=>V(dir*breadth(z)*(.67+.056*k),k*.113-.092+.022*z*z,z)
  for(let i=0;i<7;i++){
   const g=new T.PlaneGeometry(1,1,48,1),{position:p,uv}=g.attributes
   for(let j=0;j<p.count;j++){
    const z=p.getX(j)*5.35,k=i+p.getY(j)+.5
    p.setXYZ(j,...side(z,k).toArray())
    uv.setXY(j,z*.48+.154*i,.38*i+(k-i)*.163)
   }
   g.computeVertexNormals()
   add(i===6?tar:wood,g)
   if(i>0)rail(seams,.0055,Array.from({length:18},(_,j)=>side((j/17-.5)*5.35,i)),48)
  }
  for(const z of ribs){
   const x=breadth(z)*dir
   const brace=rail(tar,.036,[V(x*.56,.07,z),V(x*.83,.39,z),V(x*1.03,.695+z*z*.022,z)])
   for(const k of [.39,.815]){
    const p=brace.getPointAt(k)
    add(bronze,new T.SphereGeometry(.014,8,6).scale(.64,1,1).translate(p.x-dir*.036,p.y,z))
   }
  }
  rail(wood,.041,Array.from({length:18},(_,i)=>side((i/17-.5)*5.3,7.08)),56)
  for(const z of ribs){
   const p=side(z,7.08)
   add(bronze,new T.SphereGeometry(.012,10,6).scale(1,.52,1).translate(p.x,p.y+.04,z))
  }
 }
 for(const z of [-1.52,-.72,1.09,2.12]){
  const half=breadth(z)*.922
  plank(0,.462,z,half*2,.33)
  for(const dir of [-1,1])for(const offset of [-.114,.114]){
   const x=dir*(half-.053)
   add(tar,new T.CylinderGeometry(.015,.016,.002,12).translate(x,.5002,z+offset))
   add(bronze,new T.CylinderGeometry(.011,.013,.005,10).translate(x,.501,z+offset))
   add(seams,new T.BoxGeometry(.016,.0007,.002).rotateY(7*x+21*z).translate(x,.5035,z+offset))
  }
 }
 // One continuous coiled line. The tail leaves the last turn and runs
 // under the nearest thwart. The line rests directly on the floorboards.
 const points=Array.from({length:169},(_,i)=>{
  const a=i/24*Math.PI*2,r=.057+.00114*i
  return V(.106+Math.cos(a)*r,.117+.002*Math.sin(a*2),.21+Math.sin(a)*r)
 })
 points.push(V(.35,.117,.37),V(.23,.117,.61),V(.33,.117,.91),V(.24,.117,1.23))
 rail(yarn,.012,points,high?460:242)
 for(const [m,gs] of layers){
  // Rounded planks are unindexed. Keep the shared vertices of the rope,
  // fittings and other fully indexed batches.
  const parts=gs.every(g=>g.index)?gs:gs.map(g=>{
   if(!g.index)return g
   const copy=g.toNonIndexed()
   g.dispose()
   return copy
  })
  boat.add(new T.Mesh(mergeGeometries(parts),m))
  parts.forEach(g=>g.dispose())
 }
 const ready=Promise.all(pending).then(maps=>maps.filter((map):map is T.Texture=>!!map))
 return {wood,tar,bronze,linen,ready}
}
