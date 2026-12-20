import {chapterDub} from './dub-cast'
import * as T from 'three'
import type {World,Level,Frame} from './api'
import {theatreFront,theatreDoors} from './bari-map'
import {theatrePlaza} from './theatre-plaza'
import {theatreHall,paintShell} from './theatre-hall'
import {foyer} from './theatre-foyer'
import {theatreAudience} from './theatre-audience'
import {paintAudience} from './theatre-sitters'
import {aperture,contacts,gateClock,thresholdPull} from './theatre-portal.ts'
import {theatreVisions} from './theatre-visions'
import {theatrePlayers} from './theatre-players'
import {theatreScore} from './theatre-score'
import {theatreFoley} from './theatre-foley'
import {theatreFragments} from './theatre-fragments'
import {guide} from './theatre-guide'
import {theatreCamera} from './theatre-camera'
import {bearing} from './foley'
import {theatreCues,articulation} from './theatre-cues.ts'
import {theatreCaptions} from './theatre-captions'
import {duel} from './theatre-battle'
import {earned,guardians} from './theatre-trial'
import {theatreHud} from './theatre-hud'
import {theatreCopy} from './theatre-copy'
import {theatreAward} from '../awards-game'
import text from './theatre-text.json' with {type:'json'}
import {performanceState,duration,searchAid,frieze,type Phase} from './theatre-state.ts'
import {annex,areaAt,floor,interior,reach,fragments,type Point} from './theatre-map.ts'

const tau=2*Math.PI
const threshold={x:0,y:0,z:9}
const centre={x:0,y:0,z:0}
const seat={x:.53,y:0,z:.48}
const doorway={x:0,y:0,z:32.7}
const ease=T.MathUtils.smoothstep

