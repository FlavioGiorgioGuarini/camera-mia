import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {foundation} from '../src/lib/crossing/forest-shards.ts'

const base=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(base.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {woodland}=await import('../src/lib/crossing/forest-land.ts').finally(()=>hooks.deregister())

function generate(high,road=false){
 const save=globalThis.document,root=new T.Group()
 const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 const mat=()=>new T.MeshStandardMaterial({map:new T.Texture(),normalMap:new T.Texture(),roughnessMap:new T.Texture()})
 const maps={pine:mat(),steel:mat(),earth:mat()}
 try{
  const field=woodland(root,high,new T.Texture(),maps,road)
  assert.equal(maps.earth.aoMap,null,'shared road material changed')
  return {root,field}
 }finally{globalThis.document=save}
}

for(const high of [false,true]){
 const {root,field}=generate(high),soil=foundation(field)
 const ground=root.children.find(o=>o.geometry===field.soil),map=ground.material.aoMap
 assert(map?.isDataTexture&&map.format===T.RedFormat&&map.generateMipmaps)
 const {data,width:n}=map.image
 assert.equal(data.byteLength,high?1024**2:512**2)
 map.updateMatrix()
 const uv=new T.Vector2(),m=new T.Matrix4(),v=new T.Vector3(),w=v.clone()
 const {position,uv:coords}=field.soil.attributes
 for(let i=0;i<coords.count;i++){
  uv.fromBufferAttribute(coords,i).applyMatrix3(map.matrix)
  assert(Math.abs(uv.x-(position.getX(i)/156+.5))<1e-6&&Math.abs(uv.y-(position.getZ(i)/156+.5))<1e-6)
 }
 // Bilinear sample using the ground's UV transform, including edge clamping.
 function light(x,z){
  uv.set(x/2.63,-z/2.63).applyMatrix3(map.matrix)
  const u=T.MathUtils.clamp(uv.x*n-.5,0,n-1),h=T.MathUtils.clamp(uv.y*n-.5,0,n-1)
  const i=Math.floor(u),j=Math.floor(h),a=u-i,b=h-j
  const row=k=>data[k*n+i]*(1-a)+data[k*n+Math.ceil(u)]*a
  return ((1-b)*row(j)+b*row(Math.ceil(h)))/255
 }
 assert.equal(light(0,38),1,'spawn darkened')
 let trees=0,tips=0,above=0,maxGap=-Infinity,maxLight=0,meshes=0
 root.traverse(o=>{
  if(o.isMesh)meshes++
  if(!o.isInstancedMesh)return
  const g=o.geometry,p=g.parameters
  assert(!(g.type==='PlaneGeometry'&&o.material.isMeshBasicMaterial&&o.material.transparent),'flat shadow')
  if(o.material.customProgramCacheKey()==='grove-bark'){
   const normal=g.attributes.normal
   for(let i=0;i<normal.count;i+=p.radialSegments+1){
    v.fromBufferAttribute(normal,i);w.fromBufferAttribute(normal,i+p.radialSegments)
    assert(v.distanceTo(w)<1e-6&&Math.abs(v.length()-1)<1e-6,'split lighting seam')
   }
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m)
    const e=m.elements,x=e[12],z=e[14],foot=x+(soil(x,z)-e[13])*e[4]/e[5]
    trees++
    maxLight=Math.max(maxLight,light(foot,z))
   }
  }
  if(p?.radiusTop!==.46||p.radiusBottom!==1)return
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m)
   const e=m.elements,r=Math.hypot(e[0],e[1],e[2])/.42
   v.set(0,.5,0).applyMatrix4(m);w.set(0,-.5,0).applyMatrix4(m)
   // The three buttresses span three trunk radii in plan. Ignore branches.
   if(Math.abs(Math.hypot(v.x-w.x,v.z-w.z)-3*r)>1e-5||w.y-soil(w.x,w.z)>1)continue
   tips++
   if(w.y-r-.1>soil(v.x,v.z))above++ // former fixed fall relative to trunk
   const attr=g.attributes.position
   for(let j=0;j<attr.count;j++){
    if(attr.getY(j)<.49)continue
    v.fromBufferAttribute(attr,j).applyMatrix4(m)
    maxGap=Math.max(maxGap,v.y-soil(v.x,v.z))
   }
  }
 })
 assert.equal(trees,field.trunks.length)
 assert.equal(trees,high?1007:561)
 assert.equal(tips,high?1506:825)
 assert(maxGap<0,'exposed root cap '+maxGap)
 assert(maxLight<.6,'missing trunk occlusion '+maxLight)
 const shader={...T.ShaderLib.standard,uniforms:{}}
 ground.material.onBeforeCompile(shader)
 assert.match(shader.fragmentShader,/#include <aomap_fragment>[\s\S]*directDiffuse\*=mix\(1\.,ambientOcclusion/)
 console.log(high?'high':'lite',{meshes,trees,tips,formerlyAbove:above,maxGap,maxLight,bytes:data.byteLength})
}
assert(generate(false,true).root.children.some(o=>o.isInstancedMesh&&o.material.transparent&&o.material.isMeshBasicMaterial))
