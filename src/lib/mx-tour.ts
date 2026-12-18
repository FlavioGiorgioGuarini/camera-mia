import type {MxPart} from './mx-master.ts'

// Angles are in the inspection camera's coordinates. Each anchor has a
// clear line of sight from its stop, with all twelve solids still present.
export const stops:{yaw:number,pitch:number,ids:MxPart[]}[]=[
 {yaw:.8,pitch:-.24,ids:['shell','buttons','switches']},
 {yaw:1.4,pitch:.18,ids:['wheel','thumb','haptic']},
 {yaw:2,pitch:.37,ids:['battery','mainboard','ribbon']},
 {yaw:1.7,pitch:.57,ids:['sensor','frame','glides']}
]

// Use the existing part names for callouts and mxNotes for individual details.
const copy:Record<string,string>={
 it:'Esplora il mouse|Pausa|Riprendi|Fine tour|Indietro|Avanti|Rivedi|Sotto la scocca, ogni tasto aziona un microinterruttore.|La rotella superiore scorre in verticale. Il pollice controlla lo scorrimento laterale e sente il feedback aptico.|La batteria alimenta la scheda. Il cavo piatto porta i segnali dei comandi.|I piedini sotto il telaio mantengono il sensore alla giusta distanza dal piano.',
 en:'Explore the mouse|Pause|Resume|End tour|Previous|Next|Replay|Beneath the shell, each button presses a microswitch.|The top wheel scrolls vertically. Your thumb scrolls sideways and feels the haptic pulses.|The battery powers the board. The ribbon carries signals from the controls.|The feet under the frame keep the sensor at the right distance from the desk.',
 fr:'Explorer la souris|Pause|Reprendre|Fin de la visite|Précédent|Suivant|Revoir|Sous la coque, chaque bouton actionne un micro-interrupteur.|La molette du haut défile à la verticale. Le pouce fait défiler à l’horizontale et ressent les vibrations.|La batterie alimente la carte. La nappe transmet les signaux des commandes.|Les patins sous le châssis maintiennent le capteur à la bonne distance du bureau.',
 es:'Explorar el ratón|Pausa|Reanudar|Salir del recorrido|Anterior|Siguiente|Repetir|Bajo la carcasa, cada botón acciona un microinterruptor.|La rueda superior desplaza en vertical. Con el pulgar te desplazas en horizontal y sientes las vibraciones.|La batería alimenta la placa. El cable plano transmite las señales de los controles.|Los patines bajo el chasis mantienen el sensor a la distancia correcta de la mesa.',
 ja:'マウスの内部を見る|一時停止|再開|ツアーを終了|前へ|次へ|もう一度見る|外装の内側で、各ボタンがマイクロスイッチを押します。|上のホイールは縦スクロール用。親指で横にスクロールし、振動を感じます。|バッテリーが基板に電力を供給し、フラットケーブルが操作信号を伝えます。|底面のソールがセンサーと机の距離を一定に保ちます。',
 uk:'Оглянути мишу|Пауза|Продовжити|Завершити огляд|Назад|Далі|Повторити|Під корпусом кожна кнопка натискає на мікроперемикач.|Верхнє коліщатко прокручує вміст по вертикалі. Великим пальцем ви прокручуєте по горизонталі та відчуваєте вібрацію.|Акумулятор живить плату. Шлейф передає сигнали від органів керування.|Ніжки під основою підтримують правильну відстань від сенсора до столу.',
 ru:'Рассмотреть мышь|Пауза|Продолжить|Завершить обзор|Назад|Далее|Повторить|Под корпусом каждая кнопка нажимает на микропереключатель.|Верхнее колёсико прокручивает содержимое по вертикали. Большим пальцем вы прокручиваете по горизонтали и ощущаете вибрацию.|Аккумулятор питает плату. Шлейф передаёт сигналы от органов управления.|Ножки под основанием удерживают сенсор на нужном расстоянии от стола.',
 pl:'Poznaj mysz|Pauza|Wznów|Zakończ pokaz|Wstecz|Dalej|Powtórz|Pod obudową każdy przycisk naciska mikroprzełącznik.|Górne kółko przewija w pionie. Kciukiem przewijasz w poziomie i czujesz wibracje.|Akumulator zasila płytkę. Taśma przesyła sygnały z przycisków.|Ślizgacze pod obudową utrzymują właściwą odległość czujnika od biurka.',
 'pt-BR':'Explorar o mouse|Pausar|Continuar|Encerrar|Anterior|Próxima|Repetir|Sob a carcaça, cada botão aciona um microinterruptor.|A roda superior faz a rolagem vertical. O polegar controla a rolagem horizontal e sente as vibrações.|A bateria alimenta a placa. O cabo plano transmite os sinais dos controles.|Os pés sob a estrutura mantêm o sensor à distância certa da mesa.',
 ar:'استكشف الفأرة|إيقاف مؤقت|متابعة|إنهاء الجولة|السابق|التالي|إعادة الجولة|تحت الغطاء، يضغط كل زر على مفتاح دقيق.|العجلة العلوية للتمرير العمودي. بإبهامك تمرّر أفقيًا وتشعر بالاهتزازات.|تزوّد البطارية اللوحة بالطاقة وينقل الكابل المسطّح إشارات التحكّم.|تحافظ القواعد أسفل الهيكل على المسافة المناسبة بين المستشعر وسطح المكتب.',
 he:'סיור בעכבר|השהיה|המשך|סיום הסיור|הקודם|הבא|הצגה חוזרת|מתחת למעטפת, כל לחצן מפעיל מתג זעיר.|הגלגלת העליונה גוללת אנכית. באגודל גוללים לרוחב ומרגישים את הרטט.|הסוללה מספקת חשמל ללוח. הכבל השטוח מעביר את אותות הבקרה.|הרגליות בתחתית השלדה שומרות על המרחק הנכון בין החיישן לשולחן.',
 'zh-Hans':'探索鼠标内部|暂停|继续|结束导览|上一步|下一步|重播|每个按键都会按下外壳内的一个微动开关。|顶部滚轮用于纵向滚动。用拇指横向滚动，还能感受振动反馈。|电池为电路板供电，排线传输操作信号。|底部的脚贴让传感器与桌面保持合适的距离。',
 ko:'마우스 내부 살펴보기|일시 정지|계속|둘러보기 종료|이전|다음|다시 보기|버튼을 누르면 덮개 안쪽의 마이크로 스위치가 작동합니다.|위쪽 휠로 세로로 스크롤합니다. 엄지로 가로로 스크롤하고 진동을 느낄 수 있습니다.|배터리가 기판에 전원을 공급하고 납작한 케이블이 조작 신호를 전달합니다.|밑면의 패드가 센서와 책상 사이의 간격을 일정하게 유지합니다.',
 sw:'Chunguza kipanya|Sitisha|Endelea|Maliza ziara|Nyuma|Mbele|Rudia|Chini ya kifuniko, kila kitufe hubonyeza swichi ndogo.|Gurudumu la juu husogeza ukurasa juu na chini. Kwa kidole gumba unasogeza ukurasa kando na kuhisi mitetemo.|Betri huupa ubao wa saketi umeme. Kebo bapa hupitisha ishara za vidhibiti.|Vitegemeo chini ya fremu hudumisha umbali unaofaa kati ya kihisi na meza.'
}

