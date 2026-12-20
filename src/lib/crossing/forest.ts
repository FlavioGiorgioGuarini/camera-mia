import {navigator,follow,verge,bodyGap,settle,trunkRadius} from './forest-space'
import {interference} from './forest-interference'
import {timeStop} from './forest-time-stop'
import {cameo} from './forest-cameo'
import {climb} from './forest-climb'
import {award,unlock} from '../awards-game'
import {hollow} from './forest-elm'
import {hunter,windshieldPass} from './forest-hunt'
import {forestSignals} from './forest-signals'
import {formFor} from './forest-escalation'
import {plunge} from './forest-plunge'
import {roofSite} from './forest-roof'
import {aftershock} from './forest-aftershock'
import {lastStand} from './last-stand'
import {roadside} from './forest-maw'
import {skyfall} from './forest-breach'
import {scars} from './forest-crater'
import {forestShrieks} from './forest-shrieks'
import {forestSound} from './forest-sound'
import * as T from 'three'
import type {World,Frame,Level} from './api'
import {glowMap,vec,seed,places,car,woodland,group,mesh,halo,TAU} from './forest-land'
import {base as siteBase} from '../catalog'
import {detours} from './forest-detour'
import {driver,turnView} from './forest-driver'
import {orbitDistance} from './forest-orbit'
import {motor} from './forest-motor'
import {detour,lanes,roadEnd,gearbox} from './forest-road'
import {washout} from './forest-washout'
import {windscreen} from './forest-wind'
import {rearView} from './forest-rear'
import {surfaces} from './forest-surfaces'
import {coupe} from './forest-car'
import {Terrain} from './forest-land'
import {markers,readLeaf} from './forest-leaf'
import {haze} from './forest-haze'
import {bridge} from './forest-bridge'
import {unwired,fetchSkin} from './unwired'
import {forestRungs} from './forest-rungs'
import {forestDread} from './forest-dread'
import {receiver} from './forest-entities'
import {localize} from './forest-text'
import {rewindAudio} from './forest-rewind'
import {collapse} from './forest-fall'
import {recoveredLamp} from './forest-tide'

