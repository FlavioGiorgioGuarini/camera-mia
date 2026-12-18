import * as T from 'three'
import type {Factory,World} from './api'
import {Batch,group,lightRig,mesh,seaSky,traveller} from './echo-art.ts'
import {at,clamp,limit,onPad,originZ,padX,padZ,platform,rate,smooth,track} from './echo-logic.ts'
import type {Point} from './echo-logic.ts'
import {meter,phrases} from './echo-copy.ts'
import {score} from './echo-sound.ts'

const steel=0x304866,milk=0xdad7ce,blue=0x84ebff
function station(w:World){
  const stone=new Batch(),lit=new Batch()
  const portals:T.Group[]=[]
  stone.place('box',0x162638,0,-.87,-1,8.48,1.66,23)
  for(let j=0;j<23;j++)for(let i=-3;i<=3;i++)
    stone.place('box',(i+j)%2?0x718496:0x788b99,i*1.14,-.048,10-j,1.13,.089,.985)
  for(const s of [-1,1]){
    stone.place('box',0xc2a675,s*3.93,.009,-1,.16,.017,23)
    lit.place('box',0xf3c877,s*4.18,-.087,-1,.062,.18,23)
    stone.place('box',steel,s*6,-1.37,0,3.8,.34,138)
    for(const k of [-.76,.76])stone.place('box',0xb7bdba,s*6+k,-.96,0,.127,.17,138)
    for(let i=0;i<94;i++)stone.place('box',0x483e40,s*6,-1.11,38-i*.75,2.4,.15,.23)
    for(let i=0;i<13;i++){
      const n=i/12
      lit.place('box',blue,s*padX*n,.009,originZ+(padZ-originZ)*n,.068,.018,.32,0,-s*.286)
    }
    for(let i=0;i<28;i++){
      const x=s*(14+(i*7)%13),h=4+(i*11)%16
      stone.place('box',0x253650,x,h/2-2.6,-40+i*2.8,4,h,2.73)
      for(let j=1;j<h*.5;j++)lit.place('box',i%3===0?0xffbe86:0x6a89ba,x-s*2.03,-2+j*1.8,-40+i*2.8,.1,.4,1.68)
    }
  }
  for(let i=0;i<12;i++){
    const z=8-i*2.8
    for(const s of [-1,1]){
      stone.place('box',steel,s*8.6,2.23,z,.26,7.28,.34)
      stone.rod(steel,[s*8.6,3.5,z],[s*6,5.92,z],.086)
      lit.place('box',blue,s*8.42,3.5,z,.12,3,.18)
    }
    const arch=group(w.scene,0,5.83,z)
    const b=new Batch()
    for(const s of [-1,1]){
      b.rod(0x56718b,[s*8.66,0,0],[0,2.4,0],.145)
      b.rod(0x314d6b,[s*8.66,0,0],[0,1.4,0],.088)
      for(let k=1;k<=8;k++)b.rod(steel,[s*(8.66-k),.16*k,0],[s*(8.66-k),.278*k,0],.033)
    }
    b.bake(arch)
    if(i%2===0)lit.place('box',0xb7efff,0,6.99,z,5.2,.056,.25)
    portals.push(arch)
  }
  for(let j=0;j<60;j++){
    const a=2*Math.PI*j/60
    lit.place('box',j%5===0?0xffd393:0xb8ccdf,Math.sin(a)*1.77,3.04+Math.cos(a)*1.77,-11.2,.036,j%5===0?.37:.11,.042,0,0,-a)
  }
  stone.place('shaft',0x0d1d39,0,3.04,-11.27,1.98,.1,1.98,Math.PI*.5)
  lit.place('hoop',0xffd59a,0,3.04,-11.175,1.99,1.99,1.99)
  stone.bake(w.scene,false,24);lit.bake(w.scene,true,12)
  const hands=[1.49,.95].map((h,i)=>{
    const g=group(w.scene,0,3.04,-11.08+i*.054)
    mesh(g,new T.BoxGeometry(.074,h,.035),new T.MeshBasicMaterial({color:i?0xffbd73:blue}),0,h*.5)
    return g
  })
  return (t:number,warp:number)=>{
    hands[0].rotation.z=-t*.73*(warp>.5?-1:1)
    hands[1].rotation.z=1.2-t*.085
    if(!w.reduced)portals.forEach((g,i)=>{g.rotation.x=warp*.83*Math.sin(i*.65+t*.83)})
  }
}
function train(w:World,s:number){
  const car=group(w.scene,6*s,0,padZ)
  const panel=new Batch(),lit=new Batch()
  const enamel=s<0?0x416e95:0x963c49
  panel.place('box',steel,0,-.45,0,3.31,.86,23.96)
  panel.place('box',steel,0,2.93,0,3.39,.31,23.96)
  panel.place('box',enamel,s*1.62,1.46,0,.18,2.93,23.96)
  for(const k of [-1,1]){
    panel.place('box',enamel,-s*1.62,1.42,k*6.59,.18,2.84,10.81)
    panel.place('box',milk,-s*1.724,.76,k*6.59,.05,.077,10.81)
    panel.place('box',enamel,0,1.44,k*11.88,3.33,2.96,.21)
    for(let j=0;j<6;j++){
      const z=k*(2.14+j*1.73)
      panel.place('box',steel,-s*1.744,1.7,z,.058,1.28,1.48)
      lit.place('box',k===s?0xffd191:0x74abce,-s*1.79,1.7,z,.034,1.08,1.29)
      if(w.high)panel.place('box',steel,-s*1.83,1.7,z,.042,1.15,.049)
    }
    for(const side of [-1,1])lit.place('orb',s*k>0?0xff6a69:0xffe6c6,side*1.2,.8,k*12.01,.18,.18,.045)
  }
  panel.bake(car);lit.bake(car,true)
  const doors=[-1,1].map(k=>{
    const door=group(car,-s*1.749,0,k*.6)
    const d=new Batch()
    d.place('box',milk,0,1.39,0,.115,2.79,1.17)
    d.place('box',0x20344b,-s*.071,1.72,0,.05,.89,.73)
    d.place('box',enamel,-s*.073,.65,0,.04,.12,1.14)
    d.bake(door)
    return {door,k}
  })
  const pad=mesh(w.scene,new T.TorusGeometry(.975,.047,6,40),new T.MeshBasicMaterial({color:blue}),s*padX,.07,padZ)
  pad.rotation.x=Math.PI*.5
  return {s,pad,animate(t:number){
    const open=smooth(t/.89)-smooth((t-3.1)/.81)
    for(const {door,k} of doors)door.position.z=k*(.6+open*1.18)
    car.position.z=padZ+s*31*smooth((t-4)/4.3)
  }}
}
export const create:Factory=(w,raw)=>{
  const [title,record,reach,set,other,sync,wait,retry,ending]=phrases(w.lang??(w.it?'it':'en')).slice(5)
  const sound=score(w,14),sky=seaSky(w,true),warp=station(w)
  lightRig(w,0xacccee,0x3c4c68,0x9fe0ff)
  const trains=[train(w,-1),train(w,1)]
  const ghost=traveller(w.scene,true),body=traveller(w.scene,false)
  const line:Point[]=track(raw?.v===1?raw.path:null)
  const side=()=>Math.sign(line[line.length-1][0])
  let mode:'ready'|'recording'|'replay'|'departure'=line.length?'replay':'ready'
  let elapsed=0,clock=0,announced=false,done=false,blend=0
  const reset=()=>{
    w.pos.set(0,0,originZ);w.pitch=-.22;w.yaw=0;elapsed=0
  }
  reset();w.cinematic=false
  if(line.length&&raw?.trace?.rail===-side()){mode='departure';w.cinematic=true}
  const sample=():Point=>[Math.round(w.pos.x*1000)/1000,Math.round(w.pos.z*1000)/1000]
  return {
    tick(f){
      if(done)return
      const dt=f.dt
      elapsed+=dt;clock+=dt
      warp(clock,blend);sky(clock,.04,-.17,.23)
      blend+=(Number(mode==='replay'||mode==='departure')-blend)*dt*2.9
      sound.tick(clock,mode==='departure'?2:mode==='replay'?1:0)
      ghost.body.visible=mode==='replay'||mode==='departure'
      body.body.visible=mode==='departure'
      if(mode==='departure'){
        if(!announced){
          announced=true
          if(w.line)w.line('echo.hour',5)
          else w.say(ending,5)
        }
        const s=side(),board=smooth((elapsed-.83)/2.18),turn=smooth(elapsed/1.1)
        w.hud(title,'⇅')
        for(const v of trains)v.animate(elapsed)
        for(const actor of [ghost,body]){
          const sign=actor===ghost?s:-s
          actor.body.position.set(sign*(padX+3.46*board),0,padZ)
          actor.body.rotation.y=-sign*Math.PI*.5*turn
          actor.step(w.reduced?0:Math.sin(board*24)*Math.sin(board*Math.PI)*.52)
          actor.body.visible=board<1
        }
        const u=w.reduced?1:smooth(elapsed/5)
        w.camera.position.set(0,2.5+u*2.35,padZ+Math.max(9,8.3/(Math.tan(w.camera.fov*Math.PI/360)*w.camera.aspect)))
        w.camera.lookAt(0,1.1,padZ)
        if(elapsed>=8.25||f.skip){done=true;w.done()}
        return
      }
      if(mode!=='ready')w.move(f,platform,3.35,5.25)
      const pad=onPad(w.pos.x,w.pos.z)
      for(const {s,pad:ring} of trains){
        ring.material.color.setHex(pad===s?0xffec94:mode==='replay'&&s===side()?0xff91b7:blue)
        ring.scale.setScalar(w.reduced?1:.985+.026*Math.sin(clock*4))
      }
      const dest=mode==='replay'?-side():w.pos.x>.02?1:-1
      const dx=padX*dest-w.pos.x,dz=padZ-w.pos.z
      const guide=(dx>0?'→':'←')+Math.abs(dx).toFixed(1)+'  '+(dz>0?'↓':'↑')+Math.abs(dz).toFixed(1)
      if(mode==='ready'){
        w.hud(title,reach,record)
        if(f.pressed){reset();mode='recording';line.push([0,originZ]);w.sound('click')}
      }else if(mode==='recording'){
        if(elapsed*rate>=line.length&&line.length<=limit)line.push(sample())
        w.hud(reach,guide+'  ● '+Math.max(0,10-elapsed).toFixed(1),pad?set:'●')
        if(pad&&f.pressed){
          if(line.length<=limit)line.push(sample())
          if(track(line).length){
            w.checkpoint({v:1,path:line.slice()})
            sound.cue(1);mode='replay';reset();w.say(other,2.3);return
          }
        }
        if(elapsed>=10){w.say(retry,2.4);mode='ready';line.length=0;reset()}
      }else{
        const flight=(line.length-1)/rate
        const [x,z]=at(line,elapsed),[a,b]=at(line,Math.max(0,elapsed-.09))
        const distance=Math.hypot(x-a,z-b)
        ghost.body.position.set(x,0,z)
        ghost.body.visible=Math.hypot(w.pos.x-x,w.pos.z-z)>.59
        if(distance>.001)ghost.body.rotation.y=Math.atan2(a-x,b-z)
        ghost.step(w.reduced?0:Math.sin(elapsed*11)*clamp(distance*4)*.53)
        const together=pad===-side()&&elapsed>=flight
        w.hud(together?title:pad===-side()?wait:other,guide+'  '+meter(elapsed/flight),together?sync:'⇄')
        if(together&&f.pressed){
          w.checkpoint({v:1,path:line.slice(),trace:{rail:pad}})
          w.cinematic=true;mode='departure';elapsed=0;sound.cue(2,2.9)
        }else if(elapsed>flight+(w.mild?8:4)){
          elapsed=0;w.sound('pulse');w.say(wait,1.6)
        }
      }
    },
    pause:sound.pause,dispose:sound.dispose
  }
}
