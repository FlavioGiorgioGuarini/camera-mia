import * as T from 'three'
import type {Factory,Frame} from './api'
import labels from './rome-hud.json'
import {Art,amphitheatre,city,clamp,district,group,halo,haunt,passage,pi,prng,products,rung,shards,store,street,tau,vec,yaw,along,type Track} from './rome-art'

type Area='store'|'street'|'vault'|'roof'
type Save={area:Area;food:number;meters:number;count:number;bells:number}
const gates=[610,1540,2320]
const angle=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
const ar=(n:number)=>['↑','↖','←','↙','↓','↘','→','↗'][(8+Math.round(angle(n)*8/tau))%8]
export const create:Factory=(w,raw)=>{
  const {scene,pos,high}=w
  const key=w.lang as keyof typeof labels
  const text=Object.hasOwn(labels,key)?labels[key]:(w.it?labels.it:labels.en)
  const names=[text.soda,text.tea,text.rice],boosts=[text.sprint,text.walk,text.guard]
  const resume=raw as Partial<Save>|undefined
  const valid=(n:unknown,max:number)=>Number.isFinite(n)?clamp(Math.trunc(n as number),0,max):0
  let area:Area=resume?.area&&['street','vault','roof'].includes(resume.area)?resume.area:'store'
  let food=valid(resume?.food,7),count=valid(resume?.count,12),bells=valid(resume?.bells,7)
  let s=valid(resume?.meters,area==='street'?street.size:passage.size)
  let checkpointAt=0,flight=0,damageTimer=0,footfall=0,bite=0
  const a=new Art(),main=group(scene),shop=group(main),roads=group(main),ruins=group(main)
  const {door,route,fragment}=amphitheatre(a,ruins,high)
  const updateCity=city(a,roads,high)
  store(a,shop)
  const boss=haunt(a,main,'legion'),stalker=haunt(a,main,'mourner'),mask=haunt(a,main,'mask')
  const exit=vec(-149,15,0),shopExit=vec(0,0,-5.84)
  const sun=new T.DirectionalLight(0xffcbae,1.22),fill=new T.HemisphereLight(0x9abde4,0x684239,1.25)
  sun.position.set(1,1.95,-1.7)
  const glow=new T.PointLight(0xff6318,24,18,1.72),warning=new T.PointLight(0xff1504,8,11,1.8)
  scene.add(sun,fill,glow,warning)
  const sky=new T.Color(0x3e5264),fog=new T.FogExp2(sky,high?.008:.013)
  scene.background=sky;scene.fog=fog
  const marks=products.map((p,i)=>{
    const g=group(shop,(i-1)*3.25,1.57,1.4)
    for(const side of [-1,1])a.box(g,0xffdb96,.071*side,0,0,.172,.03,.03,0,'light',0,side*.73)
    return g
  })
  const beacons=gates.map((d,i)=>{
    const b=group(roads),hd=street.heading(d)
    b.position.copy(along(street.point(d),hd,0,1.88));b.rotation.y=hd
    a.put(b,'round',0x2d2726,0,.679,0,.41,1.36,.41,0,'iron')
    a.put(b,'cone',0x75fff9,0,1.537,0,.42,.46,.42,0,'light')
    a.put(b,'ball',0xffd698,0,1.263,0,.179,.17,.17,0,'light')
    halo(b,0x53ffdf,0,1.48,0,2.1,2.1)
    b.visible=!(bells&(1<<i))
    return b
  })
  const dash=group(main)
  for(const side of [-1,1])a.box(dash,0xffbd63,side*.276,0,0,.68,.056,.057,0,'light',0,side*.63)
  halo(dash,0xffad31,0,0,0,1.68,.74,.34)
  const zip=group(main)
  a.put(zip,'round',0xd1bb93,0,.21,0,.14,.12,.14,0,'iron',pi/2)
  for(const side of [-1,1])a.rod(zip,vec(0,.15,0),vec(.42*side,-.17,0),.026,0x968573)
  a.rod(zip,vec(-.45,-.17,0),vec(.45,-.17,0),.072,0x35211e)
  const random=prng(393),drops=new Float32Array((high?920:265)*6)
  for(let i=0;i<drops.length;i+=6){
    const x=(random()-.5)*38,y=random()*20,z=(random()-.5)*38
    drops.set([x,y,z,x+.052,y+.46,z+.024],i)
  }
  const geo=new T.BufferGeometry(),rainArray=new T.BufferAttribute(drops,3)
  geo.setAttribute('position',rainArray)
  const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc2d5e0,transparent:true,opacity:.22,depthWrite:false}));scene.add(rain)
  a.flush()
  let lane=1,behind=s-29,ahead=s+48,breath=0,lastSay=-45
  const cue=(d:number)=>area==='store'?'store':area==='street'?'rome':(area==='roof'||d>rung?'escape':'catacombs')
  const save=()=>w.checkpoint({area,food,meters:Math.floor(s),count,bells} satisfies Save)
  function enter(next:Area,at=0,fresh=true){
    area=next;s=at;flight=0;w.cinematic=false;w.pitch=0;damageTimer=0;w.eye=1.64
    shop.visible=area==='store';roads.visible=area==='street'
    ruins.visible=area==='roof'||area==='vault'||area==='street'&&street.size-s<290
    door.visible=area==='street';route.visible=area==='vault'||area==='roof'
    mask.rig.visible=false;boss.rig.visible=false;stalker.rig.visible=false;zip.visible=false
    dash.visible=false
    if(area==='store'){
      pos.set(0,0,4.92);w.yaw=0
      w.say(text.intro,4)
    }else if(area==='roof'){
      pos.set(-141,15,0);w.yaw=pi/2
      w.say(text.roofIntro)
    }else{
      const track=area==='street'?street:passage
      pos.copy(track.point(s));w.yaw=track.heading(s)
      lane=s>0?-1.34:1.34;behind=s-(area==='street'?37:22);ahead=s+49
      checkpointAt=Math.floor(s/385)*385
      if(area==='street'){
        updateCity(pos)
        w.say(text.streetIntro,5)
      }else w.say(text.vaultIntro)
    }
    w.music(cue(s))
    if(fresh){save();w.sound('rush')}
  }
  enter(area,s,false)
  const walk=()=>3.55*((food&2)?1.28:1),sprint=()=>6.97*((food&1)?1.24:1)
  function harm(n:number,from:number){
    if(damageTimer>0)return
    w.hurt(Math.round(n*(w.mild?.57:1)*((food&4)?.74:1)*(bells===7?.69:1)))
    damageTimer=1.66;bite=.72;w.sound(w.mild?'pulse':'growl',from)
  }
  function move(f:Frame,track:Track,radius:number,cap=track.size){
    w.move(f,(x,z)=>{
      const h=track.nearest(x,z,s)
      return h.d<=radius&&h.s<=cap&&Math.abs(h.s-s)<8
    },walk(),sprint())
    s=track.nearest(pos.x,pos.z,s).s
    pos.y=track.point(s).y
  }
  function storeTick(f:Frame){
    const free=(x:number,z:number)=>Math.abs(x)<4.71&&Math.abs(z)<5.33&&
      (Math.abs(z)>1.95||products.every((_,i)=>Math.abs(x-(i-1)*3.25)>1.19))
    w.move(f,free,3.2,5.1)
    let available=-1
    marks.forEach((g,i)=>{
      g.visible=!(food&(1<<i));g.position.y=1.57+(w.reduced?0:Math.sin(f.time*2.7)*.09)
      if(g.visible&&Math.abs(pos.x-(i-1)*3.25)<1.569&&Math.abs(pos.z)<2.97)available=i
    })
    const near=pos.distanceTo(shopExit)<2.6
    const subtotal=Number(!!(food&1))+Number(!!(food&2))+Number(!!(food&4))
    const choose=available>=0?products[available]:null
    const action=choose?text.take:near&&food?text.pay:''
    w.hud(text.shop+' '+subtotal+'/3',
      choose?names[available]+' · '+boosts[available]:!food?text.choose:ar(yaw(pos,shopExit)-w.yaw)+' '+text.checkout,action)
    if(f.pressed&&choose){
      food|=1<<available;w.sound('chime');w.say(boosts[available],1.7)
    }else if(f.pressed&&near&&food)enter('street')
  }
  function face(h:ReturnType<typeof haunt>,track:Track,d:number,side:number,f:Frame){
    h.rig.position.copy(along(track.point(d),track.heading(d),0,side))
    h.rig.rotation.y=yaw(pos,h.rig.position)
    h.rig.visible=true;h.animate(f.time,w.mild?bite*.26:bite,w.mild,w.reduced)
    return h.rig.position.distanceTo(pos)
  }
  function way(track:Track,d:number){
    const goal=track.point(d)
    dash.position.copy(goal);dash.position.y+=1+(w.reduced?0:Math.sin(footfall*2.8)*.081)
    dash.rotation.y=yaw(pos,goal);dash.visible=goal.distanceTo(pos)>3
    return ar(yaw(pos,goal)-w.yaw)
  }
  function streetTick(f:Frame){
    move(f,street,2.52)
    const left=street.size-s
    updateCity(pos);ruins.visible=left<275
    if(s-checkpointAt>385&&left>75){checkpointAt+=385;save();w.sound('click')}
    const aim=way(street,Math.min(s+14,street.size))
    // The mask charges along a chosen lane. A horizontal sidestep or a temporary hit is possible.
    ahead-=f.dt*(w.mild?2.16:3.64)
    const gap=ahead-s
    if(gap< -16||gap>348){ahead=s+246+92*Math.sin(s*.023);lane=Math.sin(ahead*.097)<0?-1.34:1.34}
    mask.rig.visible=false;stalker.rig.visible=false
    if(ahead<street.size-23&&Math.abs(gap)<73){
      const offset=lane+.17*Math.sin(ahead*.067)
      const dist=face(mask,street,ahead,offset,f)
      if(dist<2.1&&Math.abs(gap)<2.13)harm(159,offset*.5)
      if(gap>0&&gap<25&&f.time-lastSay>7){lastSay=f.time;w.sound(w.mild?'pulse':'growl',offset*.54);w.say(offset>0?text.left:text.right,1.8)}
    }
    behind=Math.max(behind+f.dt*(w.mild?3.11:5.06),s-43)
    if(behind>=0&&left>16){
      if(behind>s+3)behind=s-12
      const dist=face(stalker,street,behind,.36*Math.sin(behind*.43),f)
      if(dist<2.41){harm(183,-.52);behind=s-10}
    }
    const bell=beacons.findIndex((g,i)=>g.visible&&Math.abs(s-gates[i])<24)
    const ring=bell>=0&&beacons[bell].position.distanceTo(pos)<3.2
    const close=left<4.2
    const caption=behind>s-8&&left>28&&behind>=0?text.run:bell>=0?
      text.bell+' '+Math.round(beacons[bell].position.distanceTo(pos))+' '+text.meter:district(s)
    w.hud(aim+' '+text.colosseum+' · '+Math.ceil(left)+' '+text.meter,caption,ring?text.ring:close?text.open:'')
    if(f.pressed&&ring){
      beacons[bell].visible=false;bells|=1<<bell;w.sound('chime')
      w.hp=Math.min(1200,w.hp+175)
      w.say(bells===7?text.ward:text.heal,2)
      behind=s-30;save()
    }else if(f.pressed&&close){enter('vault');w.sound('impact')}
  }
  function vaultTick(f:Frame){
    const next=shards[count]??passage.size
    move(f,passage,1.92,Math.min(passage.size,next+1.94))
    const dist=Math.max(0,next-s)
    const proximity=dist<2.92
    const aim=way(passage,Math.min(s+8,next))
    fragment.forEach((relic,i)=>{
      relic.visible=i>=count
      if(i===count){
        relic.rotation.y=yaw(pos,relic.position)
        relic.rotation.z=w.reduced?0:.067*Math.sin(f.time*2.47)
      }
    })
    if(count){
      behind=Math.max(s-34,behind+(w.mild?2.83:4.51+count*.085)*f.dt)
      if(behind>s+2.7)behind=s-10
      const separation=face(boss,passage,Math.max(0,behind),.47*Math.sin(f.time*2.73),f)
      if(separation<3.16){
        harm(315,.24);behind=s-11
      }else if(separation<17&&breath<0){
        w.sound('pulse',Math.sin(f.time)*.32);breath=.43+.045*separation
      }
    }
    if(count===12&&s>=rung)w.music('escape')
    const label=count===12?(pos.y<10?text.rampA:pos.y<24?text.rampB:text.cable):text.vault
    w.hud(text.shards+' '+count+'/12',aim+' '+label+' · '+Math.ceil(dist)+' '+text.meter,
      proximity?(count===12?text.ride:text.pickup):'')
    if(proximity&&f.pressed){
      if(count<12){
        count++;w.sound('chime');fragment[count-1].visible=false
        if(count===1){behind=s-13;w.sound(w.mild?'pulse':'growl',-.64);w.say(text.flee,2.6)}
        if(count===12)w.say(text.climb,3)
        if(count%3===0)save()
      }else{
        w.cinematic=true;w.sound('rush');flight=.001;zip.visible=true;dash.visible=false
        w.say(text.view,2)
      }
    }
  }
  function fly(f:Frame){
    flight+=f.dt/(w.reduced?1.12:4.96)
    const u=f.skip?1:clamp(flight,0,1)
    const t=u*u*(2-u),p=vec(-93-48*t,27.59-11*t-.793*Math.sin(pi*t),0)
    w.camera.position.copy(p);w.camera.lookAt(exit.x,exit.y+1.43,0)
    if(!w.reduced)w.camera.rotateZ(.047*Math.sin(t*tau))
    zip.position.set(p.x,p.y+.83,p.z);zip.rotation.y=pi/2
    if(u>=1){enter('roof');w.sound('impact')}
  }
  function tick(f:Frame){
    footfall+=f.dt;damageTimer-=f.dt;bite=Math.max(0,bite-f.dt);breath-=f.dt
    if(flight)fly(f)
    else if(area==='store')storeTick(f)
    else if(area==='street')streetTick(f)
    else if(area==='vault')vaultTick(f)
    else{
      w.move(f,(x,z)=>x> -156&&x< -137&&Math.abs(z)<11&&(x> -148.54||Math.abs(z)>3.92),walk(),sprint())
      const d=pos.distanceTo(exit)
      w.hud(text.roof,ar(yaw(pos,exit)-w.yaw)+' '+text.door+' · '+Math.ceil(d)+' '+text.meter,d<2.66?text.enter:'')
      if(d<2.66&&f.pressed){w.sound('click');w.done()}
    }
    const cave=area==='vault'&&pos.y< -.5
    sun.intensity=area==='store'||cave?0:1.28
    fill.intensity=area==='store'?1.41:cave?.46:1.13
    sky.setHex(cave?0x160f11:area==='store'?0x0e2224:0x263244)
    fog.color.copy(sky);fog.density=cave?.038:high?.0072:.011
    glow.visible=area!=='store';glow.intensity=cave?14:33
    const path=area==='street'?street:passage,spacing=cave?9:30
    const at=Math.round(s/spacing)*spacing
    const lamp=path.point(at)
    if(area==='street'){
      glow.position.copy(along(lamp,path.heading(at),0,at%60===0?-3.47:3.47))
      glow.position.y=6.17
      glow.intensity=63*Math.cos((s-at)*pi/spacing)**2
      glow.color.setHex(0xff9a51)
    }else{
      glow.color.setHex(0xff6318)
      glow.position.copy(area==='roof'?exit:lamp);glow.position.y+=cave?2.22:4.12
    }
    warning.visible=boss.rig.visible||mask.rig.visible;warning.position.copy(boss.rig.visible?boss.rig.position:mask.rig.position)
    warning.position.y+=2.23;warning.intensity=w.mild?3:9+13*bite
    rain.visible=!w.reduced&&!cave&&area!=='store'
    if(rain.visible){
      rain.position.copy(w.cinematic?w.camera.position:pos)
      for(let i=1;i<drops.length;i+=6){
        drops[i]-=f.dt*13.4;if(drops[i]<-2)drops[i]+=19
        drops[i+3]=drops[i]+.46
      }
      rainArray.needsUpdate=true
    }
  }
  return {tick}
}
