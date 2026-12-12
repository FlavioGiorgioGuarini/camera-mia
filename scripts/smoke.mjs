import fs from 'node:fs'
import {strict as assert} from 'node:assert'
const json=name=>JSON.parse(fs.readFileSync('src/'+name+'.json'))
const langs={...json('content'),...json('locales')}
const dist='dist/'
assert.equal(Object.keys(langs).length,13)
for(const obj of [langs,json('desktop-text'),json('domain-text')]){
 assert.deepEqual(Object.keys(obj).sort(),Object.keys(langs).sort())
 for(const lang in obj){
  assert.deepEqual(Object.keys(obj[lang]).sort(),Object.keys(obj.en).sort(),lang)
  assert.ok(Object.values(obj[lang]).every(x=>x!==''&&x!=null))
 }
}
for(const lang of ['',...Object.keys(langs)]){
 const html=fs.readFileSync(dist+(lang?lang+'/':'')+'index.html','utf8')
 assert(!/href="[^"]*\/(?:desktop|domain|run|forest|cinema|rome|sea)\./.test(html),'early game or desktop dependency')
 assert(html.includes('lang="'+(lang||'it')+'"'))
 assert(html.includes('Content-Security-Policy')&&!html.includes('unsafe-eval'))
 assert(html.includes('https://visionoir-platform.github.io/')&&html.includes('mailto:guariniflavio@gmail.com'))
 for(const [,url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
  assert(url.startsWith('/camera-mia/'),url);assert(fs.existsSync(dist+url.slice(12)),url)
 }
}
for(const file of fs.readdirSync(dist,{recursive:true})){
 assert(!/\.(?:obj|mtl|zip|map|wav|env|blend|local|md|png|jpg|log)$/i.test(file),file)
 if(/\.(html|js|css)$/.test(file)){
  const s=fs.readFileSync(dist+file,'utf8')
  assert(!/(?:\/Users\/|[0-9]{2}_PRIVATE|[a-z]+-obsidian|BEGIN (?:RSA |EC )?PRIVATE KEY|github_pat_|ghp_[a-z\d]{36})/i.test(s),file)
 }
}
for(const lod of ['room','fine']){
 const glb=fs.readFileSync(dist+'models/'+lod+'.glb')
 assert.equal(glb.subarray(0,4).toString(),'glTF');assert.equal(glb.readUInt32LE(8),glb.length)
 if(lod==='room')assert(glb.length<=5000000)
 const data=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
 assert.equal(data.images.length,4);assert(data.images.every(x=>Number.isInteger(x.bufferView)&&!x.uri))
 assert.equal(data.materials.length,4);assert(!data.animations&&!data.skins);assert(!data.buffers[0].uri)
 const primitives=data.meshes.flatMap(m=>m.primitives)
 assert(primitives.every(p=>Number.isInteger(p.attributes.TEXCOORD_0)))
 console.log(lod,glb.length,'bytes',primitives.reduce((sum,p)=>sum+data.accessors[p.indices].count/3,0),'triangles')
}
console.log('PASS · asset paths, 13 locales, GLB structure, private path exclusions')

assert(fs.readFileSync('src/lib/crossing/rome-osm.json').equals(fs.readFileSync(dist+'rome/roma.json')))
for(const name of 'sea wave forest drive chase rupture store rome catacombs escape rave cinema credits guide'.split(' ')){
 const f=dist+'crossing/'+name+'.mp3'
 assert(fs.statSync(f).size>50000,f)
}
for (const name of ['oak','lime','weave'])for(const kind of ['normal','roughness','albedo']){
 if(name==='weave'&&kind==='albedo')continue
 const file=dist+'materials/'+name+'-'+kind+'.webp'
 assert.equal(fs.readFileSync(file).toString('ascii',8,12),'WEBP',file)
}
console.log('PASS · 14 audio files, 8 material maps, ODbL database')
