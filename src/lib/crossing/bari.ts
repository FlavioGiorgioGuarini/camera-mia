import {award,unlock} from '../awards-game'
import {traffic} from './bari-traffic'
import * as T from 'three'
import {group,mesh,pigment,neon,shape,sky,flare,line,ease,limit,V,random,tau,put} from './orbit'
import type {World,Frame} from './api'
import {bariMap} from './bari-map'
import {copy} from './beyond'

// Adult couriers from the other timeline. The riders separate from the
// scooters on impact and the frame slides to a stop on the paving.
function courier(parent:T.Group,n:number){
 const pivot=group(parent),bike=group(pivot),rider=group(pivot,0,.7,-.09)
 const tyre=pigment(0x121219),steel=pigment(0x777e84,.63,.24)
 const paint=pigment([0x8e2115,0x243574,0x266052][n%3],.38,.26)
 const light=neon(0xffefbf),flesh=pigment(0xaa7357),chin=pigment(0x362622)
 const coat=pigment(n%2?0x2d2726:0x493331)
 const wheels=[-.58,.65].map(z=>{
  const hub=group(bike,0,.278,z)
  mesh(hub,new T.TorusGeometry(.211,.067,10,26),tyre).rotation.y=Math.PI/2
  mesh(hub,new T.CylinderGeometry(.151,.151,.12,22),steel).rotation.z=Math.PI/2
  for(let i=0;i<5;i++)shape(hub,tyre,0,0,0,.16,.03,.29,true).rotation.x=i*.63
  return hub
 })
 shape(bike,paint,0,.51,-.47,.31,.29,.61);shape(bike,tyre,0,.746,-.31,.246,.094,.502)
 shape(bike,steel,0,.31,0,.44,.085,.99,true)
 shape(bike,paint,0,.71,.535,.33,.41,.19).rotation.x=.17
 shape(bike,steel,0,.99,.43,.115,.23,.105)
 shape(bike,tyre,0,1.12,.42,1.01,.058,.081,true)
 shape(bike,light,0,1.08,.56,.153,.102,.056)
 flare(bike,0xffd996,0,1.08,.72,1.72,.66)
 const spine=group(rider,0,.117,.03),head=group(spine,0,.736,.045)
 shape(spine,coat,0,.31,0,.257,.368,.171)
 shape(head,flesh,0,.005,.015,.119,.157,.124)
 shape(head,chin,0,-.069,.043,.115,.105,.106)
 shape(head,flesh,0,-.014,.134,.029,.042,.032)
 shape(head,tyre,0,.008,.111,.14,.042,.039)
 shape(head,paint,0,.063,-.022,.151,.138,.157)
 for(const s of [-1,1]){
  line(bike,steel,.014,[[s*.34,1.11,.47],[s*.41,1.3,.51],[s*.49,1.32,.56]])
  shape(bike,tyre,s*.49,1.31,.56,.099,.056,.031)
  line(spine,coat,.067,[[s*.161,.51,0],[s*.34,.29,.119],[s*.387,.19,.376]])
  shape(spine,chin,s*.391,.19,.399,.063,.058,.071)
  line(rider,tyre,.094,[[s*.136,.13,-.04],[s*.251,.128,.39],[s*.217,-.328,.261]])
  shape(rider,chin,s*.228,-.329,.304,.104,.081,.177)
 }
 return {pivot,bike,rider,wheels,spine,head}
}

