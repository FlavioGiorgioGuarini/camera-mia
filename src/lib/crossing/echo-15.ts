import * as T from 'three'
import type {Factory,World} from './api'
import {Batch,balcony,group,lightRig,mesh,seaSky,standard} from './echo-art.ts'
import {choirOptions,districts,gesture,history,holds,smooth} from './echo-logic.ts'
import {meter,numeral,phrases,symbols} from './echo-copy.ts'
import {score} from './echo-sound.ts'

const amber=0xffd883,sea=0x5de9e2
const coats=[0xa74556,0x346683,0x6a587f]
const skins=[0xb27355,0xecc19d,0x7d4739]
const hair=[0x302029,0x503225,0x222334]
function bowl(w:World){
  const blocks=new Batch(),lamps=new Batch()
  const stones=[0xc3aa98,0xe1c9a2,0xd1ae8d,0xbca99a]
  blocks.place('shaft',0xab947d,0,-1.47,1,7.18,2.9,7.18)
  for(let j=0;j<5;j++)lamps.place('hoop',0xffdbac,0,.013,1,1.53+j*.88,1.53+j*.88,.46,Math.PI*.5)
  for(let row=0;row<8;row++){
    const r=7.65+row*.88
    for(let i=-22;i<=22;i++){
      const a=i*.092,x=r*Math.sin(a),z=1-r*Math.cos(a)
      const color=stones[(i*i+row)%4]
      blocks.place('box',color,x,-1.38+row*.205,z,r*.094,3.35+row*.41,.96,0,-a)
      if((i+row*2)%7===0)lamps.place('box',amber,x,.32+row*.41,z,r*.062,.023,.24,0,-a)
      if(row===7&&i%3===0){
        const h=4.5+Math.cos(i)*1.58
        blocks.place('shaft',color,x,3.1+h*.5,z,.38,h,.38)
        for(let j=0;j<3;j++)blocks.place('shaft',stones[j],x,3.06+h+j*.12,z,.43+j*.046,.14,.43+j*.046)
        lamps.place('shaft',sea,x,h+3.26,z,.55,.051,.55)
      }
    }
  }
  // The audience behind the conductor shares its three portraits with the masks.
  const crowd=new Batch()
  for(let j=0;j<3;j++)for(let i=-5;i<=5;i++){
    const style=(i+1+j+12)%3
    const x=i*.76,z=15+j*.9,y=.39*j
    blocks.place('box',0x6b5753,x,y-.22,z,.79,.51,.92)
    blocks.place('cone',coats[style],x,y+.6,z,.31,1.2,.22)
    crowd.place('orb',skins[style],x,y+1.32,z,.171,.22,.15)
    crowd.place('orb',hair[style],x,y+1.44,z+.03,.178,.14,.15)
    for(const s of [-1,1])crowd.place('orb',0x29212b,x+s*.065,y+1.34,z-.141,.019,.016,.009)
    crowd.place('orb',amber,x-.166,y+1.27,z-.016,.016,.022,.015)
  }
  crowd.bake(w.scene);blocks.bake(w.scene,false,24);lamps.bake(w.scene,true,16)
}
function portrait(root:T.Object3D,i:number){
  const b=new Batch(),c=skins[i],style=hair[i]
  b.place('orb',c,0,0,0,.713,.916,.624)
  b.place('orb',style,0,.486,-.132,.737,.574,.63)
  for(let j=0;j<6+i*2;j++){
    const a=2*Math.PI*j/(6+i*2)
    b.place('orb',style,.59*Math.sin(a),.58+.135*Math.cos(a),.39*Math.cos(a),.175,.201+i*.036,.18)
  }
  for(const s of [-1,1]){
    b.place('orb',0xffefd8,.274*s,.067,.577,.152,.062,.047)
    b.place('orb',0x29212b,.276*s,.061,.612,.059,.067,.039)
    b.rod(style,[.147*s,.21,.597],[.422*s,.228-i*.023,.491],.028)
    b.place('orb',c,.706*s,0,0,.068,.158,.095)
    if(i===1)b.place('hoop',style,.263*s,.05,.67,.226,.194,.226)
  }
  b.place('orb',amber,-.691,-.193,.067,.067,.091,.064)
  b.place('cone',c,0,-.076,.614,.112,.341,.11)
  b.place('orb',0x72393f,0,-.366,.552,.183,.042,.037)
  b.bake(root,true,14)
}
function section(w:World,i:number){
  const x=(i-1)*3.46,g=group(w.scene,x,0,-1.5)
  const people=new Batch(),sashes=new Batch(),heads=group(g)
  const row=group(g),count=w.high?9:5,b=new Batch()
  for(let j=0;j<count;j++){
    const back=j>=5?1:0,s=j-5*back
    const u=(s-(back?1.5:2))*.622,h=1.28+.21*Math.sin((j+1)*(i+1))
    const z=.134*u*u-.87*back,y=back*.49,skin=skins[(j+i)%3]
    if(back)people.place('box',0x817871,u,y*.5,z,.631,y,.91)
    people.place('cone',coats[i],u,h*.46+y,z,.278,h*.93,.24)
    people.place('orb',coats[i],u,h*.85+y,z,.244,.193,.15)
    for(const k of [-1,1]){
      sashes.rod(0xe4cba3,[u+k*.14,h*.936+y,z+.125],[u,h*.656+y,z+.2],.026)
      sashes.rod(coats[i],[u+k*.213,h*.87+y,z],[u+k*.127,h*.61+y,z+.23],.063)
      sashes.place('orb',skin,u+k*.121,h*.605+y,z+.237,.061,.072,.062)
    }
    const a=(i+j)%3
    b.place('orb',skin,u,y+h+.083,z,.161,.204,.156)
    b.place('orb',hair[a],u,y+h+.185,z-.041,.175,.149,.153)
    b.place('orb',0x371f25,u,y+h-.012,z+.144,.038,.036,.027)
  }
  b.bake(heads)
  people.bake(g);sashes.bake(row)
  const shrine=group(g,0,3.47,-.74)
  const enamel=standard(0xb2c9d2,.6,.23)
  mesh(shrine,new T.SphereGeometry(1,28,20),enamel).scale.set(.847,1.1,.259)
  const filigree=new Batch()
  for(let j=0;j<48;j++){
    const a=Math.PI*2*j/48
    filigree.place('box',j%3===0?amber:0x907453,Math.sin(a),1.26*Math.cos(a),0,.041,j%6===0?.34:.122,.042,0,0,-a)
  }
  for(let j=0;j<=i;j++)filigree.place('box',0xffdf9c,(j-i*.5)*.136,-.811,.267,.058,.203,.052)
  filigree.bake(shrine,true)
  const ring=mesh(shrine,new T.TorusGeometry(1,.036,7,56),new T.MeshBasicMaterial({color:amber}),0,0,.084)
  ring.scale.set(.91,1.17,.85)
  const pulse=mesh(shrine,new T.TorusGeometry(1,.035,7,48),new T.MeshBasicMaterial({color:sea}),0,0,.355)
  const hollow=group(shrine)
  for(const s of [-1,1]){
    mesh(hollow,new T.SphereGeometry(1,14,9),standard(0x172334),s*.325,.146,.245).scale.set(.192,.082,.043)
  }
  mesh(hollow,new T.ConeGeometry(.108,.403,5),enamel,0,-.051,.275)
  mesh(hollow,new T.SphereGeometry(1,12,8),standard(0x172334),0,-.4,.251).scale.set(.077,.116,.033)
  const reflection=group(shrine,0,0,.301)
  // Bas-relief instead of a second camera or screen readback on every frame.
  portrait(reflection,i)
  return (time:number,progress:number,yieldNow:boolean,n:number,ending:number)=>{
    const chosen=progress>=0,breath=chosen?Math.min(progress,1):0
    const reveal=smooth((ending-i*.19)/1.14)
    hollow.visible=reveal<.4;reflection.visible=reveal>0
    reflection.scale.set(.924*reveal,.97*reveal,.16)
    pulse.visible=chosen
    pulse.scale.set(.068+.84*breath,.086+1.085*breath,.9)
    pulse.material.color.setHex(yieldNow?0xffffff:sea)
    ring.material.color.setHex(yieldNow?0xffffff:chosen||n===2?sea:n===1?amber:0xa99e9a)
    enamel.emissive.setHex(0x5495a1);enamel.emissiveIntensity=.08+.46*breath+.28*reveal
    row.position.y=.12*breath
    heads.position.y=.052*breath
    if(!w.reduced){
      shrine.position.y=3.47+.042*Math.sin(time*1.25+i)
      shrine.rotation.y=.083*Math.sin(time*.7+i)
      row.rotation.z=.022*Math.sin(time*2.7+i)
    }
  }
}
export const create:Factory=(w,raw)=>{
  const [title,choose,listen,yieldNow,retry,ending]=phrases(w.lang??(w.it?'it':'en')).slice(14)
  const sound=score(w,15),sky=seaSky(w,true)
  const {sun}=lightRig(w,0xd5e4ff,0x806064,0xffdbad)
  bowl(w)
  const voices=districts.map(i=>section(w,i))
  const historySoFar=history(raw?.v===1?raw.choir:[],choirOptions)
  let selected=-1,age=0,clock=0,misses=0,ready=false,announced=false,done=false
  const raised=group(w.scene,0,.49,1.48)
  const baton=mesh(raised,new T.CylinderGeometry(.019,.046,1.35,8),new T.MeshBasicMaterial({color:amber}),0,.63,0)
  mesh(raised,new T.SphereGeometry(.068,10,8),baton.material,0,1.31,0)
  const options=()=>{
    age=0;selected=-1;ready=false
    const turn=historySoFar.length
    if(turn===6){
      w.cinematic=true;w.actions=undefined;w.hud(title,'✧')
      for(const i of districts)sound.cue(i,4.7)
      return
    }
    w.cinematic=false
    w.actions=choirOptions(historySoFar).map(i=>({
      label:symbols(numeral[i]+'  '+(historySoFar.includes(i)?'●○':'○○')),
      run:()=>{
        if(turn!==historySoFar.length||selected>=0)return
        selected=i;age=0;ready=false;w.actions=undefined
        sound.cue(i,holds[turn]);w.say('',0)
      }
    }))
  }
  options()
  if(!w.cinematic)w.say(title,2.8)
  return {
    tick(f){
      if(done)return
      clock+=f.dt;age+=f.dt
      const turn=historySoFar.length,final=turn===6
      const g=gesture(turn,age,misses,w.mild||w.reduced)
      sound.tick(clock,turn);sky(clock,.12,-.36,.24)
      sun.intensity=2.1+(final?smooth(age/2)*.94:0)
      if(final){
        if(!announced){
          announced=true
          if(w.line)w.line('echo.masks',5.3)
          else w.say(ending,5.3)
        }
        const e=w.reduced?1:smooth(age/3.5)
        w.camera.position.set(0,2.42+e*.91,Math.max(7.5,5.6/(Math.tan(w.camera.fov*Math.PI/360)*w.camera.aspect))-e*1.2)
        w.camera.lookAt(0,2.52+e*.7,-2.14)
        if(f.skip||age>6.7){done=true;w.done();return}
      }else{
        balcony(w,[0,2.13,-1.6],11.32,8.35,.49)
        if(selected<0){
          w.hud(choose,turn+'/6','♪')
          if(f.pressed)w.actions?.[0]?.run()
        }else{
          w.hud(g.release?yieldNow:listen,numeral[selected]+'  '+meter(g.p),g.release?yieldNow:'♪')
          if(g.release&&!ready){ready=true;w.sound('pulse',(selected-1)*.52)}
          if(g.late){
            misses++;age=0;ready=false
            w.say(retry,1.32);sound.cue(selected,holds[turn])
          }else if(f.pressed){
            if(!g.release)w.say(retry,1.15)
            else{
              historySoFar.push(selected);misses=0
              w.checkpoint({v:1,choir:historySoFar.slice(),...(historySoFar.length===6?{trace:{choir:selected}}:{})})
              w.sound('chime',(selected-1)*.55);options()
            }
          }
        }
      }
      raised.visible=!final&&selected>=0
      raised.rotation.z=(1-selected)*.51+(w.reduced?0:.18*Math.sin(g.p*Math.PI*2))
      baton.material.color.setHex(g.release?sea:amber)
      voices.forEach((v,i)=>v(clock,selected===i?g.p:-1,i===selected&&g.release,historySoFar.filter(j=>i===j).length,final?age:0))
    },
    pause:sound.pause,dispose(){w.actions=undefined;sound.dispose()}
  }
}
