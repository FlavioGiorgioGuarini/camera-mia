import {tagName} from './voice-tags'

// Each voice owns one physical prop. Indices 16–31 use the second contact sheet.
const props:Record<string,number>={
 flavio:0,codex:1,violin:2,mask1:3,mask2:4,stalls:5,pilot:6,prism:7,traveller:8,
 lady:9,greyA:10,greyB:11,witness:12,dj:13,guest1:14,smoke:15,
 legion:16,reel1:17,reel8:18,reel15:19,giant:20,reader:21,visitor:22,
 curtain:26,ada:27,guest2:28
}
const keys:Record<string,string>={
 legion:'legion',ticket:'reel1',name:'reel1',hours:'reel8',here:'reel15',alone:'giant',erasure:'reader',
 tongue:'visitor',reply:'visitor',third:'visitor',pineal:'visitor',gift:'dj',first:'prism',afterFirst:'prism',
 second:'smoke',afterSecond:'smoke',mirror:'smoke',way:'lady',save:'greyA',echo:'greyA',home:'greyB',
 door:'curtain',guest1:'guest1',guest2:'guest2',witness:'witness'
}
const script=['flavio','violin','mask1','mask2','mask1','stalls','flavio','mask2','violin','flavio']
export function voiceTag(chapter:number,key:string,line:string,lang:string){
 let role='',name='',join='',words=line
 if(/^theatre\.(0[1-9]|10)$/.test(key)){
  role=script[Number(key.slice(8))-1]
  const end=line.indexOf(' · ')
  if(end>0){join=' · ';name=line.slice(0,end);words=line.slice(end+join.length)}
 }else if(chapter===0&&line){
  if(line.startsWith('CODEX  /  ')){role='codex';name='CODEX';join='  /  ';words=line.slice(10)}
  else{role='flavio';name='Flavio'}
 }else if(key||line==='VAFFANCULO!'){
  role=!key?'legion':key.startsWith('ada.')?'ada':/^mach\d+$/.test(key)?'pilot':keys[key]??'traveller'
  name=tagName(lang,role)
 }
 return {name,join,words,role,prop:props[role]}
}
export function printCaption(el:HTMLElement,chapter:number,key:string,line:string,lang:string){
 el.replaceChildren()
 if(!line)return
 const {name,join,words,role,prop}=voiceTag(chapter,key,line,lang)
 if(!name||prop===undefined){el.textContent=line;return}
 const badge=document.createElement('span'),separator=document.createElement('span'),body=document.createElement('span')
 badge.className='cm-strap'
 badge.dir='auto'
 badge.textContent=name
 badge.dataset.voice=role
 badge.style.setProperty('--strap','var(--cm-'+['rose','cyan','navy'][prop%3]+')')
 badge.style.setProperty('--sheet',prop>=16?'var(--cm-props-b)':'var(--cm-props)')
 badge.style.setProperty('--pos',(prop%4*100/3)+'% '+(Math.floor(prop/4)%4*100/3)+'%')
 separator.className='cm-separator'
 separator.textContent=join||' · '
 body.dir='auto';body.className='cm-words';body.textContent=words
 el.append(badge,separator,body)
}