export async function create(w:World,raw?:{at?:number}){
 const c=w.camera,t=copy(w.lang),scene=w.scene,root=group(scene)
 scene.background=new T.Color(0xffddaa)
 const {route,distance,roads}=await bariMap(root,w.high)
 const cars=traffic(w,roads)
 const {sky:canopy}=sky(scene,root)
 c.far=2350;c.updateProjectionMatrix();w.cinematic=true
 const d=[0]
 for(let i=1;i<route.length;i++)d.push(d[i-1]+Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z))
 const total=d.at(-1)!
 const point=(at:number)=>{
  const x=limit(at,0,total)
  let i=1;while(i<d.length-1&&d[i]<x)i++
  const a=route[i-1],b=route[i],u=(x-d[i-1])/(d[i]-d[i-1]||1)
  return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,name:a.name||b.name}
 }
 const place=(obj:T.Object3D,at:number,bias=0)=>{
  const p=point(at),a=point(at-1.6),b=point(at+1.6)
  const yaw=Math.atan2(a.x-b.x,a.z-b.z)
  obj.position.set(p.x+bias*Math.cos(yaw),0,p.z-bias*Math.sin(yaw))
  obj.rotation.y=yaw
  return p
 }
 const stage=group(c),caseBody=group(stage,0,-.42,-.97)
 const shell=pigment(0x261d1e,.38,.38),rim=pigment(0xc39560,.56,.33),blue=neon(0x5dffff)
 shape(caseBody,shell,0,0,0,.89,.12,.59,true)
 const lid=group(caseBody,0,.081,-.297)
 shape(lid,shell,0,.003,.29,.89,.071,.59,true)
 for(const s of [-1,1])shape(lid,rim,s*.311,.003,.29,.047,.085,.598,true)
 shape(caseBody,rim,0,.065,0,.86,.021,.55,true)
 const crystal=group(stage),light=put(crystal,new T.PointLight(0x28d7ff,.27,1.4))
 const loop=mesh(crystal,new T.TorusKnotGeometry(.073,.008,90,7,2,3),blue)
 const shards=Array.from({length:11},(_,i)=>mesh(crystal,new T.OctahedronGeometry(.034),i%3?rim:blue))
 const cast=flare(crystal,0x52eeff,0,0,-.031,.61,.41)
 const rig=group(scene),body=group(scene),bike=courier(body,1)
 const blood=group(body),rng=random(37)
 const red=pigment(0x740909,.23,.22)
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.027,0),red,110)
 spray.frustumCulled=false;blood.add(spray)
 const drops=Array.from({length:spray.count},()=>V((rng()-.5)*3.1,rng()*3.43-1,rng()*4-2))
 const matrix=new T.Object3D()
 const glow=flare(body,0x45fff1,0,1.22,0,3.8)
 const goal=group(scene),beams=Array.from({length:3},(_,i)=>line(goal,blue,.032,[[-.55,.05,i*.46],[0,.05,i*.46-.38],[.55,.05,i*.46]],5))
 const marks=[18,56,112,171,229,286,348,412,476,544,619,669,722,770,819,863,912,948]
 let preloaded=false
 const saved=Number(raw?.at)
 let dist=Number.isFinite(saved)?limit(saved,0,total):0,index=marks.filter(x=>x<dist).length
 let state=Number.isFinite(saved)?2:0,run=Number.isFinite(saved),age=0,side=0,cool=0,attack=0,fall=0
 let progress=0,hit=false,pass=false,spawn=false,hand=1,retreat=0,next=dist+162
 const swing=V(),heading=V(),finish=V(226.5,6.45,739.92)
 const turn=(s:number)=>{state=s;age=0;w.driving=s===2}
 function start(){
  turn(2);w.music('oldtown');w.checkpoint({at:dist})
  w.say(t[9],3.7)
 }
 w.music(state===2?'oldtown':'adriatic')
 w.driving=state===2
 return {dispose:cars.dispose,tick(f:Frame){
  const dt=f.dt
  age+=dt;cool=Math.max(0,cool-dt);attack=Math.max(0,attack-dt*2.7)
  const p=place(rig,dist,side)
  canopy.position.copy(rig.position)
  const u=ease(age,0,1)
  caseBody.visible=state<2;crystal.visible=state===1||state===2
  goal.visible=state===2;body.visible=false
  if(state<2){
   c.position.set(p.x,1.67,p.z)
   c.lookAt(-14.32,7.36,-14.36)
   caseBody.position.y=-.54+.176*u
   w.hud('Bari Vecchia  /  '+t[5],p.name||'Piazza San Nicola',state===0?t[6]:'')
   if(state===0&&f.pressed){turn(1);w.sound('click')}
   if(state===1){
    const rise=ease(age,.54,2.4)
    lid.rotation.x=-1.52*ease(age,0,.85)
    crystal.position.set(.19*rise,-.31+.16*rise,-.95+.49*rise)
    if(age>2.65||f.skip)start()
   }
  }else if(state===2){
   if(f.forward>.38||f.pressed&&age<1)run=true
   if(f.forward<-.55)run=false
   side=limit(side+f.right*dt*3.1,-1.23,1.23)
   const speed=run?f.forward>.41?8.82:7.8:0
   const previous=dist
   if(run)dist=Math.min(total,dist+dt*speed)
   const a=point(dist+3.6),b=point(dist-.45)
   if(dist>next&&dist<total-20){w.checkpoint({at:dist});next+=165}
   if(!preloaded&&dist>total-60){
    preloaded=true
    const net=(navigator as Navigator&{connection?:{saveData?:boolean,effectiveType?:string}}).connection
    if(w.high&&!net?.saveData&&!net?.effectiveType?.includes('2g'))void import('./petruzzelli').catch(()=>{})
   }
   swing.set(p.x+side*Math.cos(rig.rotation.y),1.69+(w.reduced?0:.036*Math.sin(dist*2.39)),p.z-side*Math.sin(rig.rotation.y))
   c.position.copy(swing)
   const yaw=Math.atan2(a.x-b.x,a.z-b.z)
   if(age<=dt+.0001)heading.set(Math.sin(yaw),0,Math.cos(yaw))
   heading.lerp(V(Math.sin(yaw),0,Math.cos(yaw)),1-Math.exp(-dt*12))
   if(heading.lengthSq()<.05)heading.set(Math.sin(yaw),0,Math.cos(yaw))
   c.lookAt(swing.add(heading))
   const delta=marks[index]-dist
   place(goal,dist+Math.min(7,total-dist))
   beams.forEach((v,i)=>{v.visible=(i+Math.floor(f.time*4))%3!==0})
   crystal.position.set(.224*Math.min(1,c.aspect),-.206-.006*Math.cos(dist*2),-.453-.11*attack)
   if(!spawn&&delta<=1){
    spawn=true;fall=0;progress=0;hit=false;pass=false
    hand=index%3===0?-1:1;w.sound('growl',hand*.63)
   }
   if(f.pressed&&cool<=0){
    run=true;cool=.68;attack=1;w.sound('rush')
    if(spawn&&progress>.21&&progress<.955&&!fall){
     hit=true;fall=.001;w.sound('impact',hand*.27)
    }
   }
   let cue=run?t[11]:t[9]
   if(spawn){
    body.visible=true
    const span=w.mild?3.6:2.61
    if(!fall)progress+=dt/span
    if(!fall&&progress>=.94){
     pass=Math.abs(side-hand*.53)>1.04
     if(!pass){w.hurt(w.mild?108:249);w.sound('impact')}
     else w.sound('rush',hand)
     fall=.001
    }
    if(fall)fall+=dt
    const reach=2.23+15*(1-Math.min(1,progress))**1.36
    place(body,dist+reach-(hit?0:fall*11),hand*.53)
    const b=bike
    b.wheels.forEach(v=>v.rotation.x=f.time*33)
    const collapse=hit?ease(fall,0,.61):0
    b.rider.position.set(hand*collapse*1.13,.7+.64*Math.sin(collapse*Math.PI)-.51*collapse,-.09-collapse)
    b.rider.rotation.z=hand*collapse*1.54
    b.bike.rotation.z=-hand*collapse*1.38
    b.bike.position.set(-hand*.42*collapse,.166*collapse,.48*collapse)
    b.spine.rotation.x=.21-.97*Math.sin(collapse*Math.PI)
    b.head.rotation.z=-hand*.12-.6*collapse
    blood.visible=hit&&!w.mild&&fall<.91
    if(blood.visible){
     drops.forEach((v,i)=>{
      matrix.position.set(v.x*fall,Math.max(.041,1.25+v.y*fall-5.45*fall*fall),v.z*fall)
      matrix.scale.set(1,.38+2*Math.abs(v.y),1).multiplyScalar(1-ease(fall,.52,.91))
      matrix.rotation.z=v.x;matrix.updateMatrix();spray.setMatrixAt(i,matrix.matrix)
     })
     spray.instanceMatrix.needsUpdate=true
    }
    glow.visible=hit&&fall<.35;glow.material.opacity=.6*(1-ease(fall,0,.35))
    if(!fall)cue=(hand===1?'← ':'→ ')+t[9]
    if(fall>(hit?.91:.53)){spawn=false;index++;body.visible=false}
   }
   const ready=spawn&&progress>.21&&progress<.94&&!fall&&cool<=0
   w.hud(p.name||'Bari Vecchia',cue+' · '+Math.ceil((total-dist)*distance/total)+' m',ready?t[8]:run?t[7]:t[31])
   if(dist===total){
    if(previous<total&&w.hp>0){
     // A midway restore refills HP. It cannot certify an uninjured run.
     if(saved>0&&w.hp===1200)unlock(11)
     else award('arrival',w.hp)
    }
    turn(3);w.line('door',4.7);w.music('curtain');w.sound('chime')
   }
  }else{
   const b=point(total)
   c.position.set(b.x-5*ease(age,0,4),1.72+3.63*ease(age,0,4),b.z-3)
   c.lookAt(finish);w.hud(t[10],'Bari · Corso Cavour')
   if(age>6.1||f.skip)w.done()
  }
  cars.tick(dt,dist)
  if(crystal.visible){
   const u=state===1?ease(age,.35,1.84):1
   const z=.037+.114*u+.077*attack
   crystal.scale.setScalar(state===2?(c.aspect<1?.29:.46):.54+.34*u);loop.rotation.set(f.time,2.2*f.time,0)
   cast.material.opacity=.29+attack*.45;light.intensity=.39+attack*1.1
   shards.forEach((g,i)=>{
    const a=i/11*tau+f.time*(.4+attack)
    g.position.set(Math.cos(a)*z,Math.sin(a)*z,.047*Math.sin(2*a))
    g.rotation.set(a,f.time,a);g.scale.y=1+.8*attack
   })
  }
 }}
}
