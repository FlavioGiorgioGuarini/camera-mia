import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// All contact points are boat-local, in metres. Batch the static fittings by
// material so individual planks, seams and fasteners don't cost a draw each.
export function hull(boat:T.Group,base:string,high:boolean){
 const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 const pending:Promise<T.Texture|null>[]=[]
 function texture(layer:string,material='oak'){
  const map=new T.Texture(),image=new Image()
  let released=false,bitmap:ImageBitmap|undefined
  map.addEventListener('dispose',()=>{released=true;bitmap?.close()})
  pending.push(new Promise(resolve=>{
   image.onerror=()=>resolve(null)
   image.onload=async()=>{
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
   image.src=base+'materials/'+material+'-'+layer+'.webp'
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
 const layers=new Map<T.Material,T.BufferGeometry[]>()
 function add(m:T.Material,g:T.BufferGeometry){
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
 const rail=(m:T.Material,r:number,pts:T.Vector3[],segments=24)=>
  add(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts),segments,r,high?10:6))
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
   rail(tar,.036,[V(x*.56,.07,z),V(x*.83,.39,z),V(x*1.03,.695+z*z*.022,z)])
   for(const k of [.31,.59]){
    add(bronze,new T.SphereGeometry(.014,8,6).translate(x*(.56+.86*(k-.07))-dir*.032,k+.022*z*z,z))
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
   add(bronze,new T.CylinderGeometry(.011,.013,.005,10).translate(dir*(half-.053),.501,z+offset))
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