type Stage='woods'|'drive'|'turn'|'chase'|'verge'|'rupture'
const ease=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp
const hypot=Math.hypot
// Prepare just the images during quiet water. There is no second renderer,
// scene, music or forest clock until the boat has been released.
export function prime(high:boolean){
  let stock:ReturnType<typeof surfaces>|undefined=surfaces(high,siteBase)
  function discard(){stock?.discard();stock=undefined}
  void stock.ready.catch(discard)
  const create=(w:World,resume?:any)=>{
    const accepted=stock
    stock=undefined
    return assemble(w,resume,accepted)
  }
  return {create,discard}
}
export const create=(w:World,resume?:any)=>assemble(w,resume)
async function assemble(w:World,resume:any,prepared?:ReturnType<typeof surfaces>):Promise<Level>{
  const skin=await fetchSkin(siteBase,w.high,w.signal).catch(e=>{prepared?.discard();throw e})
  const it=w.it,text=localize(w.lang,it)
  const root=group(w.scene),woods=group(root),road=group(root),atmosphere=group(root)
  const map=glowMap(),weather=haze(w,atmosphere,map)
  let mask=Number(resume?.mask)&127
  const roadStart=mask===127&&['drive','chase','verge'].includes(resume?.stage)
  const maps=prepared??surfaces(w.high,siteBase)
  const field=roadStart?new Terrain():woodland(woods,w.high,map,maps)
  field.roofs?.restore(mask)
  const cues=forestSignals(w.lang??(it?'it':'en'))
  const echoes=roadStart?undefined:aftershock(w,woods,field)
  let dive:ReturnType<typeof plunge>|undefined
  const elm=roadStart?undefined:hollow(woods,maps.pine,w,!!(mask&2))
  const beacon=w.beacon??(resume?.beacon==='jade'||resume?.beacon==='amber'?resume.beacon:undefined)
  const drift=!roadStart&&beacon?recoveredLamp(woods,map,w,beacon):undefined
  if(drift)field.rect(-.48,49.43,.30,.30,.15)
  const relays=(roadStart?[]:[
    {x:4.25,z:39.66,angle:-1.08,site:0},
    {x:33.7,z:25.7,angle:-.98,site:2}
  ]).map(station=>{
    const {x,z,angle}=station
    field.rect(x,z,.58,.58)
    return {...station,animate:receiver(woods,map,x,z,angle)}
  })
  const pavement=verge(roadEnd)
  const forestHunt=follow(field),roadHunt=follow(pavement)
  const path=roadStart?((_x:number,_z:number,x:number,z:number)=>[x,z]):navigator(field)
  const vehicle=coupe(root,map,w.high),chassis=vehicle.body,beam=vehicle.beam.intensity
  const climbway=climb(w,()=>award('above'))
  const sky=skyfall(),horror=forestShrieks(w)
  const earth=roadStart?undefined:scars(woods,field,w.high,false,maps.earth),asphalt=scars(road,field,w.high,true,maps.road)
  const monster=unwired(root,map,w.high,w.mild,skin)
  const dread=roadStart?undefined:forestDread(w,woods)
  const limbs=roadStart?undefined:forestRungs(w,climbway.sample)
  const sway=roadStart?undefined:bridge(woods,maps,w.high)
  let above=0,recover=0,ascent=0,wallSide=0
  const ambushPoint=vec(),deathView=vec(),socket=vec()
  let fallen=0,clench=2,shock=2,ghost=false,busy=false
  const forward=vec(),attacker=new T.Quaternion(),rotation=new T.Matrix4()
  const jaw=monster.body
  const reserved=(x:number,z:number)=>places.some(([u,v])=>hypot(u-x,v-z)<2.25)||hypot(car[0]-x,car[1]-z)<3.3
  const quake=collapse(root,road,map,siteBase,w.high),rewind=rewindAudio(w.audio)
  const anchor=vec()
  const red=new T.PointLight(0x8d7069,2,7)
  const ember=new T.PointLight(0xff9b54,3.8,5)
  root.add(red,ember)
  const directory=siteBase+'crossing/night/'
  const fx=roadStart?undefined:interference(w,directory)
  const freeze=timeStop(w,monster,red)
  let froze=!!resume?.froze,still=-1,seen=!!resume?.seen&&mask===127,lastSite=resume?.last
  const guest=fx&&!seen?cameo(w,directory,fx,red,car[0],field.floor(car[0],car[1]+3.3),car[1]+3.3):undefined
  if(guest)void guest.preload()
  let signal=Number(resume?.signal)&3,charge=0,tuning=-1,prompted=0
  const save=(data:Record<string,unknown>)=>w.checkpoint({...data,mask,...(froze?{froze}:{}),...(seen?{seen}:{}),...(signal?{signal}:{}),...(beacon?{beacon}:{})})
  let stage:Stage='woods',elapsed=0,reading=-1
  let transitioned=false,count=0
  const brain=hunter(),overtake=windshieldPass(),layers=forestSound(w.audio)
  let rest=0,pulse=0,pursuit=false,warn=0
  let routeAt=-1,routeId=-1
  let guide=[0,0],initial=vec(),orbital=false
  const stand=markers(w,map),leaf=readLeaf(w)
  const letters=places.map(([x,z],i)=>{
    if(i<7&&(mask&(1<<i))){count++;return null}
    return stand(i===7?road:woods,i,x,z)
  })
  let duel:ReturnType<typeof lastStand>|undefined
  let round=roadStart&&resume.stage==='verge'&&w.cycle&&[0,1,2].includes(resume.evolution)?resume.evolution:-1
  function ambush(){
    const b=vehicle.body.position,c=w.camera
    const here=b.z
    let impact=-1
    duel=lastStand(w,'forest',jaw.getObjectByName('skull')!,round,(f,n,u,attack,side)=>{
      const rise=ease(u,.12,.87),roll=w.reduced?0:Math.sin(u*Math.PI)
      // Land on the tarmac. The first lunge clears the verge, the second
      // crosses the headlamps from the side, the last plunges vertically.
      const progress=w.reduced?1:rise
      const z=here-11+(n===0?5*progress:n===1?3+2*roll:6)+attack*2
      const altitude=n===0?2.7*Math.sin(Math.PI*progress):n===2?7*(1-progress*progress):0
      const drift=(n===1?2.45:1.55)+(n===2?0:(1-progress)*(n===1?4:2.6))
      jaw.visible=true;jaw.position.set(side*drift*(1-attack),altitude,z)
      const contact=impact!==n&&rise>=.98
      if(contact){impact=n;w.sound('impact',side*.64)}
      asphalt.update(f.dt,contact?{cue:'impact',mark:jaw.position,warn:0}:undefined,w.reduced)
      jaw.rotation.y=Math.atan2(-jaw.position.x,here-z)
      monster.pose(f.dt,6.6,false,attack,1,true,false,5,undefined,true,b,false,false,undefined,
        {mode:'attack',rise:Math.max(0,jaw.position.y),pounce:attack,glass:true},7,w.reduced)
      c.position.set(-.38+roll*side*.8,1.43+(n===1?roll*.6:0),here-.65-roll*1.3)
      c.lookAt(jaw.position.x*.56,3.8+jaw.position.y*.5,z)
      ember.position.set(1,3,z+1.6);ember.intensity=8+attack*9
      red.position.set(-2,2,z);red.intensity=4*rise
    },n=>{round=n;save({stage:'verge',evolution:n})})
  }
  const bite=roadside(w,monster,vehicle,horror,asphalt,red,ember,letters[7]!.base,cues,text.pages)
  let stature=3+count
  let changeUntil=0
  const form=()=>formFor(count,stage==='verge'||stage==='rupture')
  monster.evolve(roadStart&&resume.stage==='verge'?4:form())
  const numerals=['','I','II','III','IV']
  function rise(dt:number){
    // After putting the page away the trunk extends before the next pursuit.
    stature=Math.min(3+count,stature+dt*1.25)
    return 3+count-ease(3+count-stature,0,1)
  }
  function canWalk(x:number,z:number){
    const ground=field
    const j=jaw.position,p=w.pos
    if(!ground.open(x,z)||!ground.clear(p.x,p.z,x,z))return false
    const gap=(x-j.x)**2+(z-j.z)**2
    if(!ghost&&gap<bodyGap(stature)**2&&gap<=(p.x-j.x)**2+(p.z-j.z)**2)return false
    for(let i=0;i<letters.length;i++){
      const sign=letters[i]?.base
      if(sign?.visible&&(x-sign.position.x)**2+(z-sign.position.z)**2<.47**2)return false
    }
    return true
  }
  woodland(road,w.high,map,maps,true)
  const landslide=washout(road,maps.earth,map,w.high)
  const gates=detours(road,map,detour,lanes,w.high)
  const rear=rearView(w,chassis),advance=gearbox()
  const hands=driver(vehicle.wheel,w.high),wet=windscreen(chassis,w.high)
  let engine:ReturnType<typeof motor>,startled=false
  function followCar(close:number){
    const c=w.camera,b=chassis.position
    const narrow=1-ease(c.aspect,.5,1.22)
    const offset=w.reduced?-2.4:-5.2+.67*close
    c.position.set(b.x+offset*(1-.56*narrow),w.reduced?3:2.1+3.1*close,b.z+7.61+1.6*narrow)
    c.lookAt(b.x,1,b.z-5.3)
  }
  function resetAttack(){
    dive=undefined;echoes?.reset();sky.reset();ghost=busy=false;shock=clench=2
    earth?.update(0,undefined,true);asphalt.update(0,undefined,true)
  }
  function stageTo(s:Stage){
    resetAttack()
    if(s!=='woods'){layers?.silence();dread?.silence();limbs?.silence()}
    stage=s;elapsed=0;w.driving=s==='chase'||s==='verge'
    hands.root.visible=wet.rig.visible=w.driving
    if(!w.driving)rear.idle()
    if(s==='verge'){
      stature=3+count
      quake.maps.request()
      vehicle.wheel.rotation.z=0
    }
    if(s==='drive'||s==='turn'||s==='chase'||s==='verge')engine??=motor(w.audio)
    else {engine?.dispose();engine=undefined}
    road.visible=s!=='woods'
    woods.visible=s==='woods'
    jaw.visible=s!=='drive'
    w.cinematic=s!=='woods'
    vehicle.beam.intensity=s==='woods'?0:beam
    if(s!=='rupture')vehicle.update(s==='verge'?185-roadEnd:s==='chase'||s==='turn'?91:0,0,s==='turn'||s==='verge')
    if(s==='woods'){
      w.music('forest')
      chassis.position.set(car[0],.035,car[1])
      w.pos.set(0,field.floor(0,51),51)
      if(signal&&(resume?.relay===0||resume?.relay===1)){
        const station=relays[resume.relay]
        w.pos.set(station.x-1.3,0,station.z+.41)
        w.yaw=-1.24
      }else if(resume&&Number.isInteger(resume.last)&&resume.last>=0&&resume.last<7){
        const [x,z]=places[resume.last]
        w.pos.set(x,0,z+1.16)
      }
      jaw.position.set(count?-3:8,0,count?14:22)
      if(jaw.position.distanceTo(w.pos)<13)jaw.position.set(9,0,-12)
      settle(field,jaw.position,trunkRadius(stature))
      if(count)brain.signal(w.pos.x,w.pos.z)
      const greeting=count?text.beam:beacon==='jade'?text.guidance:text.wake
      w.say(signal===3?text.frequency+' ✓':signal?nextSignal():greeting,4)
    }
    if(s==='drive'){
      w.music('drive')
      save({stage:'drive'})
      chassis.position.set(0,.05,185)
      followCar(0)
      if(roadStart)w.say(text.nav,5)
      else w.line('satnav',5)
    }
    if(s==='turn'){
      w.music('chase')
      chassis.position.set(0,.05,94)
      w.sound('growl',-.65)
    }
    if(s==='chase'){
      w.music('chase')
      save({stage:'chase'})
      chassis.position.set(0,.05,94)
      w.camera.position.set(-.382,1.315,93.926)
      w.camera.lookAt(-.382,1.57,76)
      jaw.position.set(-1.51,0,97.2);jaw.rotation.y=Math.PI
      rear.update(0,0,-1.51,3.2,false)
      w.say(text.run,3)
    }
    if(s==='verge'){
      ember.color.setHex(0xff9b54);ember.intensity=3.8
      w.music('chase')
      if(!roadStart||resume?.stage!=='verge')unlock(4)
      save({stage:'verge',...(round>=0?{evolution:round}:{})})
      // Keep the existing checkpoint name. Old and new saves arrive
      // at the stopped car, immediately before the single-use escape.
      chassis.position.set(0,.05,roadEnd)
      chassis.rotation.set(0,0,0)
      w.camera.position.set(-.382,1.315,roadEnd-.074)
      w.camera.lookAt(-.382,1.57,roadEnd-18)
      w.say('',0)
      hands.update(0,1,0,w.reduced)
      wet.update(0,roadEnd,w.reduced)
    }
    if(s==='rupture'){
      w.music('rupture')
      w.line('fault',3.8)
      anchor.copy(jaw.position)
      initial=w.camera.position.clone()
      letters[7]!.base.visible=false
    }
  }
  w.yaw=0;w.pitch=-.022;w.eye=1.64
  stageTo(roadStart?resume.stage:'woods')
  const aim=vec()
  function facing(x:number,z:number){
    const a=Math.atan2(w.pos.x-x,w.pos.z-z)-w.yaw
    return Math.atan2(Math.sin(a),Math.cos(a))
  }
  function arrow(x:number,z:number){
    const a=facing(x,z)
    return ['↑','↖','←','↙','↓','↘','→','↗'][((Math.round(a*8/TAU)%8)+8)%8]
  }
  function collect(i:number){
    const entry=letters[i]!
    elm?.pause();layers?.silence();dread?.silence();limbs?.silence()
    horror.silence();resetAttack()
    if(i!==7)jaw.position.y=field.floor(jaw.position.x,jaw.position.z)
    reading=i
    w.cinematic=true
    entry.base.visible=false
    leaf.open(i,entry.texture)
    count++
    award('pages',count)
    if(i<7){
      mask|=1<<i
      lastSite=i;save({last:i})
      rest=Math.max(1.7,rest)
      brain.signal(w.pos.x,w.pos.z)
    }
  }
  function showPaper(f:Frame){
    const c=w.camera
    if(reading!==7){
      c.position.copy(w.pos);c.position.y+=w.eye
      c.rotation.set(w.pitch,w.yaw,0,'YXZ')
    }
    const {caption,canClose}=leaf.tick(f.dt,f.light)
    w.hud(text.memory+' 0'+count+' / 08',text.paused,text.away)
    w.say(caption,1)
    if(canClose&&(f.pressed||f.skip)){
      if(reading===1)elm?.reveal()
      const final=reading===7
      const ceiling=roofSite(reading)
      if(ceiling)dive=plunge(reading,ceiling,jaw.position)
      if(!final&&count%2===0){
        changeUntil=elapsed+3.4
        w.sound('growl')
      }
      leaf.close();reading=-1;w.cinematic=false
      w.say(count===1?text.beam:'',count===1?3:0)
      if(final)stageTo('rupture')
    }
  }
  function hunt(f:Frame,walking:boolean){
    const j=jaw.position,p=w.pos
    const h=rise(f.dt)
    let d=hypot(p.x-j.x,p.z-j.z)
    const ground=field,track=forestHunt
    let clear=ground.clear(j.x,j.z,p.x,p.z,.12)
    let targetAngle=facing(j.x,j.z)
    const active=rest<=0&&elapsed>1.75
    const r=1.08+.121*h,trail=brain.trail()
    clench+=f.dt;shock+=f.dt
    rest=Math.max(0,rest-f.dt)
    const drop=dive?.step(f.dt,p,w.reduced,field.clear(p.x,p.z,dive.site.x,dive.site.z,.09))
    if(drop?.broken&&dive&&field.roofs?.breakAt(dive.index,w.reduced)){
      w.sound('impact');shock=.08
    }
    const shot=drop?.shot??sky.update({dt:f.dt,player:p,origin:j,height:h,ground,yaw:w.yaw,pages:count,
      road:false,reduced:w.reduced,mild:w.mild,excluded:reserved,busy,
      blocked:!active||tuning>=0||w.hp<=0})
    if(drop?.finished){dive=undefined;brain.signal(p.x,p.z);busy=false}
    earth?.update(f.dt,shot,w.reduced)
    const echo=echoes?.step(f.dt,form(),shot,active&&!busy&&tuning<0&&clear&&d<25)
    if(echo?.strike){shock=.09;if(echo.hit)horror.play('hurt')}
    const alert=echo&&echo.t<1?cues[echo.roots?2:1]+' · '+cues[4]:''
    ghost=!!shot?.ghost
    if(shot){
      if(shot.cue){
        horror.play(shot.cue)
        brain.signal(p.x,p.z);layers?.silence();dread?.silence()
        if(shot.cue==='impact'){
          shock=0
          if(shot.hit){w.hurt(w.mild?58:115+12*count);horror.play('hurt')}
          else if(w.hp>0)award('skyfall')
        }
      }
      if(shot.move){j.x=shot.move.x;j.z=shot.move.z}
      j.y=field.floor(j.x,j.z)+shot.rise
      d=hypot(p.x-j.x,p.z-j.z)
      jaw.rotation.y=Math.atan2(p.x-j.x,p.z-j.z)
      monster.pose(f.dt,h,false,shot.slam,shot.launch,false,false,d,field.floor,false,p,false,false,
        track.reach(j,h),{...shot,mode:shot.slam?'attack':'coil'},count,w.reduced)
      red.position.copy(j);red.position.y+=Math.min(h*.45,3)
      red.intensity=(1-shot.dissolve)*(.38+shot.slam*3.5)
      return {near:ghost?0:clamp(1-d/26,0,1),beam:false,d,warning:shot.warn?(drop?cues[3]:text.warnings[2]):alert}
    }
    const result=brain.step({
      pressure:sky.aggressive(),
      dt:active?f.dt:0,distance:d,clear,walking,running:f.run,lit:f.light,angle:targetAngle,pitch:w.pitch,
      baseY:field.floor(j.x,j.z)-p.y-w.eye,stature:h,
      pages:count,mild:w.mild,road:false,x:p.x,z:p.z,atTrail:hypot(trail.x-j.x,trail.z-j.z)<.79,contact:d<r+1.08,
      woods:{ground,origin:j,trunks:field.trunks,yaw:w.yaw,
        view:Math.atan(1/w.camera.projectionMatrix.elements[0]),reduced:w.reduced,
        blocked:!active||tuning>=0||w.hp<=0,excluded:reserved}
    })
    busy=['strike','surge','coil','recoil'].includes(result.phase)||result.dissolve>0||result.climb>0
    if(result.mode==='shift'&&result.changed&&result.landing){
      const {x,z}=result.landing
      horror.play('blink')
      j.set(x,field.floor(x,z),z)
      jaw.rotation.y=Math.atan2(p.x-x,p.z-z)
      d=hypot(p.x-j.x,p.z-j.z);clear=ground.clear(j.x,j.z,p.x,p.z,.12);targetAngle=facing(j.x,j.z)
    }
    const pan=-Math.sin(targetAngle)
    const {phase,x,z,entry,speed,beam,spent,blind}=result
    const quiet=['observe','freeze','hide','distort','shift'].includes(result.mode)
    const search=phase==='search'||phase==='listen'||phase==='still'||quiet
    const attack=active?result.strike:0,tension=active?result.wind:0
    const startX=j.x,startZ=j.z
    const withdrawing=result.mode==='retreat'
    const stride=withdrawing&&active?speed*f.dt:active&&(!clear||d>r+.27)?Math.min(Math.max(0,d-bodyGap(h)),speed*(signal===3?.76:1)*f.dt):0
    const moving=track.step(j,h,x,z,stride,f.time,entry||result.changed)
    j.y=field.floor(j.x,j.z)
    const yaw=phase==='still'||result.mode==='freeze'?jaw.rotation.y:withdrawing?Math.atan2(p.x-j.x,p.z-j.z):(moving?Math.atan2(j.x-startX,j.z-startZ):Math.atan2(x-j.x,z-j.z))+(phase==='search'?Math.sin(f.time*1.41)*.81:0)
    const delta=yaw-jaw.rotation.y
    jaw.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-f.dt*(search?2.45:9)))
    if(active&&entry&&!quiet){
      if(phase==='strike')horror.play('rush')
      if(phase==='coil'||phase==='strike')w.sound('rush',pan)
      if(phase==='surge'||phase==='listen'&&d<19)w.sound('growl',pan)
    }
    if(result.hit&&active){
      const damage=(w.mild?63:137)+count*(w.mild?7:22)
      clench=0
      w.hurt(damage);w.sound('impact',pan);horror.play('hurt')
    }
    const pounce=Math.max(ease(attack,.54,.97),1-ease(clench,.14,.45))
    monster.pose(f.dt,h,moving,attack,tension,phase==='surge'||sky.aggressive(),phase==='listen'||phase==='still'||quiet,
      d,field.floor,false,p,beam,spent,track.reach(j,h),{...result,pounce},count,w.reduced)
    red.position.copy(j);red.position.y+=Math.min(h*.49,3.5)
    red.intensity=(.1+.15*result.breath+attack*.85+tension*.4)*(w.mild?.54:1)*(1-result.dissolve)*(quiet?.23:1)
    const near=clamp(1-d/26,0,1)
    const hush=(dread?.update(f,result,j,clear,count,!w.mild&&!w.reduced)??0)
    layers?.update(f.time,quiet?'still':phase,targetAngle,quiet?0:result.breath,clear,tension,w.mild,beam,spent,result.charge,hush)
    if(!quiet&&near>.26&&f.time>pulse){
      pulse=f.time+1.7-near*1.08;w.sound('pulse',pan)
    }
    if(d<9&&!pursuit&&!search){pursuit=true;w.music('chase')}
    if((d>18||blind>3.1)&&pursuit){pursuit=false;w.music('forest')}
    const caption=quiet?-1:phase==='surge'||phase==='strike'?3:phase==='coil'?2:spent?4:phase==='listen'?0:phase==='search'?1:-1
    const warning=active&&caption>=0&&d<24?text.warnings[Math.max(0,caption)]:''
    return {near,beam,d,warning:alert||warning}
  }
  function nextSignal(){
    const destination=relays[signal===1?1:0]
    return text.find+' · '+text.sites[destination.site]
  }
  function radio(f:Frame,busy:boolean,danger:string){
    let nearby=-1
    const p=w.pos
    for(const [k,s] of relays.entries()){
      const tuned=!!(signal&(1<<k))
      s.animate(f.time,tuned?1:tuning===k?charge:0,tuned,w.reduced)
      if(tuned||busy)continue
      const d=hypot(s.x-p.x,s.z-p.z)
      if(d>3.1)continue
      const r=Math.min(1,.86/Math.max(.01,d))
      if(!field.clear(p.x,p.z,s.x+(p.x-s.x)*r,s.z+(p.z-s.z)*r))continue
      if(!(prompted&(1<<k))){
        prompted|=1<<k
        w.say(text.mission,3.8)
        w.sound('click',-Math.sin(facing(s.x,s.z)))
      }
      if(d<2.1)nearby=k
    }
    if(tuning!==nearby||!f.use)charge=0
    tuning=nearby
    if(tuning<0)return false
    if(f.use){
      const step=Math.floor(charge*4)
      charge=Math.min(1,charge+f.dt/1.65)
      if(Math.floor(charge*4)>step&&charge<1)w.sound('click',charge-.5)
    }
    if(charge>=1){
      signal|=1<<tuning
      charge=0
      w.sound('chime',tuning===0?-.44:.44)
      if(signal===3){
        w.hurt(-300)
        rest=Math.max(3,rest);brain.signal(w.pos.x,w.pos.z)
        w.say(text.heard,5)
      }else w.say(nextSignal(),5)
      award('radio',signal===3?2:1)
      save({relay:tuning})
      tuning=-1
      return false
    }
    w.hud(text.frequency+(signal?'  1/2':'  0/2')+danger,'27.1 MHz   ·   '+Math.floor(100*charge)+'%',text.hold)
    return true
  }
  function explore(f:Frame){
    const p=w.pos
    if(climbway.tick(f)){
      const upper=climbway.state
      if(!above){resetAttack();horror.silence();jaw.position.y=field.floor(jaw.position.x,jaw.position.z);layers?.silence();dread?.silence();ambushPoint.copy(jaw.position);ascent=0;wallSide=upper.side}
      limbs?.update(f,upper)
      if(!froze&&upper.phase==='ladder'&&upper.y>=10&&upper.velocity>0){
        // Freeze the actual pose at the threshold. Only the sound stops.
        still=0;limbs?.silence(true);elm?.pause();horror.silence()
        w.camera.position.copy(p);w.camera.position.y+=w.eye
        w.camera.rotation.set(w.pitch,w.yaw,0,'YXZ')
        freeze.begin();w.cinematic=true;w.sound('pulse');w.hud('');w.say('',0)
        return 0
      }
      // Slip behind the tanks while the visitor climbs. The old ground
      // hitbox is kept out of the platform controller until dismount.
      above+=f.dt
      ascent=T.MathUtils.damp(ascent,upper.danger,upper.danger>ascent?11:3.3,f.dt)
      // Crest the deck before the grip window closes. The rope still
      // follows the original load curve and the input deadline is unchanged.
      const under=ascent*(2-ascent)
      const side=upper.side
      const veil=ease(upper.y,1.9,3.8)*(1-ease(upper.y,6,9))
      if(upper.y>=4){
        // Keep the same wall even when the walker crosses the centre line.
        // Feet follow the masonry, with the head cresting the deck at the hit.
        const height=15.4+.29*ease(stature,3,7)-stature*1.01
        jaw.position.set(20+wallSide*(1.08+.08*Math.sin(f.time*2)),.14+under*height,-32.8+under*(.128*stature-.51))
        jaw.rotation.y=Math.atan2(p.x-jaw.position.x,p.z-jaw.position.z)
      }else jaw.position.copy(ambushPoint)
      // The visitor can see it ascend the industrial structure from either side.
      monster.pose(f.dt,stature,under>.1,under*.34,under*.62,false,under<.03,14,under>.04?undefined:field.floor,false,p,false,false,undefined,
        {climb:under*.77,dissolve:veil,mode:under>.1?'coil':'observe'},count,w.reduced)
      red.position.copy(jaw.position);red.position.y+=stature*.47
      red.intensity=.12+.55*under
      if(upper.phase==='bridge'&&under>.12&&f.time>recover){
        recover=f.time+14;w.sound('rush',-.6*side)
      }
      if(upper.phase==='ground'){
        above=0;rest=2;brain.signal(p.x,p.z);routeAt=-1
      }
      return upper.danger
    }
    const walking=w.move(f,canWalk,3.55,7.15)
    p.y=field.floor(p.x,p.z)
    const hit=hunt(f,walking)
    if(w.hp<=0)return hit.near
    let i=-1,d=hypot(p.x-car[0],p.z-car[1])
    if(count<7){
      d=1e6
      for(let k=0;k<7;k++)if(!(mask&(1<<k))){
        const [x,z]=places[k],r=hypot(x-p.x,z-p.z)
        if(r<d){i=k;d=r}
      }
    }
    const [x,z]=i===-1?car:places[i]
    const can=i===-1?d<3.36:d<2.46&&field.clear(p.x,p.z,x,z,.06)
    const target=i===-1?text.carLabel:text.sites[i]
    if(routeAt<f.time||routeId!==i){
      guide=path(p.x,p.z,x,i===-1?z+2.7:z)
      routeAt=f.time+.27;routeId=i
    }
    const clue=can?target:arrow(guide[0],guide[1])+'  '+target+' · '+Math.ceil(d)+' '+text.metre
    if(i>=0){
      const o=letters[i]!
      const calling=i===0&&count===0&&!can
      o.flame.material.opacity=w.reduced?(calling?.95:.74):calling?.83+.15*Math.sin(f.time*3):.74+.08*Math.sin(f.time*3)
    }
    ember.position.set(x,2,z+.34)
    ember.intensity=i===0&&count===0&&!can?6.6:3.8
    const prompt=can?(i===-1?text.start:text.read):''
    const danger=hit.warning?'   ◈ '+hit.warning:hit.near>.44?'   ◈ '+Math.ceil(hit.d)+' '+text.metre+(hit.beam?' ❄':''):''
    if(radio(f,can,danger))return hit.near
    let extra=''
    if(!can&&signal&&signal<3){
      const s=relays[signal===1?1:0]
      extra='\n27.1  '+arrow(s.x,s.z)+'  '+text.sites[s.site]+' · '+Math.ceil(hypot(p.x-s.x,p.z-s.z))+' '+text.metre
    }
    const phase=form()
    const notice=elapsed<changeUntil?'\n'+cues[phase-1]:''
    if(hit.warning||notice||prompt)extra=''
    w.hud((phase?numerals[phase]+'   /   ':'')+text.pages+' 0'+count+' / 08'+danger,clue+extra+notice,prompt||climbway.prompt())
    if(can&&f.pressed){
      if(i===-1)stageTo('drive')
      else {collect(i);showPaper(f)}
    }
    return hit.near
  }
  function drive(f:Frame){
    const c=w.camera,b=chassis.position,stalker=jaw
    red.intensity=0;ember.intensity=0
    if(stage==='drive'){
      const u=ease(elapsed,0,9.5)
      b.z=185-u*91
      const t=Math.min(1,elapsed/9.5)
      const speed=6*91/9.5*t*(1-t)
      vehicle.update(185-b.z,speed,elapsed>6.8)
      engine?.update(speed,0,elapsed>6.8,0,100,0,f.time,w.mild)
      b.x=.53*Math.sin(Math.PI*u*2)
      followCar(ease(elapsed,.5,5.7))
      w.hud(text.salt,'07 / 08')
      if((f.skip||f.pressed)&&elapsed<5&&!roadStart)w.line('',0)
      if(elapsed>=9.5||f.skip||f.pressed)stageTo('turn')
    }else if(stage==='turn'){
      const stare=turnView(c,b.z,elapsed,w.reduced)
      stalker.position.set(-1.51,0,b.z+21-17.8*ease(elapsed,.8,4.72))
      stalker.rotation.y=Math.PI
      monster.pose(f.dt,5.75,elapsed<4.7,0,stare,false,true,4,undefined,true,c.position,false,false,undefined,undefined,7,w.reduced)
      engine?.update(0,0,true,-1.51,stalker.position.z-b.z,stare,f.time,w.mild)
      ember.color.setHex(0x9bd9dd)
      ember.position.set(-2.51,5.63,stalker.position.z+.61)
      ember.intensity=7.8*stare
      red.position.set(-1.51,3.8,stalker.position.z-1.6);red.intensity=w.mild?4:11
      if(elapsed>=2.62&&!warn){warn=1;w.sound('growl',.2)}
      w.hud(text.shadow)
      if(elapsed>=4.77||f.skip||f.pressed)stageTo('chase')
    }else if(stage==='chase'){
      const state=advance(f.dt,f.right,f.forward,f.use||f.skip,w.mild)
      const {steer,brake,rolling,next,hit,pass,stopping,damage}=state
      b.x=state.x;b.z=state.z
      vehicle.update(185-b.z,rolling,brake>0||stopping)
      w.pos.copy(b)
      chassis.rotation.y=-steer*.083
      vehicle.wheel.rotation.z=-steer*.71
      hands.update(steer,brake,f.time,w.reduced)
      wet.update(elapsed,b.z,w.reduced)
      // Warm spill from successive lamps on the driver's fingers and glass.
      ember.color.setHex(0xffcc98)
      ember.position.set(b.x-.44,1.36,b.z+.014)
      ember.intensity=.12+(w.reduced?.04:.24*(.5+.5*Math.cos(b.z*.1*Math.PI))**4)
      // It overtakes the driver on the shoulder and falls back when the next barrier approaches.
      const {x,z,turn,reach,twist,ahead,snatch,rush}=overtake(elapsed,f.dt,brake>0,b.x,b.z-roadEnd,w.mild,w.reduced)
      if(ahead>.85&&!startled){
        startled=true;horror.play('rush');w.sound(w.mild?'rush':'growl',clamp((x-b.x)*.34,-1,1))
      }else if(ahead<.1)startled=false
      const takeoff=w.mild||w.reduced?0:1-ease(b.z-roadEnd,11,19)
      if(takeoff>0&&stalker.position.y===0)horror.play('launch')
      stalker.position.set(x,18*takeoff,b.z+z)
      stalker.rotation.y=turn
      red.position.set(x+.85,4.4,stalker.position.z-1.6+3.6*twist)
      red.color.setHex(w.mild?0xf38352:0x9eb7c8)
      red.intensity=(w.mild?1.5:5.7)*rush*(1+1.6*reach)*(1-takeoff)
      monster.pose(f.dt,5.75,true,rush*.55,rush,true,false,Math.max(3,hypot(x-b.x,z)),undefined,true,b,false,false,undefined,
        {pounce:snatch,glass:true,launch:takeoff,rise:stalker.position.y,dissolve:ease(takeoff,.55,.88)},7,w.reduced)
      if(hit>=0){
        gates.hit(hit,lanes[hit],w.reduced)
        w.sound('impact',-lanes[hit])
      }else if(pass>=0)w.sound('rush',-lanes[pass])
      if(damage){
        w.hurt(damage);horror.play('hurt')
        if(state.done)w.sound('impact')
      }
      const straight=next===detour.length
      const metres=Math.max(1,Math.ceil(b.z-(straight?roadEnd:detour[next])))
      const cue=straight?(stopping?'✓ ':'↓ '):(lanes[next]===1?'→ ':'← ')
      w.hud(straight?text.brakes:text.steer+(w.touch?'  ⇆':'  ·  A / D  ⇆'),cue+metres+' '+text.metre,straight&&!stopping?text.brakes:'')
      const shake=w.reduced?0:brake*.026*Math.sin(32*f.time)
      c.position.set(b.x-.382,1.315+shake,b.z-.074)
      c.lookAt(aim.set(b.x+steer*.69,1.57,b.z-18))
      rear.update(f.time,f.dt,x-b.x,z,brake>0||stopping,reach)
      engine?.update(rolling,steer,brake>0||stopping,x-b.x,z,rush,f.time,w.mild)
      if(state.done&&w.hp>0){
        if(!damage)w.sound('click',-.55)
        stageTo('verge')
      }
    }
    gates.update(f.time,f.dt,b.z,w.reduced)
  }
  function breakWorld(f:Frame){
    const c=w.camera
    const t=elapsed
    w.hud(text.fault,'08 / 08')
    rewind.update(t,w.mild)
    if(t<4.2){
      quake.split(t)
      const phase=ease(t,0,4.1)
      const k=w.reduced?1:phase*(.21+.79*phase**2)
      const shake=w.reduced?0:(1-ease(t,1.35,2.7))*.054*Math.sin(39*t)
      const sweep=w.reduced?0:Math.sin(Math.PI*phase)
      c.position.copy(initial).lerp(aim.set(1.4,w.reduced?57:82,-136),k)
      c.position.x+=sweep*3.1
      c.position.z+=sweep*2.7
      c.position.y+=shake
      const lift=ease(t,1.28,2.69)
      if(w.reduced)c.lookAt(0,1.7,-139.8)
      else c.lookAt(aim.set(0,.1+lift*1.6,-145+lift*5.2))
      if(w.scene.fog instanceof T.FogExp2)w.scene.fog.density=.028*(1-.79*k)
      red.position.set(0,1.5,-145);red.intensity=w.mild?8:13
      // As the road tears, fibre tries to bridge the gap. Limit its reach
      // to the last few metres of tarmac, even after a short final sprint.
      const surge=ease(t,.14,2.28)
      const h=rise(f.dt)
      const stop=Math.min(9,Math.max(0,anchor.z+135))
      roadHunt.step(jaw.position,h,anchor.x,anchor.z-stop,surge>0&&surge<1?stop*f.dt*6*(t-.14)*(2.28-t)/2.14**3:0,f.time,false)
      const reach=Math.min(6.7,Math.max(.5,jaw.position.z+141))
      monster.pose(f.dt,h,surge>0&&surge<1,.73*surge,1-lift,false,false,reach,undefined,true,undefined,false,false,roadHunt.reach(jaw.position,h),undefined,7,w.reduced)
    }else{
      if(!orbital){
        road.visible=chassis.visible=jaw.visible=atmosphere.visible=false
        red.intensity=0
        if(w.scene.fog instanceof T.FogExp2)w.scene.fog.density=0
        w.scene.background=new T.Color(0x02030a)
        orbital=true
      }
      const u=t-4.2
      const dist=quake.orbit(u,c.aspect,w.reduced||w.mild)
      const pull=ease(u,0,2.1)*(1-ease(u,7.37,8.75))
      const pan=w.reduced?0:Math.sin(Math.PI*pull)
      c.position.set(.66*pan,.39*pan,w.reduced?orbitDistance(c.aspect):dist)
      c.lookAt(aim.set(0,0,0))
    }
    if(!transitioned&&(t>12.95||f.skip||f.pressed)){transitioned=true;rewind.dispose();w.done()}
  }
  let lastMild:boolean|undefined
  return {
    ready:maps.ready.then(t=>[...t,...skin.maps.filter(map=>map!==null),...letters.flatMap(x=>x?[x.texture]:[])]),
    warmup(r){if(!roadStart||stage!=='verge')rear.warmup(r)},
    defeat(t){
      if(w.reduced||w.mild||w.driving||stage!=='woods'||above)return
      if(!fallen)deathView.copy(w.camera.position)
      fallen=t
      const node=jaw.getObjectByName('skull')!
      socket.set(0,.146,.114);node.localToWorld(socket)
      // Reframe the existing attacker. Never spawn a second face in the lens.
      const k=ease(t,0,.81)
      w.cinematic=true
      w.camera.position.lerpVectors(deathView,socket,k*.83)
      const end=aim.copy(socket).sub(w.camera.position).normalize()
      aim.copy(w.camera.position).add(end)
      w.camera.lookAt(aim);w.camera.rotateZ(-.32*k)
    },
    beforeRender(r){
      // Clear only the centre and the readouts. Keep movement, pause and exit live.
      w.ui?.classList.toggle('cr-snared',clench<.39&&!w.cinematic&&!above&&!w.mild&&!w.reduced)
      // The main loop sets the walk camera after tick. Frame the real head
      // here without taking away control or changing the next movement yaw.
      if(stage==='woods'&&w.hp>0&&!w.cinematic&&!above&&!w.reduced&&!w.mild){
        const c=w.camera
        if(clench<.49){
          const node=jaw.getObjectByName('skull')!
          const k=ease(clench,0,.074)*(1-ease(clench,.17,.49))
          node.localToWorld(socket.set(-.02,.108,.125))
          node.getWorldDirection(forward)
          aim.copy(socket).addScaledVector(forward,.37*stature/3)
          attacker.setFromRotationMatrix(rotation.lookAt(aim,socket,c.up))
          c.position.lerp(aim,k)
          c.quaternion.slerp(attacker,k);c.rotateZ(-.13*k)
        }
        if(shock<.49){
          const k=(1-shock/.49)**2
          c.position.y-=.14*k*Math.cos(shock*48)
          c.rotateZ(.047*k*Math.sin(shock*32))
        }
      }
      if(stage==='chase')rear.draw(r)
      else if(stage==='verge'||stage==='rupture')quake.maps.warm(r)
    },
    resume(){fx?.resume()},
    pause(){duel?.pause();fx?.pause();horror.silence();elm?.pause();layers?.silence();dread?.silence();limbs?.silence(still>=0)},
    dispose(){duel?.dispose();guest?.dispose();fx?.dispose();w.ui?.classList.remove('cr-snared');horror.dispose();elm?.dispose();dread?.dispose();limbs?.dispose();quake.maps.close();rewind.dispose();layers?.dispose();engine?.dispose();rear.dispose();leaf.dispose()},
    tick(f){
      if(lastMild!==w.mild){
        lastMild=w.mild
        monster.comfort(w.mild)
        red.color.setHex(w.mild?0xf38352:0x8d7069)
      }
      if(transitioned)return
      if(still>=0){
        const dt=f.skip?4:f.mediaDt??f.dt,previous=still
        still+=dt
        if(!f.skip&&previous<.78&&still>=.78)fx?.say('whisper')
        if(!f.skip&&previous<3.12&&still>=3.12)fx?.ladder()
        fx?.snow(still,.42*ease(still,3.17,3.31)*(1-ease(still,3.4,3.78)))
        if(!freeze.tick({...f,dt})){
          still=-1;froze=true;w.cinematic=false;fx?.clear()
          if(!f.skip)award('hourglass')
        }
        return
      }
      if(stage==='woods'&&count===7&&reading<0&&!dive&&!seen&&guest){
        if(!w.cinematic){
          w.cinematic=true;jaw.visible=false
          layers?.silence();horror.silence();dread?.silence();limbs?.silence();elm?.pause()
        }
        const state=guest.tick(f)
        if(state==='playing'||state==='waiting')return
        guest.dispose();fx?.clear();jaw.visible=true;w.cinematic=false;seen=true
        if(state==='finished')award('seventh')
        resetAttack();rest=3;routeAt=-1
        const [gx,gz]=path(w.pos.x,w.pos.z,car[0],car[1]+2.7)
        w.yaw=Math.atan2(w.pos.x-gx,w.pos.z-gz);w.pitch=0
        if(state!=='unavailable')save({last:lastSite})
        return
      }
      elapsed+=f.dt
      if(stage==='woods')drift?.(f.time,!!(mask&1))
      if(stage==='verge'||stage==='rupture')quake.maps.advance(f.dt)
      let close=0
      if(reading>=0){showPaper(f);return}
      monster.evolve(form())
      if(stage==='verge'){
        if(!duel&&round>=0)ambush()
        if(duel){
          if(!duel.tick(f))return
          duel.dispose();duel=undefined;round=-1
        }else if(!bite(f,engine))return
        else if(w.cycle){ambush();return}
        else w.victory?.('forest:0')
        award('maw');w.driving=false;collect(7);showPaper(f);return
      }else if(stage==='woods'){
        field.roofs?.update(f.dt)
        close=explore(f)
        if(reading<0)elm?.tick(f)
        // The beam is half a metre from the rungs. Compensate at the source
        // so that the paint and leather remain readable at arm's length.
        if(above){
          const s=climbway.state
          w.beam=s.phase==='ladder'?2.4+31*ease(s.y,14,15):s.phase==='bridge'?30:54
        }
      }
      else if(stage==='rupture')breakWorld(f)
      else drive(f)
      if(stage==='woods')sway?.(climbway.sample)
      if(road.visible)landslide(chassis.position.z,f.time,w.reduced)
      if(!orbital&&stage!=='rupture')weather(f,road.visible,close)
    }
  }
}
