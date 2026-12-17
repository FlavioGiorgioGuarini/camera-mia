// Static shelf edition. Flatten the production rig in its rest pose and
// pool opaque surfaces with vertex colours. No decoder or models at runtime.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptSimplifier as S} from 'meshoptimizer'
const raw=await fs.readFile('diablo-vt.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
await S.ready
scene.updateMatrixWorld(true)
const pool=new Map()
function keep(owner,m){
 if(!/^(Chassis|Coachwork|Nose|RearValance|Wheel..|Door.|SteerF.|SuspR.|Lamp.)$/.test(owner))return false
 if(owner.startsWith('Lamp'))return m==='Obsidian'
 if(owner.startsWith('Door'))return !['Leather','Grille','Stitch','Anthracite','Brushed'].includes(m)
 if(owner.startsWith('Wheel'))return ['Rubber','Nickel','Alloy','Anthracite'].includes(m)
 if(/^(Steer|Susp)/.test(owner))return m==='Brushed'||m==='Caliper'
 return true
}
function group(m) {
 if(m==='Obsidian') return 0
 if(/Glass|Windscreen/.test(m))return 1
 if(['Alloy','Nickel','Brushed','MirrorL','MirrorR','Enamel'].includes(m))return 2
 if(['Stop','Reflector','Reverse','Amber','Caliper'].includes(m))return 3
 return 4
}
scene.traverse(o=>{
 if(!o.isMesh||!keep(o.parent.name,o.material.name))return
 const id=group(o.material.name)
 const bucket=pool.get(id)||{v:[],n:[],c:[],i:[]}
 pool.set(id,bucket)
 const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
 const v=g.attributes.position.array,n=g.attributes.normal.array,i=Uint32Array.from(g.index.array)
 const ratio=[.195,.19,.175,.1,.152][id]
 const target=3*Math.max(4,Math.round(ratio*i.length/3))
 // Keep body extrema and tyre contact patches, with the original contact
 // height now represented by the slick tyre carcass rather than tread.
 const locked=Uint8Array.from({length:v.length/3},(_,k)=>{
  const [x,y,z]=v.subarray(3*k,3*k+3)
  if(y<.0015){v[k*3+1]=0;return 1}
  return Number(y>1.104||Math.abs(x)>1.166||z<-2.236||z>2.232)
 })
 const [idx,err]=S.simplifyWithAttributes(i,v,3,n,3,[.001,.001,.001],locked,target,.009,['ErrorAbsolute','Permissive','Prune'])
 assert(Number.isFinite(err))
 const map=new Map()
 let col=o.material.color.toArray()
 for(const k of idx){
  if(!map.has(k)){
   map.set(k,bucket.v.length/3)
   bucket.v.push(v[k*3],v[k*3+1],v[k*3+2])
   bucket.n.push(n[k*3],n[k*3+1],n[k*3+2])
   bucket.c.push(...col.map(t=>Math.max(1,Math.min(255,Math.round(t*255)))),255)
  }
  bucket.i.push(map.get(k))
 }
})
const d={
 asset:{version:'2.0',generator:'Diablo VT shelf cut'},
 scene:0,scenes:[{nodes:[0]}],nodes:[{name:'DiabloMini',mesh:0}],
 meshes:[{name:'DiabloMini',primitives:[]}],
 materials:[],accessors:[],bufferViews:[],buffers:[],
}
const chunks=[]
let len=0
function stream(a,size,type,norm=false,bounds=false){
 const index=d.accessors.length
 const bytes=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
 d.bufferViews.push({buffer:0,byteOffset:len,byteLength:bytes.length,target:size===1?34963:34962})
 const view={bufferView:index,componentType:type,type:size===1?'SCALAR':'VEC'+size,count:a.length/size}
 if(norm)view.normalized=true
 if(bounds){
  view.min=[Infinity,Infinity,Infinity];view.max=[-Infinity,-Infinity,-Infinity]
  a.forEach((v,k)=>{view.min[k%3]=Math.min(v,view.min[k%3]);view.max[k%3]=Math.max(v,view.max[k%3])})
 }
 d.accessors.push(view)
 const pad=(-bytes.length)&3
 chunks.push(bytes,Buffer.alloc(pad));len+=bytes.length+pad
 return index
}
for(const [id,b] of pool){
 const [name,metallicFactor,roughnessFactor,baseColorFactor]=[
  ['Obsidian',.57,.165,[.007,.008,.012,1]],
  ['TintedGlass',.41,.145,[.041,.079,.089,1]],
  ['Chrome',.84,.223],
  ['Optics',.28,.22],
  ['Trim',.11,.61],
 ][id]
 const mat={name,doubleSided:true,pbrMetallicRoughness:{metallicFactor,roughnessFactor,baseColorFactor}}
 const p={material:d.materials.length,attributes:{}}
 d.materials.push(mat)
 p.attributes.POSITION=stream(Float32Array.from(b.v),3,5126,false,true)
 p.attributes.NORMAL=stream(Float32Array.from(b.n),3,5126)
 if(!baseColorFactor)p.attributes.COLOR_0=stream(Uint8Array.from(b.c),4,5121,true)
 assert(b.v.length/3<65535)
 p.indices=stream(Uint16Array.from(b.i),1,5123)
 d.meshes[0].primitives.push(p)
 console.log(name,b.v.length/3,'v',b.i.length/3,'triangles')
}
d.buffers.push({byteLength:len})
const json=Buffer.from(JSON.stringify(d)),pad=(-json.length)&3
const word=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
await fs.writeFile('diablo-mini.glb',Buffer.concat([
 Buffer.from('glTF'),word(2),word(28+json.length+pad+len),word(json.length+pad),
 Buffer.from('JSON'),json,Buffer.alloc(pad,32),word(len),Buffer.from('BIN\0'),...chunks
]))

