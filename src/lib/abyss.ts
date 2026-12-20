import {sceneFetch} from './crossing/scene-fetch'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './base'
import {loadReaper} from './abyss-reaper'
import {loadRifle} from './abyss-rifle'
import {abyssSea} from './abyss-sea'
import {encounter,reveal,resumeDive} from './abyss-round'
import {harpoonTrigger} from './abyss-trigger'
import {award,syncBossAwards} from './awards-game'
import {archive,encounterEvent,chronicle} from './crossing/journey'
import {metamorphosis} from './abyss-morph'
import {encore} from './crossing/encore'
import type {abyssAudio} from './abyss-audio'
import {abyssWords} from './abyss-words'

const {smoothstep:step,clamp,damp}=T.MathUtils
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
async function ammo(signal:AbortSignal){
 const res=await sceneFetch(base+'abyss/bullet.glb',{signal})
 if(!res.ok)throw Error('Bullet '+res.status)
 const data=await res.arrayBuffer()
 signal.throwIfAborted()
 const {scene}=await new GLTFLoader().parseAsync(data,'')
 const dispose=()=>scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  o.geometry.dispose()
  const mats:T.MeshStandardMaterial[]=Array.isArray(o.material)?o.material:[o.material]
  mats.forEach(m=>{m.map?.dispose();(m.map?.image as ImageBitmap|undefined)?.close?.();m.dispose()})
 })
 if(signal.aborted){dispose();signal.throwIfAborted()}
 signal.addEventListener('abort',dispose,{once:true})
 return scene
}

