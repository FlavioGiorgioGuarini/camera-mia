// node scripts/abyss-reaper.mjs [path/to/reaper-leviathan.zip]
// FBX coordinates, UVs and weights go through Blender; no mesh reduction or
// baked displacement. The source normal is packed DXT5nm, not RGB tangent XYZ.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {homedir,tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const source=resolve(process.argv[2]||join(homedir(),'Downloads/reaper-leviathan.zip'))
const output=fileURLToPath(new URL('../public/abyss/',import.meta.url))
const sha=data=>createHash('sha256').update(data).digest('hex')
const digest=sha(readFileSync(source))
assert.equal(digest,'a63f7efb8545c4530201cb0b200e10b7ceef1b71e190096cec84f4462d75df29')
const unzip=(zip,path)=>execFileSync('unzip',['-p',zip,path],{maxBuffer:12<<20})
const temp=mkdtempSync(join(tmpdir(),'cm-reaper-'))
const blender=process.env.BLENDER|| (process.platform==='darwin'?'/Applications/Blender.app/Contents/MacOS/Blender':'blender')
const convert=`
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath='Reaper.fbx')
arm=bpy.data.objects['ReaperLeviathan']
act=arm.animation_data.action
act.name='Leviathan idle'
bpy.context.scene.frame_start, bpy.context.scene.frame_end=map(int,act.frame_range)
bpy.context.scene.frame_set(1)
bpy.ops.export_scene.gltf(filepath='rig.glb',export_format='GLB',export_materials='NONE',export_yup=True,export_animations=True,export_frame_range=True)
`
const align=(b,c=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,c)])
const words=(...numbers)=>{
 const b=Buffer.alloc(numbers.length*4)
 numbers.forEach((v,i)=>b.writeUInt32LE(v,i*4))
 return b
}
sharp.concurrency(1)
try{
 const inner=join(temp,'asset.zip')
 writeFileSync(inner,unzip(source,'source/Reaper Leviathan.zip'))
 writeFileSync(join(temp,'Reaper.fbx'),unzip(inner,'Reaper.fbx'))
 execFileSync(blender,['-b','-t','2','-noaudio','--python-exit-code','1','--python-expr',convert],{cwd:temp,stdio:'inherit'})
 const rig=readFileSync(join(temp,'rig.glb')),end=20+rig.readUInt32LE(12)
 const g=JSON.parse(rig.toString('utf8',20,end))
 let bin=rig.subarray(end+8)
 const p=g.meshes[0].primitives[0],pos=g.accessors[p.attributes.POSITION],view=g.bufferViews[pos.bufferView]
 assert.equal(g.meshes.length,1);assert.equal(g.meshes[0].primitives.length,1)
 assert.equal(g.accessors[p.indices].count,8572*3)
 assert.equal(g.skins[0].joints.length,72)
 assert.equal(g.animations.length,1)
 const vertex=i=>[0,4,8].map(axis=>bin.readFloatLE((view.byteOffset||0)+(pos.byteOffset||0)+i*(view.byteStride||12)+axis))
 let nose=0
 for(let i=1;i<pos.count;i++)if(vertex(i)[2]>vertex(nose)[2])nose=i
 const scale=22/(pos.max[2]-pos.min[2])
 const scene=g.scenes[g.scene||0]
 scene.nodes=[g.nodes.push({name:'ReaperAnchor',translation:vertex(nose).map(v=>-v*scale),
  scale:[scale,scale,scale],children:scene.nodes,extras:{nose,archiveSha256:digest}})-1]
 g.images=[];g.textures=[]
 g.extensionsUsed=['EXT_texture_webp'];g.extensionsRequired=['EXT_texture_webp']
 const map=async(name,input)=>{
  // Preserve the supplied resolutions and use lossless texture compression.
  const data=await input.webp({lossless:true,effort:3}).toBuffer()
  const bufferView=g.bufferViews.push({buffer:0,byteOffset:bin.length,byteLength:data.length})-1
  const source=g.images.push({name,bufferView,mimeType:'image/webp'})-1
  const index=g.textures.push({extensions:{EXT_texture_webp:{source}}})-1
  bin=Buffer.concat([bin,align(data)])
  return {index}
 }
 const image=suffix=>sharp(unzip(inner,'Reaper_Leviathan'+suffix+'.png'))
 const baseColorTexture=await map('Dermis',image(''))
 const occlusionTexture=await map('Occlusion',sharp(unzip(source,'textures/Reaper_Leviathan__AO.png')).removeAlpha().greyscale())
 const emissiveTexture=await map('Photophores',image('_illum').removeAlpha())
 const raw=async suffix=>{
  const {data,info}=await image(suffix).raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height,info.channels],[1024,1024,4])
  return data
 }
 const normal=await raw('_normal'),spec=await raw('_spec')
 const xyz=Buffer.alloc(1024*1024*3),orm=Buffer.alloc(xyz.length)
 for(let i=0,k=0;i<normal.length;i+=4,k+=3){
  const x=normal[i+3]/127.5-1,y=normal[i+1]/127.5-1
  xyz[k]=normal[i+3];xyz[k+1]=normal[i+1]
  xyz[k+2]=Math.round(127.5*(1+Math.sqrt(Math.max(0,1-x*x-y*y))))
  // Legacy specular RGB and gloss alpha to roughness for a wet dielectric.
  const smooth=.65*spec[i+3]+.35*(.213*spec[i]+.715*spec[i+1]+.072*spec[i+2])
  orm[k+1]=Math.round(211-.65*smooth)
 }
 const rgb=data=>sharp(data,{raw:{width:1024,height:1024,channels:3}})
 const normalTexture=await map('Tangent XYZ',rgb(xyz))
 const metallicRoughnessTexture=await map('Roughness',rgb(orm))
 g.materials=[{name:'Reaper skin',doubleSided:true,pbrMetallicRoughness:{baseColorTexture,metallicFactor:0,metallicRoughnessTexture},
  normalTexture:{...normalTexture,scale:.82},emissiveTexture,emissiveFactor:[1,1,1],occlusionTexture:{...occlusionTexture,strength:.74}}]
 p.material=0
 g.buffers[0].byteLength=bin.length
 const json=align(Buffer.from(JSON.stringify(g)),32)
 const glb=Buffer.concat([words(0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a),json,words(bin.length,0x004e4942),bin])
 mkdirSync(output,{recursive:true})
 writeFileSync(join(output,'reaper.glb'),glb)
 console.log({vertices:pos.count,triangles:g.accessors[p.indices].count/3,nose,scale,bytes:glb.length,sha256:sha(glb)})
}finally{rmSync(temp,{recursive:true,force:true})}
