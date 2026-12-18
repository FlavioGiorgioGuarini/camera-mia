// Native typing and IME commits go straight into a real textarea. These
// helpers implement the *on-screen* switches without dispatching fake keys.
const first='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const medial='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const end=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'
const pairs:Record<string,string>={'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ',
 'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'}
const syllable=(a:number,b:number,c=0)=>String.fromCharCode(0xac00+(a*21+b)*28+c)
function hangul(previous:string,key:string){
 const vowel=medial.indexOf(key),initial=first.indexOf(previous),last=end.indexOf(key)
 if(initial>=0&&vowel>=0)return syllable(initial,vowel)
 const n=previous.charCodeAt(0)-0xac00
 if(!(n>=0&&n<11172))return
 const a=Math.floor(n/588),b=Math.floor(n/28)%21,c=n%28
 if(c===0){
  if(last>0)return syllable(a,b,last)
  const mix=pairs[medial[b]+key]
  if(mix)return syllable(a,medial.indexOf(mix))
 }else{
  const mix=pairs[end[c]+key]
  if(mix)return syllable(a,b,end.indexOf(mix))
  if(vowel>=0){
   const parts=Object.keys(pairs).find(k=>pairs[k]===end[c])
   return syllable(a,b,parts?end.indexOf(parts[0]):0)+syllable(first.indexOf(parts?.[1]||end[c]),vowel)
  }
 }
}
const marks:Record<string,string>={'`':'\u0300','´':'\u0301','^':'\u0302','~':'\u0303','¨':'\u0308'}
export function compose(previous:string,key:string,lang:string){
 if(!previous||!key)return
 if(lang==='ko')return hangul(previous,key)
 if(lang==='ja'&&(key==='゛'||key==='゜'))return (previous+(key==='゛'?'\u3099':'\u309a')).normalize()
 if(['fr','es','pt-BR','de'].includes(lang)&&marks[previous]&&/^\p{L}$/u.test(key))return (key+marks[previous]).normalize()
}
const segments=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):undefined
function* clusters(s:string){
 if(segments){
  for(const entry of segments.segment(s))yield entry.segment
 }else{
  // Older WebViews. Keep accent marks, emoji modifiers, flags and ZWJ
  // sequences together even when the native segmenter is unavailable.
  const part=/\p{Regional_Indicator}{2}|[\r\n\u2028\u2029]|.[\p{M}\p{Emoji_Modifier}]*(?:\u200d.[\p{M}\p{Emoji_Modifier}]*)*/gu
  for(const match of s.matchAll(part))yield match[0]
 }
}
function step(s:string,i:number,right:boolean){
 if(!right&&i<=0)return 0
 if(right&&i>=s.length)return s.length
 const at=right?i:i-1,cluster=segments?.segment(s).containing(at)
 if(cluster)return cluster.index+(right?cluster.segment.length:0)
 let index=0
 for(const part of clusters(s)){
  if(at<index+part.length)return right?index+part.length:index
  index+=part.length
 }
 return s.length
}
// A column counts whole graphemes. Textarea indices count UTF-16 units.
function vertical(s:string,from:number,caret:number,to:number,limit:number){
 const destination=clusters(s.slice(to,limit))
 for(const _ of clusters(s.slice(from,caret))){
  const part=destination.next()
  if(part.done)return limit
  to+=part.value.length
 }
 return to
}
export function edit(input:HTMLTextAreaElement,lang:string,key:string,text:string,shift:boolean,ctrl:boolean,num:boolean,fn:boolean){
 const {value:s,selectionStart:l,selectionEnd:r}=input
 let code=key
 const pad:Record<string,string>={Numpad0:'Insert',Numpad1:'End',Numpad2:'ArrowDown',Numpad3:'PageDown',Numpad4:'ArrowLeft',Numpad5:'Clear',Numpad6:'ArrowRight',Numpad7:'Home',Numpad8:'ArrowUp',Numpad9:'PageUp',NumpadDecimal:'Delete'}
 if(!num&&pad[key]){code=pad[key];text=''}
 if(fn&&key==='Backspace')code='Delete'
 if(ctrl&&key==='KeyA'){input.select();return}
 if(ctrl&&text)return
 const replace=(t:string,a=l,b=r)=>input.setRangeText(t,a,b,'end')
 const offset=(i:number,right:boolean)=>{
  if(!ctrl)return step(s,i,right)
  const part=right?s.slice(i).match(/^\s*\S+/u):s.slice(0,i).match(/\S+\s*$/u)
  return part?i+(right?1:-1)*part[0].length:right?s.length:0
 }
 if(code==='Backspace'||code==='Delete'){
  if(l!==r)replace('')
  else if(code==='Backspace')replace('',offset(l,false),r)
  else replace('',l,offset(r,true))
  return
 }
 const backward=input.selectionDirection==='backward',i=backward?l:r
 const anchor=backward?r:l
 const start=s.slice(0,i).lastIndexOf('\n')+1,end=s.indexOf('\n',i),stop=end<0?s.length:end
 let next=-1
 switch(code){
  case 'Tab':text='\t';break
  case 'Space':text=' ';break
  case 'Enter':case 'NumpadEnter':text='\n';break
  case 'NumpadMultiply':text='*';break
  case 'NumpadSubtract':text='-';break
  case 'ArrowLeft':case 'ArrowRight':{
   const right=(code==='ArrowRight')!==['ar','he'].includes(lang)
   next=!shift&&l!==r?(right?r:l):offset(i,right);break
  }
  case 'ArrowUp':{
   const begin=s.slice(0,Math.max(0,start-1)).lastIndexOf('\n')+1
   next=start?vertical(s,start,i,begin,start-1):0;break
  }
  case 'ArrowDown':{
   const n=s.indexOf('\n',stop+1)
   next=stop===s.length?stop:vertical(s,start,i,stop+1,n===-1?s.length:n);break
  }
  case 'Home':next=ctrl?0:start;break
  case 'End':next=ctrl?s.length:stop;break
  case 'PageUp':next=0;break
  case 'PageDown':next=s.length;break
 }
 if(next>=0){
  if(shift)input.setSelectionRange(Math.min(anchor,next),Math.max(anchor,next),next<anchor?'backward':'forward')
  else input.setSelectionRange(next,next)
 }else if(text){
  const merged=l===r&&l?compose(s[l-1],text,lang):undefined
  if(merged)replace(merged,l-1,r)
  else replace(text)
 }
}
