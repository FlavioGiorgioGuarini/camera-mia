import {apps,publishLayout,type App} from './display-state'
import {followPointer} from './follow-pointer'
import sheetCSS from '../desktop.css?inline'
const skin=document.createElement('style')
skin.textContent=sheetCSS
document.head.append(skin)
import dictionary from '../desktop-text.json'
import {base,vision,band,texts} from './catalog'

type Hooks={
 lang:string,exit:()=>void,object:(id:string)=>void,toggle:()=>void,playing:()=>boolean,
 fx:(frequency:number)=>void
}
const icons=['▤','›_','◎','♫','▧','☼']
type Side=0|1
type DeskWindow={id:App,side:Side,frame:HTMLElement,pane:HTMLElement,x:number,y:number,order:number}
const other=(i:Side):Side=>i===0?1:0
const sides=['A','B']
const rows=[5,8,3,1],cols=[2,5,3,8]
const sheet=[cols.map(i=>String.fromCharCode(i+64)).join('  '),rows.join('  ')]
const pattern=[3,1,4,2].map(n=>(rows[n-1]-1)*8+cols[n-1])
const node=<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',copy='')=>{
 const n=document.createElement(tag); n.className=cls;n.textContent=copy;return n
}
const button=(copy:string,fn:()=>void,label=copy)=>{
 const b=node('button','',copy);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b
}
const line=(...children:HTMLElement[])=>{const box=node('div','dt-row');box.append(...children);return box}
const code=(str:string)=>{const n=node('code','dt-notation',str);n.dir='ltr';return n}
const clamp=(x:number,max:number)=>Math.max(0,Math.min(x,max))

// Parametric print. Two offset reels, connected by a single length of tape.
function tapePrint(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.classList.add('dt-print');svg.setAttribute('viewBox','0 0 550 146');svg.setAttribute('aria-hidden','true')
 function stroke(d:string,c:string,width=1,opacity=1){
  const n=document.createElementNS(svg.namespaceURI,'path')
  n.setAttribute('d',d);n.setAttribute('fill','none');n.setAttribute('stroke',c);n.setAttribute('stroke-width',String(width));n.setAttribute('opacity',String(opacity));svg.append(n)
 }
 const mint='var(--dt-hot)',blue='var(--dt-blue)'
 for(let i=0;i<111;i++)stroke('M'+i*5+' 2v'+(i%10===0?10:4)+' M'+i*5+' 144v-'+(i%10===0?10:4),blue,1,.62)
 for(const x of [133,417]){
  for(let i=0;i<31;i++){
   const r=22+i*1.07
   let d=''
   for(let j=0;j<=120;j++){
    const a=2*Math.PI*j/120
    const radius=r+3.1*Math.cos(a*4+i*.35)*Math.sin(i*.107)
    d+=(j?'L':'M')+(x+Math.cos(a)*radius).toFixed(2)+' '+(73+Math.sin(a)*radius).toFixed(2)
   }
   stroke(d,mint,.67,.87)
  }
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3
   stroke('M'+(x+Math.cos(a)*9)+' '+(73+Math.sin(a)*9)+'l'+Math.cos(a)*7+' '+Math.sin(a)*7,mint,3)
  }
 }
 for(let i=0;i<19;i++)stroke('M133 19 C275 '+(19+i*2.7)+' 275 '+(127-i*2.7)+' 417 127',blue,.8,.44)
 stroke('M16 73h42m434 0h42 M37 66v14 M513 66v14',blue,1)
 return svg
}

