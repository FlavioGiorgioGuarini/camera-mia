import {edit,compose} from '../src/lib/m96-edit.ts'
import {footprint} from '../src/lib/m96-layout.ts'
import {strict as assert} from 'node:assert'
import {Group,Raycaster,Vector3,Box3} from 'three'
import {m96} from '../src/lib/m96-model.ts'
import {switches,unit,keyMap,indexOfKey,glyph,noteCodes} from '../src/lib/m96-layout.ts'
const canvas=new Proxy({},{get:(_,key)=>()=>{}})
globalThis.document={createElement:()=>({getContext:()=>canvas})}
assert.equal(switches.length,94)
assert.equal(new Set(switches.map(k=>k.code)).size,94)
for(const [i,k] of switches.entries())for(const q of switches.slice(i+1)){
 const u=Math.abs(k.x-q.x)-(k.w+q.w)*unit/2,v=Math.abs(k.z-q.z)-(k.d+q.d)*unit/2
 assert(u>-.0002||v>-.0002,k.code+' and '+q.code+' collide')
}
for(const lite of [false,true]){
 const parent=new Group(),board=m96(parent,lite,false,'it')
 parent.updateMatrixWorld(true)
 const bounds=new Box3().setFromObject(parent)
 assert(Math.abs(bounds.min.y+.015)<1e-6&&bounds.max.y<.066&&bounds.max.x<.194)
 const ray=new Raycaster()
 for(const [i,k] of switches.entries()){
  ray.set(new Vector3(k.x,.4,k.z),new Vector3(0,-1,0))
  const hit=ray.intersectObject(parent,true)[0]
  assert.equal(hit?.object.name,board.keys.name,k.code)
  assert.equal(hit.instanceId,i,k.code)
  assert(hit.face.normal.y>.65)
  const index=i*16+13,base=board.keys.instanceMatrix.array[index]
  board.press(i,true,0);board.tick(.12,12)
  assert(base-board.keys.instanceMatrix.array[index]>.003)
  board.press(i,false,80);board.tick(.18,195)
  assert.equal(board.keys.instanceMatrix.array[index],base)
 }
 for(let i=0;i<6;i++)board.step()
 assert.equal(board.locked().brightness,4)
 console.log(lite?'light':'detailed',bounds.min.toArray(),bounds.max.toArray(),'94 key hits and travel OK')
}
class Field{
 value=''
 selectionStart=0;selectionEnd=0;selectionDirection='forward'
 select(){this.setSelectionRange(0,this.value.length)}
 setSelectionRange(a,b,d='forward'){
  assert(a>=0&&a<=b&&b<=this.value.length)
  this.selectionStart=a;this.selectionEnd=b;this.selectionDirection=d
 }
 setRangeText(t,a,b){
  assert(a>=0&&a<=b&&b<=this.value.length)
  this.value=this.value.slice(0,a)+t+this.value.slice(b)
  this.setSelectionRange(a+t.length,a+t.length)
 }
}
const sample={'it':'q','en':'q','es':'q','fr':'a','ja':'た','uk':'й','ru':'й','he':'/','ar':'ض','pt-BR':'q','pl':'q','ko':'ㅂ','sw':'q','zh-Hans':'q','de':'q'}
for(const [lang,q] of Object.entries(sample)){
 const map=keyMap(lang)
 assert.equal(map.length,94)
 assert.equal(map.filter(k=>k.printable).length,47)
 assert.equal(map[indexOfKey('KeyQ')].base,q)
 const input=new Field()
 for(const [i,k] of switches.entries()){
  const m=map[i]
  assert(m.base&&m.shift,lang+' '+k.code)
  assert.equal(indexOfKey(k.code),i)
  const [x,y,w,h]=footprint(k.x,k.z,k.w*unit,k.d*unit)
  assert(x>=0&&y>=0&&x+w<=1&&y+h<=1)
  for(const shift of [false,true])for(const alt of [false,true]){
   const label=glyph(m,shift,false,alt)
   if(!alt)assert.equal(label,shift?m.shift:m.base)
   const txt=m.printable||k.code.startsWith('Numpad')?label:''
   edit(input,lang,k.code,txt,shift,false,true,false)
   if(m.printable){
    const isolated=new Field()
    edit(isolated,lang,k.code,label,shift,false,true,false)
    assert.equal(isolated.value,label,lang+' '+k.code)
   }
  }
  edit(input,lang,k.code,'',false,false,false,true)
 }
}
assert.equal(keyMap('de')[indexOfKey('KeyY')].base,'z')
assert.equal(keyMap('pl')[indexOfKey('KeyL')].alt,'ł')
assert.equal(compose('´','e','es'),'é')
assert.equal(compose('か','゛','ja'),'が')
assert.equal(compose('^','o','fr'),'ô')
assert.equal(compose('~','a','pt-BR'),'ã')
assert.equal(glyph(keyMap('it')[indexOfKey('KeyE')],false,false,true),'€')
assert.equal(glyph(keyMap('it')[indexOfKey('KeyE')],false,true,false),'E')
assert.equal(noteCodes.length,8)
for(const code of noteCodes)assert(indexOfKey(code)>=0)
const input=new Field()
function key(code,txt='',ctrl=false,shift=false,num=true,fn=false){
 edit(input,'ko',code,txt,shift,ctrl,num,fn)
}
for(const c of 'ㅎㅏㄴㄱㅡㄹ')key('KeyA',c)
assert.equal(input.value,'한글')
key('Space');key('KeyA','👩‍💻');key('Backspace')
assert.equal(input.value,'한글 ')
key('KeyA','a',true);key('KeyT','T')
assert.equal(input.value,'T')
key('Enter');key('Numpad7','7');key('NumpadAdd','+');key('Numpad9','9')
assert.equal(input.value,'T\n7+9')
key('Numpad7','7',false,false,false);key('Backspace','',false,false,false,true)
assert.equal(input.value,'T\n+9')
key('ArrowRight','',false,true);key('KeyB','b')
assert.equal(input.value,'T\nb9')
console.log('14 site languages and alternate QWERTZ × 94 switches, 8 notes, modifiers, navigation, accents, kana, Hangul, Unicode clusters OK')

// Vertical moves between lines of different UTF-16 lengths must preserve
// complete graphemes, including RTL marks, IME commits and pasted emoji.
for(const lang of Object.keys(sample)){
 const rtl=lang==='ar'||lang==='he'
 for(const cluster of ['😀','👩🏽‍💻','🇮🇹','e\u0301','שָ','سُ','か\u3099','한','漢']){
  const field=new Field()
  function move(code,shift=false){
   edit(field,lang,code,'',shift,false,false,false)
  }
  field.value='A\n'+cluster+'!'
  field.setSelectionRange(1,1)
  move('ArrowDown')
  assert.equal(field.selectionStart,2+cluster.length)
  move('Backspace')
  assert.equal(field.value,'A\n!')
  field.value=cluster+'!\nA'
  field.setSelectionRange(field.value.length,field.value.length)
  move('Numpad8')
  assert.equal(field.selectionStart,cluster.length)
  move(rtl?'ArrowRight':'ArrowLeft',true)
  assert.deepEqual([field.selectionStart,field.selectionEnd,field.selectionDirection],[0,cluster.length,'backward'])
  move(rtl?'ArrowLeft':'ArrowRight')
  assert.equal(field.selectionStart,cluster.length)
  move('Numpad2',true)
  assert.deepEqual([field.selectionStart,field.selectionEnd],[cluster.length,field.value.length])
  move('Backspace')
  assert.equal(field.value,cluster)
 }
}
console.log('M96 grapheme columns, RTL selection and numpad movement OK')
