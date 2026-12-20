import {award} from '../awards-game'
import {iris} from './cinema-doors'
import {walkIn,walkOut,theatreMount} from './cinema-camera'
import openingBeat from './club-intro.mp3?inline'
import {drumSound} from './club-motor'
import {entrance,approach,screenSeat,watchingScreen,hallShift,gateZ} from './cinema-camera'
import {waltz} from './cinema-waltz'
import {clubSound} from './club-sound'
import {pastClub} from './cinema-save'
import {route,thresholds,encounters,phrasesFor,type DuelFrame} from './cinema-duel'
import {bout} from './cinema-bout'
import {foley} from './cinema-foley'
import {foyer} from './cinema-foyer'
import {ascension} from './ascension'
import {gatePress,gateShot} from './cinema-press'
import {usher} from './cinema-usher'
import * as T from 'three'
import type {Factory,Frame} from './api'
import {festival,filmLength,filmClock,restoredLine,number} from './cinema-films'
import {club,doorZ,lobby,side,theatre} from './cinema-sets'
import {cinemaText,dialogue,cameraViews} from './cinema-i18n'

type Phase='threshold'|'rave'|'stare'|'gate'|'through'|'sighting'|'lobby'|'admit'|'film'|'duel'|'return'|'leave'|'recovered'|'end'
const cleanId=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<festival.length
const clamp=(t:number)=>Math.min(1,Math.max(0,t))
function ease(t:number){const p=clamp(t);return p*p*(3-2*p)}
const {abs,atan2,cos,sin,PI,hypot}=Math

