import {transmission} from './rome-dials'
import {roadReverse} from './rome-reverse'
import {wakeSound} from './rome-wake-sound'
import * as T from 'three'
import type {World,Frame} from './api'
import {along,clamp,district,group,pi,street,vec,yaw} from './rome-art'
import {flightFromXII} from './rome-flock'
import {piazzaCamera,revealAt} from './rome-entry'
import {tyreWake} from './rome-water'
import {createBike} from './rome-bike'
import {createHorde} from './rome-horde'
import type labels from './rome-hud.json'

type Copy=typeof labels.it
const wrap=(r:number)=>Math.atan2(Math.sin(r),Math.cos(r))
const followed=(n:number,target:number,dt:number,rate:number)=>n+(target-n)*(1-Math.exp(-rate*dt))
export const bellsAt=[610,1540,2320]
// Safe stretches at the start, on the two hairpins, during the reverse shot
// and beside each bell. A lane is always free, even in a two-body encounter.
const encounters=[184,313,452,753,869,998,1122,1207,1634,1767,1889,2012,2114,2210,2450,2566,2677,2791,2927,3051]
  .map((at,i)=>({at,side:[-1,1,-1,-1,1,1,-1,1][i%8],slot:(i*3)%8,double:i>1&&i%3!==0}))

// Limit speed by the turning angle and the braking distance available in
// front of the rider. The distance along the surveyed polyline stays unscaled.
const corners=street.pts.slice(1,-1).map((b,i)=>{
  const turn=Math.abs(wrap(yaw(b,street.pts[i+2])-yaw(street.pts[i],b)))
  const cap=clamp(265/(1+(turn/.39)**1.62),28,240)
  return {at:street.lengths[i+1],cap}
}).filter(c=>c.cap<240)
function limitAt(s:number){
  let limit=Math.min(240,3.6*Math.sqrt(2*17*Math.max(0,street.size-s)))
  for(const {at,cap} of corners){
    const d=at-s
    if(d>=-4&&d<169)limit=Math.min(limit,Math.sqrt(cap*cap+2*3.6*3.6*15*Math.max(0,d-5)))
  }
  return limit
}
function heading(s:number,radius:number){
  return yaw(street.point(s-radius),street.point(s+radius))
}
function offset(s:number,lane:number){
  return along(street.point(s),heading(s,3),0,lane)
}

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
    tune(speed:number,boost:number,mild:boolean){
      const now=ctx.currentTime,{index:gear,pitch}=transmission(speed)
      if(last!==gear)output.gain.setTargetAtTime(.016,now,.024)
      output.gain.setTargetAtTime((mild?.043:.071)*(.45+.38*speed/240+.17*boost),now+(gear===last?0:.056),.078)
      filter.frequency.setTargetAtTime(264+speed*3.63+boost*147,now,.092)
      for(const {tone,multiple} of oscillators)tone.frequency.setTargetAtTime(pitch*multiple,now,.044)
      last=gear
    },
    stop(){
      output.gain.setTargetAtTime(0,ctx.currentTime,.038)
      for(const {tone} of oscillators)tone.stop(ctx.currentTime+.22)
    }
  }
}