export type Focus={members:number[],yaw:number,pitch:number,mix:number,takeoff:boolean}
const travel=1.35,hold=7
export function mxTour(canvas:HTMLCanvasElement,lang:string,names:string[],parts:MxPart[],reduced:boolean,wake:()=>void,freeze:()=>void){
 const pane=canvas.closest<HTMLElement>('.parts-view')
 const opener=pane?.querySelector<HTMLButtonElement>('.parts-tools:first-child button')
 const select=pane?.querySelector<HTMLSelectElement>('.parts-tools:first-child select')
 const tools=canvas.nextElementSibling
 if(!pane||!opener||!select||!(tools instanceof HTMLElement))return
 const picker=select,footer=tools
 const words=(copy[lang]??copy.en).split('|'),rtl=lang==='ar'||lang==='he'
 const bank=stops.map(s=>s.ids.map(id=>parts.indexOf(id)))
 let index=-1,age=0,waiting=true,paused=false,done=false,takeoff=true
 const el=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement)=>{
  const item=document.createElement(tag);parent.append(item);return item
 }
 function button(parent:HTMLElement,key:string,label:string,text:string,action:()=>void){
  const b=el('button',parent)
  b.type='button';b.dataset.mxTour=key;b.textContent=text;b.title=label;b.setAttribute('aria-label',label)
  b.onclick=action;return b
 }
 const start=button(footer,'start',words[0],'▷  '+words[0],()=>{
  // Use the ordinary reveal, including its audio, range, and award.
  picker.selectedIndex=0
  if(opener.getAttribute('aria-pressed')==='true')picker.dispatchEvent(new Event('change',{bubbles:true}))
  else opener.click()
  waiting=true;paused=false
  deck.hidden=false;footer.hidden=true
  go(0)
  ;(reduced?end:play).focus({preventScroll:true})
 })
 start.style.borderColor='#69d7b6'
 const deck=document.createElement('section')
 deck.hidden=true;deck.dataset.mxGuide='';deck.setAttribute('aria-label',words[0]);canvas.after(deck)
 const nav=el('div',deck)
 nav.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap'
 const counter=el('bdi',nav);counter.dir='ltr';counter.style.cssText='font:13px var(--mono);color:#a4f6ed'
 const prev=button(nav,'previous',words[4],rtl?'→':'←',()=>go(index-1))
 const play=button(nav,'pause',words[1],words[1],()=>{
  if(done){paused=false;go(0)}
  else{paused=!paused;sync()}
 })
 play.hidden=reduced
 const next=button(nav,'next',words[5],rtl?'←':'→',()=>go(index+1))
 const end=button(nav,'stop',words[3],words[3],()=>{stop();start.focus({preventScroll:true})})
 for(const b of [prev,next,play,end])b.style.cssText='min-width:44px;padding-inline:9px'
 const text=el('div',deck)
 text.role='status';text.setAttribute('aria-live','polite')
 text.style.cssText='margin:7px 0;font-size:15px;line-height:1.4;text-wrap:pretty'
 const chips=el('div',deck)
 chips.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:5px'
 function sync(){
  const title=words[done?6:paused?2:1]
  play.textContent=title;play.title=title;play.setAttribute('aria-label',title)
  prev.disabled=waiting||index===0;next.disabled=waiting||index===stops.length-1
  deck.dataset.state=done?'end':paused?'paused':waiting?'opening':reduced?'manual':'playing'
  wake()
 }
 function go(i:number){
  if(i<0||i>=stops.length)return
  index=i;takeoff=true;age=paused?travel:0;done=false
  counter.textContent=(index+1)+' / '+stops.length
  deck.dataset.step=String(index+1)
  text.textContent=words[7+index]
  chips.replaceChildren()
  for(const n of bank[index]){
   const b=button(chips,'detail',names[n],String(n+1).padStart(2,'0')+'  ·  '+names[n],()=>{
    // Reuse the same isolated part, note, and x-ray controls as manual picking.
    stop();picker.selectedIndex=n+1;picker.dispatchEvent(new Event('change',{bubbles:true}))
    picker.focus({preventScroll:true})
   })
   b.dataset.part=parts[n];b.style.cssText='padding:5px 8px;font-size:13px;text-wrap:balance'
  }
  sync()
 }
 function stop(){
  if(index<0)return
  index=-1;paused=false;deck.hidden=true;footer.hidden=false;freeze()
 }
 function step(dt:number,open:boolean):Focus|undefined{
  if(index<0||!open)return
  if(waiting){waiting=false;sync()}
  if(!reduced&&!paused&&!done){
   if(age<travel)wake()
   age+=Math.max(0,Math.min(dt,.1))
   if(age>=travel+hold){
    if(index+1<stops.length)go(index+1)
    else{done=true;sync()}
   }
  }
  const u=reduced?1:Math.min(1,age/travel)
  const pose=stops[index],begin=takeoff
  takeoff=false
  return {members:bank[index],yaw:pose.yaw,pitch:pose.pitch,mix:u*u*(3-2*u),takeoff:begin}
 }
 return {step,stop,active:()=>index>=0,paused:()=>paused,dispose(){stop();start.remove();deck.remove()}}
}
