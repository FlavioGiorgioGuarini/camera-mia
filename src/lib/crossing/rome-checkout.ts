import {coffeeStation} from './rome-coffee'
import {machine} from './rome-coffee-cycle'
import {register} from './rome-kiosk'
import {visitor} from './rome-visitor'
import {glaze} from './rome-glaze'
import * as T from 'three'
import {group,pi,prng,tau,vec,type Art} from './rome-art'
import {counterAudio} from './rome-counter-sound'
import {cart,counter,aisle,ease,groceries,canShop,payout,kiosk,panel} from './rome-basket'
import {fixtures} from './rome-market'
import {groceries3d,printMap} from './rome-pantry'
import {foundry} from './rome-horde'
import type labels from './rome-hud.json'
import type {World,Frame} from './api'

function outside(w:World,g:T.Group,a:Art){
 const rnd=prng(671),box=a.box.bind(a)
 // The wet threshold meets the surveyed road at its first sample.
 box(g,0x383c46,0,-.076,-8.7,12,.14,5.75,0,'wet')
 for(const dir of [-1,1]){
  const x=dir*3.2
  box(g,0x716359,x,.028,-8.76,.112,.04,5.37,0,'stone')
  for(let j=0;j<4;j++)box(g,0x998e7a,dir*2.85,.004,-7.2-j*1.25,.072,.013,.74)
  for(const z of [-6.31,-8.59]){
   a.put(g,'round',0x1e2027,x,.376,z,.148,.752,.148,0,'iron')
   a.put(g,'round',0xff883e,x,.656,z,.152,.073,.152,0,'light')
   a.put(g,'pool',0xd16f42,x,.009,z,.66,1,1.98,0,'sheen')
  }
 }
 for(let j=0;j<27;j++)box(g,j%2?0x543d2f:0x385265,(rnd()-.5)*8,.011,-6.5-rnd()*4.55,rnd()*.41,.007,rnd()*.093)
 const core=new T.PointLight(0xff8249,17,7,1.8)
 core.position.set(.9,2.1,-9.6);g.add(core)
 const count=w.high?310:112,points=new Float32Array(count*6)
 for(let i=0;i<points.length;i+=6){
  const x=rnd()*7-3.5,y=rnd()*5,z=-6.66-rnd()*4.32
  points.set([x,y,z,x+.023,y+.164,z],i)
 }
 const geo=new T.BufferGeometry(),v=new T.BufferAttribute(points,3)
 geo.setAttribute('position',v)
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xe9f9ff,transparent:true,opacity:.32,depthWrite:false}))
 g.add(rain)
 // A long, jointed courier seen in silhouette. Its back trails the head.
 const figure=group(g,0,0,-8.19),face=group(figure,0,1.98,.12)
 figure.name='03:17 / Fattorino'
 const form=foundry(w.high),head=form(face),torso=form(figure),hide=0x100f17,wire=0x482325
 head.body(hide,0,0,0,.203,.244,.193,.26)
 head.body(0x291822,.02,-.158,.085,.12,.19,.106,.29)
 for(const side of [-1,1]){
  head.cable(0xefaa78,[[side*.142,.03,.146],[side*.091,.033,.183],[side*.04,.043,.185]],.011,.005,true)
  head.cable(wire,[[side*.106,-.119,.135],[side*.087,-.216,.143],[side*.08,-.28,.074]],.014,.005)
 }
 for(let j=0;j<8;j++){
  const u=(j-3.5)*.021
  head.cable(0xc0ad87,[[u,-.114,.176],[u*.83,-.142-.032*rnd(),.19]],.009,.002)
 }
 head.finish()
 torso.cable(hide,[[.21,1,0],[.083,1.48,-.07],[-.05,1.71,-.014],[0,1.99,.1]],.17,.08)
 for(let j=0;j<7;j++){
  const y=1.38+j*.054,x=.23+.036*j
  torso.cable(j%3===0?wire:hide,[[-x,y-.077,-.09],[0,y,-.19],[x,y-.11,-.03],[x*.69,y-.23,.124]],.047,.015)
 }
 torso.finish()
 const limbs=[-1,1].map(s=>{
  const arm=group(figure,s*.29,1.6,0),leg=group(figure,.185+s*.09,1,-.04),a=form(arm),l=form(leg)
  a.cable(hide,[[0,0,0],[s*.27,-.55,-.076],[s*.48,-.83,.019],[s*.315,-1.23,.14]],.088,.041)
  for(let j=0;j<5;j++)a.cable(j===1?wire:hide,[[s*.31,-1.202,.14],[s*(.33+.041*j),-1.34,.173],[s*(.31+.048*j),-1.489-.06*Math.sin(j),.23]],.018,.006)
  l.cable(hide,[[0,0,0],[-.16,-.319,.11],[.067,-.88,-.055],[0,-.975,.071]],.109,.035)
  a.finish();l.finish()
  return {arm,leg,s}
 })
 return (dt:number,t:number)=>{
  if(!w.reduced){
   for(let i=1;i<points.length;i+=6){
    points[i]-=dt*5.3;if(points[i]<-.12)points[i]+=5
    points[i+3]=points[i]+.164
   }
   v.needsUpdate=true
  }
  rain.visible=!w.reduced&&t<1
  figure.visible=!w.mild&&!w.reduced&&t>0&&t<1
  if(!figure.visible)return
  const p=t*2-1,beat=t*tau*2
  figure.position.x=2.8*p**3+.68*p;figure.position.y=.019*Math.sin(beat*2)
  face.rotation.set(.22-.15*Math.sin(t*pi),-.65*p,-.38+.73*ease(t,.35,.56))
  for(const {arm,leg,s} of limbs){
   leg.rotation.z=s*.48*Math.sin(beat);arm.rotation.z=-s*.217*Math.sin(beat-.4)
   arm.rotation.x=.18*Math.sin(t*7-s)
  }
 }
}
function gate(w:World,shop:T.Group,a:Art){
 const left=group(shop,0,0,-5.957),right=group(shop,0,0,-5.957)
 const panes=[left,right],box=a.box.bind(a)
 const frost=printMap(256,416,c=>{
  const rand=prng(5123),s=c.createLinearGradient(0,0,90,416)
  s.addColorStop(0,'#2d4d5685');s.addColorStop(.51,'#18333652');s.addColorStop(1,'#80a49fdf')
  c.fillStyle=s;c.fillRect(0,0,256,416)
  for(let i=0;i<1397;i++){
   const x=rand()*256,y=rand()*410,r=rand()**3
   c.fillStyle='#cee3ee52';c.fillRect(x,y,1+r,1+22*r**7)
   c.fillStyle='#10041361';c.fillRect(x+1,y+1,1+r*2,1+r)
  }
  c.fillStyle='#81ccca21';c.fillRect(0,0,34,416)
 })
 const mat=new T.MeshBasicMaterial({map:frost,transparent:true,depthWrite:false})
 const film=new T.MeshBasicMaterial({color:0x163537,transparent:true,depthWrite:false})
 for(let i=0;i<2;i++){
  const dir=i?1:-1,g=panes[i]
  g.name='03:17 / '+(i?'D':'S')
  const glass=new T.Mesh(new T.PlaneGeometry(1.46,2.57),mat)
  glass.position.set(.75*dir,1.31,0);g.add(glass)
  const tint=new T.Mesh(glass.geometry,film);tint.position.set(.75*dir,1.31,-.004);g.add(tint)
  for(const x of [.041,1.469]){
   box(g,0x18272a,x*dir,1.32,.014,.078,2.64,.092,0,'iron')
   box(g,0x6da09e,x*dir,1.32,.068,.011,2.64,.019)
  }
  for(const y of [.12,2.58,1]){
   box(g,0x13292c,.75*dir,y,.01,1.46,y===.12?.24:.123,.083)
   box(g,0x94ffff,.75*dir,y+.036,.055,1.43,.017,.024,0,'light')
  }
  for(let j=0;j<12;j++)box(g,0xc39c66,dir*(.17+.106*j),.978,.062,.025,.048,.009,0,'matte',0,.56)
  box(shop,0x132329,dir*1.563,1.35,-5.86,.159,2.704,.26)
  box(shop,0xe08c47,dir*1.573,1.35,-5.7,.018,2.59,.04,0,'light')
 }
 const till=register(w,shop,a)
 const weather=outside(w,shop,a)
 let reveal:((time:number)=>void)|undefined
 function* prepare(){reveal=yield* visitor(w,shop,panes)}
 function slide(food:number,time:number,dt:number,delay:number){
  const bill=cart(food),p=payout(time,bill,delay)
  const contact=time-p.latch+delay
  reveal?.(delay?contact:-1)
  const open=w.reduced?Number(time>=p.latch):p.door
  film.opacity=.94*(1-ease(time,.2,p.latch-delay+.4))
  mat.opacity=1-.71*ease(contact,0,.79)*(1-ease(contact,1.67,2.4))*Number(delay>0)
  left.position.x=-1.52*open;right.position.x=1.52*open
  till.update(time,bill,p.settled)
  weather(dt,p.shadow)
  return {...p,contact}
 }
 return {slide,prepare,cost:till.cost}
}

