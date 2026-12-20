// Run locally with Node 24+ from this directory. No browser, build or network.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'

const load=(file,id='')=>{
 const ts=readFileSync(new URL('../src/lib/'+file,import.meta.url),'utf8')
 return import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(ts)).toString('base64')+'#'+id)
}
const ssr=await load('awards-game.ts')
assert.equal(ssr.unlock(1),false)
assert.equal(ssr.progress().length,147)
assert.equal(ssr.awardCycle(0),false)
const memory=new Map()
let seen=[],storage='ok'
function browser(){
 globalThis.window=new EventTarget()
 Object.defineProperty(window,'localStorage',{get(){
  if(storage==='blocked')throw Error('disabled')
  return {
   getItem:key=>memory.get(key)??null,
   setItem:(key,v)=>{if(storage==='quota')throw Error('full');memory.set(key,v)}
  }
 }})
 seen=[]
 window.addEventListener('cm:trophy',ev=>seen.push(ev.detail))
}
browser()
memory.set('cm.trophies.1','4095')
const migrated=await load('awards-game.ts','v1')
assert(migrated.states().slice(0,12).every(s=>s.unlocked&&s.earnedAt===null))
assert(migrated.importProgress(migrated.exportProgress()))
assert.equal(seen.length,0)
assert.equal(memory.get('cm.trophies.1'),'4095')
memory.clear()
browser()
const tabA=await load('awards-game.ts','tabA'),tabB=await load('awards-game.ts','tabB')
assert(!tabA.progress()[0]&&!tabB.progress()[0])
assert(tabA.unlock(0));assert(!tabB.unlock(0));assert(tabB.unlock(1));assert(tabA.unlock(2))
assert.deepEqual(seen,[0,1,2])
assert.deepEqual(tabA.progress().slice(0,3),[true,true,true])
const stamp=tabA.states()[0].earnedAt
assert(tabA.importProgress(migrated.exportProgress()))
assert.equal(tabA.states()[0].earnedAt,stamp)
memory.clear()
browser()
const game=await load('awards-game.ts','fresh')
const {unlock,progress,award,states,catalog,exportProgress,importProgress,theatreAward}=game
assert.equal(catalog.length,new Set(catalog.map(m=>m.key)).size)
for(const [id,m] of catalog.entries()){
 assert.equal(id,m.id);assert.equal(m.icon,m.id)
 assert.equal(m.future,m.chapter>17)
 assert(m.rarity>=0&&m.rarity<8)
}
assert.deepEqual([catalog[108].key,catalog[108].chapter,catalog[108].rarity,catalog[108].designPercent,catalog[108].secret],['above',1,3,3,true])
for(const [id,key,tier,percent,secret] of [[109,'caffeine',2,12,false],[110,'diablo',4,.5,true]]){
 const m=catalog[id]
 assert.deepEqual([m.key,m.chapter,m.rarity,m.designPercent,m.secret],[key,2,tier,percent,secret])
}
for(const m of catalog.slice(0,108))assert.equal(m.designPercent,game.designRarity[m.rarity])
for(const bad of [12,1.42,NaN,Infinity,-2,'0',null])assert(!unlock(bad))
for(const [event,value] of [['chapter',9],['chapter',10],['chapter',17],['pad',64],['pad',-1],['rooms',18],['mach',10.2],['arrival',0],['object','all'],['object','__proto__'],['future.echo',1]])assert(!award(event,value))
assert(!progress().some(Boolean))
assert(unlock(0));assert(!unlock(0));assert.deepEqual(seen,[0])
assert(!award('radio',1));assert(!award('radio',1));assert.equal(states()[3].state,'partial')
assert(award('radio',2));assert(award('rooms',9));assert(!award('rooms',4));assert.equal(states()[7].current,9)
assert(!award('arrival',0));assert(award('arrival',120));assert(!progress()[94]);assert(progress()[95])
assert(award('arrival',1200))
assert(award('pad',0));assert(!award('pad',0))
for(const p of [7,56,63])award('pad',p)
assert(progress()[63]);assert(!progress()[64])
for(const k of ['mac','monitor','push','volt','adam','mic'])award('object',k)
assert(progress()[58]);assert.equal(states()[57].current,6)
for(const k of ['thm','boot'])award('object',k)
assert(progress()[59])
const obj={phase:'tour',seen:new Set(),found:new Set(),remaining:1800000}
assert(!theatreAward(obj,true))
obj.phase='foyer';assert(theatreAward(obj))
obj.phase='stand';assert(!theatreAward(obj));assert(theatreAward(obj,true))
obj.phase='alarm';assert(theatreAward(obj))
obj.phase='search'
for(let n=1;n<23;n++){
 obj.found.add(n);obj.seen.add(n)
 theatreAward(obj)
}
assert(progress()[75]&&progress()[81]&&progress()[82]&&progress()[83])
assert(!progress()[76]&&!progress()[78])
obj.phase='resolve';assert(!theatreAward(obj))
obj.found.add(24);assert(!theatreAward(obj));obj.found.delete(24)
obj.found.add(23);obj.seen.add(23);obj.remaining=0;assert(!theatreAward(obj))
obj.remaining=1499999;assert(theatreAward(obj,false,'incomplete'))
assert(progress()[76]&&progress()[78]&&progress()[79])
assert(!progress()[77]&&!progress()[80]&&!progress()[21])
obj.phase='won';obj.remaining=1500000;assert(theatreAward(obj,false,'ORA FLAVIO HA VENTITRÉ ANNI'))
assert(progress()[77]&&progress()[80]&&progress()[21])
assert.equal(seen.length,new Set(seen).size)
const before=exportProgress()
for(const x of ['','not JSON','[]','{}',before.replace('"version":2','"version":3'),before.replace('"sea":1','"sea":9'),before.replace('"pads":[0','"pads":[0,0'),before.replace('"earned":{','"earned":{"future.echo":123,'),'x'.repeat(65537)]){
 assert(!importProgress(x));assert.equal(exportProgress(),before)
}
const prior=seen.length
assert(importProgress(before));assert.equal(seen.length,prior)
browser()
const next=await load('awards-game.ts','resume')
assert.deepEqual(next.states(),states())
assert.equal(seen.length,0)
assert.equal(next.unlock(0),false)
memory.clear();browser()
const second=await load('awards-game.ts','second')
for(let i=0;i<6;i++)second.award('catch',i)
assert(second.progress()[56])
for(let i=0;i<64;i++)second.award('pad',i)
for(let i=60;i<=66;i++)assert(second.progress()[i])
const beforeImport=seen.length
assert(second.importProgress(before));assert.equal(beforeImport,seen.length)
assert(second.progress()[56]&&second.progress()[21]&&second.progress()[63])
for(let i=0;i<8;i++)second.award('chapter',i)
assert(!second.progress()[106])
assert.equal(second.states()[106].current,8)
second.award('chapter',8)
assert(second.progress()[106])
assert.equal(second.states()[106].target,9)
assert.equal(seen.filter(id=>id===106).length,1)
for(const key of 'mac monitor push volt adam mic ring tape logo thm boot window bag bed chair lamp credits garland mirror cv wires aunt letter passport exploded'.split(' '))second.award('object',key)
for(let i=0;i<12;i++)second.unlock(i)
second.award('pages',8);second.award('flight',3)
assert(!second.progress()[108]);assert(!second.award('above',0))
assert(second.award('above'));assert(!second.award('above'));assert(second.progress()[108])
assert.equal(seen.filter(id=>id===108).length,1)
// The last M73 save has no coffee keys. Importing it must not advance
// a coffee count, and a later merge must not discard the new unlocks.
const m73=second.exportProgress()
assert(second.importProgress(m73))
assert.deepEqual(second.progress().slice(109,111),[false,false])
for(const k of ['caffeine','diablo'])for(const v of [0,1,3,'3',null])assert(!second.award(k,v))
assert(second.award('caffeine'))
for(let i=0;i<5;i++)assert(!second.award('caffeine'))
assert.deepEqual(second.progress().slice(109,111),[true,false])
assert(second.award('diablo'));assert(!second.award('diablo'))
assert.deepEqual(seen.filter(id=>id>=109),[109,110])
const rome=second.exportProgress(),invalid=JSON.parse(rome)
delete invalid.best.caffeine;delete invalid.earned.caffeine
assert(!second.importProgress(JSON.stringify(invalid)))
assert(second.importProgress(m73))
assert.deepEqual(second.progress().slice(109,111),[true,true])
assert(second.importProgress(rome))
assert.deepEqual(seen.filter(id=>id>=109),[109,110])
// A snapshot from the original Diablo release has none of the new keys.
// Real actions advance a single best, and imports never play back a fanfare.
assert.equal(catalog.filter(m=>m.future).length,0)
assert.equal(catalog.filter(m=>!m.future).length,147)
assert.equal(catalog.filter(m=>m.chapter===9).length,27)
assert.equal(second.gallery.length,128)
assert(second.gallery.every(m=>m.chapter<=9))
const additions=['keys.scale','phone.reverse','window.open','fan.on','jade','bells','speed','bows','evade']
const secretKeys=['abyss.dive','abyss.hit','abyss.win','abyss.clean','garage','explode','twingo','gnlc','escape','skyfall','hourglass','seventh','maw','encore']
assert.deepEqual([catalog[133].key,catalog[133].chapter,catalog[133].rarity],['encore',2,4])
const cycleKeys=[...Array.from({length:9},(_,i)=>'cycle.'+i),'cycle.eternal']
assert.deepEqual(catalog.slice(111).map(m=>m.key),[...additions,...secretKeys,...cycleKeys,'boss.form','boss.win','boss.all'])
assert.deepEqual(catalog.slice(134,144).map(m=>m.rarity),[2,3,3,4,4,5,5,6,7,7])
assert.deepEqual(catalog.slice(134,144).filter(m=>m.secret).map(m=>m.id),[143])
assert(!second.progress().slice(111).some(Boolean))
for(const key of ['phone.reverse','window.open','fan.on']){
 assert(!second.award(key,1));assert(second.award(key));assert(!second.award(key))
}
for(const [key,n] of [['keys.scale',8],['jade',3],['bells',3],['bows',3],['evade',4]]){
 const id=catalog.find(m=>m.key===key).id
 for(const value of [undefined,n+1,n-.1,NaN,Infinity,-1,String(n)])assert(!second.award(key,value))
 assert(!second.award(key,n-1));assert(!second.award(key,1))
 assert.equal(second.states()[id].current,n-1)
 assert.equal(second.states()[id].state,'partial')
 assert(second.award(key,n));assert(!second.award(key,n))
}
for(const speed of [239.999,undefined,'240',-Infinity,NaN,Infinity])assert(!second.award('speed',speed))
assert(second.award('speed',240));assert(!second.award('speed',600))
assert.deepEqual(seen.filter(id=>id>=111).sort((a,b)=>a-b),additions.map((_,i)=>111+i))
const pre117=second.exportProgress()
for(const [i,key] of secretKeys.entries()){
 const m=catalog[120+i]
 assert(m.secret&&m.target===1&&!m.future)
 for(const invalid of [0,1,'1',NaN])assert(!second.award(key,invalid))
 assert(!second.progress()[m.id])
 assert(second.award(key))
 assert(second.progress()[m.id])
 assert(!second.award(key))
}
assert.deepEqual(seen.filter(id=>id>=120),secretKeys.map((_,i)=>120+i))
for(let i=10;i<=17;i++)assert(!second.award('chapter',i))
assert(!second.progress().slice(22,30).some(Boolean))
assert(!second.progress().slice(96,106).some(Boolean))
// Finishing individual chapters and importing a completed legacy campaign
// must not grant a difficulty medal. Only a new, confirmed run qualifies.
assert(!second.progress().slice(134).some(Boolean))
for(const key of cycleKeys)assert(!second.award(key))
for(const bad of [Number.MAX_SAFE_INTEGER+1,-1,1.1,'0',null,NaN,Infinity,undefined])assert(!second.awardCycle(bad,true))
for(const flag of [0,1,'true',null])assert(!second.awardCycle(0,flag))
const beforeCycles=second.exportProgress()
for(let i=0;i<9;i++){
 assert(second.awardCycle(i))
 assert(!second.awardCycle(i))
 assert.equal(second.progress().slice(134).filter(Boolean).length,i+1)
}
assert(!second.awardCycle(7,true));assert(!second.progress()[143])
assert(second.awardCycle(8,true))
assert(!second.awardCycle(8,true))
assert.deepEqual(seen.filter(id=>id>=134),cycleKeys.map((_,i)=>134+i))
// Each encounter contributes three ordered discoveries and one final
// defeat. The optional fishing encounter cannot substitute for a campaign win.
const ledger=second.bossLedger()
assert.equal(ledger.length,30)
assert.equal(ledger.filter(b=>b.campaign).length,29)
assert.deepEqual(ledger.filter(b=>!b.campaign).map(b=>b.id),['fishing:0'])
assert.equal(catalog[146].target,29)
for(const event of ['boss.form','boss.win','boss.all','ng.theatre:0'])assert(!second.award(event))
for(const snapshot of [null,{}, {forms:[],defeated:['theatre:0']},
 {forms:['theatre:0:2','cinema:17:0','usher:1:0','forest:0:3','forest:0','__proto__'],defeated:['constructor']}])
 assert(!second.syncBossAwards(snapshot))