export function* createRide(w:World,roads:T.Group,text:Copy,harm:(amount:number,pan:number)=>void,tail:T.PointLight,shade:T.Texture){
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
  function mount(s:number,chase:boolean){
    active=rig.visible=w.cinematic=w.driving=w.headlight=true
    airborne=-1;wings(-1)
    keepView=s>street.size-revealAt+2;third=chase;launched=false;side=lean=kph=age=motion=0
    intro=s<1;mid=s>1280?2:0
    w.kph=0
    cam.far=Math.max(1050,far);cam.updateProjectionMatrix()
    warned=-1;inRearView=false
  }
  function dismount(){
    if(!active)return
    active=rig.visible=w.cinematic=w.driving=w.headlight=model.cockpit.visible=false
    tail.intensity=0
    engine?.stop();engine=undefined;sound.pause()
    w.kph=undefined;cam.far=far;cam.zoom=zoom;cam.updateProjectionMatrix()
  }
  function obstacles(f:Frame,prev:number,s:number){
    let target='',danger=0
    for(const mob of mobs)mob.visible=false
    for(const e of encounters){
      const distance=e.at-s
      if(distance< -17||distance>154)continue
      const sideTarget=e.side
      const laneHint=sideTarget>0?text.right:text.left
      const threat=clamp(1-Math.abs(distance)/76,0,1)
      danger=Math.max(danger,threat)
      if(distance>0&&distance<Math.max(w.mild?69:48,kph/3.6*(w.mild?1.87:1.55))&&!target){
        target=laneHint+'  '+Math.ceil(distance)+' '+text.meter
        if(launched&&warned!==e.at){warned=e.at;w.sound(w.mild?'pulse':'growl',-sideTarget*.55)}
      }
      for(let j=0;j<(e.double?2:1);j++){
        const mob=mobs[(e.slot+j)%mobs.length]
        const d=e.at+j*1.49+(distance>0?Math.min(11,distance*.15):0)
        const x=-sideTarget*(j?1.72:.329)+(!w.reduced?.166*Math.sin(5.41*f.time+j*2.7)*threat:0)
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
    const dt=f.dt,steer=clamp(f.right,-1,1),throttle=clamp(f.forward,0,1),brake=clamp(-f.forward,0,1)
    if(!launched&&f.pressed){
      launched=true;age=0;engine=motor(w.audio);w.sound('rush')
      if(w.reduced&&intro)w.say(text.streetIntro,3.5)
    }else if(launched&&f.pressed){
      if(inRearView){if(mid>0)mid=2;intro=false}
      else if(!keepView&&!w.reduced&&street.size-prev<revealAt){keepView=true;third=false}
      else third=!third
    }
    let s=prev
    if(launched){
      age+=dt
      const cruise=w.mild?116:154,cap=limitAt(s)
      const want=Math.min(cap,(cruise+(240-cruise)*throttle)*(1-brake))
      const gain=throttle*36+29
      kph=clamp(kph+clamp(want-kph,-dt*(brake>.15?91:68),dt*gain),0,240)
      // Numerical integration in metres, no hidden distance multiplier.
      s=Math.min(street.size,s+dt*kph/3.6)
      const corridor=1.81*clamp((street.size-s)/39,0,1)
      side=clamp(side+dt*steer*(w.mild?6.33:5.72),-corridor,corridor)
      motion=followed(motion,steer,dt,13)
      if(!mid&&s>=1344)mid=.001
      if(mid>0&&mid<2)mid+=dt
    }
    const left=street.size-s,ratio=kph/240
    const {target,danger}=obstacles(f,prev,s)
    if(airborne<0&&launched&&left<revealAt&&!w.reduced){
      airborne=0
      w.sound('rush',-.53)
    }
    if(airborne>=0)wings(airborne+=dt)
    const rear=!w.reduced&&launched&&((intro&&age<1.38)||(mid>0&&mid<1.42))
    const near=heading(s,3.55),hd=heading(s,5+ratio*10)
    const bend=wrap(heading(s+7+ratio*9,8)-hd)
    const leanTarget=launched?clamp(-motion*.301+bend*.66,-.52,.52):0
    lean=followed(lean,leanTarget,dt,7)
    w.pos.copy(offset(s,side));w.yaw=hd
    const p=w.pos
    const reveal=launched&&!keepView&&!w.reduced&&left<revealAt
    model.bike.visible=reveal||rear||!launched||third
    model.cockpit.visible=!model.bike.visible
    model.bike.position.copy(p);model.bike.rotation.set(0,near,lean,'YXZ')
    contact.position.copy(p);contact.position.y=.048;contact.rotation.y=near
    light.position.copy(p);light.position.y=.94
    // Dip the headlamp on the approach so the bronze hub keeps its relief.
    light.intensity=(w.high?246:166)*(.025+.975*T.MathUtils.smoothstep(left,1,39))
    light.target.position.copy(offset(Math.min(s+19,street.size),side*.37))
    light.target.position.y=.053
    // The rear lens overhangs the tyre. Light follows the fairing through a
    // bank and brightens under braking, including the automatic slow-downs.
    tail.position.set(0,.84,1.065).applyQuaternion(model.bike.quaternion).add(p)
    const stop=launched?Math.max(brake,T.MathUtils.smoothstep(kph-limitAt(s),0,15)):0
    tail.intensity=followed(tail.intensity,1.35+stop*6.8,dt,16)
    spray?.(p,near,model.bike.visible?ratio:0,stop,dt)
    const eyeBob=w.reduced?0:Math.sin(f.time*18)*ratio*.007
    if(rear){
      cam.position.copy(offset(s+8.86,side*.16));cam.position.y=1.174
      cam.rotation.set(.408-.025*ratio,hd+pi,0,'YXZ')
    }else if(reveal){
      piazzaCamera(cam,p,left)
    }else if(model.bike.visible){
      // Follow the centreline through hairpins rather than putting the
      // external camera inside a parked car or on the opposite sidewalk.
      if(s>6.36)cam.position.copy(offset(s-5.31,side*.78))
      else cam.position.copy(along(p,hd,-5.31,-side*.22))
      cam.position.y=launched?2.283+eyeBob:1.374
      const look=offset(Math.min(s+5.23,street.size),side*.52)
      look.y=launched?1.03:.987
      cam.lookAt(look)
      if(!w.reduced)cam.rotateZ(lean*.23)
    }else{
      cam.position.copy(p);cam.position.y=1.349+eyeBob
      cam.rotation.set(-.096,hd+bend*.069,w.reduced?0:lean*.33,'YXZ')
    }
    if(rear&&!inRearView)w.say("",0)
    if(inRearView&&!rear)w.say(mid>0?text.pursuit:text.streetIntro,mid>0?1.7:3.2)
    inRearView=rear
    const scale=zoom*(w.reduced?1:1-.101*ratio)
    if(cam.zoom!==scale){cam.zoom=scale;cam.updateProjectionMatrix()}
    // Use one physical pursuer for the cutaway and both rear views.
    // Charge towards the rider when the engine drops, then break stride.
    const stride=w.reduced?0:age
    const sway=Math.sin(stride*.72)*.092
    const cut=mid>0&&mid<1.42?mid:age
    const distance=rear?(mid>0?402:446)-42*cut:299+68*ratio+18*Math.cos(stride*.61)
    const pursuit=hd+sway
    giant.position.copy(along(p,pursuit,-distance))
    giant.rotation.y=pursuit+pi
    giant.visible=rear||model.cockpit.visible
    const threat=rear?1:Math.max(danger,.31+.29*Math.sin(s*.013))
    crowd.animate(w.reduced?0:f.time,threat,w.mild,stride)
    giant.visible=rear
    if(launched)sound.tick(age,ratio,rear,sway*2.7,w.mild)
    glass.align(p,hd,lean,age)
    for(const pod of panes)pod.scale.y=.062*Math.min(1,.43+.62*cam.aspect)
    model.animate(w.reduced?0:f.time,ratio,w.reduced?0:lean)
    engine?.tune(kph,throttle,w.mild);w.kph=kph
    const bell=bellsAt.findIndex((d,i)=>!(bells&(1<<i))&&prev<d&&s>=d&&side>.52)
    const next=bellsAt.find((d,i)=>!(bells&(1<<i))&&s<d&&d-s<Math.max(58,kph/3.6*1.76))
    const hint=target||(next?text.bellRide+'  '+Math.ceil(next-s)+' '+text.meter:'')
    const instructions=w.touch?text.touchRide:text.steer+' · '+text.pedals
    // Both cutaways occupy obstacle-free stretches. Keep the face clear
    // of labels until the camera is back on the road.
    if(rear&&!target)w.hud('','',text.camera)
    else w.hud(text.colosseum+' · '+Math.ceil(left)+' '+text.meter+'  /  '+district(s),
      !launched?instructions:hint||(w.touch?text.touchRide:text.pedals),launched?text.camera:text.mount)
    return {s,bell,stop:s>=street.size,third}
  }
  // The actual bike stays parked in its launch pose as the shutters slide.
  function waiting(){
    w.headlight=rig.visible=model.bike.visible=true
    for(const entity of [...mobs,giant])entity.visible=false
    const p=street.point(0),hd=heading(0,5)
    model.bike.position.copy(p);model.bike.rotation.y=hd
    contact.position.copy(p);contact.position.y=.048;contact.rotation.y=hd
    light.position.copy(p);light.position.y=.94
    light.target.position.copy(offset(19,0));light.target.position.y=.053
  }
  return {mount,dismount,tick,waiting,cockpit:model.cockpit,draw:glass.draw,pause:sound.pause,dispose(){
    dismount();glass.dispose();sound.dispose()
  }}
}
