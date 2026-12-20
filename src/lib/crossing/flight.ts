import {award,unlock} from '../awards-game'
import * as T from 'three'
import {attach,block,dice,harbour,haze,lamp,piece,TAU,V} from './flight-world'
import {cast} from './flight-cast'
import {aircraft} from './flight-craft'
import {phrases} from './flight-text'
import {course,storm} from './flight-encore'
import {encore} from './encore'
import type {Factory} from './api'

const {smoothstep,damp,clamp}=T.MathUtils
// The lane is measured in world space at the plane's centre, not by comparing key presses.
const arrows:Record<string,[number,number]>={'←':[-1,0],'→':[1,0],'↖':[-1,1],'↗':[1,1],'↘':[1,-1],'↙':[-1,-1]}
const itinerary=['→←↗↙→','↖↘↗←↙↘','←↗↖↘↙→↗']
const descent=[3.78,3.37,2.96]
const lateral=8.72,vertical=4.25,altitude=11.6
function breach(root:T.Group){
  const rig=block(root)
  const vars={time:{value:0},safe:{value:0},weight:{value:1}}
  const shader=new T.ShaderMaterial({
    uniforms:vars,depthWrite:false,transparent:true,side:T.DoubleSide,
    vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
    uniform float time,safe,weight;
    void main(){
      float r=length(p),a=atan(p.y,p.x);
      float ripples=sin(a*14.+r*5.+time*2.)*cos(a*5.-r*17.);
      float fringe=exp(-19.*abs(1.-r+.028*ripples));
      float veins=pow(max(0.,cos(17.*r+2.6*ripples-time*3.)),6.);
      float tear=pow(max(0.,cos(a*21.+time*.5+r*.29)),26.);
      float outside=smoothstep(.991,1.061,r)*(1.-smoothstep(3.,7.,r));
      vec3 color=mix(vec3(.02,.39,.61),vec3(.08,.98,.85),safe)*fringe;
      color+=outside*vec3(.63,.08,.008)*(.24+.54*veins+.61*tear);
      gl_FragColor=vec4(color,weight*min(.98,fringe+.49*outside));
      #include <colorspace_fragment>
    }`
  })
  const field=piece(rig,new T.PlaneGeometry(16,16),shader)
  field.renderOrder=1
  const edge=lamp(0x49e1ff)
  const marker=piece(rig,new T.TorusGeometry(1,.018,6,64),edge)
  const fragments=attach(rig,new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({color:0x452a29,emissive:0x511209}),84))
  fragments.frustumCulled=false
  const rand=dice(881),matrix=new T.Object3D()
  let lastClock=-1
  const pieces=Array.from({length:fragments.count},()=>[rand()*TAU,1.21+rand()**1.68*3.91,.042+rand()*.16])
  function draw(clock:number,x:number,y:number,z:number,rx:number,ry:number,locked:boolean,intensity:number){
    rig.visible=true
    rig.position.set(x,y,z);rig.scale.set(rx,ry,1)
    vars.time.value=clock;vars.safe.value=locked?1:0;vars.weight.value=intensity
    edge.color.setHex(locked?0x47ffe2:0x54c5ff)
    // Even in stopped time the pilot can steer into or out of the ring.
    // Only the local debris transforms are frozen.
    if(lastClock===clock)return
    lastClock=clock
    for(const [i,[a,d,r]] of pieces.entries()){
      const u=a+clock*.12
      matrix.position.set(Math.cos(u)*d,Math.sin(u)*d,1.26*Math.sin(u*4.))
      matrix.scale.set(r*.35,r,r*4.8)
      matrix.rotation.set(clock*.46,clock*.14,u)
      matrix.updateMatrix()
      fragments.setMatrixAt(i,matrix.matrix)
    }
    fragments.instanceMatrix.needsUpdate=true
  }
  return {rig,draw}
}

export const create:Factory=(w,resume)=>{
  const t=phrases(w.lang,w.it)
  const map=haze(),world=block(w.scene)
  const plane=aircraft(world,map,w),boss=block(world),pedestal=new T.Group(),gate=breach(world)
  const city=harbour(w.scene,w.high,map,pedestal,w),jet=plane.root,c=w.camera
  const actors=cast(w,boss,pedestal,map)
  const repeat=(w.cycle??0)>0
  const waves=repeat?storm(w,world,boss):undefined
  // Phase 3 is always the orbital exit. An old NG+ save made before these
  // encounters cannot jump from the apparent victory straight to the ending.
  const saved=Number.isInteger(resume?.phase)&&resume.phase>=0&&resume.phase<=(repeat?6:3)?resume.phase:0
  const stage=repeat&&saved===3&&resume?.encore!==true?4:saved
  const sector=(p:number)=>p>=4?p-1:p===3&&repeat?6:p
  let phase=stage,segment=0,age=0,clock=0,distance=sector(stage)*407
  let hidden:ReturnType<typeof course>|undefined,score:ReturnType<typeof encore>|undefined
  let reveal=0,announced=false
  let x=0,y=0,bank=0,vx=0,vy=0,freeze=false,ready=false,ended=false,called=false
  let warning=false,flightTime=0,glance=0,flare=0,missed=false
  const aim=V(),forward=V()
  const pitch0=c.fov
  const flame=attach(world,new T.PointLight(0xff4b19,0,46),0,15,0)
  const stick=w.touch?w.ui?.querySelector<HTMLElement>('.cr-left'):null
  function clearCue(){
    if(!stick)return
    delete stick.dataset.ring
    stick.style.removeProperty('--bearing')
  }
  function start(next:number){
    score?.dispose();score=undefined
    phase=next;segment=age=flightTime=0
    hidden=next>=4?course(w,next-4):undefined
    announced=false;reveal=0
    waves?.set(next-4)
    if(repeat)actors.soundtrack(!hidden)
    warning=freeze=ready=false
    gate.rig.visible=false
    w.cinematic=true;w.driving=next!==3
    called=false
    if(hidden||next===3){clearCue();w.sound(next===3?'rush':'chime')}
    if(next!==stage)w.checkpoint(repeat&&next===3?{phase:3,encore:true}:{phase:next})
  }
  start(stage)
  function call(){
    if(!called&&age>=(phase===0?.34:.12)){
      called=true
      actors.roar(phase%2===1)
    }
  }
  function frame(dt:number,z:number,orbit:number,distort:number,final:number){
    const small=c.aspect<.95
    const scale=small?.78:1
    const strength=w.reduced?0:1
    const cameraY=altitude+4.16+y*.59+orbit*21.6
    const offset=small?20.2:15.74
    const near=distort*2.35
    c.position.set(x*.77,cameraY,z+offset+near)
    c.lookAt(aim.set(x*.44+orbit*4.8,cameraY+1.26+.54*y+3*orbit,z-34))
    c.rotateZ(-.055*bank*strength)
    jet.position.set(x,altitude+y+orbit*21.64+final*4.55,z-final*41)
    jet.scale.setScalar((small?.93:1.04)*(1-final*.97))
    jet.rotation.set(vy*.21+orbit*.27,-vx*.14,-bank*(w.reduced?.14:.57))
    plane.jet(clock,glance+orbit)
    const progress=phase>=3?2:Math.min(2,Math.max(0,phase-1+smoothstep(flightTime,0,3.66)))
    const beat=age/(hidden?.span??descent[phase]??1)
    const reach=phase===3?Math.max(0,1-orbit):smoothstep(beat,.13,.56)*(1-smoothstep(beat,.7,.98))
    // The dinosaur is grounded at its feet, with the snout half a body
    // length ahead of the hips. Keep the nose behind the navigable ring.
    const jump=phase===3?0:reach*(progress+1)*(w.reduced?2:6)
    const size=(75+progress*16+reach*3)*scale*(hidden?1+.047*(phase-3):1)
    const gap=146+progress*14-jump+orbit*34
    boss.position.set(Math.sin(clock*.41)*5+orbit*5.7,-size*(.32+.045*progress)+orbit*12,z-gap)
    boss.rotation.set(.017*reach,.19*Math.sin(clock*.43+.65),.012*Math.sin(clock*.25))
    boss.scale.setScalar(size*(1-.997*distort))
    boss.visible=distort<.992
    if(hidden)waves?.shape(clock,smoothstep(reveal,1.31,2.52),reach)
    actors.pose(clock)
    flame.position.set(x,altitude+y,z-4)
    flame.intensity=flare*34
    flare=Math.max(0,flare-dt*3)
    glance=Math.max(0,glance-dt*1.73)
    city(z,clock,c.aspect,Math.min(1,.16+progress*.39+orbit*.14),orbit,distort,final)
    w.pos.copy(jet.position)
  }
  function transform(dt:number){
    reveal+=dt
    clock+=dt*(w.reduced?.27:.84)
    x=damp(x,0,3,dt);y=damp(y,0,3,dt)
    vx=vy=0;bank=damp(bank,0,6,dt)
    // Each apparent escape stalls before orbit. The next silhouette forms
    // around the supplied rig, then a short steering cue opens the attack.
    if(!announced&&reveal>=1.31){
      announced=true
      const extra=phase-4
      w.form?.('flight:0',extra)
      w.sound('rush')
      actors.roar(extra!==1)
      if(w.audio)score=encore(w.audio,'flight',0,extra)
    }
    const retreat=smoothstep(reveal,.08,1.21)*(1-smoothstep(reveal,1.34,2.56))
    const rise=retreat*(w.reduced?.027:.198)
    w.hud(announced?hidden!.name:t.orbit,announced?hidden!.path[0]+'   ·   '+t.incoming:'✓')
    frame(dt,-distance,rise,retreat*.98,0)
    score?.tick(false,w.cycle)
  }
  function finish(dt:number,skip:boolean){
    const rise=smoothstep(age,.76,5.63)
    const bend=smoothstep(age,5.49,11.69)
    const end=smoothstep(age,11.16,14.52)
    clock+=dt*(w.reduced?.31:1)
    distance+=dt*14*(1-rise)
    x=damp(x,0,2,dt);y=damp(y,0,2,dt)
    vx=vy=0;bank=damp(bank,0,5,dt)
    w.hud(rise<.92?t.orbit:t.horizon,'')
    if((age>6.04||skip)&&!warning){
      warning=true
      if(!skip)w.sound('rush',-.19)
      if(stage!==3&&w.hp>0)unlock(8)
    }
    frame(dt,-distance,rise,bend,end)
    if(!ended&&(age>14.55||skip)){ended=true;w.done()}
  }
  return {
    ready:actors.ready.then(textures=>{if(textures.length)frame(0,-distance,0,0,0);return textures}),
    resume:actors.resume,pause(){score?.pause();actors.pause()},
    tick(f){
      if(ended||w.hp<=0)return
      const dt=f.dt
      if(hidden&&reveal<2.82){transform(dt);return}
      age+=dt;flightTime+=dt
      if(!hidden)call()
      if(phase===3){finish(dt,f.skip);return}
      const path=hidden?.path??itinerary[phase],symbol=path[segment],[sx,sy]=arrows[symbol]
      const limit=(hidden?.span??descent[phase])+(w.mild?.42:0)
      score?.tick(segment===path.length-1&&age>=limit-.95,w.cycle)
      const u=clamp(age/limit,0,1)
      const tx=sx*lateral,ty=sy*vertical
      const collapse=phase===6?1-.19*smoothstep(u,.24,.93):1
      const radius=(w.mild?6.6:5.38)*collapse,height=(w.mild?3.74:2.96)*collapse
      const input=(v:number)=>Math.abs(v)<.21?0:clamp(v*1.54,-1,1)
      const prevX=x,prevY=y
      const gust=phase===4?sx*(w.mild?1.52:2.83)*Math.sin(Math.PI*u):0
      x=damp(x,input(f.right)*lateral-gust,3.84,dt)
      y=damp(y,input(f.forward)*vertical,4.49,dt)
      vx=(x-prevX)/Math.max(.001,41*dt);vy=(y-prevY)/Math.max(.001,34*dt)
      bank=damp(bank,clamp(.17*input(f.right)+vx,-1,1),12,dt)
      const margin=Math.hypot((tx-x)/radius,(ty-y)/height)
      const active=margin<1
      // An absolute target on the stick. The lock follows the actual plane,
      // including inertia and frozen time, rather than the thumb position.
      if(stick){
        if(!ready)stick.style.setProperty('--bearing',Math.atan2(sx,sy)+'rad')
        const cue=active?'lock':'seek'
        if(stick.dataset.ring!==cue)stick.dataset.ring=cue
      }
      const stop=!hidden&&phase>0&&segment%2===0
      const stopped=stop&&u>=.19&&u<.44
      if(freeze!==stopped){
        freeze=stopped;w.sound(stopped?'pulse':'rush',sx*.49)
      }
      const advance=stop?(u<.19?u:u<.44?.19:u-.25)/.75:phase===4?u*(.39+.61*u):u
      if(!stopped)clock+=dt
      const s=(segment+advance)/path.length
      distance=(sector(phase)+s)*407
      const z=-distance
      const gap=(1-advance)*102
      if(!ready){ready=true;w.sound('click',sx*.75)}
      if(!warning&&u>.65){warning=true;w.sound(active?'chime':'pulse',sx*.61)}
      let note=stopped?t.stopped:active?'✓':t.incoming
      // The missed gate is behind the plane. Show the NEW steering
      // direction until alignment or the next warning, never a U-turn.
      if(missed&&!active&&!stopped&&u<.52)note='×  ·  '+t.incoming
      if(glance>.21)note=t.skim
      if(phase===0&&segment===0&&!active&&u<.55&&!w.touch)note=t.help
      if(hidden){
        const {group}=hidden
        const follow=path.slice(segment+1,segment+group-segment%group)
        if(follow&&!active)note=t.incoming
        if(follow)note+='   ›   '+follow
        waves?.attack(w.reduced?0:clock,u,tx,altitude+ty,z-gap,radius,height,altitude)
      }
      w.hud((hidden?.name??t.phase[phase])+'   '+(segment+1)+' / '+path.length,
        symbol+'   '+Math.max(.1,Math.ceil((limit-age)*10)/10).toFixed(1)+' s   ·   '+note)
      gate.draw(w.reduced?0:clock,tx,altitude+ty,z-gap,radius,height,active,w.mild?.52:.83)
      frame(dt,z,0,0,0)
      if(u===1){
        missed=!active
        if(!active){
          const damage=hidden?(w.mild?118:262+(phase-4)*43):w.mild?143:318+phase*32
          w.hurt(damage);w.sound('impact',sx*.57);flare=1
          if(w.hp<=0)return
        }else if(margin>.68){glance=1;w.sound('rush',sx*.4)}
        else w.sound('click',-sx*.52)
        ready=warning=false
        age=0
        if(++segment===path.length){
          if(repeat&&phase>=2){
            if(phase===6){
              award('flight',3)
              w.victory?.('flight:0')
              start(3)
            }else start(phase===2?4:phase+1)
          }else{
            if(w.hp>0){
              award('flight',phase+1)
              if(phase===2)w.victory?.('flight:0')
            }
            start(phase+1)
          }
        }
      }
    },
    dispose(){score?.dispose();clearCue();actors.dispose();w.driving=w.cinematic=false;c.fov=pitch0}
  }
}
