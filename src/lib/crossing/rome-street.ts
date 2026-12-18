import {laneExtent,speedCap} from './rome-line'
import {standard,type overdrive} from './rome-overdrive'
import {specs,type Build} from './rome-fleet'
import type {fleetCar} from './rome-fleet-car'
import {v12} from './rome-v12'
import {transmission} from './rome-dials'
import {roadReverse} from './rome-reverse'
import {wakeSound} from './rome-wake-sound'
import * as T from 'three'
import type {World,Frame} from './api'
import {along,clamp,district,group,pi,street,vec,riding} from './rome-art'
import {flightFromXII} from './rome-flock'
import {piazzaCamera,revealAt,stepOff} from './rome-entry'
import {tyreWake} from './rome-water'
import {createBike} from './rome-bike'
import {createHorde} from './rome-horde'
import type labels from './rome-hud.json'

type Copy=typeof labels.it
type Protocol={cups:number;build?:Build;car?:ReturnType<typeof fleetCar>;score?:ReturnType<typeof overdrive>}
const cuts=['popUp','doorOpen','doorClose','dashboard','ignition','acceleration'] as const
const redline=[92,172,278,425,600]
function ratioAt(kph:number){
  let index=0
  while(index<4&&kph>=redline[index])index++
  return index
}
const wrap=(r:number)=>Math.atan2(Math.sin(r),Math.cos(r))
const followed=(n:number,target:number,dt:number,rate:number)=>n+(target-n)*(1-Math.exp(-rate*dt))
export const bellsAt=[610,1540,2320]
// Safe stretches at the start, on the two hairpins, during the reverse shot
// and beside each bell. A lane is always free, even in a two-body encounter.
const encounters=[184,313,452,753,869,998,1122,1207,1634,1767,1889,2012,2114,2210,2450,2566,2677,2791,2927,3051]
  .map((at,i)=>({at,side:[-1,1,-1,-1,1,1,-1,1][i%8],slot:(i*3)%8,double:i>1&&i%3!==0}))

const {point:offset,heading,limitAt}=riding

// Original motor harmonics, synchronized to speed through a six-ratio curve.
// The same effect bus handles mute, pause, transitions and tab visibility.
function motor(audio:World['audio']){
  if(!audio)return
  const {ctx,fx}=audio,output=ctx.createGain(),filter=ctx.createBiquadFilter()
  output.gain.value=0;output.connect(fx);filter.type='lowpass';filter.Q.value=.8;filter.connect(output)
  const oscillators=[1,1.505,2.01,3].map((multiple,i)=>{
    const tone=ctx.createOscillator(),level=ctx.createGain()
    tone.type=i?'triangle':'sawtooth';tone.frequency.value=38*multiple
    level.gain.value=[.49,.18,.27,.11][i];tone.connect(level);level.connect(filter);tone.start()
    return {tone,multiple}
  })
  let last=0
  return {
    tune(speed:number,boost:number,mild:boolean,overdrive:number){
      const now=ctx.currentTime,{index:gear,pitch}=transmission(speed)
      if(last!==gear)output.gain.setTargetAtTime(.016,now,.024)
      output.gain.setTargetAtTime((mild?.043:.071)*(.45+.38*speed/240+.17*boost),now+(gear===last?0:.056),.078)
      filter.frequency.setTargetAtTime(264+speed*3.63+boost*147+overdrive*560,now,.092)
      for(const {tone,multiple} of oscillators)tone.frequency.setTargetAtTime(pitch*multiple*(1+overdrive*(multiple-1)*.008),now,.044)
      last=gear
    },
    stop(){
      output.gain.setTargetAtTime(0,ctx.currentTime,.038)
      for(const {tone} of oscillators)tone.stop(ctx.currentTime+.22)
    }
  }
}

