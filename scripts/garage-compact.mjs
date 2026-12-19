// Build the five self-contained low-memory garage vehicles, one at a time.
// node scripts/garage-compact.mjs [source-directory] [output-directory] [car ...]
// The sources remain the desktop models. No runtime mesh/image decoder required.
import assert from 'node:assert/strict'
import {createReadStream} from 'node:fs'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {Readable} from 'node:stream'
import {createGunzip} from 'node:zlib'
import {MeshoptSimplifier as simplify} from 'meshoptimizer'
import sharp from 'sharp'

const source=resolve(process.argv[2]??'public/crossing/garage')
const destination=resolve(process.argv[3]??'public/crossing/garage/compact')
assert.notEqual(destination,source)
sharp.concurrency(1)
sharp.cache(false)
await simplify.ready
const budget={dodge:99000,ferrari:92000,panda:85000,diablo:86000,twingo:41104}

async function unpack(id){
 if(id!=='dodge'&&id!=='ferrari')return readFile(join(source,id+'.glb'))
 async function* parts(){
  for(const n of [1,2])yield* createReadStream(join(source,'full-'+id+'.glb.gz.part0'+n))
 }
 let file,offset=0
 for await(const chunk of Readable.from(parts()).pipe(createGunzip())){
  file??=Buffer.allocUnsafe(chunk.readUInt32LE(8))
  file.set(chunk,offset)
  offset+=chunk.length
 }
 assert.equal(offset,file.length)
 return file
}

const sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
const types={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
async function car(id){
 const file=await unpack(id)
 assert.equal(file.readUInt32LE(0),0x46546c67)
 assert.equal(file.readUInt32LE(8),file.length)
 const stop=20+file.readUInt32LE(12)
 const gltf=JSON.parse(file.toString('utf8',20,stop))
 const binary=file.subarray(stop+8)
 const {accessors,bufferViews,meshes,materials}=gltf
 assert(!gltf.animations&&!gltf.skins)
 const view=n=>{
  const {byteOffset=0,byteLength}=bufferViews[n]
  return binary.subarray(byteOffset,byteOffset+byteLength)
 }
 function read(i){
  const a=accessors[i],data=view(a.bufferView),ArrayType=types[a.componentType]
  const stride=sizes[a.type]
  assert(!a.sparse&&(!bufferViews[a.bufferView].byteStride||bufferViews[a.bufferView].byteStride===stride*ArrayType.BYTES_PER_ELEMENT))
  return new ArrayType(data.buffer,data.byteOffset+(a.byteOffset??0),stride*a.count)
 }
 const parts=meshes.flatMap(m=>m.primitives)
 const faces=p=>accessors[p.indices].count/3
 const weight=p=>Math.pow(faces(p),.83)*(/^(carpaint|body|clearglass|greenglass|rim|redglass|tire|rubber|alloy_silver|seat_1)$/i.test(materials[p.material].name)?1.65:1)
 const mass=parts.reduce((s,p)=>s+weight(p),0)
 // Keep thin overlays and their fitted panels intact. Simplifying either
 // side separately can pull the hood under the liner or the stripes into
 // the paint. These are source mesh names, not runtime node indices.
 const keep=new Set(id==='ferrari'?['Object_373','Object_359','Object_358','Object_352','Object_59.004']:id==='dodge'?['Object_246','Object_102','Object_228']:[])
 const contours=new Set(id==='ferrari'?['Object_35','Object_351','Object_356']:[])
 const meshName=new Map(meshes.flatMap(m=>m.primitives.map(p=>[p,m.name])))
 const target=p=>{
  const count=faces(p),name=meshName.get(p)
  if(id==='twingo'||keep.has(name))return count
  if(id==='dodge'&&name==='Object_139')return Math.ceil(count*.13)
  if(contours.has(name))return Math.ceil(count*.14)
  if((id==='dodge'||id==='ferrari')&&/^(EXT_TYRES|TYRE)$/.test(materials[p.material].name))return Math.ceil(count*.32)
  return Math.min(count,Math.max(14,Math.round(weight(p)*budget[id]/mass)))
 }
 function lastUv(obj){
  let channel=0
  for(const [key,value] of Object.entries(obj)){
   if(key==='texCoord')channel=Math.max(channel,value)
   else if(value&&typeof value==='object')channel=Math.max(channel,lastUv(value))
  }
  return channel
 }
 const uvMax=materials.map(lastUv)
 const output=[],views=[],attrs=[]
 let offset=0
 function append(data,target){
  const payload=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
  const index=views.push({buffer:0,byteOffset:offset,byteLength:payload.length,target})-1
  const pad=(-payload.length)&3
  output.push(payload,Buffer.alloc(pad))
  offset+=payload.length+pad
  return index
 }
 function accessor(a,attribute,data){
  const result={type:a.type,count:data.length/sizes[a.type],componentType:a.componentType,bufferView:append(data,attribute?34962:34963)}
  if(a.normalized)result.normalized=true
  if(attribute==='POSITION'){
   result.min=[Infinity,Infinity,Infinity];result.max=[-Infinity,-Infinity,-Infinity]
   for(let i=0;i<data.length;i++){
    result.min[i%3]=Math.min(result.min[i%3],data[i])
    result.max[i%3]=Math.max(result.max[i%3],data[i])
   }
  }
  return attrs.push(result)-1
 }
 let before=0,after=0,vertices=0,clustered=0
 for(const p of parts){
  assert(!p.targets&&(p.mode??4)===4)
  const goals=target(p),idx=new Uint32Array(read(p.indices)),pos=read(p.attributes.POSITION)
  before+=idx.length/3
  let cut=idx
  if(goals<faces(p)){
   // Keep the extremities of each individual material island. In particular
   // wheel contacts and glass must follow the unchanged animation pivots.
   const lock=new Uint8Array(pos.length/3)
   const bounds=[]
   for(let c=0;c<3;c++){
    let lo=idx[0],hi=lo
    for(let j=1;j<idx.length;j++){
     const i=idx[j]
     if(pos[3*i+c]<pos[3*lo+c])lo=i
     if(pos[3*i+c]>pos[3*hi+c])hi=i
    }
    bounds.push(pos[3*lo+c],pos[3*hi+c])
    lock[lo]=lock[hi]=1
   }
   function stable(indices){
    for(let c=0;c<3;c++){
     let lo=Infinity,hi=-Infinity
     for(let i=0;i<indices.length;i++){
      const v=pos[3*indices[i]+c]
      if(v<lo)lo=v
      if(v>hi)hi=v
     }
     if(lo!==bounds[2*c]||hi!==bounds[2*c+1])return false
    }
    return true
   }
   // A single locked vertex can survive without a face. Keep one incident
   // triangle at every extremity to keep even thin shells in place.
   const corners=lock.slice()
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2]
    if(corners[a]||corners[b]||corners[c]){
     lock[a]=lock[b]=lock[c]=1
     corners[a]=corners[b]=corners[c]=0
    }
   }
   // In the Dodge source the raised stripe is less than a millimetre
   // above the double curvature of the hood. Preserve the underlying
   // paint under the scoop and lower bumper to keep the decal flush.
   if(id==='dodge'&&meshName.get(p)==='Object_139'){
    for(let i=0;i<lock.length;i++){
     if(Math.abs(pos[i*3])<.31&&pos[i*3+1]<-.6&&(pos[i*3+2]>.76||pos[i*3+2]<.29))lock[i]=1
    }
   }
   const n=read(p.attributes.NORMAL),uv=p.attributes.TEXCOORD_0!==undefined?read(p.attributes.TEXCOORD_0):null
   const attr=new Float32Array(pos.length/3*5)
   for(let i=0;i<pos.length/3;i++){
    for(let c=0;c<3;c++)attr[i*5+c]=n[i*3+c]
    if(uv){attr[i*5+3]=uv[i*2];attr[i*5+4]=uv[i*2+1]}
   }
   cut=simplify.simplifyWithAttributes(idx,pos,3,attr,5,[.3,.3,.3,.12,.12],lock,goals*3,.06,['Permissive'])[0]
   // Ferrari contains disconnected facets with separate vertices. If the
   // topology cannot collapse, cluster only within this material/part.
   if(id==='ferrari'&&!contours.has(meshName.get(p))&&cut.length>goals*3*1.35){
    const small=simplify.simplifySloppy(idx,pos,3,lock,goals*3,.08)[0]
    if(small.length&&small.length<cut.length&&stable(small)){cut=small;clustered++}
   }
   if(!stable(cut))cut=idx
  }
  assert(cut.length>=3&&cut.length%3===0)
  const [remap,nv]=simplify.compactMesh(cut)
  assert(nv>0&&nv<=pos.length/3)
  after+=cut.length/3;vertices+=nv
  const short=nv<=65535
  p.indices=accessor({type:'SCALAR',componentType:short?5123:5125},null,short?new Uint16Array(cut):cut)
  for(const [name,i] of Object.entries(p.attributes)){
   // Exporters leave extra UV layers on these two cars. Keep the primary
   // UV set and every channel used by the material or its extensions.
   if((id==='ferrari'||id==='dodge')&&name.startsWith('TEXCOORD_')&&
      +name.slice(9)>uvMax[p.material]){
    delete p.attributes[name]
    continue
   }
   const a=accessors[i],data=read(i),stride=sizes[a.type],compact=new data.constructor(nv*stride)
   assert.equal(a.count,pos.length/3)
   for(let j=0;j<remap.length;j++){
    const dest=remap[j]
    if(dest>=nv)continue
    for(let k=0;k<stride;k++)compact[dest*stride+k]=data[j*stride+k]
   }
   p.attributes[name]=accessor(a,name,compact)
  }
 }
 let texels=0
 for(const img of gltf.images??[]){
  let data=view(img.bufferView)
  const source=sharp(data),{width,height}=await source.metadata()
  if(Math.max(width,height)>512){
   const resize=source.resize({width:512,height:512,fit:'inside',withoutEnlargement:true})
   data=await (img.mimeType==='image/jpeg'?resize.jpeg({quality:90,chromaSubsampling:'4:4:4'}):resize.png({compressionLevel:9})).toBuffer()
  }
  const info=await sharp(data).metadata()
  assert(Math.max(info.width,info.height)<=512)
  texels+=info.width*info.height
  img.bufferView=append(data)
 }
 gltf.buffers=[{byteLength:offset}]
 gltf.bufferViews=views
 gltf.accessors=attrs
 const json=Buffer.from(JSON.stringify(gltf)),padding=Buffer.alloc((-json.length)&3,32)
 const len=json.length+padding.length,total=28+len+offset
 const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
 header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(total,8)
 header.writeUInt32LE(len,12);header.writeUInt32LE(0x4e4f534a,16)
 chunk.writeUInt32LE(offset);chunk.writeUInt32LE(0x004e4942,4)
 const out=Buffer.concat([header,json,padding,chunk,...output])
 assert.equal(out.length,total)
 assert(after<=155_000&&after>=Math.min(60_000,before))
 const folder=id==='dodge'||id==='ferrari'?join(destination,'v2'):destination
 await mkdir(folder,{recursive:true})
 await writeFile(join(folder,id+'.glb'),out)
 console.log(id,JSON.stringify({before,after,vertices,clustered,bytes:total,texels}))
 return total
}
await mkdir(destination,{recursive:true})
let total=0
const ids=process.argv.length>4?process.argv.slice(4):Object.keys(budget)
for(const id of ids){
 assert(Object.hasOwn(budget,id))
 total+=await car(id)
}
console.log('Fleet bytes',total)
assert(total<30_000_000)
