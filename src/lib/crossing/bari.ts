import {award,unlock} from '../awards-game'
import {traffic} from './bari-traffic'
import * as T from 'three'
import {group,mesh,pigment,neon,shape,sky,flare,line,ease,limit,V,random,tau,put} from './orbit'
import type {World,Frame} from './api'
import {bronzeFigure} from './bari-bronze'
import {reliquary} from './bari-case'
import {grain} from './bari-relief'
import {courierKit,runningGear,riderContact} from './bari-courier'
import {bariMap} from './bari-map'
import {copy} from './beyond'

// A pressed apron with a raised central seam, shallow side ducts and a
// rubber edge. Each station gives height, half width, depth and rake.
function fairing(paint:T.Color){
 const stations=[
  [.304,.13,.048,.42],[.357,.245,.096,.46],[.49,.288,.114,.495],
  [.61,.251,.14,.53],[.777,.263,.143,.54],[.897,.318,.138,.513],
  [.951,.302,.117,.49],[1.012,.228,.088,.465],[1.028,.154,.038,.45]
 ]
 const pos:number[]=[],tint:number[]=[],tri:number[]=[],n=32
 const rubber=new T.Color(0x171b23),alloy=new T.Color(0x87939b),tone=new T.Color()
 stations.forEach(([y,width,depth,z],i)=>{
  for(let j=0;j<n;j++){
   const a=tau*j/n,x=Math.sin(a),front=Math.cos(a)
   const fold=Math.exp(-((Math.abs(x)-.61)**2)*71)*Math.max(front,0)
   const ridge=front>0?.034*Math.exp(-x*x*57)-fold*.047:0
   pos.push(width*x,y,.02+z+depth*front+ridge)
   tone.copy(i===0||i===8?rubber:i===6?alloy:paint)
   if(i>1&&i<6)tone.lerp(rubber,fold*.85)
   tint.push(tone.r,tone.g,tone.b)
   if(i){
    const b=i*n+j,c=i*n+(j+1)%n
    tri.push(b-n,c-n,b,c-n,c,b)
   }
  }
 })
 const top=(stations.length-1)*n
 for(let j=1;j<n-1;j++)tri.push(0,j+1,j,top,top+j,top+j+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setIndex(tri);g.computeVertexNormals()
 return g
}

// One continuous sleeve, two fixed-length links. The cuff follows a real
// handlebar socket through the steering and leans, then releases on impact.
function sleeve(spine:T.Group,bar:T.Group,s:number,coat:T.Material,leather:T.Material){
 const shoulder=V(s*.161,.51,0),elbow=V(s*.34,.29,.119),grip=V(s*.39,.19,.4)
 const path=new T.CatmullRomCurve3([shoulder,elbow,grip])
 const steps=14,sides=8
 const fabric=new T.TubeGeometry(path,steps,.067,sides,false)
 mesh(spine,fabric,coat).frustumCulled=false
 const glove=shape(spine,leather,0,0,0,.063,.058,.071)
 const pos=fabric.attributes.position,normal=fabric.attributes.normal
 const along=V(),axis=V(),pole=V(),tangent=V(),u=V(),v=V(),p=V()
 const wide=V(s*.604,.149,.374)
 const profile=Array.from({length:sides+1},(_,i)=>[-Math.cos(tau*i/sides),Math.sin(tau*i/sides)])
 return (release:number)=>{
  bar.localToWorld(grip.set(s*.39,0,0))
  spine.worldToLocal(grip).lerp(wide,release)
  const d=axis.subVectors(grip,shoulder).length()
  axis.multiplyScalar(1/d)
  const mid=(.335**2-.323**2+d*d)/(2*d)
  pole.set(s*.83,-1,-.28)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,mid).addScaledVector(pole,Math.sqrt(Math.max(0,.335**2-mid*mid)))
  glove.position.copy(grip);glove.rotation.z=s*(.17+.59*release)
  tangent.subVectors(grip,elbow)
  const fore=tangent.length()
  tangent.normalize()
  along.subVectors(elbow,shoulder).normalize()
  for(let i=0;i<=steps;i++){
   const t=i/steps
   path.getPoint(t,p)
   const a=ease(t,.34,.64)
   u.copy(along).lerp(tangent,a).normalize()
   v.set(0,1,0).cross(u)
   if(v.lengthSq()<.001)v.set(1,0,0)
   v.normalize()
   const n=axis.crossVectors(u,v)
   const r=.068+.012*Math.sin(Math.PI*t)-.018*t+.004*Math.sin(30*t+fore)
   for(let j=0;j<=sides;j++){
    const [c,h]=profile[j],k=i*(sides+1)+j
    const x=c*v.x+h*n.x,y=c*v.y+h*n.y,z=c*v.z+h*n.z
    pos.setXYZ(k,p.x+r*x,p.y+r*y,p.z+r*z)
    normal.setXYZ(k,x,y,z)
   }
  }
  pos.needsUpdate=normal.needsUpdate=true
 }
}

