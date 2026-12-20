import {bossLedger,catalog,gallery,states,exportProgress,importProgress} from './awards-game'
import {awardWords} from './awards-words'
import type {trophies} from './trophies'

const crestLabel:Record<string,string>={
 it:'Emblema del profilo',en:'Profile emblem',fr:'Emblème de profil',es:'Emblema de perfil',
 'pt-BR':'Emblema do perfil',ru:'Эмблема профиля',uk:'Емблема профілю',pl:'Emblemat profilu',
 ar:'شعار الملف الشخصي',he:'סמל הפרופיל',sw:'Nembo ya wasifu',ja:'プロフィールの紋章',
 ko:'프로필 문장','zh-Hans':'个人徽章'
}
// One earned intaglio per opponent. Five distinct cuts on six radial
// crowns, engraved from a stable index, without adding texture requests.
function insignia(index:number){
 const points=4+index%6,cut=Math.floor(index/6)
 const blade=['M18 16 22 5 26 16 22 13Z','M18 15Q16 10 22 4Q28 10 26 15L22 11Z',
  'M17 16 19 6 22 12 25 6 27 16 22 14Z','M19 15 16 6Q23 7 26 14L22 12Z',
  'M22 4 25 9 22 15 19 9Z'][cut]
 const leaves=Array.from({length:points},(_,i)=>'<path transform="rotate('+i*360/points+' 22 22)" d="'+blade+'"/>')
 return '<svg viewBox="0 0 44 44" width="38" height="38" fill="currentColor" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="none" stroke="currentColor"/>'+leaves.join('')+'<path d="M14 22Q22 12 30 22Q22 32 14 22Z"/><circle cx="22" cy="22" r="3" fill="#103129"/></svg>'
}

type Viewer=ReturnType<ReturnType<typeof trophies>['viewer']>
const controls:Record<string,string>={
 it:'Stato|Progresso|Pagina precedente|Pagina successiva|Scegli un trofeo|Ruota a sinistra|Ruota a destra|Riduci|Ingrandisci|Vista iniziale|Nessun trofeo con questi filtri|Trascina per ruotare|Azzera filtri',
 en:'Status|Progress|Previous page|Next page|Choose a trophy|Rotate left|Rotate right|Zoom out|Zoom in|Reset view|No trophies match these filters|Drag to rotate|Clear filters',
 fr:'État|Progression|Page précédente|Page suivante|Choisir un trophée|Tourner à gauche|Tourner à droite|Zoom arrière|Zoom avant|Vue initiale|Aucun trophée ne correspond à ces filtres|Glisser pour tourner|Effacer les filtres',
 es:'Estado|Progreso|Página anterior|Página siguiente|Elige un trofeo|Girar a la izquierda|Girar a la derecha|Alejar|Acercar|Vista inicial|No hay trofeos con estos filtros|Arrastra para girar|Quitar filtros',
 'pt-BR':'Estado|Progresso|Página anterior|Próxima página|Escolha um troféu|Girar à esquerda|Girar à direita|Afastar|Aproximar|Vista inicial|Nenhum troféu corresponde a esses filtros|Arraste para girar|Limpar filtros',
 ru:'Статус|Прогресс|Предыдущая страница|Следующая страница|Выберите трофей|Повернуть влево|Повернуть вправо|Отдалить|Приблизить|Исходный вид|По этим фильтрам трофеев нет|Перетащите для вращения|Сбросить фильтры',
 uk:'Стан|Прогрес|Попередня сторінка|Наступна сторінка|Виберіть трофей|Повернути ліворуч|Повернути праворуч|Віддалити|Наблизити|Початковий вигляд|За цими фільтрами трофеїв немає|Перетягніть, щоб обертати|Скинути фільтри',
 pl:'Stan|Postęp|Poprzednia strona|Następna strona|Wybierz trofeum|Obróć w lewo|Obróć w prawo|Oddal|Przybliż|Widok początkowy|Brak trofeów dla tych filtrów|Przeciągnij, aby obrócić|Wyczyść filtry',
 ar:'الحالة|التقدم|الصفحة السابقة|الصفحة التالية|اختر جائزة|تدوير لليسار|تدوير لليمين|تصغير|تكبير|العرض الأصلي|لا توجد جوائز تطابق عوامل التصفية|اسحب للتدوير|مسح عوامل التصفية',
 he:'מצב|התקדמות|העמוד הקודם|העמוד הבא|בחירת גביע|סיבוב שמאלה|סיבוב ימינה|הקטנה|הגדלה|תצוגה מקורית|אין גביעים התואמים לסינון|גרירה לסיבוב|ניקוי מסננים',
 sw:'Hali|Maendeleo|Ukurasa uliopita|Ukurasa unaofuata|Chagua tuzo|Zungusha kushoto|Zungusha kulia|Punguza|Kuza|Mwonekano wa awali|Hakuna tuzo zinazolingana na vichujio hivi|Buruta ili kuzungusha|Ondoa vichujio',
 ja:'状態|進行度|前のページ|次のページ|トロフィーを選択|左に回転|右に回転|縮小|拡大|表示をリセット|条件に合うトロフィーがありません|ドラッグで回転|条件をクリア',
 ko:'상태|진행률|이전 페이지|다음 페이지|트로피 선택|왼쪽으로 회전|오른쪽으로 회전|축소|확대|처음 보기|조건에 맞는 트로피가 없습니다|드래그하여 회전|필터 지우기',
 'zh-Hans':'状态|进度|上一页|下一页|选择奖杯|向左旋转|向右旋转|缩小|放大|恢复初始视角|没有符合筛选条件的奖杯|拖动旋转|清除筛选'
}
const numerals='00 I II III IV V VI VII VIII IX'.split(' ')
const shades=['#c0d8dd','#83dfb0','#78c8ff','#e1b4ff','#ffd998','#ff9fc6','#a0fff8','#fff1d8']

