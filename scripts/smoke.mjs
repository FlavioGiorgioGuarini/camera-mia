import {createHash} from 'node:crypto'
import {inks} from '../src/lib/foil.ts'
import {classicCopy} from '../src/lib/classic-copy.ts'
import './groove.mjs'
import './interior-loading.mjs'
import './grove.mjs'
import './street.mjs'
import './club.mjs'
import './club-path.mjs'
import './keepsakes.mjs'
import './konbini.mjs'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
const json=name=>JSON.parse(fs.readFileSync('src/'+name+'.json'))
const langs={...json('content'),...json('locales')}
const dist='dist/'
assert.equal(Object.keys(langs).length,14)
for(const obj of [langs,json('desktop-text'),json('domain-text')]){
 assert.deepEqual(Object.keys(obj).sort(),Object.keys(langs).sort())
 for(const lang in obj){
  assert.deepEqual(Object.keys(obj[lang]).sort(),Object.keys(obj.en).sort(),lang)
  assert.ok(Object.values(obj[lang]).every(x=>x!==''&&x!=null))
 }
}
for(const lang of ['',...Object.keys(langs)]){
 const html=fs.readFileSync(dist+(lang?lang+'/':'')+'index.html','utf8')
 const locale=langs[lang||'it']
 const early=[...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map(m=>m[1])
 assert.equal(early.length,2,lang+' Mac imports')
 for(const name of ['shared','chapters']){
  const url=early.find(href=>href.startsWith('/camera-mia/_astro/'+name+'.'))
  assert.ok(url&&fs.existsSync(dist+url.slice('/camera-mia/'.length)),lang+' '+name+' preload')
 }
 assert(locale.myRoom&&html.includes('<title>'+locale.myRoom+' — Flavio Giorgio Guarini</title>'),lang+' localized room title')
 if((lang||'it')!=='it')assert(!/Camera\s+mia/i.test(html),lang+' no untranslated room name in page or CV')
 assert(!/href="[^"]*_astro[^"]*\/(?:desktop|domain|run|forest|cinema|rome|sea|mars|flight|ether|return|bari)\./.test(html),'early game or desktop dependency')
 const startup=html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
 assert(startup?.includes('#domain')&&html.indexOf(startup)<html.indexOf('<body'),lang+' pre-paint arrival')
 assert(html.includes("'sha256-"+createHash('sha256').update(startup).digest('base64')+"'"))
 assert(html.includes('id="cvScreen"')&&html.includes('<template id="cvData"'))
 assert(!/<main\b|(?:href="#|id=")(?:home|portfolio|collab|contact|cover|enter|bootExit|items|readCv)"|class="(?:slides|photo|foliohead)"/.test(html),lang+' removed landing page')
 assert(!startup.includes('WebGL2RenderingContext')&&/<html[^>]*data-arriving/.test(html),lang+' Mac is the default even before GL')
 const loader=html.slice(html.indexOf('id="terminal"'),html.indexOf('id="world"'))
 assert(startup.includes('dataset.arriving')&&loader.includes('role="progressbar"')&&loader.includes('aria-valuenow="0"'),lang+' pre-rendered room loader')
 assert.equal((loader.match(/class="asciiLine"/g)||[]).length,3,lang+' ASCII signature')
 assert(loader.includes('class="bootGlass"')&&loader.includes('/camera-mia/entry/classic.webp')&&startup.includes('entry/classic.webp'),lang+' Macintosh first frame')
 assert(fs.statSync(dist+'entry/classic.webp').size<65536)
 const intro=classicCopy(lang||'it',locale.myRoom)
 assert.equal(Object.keys(intro).length,19)
 assert(Object.values(intro).every(s=>s.trim()))
 assert(intro.hint.includes(locale.myRoom)&&intro.enter.includes(locale.myRoom),lang+' localized desktop instructions')
 if(lang&&lang!=='en')assert.notEqual(intro.hint,classicCopy('en',langs.en.myRoom).hint)
 for(const key of ['macWake','macWelcome','systemFolder','cameraFile','resumeFile','letterFile','macLetter','macTrash','macLuck','specialCommands','macCV','macSave','openHint','retro','systemCommands','fileCommands','viewCommands']){
  assert(loader.includes('id="'+key+'"'),lang+' Macintosh '+key)
 }
 const textName=json('cv/'+(lang||'it')).letterName
 assert(loader.includes('download="'+textName+'.txt"')&&loader.includes('aria-label="'+textName+'"'),lang+' localized letter icon and download')
 const note=loader.match(/<dialog id="macThanks"[\s\S]*?<\/dialog>/)?.[0]
 assert(loader.includes('id="thanksFile"')&&note?.includes('download="Grazie zia.txt"')&&note.includes('>Grazie zia ❤️</p>'),lang+' desktop note')
 const noteURL=note.match(/href="([^"]+)"/)?.[1]
 assert(noteURL?.startsWith('/camera-mia/'))
 assert.equal(fs.readFileSync(dist+noteURL.slice('/camera-mia/'.length),'utf8'),'Grazie zia ❤️')
 const omar=loader.match(/<dialog id="macOmar"[\s\S]*?<\/dialog>/)?.[0]
 assert(loader.includes('id="omarFile"')&&omar?.includes('download="Grazie Omar.txt"'))
 const txt=omar.match(/href="([^"]+)"/)?.[1]
 assert(txt?.startsWith('/camera-mia/'))
 assert.equal(fs.readFileSync(dist+txt.slice('/camera-mia/'.length),'utf8'),fs.readFileSync('src/grazie-omar.txt','utf8'))
 assert(!html.includes('Trascrizione d’ascolto'))
 const cameraFile=loader.match(/<button id="cameraFile"[\s\S]*?<\/button>/)?.[0]
 assert(loader.includes(json('cv/'+(lang||'it')).welcome)&&cameraFile?.includes('<bdi>'+locale.myRoom+'</bdi>'),lang+' localized Camera mia file')
 assert(html.includes('id="parchment"')&&html.includes('id="acknowledgements"')&&html.includes('https://www.openstreetmap.org/copyright')&&html.includes('licenses.txt'),lang+' credit sheet')
 assert(html.includes('b7ee40fe4ea64991a383ea212d6406eb')&&html.includes('Solidusstwoodan'),lang+' Pucci model credit')
 assert(['Crucified','Alexander Bard','Anders Wollbeck','Jean-Pierre Barda','@tddk_art'].every(name=>html.includes(name)),lang+' finale credit')
 assert(/<button[^>]*id="macWake"[^>]*>\s*<\/button>/.test(loader),lang+' unlabelled glass with accessible name')
 assert(loader.includes('id="macFault"')&&loader.includes('id="lang"'),lang+' Mac recovery and language picker')
 for(const id of ['cvItem','cvZoom','cvTurn'])assert(html.includes('id="'+id+'"'),lang+' '+id)
 const proposal=html.match(/<template id="sponsorCard"[^>]*>(.*?)<\/template>/s)?.[1]
 assert(locale.foil&&locale.yourBrand&&locale.demoTrace&&locale.savePoster&&locale.bedInfo&&locale.fan)
 for(const key of Object.keys(inks))assert(locale[key]?.trim(),lang+' '+key)
 assert.equal(new Set(Object.keys(inks).map(k=>locale[k])).size,Object.keys(inks).length)
 assert(!html.includes('class="sponsorLink"')&&proposal,lang+' sponsor only inside the room')
 assert(proposal?.includes(locale.sponsor)&&proposal.includes(locale.pitch)&&proposal.includes(locale.invite))
 assert(proposal.includes('mailto:guariniflavio@gmail.com')&&proposal.includes('class="copyEmail"'))
 const contact=new URL(proposal.match(/href="(mailto:[^"]+)"/)[1])
 assert.equal(contact.pathname,'guariniflavio@gmail.com')
 assert.deepEqual([...contact.searchParams.keys()],['subject'])
 const subject=contact.searchParams.get('subject')
 assert(subject.startsWith(locale.myRoom+' · '+locale.sponsor+' · ')&&subject.endsWith('+'))
 assert(proposal.replace(/\D/g,'').includes('50000')&&!proposal.includes('<form'))
 assert(html.includes('lang="'+(lang||'it')+'"'))
 assert(html.includes('Content-Security-Policy')&&!html.includes('unsafe-eval'))
 assert(html.includes('https://visionoir-platform.github.io/')&&html.includes('mailto:guariniflavio@gmail.com'))
 for(const [,url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
  assert(url.startsWith('/camera-mia/'),url);assert(fs.existsSync(dist+url.slice(12)),url)
 }
}
// Allow only the reviewed Godot dance atlas and sixteen keypad maps. Keep other
// PNG exports, unreviewed maps and source material out of the web build.
const keypadMaps=new Set()
const keypadDigest=createHash('sha256')
for(let tile=1001;tile<=1008;tile++)for(const type of ['Base_color','MR']){
 const path='crossing/garage/keypad-maps/'+tile+'_'+type+'.png'
 const img=fs.readFileSync(dist+path)
 assert.equal(img.readUInt32BE(16),4096,path)
 assert.equal(img.readUInt32BE(20),4096,path)
 keypadMaps.add(path)
 keypadDigest.update(img)
}
assert.equal(keypadDigest.digest('hex'),'f200bfe8ec267909f510ffa58cba35fed22192291fb1c70885f64c7e7bbe99c5')
for(const file of fs.readdirSync(dist,{recursive:true})){
 if(keypadMaps.has(file))continue
 if(file==='crossing/gianluca-dance.png'){
  const img=fs.readFileSync(dist+file)
  assert.equal(img.readUInt32BE(16),4*543)
  assert.equal(img.readUInt32BE(20),724)
  assert.equal(createHash('sha256').update(img).digest('hex'),'401a470153c7865500d61e5a469b0fcc70eb4ffae8b525ccea3f94275cef1147')
  continue
 }
 if(file==='crossing/flight/roar.wav'){
  assert.equal(createHash('sha256').update(fs.readFileSync(dist+file)).digest('hex'),
   '57fb30d37f6b9c7bc5e142bf08f08cc4b62642b5c06a5e789fca2df34975bcea',file)
  continue
 }
 if(file==='crossing/euro-5-specimen.jpg'){
  assert.equal(createHash('sha256').update(fs.readFileSync(dist+file)).digest('hex'),
   '4b9b34aedd9e53ab8e8607d7e590b239c39b2fda614b8e57c122cd1355b0f657')
  continue
 }
 assert(!/\.(?:obj|mtl|zip|map|wav|env|blend|local|md|png|jpg|log)$/i.test(file),file)
 if(/\.(html|js|css)$/.test(file)){
  const s=fs.readFileSync(dist+file,'utf8')
  assert(!/(?:\/Users\/|[0-9]{2}_PRIVATE|[a-z]+-obsidian|BEGIN (?:RSA |EC )?PRIVATE KEY|github_pat_|ghp_[a-z\d]{36})/i.test(s),file)
 }
}
// The four bedside views must be simple VP8 stills, without metadata chunks.
for(const view of ['fan','bed'])for(const light of ['day','night']){
 const img=fs.readFileSync(dist+'art/'+view+'-'+light+'.webp')
 assert.equal(img.toString('ascii',8,16),'WEBPVP8 ')
 const size=img.readUInt32LE(16)
 assert.equal(img.length,20+size+(size%2))
 assert.equal(img.readUInt16LE(26),1280)
 assert.equal(img.readUInt16LE(28),720)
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
console.log('PASS · asset paths, 14 locales, GLB structure, private path exclusions')

assert(fs.readFileSync('src/lib/crossing/rome-osm.json').equals(fs.readFileSync(dist+'rome/roma.json')))
for(const name of 'sea wave forest drive chase rupture store garage-redline rome catacombs sotto-la-dodicesima-arcata escape ferro-nero cinema credits guide'.split(' ')){
 const f=dist+'crossing/'+name+'.mp3'
 assert(fs.statSync(f).size>50000,f)
}
for (const name of ['oak','lime','weave','flax'])for(const kind of ['normal','roughness','albedo']){
 if(name==='weave'&&kind==='albedo')continue
 const file=dist+'materials/'+name+'-'+kind+'.webp'
 assert.equal(fs.readFileSync(file).toString('ascii',8,12),'WEBP',file)
}
console.log('PASS · 15 audio files, 11 material maps, ODbL database')
const orbit=dist+'orbit/'
const visitor=fs.readFileSync(orbit+'grey.glb')
assert.equal(visitor.readUInt32LE(8),visitor.length)
const mesh=JSON.parse(visitor.toString('utf8',20,20+visitor.readUInt32LE(12)))
assert.equal(mesh.accessors[mesh.meshes[0].primitives[0].indices].count,18994*3)
assert.equal(mesh.images.length,3)
assert(mesh.images.every(m=>m.mimeType==='image/jpeg'&&Number.isInteger(m.bufferView)&&!m.uri))
assert(mesh.buffers.every(m=>!m.uri))
for(const map of ['mars','earth_daymap','earth_clouds','Displacement','Diffuse','nor_gl']){
 assert.equal(fs.readFileSync(orbit+map+'.webp').toString('ascii',8,12),'WEBP')
}
for(const name of ['orbit/credits.txt','bari/credits.txt','bari/bari.json'])assert(fs.statSync(dist+name).size>90)
const takes=json('lib/crossing/takes')
const cues=['adriatic','curtain','descent','flight','fold','horizon','nova','oldtown','repair','temple','white']
for(let i=1;i<=16;i++)cues.push('acid'+String(i).padStart(2,'0'))
for(const lang of ['it','en','es','fr','pt-BR']){
 const clips=takes[lang]
 assert.equal(Object.keys(clips).length,24)
 let end=0
 for(const [offset,duration] of Object.values(clips)){
  assert(offset>=end-.001&&duration>0)
  end=offset+duration
 }
 for(let i=1;i<=10;i++)assert(clips['mach'+i])
 cues.push('voice-'+lang)
 if(lang!=='en')cues.push('guide-'+lang)
}
for(const cue of cues)assert(fs.statSync(dist+'crossing/'+cue+'.mp3').size>10000,cue)
console.log('PASS · 27 additional music cues, 5 voice banks, 120 clips, 4 more guides, alien, 6 planetary maps and Bari')

// A tab from an earlier deployment can still ask Pages for these URLs.
// Verify exact responses, including shared dependencies of the last chapters.
const supported=JSON.parse(fs.readFileSync('scripts/compat.json','utf8'))
const builtFiles=new Set(fs.readdirSync(dist+'_astro'))
const missingImports=new Map()
// Check the dependency closure, including old Vite import(`./file.js`)
// calls. A valid checksum on the importer doesn't make its children load.
function checkLinks(file,data){
 if(!file.endsWith('.js'))return
 for(const [,name] of data.toString('utf8').matchAll(/(?:["'`/(]|^)([\w.-]+\.[\w-]{8}\.(?:js|css))["'`?)\s]/g)){
  // Report every missing dependency once, even across many earlier releases.
  if(!builtFiles.has(name)&&!missingImports.has(name))missingImports.set(name,file)
 }
}
for(const [file,expected] of Object.entries(supported)){
 assert(/^[a-zA-Z0-9._-]+\.(?:css|js)$/.test(file))
 const data=fs.readFileSync(dist+'_astro/'+file)
 assert.equal(createHash('sha256').update(data).digest('hex'),expected,file)
 checkLinks(file,data)
}
for(const file of builtFiles)if(!supported[file]&&file.endsWith('.js'))checkLinks(file,fs.readFileSync(dist+'_astro/'+file))
assert.equal(missingImports.size,0,Array.from(missingImports,([name,file])=>file+' imports missing '+name).join('\n'))
for(const file of fs.readdirSync('public/_astro'))assert.ok(supported[file],file)
console.log('PASS ·',Object.keys(supported).length,'published module and stylesheet URLs still available')

const {encounterText}=await import('../src/lib/crossing/mars-lines.ts')
const {sampling,profiles,lightScene}=await import('../src/lib/crossing/quality.ts')
for(const lang in langs){
 const lines=encounterText(lang)
 assert.equal(Object.keys(lines).length,8,lang)
 assert(Object.values(lines).every(s=>s.trim()))
 if(lang!=='en')assert.notEqual(lines,encounterText('en'),lang)
}
for(const lang of ['en','es','fr','it','pt-BR']){
 assert(fs.statSync(dist+'crossing/duet-'+lang+'.mp3').size>10000,lang)
}
for(const lite of [true,false]){
 const control=sampling(lite)
 const initial=control.resize(440,956,3)
 assert.equal(control.sample(300),initial)
 let last=initial
 for(let i=0;i<38;i++)last=control.sample(42)
 assert(last<initial)
 for(let i=0;i<1800;i++)last=control.sample(16.7)
 assert(last>initial&&last<=(lite?1.58:2))
 assert(control.resize(3840,2160,3)**2*3840*2160<=(lite?1500001:3500001))
}
assert.deepEqual(profiles,['auto','low','medium','high','ultra','cinematic'])
for(const compact of [false,true])for(const studio of [false,true]){
 const control=sampling(compact,studio)
 let previous=0
 const ceiling=compact?(studio?1800000:2200000):8294400
 for(const profile of profiles.slice(1)){
  const pixel=control.resize(3840,2160,3,profile)
  assert(pixel>previous&&pixel**2*3840*2160<=ceiling+1)
  assert.equal(lightScene(profile,compact),compact||profile==='low'||profile==='medium')
  if(profile==='cinematic'){
   let warmed=pixel
   for(let i=0;i<2200;i++)warmed=control.sample(16)
   assert(Math.abs(warmed*warmed*3840*2160-ceiling)<1)
  }
  previous=pixel
 }
 const start=control.resize(960,720,2,'high')
 for(let i=0;i<180;i++)assert.equal(control.sample(1000/30),start)
 let reduced=start
 for(let i=0;i<30;i++)reduced=control.sample(50)
 assert(reduced<start)
 assert.equal(control.resize(720,960,2,'high'),reduced)
 for(let i=0;i<30;i++)assert.equal(control.sample(16),reduced)
 assert.equal(control.sample(NaN),reduced)
}
console.log('PASS · 14 encounter scripts, 5 duet files and six graphics modes in room and game')

const cinemaScores=new Set()
for(let n=1;n<=17;n++){
 const track=fs.readFileSync(dist+'crossing/reel-'+String(n).padStart(2,'0')+'.mp3')
 assert.ok(track.length>100000&&track.length<151000)
 assert.ok(track[0]===255&&(track[1]&224)===224)
 cinemaScores.add(createHash('sha256').update(track).digest('hex'))
}
assert.equal(cinemaScores.size,17)
const negatives=new Set()
for(let n=1;n<=22;n++){
 const track=fs.readFileSync(dist+'audio/cine-xvii/'+String(n).padStart(2,'0')+'.mp3')
 assert(track.length>600000&&track.length<900000)
 assert.equal(track.toString('ascii',0,3),'ID3')
 assert(track.subarray(0,2048).includes('Flavio Giorgio Guarini'))
 negatives.add(createHash('sha256').update(track).digest('hex'))
}
assert.equal(negatives.size,22)
assert.equal(fs.readFileSync(dist+'models/cinema-shotgun.glb').toString('ascii',0,4),'glTF')
for(const suffix of ['-s','']){
 const maps=['tide/swell'+suffix,'finish/reflection'+suffix]
 for(const finish of ['ebony','alloy','cotton','hide']){
  for(const kind of ['-n','-r'])maps.push('finish/'+finish+suffix+kind)
 }
 if(!suffix)maps.push('finish/deck','finish/deck-n','finish/deck-r')
 for(const name of maps){
  const image=fs.readFileSync(dist+name+'.webp')
  assert.equal(image.toString('ascii',8,12),'WEBP',name)
  assert.equal(image.readUInt32LE(4)+8,image.length,name)
 }
 console.log('Surface maps',suffix?'mobile':'detailed',maps.length)
}
console.log('PASS · 17 unique short-film scores')

// The training marks have their own approved assets. Do not copy a source CV.
for(const lang of Object.keys(langs)){
 const localized=json('cv/'+lang)
 const profile=json('journey')[lang]||localized.sections
 const locale=langs[lang]
 const txt=fs.readFileSync(dist+'letters/'+lang+'.txt','utf8')
 assert.equal(txt,localized.letterName+'\n\n'+localized.body.join('\n\n')+'\n')
 assert(txt.includes('guariniflavio@gmail.com')&&txt.includes(locale.myRoom),lang+' localized project name in cover letter')
 assert(localized.privacy.includes('2016/679')&&localized.remote.length>6)
 assert.equal(profile.length,9)
 assert.equal(profile[4].entries.length,6)
 assert.equal(profile.flatMap(c=>c.entries).length,37)
 const projects=JSON.stringify(profile[3].entries)
 assert(projects.includes(locale.myRoom),lang+' localized project name in CV')
 for(const word of ['TypeScript','Playwright','GitHub Pages','Domain'])assert(projects.includes(word),lang+' '+word)
}
for(const lang of ['',...Object.keys(langs)]){
 const html=fs.readFileSync(dist+(lang?lang+'/':'')+'index.html','utf8')
 for(let n=1;n<=9;n++)assert(html.includes('id="cv-'+n+'"'))
 for(const name of [...Object.keys(langs).map(k=>'cv-'+k),'ats-it','ats-en','ats-us']){
  const file=fs.readFileSync(dist+name+'.pdf')
  assert(file.toString('ascii',0,5)==='%PDF-'&&file.length<(['cv-ja','cv-zh-Hans'].includes(name)?1400000:1000000))
  assert(!html.includes('id="cvFiles"'))
  assert(html.split('id="macSave"')[1].split('</details>')[0].includes('/camera-mia/'+name+'.pdf'),lang+' macSave '+name)
 }
 for(const id of ['boot','thm'])assert(html.includes('data-exhibit="'+id+'"'))
 assert(html.includes('Top 3%')&&html.includes('44 / 167'))
}
for(const k of ['boot','thm']){
 const img=fs.readFileSync(dist+'marks/'+k+'.webp')
 assert.equal(img.toString('ascii',8,16),'WEBPVP8L')
 assert.equal(img.length,20+img.readUInt32LE(16)+(img.readUInt32LE(16)%2))
}
for(const set of ['steel','grain'])for(const kind of ['n','r'])for(const small of ['','-s']){
 const img=fs.readFileSync(dist+'materials/'+set+'-'+kind+small+'.webp')
 assert.equal(img.toString('ascii',8,16),'WEBPVP8 ')
 for(const n of [26,28])assert.equal(img.readUInt16LE(n),small?768:2048)
}
const glb=fs.readFileSync(dist+'models/rod.glb')
assert.equal(glb.readUInt32LE(8),glb.length)
const rod=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert.deepEqual(rod.nodes.map(x=>x.name),['Blank','Crank','Spool','LineGuide'])
assert.equal(rod.meshes[0].primitives[0].targets.length,1)
assert(rod.images.length===3&&rod.images.every(x=>Number.isInteger(x.bufferView)&&!x.uri))
assert(rod.buffers.length===1&&!rod.buffers[0].uri)
assert.equal(rod.meshes.reduce((n,m)=>n+rod.accessors[m.primitives[0].indices].count,0),9450*3)
console.log('PASS · nine sections, 37 entries in 14 languages, 14 text letters, 17 PDF files, two profile marks, local flexible rod, eight surface maps')