// Adult couriers from the other timeline. The riders separate from the
// scooters on impact and the frame slides to a stop on the paving.
function courier(parent:T.Group,high:boolean){
 const pivot=group(parent),bike=group(pivot),rider=group(pivot,0,.7,-.09)
 const tyre=pigment(0x121219),steel=pigment(0x777e84,.63,.24)
 const paint=pigment(0x284369,.38,.26)
 const light=neon(0xffefbf),leather=pigment(0x191a20)
 const coat=pigment(0x292f39)
 const wheels=[-.58,.65].map(z=>{
  const hub=group(bike,0,.278,z)
  mesh(hub,new T.TorusGeometry(.211,.067,10,26),tyre).rotation.y=Math.PI/2
  mesh(hub,new T.CylinderGeometry(.151,.151,.12,22),steel).rotation.z=Math.PI/2
  for(let i=0;i<5;i++)shape(hub,tyre,0,0,0,.16,.03,.29,true).rotation.x=i*.63
  return hub
 })
 shape(bike,paint,0,.51,-.47,.31,.29,.61);shape(bike,tyre,0,.746,-.31,.246,.094,.502)
 shape(bike,steel,0,.31,0,.44,.085,.99,true)
 const metal=paint.clone();metal.vertexColors=true;metal.color.setHex(0xffffff)
 const apron=fairing(paint.color)
 mesh(bike,apron,metal)
 shape(bike,steel,0,.99,.43,.115,.23,.105)
 const bar=group(bike,0,1.12,.42)
 shape(bar,tyre,0,0,0,1.01,.058,.081,true)
 shape(bar,light,0,-.038,.169,.119,.087,.051)
 flare(bar,0xffd996,0,-.04,.244,1.32,.52)
 const spine=group(rider,0,.117,.03),head=group(spine,0,.736,.045)
 courierKit(spine,head,high)
 runningGear(bike,bar,high,apron)
 const contact=riderContact(pivot)
 const arms=[-1,1].map(s=>{
  line(bar,steel,.014,[[s*.34,-.01,.05],[s*.41,.18,.09],[s*.49,.2,.14]])
  shape(bar,tyre,s*.49,.19,.14,.099,.056,.031)
  line(rider,tyre,.094,[[s*.136,.13,-.04],[s*.251,.128,.39],[s*.217,-.328,.261]])
  shape(rider,leather,s*.228,-.329,.304,.104,.081,.177)
  return sleeve(spine,bar,s,coat,leather)
 })
 let spin=0
 function pose(t:number,travel:number,hand:number,collapse:number,reduced:boolean){
  const lean=reduced?0:(1-collapse)*(.091*Math.sin(t*3.1)+.048*hand)
  const release=ease(collapse,0,.26),jump=Math.sin(collapse*Math.PI)
  spin=(spin+travel*(1-.89*collapse)/.278)%tau
  for(const hub of wheels)hub.rotation.x=spin
  wheels[1].rotation.order='YXZ'
  wheels[1].rotation.y=bar.rotation.y=lean*.8
  bike.rotation.z=-hand*collapse*1.38+lean
  bike.position.set(-hand*.42*collapse,.166*collapse,.48*collapse)
  contact.position.x=bike.position.x-.278*Math.sin(bike.rotation.z)
  contact.position.z=bike.position.z
  contact.scale.x=1+.64*collapse
  rider.position.set(hand*collapse*1.13-lean*.7,.7+.64*jump-.51*collapse,-.09-collapse)
  rider.rotation.z=hand*collapse*1.54+lean
  spine.rotation.x=.21-.97*jump+(reduced?0:.027*Math.sin(t*7))
  head.rotation.set(.04-.17*jump,-.14*hand-.76*lean,-hand*.12-.6*collapse-lean*.6)
  for(const arm of arms)arm(release)
 }
 return pose
}

