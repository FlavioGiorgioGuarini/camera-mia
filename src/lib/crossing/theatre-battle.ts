import {recital} from './recitals'
import * as T from 'three'
import {ascension,reversalShot} from './ascension'
import {encore} from './encore'
import {beast} from './theatre-beasts'
import {battleSound} from './theatre-battle-sound'
import {evacuation} from './theatre-evac'
import {waterfront} from './theatre-shore'
import {proclamation,reversal,rewindLength} from './theatre-reversal'
import {meridian} from './theatre-meridian'
import {trial} from './theatre-trial'
import {omens} from './theatre-omens'
import {release} from './scene-release'
import type {World,Frame} from './api'

const cues:Record<string,string[]>={
 it:['Schiva','Colpisci','Spara','Evacuazione','Riprova','Bari è salva'],
 en:['Dodge','Strike','Fire','Evacuate','Retry','Bari is safe'],
 fr:['Esquiver','Frapper','Tirer','Évacuation','Réessayer','Bari est sauvée'],
 es:['Esquiva','Ataca','Dispara','Evacuación','Reintentar','Bari está a salvo'],
 'pt-BR':['Desvie','Ataque','Atire','Evacuação','Repetir','Bari está a salvo'],
 ja:['回避','斬る','発射','避難','再挑戦','バーリを救った'],
 'zh-Hans':['闪避','挥剑','发射','疏散','重试','巴里得救了'],
 ko:['회피','공격','발사','대피','재도전','바리를 구했다'],
 ar:['تفادَ','اضرب','أطلق','إخلاء','أعد المحاولة','باري بأمان'],
 he:['התחמק','תקוף','ירה','פינוי','נסה שוב','בארי בטוחה'],
 sw:['Kwepa','Piga','Fyatua','Uokoaji','Rudia','Bari iko salama'],
 pl:['Unik','Uderz','Strzel','Ewakuacja','Ponów','Bari ocalone'],
 ru:['Уклон','Удар','Огонь','Эвакуация','Повтор','Бари спасён'],
 uk:['Ухил','Удар','Вогонь','Евакуація','Повтор','Барі врятовано']
}
const names=['Asterion','Gryps','Umbra','Mantis','Cernunnos','Scorpius','Draco','Abisso · 400 m']
const hues=[0xff713b,0x65eaff,0xb387ff,0xb9f361,0x85baff,0xff3861,0xffaf45,0x40ccff]
const pi=Math.PI,sat=(x:number)=>Math.max(0,Math.min(1,x))
export function duel(w:World,id:number,initialPhase=0,savePhase?:(phase:number)=>void){
 const final=id===7,{camera:c,ui,scene}=w,far=c.far,background=scene.background
 const [dodge,cut,shoot,evacuate,again,victory]=cues[w.lang??'en']??cues.en
 const sound=battleSound(w,id),game=trial(id,w.cycle??0,w.reduced,sound.fx,initialPhase)
 const group=new T.Group(),monster=beast(id,w.high),hue=hues[id]
 const anatomy=ascension(monster.chest,'theatre',id,w.cycle,w.high,w.reduced)
 const ledger='theatre:'+id
 let known=-1,awarded=false,overture:ReturnType<typeof encore>|undefined
 scene.add(group);group.add(monster.root)
 const intro=final?evacuation(w,w.high):null,coast=final?waterfront(w):null
 if(intro&&coast){
  group.add(intro.root,coast.root)
  scene.background=new T.Color(0x724d56)
  c.far=1850;c.updateProjectionMatrix()
 }
 const arena=new T.Group()
 group.add(arena)
 const seal=w.cycle?omens(id,hue,w.high,w.reduced||!!w.mild,w.cycle):undefined
 if(seal)(final?group:arena).add(seal.mesh)
 arena.position.set(0,.15,-10)
 const lamp=new T.PointLight(hue,25,11)
 lamp.position.set(-1.4,2.4,2.7);arena.add(lamp)
 const glow=new T.MeshBasicMaterial({color:hue,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
 const ring=new T.Mesh(new T.RingGeometry(1.91,1.96,80),glow)
 ring.rotation.x=-pi/2;arena.add(ring)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),glow,72),tmp=new T.Object3D()
 arena.add(sparks)
 const weapon=new T.Group()
 if(!final){
  group.add(weapon)
  const blade=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color:0xb4dedf,metalness:.65,roughness:.22,emissive:0x264c63,flatShading:true}))
  blade.scale.set(.047,.6,.018);blade.position.y=.48
  const brass=new T.MeshStandardMaterial({color:0xe9a638,metalness:.45,roughness:.37})
  const hilt=new T.Mesh(new T.BoxGeometry(.37,.038,.057),brass)
  const grip=new T.Mesh(new T.CylinderGeometry(.032,.026,.29,10),brass)
  grip.position.y=-.16
  const ruby=new T.Mesh(new T.OctahedronGeometry(.048),glow);ruby.position.z=.036
  weapon.add(grip,hilt,blade,ruby)
 }
 const shade=new T.Color(0x9e6d65),sky=new T.Color(0x162843)
 const flash=new T.Mesh(new T.SphereGeometry(1,32,16),new T.MeshBasicMaterial({color:0xffe6a2,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
 flash.position.set(113,64,-478);group.add(flash)
 const plume=final?new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1,flatShading:true}),96):null
 if(plume){plume.visible=false;plume.frustumCulled=false;group.add(plume)}
 const panel=document.createElement('section')
 panel.className='ix-bout';panel.dir='ltr'
 panel.innerHTML='<header><b></b><small></small><i></i></header><aside><span></span><strong role="status"></strong><em></em><i></i></aside>'
 ui?.append(panel)
 const title=panel.querySelector('b')!,phase=panel.querySelector('small')!,health=panel.querySelector('header i')! as HTMLElement
 const hearts=panel.querySelector('em')!,signal=panel.querySelector('strong')!,bar=panel.querySelector('aside i')! as HTMLElement
 title.textContent=names[id]
 let age=final&&game.frame.phase>0?4:0,input:number|undefined,key='',side=0,previous=0,lastStroke=-1
 const move=(d:number)=>()=>{input=d}
 w.actions=[{label:'◀ '+dodge,run:move(-1)},{label:final?shoot:cut,run:move(0)},{label:dodge+' ▶',run:move(1)}]
 w.hud('');w.cinematic=true
 if(ui)ui.dataset.warden=String(id+1)
 // Stream the actor during the fight. Never wait for a download on the cut.
 const encounter=final?reversal(w):undefined,storm=final?meridian(w,group):undefined
 let scored=false
 if(encounter){encounter.root.visible=false;group.add(encounter.root)}
 let reset:ReturnType<typeof reversal>|undefined,rewind=0
 function tick(f:Frame){
  const dt=Math.min(.12,f.mediaDt??f.dt)
  if(reset&&intro){
   // The music can advance faster than a software renderer. Keep mouth,
   // hands and camera on the score, with a fallback for muted/suspended tabs.
   const filmTime=storm?storm.play(6+rewind+dt)-6:rewind+dt
   const musicTime=w.audio?.rewindTime?.()
   rewind=Math.max(filmTime,musicTime===undefined?0:musicTime+proclamation)
   if(!scored&&rewind>=proclamation){scored=true;w.music('made-in-heaven')}
   if(rewind>rewindLength||f.skip&&rewind>1.8)return true
   const speaking=rewind>=proclamation&&rewind<proclamation+1.79
   panel.hidden=!speaking
   reset.root.visible=rewind<rewindLength-4
   if(reset.root.visible)reset.tick(rewind)
   else{
    scene.background=shade
    intro.root.visible=true;intro.tick(rewindLength-rewind)
   }
   return false
  }
  previous=age;age+=dt
  const done=game.advance(dt,input??(f.pageTurns?Math.sign(f.pageTurns):f.pressed?0:undefined))
  input=undefined
  const a=game.frame,{step,u}=a
  const arrival=step==='arrival',strike=step==='strike',wind=step==='wind',recoil=step==='recoil'
  const end=step==='fall',silent=step==='hush'
  if(a.phase!==known){
   const initial=known<0
   known=a.phase
   if(a.extra){
    title.textContent=recital(ledger,a.extra-1)
    phase.hidden=true
    overture?.dispose()
    overture=w.audio&&encore(w.audio,'theatre',id,a.extra-1)
    w.form?.(ledger,a.extra-1)
   }
   if(!initial)savePhase?.(a.phase)
  }
  // Give every movement its own cadence, including the two transitions.
  overture?.tick(end||recoil&&!a.life,w.cycle)
  const event=step==='evolve'&&a.extra&&!a.retry?reversalShot(id,a.extra,u,w.reduced):undefined
  const fall=end?sat(u*(final?2.45:1)):silent?T.MathUtils.smoothstep(u,0,.817):event?.body??0
  const wanted=wind?a.side:0,sideKey=wanted<0?'◀':'▶'
  const tag=[step,a.phase,a.chain,a.life,a.hearts,a.shield,a.choice,wanted,age<4].join('/')
  if(tag!==key){
   key=tag
   if(!a.extra)phase.textContent=(a.phase+1)+' / '+a.original
   health.style.transform='scaleX('+a.life/a.max+')'
   hearts.textContent='◆'.repeat(a.hearts)+'◇'.repeat(3-a.hearts)
   panel.classList.toggle('ix-spent',!a.shield)
   signal.textContent=silent?'✦':arrival?final?(age<4?evacuate:'Bari · Lungomare'):names[id]:
    wind?(a.choice===wanted?'✓ ':sideKey+' ')+dodge+(a.extra?' · '+(1+a.chain):''):strike?final?shoot:cut:
    step==='loss'?again:end?(final?victory:'✦'):step==='evolve'?names[id]:a.harm?'◇':'✦'
   if(ui){ui.dataset.beat=step;ui.dataset.need=String(wanted);ui.dataset.form=String(a.phase+1)}
   if(ui&&a.extra){
    if(wind)ui.dataset.stroke=String(a.chain)
    else delete ui.dataset.stroke
   }
  }
  bar.style.transform='scaleX('+(1-u)+')'
  sound.tick(age,.33+a.phase*.08+.32*(1-a.life/a.max),!a.extra&&!silent)
  const stroke=a.extra&&wind?a.chain:-1
  if(stroke>=0&&stroke!==lastStroke)sound.warning(-a.side,a.gesture)
  lastStroke=stroke
  if(previous===0)sound.fx('roar')
  const recoilHit=recoil&&!a.harm
  const fire=final&&recoilHit?1-u:0
  const hit=recoilHit?(final?sat((u-.68)*4):Math.sin(pi*u)):0
  const impact=strike?sat(1-u*3):recoil&&a.harm?1-u:wind&&a.chain?sat(1-u*4):0
  const power=wind?u:0
  side=T.MathUtils.damp(side,a.choice,8,dt)
  if(final&&intro&&coast){
   intro.tick(age)
   const driving=age>=4
   monster.root.visible=arena.visible=coast.root.visible=driving
   if(!driving){
    for(const cue of [1.57,2.22,2.89])if(previous<cue&&age>=cue)sound.fx('hurt')
    return false
   }
   const progress=Math.min(2,a.phase)
   const rise=step==='evolve'?Math.sin(pi*u):0
   const burst=end?sat((u-.32)*2.1):0
   if(scene.background instanceof T.Color)scene.background.lerpColors(shade,sky,.18+progress*.27).lerp(new T.Color(0xffe0b5),burst*(1-burst)*(w.reduced?1:3.3))
   coast.tick(age-4,progress,side,fire,(age-4)/2.55,fall)
   monster.root.scale.setScalar(400/3.3)
   monster.root.position.set(113,-78+progress*12+rise*32-90*fall,-478)
   monster.root.rotation.set(0,-.22+(event?.pan??0),event?.roll??0)
   if(event)monster.root.position.y+=event.lift*56
   arena.position.set(113,162+12*progress-120*fall,-413)
   arena.scale.setScalar(32+rise*11)
   if(plume&&burst>0){
    plume.visible=true
    const ember=new T.Color(),flame=new T.Color(0xffb741),ash=new T.Color(0x513b44)
    for(let i=0;i<plume.count;i++){
     const top=i<70,a=i*2.39
     const r=top?Math.sqrt(i/70)*233:28+Math.sin(a*3)*11
     const height=top?257-i*1.11:9*(i-70)
     tmp.position.set(113+Math.sin(a)*r*burst,12+height*burst,-478+Math.cos(a)*r*burst)
     tmp.scale.setScalar((top?58:38)*(1+.34*Math.sin(7*a))*burst)
     tmp.rotation.set(a,burst*a*.32,0);tmp.updateMatrix()
     plume.setMatrixAt(i,tmp.matrix)
     plume.setColorAt(i,ember.lerpColors(flame,ash,sat(burst*1.18+Math.cos(a)*.32)))
    }
    plume.instanceMatrix.needsUpdate=true
    plume.instanceColor!.needsUpdate=true
   }
   flash.scale.setScalar(1+900*burst)
   flash.material.opacity=(w.reduced||w.mild?.08:.36)*Math.sin(pi*burst)
   if(end&&storm)storm.fall(storm.play(a.clock))
   if(rise&&!w.reduced)c.rotateX(.21*rise)
  }else{
   const frameSize=a.extra?1+.088*(event?.growth??a.extra):1
   const dist=Math.max(5.3,2.69/Math.tan(c.fov*pi/360)/c.aspect)*frameSize
   const close=!w.reduced&&arrival?1-u:0
   monster.root.position.set(0,.13+(event?.lift??0),-10+impact*1.13+(event?.lunge??0))
   monster.root.rotation.set(0,event?.pan??0,event?.roll??0)
   monster.root.scale.setScalar(1+.055*a.phase)
   c.position.set(side*(w.reduced?.3:1.04)+close*(id%2?1:-1)*1.8,1.62+close,-10+dist-close*2)
   if(event){c.position.x+=event.pan*2.7;c.position.y+=event.tilt*1.6}
   c.lookAt(0,1.78+close*.65+(event?.growth??a.extra)*.081,-10)
   weapon.position.set(Math.min(.54,c.aspect*.48)-.56*hit,-.48+.18*hit,-.88).applyQuaternion(c.quaternion).add(c.position)
   weapon.quaternion.copy(c.quaternion);weapon.rotateX(-.79-hit*.5);weapon.rotateZ(-.07+hit*1.4-side*.4)
  }
  monster.pose(age,power,impact,hit,fall,-a.side)
  seal?.tick(a,monster.chest)
  anatomy.tick(age,event?.growth??a.extra,power,impact,hit,fall,-a.side)
  lamp.intensity=17+15*power+44*hit+31*(event?.spill??0)
  glow.color.setHex(strike?0x89ffcf:wind&&a.choice!==wanted?0xff563e:hue)
  glow.opacity=.36+.5*(strike?1:power)
  for(let i=0;i<72;i++){
   const angle=i*pi/36+age*(w.reduced?0:.32),k=(i*.618+age*.68)%1
   const r=(i%3?1.88:1.45)*(1+hit*.72)
   tmp.position.set(Math.sin(angle)*r,.03+k*k*(.24+power*2+hit*3),Math.cos(angle)*r)
   tmp.scale.set(.019,.12+k*.14,.028);tmp.rotation.set(.38,angle,.55);tmp.updateMatrix()
   sparks.setMatrixAt(i,tmp.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
  if(done&&!awarded){awarded=true;w.victory?.(ledger)}
  if(done&&coast&&encounter){
   sound.pause()
   reset=encounter
   if(plume)plume.visible=false
   monster.root.visible=arena.visible=coast.root.visible=flash.visible=false
   storm?.hide()
   if(ui)ui.dataset.beat='rewind'
   panel.hidden=true;signal.textContent='Made in Heaven'
   w.actions=undefined
   return false
  }
  return done
 }
 return {tick,pause(){sound.pause();storm?.pause();overture?.pause()},dispose(){
  if(reset)w.music('')
  anatomy.dispose();overture?.dispose();sound.dispose();panel.remove();coast?.dispose();storm?.dispose();encounter?.dispose();release(group)
  scene.background=background;c.far=far;c.updateProjectionMatrix()
  if(ui){delete ui.dataset.warden;delete ui.dataset.beat;delete ui.dataset.need;delete ui.dataset.form;delete ui.dataset.stroke}
  w.actions=undefined;w.cinematic=false
 }}
}
