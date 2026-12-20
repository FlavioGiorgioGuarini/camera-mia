// Node 24+. Read the same scripts, voice banks and caption code as the game.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import domain from '../src/domain-text.json' with {type:'json'}
import dialogue from '../src/lib/crossing/dialogue.json' with {type:'json'}
import rome from '../src/lib/crossing/rome-hud.json' with {type:'json'}
import theatre from '../src/lib/crossing/theatre-text.json' with {type:'json'}
import {stageCopy} from '../src/lib/crossing/stage-copy.ts'
import {tagName} from '../src/lib/crossing/voice-tags.ts'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import {newCaption} from '../src/lib/crossing/dub-captions.ts'
import {ferry} from '../src/lib/crossing/ferry.ts'
import {encounterText} from '../src/lib/crossing/mars-lines.ts'
import {keys,speech} from '../src/lib/crossing/voices.ts'

const hooks=registerHooks({resolve(name,context,next){
 return next(name==='./voice-tags'?name+'.ts':name,context)
}})
const {voiceTag,printCaption}=await import('../src/lib/crossing/stage-caption.ts').finally(()=>hooks.deregister())

// Each row independently pins a menu label, a character and both mask names.
const samples={
 it:['Mostra nomi','Viaggiatore','Prima maschera','Seconda maschera'],
 en:['Show names','Traveller','First mask','Second mask'],
 es:['Mostrar nombres','Viajero','Primera máscara','Segunda máscara'],
 fr:['Afficher les noms','Voyageur','Premier masque','Deuxième masque'],
 ja:['名前を表示','旅人','一人目の仮面','二人目の仮面'],
 uk:['Показувати імена','Мандрівник','Перша маска','Друга маска'],
 ru:['Показывать имена','Путешественник','Первая маска','Вторая маска'],
 pl:['Pokaż imiona','Podróżnik','Pierwsza maska','Druga maska'],
 'pt-BR':['Mostrar nomes','Viajante','Primeira máscara','Segunda máscara'],
 ar:['إظهار الأسماء','المسافر','القناع الأول','القناع الثاني'],
 he:['הצגת שמות','הנוסע','המסכה הראשונה','המסכה השנייה'],
 'zh-Hans':['显示姓名','旅行者','第一位面具人','第二位面具人'],
 ko:['이름 표시','여행자','첫 번째 가면','두 번째 가면'],
 sw:['Onyesha majina','Msafiri','Mwenye barakoa wa kwanza','Mwenye barakoa wa pili']
}
const menu='sound screen controls access subtitles names size props talisman effects reset mixerHelp screenHelp accessHelp controlsHelp'.split(' ')
const roles={
 1:{traveller:'satnav fault'},
 2:{legion:'legion',traveller:'bass',witness:'witness'},
 3:{traveller:'stare',reel1:'ticket name',reel8:'hours',reel15:'here'},
 4:{giant:'alone'},
 5:{traveller:'margin',reader:'erasure'},
 6:{visitor:'tongue reply third pineal',traveller:'haze open',dj:'gift',prism:'first afterFirst',
    smoke:'second afterSecond mirror',lady:'way',pilot:'mach1 mach2 mach3 mach4 mach5 mach6 mach7 mach8 mach9 mach10',
    guest1:'guest1',guest2:'guest2'},
 7:{greyA:'save echo',greyB:'home'},
 8:{curtain:'door'}
}
const ix='flavio violin mask1 mask2 mask1 stalls flavio mask2 violin flavio'.split(' ')
const sheets=[
 'flavio codex violin mask1 mask2 stalls pilot prism traveller lady greyA greyB witness dj guest1 smoke',
 'legion reel1 reel8 reel15 giant reader visitor - - - curtain ada guest2'
].flatMap(row=>row.split(' '))

