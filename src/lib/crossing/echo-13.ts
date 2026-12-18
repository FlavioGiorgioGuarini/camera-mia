import * as T from 'three'
import type {Factory,World} from './api'
import {Batch,balcony,group,lightRig,mesh,seaSky,standard} from './echo-art.ts'
import {active,districts,history,light,lightOptions,needs,priority,routed,shade,smooth} from './echo-logic.ts'
import {numeral,phrases,symbols} from './echo-copy.ts'
import {score} from './echo-sound.ts'

const tones=[0xffd778,0x68eacf,0xff99c4]
const brass=0xb39562
function roofs(w:World){
  const blocks=new Batch(),details=new Batch()
  const plaster=[0xf1d8ba,0xbdb9b2,0xe9b9a2,0xd5cfb6,0xc0ad9a]
  const districtsLit=districts.map(()=>new Batch())
  for(let row=0;row<(w.high?7:4);row++)for(let j=-7;j<=7;j++){
    const i=Math.abs(13*row+27*j+81)
    const x=j*3.45+.32*Math.sin(i),z=-12-row*4.4,h=.6+(i*17%11)*.19+row*.43
    const c=j< -1?0:j>1?2:1,wall=plaster[i%5]
    blocks.place('box',wall,x,h/2-1.6,z,3.37,h+3.2,3.9)
    blocks.place('box',0xe8cda3,x,h,z,3.47,.16,4.05)
    blocks.place('box',0x907066,x+.91,h+.38,z,.43,.75,.49)
    if(i%4===0)blocks.place('orb',0x5b8583,x-.47,h+.18,z,.93,.84,.93)
    if(i%3===0){
      details.rod(0x5d5a5a,[x,h,z],[x,h+1.6,z],.024)
      details.rod(0x5d5a5a,[x-.53,h+1.42,z],[x+.53,h+1.42,z],.023)
    }
    for(const k of [-1,0,1]){
      const dx=x+k*.91
      blocks.place('box',0x32465b,dx,h-.88,z+1.975,.52,.94,.06)
      districtsLit[c].place('box',tones[c],dx,h-.88,z+2.015,.41,.81,.039)
      if(w.high||row<2){
        details.place('box',0x366866,dx-.35,h-.88,z+1.992,.16,.9,.07)
        details.place('box',0x366866,dx+.35,h-.88,z+1.992,.16,.9,.07)
        details.place('box',0x6a5652,dx,h-.88,z+2.05,.034,.93,.05)
        details.place('box',0x6a5652,dx,h-.85,z+2.05,.48,.034,.05)
      }
    }
    if(i%2===0&&row<2){
      blocks.place('box',wall,x,h-1.43,z+2.16,2.95,.15,.63)
      details.place('box',0x4c4946,x,h-.73,z+2.43,2.94,.043,.043)
      for(let k=-8;k<=8;k++)details.place('box',0x4c4946,x+k*.18,h-1.09,z+2.43,.026,.72,.026)
    }
  }
  // Mooring arches, stepped sea wall and a cable of ceramic pennants.
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const x=s*(i*1.52+4.4)
      const arch=0xf0cea8
      blocks.place('box',arch,x,-1.7,-6.8,.43,3.1,1.8)
      blocks.place('box',arch,x+s*.76,-.24,-6.8,1.54,.46,1.8)
      details.place('hoop',arch,x+s*.76,-.94,-5.9,.75,.75,.75)
    }
    details.rod(0x433644,[s*4,.08,-2],[s*4,2.5,-2],.044)
    for(let i=0;i<12;i++){
      const xx=(t:number)=>s*(4+t*.58),yy=(t:number)=>2.5-.99*Math.sin(t*.26)
      details.rod(0x473b3a,[xx(i),yy(i),-2],[xx(i+1),yy(i+1),-2],.014)
      if(i%3)details.place('box',plaster[i%5],xx(i+.5),yy(i+.5)-.38,-2,.42,.76,.023,0,.17,.1*Math.cos(i))
    }
  }
  blocks.place('box',0xb39986,0,-1.65,.32,9,3.24,6.12)
  for(let x=-7;x<=7;x++)for(let z=-4;z<=5;z++)
    blocks.place('box',plaster[(x*x+z*z)%5],x*.6,-.035,z*.6,.59,.07,.59)
  blocks.place('box',0xe0c6a9,0,.143,-2.62,9,.29,.26)
  for(const x of [-4.3,4.3])blocks.place('box',0xe0c6a9,x,.24,0,.2,.48,5.4)
  blocks.bake(w.scene);details.bake(w.scene)
  return districtsLit.map(b=>b.bake(w.scene,true))
}
function rig(w:World,i:number){
  const x=(i-1)*2.21,target=new T.Vector3((i-1)*6.7,3.6,-11.7)
  const frame=new Batch(),sign=new Batch()
  frame.place('shaft',0x293d49,x,.12,0,.72,.24,.72)
  frame.place('shaft',brass,x,.257,0,.64,.041,.64)
  frame.place('shaft',0x3c3938,x,.67,0,.094,.8,.094)
  for(let j=0;j<20;j++){
    const a=2*Math.PI*j/20
    frame.place('box',brass,x+.78*Math.sin(a),.018,.78*Math.cos(a),.026,.028,j%5===0?.28:.12,0,a)
  }
  frame.place('shaft',0x345055,target.x,.34,target.z,.76,5.28,.76)
  frame.place('shaft',0xf3dbb7,target.x,2.81,target.z,.89,.23,.89)
  frame.place('shaft',0x263344,target.x,3.6,target.z,.89,.18,.89,Math.PI*.5)
  sign.place('hoop',tones[i],target.x,3.6,target.z+.14,.83,.83,.83)
  for(let j=0;j<=i;j++)sign.place('box',tones[i],target.x+(j-i*.5)*.24,3.6,target.z+.13,.103,.75,.09)
  for(let j=0;j<=i;j++)sign.place('box',0xfff0cc,x+(j-i*.5)*.123,.133,.724,.045,.147,.044)
  frame.bake(w.scene,false,16);sign.bake(w.scene,true,12)
  const pivot=group(w.scene,x,1.09,0)
  mesh(pivot,new T.CylinderGeometry(.74,.67,.118,32),standard(brass,.55,.31)).rotation.x=Math.PI*.5
  const face=mesh(pivot,new T.CircleGeometry(.65,32),standard(0xffe6bc,.38,.16),0,0,.064)
  const gild=mesh(pivot,new T.TorusGeometry(.678,.026,7,36),standard(brass,.51,.28),0,0,.07)
  const beam=mesh(w.scene,new T.CylinderGeometry(.047,.112,1,8),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }))
  const halo=mesh(w.scene,new T.TorusGeometry(.79,.019,6,40),new T.MeshBasicMaterial({color:tones[i]}),target.x,3.6,target.z+.136)
  return {pivot,face,gild,beam,halo,target}
}