export function mount(host:HTMLElement,opts:Hooks){
 const t=dictionary[opts.lang as keyof typeof dictionary]||dictionary.en
 const copy=texts(opts.lang)
 const root=node('div','dt'),print=tapePrint()
 const bar=node('div','dt-bar'),bench=node('div','dt-bench'),dock=node('div','dt-dock')
 const screens=sides.map((s,i)=>{const n=node('section','dt-screen');n.setAttribute('aria-label',s);n.append(node('b','dt-ident',s+'  /  '+(i?'GAWFOLK':'MACBOOK')));return n})
 const notice=node('span','dt-notice');notice.setAttribute('role','status')
 let side:Side=1,z=1,slide=0,theme=0
 const open=new Map<App,DeskWindow>()
 let endDrag:(()=>void)|undefined
 const cancelDrag=()=>endDrag?.()
 host.addEventListener('close',cancelDrag)
 const mobile=matchMedia('(max-width: 899px)')
 const selectors=sides.map((name,i)=>button(name,()=>select(i as Side),name))
 selectors.forEach(n=>n.className='dt-switch')
 const launchers=apps.map((id,i)=>{
  const b=button('',()=>launch(id),t[id]);b.dataset.app=id
  b.append(node('b','',icons[i]),node('span','',t[id]));return b
 })
 bar.append(node('b','dt-badge','S / 27'),...selectors,notice,button('× '+t.exit,opts.exit))
 bench.append(...screens);dock.append(...launchers);root.append(bar,bench,dock);host.replaceChildren(root)
 function select(n:Side){
  if(n!==side)cancelDrag()
  side=n
  selectors.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));screens[i].classList.toggle('dt-selected',i===n)})
  for(const w of open.values())fit(w)
  sync()
 }
 function sync(){
  const tab=tabs[active]
  const windows=[...open.values()].filter(w=>!w.frame.hidden).sort((a,b)=>a.order-b.order)
  publishLayout({
   theme,stage,slide,file,contrast:root.classList.contains('dt-contrast'),
   page:pages[tab.history[tab.index]].name,
   windows:windows.map(w=>{
    const a=screens[w.side]
    // The alternate display has no client rect in the one-screen touch layout.
    return {id:w.id,title:t[w.id],side:w.side,
     x:a.clientWidth?Math.min(1,w.x/Math.max(1,a.clientWidth-w.frame.offsetWidth)):.17,
     y:a.clientHeight?Math.min(1,w.y/Math.max(1,a.clientHeight-w.frame.offsetHeight)):.17}
   })
  })
  apps.forEach((id,i)=>{const w=open.get(id);launchers[i].dataset.state=w?w.frame.hidden?'min':'on':'off'})
 }
 function fit(w:DeskWindow){
  const area=screens[w.side];if(!area.clientWidth||w.frame.hidden)return
  const mx=area.clientWidth-w.frame.offsetWidth,my=area.clientHeight-w.frame.offsetHeight
  w.x=clamp(w.x,mx);w.y=clamp(w.y,my)
  w.frame.style.left=w.x+'px';w.frame.style.top=w.y+'px'
 }
 function raise(w:DeskWindow){
  w.frame.hidden=false;w.order=++z;w.frame.style.zIndex=String(z)
  select(w.side)
 }
 function transfer(w:DeskWindow){
  cancelDrag()
  w.side=other(w.side);screens[w.side].append(w.frame);raise(w)
  if(w.id==='files')render(w)
  w.frame.querySelector<HTMLButtonElement>('[data-transfer]')?.focus()
 }
 function close(w:DeskWindow,remove:boolean){
  cancelDrag()
  w.frame.hidden=true
  if(remove){open.delete(w.id);w.frame.remove()}
  sync();launchers[apps.indexOf(w.id)].focus()
 }
 function launch(id:App,where=side){
  let win=open.get(id)
  if(!win){
   const frame=node('section','dt-win'),pane=node('div','dt-pane'),title=node('div','dt-title'),handle=node('button','dt-grip','⠿ '+t[id])
   frame.dataset.window=id;frame.setAttribute('aria-label',t[id]);pane.tabIndex=0
   const w:DeskWindow={id,frame,pane,side:where,x:mobile.matches?10:20+open.size*8,y:mobile.matches?18:25+open.size*4,order:0}
   const send=button('⇄',()=>transfer(w),t.shift);send.dataset.transfer=''
   const controls=node('div','dt-adjust');controls.hidden=true
   const step=(x:number,y:number)=>{w.x+=x;w.y+=y;fit(w);sync()}
   for(const [glyph,dx,dy] of [['←',-28,0],['↑',0,-28],['↓',0,28],['→',28,0]] as const)controls.append(button(glyph,()=>step(dx,dy),t.move+' '+glyph))
   const toggle=button('✥',()=>{controls.hidden=!controls.hidden;toggle.setAttribute('aria-expanded',String(!controls.hidden))},t.move)
   handle.title=t.move;handle.setAttribute('aria-label',t.move+' · '+t[id])
   handle.onkeydown=e=>{
    const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key)
    if(i===-1)return
    e.preventDefault();e.stopPropagation();step([-24,0,0,24][i],[0,-24,24,0][i])
   }
   handle.onpointerdown=e=>{
    if(endDrag||e.button!==0)return
    // Select before binding. Raising a window can change the active display.
    if(side!==w.side)select(w.side)
    const x=e.clientX-w.x,y=e.clientY-w.y
    endDrag=followPointer(handle,e,m=>{
     w.x=m.clientX-x;w.y=m.clientY-y;fit(w)
    },()=>{endDrag=undefined;sync()})
   }
   title.append(handle,toggle,send,button('−',()=>close(w,false),t.min),button('×',()=>close(w,true),t.close))
   frame.append(title,controls,pane);screens[where].append(frame);open.set(id,w);win=w
   frame.onpointerdown=()=>raise(w)
   frame.addEventListener('focusin',()=>{if(!w.frame.hidden&&w.order!==z)raise(w)})
  }
  raise(win);render(win);win.pane.focus({preventScroll:true})
 }
 function render(w:DeskWindow){
  const p=w.pane;p.replaceChildren();p.scrollTop=0
  switch(w.id){
   case 'web':browser(w);break
   case 'files':files(w);break
   case 'photos':photos(w);break
   case 'player':player(w);break
   case 'gate':consoleView(w);break
   case 'set':{
    const bg=button(t.theme+' 0'+(theme+1),()=>{theme=(theme+1)%3;root.dataset.theme=String(theme);bg.textContent=t.theme+' 0'+(theme+1);sync()})
    const contrast=button(t.contrast,()=>{contrast.setAttribute('aria-pressed',String(root.classList.toggle('dt-contrast')));sync()})
    contrast.setAttribute('aria-pressed',String(root.classList.contains('dt-contrast')))
    p.append(node('h3','',t.set),line(bg,contrast));break
   }
  }
  sync()
 }
 function update(id:App){const w=open.get(id);if(w&&!w.frame.hidden)render(w)}
 const pages=[
  {name:'Flavio Giorgio Guarini',text:copy.intro,link:''},
  {name:'VISIONOIR',text:copy.work1,link:vision},
  {name:'NOCTURNE',text:copy.work2,link:''},
  {name:'Data Sismic #01',text:copy.etna,link:band},
  {name:'León',text:copy.trip,link:''}
 ]
 const tab=()=>({history:[0],index:0,query:''})
 const tabs=[tab()];let active=0
 function browser(w:DeskWindow){
  const p=w.pane,top=node('div','dt-row'),state=tabs[active],page=pages[state.history[state.index]]
  tabs.forEach((item,i)=>{
   const n=button(String(i+1),()=>{active=i;render(w)},pages[item.history[item.index]].name)
   n.setAttribute('aria-pressed',String(i===active));top.append(n)
  })
  const add=button('+',()=>{tabs.push(tab());active=tabs.length-1;render(w)},t.add)
  const del=button('×',()=>{tabs.splice(active,1);active=Math.max(0,active-1);render(w)},t.close)
  add.disabled=tabs.length>=5;del.disabled=tabs.length<=1;top.append(add,del)
  const prev=button('←',()=>{state.index--;render(w)},t.prev),next=button('→',()=>{state.index++;render(w)},t.next)
  prev.disabled=state.index===0;next.disabled=state.index+1===state.history.length
  const q=node('input');q.type='search';q.maxLength=64;q.placeholder=t.search;q.value=state.query;q.setAttribute('aria-label',t.search)
  const results=node('div','dt-row')
  function search(){
   results.replaceChildren();state.query=q.value
   pages.forEach(({name,text},i)=>{
    if(!(name+' '+text).toLowerCase().includes(q.value.toLowerCase().trim()))return
    const n=button(name,()=>{state.history.splice(++state.index,Infinity,i);state.query='';render(w)})
    results.append(n)
   })
   if(!results.childElementCount)results.append(node('span','',t.none))
  }
  q.oninput=search;search()
  p.append(top,line(prev,next,q),results,node('h3','',page.name),node('p','',page.text))
  if(page.link){const a=node('a','',page.name+' ↗');a.href=page.link;a.target='_blank';a.rel='noopener noreferrer';p.append(a)}
 }
 let file=''
 function files(w:DeskWindow){
  const p=w.pane
  const list=line(...['27.seq','A-Z.txt','80.mid','León.webp'].map(name=>button(name,()=>{
   file=name
   if(name==='80.mid')launch('player')
   else if(name==='León.webp'){slide=1;launch('photos')}
   else render(w)
  })))
  list.classList.add('dt-files')
  p.append(node('h3','',t.files+' / 04'),list)
  if(file==='27.seq'){
   p.append(code(sides[w.side]+' / 27.seq\n\n1  2  3  4\n'+sheet[w.side]),node('p','',t.a1),button(t.shift+' ⇄',()=>transfer(w)))
   if(stage===1)read(1<<w.side)
  }else if(file==='A-Z.txt'){
   p.append(code(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',(c,i)=>c+'='+String(i+1).padStart(2,'0')).join('  ')))
  }else p.append(node('p','',t.help1))
  p.append(line(button(t.gate,()=>launch('gate',other(w.side))),button(t.tape,()=>opts.object('tape'))))
 }
 function photos(w:DeskWindow){
  const p=w.pane,img=node('img'),label=slide?copy.ring:copy.caption
  img.src=base+'art/'+(slide?'leon':'studio')+'.webp';img.alt=label
  const change=()=>{slide=1-slide;render(w)}
  p.append(img,line(button('←',change,t.prev),node('span','',label),button('→',change,t.next)))
  if(slide)p.append(button(copy.ring,()=>opts.object('ring')))
 }
 function player(w:DeskWindow){
  const p=w.pane
  const pulse=node('div','dt-signal')
  for(let i=0;i<48;i++){const n=node('i');n.style.height=String(12+72*Math.abs(Math.sin(i*.22)*Math.cos(i*.74)))+'%';n.style.animationDelay=-i*.107+'s';pulse.append(n)}
  const play=button('▷',()=>{opts.toggle();refresh()})
  function refresh(){play.textContent=opts.playing()?'Ⅱ '+t.pause:'▷ '+t.play;play.title=opts.playing()?t.pause:t.play;play.setAttribute('aria-label',play.title);pulse.classList.toggle('dt-pulse',opts.playing())}
  refresh()
  const notes=[['D3',146.83],['A3',220],['E4',329.63],['F4',349.23]] as const
  p.append(node('h3','','Filo di ritorno'),node('small','','80 BPM · 00:48'),pulse,line(play,button('Push',()=>opts.object('push'))),line(...notes.map(([n,hz])=>button(n,()=>opts.fx(hz)))))
 }
 let stage=0,hints=0,seen=0,error='',buffer='',answer='',reel=false,pads:number[]=[],resetting=false,version=0
 let egg=0,notes:number[]=[]
 const scoreName=()=>String(Math.min(stage+1,4)).padStart(2,'0')+' / 04'
 function read(bits:number){
  seen|=bits
  if(seen===3)advance()
  else update('gate')
 }
 function advance(reset=false){
  version++;stage=reset?0:stage+1;resetting=false;hints=seen=0;error=buffer='';pads=[]
  if(reset){clearMotif();reel=false;answer='';file='';update('files')}
  notice.textContent=stage===4?'✓ 27':scoreName();sync();update('gate')
 }
 function clearMotif(){
  clearTimeout(egg);notes.forEach(i=>clearTimeout(i));notes=[];notice.textContent=scoreName()
 }
 function motif(beat=false){
  if(!host.hasAttribute('open'))return
  clearMotif();notice.textContent=beat?'170 BPM · ▮ ▫ ▮ ▫':t.egg
  const phrase=beat?[110,220,110,293.66,110,349.23,110,293.66]:[196,293.66,349.23]
  notes=phrase.map((n,i)=>window.setTimeout(()=>{if(!document.hidden&&host.hasAttribute('open'))opts.fx(n)},i*(beat?30000/170:170)))
  egg=window.setTimeout(clearMotif,3500)
 }
 host.addEventListener('close',clearMotif)
 window.addEventListener('cm:inspect',e=>{
  if(!host.hasAttribute('open'))return
  const k=(e as CustomEvent).detail
  if(k==='ring')motif()
  if(k==='tape'){reel=true;if(!stage)update('gate')}
 })
 window.addEventListener('cm:pad',e=>{
  if(stage!==2||!host.hasAttribute('open'))return
  const n=Number((e as CustomEvent).detail)
  if(!Number.isInteger(n)||n<1||n>64)return
  pads.push(n);pads=pads.slice(-4);buffer=pads.join(' ')
  if(buffer===pattern.join(' '))advance()
  else{error=pads.length===4?t.wrong:'';update('gate')}
 })
 async function submit(){
  const val=buffer.normalize('NFKC').trim().toLowerCase().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
  if(/^le[oó]n$/i.test(val)||val==='170'){buffer='';motif(val==='170');update('gate');return}
  if(!stage&&val.replace(/\s/g,'')==='3142'){reel=true;advance();return}
  if(stage===2&&val.split(/[\s,،.\-]+/).join(' ')===pattern.join(' ')){advance();return}
  if(stage===3){
   const idx=version
   const bytes=new TextEncoder().encode(val.replace(/[\s\-]+/g,''))
   const hash=await crypto.subtle.digest('SHA-256',bytes)
   if(idx!==version)return
   if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')==='8d34353571056b260b2c370fa96bd8f955de226684453f9137233cc9cb21f432'){
    answer=val.split(/\s+/).map(s=>s==='the'?s:s[0].toUpperCase()+s.slice(1)).join(' ');advance();return
   }
  }
  error=t.wrong;update('gate');open.get('gate')?.pane.querySelector('input')?.select()
 }
 function consoleView(w:DeskWindow){
  const p=w.pane
  const prompts=[t.help0,t.help1,t.help2,t.help3,t.win]
  const nudges=[[t.a0,t.b0],[t.a1,t.b1],[t.a2,t.b2],[t.a3,t.b3]]
  p.append(node('h3','','S / 27    ·    '+scoreName()),node('p','',prompts[stage]))
  if(!stage){
   p.append(print)
   p.append(line(button(t.tape,()=>opts.object('tape')),button(t.text,()=>{reel=true;update('gate')})))
   if(reel)p.append(code('B · 3 1 4 2'))
  }else if(stage===1){
   p.append(line(button('27.seq',()=>{file='27.seq';launch('files',other(w.side))}),button(t.text,()=>read(3))))
   p.append(code(sides.map((s,i)=>s+' / '+(seen&(1<<i)?sheet[i]:'–  –  –  –')).join('\n')))
  }else if(stage===2){
   p.append(code('B · 3 1 4 2\n\n   1  2  3  4\nA  '+sheet[0]+'\nB  '+sheet[1]),button('Push · 8 × 8',()=>opts.object('push')))
  }else if(stage===3){
   p.append(node('p','dt-line',t.pass),code('08 05 04 07 05 08 15 07'),button('A-Z.txt',()=>{file='A-Z.txt';launch('files',other(w.side))}))
  }else p.append(code('✓ '+answer))
  if(stage!==1&&stage!==4){
   const input=node('input');input.type='text';input.dir='ltr';input.value=buffer;input.maxLength=64;input.autocomplete='off';input.spellcheck=false
   input.setAttribute('aria-label',prompts[stage]);input.placeholder=['0 0 0 0','','01 02 03 04','___ ___ ___'][stage]
   input.oninput=()=>{buffer=input.value}
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();void submit()}}
   const enter=button(t.send,()=>void submit());enter.classList.add('dt-enter')
   p.append(line(input,enter))
  }
  if(error){const msg=node('p','dt-bad',error);msg.setAttribute('role','alert');p.append(msg)}
  const row=line()
  if(stage<4){
   const hint=button(t.hint+' +',()=>{hints++;update('gate')});hint.disabled=hints>=2;row.append(hint)
   for(let i=0;i<hints;i++)p.append(node('p','dt-line',nudges[stage][i]))
  }
  row.append(button(resetting?t.confirm:t.reset,()=>{if(resetting)advance(true);else{resetting=true;update('gate')}}))
  if(resetting)row.append(button('×',()=>{resetting=false;update('gate')},t.close))
  p.append(row)
 }
 let layout=0
 new ResizeObserver(()=>{
  if(!layout)layout=requestAnimationFrame(()=>{layout=0;for(const w of open.values())fit(w)})
 }).observe(bench)
 mobile.addEventListener('change',()=>{cancelDrag();select(side)})
 screens.forEach((n,i)=>n.onpointerdown=e=>{if(e.target===n)select(i as Side)})
 new MutationObserver(()=>{if(host.hasAttribute('open')){select(side);update('player')}}).observe(host,{attributes:true,attributeFilter:['open']})
 notice.textContent=scoreName()
 launch('files',0);launch('gate',1)
}