// A small DOM fixture checks the actual text nodes and CSS sprite coordinates.
const el={replaceChildren(){this.children=[];this.textContent=''},append(...items){this.children.push(...items)}}
const props=new Map()
let checked=0
function check(lang,chapter,key,line,role,name,words=line,join=''){
 const where=[lang,chapter,key,role].join(' ')
 assert.ok(name?.trim()&&words?.trim(),where)
 const prop=sheets.indexOf(role)
 assert.notEqual(prop,-1,where)
 assert.deepEqual(voiceTag(chapter,key,line,lang),{role,name,words,join,prop},where)
 printCaption(el,chapter,key,line,lang)
 assert.equal(el.children.length,3,where)
 const [badge,separator,body]=el.children
 assert.equal(badge.dataset.voice,role,where)
 assert.equal(badge.dir,'auto',where);assert.equal(body.dir,'auto',where)
 assert.deepEqual(el.children.map(n=>n.textContent),[name,join||' · ',words],where)
 const sheet=badge.style['--sheet'],position=badge.style['--pos']
 assert.equal(sheet,prop<16?'var(--cm-props)':'var(--cm-props-b)',where)
 assert.deepEqual(position.split(' ').map(v=>Math.round(parseFloat(v)*3/100)),[prop%4,Math.floor(prop%16/4)],where)
 const cell=sheet+' '+position
 assert.equal(props.get(role)??cell,cell,where)
 props.set(role,cell);checked++
}

function testLocale(lang){
 const [names,traveller,mask1,mask2]=samples[lang],copy=stageCopy(lang)
 for(const field of menu)assert.ok(copy[field]?.trim(),lang+' '+field)
 assert.equal(copy.names,names)
 assert.equal(tagName(lang,'traveller'),traveller)
 assert.equal(newCaption(lang,'ada.4'),undefined)
 const cast=new Map(),lines=speech(lang),meeting=encounterText(lang)
 for(const [id,byRole] of Object.entries(roles)){
  const chapter=Number(id),coverage=new Set()
  for(const [role,list] of Object.entries(byRole)){
   const name=tagName(lang,role)
   cast.set(role,name)
   for(const key of list.split(' ')){
    const text=newCaption(lang,key)??meeting[key]??lines[keys.indexOf(key)]??({guest1:'Ehi!',guest2:'G?!',witness:'Bugiardo.'})[key]
    check(lang,chapter,key,text,role,name)
    coverage.add(key)
   }
  }
  for(const key of Object.keys(chapterDub(chapter,lang)?.lines??{}))assert.ok(coverage.has(key),lang+' '+key)
 }
 assert.equal(cast.size,19);assert.equal(new Set(cast.values()).size,19,lang)
 check(lang,2,'','VAFFANCULO!','legion',cast.get('legion'))
 assert(rome[lang].board.trim()&&rome[lang].ride.trim(),lang+' cable prompt')
 assert(rome[lang].retort.trim())
 assert.equal(rome[lang].retort==='VAFFANCULO!',lang==='it')
 check(lang,2,'legion',rome[lang].retort,'legion',cast.get('legion'))
 const sea=ferry(lang).speech
 for(const [i,[,,who,en]] of dialogue.entries()){
  const text=sea?.[i]??en
  if(who==='guide')check(lang,0,'','CODEX  /  '+text,'codex','CODEX',text,'  /  ')
  else check(lang,0,'',text,'flavio','Flavio')
 }
 const labels=new Map([['mask1',mask1],['mask2',mask2]])
 assert.equal(theatre[lang].lines.length,ix.length)
 for(const [i,role] of ix.entries()){
  const key='theatre.'+String(i+1).padStart(2,'0'),line=theatre[lang].lines[i]
  assert.equal(newCaption(lang,key),line)
  const [speaker,...words]=line.split(' · ')
  if(!labels.has(role))labels.set(role,speaker)
  check(lang,9,key,line,role,labels.get(role),words.join(' · '),' · ')
 }
 assert.equal(new Set(labels.values()).size,5,lang)
}

assert.deepEqual(Object.keys(domain).sort(),Object.keys(samples).sort())
const original=globalThis.document
globalThis.document={createElement(type){
 assert.equal(type,'span')
 return {dataset:{},style:{setProperty(key,value){this[key]=value}}}
}}
try{
 for(const lang of Object.keys(domain))testLocale(lang)
 assert.equal(props.size,25);assert.equal(new Set(props.values()).size,25)
 printCaption(el,9,'','Plain text','en')
 assert.equal(el.textContent,'Plain text');assert.equal(el.children.length,0)
 printCaption(el,9,'','','en');assert.equal(el.textContent,'')
 assert.equal(tagName('it','constructor'),'')
 assert.equal(tagName('unknown','reader'),tagName('en','reader'))
 assert.deepEqual(stageCopy('unknown'),stageCopy('en'))
}finally{
 if(original===undefined)delete globalThis.document
 else globalThis.document=original
}
console.log('PASS ·',checked,'captions, 14 locales, 25 distinct props, both masks, voice labels and stage menus')
