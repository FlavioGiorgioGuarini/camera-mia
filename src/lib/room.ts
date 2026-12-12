import {follow} from './look'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base,gear,vision} from './catalog'
import {makeStudio} from './studio'
import {pad} from './audio'
export async function createRoom(dialog:HTMLDialogElement,t:Record<string,string>,open:(id:string)=>void){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let lite=innerWidth<800,pixel=1,busy=false,lost=false
 const element=document.createElement('canvas')
 const context=element.getContext('webgl2',{antialias:!lite,powerPreference:'high-performance'})
 if(!context)throw new Error(t.error)
 const r=new T.WebGLRenderer({canvas:element,context}),s=new T.Scene(),c=new T.PerspectiveCamera(56,1,.012,16)
 const el=r.domElement,host=dialog.querySelector<HTMLElement>('#world')!,tags=dialog.querySelector<HTMLElement>('#tags')!,buttons=dialog.querySelector<HTMLElement>('#controls')!
 const loader=new GLTFLoader()
 async function model(low:boolean){
  const scan=(await loader.loadAsync(base+'models/'+(low?'room':'fine')+'.glb')).scene
  scan.traverse(o=>{if(o instanceof T.Mesh){o.material.side=T.DoubleSide;o.material.roughness=.92;o.material.metalness=0}})
  return scan
 }
 let scan=await model(lite);s.add(scan)
 const {targets,act,tick,preview}=await makeStudio(s,lite,reduced)
 host.append(el);s.background=new T.Color(0x282534)
 const status=document.createElement('span');status.id='tip';status.role='status';dialog.append(status)
 let timer=0
 function note(text:string){clearTimeout(timer);status.textContent=text;timer=window.setTimeout(()=>status.textContent='',4500)}
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z),goal=v(.2,.52,0),look=v(1.63,.24,0),aim=look.clone()
 let free=false,mode='home',yaw=0,pitch=0,selected='',speed=1
 const keys=new Set<string>(),ray=new T.Raycaster()
 function where(id:string){return targets[id].getWorldPosition(new T.Vector3())}
 const dist:Record<string,number>={ring:.16,tape:.26,volt:.58,push:.65,phone:.33,mac:.65,monitor:.89,mic:.87,buds:.28,mouse:.29,ath:.4,aiaiai:.4,key:.64,adam:.67,logo:.57}
 function focus(id:string){
  selected=id;free=false;mode=id;resetSensors()
  const p=where(id);if(id==='mic')p.add(v(0,.52,-.194))
  if(id==='desk'||id==='lamp'){home();if(id==='desk')look.y=0;return}
  if(id==='mirror')goal.set(-.84,.045,-.64)
  else if(id==='bag')goal.set(-.29,.19,-.99)
  else if(id==='bed')goal.set(.23,.71,.44)
  else if(id==='sponsor'||id==='rack')goal.set(.81,.21,1.12)
  else {let d=(dist[id]||.6)*(c.aspect<1?1.18:1)
   goal.copy(p).add(v(-d*.84,d*(['push','volt','key','mouse','phone'].includes(id)?.96:.38),-.13*d))
  }
  look.copy(p);syncControls()
 }
 function home(){
  free=false;selected='';mode='home';resetSensors();goal.set(c.aspect<1?-.012:.27,.53,-.093);look.set(1.6,.245,0);syncControls()
 }
 function setFree(){
  if(!free){let dir=c.getWorldDirection(v(0,0,0));yaw=Math.atan2(dir.z,dir.x);pitch=Math.asin(dir.y);goal.copy(c.position);free=true;mode='free';selected='';syncControls()}
 }
 function button(title:string,fn:()=>void){let b=document.createElement('button');b.textContent=title;b.onclick=fn;buttons.append(b);return b}
 const homeBtn=button('⌂',home);homeBtn.setAttribute('aria-label',t.home)
 const walk=button(t.free,()=>{if(free)home();else{setFree();note(t.drag)}})
 const route=['home','mac','push','ring','tape','logo','bag','mirror']
 const scroll=document.createElement('div');scroll.id='scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label',t.guide);dialog.append(scroll)
 for(let id of route){const b=document.createElement('button');b.textContent=id==='home'?t.home:t[gear[id]]||gear[id];b.onclick=()=>id==='home'?tourStep(0):open(id);scroll.append(b)}
 function tourStep(i:number){const id=route[i];if(i===0)home();else focus(id);mode='guide';syncControls()}
 scroll.onscroll=()=>{if(mode==='guide')tourStep(Math.min(route.length-1,Math.round(scroll.scrollTop/scroll.clientHeight)))}
 const tour=button(t.guide,()=>{if(mode==='guide')home();else{tourStep(0);scroll.scrollTop=0;scroll.focus();note(t.guideStart+' ↓')}})
 const level=button(lite?t.light:t.fine,async()=>{
  if(busy)return;busy=true;level.disabled=true
  try{const next=await model(!lite);s.remove(scan);scan.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});scan=next;s.add(scan)
   lite=!lite;level.textContent=lite?t.light:t.fine;resize()
  }catch{note(t.error)}finally{busy=false;level.disabled=false}
 })
 const settings=button('⚙',()=>open('settings'));settings.setAttribute('aria-label',t.settings)
 const dpad=document.createElement('div');dpad.id='dpad';dialog.append(dpad)
 for(const [k,l] of [['w','↑'],['a','←'],['s','↓'],['d','→']]){
  const b=document.createElement('button');b.textContent=l;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(k)};b.onlostpointercapture=()=>keys.delete(k);dpad.append(b)
 }
 function syncControls(){scroll.hidden=mode!=='guide';dpad.hidden=!free;walk.setAttribute('aria-pressed',String(free));tour.setAttribute('aria-pressed',String(mode==='guide'))}
 let sensor=false,last:number[]|null=null
 function orient(e:DeviceOrientationEvent){
  if(!sensor||e.beta===null||e.gamma===null||!free)return
  if(!last)last=[e.gamma,e.beta,yaw,pitch]
  yaw=last[2]+T.MathUtils.clamp((e.gamma-last[0])*.012,-1.2,1.2);pitch=last[3]-T.MathUtils.clamp((e.beta-last[1])*.012,-.86,.86)
 }
 function resetSensors(){last=null;sensor=false;window.removeEventListener('deviceorientation',orient)}
 async function motion(){
  if(sensor){resetSensors();return false}
  try{
   if(!isSecureContext||!window.DeviceOrientationEvent)throw Error()
   const api=DeviceOrientationEvent as unknown as {requestPermission?:()=>Promise<string>}
   if(api.requestPermission&&await api.requestPermission()!=='granted')throw Error()
   setFree();last=null;sensor=true;window.addEventListener('deviceorientation',orient)
   setTimeout(()=>{if(!last&&sensor){resetSensors();note(t.motionFail)}},2300);return true
  }catch{note(t.motionFail);return false}
 }
 const spots=['mac','push','monitor','mic','tape','logo','mirror','sponsor','bag','bed','adam','ring']
 const markers=spots.map(id=>{
  const b=document.createElement('button');b.type='button';b.dataset.id=id;b.title=t[gear[id]]||gear[id];b.setAttribute('aria-label',b.title)
  b.textContent=id==='mirror'?'◈':id==='logo'?'↗':'+'
  b.onclick=()=>choose(id);tags.append(b);return b
 })
 function choose(id:string){if(id==='logo')window.open(vision,'_blank','noopener,noreferrer');else open(id)}
 let touch:{x:number,y:number,px:number,py:number,drag:boolean}|undefined
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);touch={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:false}}
 el.onpointermove=e=>{if(!touch)return
  if(Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>5)touch.drag=true
  if(touch.drag){setFree();const d=follow(e.clientX-touch.px,e.clientY-touch.py,speed);yaw+=d.yaw;pitch=T.MathUtils.clamp(pitch+d.pitch,-1.19,1.19);touch.px=e.clientX;touch.py=e.clientY}
 }
 el.onpointercancel=el.onlostpointercapture=()=>touch=undefined
 el.onpointerup=e=>{
  if(!touch||touch.drag){touch=undefined;return}touch=undefined
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),c)
  const hit=ray.intersectObjects(s.children,true)[0]
  if(!hit)return
  let node:T.Object3D|null=hit.object
  if(node.userData.pad){const n=node.userData.pad;act('push',n);pad(n);window.dispatchEvent(new CustomEvent('cm:pad',{detail:n}));return}
  while(node&&!node.userData.id)node=node.parent
  if(node)choose(node.userData.id)
 }
 const movingKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e']
 dialog.onkeydown=e=>{
  const k=e.key.toLowerCase();if(!movingKeys.includes(k)||mode==='guide')return
  e.preventDefault();setFree();keys.add(k)
 }
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 window.addEventListener('blur',()=>keys.clear())
 let running=false,frame=0,lastTime=0,slow=0
 function resize(){
  c.aspect=innerWidth/innerHeight;c.fov=c.aspect<1?74:55;c.updateProjectionMatrix();pixel=Math.min(lite?1:1.55,devicePixelRatio);r.setPixelRatio(pixel);r.setSize(innerWidth,innerHeight,false)
  if(mode==='home')home()
 }
 const pos=v(0,0,0)
 function draw(now:number){
  if(!running||document.hidden||lost)return
  const gap=now-lastTime,dt=Math.min(.06,gap*.001||.016);lastTime=now
  if(gap>39&&gap<300)slow++;else slow=Math.max(0,slow-1)
  if(slow>16&&pixel>.69){pixel=Math.max(.65,pixel*.82);r.setPixelRatio(pixel);slow=0}
  if(free){
   const key=(a:string,b?:string)=>Number(keys.has(a)||!!b&&keys.has(b))
   const forward=key('w','arrowup')-key('s','arrowdown'),side=key('d')-key('a')
   yaw+=dt*1.6*(key('arrowright')-key('arrowleft'))
   pitch=T.MathUtils.clamp(pitch+dt*(key('e')-key('q')),-1.19,1.19)
   goal.x=T.MathUtils.clamp(goal.x+dt*(Math.cos(yaw)*forward-Math.sin(yaw)*side),-1.64,1.59)
   goal.z=T.MathUtils.clamp(goal.z+dt*(Math.sin(yaw)*forward+Math.cos(yaw)*side),-1.58,1.5)
   if(forward||side)goal.y=T.MathUtils.damp(goal.y,.51,10,dt)
   look.copy(goal).add(v(Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)))
  }
  const alpha=reduced?1:1-Math.exp(-dt*(free?16:6));c.position.lerp(goal,alpha);aim.lerp(look,alpha);c.lookAt(aim);c.updateMatrixWorld()
  const project=(id:string)=>{
   targets[id].getWorldPosition(pos)
   if(id==='mic'){pos.y+=.46;pos.z+=.1}
   return pos.project(c)
  }
  let logo=project('logo');tick(dt,c,logo.z<1&&Math.abs(logo.x)<1&&Math.abs(logo.y)<1)
  let used:number[][]=[]
  markers.forEach((b,i)=>{
   const id=spots[i],p=project(id),x=(p.x*.5+.5)*innerWidth,y=(.5-p.y*.5)*innerHeight
   b.hidden=(mode==='guide')||p.z>1||p.z<0||x<26||x>innerWidth-26||y<85||y>innerHeight-106||used.some(([a,d])=>Math.hypot(x-a,y-d)<56)||(selected!==''&&selected!==id)
   if(!b.hidden){used.push([x,y]);b.style.left=x+'px';b.style.top=(id==='logo'?y+34:y)+'px'}
  })
  r.render(s,c);frame=requestAnimationFrame(draw)
 }
 function pause(){running=false;cancelAnimationFrame(frame);keys.clear();resetSensors()}
 function resume(){if(running||lost||document.hidden||!dialog.open)return;running=true;resize();lastTime=performance.now();frame=requestAnimationFrame(draw)}
 const state=()=>{if(document.hidden||document.querySelector('#computer[open],#game[open]'))pause();else resume()}
 document.addEventListener('visibilitychange',state)
 el.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;pause();note(t.lost)})
 el.addEventListener('webglcontextrestored',()=>{lost=false;state()})
 window.addEventListener('resize',resize);resize();home();c.position.copy(goal);aim.copy(look)
 return {resume,pause,focus,act,preview,motion,calibrate:()=>{last=null},hasMotion:()=>sensor,light:()=>lite,speed:(x:number)=>speed=x,home}
}
