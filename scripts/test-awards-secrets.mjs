// Exercise the real card with a minimal DOM in Node 24+. No renderer required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const source=k=>stripTypeScriptTypes(readFileSync(new URL('../src/lib/awards-'+k+'.ts',import.meta.url),'utf8'))
const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const game=url(source('game')),words=url(source('words'))
const card=url(source('card').replace("'./awards-game'",JSON.stringify(game)).replace("'./awards-words'",JSON.stringify(words)))
class NodeMock extends EventTarget{
 children=[];style={setProperty(){}};value='';textContent=''
 add(option){this.children.push(option)}
 append(child){this.children.push(child)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 remove(){}
 find(key){return this.className===key||this.tag===key?this:this.children.map(n=>n.find?.(key)).find(Boolean)}
}
globalThis.document={createElement:tag=>Object.assign(new NodeMock(),{tag})}
globalThis.Option=class{constructor(text,value){Object.assign(this,{text,value})}}
globalThis.window=Object.assign(new EventTarget(),{localStorage:{getItem:()=>null,setItem(){}}})
const {award,awardCycle,catalog,bossLedger,syncBossAwards}=await import(game),{awardWords}=await import(words),{awardsCard}=await import(card)
const labels={
 it:'Rarità teorica',en:'Theoretical rarity',fr:'Rareté théorique',es:'Rareza teórica','pt-BR':'Raridade teórica',
 ru:'Теоретическая редкость',uk:'Теоретична рідкість',pl:'Rzadkość teoretyczna',ar:'الندرة النظرية',
 he:'נדירות תאורטית',sw:'Kiwango cha nadra cha kinadharia',ja:'設計上のレア度',ko:'설계상 희귀도','zh-Hans':'理论稀有度'
}
const recent=catalog.slice(120)
for(const earned of [false,true]){
 if(earned){
  assert(award('above'));assert(award('diablo'))
  for(const m of catalog.slice(120,134))assert(award(m.key))
  for(let i=0;i<9;i++)assert(awardCycle(i,i===8))
  const ids=bossLedger().filter(b=>b.campaign).map(b=>b.id)
  assert(syncBossAwards({forms:ids.flatMap(id=>[0,1,2].map(n=>id+':'+n)),defeated:ids}))
 }
 for(const [lang,label] of Object.entries(labels)){
  const w=awardWords(lang)
  assert.equal(w.theory,label)
  const percent=new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:3})
  for(const [id,tier,rate,secret] of [[108,3,.03,true],[109,2,.12,false],[110,4,.005,true],...recent.map(m=>[m.id,m.rarity,m.designPercent/100,m.id<134||m.id>=143])]){
   const hidden=secret&&!earned,name=hidden?w.secret:w.names[id]
   const body=new NodeMock(),detail=new NodeMock()
   const view={shelf:new NodeMock(),detail,close(){},page(ids,chosen,flags){
    assert(ids.includes(id));assert.equal(chosen,id);assert.equal(flags[id],earned)
   }}
   let calls=0
   const close=awardsCard(body,lang,view,id,()=>calls++)
   assert.equal(catalog[id].secret,secret)
   assert.equal(body.find('h3').textContent,name)
   const journal=body.find('aw-bestiary')
   assert.equal(journal.hidden,!earned)
   const rows=journal.find('ul').children
   assert.equal(rows.length,earned?29:0)
   if(earned){
    assert(rows.every(row=>row.find('bdi').textContent!==w.bosses.opponent('fishing:0')))
    const engravings=new Set()
    for(const row of rows){
     const marks=row.find('span').children
     assert.deepEqual(marks.map(cell=>cell.className),['aw-complete','aw-complete','aw-complete','aw-pin'])
     const pin=marks[3]
     assert.equal(pin.tag,'button')
     assert.equal(pin['aria-pressed'],'false')
     assert(pin['aria-label'].endsWith(row.find('bdi').textContent))
     assert.match(pin.innerHTML,/^<svg /)
     engravings.add(pin.innerHTML)
    }
    assert.equal(engravings.size,29)
   }
   assert.equal(body.find('aw-text').find('p').textContent,hidden?'':w.goals[id])
   assert(detail['aria-label'].startsWith(name))
   const pick=body.find('aw-info').find('select')
   assert.equal(pick.value,String(id))
   assert(pick.children.find(o=>o.value===pick.value).text.endsWith(name))
   assert.equal(body.find('aw-data').textContent,[label,w.rarity[tier],percent.format(rate)].join(' · ')+(earned&&id===146?'   ·   29 / 29':''))
   const replay=body.find('aw-text').find('button')
   assert.equal(replay.hidden,!(earned&&id===110))
   replay.onclick();assert.equal(calls,Number(earned&&id===110))
   close()
  }
 }
}
const hidden='fishing:0'
assert(syncBossAwards({forms:[0,1,2].map(n=>hidden+':'+n),defeated:[hidden]}))
const body=new NodeMock()
const close=awardsCard(body,'it',{shelf:new NodeMock(),detail:new NodeMock(),close(){},page(){}},146)
const badges=body.find('aw-bestiary').find('ul').children.map(row=>row.find('aw-pin'))
assert.equal(badges.length,30)
assert.equal(new Set(badges.map(pin=>pin.innerHTML)).size,30)
close()
console.log('PASS 840 localized cards, 30 distinct victory emblems, secrets, keyboard selector, screen-reader label, theoretical rarity and replay gate')
