import * as T from 'three'
import {explode} from './rome-explode'
import {vehicleDocs} from './rome-specs'
import type {World} from './api'
import type {Build} from './rome-fleet'

const {PI}=Math
const {clamp}=T.MathUtils
export function workbench(w:World,car:T.Group,build:Build,back:string,close:()=>void){
 const {scene,camera,ui,it}=w
 const doc=vehicleDocs[build.id],data=explode(car,build)
 const {root,parts,motorStart}=data
 const old={fog:scene.fog,bg:scene.background,fov:camera.fov,near:camera.near,pos:camera.position.clone(),q:camera.quaternion.clone()}
 const hidden=scene.children.filter(g=>g.visible&&g!==camera)
 for(const g of hidden)g.visible=false
 const studio=new T.Group()
 const keyLight=new T.DirectionalLight(0xfff0cc,2.1),rim=new T.DirectionalLight(0x66ffcb,2.6)
 keyLight.position.set(6,7,-4);rim.position.set(-5,3,7)
 const grid=new T.GridHelper(40,80,0x127054,0x0d3935)
 grid.position.y=-.51
 studio.add(root,keyLight,rim,new T.HemisphereLight(0xf0fffd,0x8cadbd,1.3),grid)
 scene.add(studio)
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
 const spec=el('div',page);spec.className='rm-record'
 el('small',spec,'B / 02   ·   '+(it?'SCHEDA DI RIFERIMENTO':'REFERENCE SPEC'))
 el('strong',spec,doc.edition)
 el('span',spec,doc.engine+'   /   '+doc.cc+' cm³')
 const links=el('div',spec)
 for(const [text,href] of [[it?'Costruttore':'Manufacturer',doc.source],[it?'Ricambi':'Parts',doc.catalog]]){
  if(!href)continue
  const link=el('a',links,text+' ↗');link.href=href;link.target='_blank';link.rel='noopener noreferrer'
 }
 const controls=el('div',page);controls.className='rm-slice'
 const readout=el('label',controls)
 const value=el('b',readout)
 const amount=el('input',readout)
 amount.type='range';amount.min='0';amount.max='100';amount.value='100'
 amount.setAttribute('aria-label',it?'Apertura esploso':'Exploded view')
 const select=el('select',controls)
 select.setAttribute('aria-label',it?'Componente 3D':'3D part')
 el('option',select,it?'Modello completo':'Whole model').value='-1'
 for(const [i,p] of parts.entries()){
  const entry=el('option',select,String(i+1).padStart(3,'0')+'   /   '+p.name)
  entry.value=String(i)
 }
 const detail=el('small',controls)
 const note=el('div',page);note.className='rm-game-kit'
 const cylinders=doc.cylinders+2*build.tune
 el('b',note,'CM   /   '+(cylinders>=8?'V':'I')+cylinders+'   ·   KIT 0'+build.tune)
 el('span',note,it?'Simulazione di gioco':'Game simulation')
 const outline=new T.Box3Helper(bounds,0x56ffc3)
 studio.add(outline)
 function renderSelection(){
  if(selected<0)solo=false
  if(selected>=0)motor=selected>=motorStart
  select.value=String(selected)
  for(const [i,{mesh}] of parts.entries())mesh.visible=solo?i===selected:!motor||i>=motorStart
  outline.visible=selected>=0&&!solo
  const part=selected>=0?parts[selected]:null
  const faces=part&&Math.floor((part.mesh.geometry.index?.count??part.mesh.geometry.attributes.position.count)/3)
  detail.textContent=part?String(faces)+' △   /   '+(it?'Componente visivo':'Visual part')
   :motor?(it?'Motore dimostrativo':'Engine cutaway')+'  ·  '+(parts.length-motorStart)
   :motorStart+' '+(it?'mesh auto · trascina per ruotare':'car meshes · drag to orbit')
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
 select.onchange=()=>pick(Number(select.value))
 amount.oninput=()=>spread(Number(amount.value)/100)
 w.actions=[{label:'←',run:()=>next(-1)},{label:'→',run:()=>next(1)},
  {label:it?'Isola':'Isolate',run:isolate},{label:it?'Motore':'Engine',run:motorView},
  {label:it?'Intera':'Reset',run:()=>{motor=false;pick(-1);spread(target>.5?0:1)}},{label:back,run:close}]
 renderSelection()
 let drag:{id:number,x:number,y:number,distance:number}|undefined
 surface.onpointerdown=e=>{
  if(drag)return
  surface.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0}
 }
 surface.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.distance+=Math.hypot(dx,dy);rot+=dx*.009;elevation=clamp(elevation+dy*.008,-1.47,1.47)
  drag.x=e.clientX;drag.y=e.clientY
 }
 surface.onpointercancel=()=>{drag=undefined}
 surface.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const distance=drag.distance;drag=undefined
  if(distance>5)return
  const rect=surface.getBoundingClientRect()
  ndc.set((e.clientX-rect.left)*2/rect.width-1,1-2*(e.clientY-rect.top)/rect.height)
  ray.setFromCamera(ndc,camera)
  const hit=ray.intersectObjects(choices.filter((m,i)=>m.visible&&(i<motorStart||factor>0)),false)[0]
  pick(hit?choices.indexOf(hit.object as T.Mesh):-1)
 }
 surface.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0015),.18,3)}
 const zoomer=el('div',page);zoomer.className='rm-magnify'
 for(const dir of [-1,1]){
  const b=el('button',zoomer,dir===-1?'+':'−')
  b.type='button';b.onclick=()=>{zoom=clamp(zoom*Math.exp(dir*.28),.18,3)}
 }
 function key(e:KeyboardEvent){
  if(e.key==='Escape'||e.code==='KeyX')close()
  else if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
  else if(e.key==='ArrowRight')next(1)
  else if(e.key==='ArrowLeft')next(-1)
  else if(e.key==='ArrowUp')spread(target+.1)
  else if(e.key==='ArrowDown')spread(target-.1)
  else return
  e.preventDefault();e.stopImmediatePropagation()
 }
 function tick(dt:number){
  factor=w.reduced?target:T.MathUtils.damp(factor,target,6,dt)
  if(Math.abs(target-factor)<.001)factor=target
  data.spread(factor)
  value.textContent=(it?'Esploso ':'Explode ')+Math.round(factor*100)+'%'
  const aspect=clamp(camera.aspect,.3,3)
  const phone=aspect<.97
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
  camera.fov=2*Math.atan(Math.max(.45,.46/aspect))*180/PI
  camera.updateProjectionMatrix()
  camera.position.set(Math.sin(rot)*Math.cos(elevation),Math.sin(elevation),-Math.cos(rot)*Math.cos(elevation)).multiplyScalar(radius*zoom).add(focus)
  camera.lookAt(focus);camera.updateMatrixWorld()
 }
 function dispose(){
  page.remove()
  if(ui)delete ui.dataset.inspect
  studio.removeFromParent();data.dispose()
  outline.dispose();grid.dispose()
  for(const g of hidden)g.visible=true
  scene.fog=old.fog;scene.background=old.bg
  camera.position.copy(old.pos);camera.quaternion.copy(old.q);camera.fov=old.fov;camera.near=old.near;camera.updateProjectionMatrix()
 }
 tick(0)
 return {tick,key,dispose}
}