export function* createRide(w:World,roads:T.Group,text:Copy,harm:(amount:number,pan:number)=>void,tail:T.PointLight,shade:T.Texture,protocol:()=>Protocol){
  const rig=group(roads)
  rig.visible=false
  const model=yield* createBike(rig,w.high)
  yield
  const crowd=yield* createHorde(rig,w.high)
  yield
  const wings=flightFromXII(rig,w.high)
  let airborne=-1
  const {giant,mobs}=crowd,cam=w.camera,far=cam.far,zoom=cam.zoom
  const sound=wakeSound(w.audio)
  // Prepare each voice in its own loading slice. No source plays until launch.
  yield
  sound.warm('step',w.mild)
  yield
  if(!w.reduced)sound.warm('breath',w.mild)
  yield
  const glass=roadReverse(w,giant,model.cockpit)
  const panes=[glass.pane(model.dash,-1),glass.pane(model.dash,1)]
  w.camera.add(model.cockpit)
  model.cockpit.visible=false
  const light=new T.SpotLight(0xffefd7,w.high?246:166,63,.427,.57,1.33)
  rig.add(light,light.target)
  const contact=new T.Mesh(new T.PlaneGeometry(1.56,3.54).rotateX(-pi/2),
    new T.MeshBasicMaterial({color:0x080808,map:shade,transparent:true,opacity:.92,depthWrite:false}))
  rig.add(contact)
  const spray=w.reduced?undefined:tyreWake(rig,w.high)
  let launched=false,third=false,age=0,side=0,lean=0,kph=0,motion=0
  let engine:ReturnType<typeof motor>,warned=-1,mid=0,intro=false,active=false
  let inRearView=false,keepView=false
  const engineVT=v12(w.audio)
  let build:Build|undefined,firstFrame=true
  let cues=standard.cues
  let cups=0,car:Protocol['car'],score:Protocol['score'],cutTime=0
  function mount(s:number,chase:boolean){
    const option=protocol()
    build=option.build;firstFrame=true
    cups=build?3:option.cups
    car=cups===3?option.car:undefined
    score=cups===3?option.score:undefined
    cues=score?.cues??standard.cues
    if(cups===3&&(!car||!score))throw Error('Missing Diablo driver')
    active=rig.visible=w.cinematic=w.driving=w.headlight=true
    airborne=-1;wings(-1)
    keepView=s>street.size-revealAt+2;third=chase;launched=false;side=lean=kph=age=motion=0
    intro=s<1;mid=s>1280?2:0
    model.bike.visible=!car;model.cockpit.visible=false
    contact.visible=true;contact.scale.set(car?2.16:1,1,car?1.57:1)
    if(car&&score){
      intro=false
      launched=s>0||score.time()>=cues.gameplay
      if(launched){
        if(score.time()<cues.gameplay)score.skip()
        engineVT.hit('acceleration',w.mild)
      }else third=false
      cutTime=score.time()
      w.driving=launched
    }
    w.kph=w.driving?0:undefined
    cam.far=Math.max(1050,far);cam.updateProjectionMatrix()
    warned=-1;inRearView=false
  }
  function dismount(){
    if(!active)return
    active=rig.visible=w.cinematic=w.driving=w.headlight=model.cockpit.visible=false
    tail.intensity=0
    car?.hide();engineVT.pause()
    engine?.stop();engine=undefined;sound.pause()
    w.kph=undefined;cam.far=far;cam.zoom=zoom;cam.updateProjectionMatrix()
  }
  function obstacles(f:Frame,prev:number,s:number,bellDistance:number){
    let target='',danger=0
    const warn=car?clamp(kph/3.6*(w.mild?1.8:1.55),200,260):Math.max(w.mild?69:48,kph/3.6*(w.mild?1.87:1.55))
    for(const mob of mobs)mob.visible=false
    for(const e of encounters){
      const distance=e.at-s
      if((distance< -17&&prev>=e.at)||distance>Math.max(154,warn))continue
      const sideTarget=e.side
      const laneHint=sideTarget>0?text.right:text.left
      const threat=clamp(1-Math.abs(distance)/76,0,1)
      danger=Math.max(danger,threat)
      if(distance>0&&distance<warn&&distance<bellDistance&&!target){
        target=laneHint+'  '+Math.ceil(distance)+' '+text.meter
        if(launched&&warned!==e.at){warned=e.at;w.sound(w.mild?'pulse':'growl',-sideTarget*.55)}
      }
      // A warning may lead the visible pool. Don't reuse a body early.
      if(distance>154)continue
      for(let j=0;j<(e.double?2:1);j++){
        const mob=mobs[(e.slot+j)%mobs.length]
        const d=e.at+j*1.49+(distance>0?Math.min(11,distance*.15):0)
        // Recoil away from the open lane as the bike passes. Give a clean
        // dodge room for the rider's lean without changing the damage gate.
        const pass=1-T.MathUtils.smoothstep(Math.abs(distance),4,24)
        const swing=w.reduced?0:.166*Math.sin(5.41*f.time+j*2.7)*threat*(1-pass)
        const x=-sideTarget*T.MathUtils.lerp(j?1.72:.329,j?2.16:(w.mild?1.23:.88),pass)+swing
        mob.visible=true;mob.position.copy(offset(d,x))
        mob.rotation.y=heading(d,4)+sideTarget*(j?.24:.06)
        if(!w.reduced)mob.position.y=.054*Math.abs(Math.sin(f.time*8.6+j))
      }
      if(prev<e.at&&s>=e.at&&side*sideTarget<(w.mild?.42:.81)){
        harm(e.double?183:163,-sideTarget*.48)
        kph*=w.mild?.89:.75
      }
    }
    return {target,danger}
  }
  function tick(f:Frame,prev:number,bells:number){
    const automatic=build?.id==='twingo'
    const cap=automatic?600:build?specs[build.id].cap:speedCap(cups)
    const dt=f.dt,steer=automatic?0:clamp(f.right,-1,1)
    const throttle=automatic?1:clamp(f.forward,0,1),brake=automatic?0:clamp(-f.forward,0,1)
    const cutting=!!car&&!launched
    if(cutting&&score){
      if(f.skip){
        score.skip()
        cutTime=score.time()
        engineVT.hit('acceleration',w.mild)
      }
      const now=score.tick(firstFrame?0:(f.mediaDt??dt),0,0,false,0,false)
      firstFrame=false
      for(const cue of cuts)if(cutTime<cues[cue]&&now>=cues[cue])engineVT.hit(cue,w.mild)
      cutTime=now
      if(now>=cues.gameplay){
        launched=w.driving=true
        age=0;third=false
      }
    }else if(!launched&&f.pressed){
      launched=true;age=0;engine=motor(w.audio);w.sound('rush')
      if(w.reduced&&intro)w.say(text.streetIntro,3.5)
    }else if(launched&&!automatic&&f.pressed){
      if(inRearView){if(mid>0)mid=2;intro=false}
      else if(!keepView&&!w.reduced&&street.size-prev<revealAt){keepView=true;third=false}
      else third=!third
    }
    let s=prev
    if(launched){
      age+=dt
      if(automatic){
        // Keep the cameo on the first straight. Line up each pass in the
        // right lane against the same continuous audio clock as the camera.
        const t=Math.max(0,score!.time()-cues.gameplay)
        const boost=1+.14*(build?.tune??0)
        s=18*t+Math.min(16,t*t*boost)
        side=1.22*T.MathUtils.smoothstep(t,0,.8)
        kph=600*Math.min(1,t*boost/6)
        third=false
        if(t>=7||f.skip&&!cutting){
          w.sound('rush')
          score!.tick(0,600,5,true,1,true)
          return {s:street.size,bell:-1,stop:true,third:false}
        }
      }else{
        const step=build?riding.garageStep(s,kph,dt,throttle,brake,w.mild,cap,build.tune):
          riding.advance(s,kph,dt,throttle,brake,w.mild,cups)
        kph=step.speed;s=step.metres
      }
      const corridor=laneExtent*clamp((street.size-s)/39,0,1)
      side=clamp(side+dt*steer*(car?1.45:1)*(w.mild?6.33:5.72),-corridor,corridor)
      motion=followed(motion,steer,dt,13)
      if(!mid&&s>=1344)mid=.001
      if(mid>0&&mid<2)mid+=dt
      // End the cutaway with at least 110 m to the next bell at 600 km/h.
      if(car&&mid>0&&s>=bellsAt[1]-110)mid=2
    }
    const left=street.size-s
    const next=bellsAt.find((d,i)=>!(bells&(1<<i))&&s<d&&d-s<Math.max(58,Math.min(230,kph/3.6)*1.76))
    const {target,danger}=automatic?{target:'',danger:0}:obstacles(f,prev,s,next===undefined?Infinity:next-s)
    const ratio=kph/cap
    const surge=cups===2?T.MathUtils.smoothstep(kph,172,315):0
    if(airborne<0&&launched&&left<revealAt&&!w.reduced){
      airborne=0
      w.sound('rush',-.53)
    }
    if(airborne>=0)wings(airborne+=dt)
    const rear=!w.reduced&&launched&&((intro&&age<1.38)||(mid>0&&mid<1.42))
    const near=heading(s),hd=heading(s,3+ratio*7,side)
    const bend=wrap(heading(s+7+ratio*9,8)-hd)
    const leanTarget=launched?clamp(-motion*.301+bend*.66,-.52,.52):0
    lean=followed(lean,leanTarget,dt,7)
    w.pos.copy(offset(s,side));w.yaw=hd
    const p=w.pos
    const reveal=launched&&!keepView&&!w.reduced&&left<revealAt
    const external=reveal||rear||third
    model.bike.visible=!car&&(external||!launched)
    model.cockpit.visible=!car&&!model.bike.visible
    if(!car){
      model.bike.position.copy(p);model.bike.rotation.set(0,near,lean,'YXZ')
    }
    contact.position.copy(p);contact.position.y=.048;contact.rotation.y=near
    if(car)light.position.copy(along(p,near,2.29));else light.position.copy(p)
    light.position.y=car?.61:.94
    // Dip the headlamp on the approach so the bronze hub keeps its relief.
    light.intensity=(w.high?246:166)*(.025+.975*T.MathUtils.smoothstep(left,1,39))
    light.target.position.copy(offset(Math.min(s+19,street.size),side*.37))
    light.target.position.y=.053
    // The rear lens overhangs the tyre. Light follows the fairing through a
    // bank and brightens under braking, including the automatic slow-downs.
    if(car){tail.position.copy(along(p,near,-2.36));tail.position.y=.56}
    else tail.position.set(0,.84,1.065).applyQuaternion(model.bike.quaternion).add(p)
    if(cups===2){
      light.color.setRGB(1-.48*surge,.863-.09*surge,.68+.32*surge)
      light.intensity*=1+.17*surge
    }
    const ahead=s+Math.min(230,kph/3.6)*.28
    const braking=kph-(build?riding.garageLimit(ahead,cap):limitAt(ahead,cups))
    const stop=launched?Math.max(brake,T.MathUtils.smoothstep(braking,0,10)):0
    tail.intensity=followed(tail.intensity,1.35+stop*6.8,dt,16)
    if(car&&score){
      const power=ratio*600,index=ratioAt(power),gear=index+1
      if(!cutting){
        const ending=automatic?clamp((score.time()-cues.gameplay-6.2)/.8,0,1):clamp(1-left/120,0,1)
        cutTime=score.tick(f.mediaDt??dt,power,gear,throttle>.12,ending,true)
      }
      const active=cutTime>=cues.ignition
      const start=T.MathUtils.smoothstep(cutTime,cues.ignition,cues.acceleration)
      const rev=3020*start*(1-T.MathUtils.smoothstep(cutTime,cues.acceleration,cues.gameplay+.32))
      const rpm=active?clamp(880+rev+7740*power/redline[index]+throttle*320,780,8990):0
      const sweep=clamp((Math.max(0,cutTime-cues.ignition)%2.86)/1.07,0,1)
      const wiper=w.reduced?0:.5-.5*Math.cos(2*pi*sweep)
      const pedal=launched?throttle:start*.32
      engineVT.tick(dt,power,pedal,stop,active?gear:0,rpm,wiper,w.mild)
      car.tick(cutTime,kph,near,clamp(motion-bend*1.6,-1,1),stop>.15,active?gear:0,rpm,external,dt)
      light.intensity*=T.MathUtils.smoothstep(cutTime,cues.popUp,cues.popUp+.51)
      tail.intensity*=T.MathUtils.smoothstep(cutTime,cues.tailLights,cues.tailLights+.25)
    }
    spray?.(p,near,model.bike.visible||car&&external?ratio:0,stop,dt)
    const eyeBob=w.reduced?0:Math.sin(f.time*18)*ratio*.007
    if(rear){
      cam.position.copy(offset(s+8.86,side*.16));cam.position.y=1.174
      cam.rotation.set(.408-.025*ratio,hd+pi,0,'YXZ')
    }else if(reveal){
      piazzaCamera(cam,p,left)
    }else if(model.bike.visible||car&&third){
      // Follow the centreline through hairpins rather than putting the
      // external camera inside a parked car or on the opposite sidewalk.
      if(s>6.36)cam.position.copy(offset(s-5.31,side*.78))
      else cam.position.copy(along(p,hd,-5.31,-side*.22))
      cam.position.y=launched?2.283+eyeBob:1.374
      const look=offset(Math.min(s+5.23,street.size),side*.52)
      look.y=launched?1.03:.987
      cam.lookAt(look)
      if(!w.reduced)cam.rotateZ(lean*.23)
    }else if(!car){
      cam.position.copy(p);cam.position.y=1.349+eyeBob
      cam.rotation.set(-.096,hd+bend*.069,w.reduced?0:lean*.33,'YXZ')
    }
    if(launched&&!w.reduced)stepOff(cam,p,left)
    if(rear&&!inRearView)w.say("",0)
    if(inRearView&&!rear)w.say(mid>0?text.pursuit:text.streetIntro,mid>0?1.7:3.2)
    inRearView=rear
    const scale=zoom*(w.reduced?1:1-.101*ratio-.035*surge)
    if((!car||external)&&cam.zoom!==scale){cam.zoom=scale;cam.updateProjectionMatrix()}
    // Use one physical pursuer for the cutaway and both rear views.
    // Charge towards the rider when the engine drops, then break stride.
    const stride=w.reduced?0:age
    const sway=Math.sin(stride*.72)*.092
    const cut=mid>0&&mid<1.42?mid:age
    const distance=rear?(mid>0?402:446)-42*cut:299+68*ratio+18*Math.cos(stride*.61)
    const pursuit=hd+sway
    giant.position.copy(along(p,pursuit,-distance))
    giant.rotation.y=pursuit+pi
    giant.visible=rear||model.cockpit.visible||!!car&&launched&&!external
    const threat=rear?1:Math.max(danger,.31+.29*Math.sin(s*.013))
    crowd.animate(w.reduced?0:f.time,threat,w.mild,stride)
    giant.visible=rear
    if(launched)sound.tick(age,ratio,rear,sway*2.7,w.mild)
    if(!car){
      glass.align(p,hd,lean,age)
      for(const pod of panes)pod.scale.y=.062*Math.min(1,.43+.62*cam.aspect)
      model.animate(w.reduced?0:f.time,ratio,w.reduced?0:lean,cap)
      engine?.tune(kph,throttle,w.mild,surge)
    }
    w.kph=w.driving?kph:undefined
    const bell=bellsAt.findIndex((d,i)=>!(bells&(1<<i))&&prev<d&&s>=d&&side>.52)
    const hint=target||(next?text.bellRide+'  '+Math.ceil(next-s)+' '+text.meter:'')
    const instructions=w.touch?text.touchRide:text.steer+' · '+text.pedals
    // Keep launch controls with the route, above the wheel and the instruments.
    const pedals=w.touch?text.touchRide:text.pedals
    const route=car&&age<2.4?(hint?hint+'\n':'')+(specs[build!.id].name)+'  ·  '+pedals:hint||pedals
    // Both cutaways occupy obstacle-free stretches. Keep the face clear
    // of labels until the camera is back on the road.
    if(car&&(!launched||automatic))w.hud('')
    else if(rear&&!target)w.hud('','',text.camera)
    else w.hud(text.colosseum+' · '+Math.ceil(left)+' '+text.meter+'  /  '+district(s),
      launched?route:instructions,launched?text.camera:text.mount)
    return {s,bell,stop:s>=street.size,third}
  }
  // The actual bike stays parked in its launch pose as the shutters slide.
  function waiting(){
    // The score and camera must not start until the checkout lets go.
    const option=protocol(),bike=!option.build&&option.cups!==3
    w.headlight=rig.visible=true
    model.bike.visible=contact.visible=bike
    model.cockpit.visible=false
    light.intensity=bike?w.high?246:166:0
    for(const entity of [...mobs,giant])entity.visible=false
    const p=street.point(0),hd=heading(0,5)
    model.bike.position.copy(p);model.bike.rotation.y=hd
    contact.position.copy(p);contact.position.y=.048;contact.rotation.y=hd
    light.position.copy(p);light.position.y=.94
    light.target.position.copy(offset(19,0));light.target.position.y=.053
  }
  function draw(r:T.WebGLRenderer,t:number,dt:number){
    if(!car)return glass.draw(r,t,dt)
    const visible=giant.visible
    giant.visible=true
    try{return car.drawMirrors(r,t,dt)}
    finally{giant.visible=visible}
  }
  return {mount,dismount,tick,waiting,onStreet:()=>active,cockpit:model.cockpit,draw,
   pause(){sound.pause();engineVT.pause()},
   dispose(){
    dismount();glass.dispose();sound.dispose();engineVT.dispose()
  }}
}