export const create:Factory=(w,resume)=>{
  const {scene,pos,camera,it}=w
  const copy=cinemaText(w.lang,it)
  // Keep the physical door arrows and counters in order in RTL text.
  const ltr=(s:string)=>copy.rtl?'\u2066'+s+'\u2069':s
  const seen=new Set<number>(Array.isArray(resume?.seen)?resume.seen.filter(cleanId):[])
  let {cleared,defeated}=route({...resume,seen:[...seen]})
  let mainFight=false
  const story=dialogue(copy),missing=[0,7,14]
  const found=new Set<number>(Array.isArray(resume?.voices)?
    resume.voices.filter((id:unknown)=>cleanId(id)&&seen.has(id)&&missing.includes(id)):[])
  let safe=found.size===3&&Number.isFinite(resume?.safe)?T.MathUtils.clamp(resume.safe,0,20):0
  let gesture=0,bowAge=2
  const roomName=(i:number)=>copy.films[i][0]
  let phase:Phase='threshold',since=0,room=0,elapsed=0,watched=0,stamp=0,warning=false
  let flight=0,attack=0,alarm=0,blow=0,cooldown=0
  let targetYaw=0,targetPitch=0,stalker=false,noticed=false
  const next=(p:Phase)=>{phase=p;since=0}
  let night:ReturnType<typeof club>|undefined
  const hall=lobby(scene,copy,w.high),roomSet=theatre(scene,w.high,it,w,copy)
  foyer(hall.p,w.high)
  const mechanisms=clubSound(w),motor=drumSound(w)
  function closeClub(){
    if(!night)return
    night.dispose();night=undefined
    mechanisms.dispose();motor.dispose()
  }
  const theatreSound=foley(w.audio),reel=waltz(w.audio)
  const contest=bout(w)
  const [booth,screen,respond]=cameraViews(copy)
  let close=false,angleAge=0,returnZoom=1
  function reverse(){
    close=!close;w.cinematic=close;angleAge=0
    if(close){returnZoom=camera.zoom;camera.zoom=1;camera.updateProjectionMatrix()}
    else if(seated)seat()
    else{camera.zoom=returnZoom;camera.updateProjectionMatrix()}
    w.actions=close?toScreen:toBooth
    w.sound('click',side(room)*.35)
  }
  const toBooth=[{label:booth,run:reverse}],toScreen=[{label:screen,run:reverse}]
  function stageShot(){
    const actor=roomSet.performer,s=side(room)
    // Keep the seat and the user's yaw. Only the cutaway camera moves.
    const tangent=Math.tan(camera.fov*PI/360)
    const pan=w.reduced?0:.19*(1-ease(angleAge/.74))
    const distance=Math.max(1.81/tangent,1.095/(tangent*camera.aspect))+.18+pan
    const yaw=-s*.655,offset=s*.14
    shot(actor.x+distance*sin(yaw)+offset*cos(yaw),actor.y+1.328+pan*.25,
      actor.z+distance*cos(yaw)-offset*sin(yaw),yaw,-.028)
  }
  const shutter=iris(camera)
  const hunter=usher(hall.p,w.high,w)
  const wolf=hunter.body,eye=hunter.eye
  let anatomy:ReturnType<typeof ascension>|undefined
  let press:ReturnType<typeof gatePress>|undefined
  function clearHunt(){
    press?.dispose();press=undefined
    anatomy?.dispose();anatomy=undefined
  }
  const ballistic=new T.Vector3(),victim=new T.Vector3()
  const main=new T.DirectionalLight(0xffe6c6,1.38)
  main.position.set(-5,8,2)
  scene.add(new T.HemisphereLight(0xa6acff,0xd55969,1.25),main)
  const fog=new T.FogExp2(0x0d0915,.042)
  scene.fog=fog
  const lightbox=new T.Mesh(new T.PlaneGeometry(3.21,3.8),new T.MeshBasicMaterial({color:0x9bfff4,fog:false}))
  lightbox.position.set(0,1.84,-91.58);hall.p.add(lightbox)
  function local(which:'club'|'lobby'|'film'){
    w.screening=undefined
    theatreSound?.silence();reel?.silence()
    close=false;w.actions=undefined
    shutter(0);hall.swing(room,0)
    roomSet.p.position.set(0,0,0);roomSet.p.rotation.y=0;roomSet.rear.visible=true
    hall.p.position.z=0;hall.back.visible=true
    if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
    w.beam=which==='lobby'?40:undefined
    if(which!=='club')closeClub()
    hall.p.visible=which==='lobby';roomSet.p.visible=which==='film'
    fog.density=which==='club'?.031:which==='lobby'?.047:.018
  }
  function place(z:number,yaw=0,pitch=0){
    pos.set(0,0,z);w.yaw=yaw;w.pitch=pitch;w.cinematic=false
  }
  function shot(x:number,y:number,z:number,yaw:number,pitch:number){
    w.cinematic=true
    camera.position.set(x,y,z);camera.rotation.set(pitch,yaw,0,'YXZ')
  }
  const projection={fraction:0,subtitle:'',paused:false,accent:0}
  function show(fraction:number,subtitle:string,paused:boolean,accent:number){
    projection.fraction=clamp(fraction);projection.subtitle=subtitle
    projection.paused=paused;projection.accent=accent
    w.screening=projection
  }
  function save(z:number,seconds?:number,round?:number){
    w.checkpoint({cinema:1,cleared,defeated,seen:[...seen],voices:[...found],safe,z,
      ...(round!==undefined?{duel:{room:mainFight?17+defeated:room,round}}:{}),
      ...(seconds!==undefined?{reel:{room,seconds}}:{})})
  }
  // A cut back into the real corridor. Camera and actor always fit between
  // the lateral walls, including the last encounter 7 m from the exit.
  function stalk(frame:DuelFrame,playhead:number){
    const {phase:p,fraction:u,time,expected}=frame
    const n=defeated+1
    const reveal=p==='intro'?ease((u-.11)/.66):1
    const attack=p==='wind'||p==='strike'
    const feint=frame.hesitation&&!w.reduced?.27*sin(PI*ease((u-.24)/.44)):0
    const draw=p==='wind'?ease(u)*(1-feint):p==='strike'?1-ease(u*2.7):0,slash=p==='strike'?u:0
    const blocked=p==='strike'&&frame.success&&expected===0
    const rebound=blocked?sin(PI*ease((u-.46)/.54)):0
    const event=p==='evolve'?gateShot(frame.extra,u,w.reduced,w.mild,w.cycle??0):undefined
    const hit=p==='cut'?1-u:.62*rebound,death=p==='death'||p==='hush'?u:event?.body??0
    const motion=w.reduced?0:w.mild?.42:1
    const drift=(1-reveal)*motion,impact=sin(PI*slash)
    // First the ticket punch, then the chest iris, the claws and finally
    // the teeth of the film reel. Finish at the same playable eyeline.
    const tilt=[0,.85,-.59,-1.06,.32][n]*drift
    const center=doorZ(thresholds[defeated]-1)-3.4
    const distance=Math.max(2.94,2.24/camera.aspect)/Math.tan(camera.fov*PI/360)*(1+.069*(event?.growth??frame.extra))
    const dodge=attack?(frame.response??0)*(p==='strike'?1-ease((u-.42)/.58):1):0
    const x=tilt*1.72+dodge*.96*motion+(event?.pan??0)*2.1
    const framing=[0,.56,.45,.82,.39][n]
    // On a miss he closes the gap, jaws open. Ease out to the exact
    // starting eyeline before the next cue. No rush in reduced motion.
    const rush=p==='miss'?sin(PI*ease(u))**2:0
    const z=center+distance*(1-(1-framing)*drift+.08*death*motion)*(event?.dolly??1)-.28*impact*motion
    const lunge=attack&&frame.weapon==='iris'?.16:.56+.12*n
    wolf.position.set(-expected*.39*draw,0,center-1.6*drift+motion*(impact*lunge-hit*.5+Math.max(0,distance-2.25)*rush))
    wolf.rotation.y=atan2(x-wolf.position.x,z-wolf.position.z)*.76
    hunter.animate(time,0,0,6-4.3*rush*motion,draw,hit?1-hit:1.6)
    hunter.metamorph(n,time,reveal,draw,slash,hit,death,attack?frame:undefined,z-wolf.position.z)
    if(frame.extra){
      press??=gatePress(hall.p,center,w.cycle??0,w.reduced,w.mild)
      press.pose(frame.extra,playhead,event?.growth??frame.extra,attack?-expected:0,draw,impact,death)
      anatomy??=ascension(hunter.spine,'usher',defeated,w.cycle,w.high,w.reduced)
      anatomy.tick(time,event?.growth??frame.extra,draw,impact,hit,death,-expected)
    }
    if(event){
      wolf.position.y+=event.lift
      wolf.position.z+=event.lunge
    }
    eye.visible=false
    const h=1.56+(event?.tilt??0)+([0,.42,2.4,3.98,3.17][n]-1.56)*drift+.78*death*motion
    camera.position.set(x,h,z)
    camera.lookAt(-.31*tilt,1.98+([0,1.87,2.18,2.83,3.16][n]-1.98)*drift-.81*death,center+(wolf.position.z-center)*rush)
    camera.rotateZ(.09*tilt+.031*motion*(hit-expected*impact)+(event?.roll??0))
    hall.lamp.position.set(-1.3,3.98,center+2.35)
    hall.lamp.intensity=25+12*draw+17*hit+4*n+11*rush*motion+33*(event?.spill??0)
    hall.lamp.position.z+=rush*(wolf.position.z-center)
    hall.lamp.color.setHex([0xffcc89,0xe89c70,0xb5c893,0xff744b,0xff5239][n])
  }
  function arrive(z:number,first=false,round=0){
    z=Math.max(z,cleared<17?doorZ(cleared)-1.9:-90.79)
    local('lobby');next('lobby');place(z)
    hall.update(seen);hall.lamp.position.z=z
    hall.lamp.position.set(0,4,z);hall.lamp.intensity=13;hall.lamp.color.setHex(0xffcc89)
    mainFight=cleared===thresholds[defeated]
    if(mainFight){
      next('duel');wolf.visible=true;eye.visible=false
      const id=17+defeated
      const restored=id===20&&round>=encounters[id][1].length&&round<phrasesFor(id,w.cycle).length
      w.music(restored?'':'hunt-'+number(id))
      save(z,undefined,round)
      contest.enter(id,copy.screen+'  '+cleared+' / 17',round,n=>save(z,undefined,n),stalk)
      return
    }
    w.music('cinema')
    if(defeated===4){eye.visible=wolf.visible=false;safe=0;flight=attack=0;save(z);return}
    if(first){
      wolf.position.set(-.82,0,Math.max(-89,z-13))
      if(abs(z-wolf.position.z)<7)wolf.position.z=z+9
      w.say(safe>0?story.shield:copy.noTicket,3)
    }else if(!w.mild&&seen.size>0&&seen.size%4===0){
      wolf.position.set(side(room)*1.13,0,Math.max(-90.7,z-6.1))
    }else if(abs(wolf.position.z-z)<4.2){
      wolf.position.z=z< -8?z+6:z-6
    }
    wolf.visible=safe<=0;eye.visible=false;attack=0;alarm=0;blow=w.mild?.95:.53;cooldown=w.mild?3.5:Math.max(.05,1.1-.1*seen.size)
    flight=0;hunter.animate(0,0,0,13,0,1.6)
    hunter.metamorph(defeated,0,1,0,0,0,0)
    save(z)
    if(!first&&!cleared&&z===.1){
      next('sighting');w.cinematic=true
      w.hud(contest.usher,copy.noTicket)
      w.sound('growl')
    }
  }
  let seated=false,aspect=0
  function seat(reprise=false){
    aspect=camera.aspect
    const {distance,pitch,zoom}=screenSeat(aspect,camera.fov,w.eye)
    if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
    if(reprise)shot(0,w.eye,distance-5.11,0,pitch)
    else{
      // Do not steal a deliberate look or move when the phone turns.
      if(!seated)place(distance-5.11,0,pitch)
      else{
        const offset=w.pitch-atan2(3.19-w.eye,pos.z+5.11)
        pos.z=distance-5.11
        w.pitch=T.MathUtils.clamp(pitch+offset,-1.35,1.35)
      }
      seated=true
    }
  }
  let start={x:0,z:0,pitch:0,yaw:0},hinges=false,latched=false,unmasked=false
  function join(){
    const anchor=theatreMount(room)
    roomSet.p.rotation.y=anchor.yaw;roomSet.p.position.set(anchor.x,0,anchor.z)
    roomSet.p.visible=true;roomSet.rear.visible=false
    hall.p.visible=true;hall.lamp.position.z=doorZ(room)
  }
  function sit(){
    local('film');next('film');seated=false;seat()
    w.music('reel-'+number(room));w.say(number(room)+'   /   '+roomName(room),2.1)
    w.project?.(elapsed,true)
    w.hud(number(room)+'   '+roomName(room),copy.watch)
  }
  function challenge(round=0){
    next('duel')
    reel?.silence();theatreSound?.silence()
    roomSet.p.visible=false;fog.density=.055
    mainFight=false
    w.music('reel-'+number(room));w.project?.(elapsed,true)
    save(doorZ(room),undefined,round)
    contest.enter(room,roomName(room),round,n=>save(doorZ(room),undefined,n))
  }
  function victory(){
    clearHunt()
    contest.leave()
    if(mainFight){
      const z=doorZ(cleared-1)
      defeated++
      mainFight=false;w.sound('chime')
      w.hp=Math.min(1200,w.hp+(w.mild?240:126))
      arrive(z)
      blow=2;cooldown=3
      w.say(contest.usher+'    '+defeated+' / 4    ✓',2.4)
      return
    }
    local('film');next('film');seated=false;seat()
    warning=false;elapsed=watched=filmLength;gesture=0
    roomSet.animate(room,0,-1,0,false)
    if(!stamp){
      cleared=room+1;seen.add(room);stamp=1;w.sound('chime')
      if(w.hp>0)award('rooms',seen.size)
      w.hp=Math.min(1200,w.hp+(w.mild?85:35))
      save(doorZ(room))
    }
    w.say(copy.films[room][1],2.65)
  }
  function enterFilm(i:number,from=0){
    gesture=0;bowAge=2
    room=i;watched=elapsed=from;stamp=i<cleared?1:0;warning=false;stalker=from>3
    theatreSound?.silence();wolf.visible=eye.visible=false
    roomSet.enter(i);roomSet.animate(i,from,-1,0,!stamp)
    if(w.reduced||from>0){sit();return}
    start={x:pos.x,z:pos.z,yaw:w.yaw,pitch:w.pitch}
    next('admit');join();hinges=false;w.cinematic=true
    shot(pos.x,w.eye,pos.z,w.yaw,w.pitch)
    theatreSound?.door('bolt',side(i)*.68,w.mild)
    w.hud(number(room)+'   /   '+roomName(room))
  }
  function crossDoor(f:Frame,skip:boolean){
    const t=skip?1:clamp(since/(stamp?1.14:missing.includes(room)?1.94:1.55))
    if(t>=1){sit();return}
    const view=walkIn(room,t,start,w.eye,camera.aspect,camera.fov)
    hall.swing(room,view.open)
    if(!hinges&&view.open>0){hinges=true;theatreSound?.door('swing',0,w.mild)}
    fog.density=.047-.029*ease((t-.18)/.48)
    if(camera.zoom!==view.zoom){camera.zoom=view.zoom;camera.updateProjectionMatrix()}
    shot(view.x,view.y,view.z,view.yaw,view.pitch)
  }
  function goBack(){
    w.screening=undefined
    if(w.reduced){arrive(doorZ(room));return}
    next('return');w.cinematic=true;w.actions=undefined
    unmasked=latched=false
    w.project?.(elapsed,false)
    w.hud('✓   '+number(room)+'   ·   '+seen.size+' / 17',copy.toLobby)
  }
  function crossBack(skip:boolean){
    if(skip||since>=.99){arrive(doorZ(room));return}
    const t=clamp((since-.145)/.845)
    const cover=ease(since/.123)*(1-ease((since-.17)/.152))
    shutter(cover)
    if(since<.145)return
    if(!unmasked){
      unmasked=true;join();hall.update(seen);reel?.silence()
      camera.zoom=1;camera.updateProjectionMatrix()
      if(cleared!==thresholds[defeated])w.music('cinema')
      else w.music('hunt-'+number(17+defeated))
    }
    const view=walkOut(room,t,w.eye)
    hall.swing(room,view.open)
    if(!latched&&view.open<.052){latched=true;theatreSound?.door('close',side(room)*.42,w.mild)}
    fog.density=.018+.029*ease(t/.45)
    shot(view.x,view.y,view.z,view.yaw,view.pitch)
  }
  function fight(f:Frame){
    const dx=pos.x-wolf.position.x,dz=pos.z-wolf.position.z
    const d=Math.max(.001,hypot(dx,dz))
    const exposed=f.light||f.run&&(!!f.right||!!f.forward)
    const pace=(w.mild?1.81:2.73)+seen.size*.052
    const dt=f.dt,bearing=-Math.sin(wolf.rotation.y-w.yaw)
    const sound=(event:'gulp'|'rattle'|'snap'|'step')=>theatreSound?.sound(event,d,bearing,w.mild)
    const v=pace*dt*(exposed?1.19:.76)*(blow>0?.11:attack>0?.24:1)
    const travel=Math.min(v,Math.max(0,d-1.64))
    wolf.position.x+=dx*travel/d;wolf.position.z+=dz*travel/d
    wolf.rotation.y=atan2(dx,dz)
    blow=Math.max(0,blow-dt)
    alarm-=dt;cooldown-=dt
    if(d<6.2&&alarm<=0){
      sound('gulp')
      alarm=3.1
    }
    if(d<1.83&&blow<=0){
      w.hurt(w.mild?91:204);sound('snap');w.sound('impact');blow=1.6
    }
    if(flight<=0&&attack<=0&&d>3&&d<14&&cooldown<=0){
      attack=1.15;victim.copy(pos);victim.y=w.eye
      w.sound('pulse',bearing);sound('rattle')
    }
    const winding=attack>0
    attack=Math.max(0,attack-dt)
    const foot=hunter.animate(f.time,dt,travel,d,winding?1-attack/1.15:0,1.6-blow,flight>0)
    hunter.metamorph(defeated,f.time,1,winding?1-attack/1.15:0,0,0,0)
    if(foot&&d<10)sound('step')
    if(winding&&attack===0){
      // The centre of the leading eye is already in hall coordinates at the lip.
      // Freeze the aim on the warning, allowing a lateral dodge on either side.
      ballistic.copy(victim).sub(eye.position)
      const seconds=Math.max(.32,ballistic.length()/(w.mild?4.7:7.8))
      ballistic.divideScalar(seconds);ballistic.y+=1.46*seconds
      flight=seconds+.44
      w.sound('rush');cooldown=w.mild?5:3.3
    }
    if(flight>0){
      const ep=eye.position
      eye.rotation.y=atan2(ballistic.x,ballistic.z)
      eye.rotation.z+=dt*(w.reduced?.8:4.2)
      ep.addScaledVector(ballistic,dt);ep.y-=1.46*dt*dt
      ballistic.y-=2.92*dt;flight=Math.max(0,flight-dt)
      if(hypot(pos.x-ep.x,w.eye-ep.y,pos.z-ep.z)<.67){
        flight=0;w.hurt(w.mild?49:113);w.sound('impact')
      }
      if(abs(ep.x)>2.94||ep.z< -91||ep.z>2.9||ep.y<.34)flight=0
    }
    return d
  }
  function smoothBeam(d:number){
    return T.MathUtils.smoothstep(d,1.787,7.77)
  }
  function corridor(f:Frame){
    const barrier=cleared<17?doorZ(cleared)-1.9:-90.79
    w.move(f,(x,z)=>abs(x)<2.36&&z>barrier&&z<2.8)
    hall.lamp.position.z=pos.z
    // Keep detail as the visitor's light comes into contact with the face.
    const all=cleared===festival.length&&defeated===4
    if(safe>0&&!all){
      safe=Math.max(0,safe-f.dt)
      if(!safe){
        wolf.visible=true
        wolf.position.set(.9,0,pos.z< -9?pos.z+8:pos.z-8)
        blow=.9;cooldown=1.2;w.sound('pulse')
      }
    }
    const dist=all||safe>0?Infinity:fight(f)
    const edge=smoothBeam(dist)
    w.beam=1.1+edge*42
    if(w.hp<=0)return
    const nearby=festival.findIndex((_,i)=>abs(doorZ(i)-pos.z)<2.06&&pos.x*side(i)>-1.6)
    const goal=cleared===17?-1:cleared
    const finish=all&&pos.z< -88.6
    const arrow=goal<0?'':(side(goal)>0?'→':'←')+number(goal)
    const nextDoor=goal<0?copy.exitHint:
      copy.screen+' '+ltr(arrow)+'   ·   '+Math.round(abs(doorZ(goal)-pos.z))+' '+copy.metre+(doorZ(goal)>pos.z+2?'  ↶':'')
    const urgent=all?'':safe>0?story.shield+'   '+Math.ceil(safe)+' '+copy.second:attack>0?copy.dodge:dist<3.8?copy.run:''
    const ready=nearby>=0&&nearby<=cleared
    const detail=(urgent?urgent+'   ·   ':'')+(!ready?nextDoor:ltr((side(nearby)>0?'→ ':'← ')+number(nearby))+'   '+roomName(nearby)+(nearby<cleared?'   ✓':''))
    w.hud(copy.stamps+'   '+ltr(seen.size+' / 17')+(seen.size===cleared?'':'    ◈ '+cleared+'/17'),detail,finish?copy.exit:ready?
      (nearby<cleared?copy.replay:copy.enter):'')
    if(f.pressed&&finish){
      targetYaw=w.yaw;targetPitch=w.pitch
      next('leave');w.music('credits');w.sound('chime')
      w.boardFlight?.()
      w.hud('XVII / XVII',copy.end);w.line('ticket',3.6)
      w.cinematic=true;wolf.visible=false;eye.visible=false
    }else if(f.pressed&&ready)enterFilm(nearby)
  }
  function auditorium(f:Frame){
    if(!close&&seated&&aspect!==camera.aspect)seat()
    if(close){angleAge+=f.dt;stageShot();if(f.skip)reverse()}
    else if(w.move(f,(x,z)=>abs(x)<5.86&&z> -2.96&&z<10.98&&(abs(x)<.66||z<-.91||z>9.14||abs(x)>5.39),2.24,4.2))seated=false
    let facing=watchingScreen(pos.x,pos.z,w.eye,w.yaw,w.pitch,camera)
    if(!stamp&&(!facing||!seated)&&f.pressed){seated=false;seat();facing=true}
    const filmDt=f.mediaDt??f.dt
    if(facing||stamp)elapsed+=filmDt
    w.project?.(elapsed,facing||!!stamp)
    const clue=!!stamp&&missing.includes(room)&&!found.has(room)
    // Answer the call only when the visitor is deliberately facing the performer.
    const actor=roomSet.performer,dx=actor.x-pos.x,dz=pos.z-actor.z
    const facingActor=clue&&(close||(cos(w.yaw)*dz-sin(w.yaw)*dx)/hypot(dx,dz)>Math.cos(.245)
      &&abs(w.pitch-atan2(actor.y+1.6-w.eye,hypot(dx,dz)))<.39)
    if(clue)gesture+=f.dt
    const beat=gesture%3.2
    const signal=!clue?-1:w.reduced?1:ease((beat-.52)/.36)*(1-ease((beat-2.46)/.34))
    bowAge+=f.dt
    const bow=bowAge<1.37&&!w.reduced?ease(bowAge/.37)*(1-ease((bowAge-.59)/.78)):0
    roomSet.animate(room,elapsed%filmLength,signal,bow,!stamp)
    if(stamp&&!w.actions)w.actions=toBooth
    const distance=close?camera.position.distanceTo(actor):hypot(dx,dz)
    const bearing=close?side(room)*.17:(dx*cos(w.yaw)+dz*sin(w.yaw))/Math.max(.15,distance)
    reel?.update(room,elapsed,facing||!!stamp,bearing,distance,signal,w.mild)
    if(!stalker&&!w.mild&&room%4===2&&watched>3){
      stalker=true;w.sound('growl',side(room)*.8)
    }
    if(!stamp){
      const previous=Math.floor(watched)
      watched=elapsed
      const secs=Math.max(0,Math.ceil(filmLength-watched))
      w.hud(number(room)+'   '+roomName(room),facing?copy.watch+'   ·   '+secs+' '+copy.second:copy.face,facing&&seated?'':copy.center)
      if(watched>=filmLength)challenge()
      else{
        if(Math.floor(watched)>previous)save(doorZ(room),Math.floor(watched))
        show(watched/filmLength,facing&&filmClock(elapsed,w.reduced).storyTime>4?copy.films[room][1]:'',!facing,festival[room][4])
      }
    }else{
      const progress=story.name+'   '+ltr(found.size+' / 3')
      if(facingActor){
        const answering=signal>=.85
        const hint=close?respond:story.instruction
        w.hud(progress,answering?story.now+'   '+hint:hint,answering?story.answer:story.wait)
        if(f.pressed){
          if(!answering){w.sound('click');w.say(hint,1.1);return}
          bowAge=0;found.add(room)
          if(w.hp>0)award('bows',found.size)
          if(found.size===missing.length)safe=20
          w.sound('chime',side(room)*.65)
          const voice=missing.indexOf(room)
          w.line(['name','hours','here'][voice],3.7)
          if(safe)w.say(story.lines[voice]+'   ·   '+story.shield+'   20 '+copy.second,3.7)
          save(doorZ(room))
        }
        return
      }
      const detail=clue?story.hint+'   '+ltr((side(room)>0?'→':'←')+'   01 · 08 · 15'):
        defeated===4?copy.unlocked:copy.toLobby
      w.hud('✓   '+number(room)+'   ·   '+seen.size+' / 17'+(clue?'   ·   '+progress:''),detail,copy.back)
      if(!warning&&since>13){warning=true;w.sound('growl',-side(room)*.6)}
      if(f.pressed)goBack()
    }
  }
  if(pastClub(resume)){
    const r=resume.reel,d=resume.duel
    if(cleared===thresholds[defeated]){
      const z=doorZ(cleared-1)
      arrive(z,true,d?.room===17+defeated&&resume.z===z&&Number.isInteger(d.round)&&d.round>=0?d.round:0)
    }else if(cleanId(d?.room)&&d.room===cleared&&resume.z===doorZ(d.room)&&Number.isInteger(d.round)&&d.round>=0){
      room=d.room;roomSet.enter(room);local('film');challenge(d.round)
    }else if(cleanId(r?.room)&&r.room===cleared&&resume.z===doorZ(r.room)&&
      Number.isInteger(r.seconds)&&r.seconds>0&&r.seconds<filmLength)enterFilm(r.room,r.seconds)
    else arrive(resume.z,true)
  }else{
    night=club(scene,w.high,w)
    local('club');w.music('rave',openingBeat);place(5.2);w.cinematic=true
    const view=entrance(w.reduced?.58:0,w.eye)
    shot(view.x,view.y,view.z,view.yaw,view.pitch)
    night.animate(0,0,view.open,0)
    w.audio?.aperture?.(view.open)
  }
  return {ready:night?.start()??Promise.resolve([]),pause:contest.pause,dispose(){clearHunt();closeClub();contest.dispose();theatreSound?.silence();reel?.silence()},tick(f:Frame){
    since+=phase==='threshold'?(f.mediaDt??f.dt):f.dt
    const skip=f.skip||w.reduced
    switch(phase){
      case 'threshold':{
        // A static view of the booth for reduced motion. A hard cut back
        // to the catwalk accepts Skip or the first movement immediately.
        const leave=f.skip||w.reduced&&(f.pressed||!!f.forward||!!f.right||since>=1.8)
        const t=leave?1:w.reduced?.58:clamp(since/3.76)
        const view=entrance(t,w.eye)
        if(!skip)motor.lift(view.open)
        w.audio?.aperture?.(view.open)
        night!.animate(f.time,0,view.open,0)
        shot(view.x,view.y,view.z,view.yaw,view.pitch)
        w.hud('III   /   GNLC TATOO',copy.overhead)
        if(t===1){place(view.z,view.yaw,view.pitch);pos.x=view.x;next('rave');award('gnlc')}
        break
      }
      case 'rave':
        w.move(f,(x,z)=>abs(x)<1.36&&z> -16.62&&z<5.6)
        night!.animate(f.time,0,1,0)
        w.hud('CINE   XVII',copy.follow)
        if(pos.z<-15.57){
          next('stare');w.cinematic=true;w.sound('pulse')
          targetYaw=Math.atan2(sin(w.yaw),cos(w.yaw));targetPitch=w.pitch
        }
        break
      case 'stare':{
        const t=skip?1:clamp(since/4.55)
        const turn=ease((t-.21)*3.66)
        if(!noticed&&!f.skip&&turn>.78){noticed=true;w.line('stare',2.7)}
        if(noticed&&f.skip)w.line('',0)
        const pull=ease(t/.223),release=ease((t-.802)/.198)
        const hold=pull-release
        const wide=hold*(1-ease((t-.41)/.205))
        const near=hold*ease((t-.578)/.171)
        // The narrow screen needs breathing room around the cheek plates.
        const margin=.25*clamp((.88-camera.aspect)/.46)
        const x=pos.x*(1-hold)+(-.984+margin)*hold-(.37+margin)*wide-.237*near
        const z=pos.z*(1-hold)-15.53*hold
        const face=atan2(x+2.18,z+15.835)
        shot(x,w.eye+.65*wide+.056*near,z,targetYaw*(1-pull)+hold*face+wide*.67,
          targetPitch*(1-pull)+.044*hold-.74*wide)
        night!.animate(f.time,turn,1,0,t)
        w.audio?.stare?.(turn*(1-.37*release))
        mechanisms.tick(skip?4.55:since,turn)
        w.hud('CINE   XVII',copy.quiet)
        if(t>=1){w.cinematic=false;next('gate')}
        break
      }
      case 'gate':
        night!.animate(f.time,1,1,0)
        w.move(f,(x,z)=>abs(x)<1.35&&z> -18.38&&z<5.6)
        w.hud('CINE   XVII',copy.beyond,pos.z<-15?copy.open:'')
        if(f.pressed&&pos.z<-15){
          targetYaw=Math.atan2(sin(w.yaw),cos(w.yaw));targetPitch=w.pitch
          // Position the real auditorium foyer behind the jamb. The same
          // corridor remains in frame as its origin changes after the walk.
          hall.p.position.z=hallShift;hall.back.visible=false
          hall.p.visible=true;hall.lamp.position.z=.1
          wolf.visible=true;wolf.position.set(-.82,0,-12.9);wolf.rotation.y=.063
          hunter.animate(f.time,0,0,13,0,1.6)
          w.hud('CINE   XVII',copy.beyond)
          next('through');w.cinematic=true;w.sound('rush')
        }
        break
      case 'through':{
        const t=skip?1:clamp(since/1.43)
        const view=approach(t,pos.x,pos.z,targetYaw,targetPitch)
        night!.animate(f.time,1,1,view.open)
        w.audio?.stare?.(.63+.37*t)
        w.audio?.aperture?.(1-ease((t-.36)/.64))
        hunter.animate(f.time,f.dt,0,13,0,1.6)
        fog.density=.031+.016*ease(t)
        night!.p.visible=view.z>gateZ-.25
        shot(view.x,w.eye,view.z,view.yaw,view.pitch)
        if(t>=1){
          arrive(.1)
          hunter.animate(f.time,0,0,13,0,1.6)
        }
        break
      }
      case 'sighting':{
        const t=skip?1:clamp(since/2.63)
        const pan=ease(t)
        wolf.position.set(-.68+.46*pan,0,-8.7+3.1*pan)
        wolf.rotation.y=.061
        hunter.animate(f.time,f.dt,f.dt*1.34,6,ease(t*2.7)*(1-ease((t-.53)*4)),1.6)
        hall.lamp.position.z=wolf.position.z+1.6
        camera.position.set(.9*(1-pan),.64+pan, -4.7*(1-pan))
        camera.lookAt(wolf.position.x,2.7-.64*pan,wolf.position.z)
        if(t===1){place(.1);next('lobby');cooldown=2.1;blow=.96}
        break
      }
      case 'lobby':corridor(f);break
      case 'admit':crossDoor(f,skip);break
      case 'film':auditorium(f);break
      case 'duel':
        if(!mainFight){elapsed+=f.mediaDt??f.dt;w.project?.(elapsed,true)}
        if(contest.tick(f))victory()
        break
      case 'return':crossBack(skip);break
      case 'leave':{
        const t=skip?1:clamp(since/5.38)
        const view=approach(t,pos.x,pos.z,targetYaw,targetPitch,true)
        hall.gate(view.open)
        shot(view.x,w.eye,view.z,view.yaw,view.pitch)
        w.hud('XVII / XVII',copy.end)
        // Keep the frame still in reduced motion while the last line plays.
        if(t>=1&&(!w.reduced||f.skip||since>=3.6)){
          if(found.size===missing.length){
            local('film');next('recovered');w.sound('chime')
            w.say(story.caption,4.8)
            seat(true)
            roomSet.restore(0,story)
          }else{next('end');w.done()}
        }
        break
      }
      case 'recovered':{
        if(aspect!==camera.aspect)seat(true)
        roomSet.restore(since,story)
        show(since/5.6,restoredLine(story,filmClock(since,w.reduced).frameTime,w.reduced),false,0x83dfba)
        w.hud(story.frame,story.name+'   '+ltr('3 / 3'))
        if(f.skip||since>=5.6){w.screening=undefined;next('end');w.done()}
        break
      }
      case 'end':break
    }
  }}
}
