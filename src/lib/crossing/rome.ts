import {lastStand} from './last-stand'
import {encore} from './rome-encore'
import {witness} from './rome-bruno'
import {award} from '../awards-game'
import {parkMaps} from '../park-maps'
import {garage,garageRetry} from './rome-garage'
import {fleetCar} from './rome-fleet-car'
import {readBuild,specs,type CarId,type Build} from './rome-fleet'
import {retort} from './rome-retort'
import {overdrive} from './rome-overdrive'
import {scoreFor} from './rome-drift'
import {speedCap} from './rome-line'
import {roadWater} from './rome-water'
import {crossingAt,rampPitch,releaseAt,sealTime,throughXII,thresholdTime,unlock} from './rome-entry'
import {shotClock} from './rome-clock'
import {doorX,exitDuration,handoffX,onRoof,roofY} from './rome-rooftop'
import {portion} from './staging'
import {vigil} from './rome-vigil'
import {nightShop} from './rome-checkout'
import {cart,panel} from './rome-basket'
import {rigLine} from './rome-cable'
import {rideTimeline,type RideTimeline} from './rome-sling'
import {vaultAudio} from './rome-foley'
import * as T from 'three'
import type {Factory,Frame} from './api'
import labels from './rome-hud.json'
import {bellsAt as gates,createRide} from './rome-street'
import {Art,amphitheatre,city,clamp,district,group,halo,passage,pi,prng,rung,shards,street,riding,tau,vec,yaw,along,type Track} from './rome-art'