export function* nightShop(w:World,a:Art,shop:T.Group,text:typeof labels.it,buy?:(food:number)=>void){
 yield* fixtures(a,shop)
 yield
 const items=yield* groceries3d(w,shop,a)
 yield
 const sound=counterAudio(w.audio),{slide,prepare,cost}=gate(w,shop,a)
 yield
 const bar=yield* coffeeStation(w,shop,sound)
 yield
 const lacquer=glaze(w,shop,a.stone)
 const marks=groceries.map((item,i)=>{
  const g=group(shop,aisle(i),1.534,1.485)
  for(const side of [-1,1])a.box(g,item.ink,.044*side,0,0,.114,.018,.021,0,'light',0,side*.73)
  return g
 })
 const start=vec(),eye=vec(),q=new T.Quaternion(),aim=new T.Quaternion()
 const names=[text.soda,text.tea,text.rice],boosts=[text.sprint,text.walk,text.guard]
 let paying=false,time=0,settled=0,sliding=false,seen=false
 const direction=(x:number,z:number)=>{
  const angle=Math.atan2(x,z)-w.yaw
  return ['↑','↖','←','↙','↓','↘','→','↗'][(8+Math.round(Math.atan2(Math.sin(angle),Math.cos(angle)) * 8/tau))%8]
 }
 let queued=false,delay=0,hits=0
 function tick(f:Frame,food:number,streetReady:boolean,cups=0,atPad?:()=>boolean){
  lacquer.tick(f.dt)
  const {pos,camera}=w
  if(!paying){
   if(!bar.active())w.move(f,canShop,3.2,5.1)
   if(!bar.active()&&atPad?.()){
    queued=false
    items.stow();items.tick(f.dt,food)
    slide(food,0,f.dt,0)
    return {food,leave:false,beam:1.04,panel:true}
   }
   const drink=bar.update(f,cups)
   if(drink.captured){
    queued=false
    items.stow();items.tick(f.dt,food)
    slide(food,0,f.dt,0)
    return {food,leave:false,beam:.089,coffee:drink.active,drank:drink.drank}
   }
   const coffee=drink.near&&cups<3
   const {item,pay:atTill,units}=counter(pos.x,pos.z,food)
   const pay=atTill&&!drink.near
   const detail=item>=0?names[item]+' · '+boosts[item]:!food?text.choose:direction(pos.x-kiosk.x,pos.z-kiosk.z)+' '+text.checkout
   const action=item>=0?text.take+' · '+cost(1):pay?text.pay+' · '+cost(units):''
   // In portrait, the side aisles fall outside the field of view.
   const guide=!pay&&units<3&&camera.aspect<1&&pos.z> -3.2
    ?'\n'+names.map((name,i)=>{
     const glyph=food&(1<<i)?'✓':direction(pos.x-aisle(i),pos.z-Math.max(-1.45,Math.min(1.45,pos.z)))
     return '\u2066'+glyph+' '+name+'\u2069'
    }).join('   '):''
   const hint=drink.near&&cups>=3?bar.text[6]:cups<3&&pos.z<2.1&&!pay&&!guide
    ?direction(pos.x-machine.x,pos.z-machine.z)+' '+bar.text[0]+' · '+cups+'/3':''
   // The optional exit lies behind the Onigiri aisle. Guide along the
   // crossing corridor instead of pointing through solid shelves.
   const garage=(units===3||pos.z>=3||pos.x>3.1&&pos.z>2)&&!pay&&!drink.near
    ?'\n'+direction(pos.z<2.1?0:pos.x-panel.x,pos.z-panel.z)+' B / 02  ·  PIN':''
   if(coffee)w.hud(bar.text[0]+' · '+cups+'/3',text.shop+' '+units+'/3',bar.text[1])
   else{
    // Keep an item or the till legible at arm's length. Show at most
    // one wayfinding cue while walking between interactions.
    const side=action?'':guide||(!food&&pos.x<=3.1?'':garage||(hint?'\n'+hint:''))
    w.hud(text.shop+' '+units+'/3',detail+side,action)
   }
   if(!pay||coffee)queued=false
   if(coffee){items.tick(f.dt,food);slide(food,0,f.dt,0);return {food,leave:false,beam:1.04}}
   if(f.pressed&&item>=0){
    food|=1<<item
    sound.take(item,aisle(item)-pos.x);w.say(names[item]+' · '+boosts[item],1.39)
    items.take(item)
    if(buy)buy(food)
    else w.checkpoint({area:'store',food,meters:0,count:0,bells:0})
   }else if((f.pressed||queued)&&pay){
    queued=!streetReady
    if(queued){
     items.tick(f.dt,food)
     slide(food,0,f.dt,0)
     w.hud(text.pay+' · '+cost(units),'…')
     return {food,leave:false,beam:3.4}
    }
    items.stow()
    delay=w.mild||w.reduced?0:2.16
    paying=w.cinematic=true
    w.say('',0)
    start.copy(pos);start.y+=w.eye
    q.setFromEuler(new T.Euler(w.pitch,w.yaw,0,'YXZ'))
   }
  }
  items.tick(f.dt,food)
  for(const [i,g] of marks.entries()){
   g.visible=!(food&1<<i)
   if(!w.reduced)g.position.y=1.534+Math.sin(f.time*2.39+i)*.047
  }
  if(paying)time+=f.dt
  if(w.mild||w.reduced)delay=0
  const p=slide(food,time,f.dt,delay)
  if(!paying)return {food,leave:false,beam:items.held() ? .092 : 3.4}
  if(f.skip)return {food,leave:true}
  if(delay&&hits<2&&p.contact>=(hits?.62:.26))sound.tap(hits++?1:-1)
  if(p.settled>settled)sound.coin(settled++)
  if(!sliding&&time>=p.latch){sliding=true;sound.slide()}
  if(!seen&&p.shadow>0&&!w.mild&&!w.reduced){seen=true;sound.visitor()}
  const units=cart(food)
  w.hud(text.pay+' · '+settled+'/'+units,settled===units?'↑ '+text.colosseum:cost(units-settled))
  // Clear the pedestal before moving sideways. Even an approach from the
  // glass behind it goes through the cross aisle first, never through steel.
  const quiet=w.reduced
  const arrive=quiet?1:ease(time,.12,.87)
  const close=quiet?0:ease(time,.79,1.44)
  const turn=quiet?0:ease(p.contact,-.88,.006)
  const printed=ease(p.contact,-2.16,-1.709)
  const count=quiet?0:ease(time,kiosk.start+.65,kiosk.start+.928)
  const walk=quiet?0:p.walk
  const recede=quiet?0:ease(time,p.latch-.15,p.latch+.69)
  const far=Math.min(1.69,1.07*Math.max(1,.48/camera.aspect))
  // In portrait, keep the balance display and the feeder visible together.
  // Move back to the receipt close-up once the last note has cleared.
  const aspect=Math.max(.1,camera.aspect)
  const near=.334*Math.max(1,(.64-.245*printed)/aspect)
  const z=kiosk.z+.256
  // Leave the indicator lights and the base in frame before the close-up.
  const approach=Math.max(far,1.56)
  eye.set(kiosk.x+.084*close,
   1.438-(1.438-1.081)*close,z+approach+(near-approach)*close)
  eye.x-=.073*count
  eye.x+=(kiosk.x+.234-eye.x)*printed
  eye.y+=(1.432-eye.y)*printed
  eye.z+=.072*printed
  eye.x+=(.312*(1-recede)-eye.x)*turn
  eye.y+=(1.49+recede*.112-walk*.228-eye.y)*turn
  eye.z+=(-5.73+far-.41*recede-(far-.41+.81)*walk-eye.z)*turn
  eye.z+=.52*Math.sin(pi*turn)
  camera.position.copy(start).lerp(eye,arrive)
  if(!quiet&&start.z< -4.08&&time<.87){
   const lane=ease(time,0,.406)
   camera.position.z=start.z+(-3.72-start.z)*lane+(eye.z+3.72)*ease(time,.406,.87)
   camera.position.x=start.x+(eye.x-start.x)*ease(time,.314,.87)
  }
  const glance=delay?.392*ease(p.contact,.06,.82)*(1-ease(p.contact,1.67,2.13)):0
  const pitch=-.207+(.207-Math.atan2(.183,near-.042))*close+.273*printed
  aim.setFromEuler(new T.Euler(pitch*(1-turn)+(glance-.136*(1-recede)-.0371*walk)*turn,0,0,'YXZ'))
  camera.quaternion.copy(q).slerp(aim,arrive)
  return {food,leave:time>=(w.reduced?p.latch+.36:p.end)}
 }
 return {tick,prepare,pause:sound.silence,draw:lacquer.draw,warmup:lacquer.warmup,dispose(){sound.dispose();lacquer.dispose()}}
}