function ticket(scene:T.Scene){
 const paper=document.createElement('canvas')
 paper.width=768;paper.height=320
 const ctx=paper.getContext('2d')!
 ctx.fillStyle='#ffedcd';ctx.fillRect(0,0,768,320)
 ctx.strokeStyle='#87222c';ctx.lineWidth=4;ctx.strokeRect(16,16,736,288)
 ctx.fillStyle='#661a27';ctx.font='italic 64px Georgia';ctx.fillText('DOMAIN',53,119)
 ctx.font='44px monospace';ctx.fillText('IX    /    23',54,211)
 ctx.font='28px monospace';ctx.fillText('BARI · XII 2026',54,265)
 ctx.beginPath();ctx.setLineDash([6,9]);ctx.moveTo(420,16);ctx.lineTo(420,304);ctx.stroke()
 for(let i=0;i<23;i++){
  const a=i/23*tau
  ctx.beginPath();ctx.arc(582+104*Math.sin(a),160-104*Math.cos(a),8,0,tau);ctx.fill()
 }
 ctx.font='76px Georgia';ctx.fillText('23',544,181)
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
 const stub=new T.Mesh(new T.BoxGeometry(.61,.255,.008),new T.MeshStandardMaterial({map,roughness:.88}))
 stub.position.set(0,1.55,32.13);scene.add(stub);return stub
}
export function create(w:World,resume?:unknown):Level{
 const {scene,pos,high}=w
 const copy=theatreCopy(w.lang??'en')
 const localCues=theatreCues(chapterDub(9,w.lang??'en')?.lines)
 const originalCues=theatreCues(chapterDub(9,'it')?.lines)
 // The recording and the local speech service can settle after the scene opens.
 const cueAt=(phase:Phase,at:number)=>(w.audio?.italianCast?.()?originalCues:localCues)(phase,at)
 const pace=(p:Phase,age:number)=>cueAt(p,age)?.pace??1
 const game=performanceState(resume,pace),s=game.state,score=theatreScore(w.audio,w)
 let wardens=guardians(s.found.size,resume),fight:ReturnType<typeof duel>|undefined
 const prior=(resume as {activeGuardian?:{id:number;phase:number}})?.activeGuardian
 let activeGuardian=prior?.id===wardens&&Number.isInteger(prior.phase)?prior:undefined
 const pending=()=>(s.phase==='resolve'||s.phase==='search')&&wardens<earned(s.found.size)
 const foley=theatreFoley(w)
 const overlay=theatreHud(w,s,copy)
 const shell=w.ui?.parentElement
 const outside=new T.Group(),inside=new T.Group()
 const morning={value:0}
 const view=new T.Frustum(),projection=new T.Matrix4()
 const sun=new T.DirectionalLight(0xffdfb5,2.1)
 sun.position.set(-6,13,7)
 const sky=new T.HemisphereLight(0xffecd4,0xab7b6f,1.44)
 const spill=new T.PointLight(0xffcf95,74,25,1.55)
 spill.position.set(-2,8,-9)
 const entrance=new T.Group()
 const openDoors=theatreDoors(entrance,high)
 scene.add(outside,inside,entrance,sky,sun,spill)
 const skyColor=new T.Color(0x967081),night=new T.Color(0x150d16)
 const footlights=spill.color.clone(),thresholdLight=new T.Color(0x7adfff)
 const stageMark=spill.position.clone(),doorLight=new T.Vector3(0,1.78,8.62)
 let aftermath=false
 const stub=ticket(scene)
 let hall:ReturnType<typeof theatreHall>,lobby:ReturnType<typeof foyer>
 let crowd:ReturnType<typeof theatreAudience>,players:ReturnType<typeof theatrePlayers>
 let visions:ReturnType<typeof theatreVisions>,shards:ReturnType<typeof theatreFragments>
 let last:Phase|undefined,insert=0,insertAge=1,savedAt=0,breath=0,audienceTime=0
 let active=false,won=false,stepX=0,stepZ=0,lastAge=0,near=0
 // While playing, keep one wall/audio pair. The browser may deliver an
 // interruption many seconds after the final audible sample.
 const audioClock=w.audio?.ctx
 let frameAt=0,sampleAt=-1
 function markClock(now:number){
  frameAt=now
  sampleAt=audioClock?.state==='running'?audioClock.currentTime:-1
 }
 let speed=3.4
 const pose=()=>({x:pos.x,y:pos.y,z:pos.z,yaw:w.yaw,pitch:w.pitch})
 const put=(p:Point,yaw=0,pitch=0)=>{pos.set(p.x,p.y,p.z);w.yaw=yaw;w.pitch=pitch;stepX=stepZ=0}
 put(s.pose,s.pose.yaw,s.pose.pitch)
 function save(){
  if(s.phase!=='tour')w.checkpoint({...game.snapshot(pose()),wardens,activeGuardian})
 }
 function openingGroup(fn:()=>void){
  const n=scene.children.length
  fn()
  for(const item of scene.children.slice(n))inside.add(item)
 }
 function* opening(){
  theatreFront(outside,high,morning)
  theatrePlaza(outside,high,morning)
  yield
  yield* paintShell(high)
  openingGroup(()=>{hall=theatreHall(scene,high)});yield
  openingGroup(()=>{lobby=foyer(scene,high)});yield
  const portraits=yield* paintAudience(high)
  openingGroup(()=>{crowd=theatreAudience(scene,high,w.reduced,portraits)});yield
  openingGroup(()=>{players=theatrePlayers(scene,high,w.reduced)});yield
  openingGroup(()=>{visions=theatreVisions(scene,high,w.reduced)});yield
  openingGroup(()=>{shards=theatreFragments(scene,high,copy,w.lang??'en')})
  render(s.age/1000)
  if(inside.visible)perform(s.age/1000)
 }
 function render(age:number){
  const {phase:p}=s
  const cue=cueAt(p,age)
  const voice=cue?.speaker==='maskLeft'||cue?.speaker==='maskRight'?
   w.audio?.linePower?.(cue.key)??articulation(cue,age):0
  w.cinematic=!!duration[p]||p==='stand'||p==='won'||p==='lost'
  if(w.cinematic)theatreCamera(w,p,age,cue)
  const closeup=p==='prologue'&&age>=4.64&&!w.reduced
  const street=p==='arrival'||p==='ticket'||closeup||p==='tour'&&(pos.z>=31.96||Math.abs(pos.x)>21.3||pos.z< -39)
  const approach=p==='tour'?1-ease(Math.hypot(pos.x,pos.z-31.42),1.85,4):0
  entrance.visible=street||p==='tour'||p==='foyer'||p==='search'||p==='montage'
  openDoors(approach)
  outside.visible=street||approach>0
  inside.visible=!street||approach>0
  w.eye=1.64+(street?.31*(1-ease(pos.z,34,36))*ease(pos.z,31.9,32.8)*(1-ease(Math.abs(pos.x),9,11)):0)
  stub.visible=closeup||p==='ticket';stub.rotation.z=.046*Math.sin(age*.91)
  const daylight=p==='resolve'?ease(age,3.8,11):p==='won'||p==='tour'?1:0
  morning.value=daylight
  const dim=p==='prologue'&&!closeup?.38:p==='lost'?.03:p==='search'?.84:1
  const blend=street?1-approach:0
  sky.intensity=T.MathUtils.lerp(1.55+daylight*.64,1.26+daylight*.5,blend)*dim
  sun.intensity=T.MathUtils.lerp(1.17+daylight*1.1,1.68+daylight*.54,blend)*dim
  const pull=p==='incident'?thresholdPull(age):0
  spill.position.lerpVectors(stageMark,doorLight,pull)
  spill.color.lerpColors(footlights,thresholdLight,pull)
  spill.intensity=(1-blend)*(80-74*pull)*dim
  scene.background=street?skyColor:night
  if(!inside.visible)return
  const time=w.reduced?0:breath
  hall(time,daylight,aperture(p,age),w.reduced?0:gateClock(p,age,s.remaining));lobby(time)
  visions(p,age,s.found,insert,Math.min(1,insertAge/.62),s.remaining,cue,voice)
 }
 // The free camera is updated after tick. Use this frame's view for both
 // the inscriptions, audience and orchestra, including the first frame after a cut.
 function perform(age:number,frustum?:T.Frustum){
  const p=s.phase,empty=p==='tour'&&s.empty
  shards(fight?'duel':p,age,s.found,w.reduced)
  const cue=cueAt(p,age)
  const voice=cue&&cue.speaker!=='maskLeft'&&cue.speaker!=='maskRight'?
   w.audio?.linePower?.(cue.key)??articulation(cue,age):0
  const timbre=cue&&voice>.025&&!w.reduced?w.audio?.lineTimbre?.(cue.key):0
  crowd(p,age,empty,audienceTime,cue?.speaker==='stalls'?voice:0,frustum,w.mild,aftermath,gateClock(p,age,s.remaining),timbre)
  const music=p==='concert'?age:p==='seat'||p==='foyer'?0:p==='resolve'?Math.max(0,age-8):15
  players(music,p,age,!empty,cue,voice,frustum,timbre,w.camera.position)
 }
 function move(f:Frame){
  const n=Math.max(1,Math.hypot(f.right,f.forward))
  const factor=1-Math.exp(-f.dt*17)
  speed=T.MathUtils.damp(speed,s.auto||f.run?6.7:3.4,10,f.dt)
  stepX+=(f.right/n-stepX)*factor;stepZ+=(f.forward/n-stepZ)*factor
  if(Math.hypot(stepX,stepZ)<.008)return
  const steps=Math.max(1,Math.ceil(f.dt*6.7/.074))
  const frame={...f,right:stepX,forward:stepZ,dt:f.dt/steps,run:s.auto||f.run}
  const walk=(x:number,z:number)=>{
   if(s.phase!=='tour'&&!interior(x,z))return false
   if(s.phase==='search'&&Math.hypot(x,z-9)<.58&&pos.y<1)return false
   return floor(x,z,pos.y)!==undefined
  }
  for(let i=0;i<steps;i++){
   if(!w.move(frame,walk,speed,speed))break
   pos.y=floor(pos.x,pos.z,pos.y)!
  }
 }
 const dialogue=theatreCaptions(w,copy.lines)
 let hint:ReturnType<typeof guide>,nextHint=0
 function direction(age:number){
  if(!s.hints||near||s.warned)return
  if(!hint||age>=nextHint||s.found.has(hint.id)||Math.hypot(pos.x-hint.point.x,pos.z-hint.point.z)<.33){
   hint=guide(pos,s.found)
   nextHint=age+.2
  }
  if(hint)return w.yaw-Math.atan2(pos.x-hint.point.x,pos.z-hint.point.z)
 }
 // Keep queued trophy sounds and banners out of the final voice take too.
 const quiet=(p?:Phase)=>p==='concert'||p==='resolve'
 function transition(){
  const p=s.phase,old=last
  if(old===p)return
  last=p;lastAge=0;near=0;hint=undefined
  stepX=stepZ=0;speed=3.4
  dialogue.clear();w.actions=undefined
  shell?.classList.toggle('ix-concert',p==='concert')
  if(quiet(p)!==quiet(old))window.dispatchEvent(new CustomEvent('cm:concert',{detail:quiet(p)}))
  shell?.classList.toggle('ix-stand',p==='stand')
  const tour=()=>{aftermath=true;game.tour();put({x:0,y:0,z:10});transition()}
  if(p==='ticket')put(doorway)
  if(p==='foyer'&&old)put({x:0,y:0,z:29.9})
  if(p==='centre'&&old)put({x:.67,y:0,z:1.55})
  if(p==='search'&&old){
   put({x:0,y:0,z:1.65},0,-.17)
   insert=0;insertAge=1
  }
  if(p==='lost'||p==='won'){
   if(p==='lost')w.sound('pulse')
   w.actions=[
    p==='won'?{label:copy.continue,run:w.done}:{label:copy.retry,run:()=>{game.retry();wardens=0;activeGuardian=undefined;transition()}},
    {label:copy.tour,run:tour},{label:copy.return,run:()=>w.exit?.()}
   ]
  }
  save()
  // A loaded snapshot is not a live action. Retry and tour must never
  // award a skipped concert or mark a chapter complete on entry.
  if(!old||p==='tour')return
  const reveal=p==='won'?frieze(text.it.graffiti,s.found):''
  theatreAward(s,p==='stand'&&old==='concert'&&s.concertComplete,reveal)
  if(p==='won'&&!won){won=true;w.finishChapter?.()}
 }
 function hud(age:number){
  let target:number|undefined
  shell?.classList.toggle('ix-reading',s.phase==='search'&&near!==0)
  const area=areaAt(pos)
  const label=Math.abs(pos.x)>annex.door&&Math.abs(pos.z)<annex.side&&pos.y<=0
    ?pos.x<0?copy.resonance:copy.office
    :copy.areas[area]
  switch(s.phase){
   case 'ticket':w.hud(copy.title,'',copy.ticket);break
   case 'foyer':
    w.hud(copy.enter,label,copy.seat)
    break
   case 'stand':w.hud('','',copy.alarm);break
   case 'centre':w.hud(copy.centre,'',reach(pos,centre,1.04)?copy.alarm:'');break
   case 'search':{
    const at=!near&&reach(pos,threshold,1.55)
    if(!at)s.warned=false
    target=direction(age)
    const next=hint?.id
    const detail=s.warned?copy.threshold:near?copy.graffiti[near-1]:at?copy.approach:
      s.hints&&next&&next!==area+1?'→ '+copy.areas[next-1]:copy.search
    w.hud(label,detail,near?copy.take:at?s.warned?copy.leave:copy.approach:'')
    break
   }
   case 'tour':
    w.hud(copy.tour,pos.z>=31.96||Math.abs(pos.x)>21.3||pos.z< -39?copy.title:label,s.empty?copy.full:copy.empty)
    break
   case 'lost':w.hud(copy.lost);break
   default:w.hud('')
  }
  overlay.update(target)
 }
 function readable(){
  const aid=s.hints?searchAid(s.remaining,s.lastFind,23-s.found.size):0
  return fragments.findIndex((q,i)=>!s.found.has(i+1)&&reach(pos,q,1.48+.38*aid))+1
 }
 function challenge(){
  game.pause();score.pause();foley.pause();dialogue.clear()
  stepX=stepZ=0;near=0;save()
  if(wardens===7)outside.visible=inside.visible=entrance.visible=stub.visible=false
  fight=duel(w,wardens,activeGuardian?.id===wardens?activeGuardian.phase:0,phase=>{
   activeGuardian={id:wardens,phase};save()
  })
 }
 function tick(f:Frame){
  const now=f.now??performance.now()
  markClock(now)
  const p=s.phase
  if(fight){
   if(fight.tick(f)){
    fight.dispose();fight=undefined;activeGuardian=undefined;wardens++
    game.resume(now);save();transition();render(s.age*.001);hud(s.age*.001)
   }
   return
  }
  if(pending()){challenge();return}
  if(!last){
   transition()
   if(p==='search'&&f.pressed)near=readable()
  }
  breath+=f.dt
  // The conductor holds a cue while the player stands up. Only the later
  // anomaly stops the audience, even if the player waits in the aisle.
  if(p!=='montage'&&p!=='search'&&p!=='lost'&&(p!=='incident'||s.age<33000))audienceTime+=f.dt
  const pressed=f.pressed&&!f.skip
  // Act on the prompt that was shown, then resolve the next prompt after
  // walking. A pickup near the threshold must cancel its earlier warning.
  const found=game.advance(now,f.skip,pressed?near:0,f.pressedAt)??0
  if(found&&pending()){
   if(s.phase==='search')theatreAward(s)
   insert=found;insertAge=0;overlay.insert(found);overlay.update()
   challenge();return
  }
  if(p===s.phase&&pressed&&!found){
   if(p==='tour')s.empty=!s.empty
   else if(p==='ticket'||p==='foyer'||p==='stand'||p==='centre'&&reach(pos,centre,1.04)||p==='search'&&reach(pos,threshold,1.55))game.action()
  }
  if(s.phase===p&&(p==='tour'||p==='search'||p==='centre'||p==='foyer')){
   move(f)
   if(p==='foyer'&&reach(pos,seat,.59))game.action()
  }
  transition()
  const age=s.age*.001
  if(s.phase==='search'){
   near=readable()
   const area=areaAt(pos)
   if(!s.seen.has(area+1)&&reach(pos,fragments[area],2.65)){
    s.seen.add(area+1)
    theatreAward(s)
    if(s.hints&&!found)w.sound('chime',bearing(fragments[area].x-pos.x,fragments[area].z-pos.z,w.yaw))
   }
  }
  if(found){
   if(s.phase==='search')theatreAward(s)
   insert=found;insertAge=0
   overlay.insert(found);save()
  }else if(insert){insertAge+=Math.max(0,age-lastAge);if(insertAge>=.62)insert=0}
  if(s.phase==='incident'){
   // A restored checkpoint must not replay old impacts together.
   const crossed=(at:number)=>lastAge<at&&age>=at&&age-at<.42
   if(crossed(contacts[1]-.85))w.sound('rush')
   if(crossed(7.36))w.sound('pulse')
  }
  foley.tick(s.phase,age)
  lastAge=age
  dialogue.speak(cueAt(s.phase,age),age);hud(age);render(age)
  score.tick(s.phase,age,s.remaining,s.found.size,found,pace(s.phase,age))
  if(now-savedAt>=5000){save();savedAt=now}
 }
 return {
  opening:opening(),tick,programme:overlay.programme,
  beforeRender(){
   if(!inside.visible)return
   const camera=w.camera
   camera.updateMatrixWorld()
   view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   perform(s.age*.001,view)
  },
  resume(now){
   active=true
   if(fight||pending())return
   game.resume(now);markClock(now)
   // The mixer is live at resume. Waiting for the first 3D frame here can
   // lose the remaining transient on a slow GPU or a cold save restore.
   const age=s.age*.001
   foley.tick(s.phase,age)
   score.tick(s.phase,age,s.remaining,s.found.size,0,pace(s.phase,age))
  },
  pause(){
   if(!active)return
   if(fight||pending()){active=false;fight?.pause();save();return}
   const now=performance.now()
   const stoppedAt=audioClock&&sampleAt>=0&&audioClock.state!=='running'
    ?frameAt+1000*Math.max(0,audioClock.currentTime-sampleAt):now
   active=false;game.advance(Math.min(now,stoppedAt));game.pause()
   if(last&&s.phase!==last)transition()
   stepX=stepZ=0;speed=3.4;save();score.pause();foley.pause()
  },
  dispose(){
   if(quiet(last))window.dispatchEvent(new CustomEvent('cm:concert',{detail:false}))
   fight?.dispose();score.dispose();foley.dispose();overlay.dispose()
   shell?.classList.remove('ix-concert','ix-stand','ix-reading')
  }
 }
}