const profile={forms:[],defeated:[]},nested=[]
window.addEventListener('cm:boss',e=>nested.push(e.detail))
for(const {id} of ledger){
 for(let f=0;f<3;f++){
  profile.forms.push(id+':'+f)
  assert(second.syncBossAwards(profile))
  assert(!second.syncBossAwards(profile))
 }
 if(id==='theatre:7')continue
 profile.defeated.push(id)
 assert(second.syncBossAwards(profile))
 assert(!second.syncBossAwards(profile))
}
assert(!second.progress()[146])
assert.equal(second.states()[146].current,28)
profile.defeated.push('theatre:7')
assert(second.syncBossAwards(profile))
assert(!second.syncBossAwards(profile))
assert.deepEqual(seen.filter(id=>id>=144),[144,145,146])
assert.equal(nested.length,117)
assert.equal(new Set(nested).size,117)
assert(second.bossLedger().every(row=>row.forms.every(Boolean)&&row.defeated))
const all=second.exportProgress(),badSave=JSON.parse(all)
const orphanForm=JSON.parse(all)
delete orphanForm.best['ng.theatre:3:0']
assert(!second.importProgress(JSON.stringify(orphanForm)))
assert(second.importProgress(beforeCycles))
assert.equal(second.exportProgress(),all)
const orphan=JSON.parse(beforeCycles)
orphan.best['cycle.eternal']=1;orphan.earned['cycle.eternal']=null
assert(!second.importProgress(JSON.stringify(orphan)))
badSave.best.evade=3
assert(!second.importProgress(JSON.stringify(badSave)))
assert(second.importProgress(rome))
assert.equal(second.exportProgress(),all)
const renewed=await load('awards-game.ts','renewed')
assert.deepEqual(renewed.states(),second.states())
assert.deepEqual(renewed.bossLedger(),second.bossLedger())
assert.equal(seen.filter(id=>id>=111).length,36)
for(const m of second.gallery)assert(second.progress()[m.id],m.key)
// A pre-change collection must still import, including trophies for chapters
// no longer on the shelf. Recover the new award only for a complete I–IX.
memory.clear();browser()
const old=JSON.parse(pre117),theatreMigration=await load('awards-game.ts','theatreMigration')
delete old.earned.campaign
old.earned['end.10']=old.earned['future.echo']=null
old.best['end.10']=old.best['future.echo']=1
assert(theatreMigration.importProgress(JSON.stringify(old)))
assert(theatreMigration.progress()[106])
assert.equal(theatreMigration.states()[106].earnedAt,null)
assert(!theatreMigration.progress().slice(120).some(Boolean))
assert.equal(theatreMigration.gallery.filter(m=>theatreMigration.progress()[m.id]).length,101)
assert.equal(seen.length,0)
const invalidOld=structuredClone(old)
delete invalidOld.earned['future.echo'];delete invalidOld.best['future.echo']
assert(!theatreMigration.importProgress(JSON.stringify(invalidOld)))
assert(!theatreMigration.gallery.some(m=>m.key==='future.echo'))
memory.clear();browser()
const simultaneous=await load('awards-game.ts','simultaneous')
assert(simultaneous.awardCycle(9,true))
assert(!simultaneous.awardCycle(8,true))
assert.deepEqual(seen,[142,143])
assert(!simultaneous.progress().slice(134,142).some(Boolean))
assert.deepEqual([...memory.keys()],['cm.trophies.2'])
for(const speed of [600.01,1200,3000,3500]){
 browser();memory.clear()
 const fast=await load('awards-game.ts','fast'+speed)
 assert(fast.award('speed',speed));assert(fast.progress()[117])
}
for(const mode of ['blocked','quota']){
 browser();memory.clear();storage=mode
 const g=await load('awards-game.ts',mode)
 assert(g.unlock(5));assert(!g.unlock(5));assert(g.progress()[5])
}
console.log('147 stable slots, 128 active. Event, timing, migration, import, persistence and fallback checks passed.')
const {awardWords}=await load('awards-words.ts')
for(const lang of 'it en fr es pt-BR ru uk ar he sw pl zh-Hans ko ja'.split(' ')){
 const w=awardWords(lang)
 if(lang!=='en')assert.notEqual(w.names[108],awardWords('en').names[108])
 if(lang!=='en')assert.notEqual(w.title,awardWords('en').title)
 for(const [items,n] of [[w.names,147],[w.goals,147],[w.rarity,8]]){
  assert.equal(items.length,n,lang)
  assert(items.every(v=>v&&v.trim()===v&&!v.includes('#')&&!v.includes('undefined')),lang)
 }
 assert.equal(new Set(w.names).size,147,lang+' duplicate title')
 assert.equal(new Set(ledger.map(b=>w.bosses.opponent(b.id))).size,30)
 assert(ledger.every(b=>!w.bosses.opponent(b.id).includes('undefined')))
 assert.deepEqual(w.names.slice(134,144),[
  'THE AWAKENING','ECHO OF THE FIRST LIFE','DISTORTED REALITY','FRACTURED MEMORY',
  'INTO THE ABYSS','PARADOX WALKER','THE WORLD COLLAPSES','BEYOND OBLIVION',
  'THE SINGULARITY','ETERNAL RECURRENCE'
 ])
 for(let i=0;i<=8;i++)assert(w.goals[134+i].includes(i?'NG+'+i:'NG'))
 if(lang==='it')assert.deepEqual(w.names.slice(109,111),['Sovraccarico di caffeina','Protocollo Diablo'])
 if(lang==='en')assert.deepEqual(w.names.slice(109,111),['Caffeine Overdrive','Diablo Protocol'])
 else for(const i of [109,110,...catalog.slice(111).map(m=>m.id)])assert.notEqual(w.goals[i],awardWords('en').goals[i])
 assert(w.goals[29].includes('XVII')&&w.goals[62].includes('64')&&w.goals[76].includes('23'))
 for(const key of ['theory','secret','future','partial','all','exportLabel','importLabel','chapter','studio','invalid','merged'])assert(w[key],lang)
}
console.log('14 languages with 147 distinct names, 147 goals, 8 rarities and all collection labels.')