export async function dive(signal:AbortSignal,light:boolean,reduced:boolean,audio:ReturnType<typeof abyssAudio>){
 const [beast,rifle,bill]=await Promise.all([loadReaper(signal,reduced),loadRifle(signal,light),ammo(signal)])
 signal.throwIfAborted()
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(64,1,.035,104)
 const fog=new T.FogExp2(0x001731,.044),surface=fog.color.clone(),trench=new T.Color(0x010b13)
 scene.fog=fog;scene.background=fog.color
 const water=abyssSea(scene,light,reduced)
 const key=new T.DirectionalLight(0x9fcddd,2.1),rim=new T.DirectionalLight(0x4193ac,3.8)
 key.position.set(-5,9,4);rim.position.set(2,4,-8)
 const flare=new T.PointLight(0xf8ecab,0,9),pulse=new T.PointLight(0xff4821,0,10)
 const lamp=new T.SpotLight(0xc8faff,480,42,.42,.8,1.48)
 scene.add(key,rim,lamp,lamp.target,pulse,eye,beast.root,new T.HemisphereLight(0x89bacc,0x132339,.41))
 eye.add(rifle.root,flare);flare.position.set(.13,-.09,-.95)
 const trail=new T.Mesh(new T.ConeGeometry(.075,1.4,8),new T.MeshBasicMaterial({color:0x9dfff3,transparent:true,opacity:.8,depthWrite:false}))
 // Chamber a round in profile, then fire at most two at once. The meshes
 // and embedded FBX textures are shared, only transforms are independent.
 const chamber=bill.clone()
 chamber.getObjectByName('fire')!.visible=false
 eye.add(chamber)
 trail.rotation.x=Math.PI/2;trail.position.z=-.97;bill.add(trail)
 const rounds=[bill,bill.clone()].map(model=>{
  model.visible=false
  scene.add(model)
  return {model,velocity:v(),flight:0}
 })
 const spray=new T.BufferGeometry(),dots=new Float32Array(3*60)
 const motion=Array.from({length:60},()=>v(Math.random()-.5,Math.random()-.27,Math.random()-.5).multiplyScalar(5))
 spray.setAttribute('position',new T.BufferAttribute(dots,3))
 const fizz=new T.Points(spray,new T.PointsMaterial({color:0xb1ffff,size:.064,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 fizz.frustumCulled=false;scene.add(fizz)
 signal.addEventListener('abort',()=>{
  water.dispose();trail.geometry.dispose();trail.material.dispose();spray.dispose();fizz.material.dispose()
  scene.clear()
 },{once:true})
 const copy=abyssWords(document.documentElement.lang)
 const ui=document.createElement('section')
 ui.id='abyss';ui.tabIndex=-1;ui.dir='ltr'
 function node<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,cls:string,text=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el
 }
 const head=node('div',ui,'ab-scope')
 const name=node('span',head,'','REAPER LEVIATHAN')
 const life=node('i',head,'ab-bar'),hp=node('i',node('div',ui,'ab-vitals','HP'),'ab-bar')
 const depth=node('output',ui,'ab-depth')
 const center=node('div',ui,'ab-focus'),title=node('strong',center,'')
 const hint=node('div',ui,'ab-hint'),aim=node('div',ui,'ab-aim')
 const damage=node('div',ui,'ab-damage')
 const controls=node('div',ui,'ab-controls')
 function button(parent:HTMLElement,label:string,fn:()=>void){
  const b=node('button',parent,'',label);b.type='button';b.onclick=()=>{fn();if(ui.isConnected)ui.focus({preventScroll:true})}
  return b
 }
 const left=button(controls,'‹  A',()=>evade(-1)),right=button(controls,'D  ›',()=>evade(1))
 left.setAttribute('aria-label',copy.move+' A');right.setAttribute('aria-label',copy.move+' D')
 const status=node('div',ui,'ab-status')
 const skip=button(status,copy.skip,()=>game.skip())
 const pause=button(status,'Ⅱ',()=>freeze(true));pause.setAttribute('aria-label',copy.pause)
 const go=button(center,copy.resume,()=>{if(paused)freeze(false);else reset()})
 const back=button(center,copy.back,()=>returnToDeck())
 let visit:ReturnType<typeof resumeDive>['visit'],extra=0,score:ReturnType<typeof encore>|undefined,spines:ReturnType<typeof metamorphosis>|undefined
 let musicAge=0,stamp=0,bus:ReturnType<typeof audio.transform>
 function pauseScore(){score?.pause();stamp=0}
 signal.addEventListener('abort',()=>score?.dispose(),{once:true})
 let game=encounter(reduced),paused=false,returnToDeck=()=>{},last='',
  yaw=0,distance=0,burst=1,crash=false,spent=0,blind=0
 const mouse=new T.Vector2(),focus=v(),nose=v(),hit=v(),cursor=v(),target=v(),start=v()
 const muzzle=v(.045,-.11,-.94),barrel=()=>muzzle
 function impactAt(point:T.Vector3){
  // The sweep vectors are reused by the next round. Keep each burst at
  // its world contact and read it through the current camera during a dodge.
  const contact=point.clone(),relative=v()
  return ()=>relative.copy(contact).applyMatrix4(eye.matrixWorldInverse)
 }
 function reset(){
  trigger.cancel()
  game=encounter(reduced,visit?.cycle,extra);game.skip();spent=0;crash=false;burst=1;blind=0
  yaw=0;last='';mouse.set(0,0);center.hidden=true
  for(const round of rounds){round.flight=0;round.model.visible=false}
 }
 function freeze(value:boolean){
  if(game.status()==='win'||game.status()==='loss')return
  if(paused===value)return
  paused=value;trigger.cancel();blind=0
  if(value)pauseScore()
  audio.pause(value);last=''
  paint()
 }
 function paint(){
  const mode=paused?'pause':game.status()
  if(mode===last)return
  last=mode;ui.dataset.phase=mode
  const intro=mode==='intro',lost=mode==='loss',win=mode==='win'
  center.hidden=mode==='fight'||intro
  skip.hidden=!intro||!!game.data.cut;pause.hidden=win||lost||paused
  head.hidden=hp.parentElement!.hidden=aim.hidden=controls.hidden=mode!=='fight'
  if(!center.hidden){
   title.textContent=paused?copy.pause:win?copy.win:copy.loss
   go.textContent=paused?copy.resume:copy.retry;go.hidden=win
  }
  hint.hidden=!center.hidden
  if(intro)hint.textContent=game.data.form?name.textContent:copy.enter
 }
 function evade(direction:number){
  if(!paused&&game.dodge(direction))audio.sound('evade',direction)
 }
 function point(e:PointerEvent){
  const rect=ui.getBoundingClientRect()
  if(rect.width&&rect.height)mouse.set(clamp(2*(e.clientX-rect.left)/rect.width-1,-1,1),clamp(1-2*(e.clientY-rect.top)/rect.height,-1,1))
 }
 const trigger=harpoonTrigger(ui,signal,()=>!paused&&game.status()==='fight',point,t=>{blind=t})
 ui.onkeydown=e=>{
  if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)freeze(!paused);return}
  if(e.target!==ui||e.altKey||e.ctrlKey||e.metaKey)return
  if(['KeyA','KeyD','Space','KeyE','Enter'].includes(e.code)){
   e.preventDefault();e.stopPropagation()
   if(e.repeat)return
   if(e.code==='KeyA'||e.code==='KeyD')evade(e.code==='KeyA'?-1:1)
   else confirm()
  }
 }
 function confirm(){
  if(paused){freeze(false);return}
  if(game.status()==='intro')game.skip()
  else if(game.status()==='fight')blind=.14
  else if(game.status()==='loss')reset()
  else returnToDeck()
 }
 function steer(dx:number,dy:number){
  if(paused)return
  mouse.x=clamp(mouse.x+dx*1.6,-1,1);mouse.y=clamp(mouse.y+dy*1.6,-1,1)
 }
 function render(r:T.WebGLRenderer,aspect:number,dt:number,keys:Set<string>){
  if(aspect!==eye.aspect){
   eye.aspect=aspect;eye.fov=64+16*(1-step(aspect,.44,1));eye.updateProjectionMatrix()
  }
  if(paused){r.render(scene,eye);return}
  const cue=game.step(dt)
  const {age,over,hull,health,charge,player,locked,red,dash,phase,form,cut,escape,undertow,feint}=game.data,b=game.boss
  if(form>extra){
   extra=form
   name.textContent=['Nautilus','Charybdis','Thalassa'][form-1]
   hint.textContent=name.textContent
   if(visit&&encounterEvent(visit,'fishing:0',form-1))syncBossAwards(chronicle())
   musicAge=stamp=0
   score?.dispose()
   bus=audio.transform()
   score=bus&&encore(bus,'fishing',0,form-1)
   audio.sound(form===1?'sink':'roar')
   for(const round of rounds){round.flight=0;round.model.visible=false}
  }
  if(form){
   if(game.status()!=='loss'){
    score?.tick(game.status()==='win',visit?.cycle)
    if(bus&&bus.ctx.state==='running'&&bus.musicBus.gain.value){
     const now=bus.ctx.currentTime
     if(stamp)musicAge+=Math.max(0,now-stamp)
     stamp=now
    }else{stamp=0;musicAge+=dt}
   }
   spines?.pose(form-1,musicAge-Math.max(0,over-2.4),1-cut/3.65,b.danger)
  }
  const mode=game.status(),playing=mode==='fight',victory=mode==='win'
  if((victory||mode==='loss')&&spent===0){
   spent=1;trigger.cancel();blind=0
   if(!victory)pauseScore()
   if(victory){
    if(visit&&encounterEvent(visit,'fishing:0'))syncBossAwards(chronicle())
    audio.sound('sink');award('abyss.win');if(hull===100)award('abyss.clean')}
  }
  const sinking=victory?step(over,.1,3):0
  const intro=1-step(age,0,reveal)
  const lift=reduced||!cut?0:Math.sin(Math.PI*(1-cut/3.65))
  const descent=step(age,.2,4.4),alarm=(mode==='intro'?b.bite:b.danger)*(1-sinking)
  // Fade the surface out over the descent. The rim and the focused lamp
  // keep the silhouette and hit area readable as the surrounding light dies.
  fog.color.lerpColors(surface,trench,descent)
  fog.density=.044+.004*descent+.004*alarm
  key.intensity=2.1-descent*1.52-.31*alarm
  if(form){
   rim.color.setHex([0x45bcff,0xbf4bfb,0xb7ffe0][form-1])
   fog.density+=.004*step(cut,0,1.4)
  }
  rim.intensity=3.8-descent*1.1+1.4*alarm
  beast.root.position.set(b.x,b.y-8*sinking,b.z-6*sinking)
  const bank=reduced?0:(-.15*b.yaw+.026*Math.sin(age*2.35)+.13*Math.sin(Math.PI*b.injury))*(1-sinking)
  beast.root.rotation.set(.16*intro,b.yaw,bank+(reduced?.26:1.62)*sinking,'YXZ')
  const release=mode==='loss'?1-step(over,.05,1.4):1
  beast.tick(age,b.danger*release,b.bite*release,phase,victory?over:0)
  const shake=reduced?0:red*.12
  const arc=lift*(form===1?-.82:form===2?2.45:-1.84)
  eye.position.set(player+arc+shake*Math.sin(age*87),intro*6+(reduced?0:.08*Math.sin(age*1.6))+shake*Math.cos(age*64)+lift*(form===3?-1.35:.74),lift*1.1)
  nose.copy(beast.root.position);nose.y-=1;nose.z-=1.4
  water.tick(age,descent,alarm,nose,undertow,form)
  const follow=.33+.53*(1-step(aspect,.6,1.1))
  yaw=damp(yaw,Math.atan2(nose.x-player,-nose.z)*follow,5.4,dt)
  eye.rotation.set(-.26*intro-.15*sinking,-yaw,(reduced?0:.016*Math.sin(age*.9))+shake*.36,'YXZ')
  if(lift){
   const aim=Math.atan2(nose.y-eye.position.y,eye.position.z-nose.z)
   eye.rotation.x+=(aim-eye.rotation.x)*lift
   eye.rotation.y+=(-Math.atan2(nose.x-eye.position.x,eye.position.z-nose.z)-eye.rotation.y)*lift
   eye.rotateZ(.056*arc)
  }
  eye.updateMatrixWorld()
  focus.copy(nose).applyMatrix4(eye.matrixWorldInverse)
  audio.follow(focus.x,focus.z,playing||mode==='intro'?alarm:0,age)
  if(cue)audio.sound(cue,cue==='undertow'?focus.x:0)
  if(!crash&&age>=5.2){if(age<reveal)audio.sound('roar');crash=true}
  // Start the beam beyond the barrel. Keep exposure stable at bite range.
  lamp.position.copy(eye.position);lamp.position.z-=1.12
  lamp.intensity=clamp(3.35*eye.position.distanceToSquared(nose),23,545)*step(age,3.25,5.25)
  lamp.target.position.copy(nose)
  const recoil=Math.max(0,1-(.49-charge)*5)
  const loading=!reduced&&mode==='intro'&&!form&&age>reveal-1.68
  rifle.root.visible=playing||loading
  rifle.tick(age,recoil,1-charge/.49)
  chamber.visible=loading
  if(loading){
   const rise=step(age,reveal-1.68,reveal-1.21),seat=step(age,reveal-.68,reveal-.08)
   const size=Math.min(1,aspect*1.35)
   rifle.root.position.y-=.4*(1-rise)
   chamber.position.set(-.205*size*(1-seat)+seat*.055,-.104-.47*(1-rise)-.107*seat,-.58+.14*seat)
   chamber.scale.setScalar((.159-.104*seat)*size)
   chamber.rotation.set(-.08,1.3+1.93*seat,.08*(1-seat),'YXZ')
   chamber.visible=seat<.985
  }
  if(loading){
   flare.position.set(-.12,.025,-.22)
   flare.intensity=.33*step(age,reveal-1.68,reveal-1.22)*(1-step(age,reveal-.68,reveal-.08))
  }else{
   flare.position.set(.13,-.09,-.95)
   flare.intensity=recoil*recoil*.57
  }
  pulse.position.copy(nose);pulse.position.z+=2;pulse.intensity=b.injury*21+alarm*6.4+feint*2.7
  if(playing){
   steer((+keys.has('arrowright')-+keys.has('arrowleft'))*dt,(+keys.has('arrowup')-+keys.has('arrowdown'))*dt)
   if((trigger.held()||blind>0)&&game.shoot()){
    audio.sound('fire',barrel)
    start.copy(muzzle).applyMatrix4(eye.matrixWorld)
    cursor.set(mouse.x,mouse.y,.8).unproject(eye).sub(eye.position).normalize()
    distance=Math.max(2.4,eye.position.distanceTo(nose))
    target.copy(eye.position).addScaledVector(cursor,distance)
    const round=rounds.find(r=>r.flight<=0)!
    round.velocity.subVectors(target,start).normalize()
    round.model.position.copy(start);round.model.lookAt(target)
    round.flight=.65
   }
   blind=Math.max(0,blind-dt)
  }
  for(const round of rounds){
   if(round.flight<=0)continue
   const {model,velocity}=round,shot=model.position
   const delta=dt*43
   // Swept sphere along this frame's path to avoid tunnelling at low FPS.
   focus.subVectors(nose,shot)
   hit.copy(shot).addScaledVector(velocity,clamp(focus.dot(velocity),0,delta))
   const radius=1.77+b.bite*.56
   const gap=hit.distanceTo(nose)
   if(playing&&gap<radius&&game.strike(gap<1.14||b.bite>.55)){
    audio.sound('hit',impactAt(hit));award('abyss.hit');round.flight=0;burst=0
    fizz.position.copy(hit)
   }else{
    round.flight-=dt;shot.addScaledVector(velocity,delta)
    model.scale.setScalar(Math.min(1,.19+(.65-round.flight)*3))
   }
   model.visible=round.flight>0
  }
  fizz.visible=burst<.55
  if(fizz.visible){
   burst+=dt;fizz.material.opacity=1-step(burst,.1,.55)
   motion.forEach((v,i)=>{dots[i*3]=v.x*burst;dots[i*3+1]=v.y*burst;dots[i*3+2]=v.z*burst})
   spray.attributes.position.needsUpdate=true
  }
  if(!victory||over>2.65)paint()
  else if(last!=='sink'){
   last='sink'
   aim.hidden=controls.hidden=hint.hidden=head.hidden=pause.hidden=true
  }
  if(playing){
   life.style.setProperty('--v',String(health/100));hp.style.setProperty('--v',String(hull/100))
   if(hp.parentElement!.firstChild!.nodeValue!=='HP '+hull)hp.parentElement!.firstChild!.nodeValue='HP '+hull
   aim.style.left=(mouse.x+1)*50+'%';aim.style.top=(1-mouse.y)*50+'%'
   aim.classList.toggle('ab-contact',b.injury>.4)
   aim.style.setProperty('--charge',String(1-charge/.49))
   const message=locked?(escape?'⚠  '+copy.evade+(escape<0?'  ← A':'  D →'):form?'✓':'⚠  '+copy.evade):
    b.injury>.56?copy.hit:copy.shoot+'   /   A · D   '+copy.move
   if(hint.textContent!==message)hint.textContent=message
   hint.classList.toggle('ab-alert',locked&&(!form||!!escape))
   if(left.disabled!==(dash>0))left.disabled=right.disabled=dash>0
  }
  damage.style.opacity=String(red*.74)
  const depthLabel='↓  '+Math.round(15+92*step(age,0,5))+' M'
  if(depth.textContent!==depthLabel)depth.textContent=depthLabel
  r.render(scene,eye)
 }
 return {ui,render,confirm,steer,open(exit:()=>void,night=false){
   // Preload can span chapter changes even inside the same journey.
   const entry=resumeDive(archive().run)
   visit=entry.visit
   if(visit?.cycle)spines=metamorphosis(beast.root,reduced,light,signal)
   game=encounter(reduced,visit?.cycle,entry.form)
   game.rejoin()
   surface.setHex(night?0x022033:0x074b61)
   returnToDeck=exit;paint();ui.focus({preventScroll:true})
   // Preload starts while fishing. Install listeners only once the player
   // is in the water. A pointer-up in another tab never reaches this UI.
   const away=()=>freeze(true)
   document.addEventListener('visibilitychange',()=>{if(document.hidden)away()},{signal})
   window.addEventListener('blur',away,{signal})
   window.addEventListener('pagehide',away,{signal})
  },
  cancel(){if(paused||game.status()==='win'||game.status()==='loss')returnToDeck();else freeze(true)}}
}