export const create:Factory=(w,raw)=>{
  const [title,instructions,send,wrong,ending]=phrases(w.lang??(w.it?'it':'en'))
  const choices=history(raw?.v===1?raw.light:[],lightOptions)
  const aim=[0,0,1]
  const sound=score(w,13),sea=seaSky(w,false)
  const {sun,fill}=lightRig(w,0xffecd4,0x716773,0xffd382)
  const lights=roofs(w),rigs=districts.map(i=>rig(w,i))
  let charge=-1,decision=0,end=0,announced=false,done=false,clock=0
  let levels=light(choices),winner=priority(choices)
  const up=new T.Vector3(0,1,0),ray=new T.Vector3()
  const message=()=>{
    if(choices.length===4||charge>=0){w.actions=undefined;return}
    const round=choices.length
    w.actions=active(round).map(i=>({
      label:symbols('↻ '+numeral[i]+' → '+numeral[aim[i]]),
      run:()=>{
        if(charge>=0||choices.length!==round)return
        aim[i]=(aim[i]+1)%3
        sound.cue(aim[i],.8);message()
      }
    }))
  }
  const finish=()=>{
    w.cinematic=true;w.actions=undefined
    w.hud(title,numeral[winner]+'  ✧')
  }
  message()
  if(choices.length===4){balcony(w,[0,1.15,0],8.3,5.8,3.15);finish()}
  else {w.cinematic=false;w.say(instructions,4.2)}
  return {
    tick(f){
      if(done)return
      clock+=f.dt
      const round=choices.length
      if(round<4){
        balcony(w,[0,1.15,0],8.3,5.8,3.15)
        const n=needs[round],options=lightOptions(choices)
        const pairs=symbols(numeral[n]+' + '+options.map(i=>numeral[i]).join(' / '))
        const status=symbols(districts.map(i=>numeral[i]+' '+levels[i]+'/2').join('   '))
        w.hud((round+1)+'/4  ☀ '+pairs,status,charge>=0?'☀ …':send)
        if(f.pressed&&charge<0){
          const k=routed(choices,aim)
          if(k===undefined){w.say(wrong+'  '+pairs,2.5);w.sound('click')}
          else{charge=0;decision=k;w.actions=undefined;sound.cue(k)}
        }
        if(charge>=0&&(charge+=f.dt)>.98){
          choices.push(decision);levels=light(choices);winner=priority(choices)
          w.checkpoint({v:1,light:choices.slice(),...(choices.length===4?{trace:{district:winner}}:{})})
          w.sound('chime',(decision-1)*.52);charge=-1;message()
          if(choices.length===4)finish()
        }
      }else{
        // Wait for a live frame, including a resume at the last checkpoint.
        if(!announced){
          announced=true
          if(w.line)w.line('echo.current',4.8)
          else w.say(ending,4.8)
        }
        end+=f.dt
        const e=w.reduced?1:smooth(end/4.7)
        w.camera.position.set((winner-1)*e*4.7,4.3+1.55*e,w.pos.z*(1-e)+1.4*e)
        w.camera.lookAt((winner-1)*6.7*e,1.15+1.23*e,-11.7*e)
        if(f.skip||end>=6){done=true;w.done();return}
      }
      const phase=(Math.min(3,round)+(charge>=0?smooth(charge):0))*.25
      const day=(.84+.12*Math.cos(clock*.82))*(1-smooth(end/2.4))
      sun.position.set(-20+40*phase,12+day*13,7)
      sun.intensity=day*2.7+.12;fill.intensity=.68+day*.71
      sea(clock,day,phase-.5,.03+day*.41)
      sound.tick(clock,round)
      for(let i=0;i<3;i++){
        const {pivot,face,gild,beam,halo}=rigs[i]
        const lit=round<4&&i!==shade[round]
        const strength=levels[i],preferred=round===4&&winner===i
        lights[i].color.setScalar(strength===0?0:.32+strength*.185+(preferred?.38:0))
        const s=1+strength*.095+(preferred?.13:0)
        halo.scale.setScalar(s)
        const dest=rigs[aim[i]].target
        const adjust=w.reduced?1:1-Math.exp(-f.dt*8.6)
        pivot.rotation.y+=(Math.atan2(pivot.position.x-dest.x,7)-pivot.rotation.y)*adjust
        pivot.rotation.x+=((lit?-.45:-1.44)-pivot.rotation.x)*adjust
        face.material.emissive.setHex(tones[aim[i]])
        face.material.emissiveIntensity=lit?.55:0
        gild.material.color.setHex(lit?0xf8ce77:0x5a5c60)
        beam.visible=lit
        if(!lit)continue
        ray.subVectors(dest,pivot.position)
        beam.scale.y=ray.length()
        beam.position.lerpVectors(pivot.position,dest,.5)
        beam.quaternion.setFromUnitVectors(up,ray.normalize())
        beam.material.color.setHex(tones[aim[i]])
        beam.material.opacity=charge>=0?.86:.33+(w.reduced?0:.09*Math.sin(clock*2))
      }
    },
    pause:sound.pause,dispose(){w.actions=undefined;sound.dispose()}
  }
}
