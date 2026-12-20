// Run the Macintosh document controllers in Node 25 with simulated focus and
// scrolling. Real translations, no browser, network or file downloads.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {createHash} from 'node:crypto'
import {firstGesture} from '../src/lib/first-gesture.ts'

const src=new URL('../src/',import.meta.url)
const read=name=>readFileSync(new URL(name,src),'utf8')
const journey=JSON.parse(read('journey.json'))
const dedication=read('grazie-omar.txt')
assert.equal(createHash('sha256').update(dedication).digest('hex'),'8be306361d544db5926f5884afacf713d0071dd8f55d134e5d9a4f42508d4a34')
const languages=readdirSync(new URL('cv/',src)).filter(name=>name.endsWith('.json')).map(name=>name.slice(0,-5))
for(const lang of languages){
 const cues=firstGesture(lang)
 assert.equal(cues.length,8)
 assert(cues.every(Boolean)&&cues[3].includes('%'))
 if(lang!=='en')assert.notEqual(cues,firstGesture('en'),lang)
}
assert.equal(languages.length,14)
globalThis.loadMacEdition=async code=>{
 const edition=JSON.parse(read('cv/'+code+'.json'))
 return {...edition,sections:edition.sections??journey[code]}
}
const hook=registerHooks({
 resolve(id,context,next){return next(/^\.\/[\w-]+$/.test(id)?id+'.ts':id,context)},
 load(url,context,next){
  if(!url.endsWith('/cv-edition.ts'))return next(url,context)
  // Vite normally handles the edition glob.
  const source=read('lib/cv-edition.ts').split('const files=')[0]+'export const edition=globalThis.loadMacEdition'
  return {format:'module-typescript',source,shortCircuit:true}
 }
})
const {resumeWindow}=await import('../src/lib/classic-resume.ts')
const {letterWindow}=await import('../src/lib/letters.ts')
hook.deregister()

class Control extends EventTarget{
 children=[];selectors={};value='it';tabIndex=0;revealed=0
 constructor(id=''){super();this.id=id}
 set disabled(on){this.off=on;if(on&&document.activeElement===this)document.activeElement=document.body}
 get disabled(){return this.off}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 add(item){this.children.push(item)}
 append(...items){this.children.push(...items)}
 prepend(item){this.children.unshift(item)}
 replaceChildren(...items){this.children=items}
 querySelector(k){return this.selectors[k]??null}
 querySelectorAll(){return this.children}
 contains(item){return item===this||this.children.includes(item)}
 closest(){return null}
 matches(selector){return selector===':disabled'?this.disabled:selector.includes('.paperIndex')&&this.scrollable}
 getClientRects(){return this.hidden?[]:[1]}
 scrollIntoView(){this.revealed++}
 focus(){document.activeElement=this}
 showModal(){this.open=true}
}
const el=id=>new Control(id)
const template=el()
template.selectors['.regulation']={textContent:'privacy'}
template.children=journey.it.map(({title})=>{
 const page=el();page.selectors['summary b']={textContent:title};return page
})
globalThis.document={body:el(),documentElement:{lang:'it'},createElement:el,querySelector:()=>({content:template})}
globalThis.getComputedStyle=()=>({visibility:'visible'})
globalThis.HTMLSelectElement=class extends Control{}
globalThis.Option=class{}
const fire=(node,type,key,target,shiftKey=false)=>{
 const e=new Event(type,{cancelable:true})
 if(target)Object.defineProperty(e,'target',{value:target})
 e.key=key;e.shiftKey=shiftKey;node.dispatchEvent(e);return e.defaultPrevented
}
const tick=()=>new Promise(resolve=>setImmediate(resolve))

for(const cv of [true,false]){
 const desk=el(),win=el(cv?'macCV':'macLetter'),icon=el(),menu=el(),picker=new HTMLSelectElement()
 const article=el(),files=el(),index=el(),pdf=el(),current=el(),mail=el(),fallback=el()
 const abort=new AbortController()
 desk.selectors={'#macCV':win,'#macLetter':win,'#resumeFile':icon,'#letterFile':icon,'[aria-controls="fileCommands"]':menu}
 win.selectors={'.editionSelect':picker,'.paperText':article,'.paperIndex':index,'.sheetPicker':el(),
  details:pdf,'.prevSheet':el(),'.nextSheet':el(),output:el(),'#macClose':el(),button:el(),
  article,a:mail,'header strong':el(),'.saveTXT':mail,'.cvEditions a':fallback}
 pdf.selectors={'.cvEditions':files,summary:el()}
 for(const lang of languages)files.selectors['[data-pdf="'+lang+'"]']=el(lang)
 article.selectors={h2:current,div:el(),'.paperEntries':el()}
 const show=(cv?resumeWindow:letterWindow)(desk,abort.signal)
 show()
 for(const code of languages){
  picker.focus();picker.value=code;fire(picker,'change')
  assert.equal(document.activeElement,document.body)
  await tick()
  assert.equal(document.activeElement,picker)
  assert.equal(article.lang,code)
  assert.equal(article.dir,['ar','he'].includes(code)?'rtl':'ltr')
  if(cv){
   assert.equal(files.children[0].id,code)
   assert.equal(index.children.length,9)
  }else assert(mail.href.endsWith('/letters/'+code+'.txt'))
 }
 win.children=[picker,mail]
 assert(fire(win,'keydown','Tab',picker))
 assert.equal(document.activeElement,mail)
 assert(fire(win,'keydown','Tab',mail,true))
 assert.equal(document.activeElement,picker)
 if(cv){
  const first=index.children[0],last=index.children.at(-1),next=win.selectors['.nextSheet']
  first.focus();assert(fire(win,'keydown','End',first));assert.equal(document.activeElement,last)
  assert(!fire(win,'keydown','Home',article))
  fire(win,'keydown','ArrowLeft',last)
  next.focus();fire(next,'click');assert.equal(document.activeElement,article)
  pdf.open=true;mail.scrollable=true
  fire(win,'focusin','',mail)
  assert(!pdf.open&&mail.revealed===1)
  pdf.open=true;assert(fire(win,'keydown','Escape',pdf));assert(!pdf.open&&win.open)
  // Controller Back and a system close request must unwind the list first.
  pdf.open=true
  assert(fire(win,'cancel'))
  assert(!pdf.open&&win.open)
  assert.equal(document.activeElement,pdf.selectors.summary)
  assert(!fire(win,'cancel'))
  // Turning a page scrolls to the top, away from the contact at its end.
  article.append(mail);article.scrollTop=500;mail.focus()
  assert(fire(win,'keydown','ArrowLeft',mail))
  assert.equal(article.scrollTop,0)
  assert.equal(document.activeElement,article,'focus stays on the newly visible page')
 }
 picker.focus();picker.value='en';fire(picker,'change')
 article.focus();await tick();assert.equal(document.activeElement,article)
 picker.focus();picker.value='missing';fire(picker,'change')
 win.open=false;document.activeElement=document.body;fire(win,'close')
 await tick();assert.equal(document.activeElement,icon);assert(!pdf.open)
 icon.hidden=true;document.activeElement=document.body;fire(win,'close');assert.equal(document.activeElement,menu)
 article.focus();fire(win,'close');assert.equal(document.activeElement,article)
 abort.abort()
}
console.log('PASS · Macintosh CV and letter, 14 editions, RTL, focus on language changes, shortcuts, PDF dismissal and desktop return')