export async function create(w:World,raw?:{at?:number}){
 const c=w.camera,t=copy(w.lang),scene=w.scene,root=group(scene)
 scene.background=new T.Color(0xffddaa)
 const saved=Number(raw?.at),detail=w.high&&!w.touch
 const finishMap=Number.isFinite(saved)?undefined:grain()
 const {route,distance,roads}=await bariMap(root,w.high,w.signal,finishMap?mount=>bronzeFigure(mount,detail,finishMap):undefined,true)
 const cars=traffic(w,roads)
 const {sky:canopy,wind}=sky(scene,root)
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
 const stage=group(c),caseBody=group(stage)
 const present=finishMap?reliquary(caseBody,detail,finishMap):undefined
 let caseFit=1
 const rim=pigment(0xc39560,.56,.33),blue=neon(0x5dffff)
 const crystal=group(stage),light=put(crystal,new T.PointLight(0x28d7ff,.27,1.4))
 const loop=mesh(crystal,new T.TorusKnotGeometry(.073,.008,90,7,2,3),blue)
 const shards=Array.from({length:11},(_,i)=>mesh(crystal,new T.OctahedronGeometry(.034),i%3?rim:blue))
 const cast=flare(crystal,0x52eeff,0,0,-.031,.61,.41)
 const rig=group(scene),body=group(scene),bike=courier(body,detail)
 const blood=group(body),rng=random(37)
 const red=pigment(0x740909,.23,.22)
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.027,0),red,110)
 spray.frustumCulled=false;blood.add(spray)
 const drops=Array.from({length:spray.count},()=>V((rng()-.5)*3.1,rng()*3.43-1,rng()*4-2))
 const matrix=new T.Object3D()
 const glow=flare(body,0x45fff1,0,1.22,0,3.8)
 const goal=group(scene),beams=Array.from({length:3},(_,i)=>line(goal,blue,.032,[[-.55,.05,i*.46],[0,.05,i*.46-.38],[.55,.05,i*.46]],5))
 // Start on open stretches. In particular leave room for the last full
 // approach and evade before the turn at 948 m, including in mild mode.
 const marks=[17,58,112,171,234,276,319,365,417,506,547,586,685,729,773,817,861,905]
 let preloaded=false
 let dist=Number.isFinite(saved)?limit(saved,0,total):0,index=marks.filter(x=>x<dist).length
 let state=Number.isFinite(saved)?2:0,run=Number.isFinite(saved),age=0,side=0,cool=0,attack=0,fall=0
 let progress=0,hit=false,pass=false,spawn=false,hand=1,next=dist+162
 let riderAt=0,span=0,closing=0,coast=0
 const lastRider=V()
 let spin=0
 const swing=V(),heading=V(),finish=V(226.5,6.45,739.92)
 const turn=(s:number)=>{state=s;age=0;w.driving=s===2}
 function start(){
  caseBody.visible=false
  turn(2);w.music('oldtown');w.checkpoint({at:dist})
  w.say(t[9],3.7)
 }
 w.music(state===2?'oldtown':'adriatic')
 w.driving=state===2
 return {dispose:cars.dispose,tick(f:Frame){
  const dt=f.dt
  age+=dt;cool=Math.max(0,cool-dt)
  // Integrate the linear strike envelope. Multiplying its instantaneous
  // speed by elapsed level time caused larger jumps with every encounter.
  const old=attack,decay=2.7
  attack=Math.max(0,old-dt*decay)
  spin=(spin+(old*old-attack*attack)/(2*decay))%tau
  wind.value=w.reduced?0:f.time
  caseBody.visible=state<2;crystal.visible=(state===1&&age>.43)||state===2
  goal.visible=state===2;body.visible=false
  if(state<2){
   const p=place(rig,dist)
   c.position.set(p.x,1.67,p.z)
   c.lookAt(-14.32,7.36,-14.36)
   const framing=present!(c,dt,age,state===1,w.reduced)
   caseFit=framing.k
   c.rotateY(.39*(1-caseFit))
   w.hud('Bari Vecchia  /  '+t[5],p.name||'Piazza San Nicola',state===0?t[6]:'')
   if(state===0&&f.pressed){turn(1);w.sound('click')}
   if(state===1){
    const rise=ease(age,.54,2.4)
    crystal.position.set(.19*caseFit*rise,T.MathUtils.lerp(framing.y+.114*caseFit,-.15,rise),-.95+.49*rise)
    if(age>2.65||f.skip)start()
   }
  }else if(state===2){
   if(f.forward>.38||f.pressed&&age<1)run=true
   if(f.forward<-.55)run=false
   side=limit(side+f.right*dt*3.1,-1.23,1.23)
   const speed=run?f.forward>.41?8.82:7.8:0
   const previous=dist
   if(run)dist=Math.min(total,dist+dt*speed)
   const p=place(rig,dist,side)
   const a=point(dist+3.6),b=point(dist-.45)
   if(dist>next&&dist<total-20){w.checkpoint({at:dist});next+=165}
   if(!preloaded&&dist>total-60){
    preloaded=true
    const net=(navigator as Navigator&{connection?:{saveData?:boolean,effectiveType?:string}}).connection
    if(w.high&&!net?.saveData&&!net?.effectiveType?.includes('2g'))void import('./petruzzelli').catch(()=>{})
   }
   swing.copy(rig.position).y=1.69+(w.reduced?0:.036*Math.sin(dist*2.39))
   c.position.copy(swing)
   const yaw=Math.atan2(a.x-b.x,a.z-b.z)
   if(age<=dt+.0001)heading.set(Math.sin(yaw),0,Math.cos(yaw))
   heading.lerp(V(Math.sin(yaw),0,Math.cos(yaw)),1-Math.exp(-dt*12))
   if(heading.lengthSq()<.05)heading.set(Math.sin(yaw),0,Math.cos(yaw))
   c.lookAt(swing.add(heading))
   const delta=marks[index]-dist
   place(goal,dist+Math.min(7,total-dist))
   beams.forEach((v,i)=>{v.visible=w.reduced||(i+Math.floor(f.time*4))%3!==0})
   crystal.position.set(.224*Math.min(1,c.aspect),-.206-(w.reduced?0:.006*Math.cos(dist*2)),-.453-(w.reduced?0:.11*attack))
   if(!spawn&&delta<=1){
    spawn=true;fall=0;progress=0;hit=false;pass=false
    // Keep the original warning, strike and dodge windows. Relative speed
    // must exceed maximum sprint even during the longer mild encounter.
    span=w.mild?3.6:2.61
    closing=w.mild?10.9:13.6
    riderAt=previous+2.56+closing*.94*span
    hand=index%3===0?-1:1;w.sound('growl',hand*.63)
    place(body,riderAt,hand*.53)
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
    if(!fall){
     progress+=dt/span
     coast=closing-speed
    }
    if(!fall&&progress>=.94){
     pass=Math.abs(side-hand*.53)>1.04
     if(!pass){w.hurt(w.mild?108:249);w.sound('impact')}
     else w.sound('rush',hand)
     fall=.001
    }
    lastRider.copy(body.position)
    riderAt-=dt*(hit?coast*(1-ease(fall+dt*.5,0,.61)):closing-speed)
    if(fall)fall+=dt
    place(body,riderAt,hand*.53)
    const collapse=hit?ease(fall,0,.61):0
    bike(f.time,lastRider.distanceTo(body.position),hand,collapse,w.reduced)
    blood.visible=hit&&!w.mild&&fall<.91
    if(blood.visible){
     drops.forEach((v,i)=>{
      matrix.position.set(v.x*fall,Math.max(.041,1.25+v.y*fall-5.45*fall*fall),v.z*fall)
      matrix.scale.set(1,.38+2*Math.abs(v.y),1).multiplyScalar(1-ease(fall,.52,.91))
      matrix.rotation.z=v.x;matrix.updateMatrix();spray.setMatrixAt(i,matrix.matrix)
     })
     spray.instanceMatrix.needsUpdate=true
    }
    glow.visible=hit&&fall<.35;glow.material.opacity=(w.reduced?.12:.6)*(1-ease(fall,0,.35))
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
   const b=point(total),pan=w.reduced?0:ease(age,0,4)
   c.position.set(b.x-5*pan,1.72+3.63*pan,b.z-3)
   c.lookAt(finish);w.hud(t[10],'Bari · Corso Cavour')
   if(age>6.1||f.skip)w.done()
  }
  canopy.position.copy(c.position)
  cars.tick(dt,dist)
  if(crystal.visible){
   const u=state===1?ease(age,.35,1.84):1
   // Preserve the hit cue without a near-camera recoil or a full flash.
   const motion=w.reduced?0:attack,flash=w.reduced?.18*attack:attack
   const z=.037+.114*u+.077*motion
   const clock=w.reduced?0:f.time
   crystal.scale.setScalar(state===2?(c.aspect<1?.29:.46):caseFit*(.54+.34*u)*ease(age,.43,.78));loop.rotation.set(clock,2.2*clock,0)
   cast.material.opacity=.29+flash*.45;light.intensity=.39+flash*1.1
   shards.forEach((g,i)=>{
    const a=i/11*tau+(w.reduced?0:clock*.4+spin)
    g.position.set(Math.cos(a)*z,Math.sin(a)*z,.047*Math.sin(2*a))
    g.rotation.set(a,clock,a);g.scale.y=1+.8*motion
   })
  }
 }}
}