type Built<T> = T extends Generator<void,infer R> ? R : never
type Area='store'|'street'|'vault'|'roof'
type Save={area:Area;evolution?:number;encore?:boolean;food:number;meters:number;count:number;bells:number;chase?:boolean;cups?:number;hp?:number;score?:number;build?:Build;garageUnlocked?:boolean}
const angle=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
const ar=(n:number)=>['↑','↖','←','↙','↓','↘','→','↗'][(8+Math.round(angle(n)*8/tau))%8]
export const create:Factory=(w,raw)=>{
  const {scene,pos,high}=w
  const key=w.lang as keyof typeof labels
  const text=Object.hasOwn(labels,key)?labels[key]:(w.it?labels.it:labels.en)
  const resume=raw as Partial<Save>|undefined
  const valid=(n:unknown,max:number)=>Number.isFinite(n)?clamp(Math.trunc(n as number),0,max):0
  let area:Area=resume?.area&&['street','vault','roof'].includes(resume.area)?resume.area:'store'
  let food=valid(resume?.food,7),count=valid(resume?.count,12),bells=valid(resume?.bells,7)
  let s=valid(resume?.meters,area==='street'?street.size:passage.size)
  let seenEncore=resume?.encore===true
  let cups=valid(resume?.cups,3)
  const savedHP=valid(resume?.hp,1200)
  if(savedHP)w.hp=savedHP
  let car:ReturnType<typeof fleetCar>|undefined,score:ReturnType<typeof overdrive>|undefined
  let pending=false,loadingSince=0
  let build=readBuild(resume?.build)
  let garageUnlocked=resume?.area==='store'&&resume.garageUnlocked===true
  let lift:ReturnType<typeof garage>|undefined
  // Coffee progress and the chosen garage car are independent. Never
  // fabricate three espressos in the save or in the achievement engine.
  function vehicle():Build|undefined{
    if(build)return build
    if(cups===3)return {id:'diablo',paint:0,tune:0}
  }
  let queuedScore:ReturnType<typeof overdrive>|undefined,dodgeMix=false
  function cancelScore(){
    queuedScore?.dispose()
    queuedScore=undefined
  }
  function prepared(id:CarId){
    if(!queuedScore||dodgeMix!==(id==='dodge')){
      cancelScore()
      dodgeMix=id==='dodge'
      queuedScore=overdrive(w,0,scoreFor(id))
    }
    return !!updateCity&&!!ride&&queuedScore.ready()
  }
  function select(selection:Build,carry:Map<CarId,T.Group>){
    car?.dispose();car=undefined
    score?.dispose();score=undefined
    build={...selection}
    prepareCar(carry)
    // The secret exit bypasses the register, including the checkout award.
    lift?.dispose();lift=undefined
    w.say('',0)
    enter('street')
    w.cinematic=true
    w.hud('')
  }
  function prepareCar(carry?:Map<CarId,T.Group>){
    const chosen=vehicle()
    if(!chosen||car||area==='roof'||area==='vault')return
    const atGate=area==='street'&&s>=Math.floor(street.size)
    const track=scoreFor(chosen.id)
    car=fleetCar(w,roads,chosen,carry,track,atGate)
    if(!atGate){
      score=carry&&queuedScore?queuedScore:overdrive(w,area==='street'?resume?.score??0:0,track)
      if(carry)queuedScore=undefined
    }
    loadingSince=performance.now()
  }
  let title:HTMLElement|undefined,shadow:T.Mesh|undefined
  function loading(active:boolean){
    if(!active){title?.remove();title=undefined;return}
    if(!w.ui)return
    if(title){
      const progress=car?.transfer
      if(progress?.total){
        const {id,bytes,total}=progress
        const caption=title.querySelector('small')!,bar=title.querySelector('progress')
        const remaining=bytes<total
        const info=(id===vehicle()?.id?'ROMA  /  02':specs[id].name)+'  ·  '+
         (remaining?(bytes/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB':'3D  …')
        if(caption.textContent!==info){
          caption.textContent=info
          if(bar){bar.max=total;bar.value=bytes}
        }
      }
      return
    }
    title=document.createElement('div')
    title.setAttribute('role','status')
    title.className='rm-ignition'
    title.style.cssText='position:absolute;inset:0;pointer-events:none;display:grid;place-content:center;justify-items:center;gap:14px;color:#d9ebe4;background:radial-gradient(ellipse at 50% 110%,#163330,#050a0e 68%);font:500 clamp(14px,3vw,26px) system-ui;letter-spacing:.06em'
    const tag=document.createElement('small'),bar=document.createElement('progress')
    tag.textContent='ROMA   /   02'
    tag.style.cssText='color:#88dac9;font:12px monospace;letter-spacing:.1em;max-width:90vw;text-align:center'
    const name=specs[vehicle()!.id].name
    bar.setAttribute('aria-label',name)
    bar.style.cssText='accent-color:#83dec9;width:min(52vw,265px);height:4px'
    title.append(tag,name)
    if(!w.reduced)title.append(bar)
    w.ui.prepend(title)
  }
  function park(){
    car?.park()
    if(!car||shadow)return
    shadow=new T.Mesh(new T.PlaneGeometry(3.55,5.75).rotateX(-pi/2),
      new T.MeshBasicMaterial({map:a.contact,color:0x050608,transparent:true,opacity:.93,depthWrite:false}))
    shadow.position.set(103.2,.048,-.63);shadow.rotation.y=pi/2+.51
    roads.add(shadow)
  }
  let checkpointAt=0,flight:RideTimeline|undefined,damageTimer=0,footfall=0
  const a=new Art(),main=group(scene),shop=group(main),roads=group(main),ruins=group(main)
  ruins.visible=roads.visible=false
  const reply=retort(w,text.retort)
  let threshold=-1,closeTime=0
  const entry=shotClock(w.audio?.ctx)
  const glance=new T.Quaternion()
  let vault:Built<ReturnType<typeof amphitheatre>>|undefined
  let updateCity:Built<ReturnType<typeof city>>|undefined
  let till:Built<ReturnType<typeof nightShop>>|undefined
  let guard:Built<ReturnType<typeof vigil>>|undefined
  let line:ReturnType<typeof rigLine>
  let guest:ReturnType<typeof witness>|undefined
  let arrival=-1,spokenTime=-1,gateRequested=false,finished=false
  const exit=vec(doorX,roofY,0)
  const departure=shotClock(w.audio?.ctx)
  let departing=false
  const sun=new T.DirectionalLight(0xffcbae,1.22),fill=new T.HemisphereLight(0x9abde4,0x684239,1.25)
  sun.position.set(1,1.95,-1.7)
  const glow=new T.PointLight(0xff6318,24,18,1.72),warning=new T.PointLight(0xff1504,0,11,1.8)
  // Three local lights in addition to the camera light, just like the shop:
  // overhead lamp, sentinel rim and brake light (later, the next relic).
  const accent=new T.PointLight(0xff1a07,0,4.6,1.8)
  scene.add(sun,fill,glow,warning,accent)
  const vaultSky=new T.Color(0x160f11)
  const vaultLamp=new T.Color(0xff6318)
  const sky=new T.Color(0x3e5264),fog=new T.FogExp2(sky,high?.008:.013)
  scene.background=sky;scene.fog=fog
  const beacons=gates.map((d,i)=>{
    const b=group(roads),hd=riding.heading(d)
    b.position.copy(riding.point(d,1.88));b.rotation.y=hd
    // The bells hover above the right lane. A rider can pass beneath the bell.
    a.put(b,'round',0x2d2726,2.77,2.24,0,.112,4.48,.112,0,'iron')
    a.box(b,0x354039,1.35,4.41,0,2.93,.11,.115,0,'iron')
    a.put(b,'cone',0x75fff9,0,3.825,0,1.047,1.128,1.047,0,'light')
    a.put(b,'round',0x48cbef,0,3.31,0,1.15,.095,1.15,0,'light')
    a.put(b,'ball',0xffd698,0,3.159,0,.315,.354,.315,0,'light')
    halo(b,0x53ffdf,0,3.731,0,3.5,3.5)
    a.put(b,'pool',0x42ffef,0,.04,0,3.66,1,13.445,0,'sheen')
    b.visible=!(bells&(1<<i))
    return b
  })
  const dash=group(main)
  for(const side of [-1,1])a.box(dash,0x75f8af,side*.276,0,0,.68,.056,.057,0,'light',0,side*.63)
  halo(dash,0x3bea9b,0,0,0,1.68,.74,.34)
  const sound=vaultAudio(w.audio)
  const cable=shotClock(w.audio?.ctx)
  const random=prng(393),drops=new Float32Array((high?920:265)*6)
  for(let i=0;i<drops.length;i+=6){
    const x=(random()-.5)*38,y=random()*20,z=(random()-.5)*38
    drops.set([x,y,z,x+.052,y+.46,z+.024],i)
  }
  const geo=new T.BufferGeometry(),rainArray=new T.BufferAttribute(drops,3)
  geo.setAttribute('position',rainArray)
  const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc2d5e0,transparent:true,opacity:.22,depthWrite:false}));scene.add(rain)
  warning.visible=false
  glow.visible=area!=='store'
  // Only the area at the checkpoint is needed before the first playable frame.
  // Build into hidden parents, then publish the controls and visuals together.
  const water=roadWater(w,a.mats.wet)
  let clock=0,frameTime=0
  // Only enqueue models built after opening. The initial scene is already
  // prepared by run.ts with the gameplay clock stopped.
  const prepareCity:T.Group[]=[]
  let mirrorPass=false
  // compile() links the shaders but Three defers querying their uniforms
  // until the first draw. Resolve at most one ready program per tick, never
  // wait synchronously for a link on devices without the parallel extension.
  let inspected=0
  function prepareUniforms(r:T.WebGLRenderer){
    const program=r.info.programs?.[inspected]
    if(!program)return
    const gl=r.getContext()
    const ext=gl.getExtension('KHR_parallel_shader_compile')
    if(!ext||!program.program||!program.usedTimes){inspected++;return}
    if(gl.getProgramParameter(program.program as WebGLProgram,ext.COMPLETION_STATUS_KHR)){
      program.getUniforms()
      inspected++
    }
  }
  function* streets(){
    const reveal=yield* city(a,roads,high)
    yield* a.flush()
    if(s<Math.floor(street.size))ride=yield* createRide(w,roads,text,harm,accent,a.contact,()=>({cups,build:vehicle(),car,score}))
    updateCity=reveal
  }
  function* arena(){
    const fromRoof=area==='roof'
    const model=yield* amphitheatre(a,ruins,high,fromRoof)
    yield
    line=rigLine(w,model.route)
    yield
    if(!fromRoof)guard=yield* vigil(w,group(ruins),a,sound,text,glow,warning)
    yield* a.flush()
    // The cashier may have sent us outside while these batches were built.
    guard?.reset()
    if(area==='street'||area==='store')guest=witness(ruins)
    vault=model
    showArena()
  }
  function showArena(){
    ruins.visible=!!vault&&(area==='roof'||area==='vault'||area==='street'&&street.size-s<290)
    if(vault){
      vault.door.visible=area==='street'||area==='vault'
      vault.route.visible=area==='vault'||area==='roof'||(area==='street'&&street.size-s<150)
      vault.open(area==='vault'&&s<9?1:0)
    }
  }
  function* opening(){
    prepareCar()
    // Take the room's transfer before spending several frames building the arena.
    if(area==='vault'&&!count)cameo.prime()
    if(area==='store'){
      lift=garage(w,main,build,select,{ready:prepared,cancel:cancelScore},{
        unlocked:garageUnlocked,
        // Commit before starting any lift, car or music loads. Never save
        // the digits, an in-flight transition or a fictitious car choice.
        accept(){garageUnlocked=true;save()}
      })
      till=yield* nightShop(w,a,shop,text,items=>{food=items;save()})
      yield* a.flush()
    }else{
      if(area==='street')yield* streets()
      if(area!=='street'||street.size-s<850)yield* arena()
    }
    enter(area,s,false)
  }
  function* remaining(){
    if(area==='store'){
      yield* till!.prepare()
      yield* streets()
      // The mirrors, gloves and LCD are children of the player camera,
      // outside the block of streets compiled while still in the shop.
      if(ride)prepareCity.push(ride.cockpit)
      prepareCity.push(roads)
      yield
    }
    if(!vault){
      yield* arena()
      prepareCity.push(ruins)
    }
  }
  const backlog=remaining()
  let complete=false
  let duel:ReturnType<typeof lastStand>|undefined
  let round=area==='vault'&&count===12&&w.cycle&&typeof resume?.evolution==='number'&&[0,1,2].includes(resume.evolution)?resume.evolution:-1
  let breath=0,chase=resume?.chase===true,parked=false
  let ride:Built<ReturnType<typeof createRide>>|undefined
  // The cantilena belongs to the collection, including a resumed search.
  // The twelfth bone can still be behind us at the start of the ramp.
  const cue=(d:number)=>area==='store'?'store':area==='street'?'rome':
    area==='roof'||(count===12&&d>=rung)?'escape':'sotto-la-dodicesima-arcata'
  const reach=2.92
  let cableSaved=area==='vault'&&count===12&&passage.size-s<reach
  const save=(at=s)=>w.checkpoint({area,food,...(round>=0?{evolution:round}:{}),meters:Math.floor(at+1e-7),count,bells,cups,hp:w.hp,...(build?{build}:{}),
    ...(area==='store'&&garageUnlocked?{garageUnlocked:true}:{}),
    ...(seenEncore?{encore:true}:{}),
    ...(area==='street'?{chase,score:score?.time()}:{})} satisfies Save)
  const cameo=encore(w,seenEncore,()=>{seenEncore=true;save()},()=>w.music(cue(s)))
  function enter(next:Area,at=0,fresh=true){
    area=next;s=at;flight=undefined;w.cinematic=false;w.pitch=0;damageTimer=0;w.eye=1.64
    threshold=-1;closeTime=0
    shop.visible=area==='store';roads.visible=area==='street'
    glow.visible=warning.visible=accent.visible=!shop.visible
    accent.intensity=0
    accent.color.setHex(area==='street'?0xff1a07:0xff863b)
    showArena()
    guard?.reset()
    dash.visible=false
    if(area==='store'){
      // Continue faces the unlocked keypad in the clear cross aisle.
      // Wait for explicit use so a failed load cannot restart itself.
      if(garageUnlocked){pos.set(panel.x-1.82,0,panel.z);w.yaw=-pi/2}
      else {pos.set(0,0,4.92);w.yaw=0}
      const packed=[text.soda,text.tea,text.rice].filter((_,i)=>food&(1<<i))
      if(food||!garageUnlocked)w.say(food?'✓ '+packed.join('  ·  '):text.intro,food?2.3:4)
    }else if(area==='roof'){
      pos.set(-141,15,0);w.yaw=pi/2
      if(fresh)w.line('bass',3.6)
      else w.say(text.roofIntro)
    }else{
      const track=area==='street'?riding:passage
      pos.copy(track.point(s));w.yaw=track.heading(s)
      if(fresh&&area==='vault'&&!count)cameo.prime()
      if(area==='vault'&&count>=10)reply.prime()
      if(area==='vault'&&count)guard!.start(Math.max(7.5,s-15))
      checkpointAt=Math.floor(s/385)*385
      if(area==='street'){
        parked=s>=Math.floor(street.size)
        if(parked){
          s=street.size;pos.copy(street.point(s));w.yaw=street.heading(s)
          // A cold checkpoint can finish building the gate before the GLB
          // is decoded. Keep the street covered until the car is in place.
          pending=!!car&&!car.ready()
          if(pending)loading(true)
          else park()
        }else{
          const chosen=vehicle()
          w.speedLimit=chosen?specs[chosen.id].cap:speedCap(cups)
          pending=!!chosen
          if(pending)loadingSince=performance.now()
          if(!pending)ride!.mount(s,chase)
          if(w.touch&&street.size-s>260)w.say(text.stick,6.6)
        }
        updateCity!(pos)
      }else if(count<12)w.say(count?text.flee:text.vaultIntro)
      else if(s<rung&&round<0)w.say(text.climb)
    }
    w.music(area==='street'&&(!!build||cups===3)&&!parked?'':cue(s))
    if(fresh){save();w.sound('rush')}
  }
  const walk=()=>3.55*((food&2)?1.28:1),sprint=()=>6.97*((food&1)?1.24:1)
  function harm(n:number,from:number){
    if(damageTimer>0)return
    w.hurt(Math.round(n*(w.mild?.57:1)*((food&4)?.74:1)*(bells===7?.69:1)))
    damageTimer=1.66;w.sound(w.mild?'pulse':'growl',from)
  }
  function move(f:Frame,track:Track,radius:number,cap=track.size){
    w.move(f,(x,z)=>{
      const h=track.nearest(x,z,s)
      // A 3.2 m clear passage between the open leaves. Old saves can start outside it.
      if(track===passage&&h.s<8.9&&(closeTime>0||s>=8.9||h.d>1.24))return false
      return h.d<=radius&&h.s<=cap&&(!count||h.s>=6.82)&&Math.abs(h.s-s)<8
    },walk(),sprint())
    s=track.nearest(pos.x,pos.z,s).s
    pos.y=track.point(s).y
  }
  // Shop coordinates remain local for walking. Align the set at payment so
  // its departing camera and the chase camera share an exact end pose.
  const approach=street.heading(0)
  let shopBeam=3.4
  function storeTick(f:Frame){
    // On very slow hardware the cashier can be reached before the street
    // batches finish. Keep the final interaction, including a one-frame tap.
    lift?.approach()
    const bill=till!.tick(f,food,!!updateCity,cups,lift?.near)
    food=bill.food;shopBeam=bill.beam??0
    if(bill.panel&&lift){
      w.hud('B / 02   ·   GARAGE',build?'✓ '+specs[build.id].name:garageUnlocked?'✓':'••••••',build||garageUnlocked?'GARAGE':'PIN')
      if(f.pressed){lift.open();return}
    }
    if(bill.drank&&cups<3){
      cups++
      if(cups===1)award('caffeine')
      if(cups===3){award('diablo');prepareCar()}
      save()
    }
    if(w.cinematic&&!bill.leave&&!bill.coffee){
      if(!roads.visible){
        const p=street.point(0)
        shop.rotation.y=approach
        shop.position.copy(along(p,approach,-11.85))
        shop.updateMatrixWorld(true)
        updateCity!(p);roads.visible=true
        ride!.waiting()
      }
      w.camera.position.applyMatrix4(shop.matrixWorld)
      w.camera.quaternion.premultiply(shop.quaternion)
    }
    if(bill.leave){
      if(w.hp>0)award('checkout',cart(food))
      lift?.dispose();lift=undefined
      parkMaps(shop,true)
      enter('street')
      streetTick({...f,dt:0,pressed:false})
    }
  }
  function way(track:Track,d:number){
    const goal=track.point(d)
    dash.position.copy(goal);dash.position.y+=1+(w.reduced?0:Math.sin(footfall*2.8)*.081)
    dash.rotation.y=yaw(pos,goal);dash.visible=goal.distanceTo(pos)>3
    return ar(yaw(pos,goal)-w.yaw)
  }
  function streetTick(f:Frame){
    if(pending){
      const chosen=vehicle()
      const name=specs[chosen!.id].name
      // A slow connection is not a failure while actual bytes are arriving.
      const lastProgress=Math.max(loadingSince,car?.transfer.last??0)
      if(car?.failed()||(!car?.ready()&&performance.now()-lastProgress>120000)){
        // Keep the paid basket and exact selection. Retry in place without
        // resetting the level or silently replacing the vehicle.
        loading(false)
        w.hud(name,'↻',garageRetry(w.lang??(w.it?'it':'en')))
        if(f.pressed){
          car?.dispose();car=undefined;score?.dispose();score=undefined
          prepareCar()
        }
        return
      }
      if(!car?.ready()||(!parked&&!score?.ready())){loading(true);w.hud('');return}
      loading(false)
      pending=false
      if(parked){park();return}
      ride!.mount(s,chase)
      // Present the first frame and upload the full resolution geometry
      // before advancing the shared audio clock.
      if(chosen&&s===0&&score?.time()===0){
        car.tick(0,0,riding.heading(0),0,false,0,0,false,0)
        w.hud('')
        return
      }
    }
    if(parked){
      if(!vault){w.hud(text.colosseum+' · XII',district(street.size));return}
      gateRequested ||= f.pressed
      if(!finished){
        if(arrival<0)entry.start(f)
        arrival=entry.read(f)
        if(spokenTime<0&&guest?.ready()&&arrival>.43){
          spokenTime=0
          entry.start(f)
          w.line('witness',3.24)
        }else if(spokenTime>=0)spokenTime=arrival
        if(spokenTime>=0&&spokenTime<3.32&&!f.skip){
          if(!w.reduced){
            w.cinematic=true
            const t=T.MathUtils.smoothstep(spokenTime,0,3.23)
            const inset=w.camera.aspect<1?.29:0
            w.camera.position.set(95.49+inset-.40*t,1.51+.055*t,.60+.56*t)
            w.camera.lookAt(94.35,1.53+.10*t,1.20+.12*t)
          }
          w.hud(text.colosseum+' · XII')
          return
        }
        if(spokenTime<0&&arrival<3.1){
          w.hud(text.colosseum+' · XII',district(street.size),gateRequested?'…':text.open)
          return
        }
        if(spokenTime>=0)w.line('',0)
        entry.finish()
        finished=true
        w.cinematic=false
        w.camera.position.copy(pos);w.camera.position.y+=w.eye
        w.camera.rotation.set(w.pitch,w.yaw,0,'YXZ')
      }
      w.hud(text.colosseum+' · XII',district(street.size),text.open)
      if(gateRequested){
        glance.copy(w.camera.quaternion)
        w.cinematic=true;threshold=0
        if(!f.skip&&!w.reduced)entry.start(f,sound.threshold)
        w.hud(text.colosseum+' · XII')
        cross(f)
      }
      return
    }
    const previousSpeed=w.kph??0
    const result=ride!.tick(f,s,bells)
    if(w.hp>0&&previousSpeed<240&&w.kph!==undefined&&w.kph>=240)award('speed',w.kph)
    s=result.s;chase=result.third
    if(vault&&street.size-s<150)vault.route.visible=true
    updateCity!(pos);ruins.visible=!!vault&&street.size-s<275
    if(s-checkpointAt>385&&street.size-s>75){
      checkpointAt+=385;save();w.sound('click')
    }
    if(result.bell>=0){
      const i=result.bell
      beacons[i].visible=false;bells|=1<<i
      if(w.hp>0)award('bells',(bells&1)+((bells>>1)&1)+((bells>>2)&1))
      w.hp=Math.min(1200,w.hp+175)
      w.sound('chime');w.say(bells===7?text.ward:text.heal,1.82);save()
    }
    if(result.stop){
      ride!.dismount();parked=true;park()
      pos.copy(street.point(street.size))
      if(score)score.dispose()
      w.yaw=street.heading(street.size);w.pitch=0;w.eye=1.64
      w.sound('click');w.hud(text.colosseum+' · XII',district(s),text.open)
      save()
    }
  }
  function cross(f:Frame){
    if(!f.skip&&!w.reduced){
      threshold=entry.read(f)
      const d=crossingAt(threshold)
      throughXII(w.camera,glance,threshold,d,passage.point(d).y)
      vault!.open(unlock(threshold))
      // The street and parked car are behind the sealed section of the ramp.
      if(d>=8.9)roads.visible=false
      if(threshold<thresholdTime)return
    }
    // A skip, a reduced-motion visit and the full scene share the same save.
    enter('vault',releaseAt)
    w.pitch=rampPitch
    if(!f.skip&&!w.reduced)closeTime=sealTime
    else {entry.finish(true);sound.latch(0,true)}
    // Restore the walking HUD on the handoff frame without reusing the tap.
    vaultTick({...f,dt:0,pressed:false})
  }
  function vaultTick(f:Frame){
    if(closeTime>0){
      closeTime=Math.max(0,thresholdTime+sealTime-entry.read(f))
      vault!.open(closeTime/sealTime)
      if(closeTime===0){entry.finish();sound.latch(.35,true)}
    }
    if(!count&&closeTime<=.25&&cameo.tick(f))return
    const watcher=guard!,{fragment}=vault!
    if(watcher.playing()){
      watcher.awaken(f)
      if(watcher.playing())return
      // Return the chase HUD on the same frame as the player's camera,
      // without applying the cinematic's last input to movement or pickup.
      f={...f,dt:0,pressed:false}
    }
    const next=shards[count]??passage.size
    move(f,passage,1.92,Math.min(passage.size,next+1.94))
    const dist=Math.max(0,next-s)
    const proximity=dist<reach
    const boarding=count===12&&proximity
    fragment.forEach((relic,i)=>{
      relic.visible=i>=count&&shards[i]-s<45
      if(i===count){
        relic.orient(yaw(pos,relic.position),f.time,w.reduced)
      }
    })
    if(count){
      const {strike,dist:separation}=watcher.follow(f,s,count)
      if(strike){
        harm(315,.24)
      }else if(separation<17&&breath<0){
        w.sound('pulse',Math.sin(f.time)*.32);breath=.43+.045*separation
      }
    }
    if(count===12&&s>=rung)w.music('escape')
    const objective=text.shards+' '+count+'/12'
    if(boarding){
      dash.visible=false
      w.hud(objective,text.board,text.ride)
      if(!cableSaved&&w.hp>0){
        // Integer saves at the edge can round out of reach. Face the grip
        // on Continue without snapping the player during the live approach.
        save(passage.size)
        cableSaved=true
      }
    }else{
      const aim=way(passage,Math.min(s+8,next))
      const label=count===12?(pos.y<10?text.rampA:pos.y<24?text.rampB:text.cable):text.vault
      w.hud(objective,aim+' '+label+' · '+Math.ceil(dist)+' '+text.meter,proximity?text.pickup:'')
    }
    if(proximity&&f.pressed){
      if(count<12){
        sound.collect(count);count++;fragment[count-1].visible=false
        if(w.hp>0)award('bones',count)
        if(count===1){cameo.dispose();dash.visible=false;watcher.begin(f);watcher.awaken(f)}
        if(count===10)reply.prime()
        if(count===12)w.say(text.climb,3)
        if(w.hp>0)save()
      }else{
        if(w.hp<=0)return
        const plan=flight=rideTimeline(w.reduced)
        line.ready();w.cinematic=true;dash.visible=false;watcher.reset()
        cable.start(f,offset=>{
          const stop=sound.travel(plan,offset)
          reply.schedule(plan,offset)
          return ()=>{stop?.();reply.pause()}
        })
        w.hud(text.cable,'');w.say(text.view,1.31)
      }
    }
  }
  function fly(f:Frame,plan:RideTimeline){
    const time=cable.read(f),still=plan.still||w.reduced
    const done=f.skip||time>=plan.end
    line.update(done?Infinity:plan.elapsed(time),still,done||time>=plan.back)
    if(!done&&time>=plan.cut&&time<plan.back){
      const t=time-plan.cut,age=time-plan.word
      const target=guard!.taunt(t,still?undefined:reply.voice(age),still)
      reply.show(t,age,target.face,still)
    }else if(done||time>=plan.back){
      if(reply.end())guard!.reset()
    }
    if(!done)return
    cable.finish(f.skip)
    if(w.cycle){flight=undefined;round=0;guard!.reset();save(passage.size);return}
    w.victory?.('rome:0')
    enter('roof');w.sound('impact');award('escape')
    roofHud()
  }
  function roofHud(){
    const d=pos.distanceTo(exit)
    const close=d<2.66
    w.hud(text.roof,close?text.door:ar(yaw(pos,exit)-w.yaw)+' '+text.door+' · '+Math.ceil(d)+' '+text.meter,close?text.enter:'')
    return close
  }
  function leaveRoof(f:Frame){
    if(!departing){
      w.move(f,onRoof,walk(),sprint())
      if(!roofHud()||!f.pressed)return
      w.line('',0)
      if(w.reduced){w.sound('click');w.done();return}
      departing=true;w.cinematic=true
      departure.start(f,sound.fireDoors)
      w.hud('CINE   XVII','')
    }
    const time=departure.read(f)
    if(f.skip||w.reduced||time>=exitDuration){
      departure.finish(true);w.done();return
    }
    const {centre,step}=vault!.terrace.move(time)
    // Centre in front of the jambs before crossing, even if the player
    // activated the door from the far side while looking back at the wire.
    const x=T.MathUtils.lerp(pos.x,doorX+1.46,centre)
    const sway=.036*Math.sin(step*4*pi)
    w.camera.position.set(T.MathUtils.lerp(x,handoffX,step),roofY+w.eye-sway*sway*17,pos.z*(1-centre)+sway)
    w.camera.rotation.set(w.pitch*(1-centre)-.073*Math.sin(centre*pi)+.042*step,
      w.yaw+angle(pi/2-w.yaw)*centre,sway*.15,'YXZ')
  }
  function tick(f:Frame){
    clock=f.time;frameTime=f.mediaDt??f.dt
    if(!complete&&f.time>.10)complete=portion(backlog,high?2.35:1.75)
    if(lift?.active()){
      lift.tick(f)
      if(!lift&&area==='street')streetTick({...f,dt:0,pressed:false})
      return
    }
    if(area==='street'&&street.size-s<630&&!count)cameo.prime()
    footfall+=f.dt;damageTimer-=f.dt;breath-=f.dt
    if(round>=0&&area==='vault'&&guard){
      if(!duel)w.say('',0)
      duel??=lastStand(w,'rome',guard.head,round,guard.sentinel,n=>{round=n;save(passage.size)})
      if(duel.tick(f)){
        duel.dispose();duel=undefined;round=-1;guard.reset()
        enter('roof');w.sound('impact');award('escape');roofHud()
      }
      return
    }
    if(threshold>=0)cross(f)
    else if(flight)fly(f,flight)
    else if(area==='store')storeTick(f)
    else if(area==='street')streetTick(f)
    else if(area==='vault')vaultTick(f)
    else leaveRoof(f)
    // At the handoff the camera is inside the lining but only 39 cm down.
    // Use the tunnel light from the first covered metre, including Continue.
    const cave=area==='vault'&&(pos.y< -.5||s>=8.9&&s<=shards[0])
    w.beam=area==='store'?shopBeam:area==='vault'?42:parked&&area==='street'?12:undefined
    sun.intensity=area==='store'&&!roads.visible||cave?0:1.28
    fill.intensity=area==='store'?1.41:cave?.46:1.13
    sky.setHex(cave?0x160f11:area==='store'?0x0e2224:0x263244)
    fog.color.copy(sky);fog.density=cave?.038:high?.0072:.011
    glow.intensity=cave?14:33
    if(area==='vault'){
      const piece=vault!.fragment[count]
      if(piece)accent.position.copy(piece.position).y-=.37
      const lit=piece&&piece.visible&&!guard?.playing()&&!flight
      accent.intensity=lit?(w.reduced?1.32:1.32+.14*Math.sin(f.time*3)):0
    }
    const path=area==='street'?street:passage,spacing=cave?9:30
    // Carry the bounce light continuously through the tunnel. Street lamps stay fixed.
    const at=cave?s:Math.round(s/spacing)*spacing
    const lamp=path.point(at)
    if(area==='street'){
      glow.position.copy(along(lamp,path.heading(at),0,at%60===0?-3.47:3.47))
      glow.position.y=6.17
      glow.intensity=63*Math.cos((s-at)*pi/spacing)**2
      if(parked){glow.intensity=24;glow.position.set(94.6,3.54,-1.69)}
      glow.color.setHex(0xff9a51)
    }else{
      glow.color.copy(vaultLamp)
      glow.position.copy(area==='roof'?exit:lamp);glow.position.y+=cave?2.22:4.12
    }
    if(threshold>=0){
      const outside=1-T.MathUtils.smoothstep(threshold,2.8,thresholdTime)
      fill.intensity=.46+outside*.67;sun.intensity=outside*1.28
      sky.lerp(vaultSky,1-outside);fog.color.copy(sky)
      fog.density=.038-.03*outside
      glow.position.copy(w.camera.position);glow.position.y+=.86
      glow.position.z-=.78*outside
      glow.color.setHex(0xffa354)
      glow.intensity=14+outside*3.1
      if(threshold>4.24){
        const fade=T.MathUtils.smoothstep(threshold,4.24,thresholdTime)
        const end=passage.point(releaseAt);end.y+=2.22
        glow.position.lerp(end,fade)
        glow.color.lerp(vaultLamp,fade)
      }
    }
    if(flight){
      glow.position.copy(w.camera.position);glow.position.y+=.36;glow.position.z+=.37
      glow.color.setHex(0xffcc98);glow.intensity=2.2
    }
    if(area==='roof'){
      const gap=pos.distanceTo(exit)
      w.beam=1.4+22*T.MathUtils.smoothstep(gap,.55,6)
      glow.position.set(doorX+1.61,roofY+3.89,.83)
      glow.color.setHex(0xffc48a);glow.intensity=8.3
      accent.position.set(doorX+.73,roofY+2.96,-1.02)
      accent.color.setHex(0x56ffcf);accent.intensity=3.1
      if(departing){
        const opening=T.MathUtils.smoothstep(departure.read(f),.29,1.14)
        accent.position.x-=opening*2.85
        accent.intensity+=opening*4.65
        warning.position.set(doorX-2.71,roofY+1.9,-1.01)
        warning.intensity=opening*4.06
      }
    }
    if(guard?.playing()){sun.intensity=0;fill.intensity=.205;fog.density=.056}
    guard?.lights()
    if(cameo.active()){
      glow.position.set(89.36,2.52,1.08);glow.color.setHex(0xffead9);glow.intensity=4
      accent.position.set(91.4,1.96,-1.03);accent.intensity=3
      sun.intensity=.32;fill.intensity=.92;fog.density=.016
    }
    rain.visible=!w.reduced&&!cave&&area!=='store'
    if(threshold>=0||departing||parked&&area==='street')rain.visible=false
    if(rain.visible){
      rain.position.copy(w.cinematic?w.camera.position:pos)
      for(let i=1;i<drops.length;i+=6){
        drops[i]-=f.dt*13.4;if(drops[i]<-2)drops[i]+=19
        drops[i+3]=drops[i]+.46
      }
      rainArray.needsUpdate=true
    }
  }
  const first=opening()
  return {opening:first,tick,warmup(r){
    till?.warmup(r)
    if(ride?.onStreet())water.warm(r,scene)
  },beforeRender(r){
    if(lift?.active())return
    if(area==='street'&&ruins.visible)guest?.tick(clock,w.camera,w.reduced,w.audio?.vocalPower?.()??0)
    const pending=prepareCity[0]
    if(pending&&pending===ride?.cockpit){
      // These objects are always omitted from both reflection passes.
      r.compile(pending,w.camera,scene)
      prepareCity.shift()
    }else if(pending){
      // Warm both display and linear reflection variants ahead of their
      // first draw. A visible group already contributes its lights to scene.
      const objects=pending.visible?scene:pending
      if(!mirrorPass)r.compile(objects,w.camera,scene)
      else{
        if(pending===roads)water.warm(r,rain)
        water.warm(r,objects)
        prepareCity.shift()
      }
      mirrorPass=!mirrorPass
    }else if(complete)prepareUniforms(r)
    // Reflections belong to the street shot, even before the player has control.
    // Avoid allocating both reflection passes on the launch frame.
    const onStreet=!!ride?.onStreet()
    water.draw(r,clock,frameTime,onStreet)
    if(onStreet&&ride)water.behind(()=>ride!.draw(r,clock,frameTime))
    if(area==='store')till?.draw(r)
    else{
      guard?.beforeRender()
      // Include the forced turn towards the pursuer in this frame's view.
      vault?.sightlines(w.camera,threshold>=0?crossingAt(threshold):area==='vault'&&!flight?s:0)
    }
  },resume(now){entry.resume(now);cable.resume(now);departure.resume(now);guard?.resumeWake(now);cameo.resume()},pause(){
    const now=performance.now()
    entry.pause(now);cable.pause(now);departure.pause(now);guard?.pauseWake(now)
    duel?.pause();cameo.pause();till?.pause();lift?.pause();ride?.pause();score?.pause()
  },dispose(){
    duel?.dispose();entry.finish(true);cable.finish(true);departure.finish(true);cameo.dispose();cancelScore();guest?.dispose();first.return();backlog.return()
    loading(false);reply.dispose();lift?.dispose();water.dispose();till?.dispose();sound.dispose();ride?.dispose();car?.dispose();score?.dispose()
  }}
}