// panel(awardWords(lang).title,'trophies')
// onPanelClose=awardsCard(body,lang,room.awardsView(),initialIndex)
export function awardsCard(body:HTMLElement,lang:string,view:Viewer,initialIndex?:number,onReplay?:()=>void,preview?:(key:string,i:number,button:HTMLButtonElement)=>void){
 const w=awardWords(lang)
 const locale=lang==='zh'?'zh-Hans':lang==='pt'?'pt-BR':lang
 const [status,completion,prev,next,choose,left,right,less,more,reset,empty,drag,clear]=(controls[locale]||controls.en).split('|')
 const rtl=locale==='ar'||locale==='he'
 const pc=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:3})
 const date=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'})
 const pad=(id:number)=>String(gallery.indexOf(catalog[id])+1).padStart(3,'0')
 const chapter=(n:number)=>n<0?w.studio:w.chapter+' '+numerals[n]
 const count=gallery.length
 const stateNames={earned:w.earned,partial:w.partial,locked:w.locked,future:w.future}
 const abort=new AbortController(),{signal}=abort
 function el<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,cls='',text=''){
  const node=document.createElement(tag)
  node.className=cls
  if(text)node.textContent=text
  parent.append(node)
  return node
 }
 function label(node:HTMLElement,text:string){
  node.setAttribute('aria-label',text)
  node.title=text
 }
 function button(parent:HTMLElement,text:string,description:string,action:()=>void){
  const node=el(parent,'button','',text)
  node.type='button'
  label(node,description)
  node.onclick=action
  return node
 }
 const root=el(body,'section','award-case')
 root.lang=locale;root.dir=rtl?'rtl':'ltr'
 const summary=el(root,'div','aw-summary')
 const total=el(summary,'strong')
 const bar=el(summary,'progress')
 bar.max=count;label(bar,completion)
 const percentage=el(summary,'span')
 const crest=el(root,'div','aw-crest')
 const equipped='cm.profile.crest.1'
 let chosen=''
 let titles:Promise<typeof import('./crossing/recitals')>|undefined
 function nameFor(node:HTMLElement,id:string,index:number,prefix:string){
  // Keep the catalogue out of the landing page. Only request titles
  // after a discovery, and never attach an undiscovered name to the DOM.
  titles??=import('./crossing/recitals')
  void titles.then(({recital})=>{
   if(signal.aborted||!node.isConnected)return
   const caption=prefix+' · '+recital(id,index)
   if(node.tagName==='BUTTON')label(node,caption)
   else node.textContent=caption
  }).catch(error=>{if(titles){titles=undefined;console.warn('CAMERA MIA · catalogue',error)}})
 }
 try{chosen=window.localStorage.getItem(equipped)??''}catch{/* The session still works in private mode. */}
 const filters=el(root,'div','aw-filters')
 function filter(title:string,options:[string,string][]){
  const select=el(filters,'select')
  label(select,title)
  select.add(new Option(title,''))
  for(const [key,name] of options)select.add(new Option(name,key))
  select.onchange=()=>refresh(-1)
  return select
 }
 const rarity=filter(w.theory,w.rarity.map((name,i)=>[String(i),name]))
 const area=filter(w.chapter,Array.from({length:numerals.length+1},(_,i)=>[String(i-1),chapter(i-1)]))
 const state=filter(status,Object.entries(stateNames).filter(([id])=>id!=='future'))
 const part=filter(completion,[['0',pc.format(0)],['1',pc.format(.01)+'–'+pc.format(.49)],['2',pc.format(.50)+'–'+pc.format(.99)],['3',pc.format(1)]])
 const clearButton=button(filters,'×',clear,()=>{
  for(const select of [rarity,area,state,part])select.value=''
  refresh(-1)
 })
 const content=el(root,'div','aw-content')
 const tray=el(content,'div','aw-tray')
 const {shelf,detail}=view
 tray.append(shelf);label(shelf,choose);shelf.setAttribute('role','img')
 const nav=el(tray,'div','aw-nav')
 const previous=button(nav,rtl?'›':'‹',prev,()=>jump(-1))
 const position=el(nav,'span')
 position.dir='ltr'
 const following=button(nav,rtl?'‹':'›',next,()=>jump(1))
 const item=el(content,'div','aw-object')
 item.append(detail)
 detail.tabIndex=0;detail.setAttribute('role','img')
 const actions=el(item,'div','aw-actions')
 actions.dir='ltr'
 button(actions,'↶',left,()=>view.turn(-Math.PI/6,0))
 button(actions,'↷',right,()=>view.turn(Math.PI/6,0))
 button(actions,'−',less,()=>view.zoom(-.17))
 button(actions,'+',more,()=>view.zoom(.17))
 button(actions,'⌂',reset,view.reset)
 const info=el(content,'div','aw-info')
 const select=el(info,'select')
 label(select,choose)
 select.onchange=()=>selectItem(Number(select.value))
 const text=el(info,'div','aw-text')
 text.setAttribute('aria-live','polite')
 const meta=el(text,'div','aw-meta')
 const title=el(text,'h3')
 const goal=el(text,'p')
 const detailLine=el(text,'div','aw-data')
 const replayLabels:Record<string,string>={
  it:'Rivedi la scena',en:'Replay film',es:'Volver a ver la escena',fr:'Revoir la scène','pt-BR':'Rever a cena',
  pl:'Obejrzyj ponownie',uk:'Переглянути сцену ще раз',ru:'Повторить сцену',ar:'إعادة عرض المشهد',
  he:'צפייה חוזרת בסצנה',sw:'Tazama tukio tena',ko:'장면 다시 보기',ja:'映像をもう一度見る','zh-Hans':'重播片段'
 }
 const again=replayLabels[locale]||replayLabels.en
 const replay=button(text,'▶  '+again,again,()=>{if(!replay.hidden)onReplay?.()})
 replay.hidden=true
 const ratio=el(text,'progress')
 label(ratio,completion)
 const note=el(root,'p','aw-empty',empty)
 // One compact, keyboard-accessible ledger, with no names or clues for
 // opponents that have never been encountered in NG+.
 const journal=el(root,'details','aw-bestiary')
 const cover=el(journal,'summary')
 const entries=el(journal,'ul')
 function updateJournal(){
  const rows=bossLedger(),{bosses}=w
  const known=rows.filter(b=>b.defeated||b.forms.some(Boolean))
  const options=new Map<string,HTMLButtonElement>()
  const badge=crestLabel[locale]||crestLabel.en
  function wear(){
   const active=rows.find(b=>b.defeated&&b.id===chosen)
   crest.replaceChildren()
   crest.hidden=!active
   for(const [id,b] of options)b.setAttribute('aria-pressed',String(active?.id===id))
   if(!active)return
   crest.innerHTML=insignia(rows.indexOf(active))
   const caption=el(crest,'span','',badge)
   const name=bosses.opponent(active.id)
   nameFor(el(caption,'bdi','',name),active.id,2,name)
  }
  journal.hidden=!known.length
  entries.replaceChildren()
  if(journal.hidden){wear();return}
  const found=rows.reduce((n,b)=>n+b.forms.filter(Boolean).length,0)
  const campaign=rows.filter(b=>b.campaign)
  cover.textContent=bosses.title
  el(cover,'span','',bosses.forms+' '+found)
  el(cover,'span','','◆ '+bosses.wins+' '+rows.filter(b=>b.defeated).length+'/'+rows.length)
  el(cover,'span','',bosses.campaign+' '+campaign.filter(b=>b.defeated).length+'/'+campaign.length)
  for(const boss of known){
   const row=el(entries,'li')
   el(row,'bdi','',bosses.opponent(boss.id))
   const marks=el(row,'span')
   for(const [i,done] of [...boss.forms,boss.defeated].entries()){
    if(!done)continue
    if(i<3&&preview){
     const key=['I','II','III'][i]
     const desc=bosses.opponent(boss.id)+' · '+bosses.form+' '+key
     const listen=button(marks,'♫ '+key,desc,()=>preview(boss.id,i,listen))
     nameFor(listen,boss.id,i,desc)
     listen.setAttribute('aria-pressed','false')
     continue
    }
    if(i===3){
     const pin=button(marks,'',badge+' · '+bosses.opponent(boss.id),()=>{
      chosen=chosen===boss.id?'':boss.id
      try{window.localStorage.setItem(equipped,chosen)}catch(e){console.warn('CAMERA MIA · emblem',e)}
      wear()
     })
     pin.className='aw-pin'
     pin.innerHTML=insignia(rows.indexOf(boss))
     options.set(boss.id,pin)
     continue
    }
    const mark=el(marks,'span','aw-complete',['I','II','III'][i])
    mark.setAttribute('role','img')
    label(mark,bosses.form+' '+mark.textContent+' · '+w.earned)
   }
  }
  wear()
 }
 const tools=el(root,'div','aw-backup')
 const statusLine=el(tools,'span')
 statusLine.setAttribute('role','status')
 const file=el(tools,'input')
 file.type='file';file.accept='.json,application/json';file.hidden=true
 button(tools,'↓ '+w.exportLabel,w.exportLabel,()=>{
  const link=document.createElement('a')
  link.download='DOMAIN-trophies.json'
  const url=URL.createObjectURL(new Blob([exportProgress()],{type:'application/json'}))
  link.href=url
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 })
 button(tools,'↑ '+w.importLabel,w.importLabel,()=>file.click())
 file.onchange=async()=>{
  const selected=file.files?.[0]
  file.value=''
  if(!selected)return
  let ok=false
  try{
   if(selected.size<=65536){
    const raw=await selected.text()
    if(!signal.aborted)ok=importProgress(raw)
   }
  }catch{ok=false}
  if(!signal.aborted)statusLine.textContent=ok?w.merged:w.invalid
 }
 let data=states(),filtered:number[]=[],page:number[]=[],selected=-1,offset=0
 const secret=(id:number)=>catalog[id].secret&&!data[id].unlocked
 const name=(id:number)=>secret(id)?w.secret:w.names[id]
 function refresh(prefer:number){
  data=states()
  updateJournal()
  const earned=gallery.filter(m=>data[m.id].unlocked).length
  total.textContent=w.earned+' · '+earned+' / '+count
  bar.value=earned;percentage.textContent=pc.format(earned/count)
  clearButton.disabled=![rarity,state,area,part].some(s=>s.value)
  filtered=[]
  for(const m of gallery){
   const d=data[m.id],r=d.current/d.target
   const bracket=d.unlocked?3:r>=.5?2:r>0?1:0
   if((!rarity.value||m.rarity===Number(rarity.value))&&(!area.value||m.chapter===Number(area.value))&&
     (!state.value||d.state===state.value)&&(!part.value||bracket===Number(part.value)))filtered.push(m.id)
  }
  content.hidden=!filtered.length;note.hidden=!!filtered.length
  const i=Math.max(0,filtered.indexOf(prefer))
  offset=i-i%12
  list(filtered[i]??-1)
 }
 function list(id:number){
  page=filtered.slice(offset,offset+12)
  select.replaceChildren()
  for(const i of page)select.add(new Option(pad(i)+' · '+name(i),String(i)))
  position.textContent=(offset/12+1)+' / '+Math.ceil(filtered.length/12)
  previous.disabled=offset===0;following.disabled=offset+12>=filtered.length
  selectItem(id)
 }
 function jump(step:number){
  offset+=12*step
  list(filtered[offset])
 }
 function selectItem(id:number){
  selected=id
  view.page(page,id,data.map(v=>v.unlocked))
  if(id<0)return
  select.value=String(id)
  const d=data[id],{rarity,chapter:area}=catalog[id]
  root.style.setProperty('--aw-tier',shades[rarity])
  label(detail,name(id)+' · '+drag)
  title.textContent=name(id)
  meta.textContent=chapter(area)+' · '+stateNames[d.state]+(d.earnedAt?' · '+date.format(d.earnedAt):'')
  replay.hidden=!onReplay||catalog[id].key!=='diablo'||!d.unlocked
  goal.textContent=secret(id)?'':w.goals[id]
  ratio.hidden=secret(id)||d.state==='future'||d.target===1
  ratio.max=d.target;ratio.value=d.current
  detailLine.textContent=w.theory+' · '+w.rarity[rarity]+' · '+pc.format(catalog[id].designPercent/100)+
   (ratio.hidden?'':'   ·   '+d.current+' / '+d.target)
 }
 shelf.onclick=e=>{
  const box=shelf.getBoundingClientRect()
  const id=view.hit((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
  if(id>=0)selectItem(id)
 }
 let pointer=-1,x=0,y=0
 detail.onpointerdown=e=>{
  if(pointer!==-1||e.button!==0)return
  detail.setPointerCapture(e.pointerId)
  pointer=e.pointerId;x=e.clientX;y=e.clientY
 }
 detail.onpointermove=e=>{
  if(e.pointerId!==pointer)return
  const amount=5/Math.max(1,detail.clientWidth)
  view.turn((e.clientX-x)*amount,(e.clientY-y)*amount)
  x=e.clientX;y=e.clientY
 }
 detail.onpointerup=detail.onpointercancel=detail.onlostpointercapture=(e:PointerEvent)=>{
  if(e.pointerId===pointer)pointer=-1
 }
 detail.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return
  e.preventDefault();view.zoom(-Math.sign(e.deltaY)*.08)
 },{passive:false,signal})
 detail.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  switch(e.key){
   case 'ArrowLeft':view.turn(-.3,0);break
   case 'ArrowRight':view.turn(.3,0);break
   case 'ArrowUp':view.turn(0,-.3);break
   case 'ArrowDown':view.turn(0,.3);break
   case '+':case '=':view.zoom(.15);break
   case '-':view.zoom(-.15);break
   case 'Home':view.reset();break
   default:return
  }
  e.preventDefault();e.stopPropagation()
 }
 window.addEventListener('cm:trophies',()=>refresh(selected),{signal})
 refresh(initialIndex??(data[108].unlocked?108:-1))
 return ()=>{abort.abort();view.close();root.remove()}
}
