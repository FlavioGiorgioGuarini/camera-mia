// The standard mapping describes physical positions, independent of the
// vendor. Never infer a layout from a model name or store device identifiers.
const xbox=Object.freeze({use:'A',skip:'B',choose:'X',light:'Y',run:'RT',menu:'☰',prev:'LB',next:'RB'})
const playstation=Object.freeze({use:'×',skip:'○',choose:'□',light:'△',run:'R2',menu:'Options',prev:'L1',next:'R1'})
// Read the name only when a standard pad takes control. A bare "Wireless
// Controller" is ambiguous, and 054c in the product field is not a vendor.
function legends(id:string){
 const sony=/\b(?:Dual[ _-]?Sense(?:Edge)?|Dual[ _-]?Shock[ _-]?4|PlayStation(?:\(R\))?[ _-]?[45]|PS[45]|DS4|Sony (?:Interactive Entertainment |Computer Entertainment )?Wireless Controller)\b/i
 const vendor=/(?:^\s*|\b(?:vendor(?:[ _-]?id)?|vid)\s*[:=_-]?\s*)(?:0x)?054c(?=\b|_)/i
 return sony.test(id)||vendor.test(id)?playstation:xbox
}

function stick(p:Gamepad,offset:number){
 const a=p.axes[offset],b=p.axes[offset+1]
 if(!Number.isFinite(a)||!Number.isFinite(b))return {x:0,y:0}
 const length=Math.hypot(a,b)
 if(length<=.19)return {x:0,y:0}
 const magnitude=Math.min(1,(length-.19)/.81)
 const k=(offset===2?magnitude*(.42+.58*magnitude):magnitude)/length
 return {x:a*k,y:b*k}
}
function down(p:Gamepad,i:number){
 const b=p.buttons[i]
 return !!b&&(b.pressed||b.value>.55)
}
function standard(p:Gamepad|null|undefined):p is Gamepad{
 return !!p&&p.connected&&p.mapping==='standard'
}
function engaged(p:Gamepad,threshold=.28){
 for(const i of [0,1,2,3,4,5,7,9,10,12,13,14,15])if(down(p,i))return true
 return Math.hypot(p.axes[0],p.axes[1])>threshold||Math.hypot(p.axes[2],p.axes[3])>threshold
}

// The status display follows the same device as the actual input reader.
let observeSlot:((index:number)=>void)|undefined
export function onPadSlot(listener:(index:number)=>void){observeSlot=listener}

export function gamepad(){
 let slot=-1,previous=0,guard=false
 let buttons:typeof xbox|typeof playstation=xbox
 // A held button must not cross a menu, blur, device takeover or chapter.
 function release(forget=false){
  if(forget){slot=-1;buttons=xbox}
  previous=0;guard=true
 }
 function read(pads:ReadonlyArray<Gamepad|null>){
  let p=pads[slot]
  if(slot>=0&&!standard(p)){release(true);return}
  if(!standard(p))p=pads.find(g=>standard(g)&&engaged(g))??null
  if(guard){
   if(!p||!engaged(p,.19))guard=false
   return
  }
  if(!p)return
  if(slot<0){slot=p.index;buttons=legends(p.id);observeSlot?.(slot)}
  const left=stick(p,0),right=stick(p,2)
  let bits=0
  for(let i=0;i<16;i++)if(down(p,i))bits|=1<<i
  // A small wobble around the menu threshold must not skip several rows.
  const threshold=(i:number)=>(previous&(1<<i)) ? .42 : .59
  if(left.x>threshold(16))bits|=1<<16
  if(-left.x>threshold(17))bits|=1<<17
  if(left.y>threshold(18))bits|=1<<18
  if(-left.y>threshold(19))bits|=1<<19
  const edge=bits&~previous
  previous=bits
  const hit=(i:number)=>!!(edge&(1<<i))
  const dx=Number(hit(15))-Number(hit(14)),dy=Number(hit(13))-Number(hit(12))
  return {
   right:left.x,forward:-left.y,lookX:right.x,lookY:right.y,
   // Continuous travel for a paddle. Menu navigation remains edge-triggered.
   dpadY:Number(down(p,13))-Number(down(p,12)),
   run:down(p,7)||down(p,10),use:down(p,0),pressed:hit(0),pause:hit(9),
   skip:hit(1),choose:hit(2),light:hit(3),
   choice:dx||dy||Number(hit(5))-Number(hit(4)),
   menuX:dx||Number(hit(16))-Number(hit(17)),menuY:dy||Number(hit(18))-Number(hit(19))
  }
 }
 return {read,release,labels:()=>buttons,active:(index=slot)=>slot>=0&&slot===index}
}

// Use the same native controls as the mouse. Only an explicit confirmation
// can click a button, including the exit button in the pause menu.
export function gamepadMenu(panel:HTMLElement,p:NonNullable<ReturnType<ReturnType<typeof gamepad>['read']>>){
 if(!p.menuX&&!p.menuY&&!p.pressed)return
 const controls=Array.from(panel.querySelectorAll<HTMLElement>('button:enabled,input:enabled,select:enabled,summary,a[href]'))
  .filter(e=>e.getClientRects().length)
 if(!controls.length)return
 const i=controls.indexOf(document.activeElement as HTMLElement)
 const focus=controls[i]
 if(!focus||p.menuY){
  controls[i<0?0:Math.min(controls.length-1,Math.max(0,i+p.menuY))].focus()
 }else if(p.menuX&&focus instanceof HTMLInputElement&&focus.type==='range'){
  if(p.menuX>0)focus.stepUp(5);else focus.stepDown(5)
  focus.dispatchEvent(new Event('input',{bubbles:true}))
 }else if(p.menuX&&focus instanceof HTMLSelectElement){
  focus.selectedIndex=Math.min(focus.options.length-1,Math.max(0,focus.selectedIndex+p.menuX))
  focus.dispatchEvent(new Event('change',{bubbles:true}))
 }else if(p.pressed&&!(focus instanceof HTMLSelectElement))focus.click()
}
