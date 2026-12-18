// Run from the project root: node scripts/abyss-rifle.mjs [source.zip]
// Requires Blender 5.3 (override with BLENDER) and the project's Sharp.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {homedir,tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const source=resolve(process.argv[2]||join(homedir(),'Downloads/sci-fi-weapon-gameready-gun-rifle.zip'))
const digest='6a94947e006b67fdba7c0672683236f5958857f2ebd903d4d9edab3608a1bd76'
assert.equal(createHash('sha256').update(readFileSync(source)).digest('hex'),digest,'Unexpected source archive')
const blender=process.env.BLENDER||(process.platform==='darwin'?'/Applications/Blender.app/Contents/MacOS/Blender':'blender')
const temp=mkdtempSync(join(tmpdir(),'cm-rifle-'))
sharp.cache(false)
sharp.concurrency(2)

async function encode(props,slot,size){
 let input=sharp(join(temp,props.file)).resize({width:size,withoutEnlargement:true}).removeAlpha()
 if(slot==='Roughness'){
  // glTF G = roughness. Leave B at one to keep Blender's metallic factor.
  const {data,info}=await input.extractChannel('green').raw().toBuffer({resolveWithObject:true})
  const bytes=Buffer.alloc(data.length*3,255)
  for(let i=0;i<data.length;i++)bytes[3*i+1]=data[i]
  return sharp(bytes,{raw:{width:info.width,height:info.height,channels:3}}).png().toBuffer()
 }
 if(props.distance!==undefined){
  // Convert the artist's bump height to tangent-space normals. Image Y
  // is down, UV Y is up. Use wrapped differences for tiling materials.
  const {data,info:{width:w,height:h}}=await input.greyscale().raw().toBuffer({resolveWithObject:true})
  const linear=Float32Array.from({length:256},(_,i)=>props.space==='sRGB'?(i/255)**2.2:i/255)
  const bytes=Buffer.alloc(w*h*3)
  const scale=props.distance*props.strength*6
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=y*w+x
   const dx=(linear[data[k+(x?-1:w-1)]]-linear[data[k+(x+1<w?1:1-w)]])*scale
   const dy=(linear[data[k+(y+1<h?w:w-w*h)]]-linear[data[k+(y?-w:w*h-w)]])*scale
   const n=127.5/Math.hypot(dx,dy,1)
   bytes[3*k]=Math.round(127.5+dx*n)
   bytes[3*k+1]=Math.round(127.5+dy*n)
   bytes[3*k+2]=Math.round(127.5+n)
  }
  input=sharp(bytes,{raw:{width:w,height:h,channels:3}})
 }
 if(slot==='Emission Color')return input.png().toBuffer()
 return input.jpeg({quality:93,chromaSubsampling:'4:4:4'}).toBuffer()
}

async function pack(){
 const {assets,triangles}=JSON.parse(readFileSync(join(temp,'maps.json')))
 const file=readFileSync(join(temp,'geometry.glb')),end=20+file.readUInt32LE(12)
 const gltf=JSON.parse(file.subarray(20,end)),binary=[file.subarray(end+8)]
 const count=gltf.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0)
 assert.equal(count,triangles)
 const sheets=new Map()
 let length=binary[0].length
 gltf.images=[];gltf.textures=[]
 for(const m of gltf.materials){
  for(const [slot,props] of Object.entries(assets[m.name]??{})){
   const size=slot==='Base Color'&&['MainPlasticPart','DarkerPlastic','Metal2'].includes(m.name)?2048:1024
   if(!sheets.has(props.file)){
    const bytes=await encode(props,slot,size)
    const padding=Buffer.alloc((4-bytes.length%4)%4)
    const bufferView=gltf.bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length})-1
    binary.push(bytes,padding);length+=bytes.length+padding.length
    const source=gltf.images.push({bufferView,mimeType:bytes[0]===137?'image/png':'image/jpeg',name:props.file})-1
    sheets.set(props.file,gltf.textures.push({source})-1)
   }
   const texture={index:sheets.get(props.file)}
   const p=m.pbrMetallicRoughness??={}
   if(slot==='Roughness')p.metallicRoughnessTexture=texture
   if(slot==='Normal')m.normalTexture=texture
   if(slot==='Base Color')p.baseColorTexture=texture
   if(slot==='Emission Color')m.emissiveTexture=texture
  }
 }
 gltf.buffers[0].byteLength=length
 const json=Buffer.from(JSON.stringify(gltf)),body=Buffer.alloc((json.length+3)&~3,32)
 json.copy(body)
 const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+body.length+length,8)
 header.writeUInt32LE(body.length,12);header.write('JSON',16)
 chunk.writeUInt32LE(length);chunk.write('BIN\0',4)
 const result=Buffer.concat([header,body,chunk,...binary])
 mkdirSync('public/abyss',{recursive:true})
 writeFileSync('public/abyss/rifle.glb',result)
 console.log({meshes:gltf.meshes.length,triangles,materials:gltf.materials.length,textures:gltf.images.length,bytes:result.length,sha256:createHash('sha256').update(result).digest('hex')})
}

try{
 execFileSync(blender,['-b','--factory-startup','--disable-autoexec','--offline-mode','-t','2','--python-exit-code','1','--python','scripts/abyss-rifle.py','--',source,temp],{stdio:'inherit'})
 await pack()
}finally{rmSync(temp,{recursive:true,force:true})}
