import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {fanfare,motifs} from '../src/lib/award-sounds.ts'
import {catalog,syncBossAwards} from '../src/lib/awards-game.ts'
import {awardWords} from '../src/lib/awards-words.ts'

const hashes=new Set()
const locales='it en ja es fr pt-BR ru zh-Hans ko he ar uk pl sw'.split(' ')
assert.equal(motifs.length,catalog.length)
assert.equal(new Set(motifs).size,motifs.length)
for(const {id,rarity,chapter} of catalog){
 const pcm=fanfare(id,rarity,chapter)
 let sum=0,peak=0
 for(const x of pcm){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
 assert(peak<.93&&Math.sqrt(sum/pcm.length)>.016)
 assert(pcm.length>18000&&pcm.length<36000)
 hashes.add(createHash('sha256').update(pcm).digest('hex'))
 for(const locale of locales){
  const {names,rarity:labels,earned}=awardWords(locale)
  assert(names[id]&&labels[rarity]&&earned)
 }
}
assert.equal(hashes.size,catalog.length)
console.log('PASS ·',hashes.size,'distinct award sounds and',locales.length,'localized alert sets')

// Exercise the live notification queue without audio hardware or real timers.
const source=readFileSync(new URL('../src/lib/award-alert.ts',import.meta.url),'utf8')
 .replace("'./awards-game'",JSON.stringify(new URL('../src/lib/awards-game.ts',import.meta.url).href))
 .replace("'./awards-words'",JSON.stringify(new URL('../src/lib/awards-words.ts',import.meta.url).href))
 .replace("import {controls,medalSound} from './audio'","const controls={fx:1},medalSound=(...args)=>window.chimes.push(args)")
const {medalAlerts}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'))
globalThis.MutationObserver=class{observe(){}disconnect(){}}
globalThis.ResizeObserver=class{
 observe(){assert.fail('The transient body owner and its floating toast must not be observed')}
 disconnect(){}
}
for(const locale of locales){
 const timers=[],outputs=[],symbols=new Set()
 globalThis.document=Object.assign(new EventTarget(),{
  querySelector:()=>null,body:{append:node=>outputs.push(node)},
  createElement:()=>({
   dataset:{},style:{removeProperty(){},setProperty(){}},children:[],
   classList:{add(){},toggle(){}},setAttribute(key,value){this[key]=value},
   append(...children){this.children.push(...children)},remove(){}
  })
 })
 globalThis.window=Object.assign(new EventTarget(),{chimes:[],setTimeout:fn=>timers.push(fn)})
 medalAlerts(locale,()=>true)
 const recent=catalog.slice(120)
 for(const m of recent)for(let i=0;i<2;i++)window.dispatchEvent(new CustomEvent('cm:trophy',{detail:m.id}))
 assert.equal(outputs.length,1)
 while(timers.length)timers.shift()()
 assert.equal(outputs.length,recent.length)
 assert.deepEqual(window.chimes,recent.map(m=>[m.id,m.rarity,m.chapter]))
 const words=awardWords(locale)
 for(const [i,output] of outputs.entries()){
  const [icon,label]=output.children,m=recent[i]
  assert.equal(output['aria-live'],'polite')
  assert.equal(label.children[1].textContent,words.names[m.id])
  assert.match(icon.innerHTML,/<path d="M/)
  symbols.add(icon.innerHTML)
 }
 assert.equal(symbols.size,recent.length)
 if(locale==='sw'){
  const profile={forms:['forest:0:0'],defeated:[]}
  assert(syncBossAwards(profile))
  profile.forms.push('forest:0:1')
  assert(syncBossAwards(profile))
  assert(!syncBossAwards(profile))
  while(timers.length)timers.shift()()
  assert.equal(outputs.length,recent.length+1)
  assert.equal(outputs.at(-1).children[1].children[1].textContent,words.bosses.opponent('forest:0')+' · '+words.bosses.form+' II')
 }
}
console.log('PASS · 27 unique discovery, cycle and boss notifications in 14 languages, with sound, queuing and deduplication')
