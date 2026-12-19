import * as T from 'three'
import {benchWords} from './rome-bench-words'
import {followPointer} from '../follow-pointer'
import {partLabel} from './rome-part-words'
import {arcades} from './rome-diablo'
import {explode} from './rome-explode'
import {vehicleDocs} from './rome-specs'
import type {World} from './api'
import type {Build} from './rome-fleet'

const {PI}=Math
const {clamp}=T.MathUtils
export function workbench(w:World,car:T.Group,build:Build,back:string,engine:string,close:()=>void){
 const {scene,camera,ui}=w
 const lang=w.lang??(w.it?'it':'en'),text=benchWords(lang)
 const doc=vehicleDocs[build.id],data=explode(car,build)
 const {root,parts,motorStart}=data
 const reflections=arcades(w.high)
 const old={view:camera.view&&{...camera.view},environment:scene.environment,intensity:scene.environmentIntensity,fog:scene.fog,bg:scene.background,fov:camera.fov,near:camera.near,pos:camera.position.clone(),q:camera.quaternion.clone()}
 const hidden=scene.children.filter(g=>g.visible&&g!==camera)
 for(const g of hidden)g.visible=false
 const studio=new T.Group()
 const keyLight=new T.DirectionalLight(0xfff0cc,2.1),rim=new T.DirectionalLight(0x66ffcb,2.6)
 keyLight.position.set(6,7,-4);rim.position.set(-5,3,7)
 const grid=new T.GridHelper(40,80,0x127054,0x0d3935)
 grid.position.y=-.51
 studio.add(root,keyLight,rim,new T.HemisphereLight(0xf0fffd,0x8cadbd,1.3),grid)
 scene.add(studio)
 scene.environment=reflections;scene.environmentIntensity=1.6
 scene.background=new T.Color(0x041114);scene.fog=new T.FogExp2(0x051318,.039)
 camera.near=.009
 let rot=.94,elevation=.32,radius=11,zoom=1,selected=-1,solo=false,motor=false,factor=w.reduced?1:0,target=1
 const focus=new T.Vector3(),bounds=new T.Box3(),size=new T.Vector3(),ray=new T.Raycaster(),ndc=new T.Vector2()
 const choices=parts.map(p=>p.mesh)
 const page=document.createElement('section')
 page.className='rm-bench'
 ui?.append(page)
 if(ui)ui.dataset.inspect='on'
 function el<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,content=''){
  const node=document.createElement(tag);node.textContent=content;parent.append(node);return node
 }
 const surface=el('div',page);surface.className='rm-orbit'
 surface.tabIndex=0
 surface.setAttribute('role','group');surface.setAttribute('aria-label',text.rotate)
 surface.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown')
 const header=el('div',page);header.className='rm-summary'
 const spec=el('div',header);spec.className='rm-record'
 el('small',spec,'B / 02   ·   '+text.reference)
 spec.dir='auto'
 el('strong',spec,doc.edition)
 el('span',spec,doc.engine+'   /   '+doc.cc+' cm³')
 const links=el('div',spec);links.dir='auto'
 for(const [caption,href] of [[text.maker,doc.source],[text.parts,doc.catalog]]){
  if(!href)continue
  const link=el('a',links,caption+' ↗');link.href=href;link.target='_blank';link.rel='noopener noreferrer'
 }
 const controls=el('div',page);controls.className='rm-slice'
 const readout=el('label',controls)
 const value=el('b',readout)
 const amount=el('input',readout)
 amount.type='range';amount.min='0';amount.max='100';amount.value='100'
 amount.setAttribute('aria-label',text.spread)
 const select=el('select',controls)
 select.setAttribute('aria-label',text.part)
 select.dir='auto'
 el('option',select,text.all).value='-1'
 el('option',select,text.cutaway).value='-2'
 for(const [i,p] of parts.entries()){
  const entry=el('option',select,String(i+1).padStart(3,'0')+'   /   '+partLabel(p.name,lang))
  entry.dir='auto';entry.value=String(i)
 }
 const detail=el('small',controls)
 detail.dir='auto';detail.setAttribute('role','status')
 const note=el('div',header);note.className='rm-game-kit'
 const cylinders=doc.cylinders+2*build.tune
 el('b',note,'CM   /   '+(cylinders>=8?'V':'I')+cylinders+'   ·   KIT 0'+build.tune)
 el('span',note,text.simulation).dir='auto'
 let dirty=true
 const outline=new T.Box3Helper(bounds,0x56ffc3)
 studio.add(outline)
 function renderSelection(){
  if(selected<0)solo=false
  if(selected>=0)motor=selected>=motorStart
  dirty=true
  select.value=String(selected<0&&motor?-2:selected)
  for(const [i,{mesh}] of parts.entries())mesh.visible=solo?i===selected:!motor||i>=motorStart
  outline.visible=selected>=0&&!solo
  const part=selected>=0?parts[selected]:null
  const faces=part&&Math.floor((part.mesh.geometry.index?.count??part.mesh.geometry.attributes.position.count)/3)
  select.title=select.selectedOptions[0]?.textContent??''
  // Native selects crop long component names, especially on phones.
  // Keep the entire name available in the wrapping live region.
  detail.toggleAttribute('data-piece',!!part)
  detail.title=part?text.visual:''
  detail.textContent=part?partLabel(part.name,lang)+'   ·   '+faces+' △'
   :motor?text.cutaway+'  ·  '+(parts.length-motorStart)
   :motorStart+' '+text.orbit
  if((motor||selected>=motorStart)&&target===0){target=1;amount.value='100'}
  zoom=1
 }
 function pick(i:number){
  selected=i
  renderSelection()
 }
 function next(d:number){
  const first=motor?motorStart:0,n=motor?parts.length-motorStart:motorStart
  pick(first+((selected<first?(d<0?0:-1):selected-first)+d+n)%n)
 }
 function motorView(){motor=!motor;pick(-1)}
 function isolate(){if(selected<0)next(1);solo=!solo;renderSelection()}
 function spread(v:number){
  target=clamp(v,0,1);amount.value=String(Math.round(target*100))
  if(target===0&&motor){motor=false;pick(-1)}
 }
 select.onchange=()=>{
  const index=Number(select.value)
  motor=index===-2||index>=motorStart
  pick(Math.max(-1,index))
 }
 amount.oninput=()=>spread(Number(amount.value)/100)
 w.actions=[{label:'←',run:()=>next(-1)},{label:'→',run:()=>next(1)},
  {label:text.isolate,run:isolate},{label:engine,run:motorView},
  {label:text.reset,run:()=>{motor=false;pick(-1);spread(0);rot=.94;elevation=.32}},{label:back,run:close}]
 renderSelection()
 const fingers=new Map<number,{x:number,y:number,cancel:()=>void}>()
 function cancelDrag(){
  for(const finger of fingers.values())finger.cancel()
 }
 let distance=0
 surface.onpointerdown=e=>{
  if(fingers.size>=2||fingers.has(e.pointerId)||e.button!==0)return
  const {pointerId:id,clientX:x,clientY:y}=e
  const cancel=followPointer(surface,e,move,up=>{
   fingers.delete(id)
   // A pinch, cancellation or release outside the part is never a pick.
   if(up&&distance<=5&&Math.hypot(up.clientX-x,up.clientY-y)<=5)tap(up)
  })
  fingers.set(id,{x,y,cancel})
  distance=fingers.size===1?0:Infinity
 }
 function move(e:PointerEvent){
  const finger=fingers.get(e.pointerId)
  if(!finger)return
  const dx=e.clientX-finger.x,dy=e.clientY-finger.y
  if(fingers.size===2){
   const [a,b]=fingers.values(),before=Math.hypot(a.x-b.x,a.y-b.y)
   finger.x=e.clientX;finger.y=e.clientY
   const after=Math.hypot(a.x-b.x,a.y-b.y)
   if(before>4&&after>4)zoom=clamp(zoom*before/after,.18,3)
   return
  }
  distance+=Math.hypot(dx,dy);rot+=dx*.009;elevation=clamp(elevation+dy*.008,-1.47,1.47)
  finger.x=e.clientX;finger.y=e.clientY
 }
 function tap(e:PointerEvent){
  const rect=surface.getBoundingClientRect()
  if(!rect.width||!rect.height||e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return
  ndc.set((e.clientX-rect.left)*2/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
  ray.setFromCamera(ndc,camera)
  const hit=ray.intersectObjects(choices.filter((m,i)=>m.visible&&(i<motorStart||factor>0)),false)[0]
  pick(hit?choices.indexOf(hit.object as T.Mesh):-1)
 }
 surface.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0015),.18,3)}
 const zoomer=el('div',page);zoomer.className='rm-magnify'
 for(const dir of [-1,1]){
  const b=el('button',zoomer,dir===-1?'+':'−')
  b.type='button';b.setAttribute('aria-label',dir===-1?text.closer:text.farther);b.onclick=()=>{zoom=clamp(zoom*Math.exp(dir*.28),.18,3)}
 }
 function key(e:KeyboardEvent){
  if(e.key==='Escape')close()
  else if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
  else if(e.code==='KeyX'&&!e.repeat)close()
  else if(e.target===surface&&e.key.startsWith('Arrow')){
   rot+=e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0
   elevation=clamp(elevation+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0),-1.47,1.47)
  }
  else if(e.repeat)return
  else if(e.key==='ArrowRight')next(1)
  else if(e.key==='ArrowLeft')next(-1)
  else if(e.key==='ArrowUp')spread(target+.1)
  else if(e.key==='ArrowDown')spread(target-.1)
  else return
  e.preventDefault();e.stopImmediatePropagation()
 }
 // Keep the orbit centre in the unobstructed part of the canvas.
 // Change the projection instead of panning the model, so hit testing
 // and zoom continue to use exactly the same camera as the renderer.
 let priorAspect=0,previous=-1,resize=true,fit=1
 const observer=new ResizeObserver(()=>{resize=true})
 for(const element of [page,header,controls])observer.observe(element)
 function layout(aspect:number){
  const h=page.clientHeight,w=page.clientWidth
  if(!w||!h)return
  const side=h<=500
  const top=w<=680?header.offsetTop+header.offsetHeight:0
  const bottom=side?h:controls.offsetTop
  const dx=side?-w*.08:0
  const dy=side?0:clamp((h-bottom-top)*.5+h*.04,0,h*.105)
  fit=side?1:clamp(.53*Math.min(w,h)/Math.max(bottom-top-6,1),1,1.42)
  camera.fov=2*Math.atan(Math.max(.45,.46/aspect))*180/PI
  camera.setViewOffset(w,h,dx,dy,w,h)
  resize=false
 }
 function tick(dt:number){
  factor=w.reduced?target:T.MathUtils.damp(factor,target,6,dt)
  if(Math.abs(target-factor)<.001)factor=target
  const aspect=clamp(camera.aspect,.3,3)
  if(previous!==factor||priorAspect!==aspect||dirty||resize){
   if(previous!==factor){
    data.spread(factor)
    value.textContent=text.inspect+' '+Math.round(factor*100)+'%'
   }
   if(priorAspect!==aspect||resize)layout(aspect)
   previous=factor;priorAspect=aspect;dirty=false
   frame(aspect<.97)
  }
  camera.position.set(Math.sin(rot)*Math.cos(elevation),Math.sin(elevation),-Math.cos(rot)*Math.cos(elevation)).multiplyScalar(radius*zoom*fit).add(focus)
  camera.lookAt(focus);camera.updateMatrixWorld()
 }
 function frame(phone:boolean){
  if(selected>=0){
   bounds.setFromObject(parts[selected].mesh)
   bounds.getCenter(focus)
   radius=Math.max(.12,bounds.getSize(size).length()*(phone?2:1.55))
  }else if(motor){
   bounds.setFromObject(parts[motorStart].mesh.parent!)
   bounds.getCenter(focus)
   radius=Math.max(2,bounds.getSize(size).length()*1.53)
  }else{
   focus.set(0,.63+factor*.95,0)
   radius=(phone?6.6:7.6)+factor*4.32
  }
 }
 function dispose(){
  cancelDrag()
  observer.disconnect();camera.view=old.view
  page.remove()
  if(ui)delete ui.dataset.inspect
  studio.removeFromParent();data.dispose()
  outline.dispose();grid.dispose()
  for(const g of hidden)g.visible=true
  scene.environment=old.environment;scene.environmentIntensity=old.intensity;reflections.dispose()
  scene.fog=old.fog;scene.background=old.bg
  camera.position.copy(old.pos);camera.quaternion.copy(old.q);camera.fov=old.fov;camera.near=old.near;camera.updateProjectionMatrix()
 }
 tick(0)
 return {tick,key,cancelDrag,dispose}
}
