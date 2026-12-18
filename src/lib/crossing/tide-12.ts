import type {Factory} from './api'
import {T,craft,group,world,mesh,lamp,material,haze,pi,tau,seed} from './tide-kit'
import {choices,bindery,smooth,mark} from './tide-state'
import {soundscape} from './tide-sound'
import {tideText} from './tide-copy'

type Batch=ReturnType<ReturnType<typeof craft>['batch']>
const gilded=0xffdb86,linen=0xefe3c1,ink=0x33262b,teak=0x643a2f
function letter(b:Batch,x:number,y:number,z:number,isD:boolean,k:number){
 if(!isD){
  for(const d of [-1,1])b.add(gilded,x+d*.134*k,y,z,.073*k,.713*k,.07*k,0,d*.341)
  b.add(gilded,x,y-.08*k,z,.382*k,.056*k,.07*k)
 }else{
  b.add(gilded,x-.18*k,y,z,.071*k,.679*k,.07*k)
  for(let i=0;i<11;i++){
   const a=pi*(i-5)/11
   b.add(gilded,x+(.343*Math.cos(a)-.129)*k,y+.307*k*Math.sin(a),z,.094*k,.12*k,.071*k,0,a)
  }
  for(const d of [-1,1])b.add(gilded,x-.141*k,y+d*.307*k,z,.14*k,.074*k,.07*k)
 }
}

export const create:Factory=(w,raw)=>{
 const {scene,high,camera}=w,{s,choose}=bindery(raw)
 const score=soundscape(w,2),{objects:text,titles}=tideText(w.lang??(w.it?'it':'en'))
 const {sun,eye,hemi}=world(w,0x231924,0x3e313a,.039,0xf2cfad,0x412c42)
 const {unit,batch,rod,globe,keeper}=craft(high)
 const gold=material(0xc39659,.68,.27),ivory=material(linen,.04,.67)
 const red=material(0x653941,.03,.62),spark=lamp(0xffe6a1),dice=seed(1277)
 const lines=[0x752f37,0x283952,0x225050,0x342731,0x824932,0x6a4e48,0x45323b]
 // Shelving follows a continuous helix. The stair winds behind it.
 for(let level=0;level<5;level++){
  const floor=group(scene,0,level*5.2-5.2),shelf=batch(floor)
  for(let i=0;i<19;i++){
   const a=i/19*tau,u=Math.sin(a),v=Math.cos(a)
   const x=u*8,z=v*8
   shelf.add(ink,x*1.04,2.52,z*1.04,2.9,5.25,.25,a)
   shelf.add(teak,x+v*1.28,2.6,z-u*1.28,.116,5.2,.69,a)
   shelf.add(0xb68b58,x*.957+v*1.28,2.6,z*.957-u*1.28,.074,5.17,.085,a)
   for(let j=0;j<6;j++){
    const y=.833*j
    shelf.add(teak,x,y+.09,z,2.64,.121,.77,a)
    const n=high?11:7
    for(let k=0;k<n;k++){
     const l=(k+.5)*2.46/n-1.23,b=.46+.227*dice()
     const px=x+l*v,pz=z-l*u
     shelf.add(lines[Math.floor(dice()*lines.length)],px,y+.16+b/2,pz,2.37/n,b,.612,a)
     if(high||k%2)shelf.add(0xbc9a60,px-.31*u,y+.265,pz-.31*v,2.19/n,.036,.015,a)
    }
   }
   for(let j=0;j<2;j++){
    const t=a+j*pi/19,sx=Math.sin(t),sz=Math.cos(t),y=(i*2+j)*5.2/38
    shelf.add(teak,sx*6.37,y,sz*6.37,1.31,.153,2.3,t)
    shelf.add(0xb38b55,sx*5.31,y+.51,sz*5.31,.061,1.11,.061,t)
    shelf.add(gilded,sx*5.31,y+1.06,sz*5.31,.937,.079,.084,t)
   }
   if(i%3===0){
    shelf.add(gilded,u*6.93,2.38,v*6.93,.066,4.87,.066,a,0,rod)
    shelf.add(0xffe1ad,u*6.93,2.92,v*6.93,.32,.61,.32,a,0,globe,true)
   }
  }
  shelf.finish()
 }
 for(let i=0;i<6;i++)mesh(scene,new T.TorusGeometry(5.2-i*.57,.076,8,66),gold,0,20+i*.46,0).rotation.x=pi/2
 unit(scene,spark,0,22.94,0,5.78,.23,5.78,rod)
 unit(scene,red,0,-4.37,0,17,.39,17,rod)
 const cage=group(scene),stage=batch(cage)
 stage.add(teak,0,-.093,0,5.54,.166,5.54,0,0,rod)
 for(let i=0;i<8;i++){
  const a=pi/8+i*pi/4,x=2.49*Math.sin(a),z=2.49*Math.cos(a)
  stage.add(0x846443,x,2.45,z,.089,5.1,.089,a,0,rod)
  stage.add(gilded,x,.89,z,.21,.17,.21,a,0,rod)
  stage.add(0xdbb676,x,3.54,z,.14,.12,.14,a,0,rod)
 }
 stage.add(teak,0,.945,-.65,2.01,.159,.966)
 stage.add(ink,0,.723,-.65,1.81,.361,.775)
 stage.add(0x214739,0,1.033,-.65,1.892,.024,.848)
 for(const x of [-.78,.78]){
  stage.add(teak,x,.41,-.65,.21,.82,.427)
  stage.add(gilded,x,.928,-.152,.376,.038,.019)
 }
 stage.finish()
 const halo=haze(cage,gilded,0,1.46,-1.23,1.95)
 const tools=[group(cage,0,1.56,-.63),group(cage,0,1.56,-.63),group(cage,0,1.56,-.63)]
 // Letterpress, burnished bone folder, threaded needle.
 const blocks=batch(tools[0])
 for(let i=0;i<3;i++){
  const x=(i-1)*.32
  blocks.add(0x584e4c,x,0,0,.301,.45,.284)
  blocks.add(0xbb8b5a,x,-.144,.14,.237,.03,.042)
  letter(blocks,x,.018,.159,i===1,.42)
 }
 blocks.finish()
 const folder=group(tools[1]);folder.rotation.z=-.49
 const spine=new T.Shape()
 spine.moveTo(-.084,-.358);spine.bezierCurveTo(-.104,-.46,.1,-.46,.102,-.358)
 spine.lineTo(.103,.14);spine.quadraticCurveTo(.091,.31,-.069,.47)
 spine.lineTo(-.084,-.358)
 mesh(folder,new T.ExtrudeGeometry(spine,{depth:.046,bevelThickness:.008,bevelSize:.008,bevelSegments:2}),ivory)
 unit(folder,gold,0,-.27,.054,.106,.017,.012)
 const needle=tools[2];needle.rotation.z=.47
 unit(needle,gold,0,-.056,0,.024,.777,.024,rod)
 mesh(needle,new T.TorusGeometry(.045,.009,7,24),gold,0,.343,0).scale.y=1.6
 const thread=mesh(needle,new T.TubeGeometry(new T.CatmullRomCurve3([
  new T.Vector3(-.69,.019,.13),new T.Vector3(-.428,-.186,.127),new T.Vector3(-.258,.256,.1),
  new T.Vector3(0,.35,0),new T.Vector3(.212,.21,-.055),new T.Vector3(.34,-.42,-.01)]),40,.013,6),red)
 const scraps=Array.from({length:3},(_,i)=>{
  const page=group(cage,(i-1)*.364,1.26,-.254),b=batch(page)
  b.add(0x482832,0,0,0,.35,.406,.047)
  letter(b,0,0,.026,i===1,.49);b.finish()
  return page
 })
 const author=keeper(cage,0,0,-1.76,0x30524f)
 const volume=group(cage,0,1.35,-.65)
 for(const d of [-1,1]){
  const panel=group(volume);panel.rotation.y=d*.39
  unit(panel,red,.35*d,0,0,.721,.772,.095)
  unit(panel,ivory,.35*d,.008,.055,.674,.733,.072)
  const staves=batch(panel)
  for(let k=0;k<8;k++)staves.add(ink,.35*d,.304-k*.082,.096,.419+dice()*.144,.011,.006)
  staves.finish()
 }
 const dust=Array.from({length:high?57:26},()=>({x:dice()*tau,y:dice()*20,r:3+dice()*2.13}))
 const pages=mesh(scene,new T.BoxGeometry(.282,.385,.011),ivory)
 const leaves=new T.InstancedMesh(pages.geometry,ivory,dust.length)
 leaves.frustumCulled=false;scene.add(leaves);pages.removeFromParent()
 let state:'listen'|'choose'|'rise'|'name'='listen',age=0,waiting=-1,finished=false
 let startCount=s.count,above=s.count*5.2,listenUntil=0
 w.cinematic=true
 function hear(){
  w.actions=undefined;waiting=-1;age=0
  state=s.count===3?'name':'listen'
  // Give the actor room to finish before accepting the next answer. Keep
  // the existing reading time for shorter takes and caption-only playback.
  const key='ada.'+(s.count+1)
  listenUntil=Math.max(s.count===3?6.48:5.96,(w.audio?.takeLength?.(key)??0)+.16)
  w.line(key,Math.max(s.count===3?8.2:6.25,listenUntil+.29))
  score.tone(53+s.count*3,1.8,-.25,.045)
 }
 function present(){
  const index=s.count*2+Number(s.tool)
  const answers=choices[index]
  function queue(i:number){if(state==='choose'&&waiting<0)waiting=i}
  state='choose';waiting=-1;age=0
  w.actions=answers.map((value,i)=>({label:text[(s.tool?5:2)+value],run:()=>queue(i)}))
  w.actions.push({label:text[8],run:()=>queue(3)})
 }
 let started=false
 return {tick(f){
  if(!started){started=true;hear()}
  age+=f.dt
  const t=f.time,bob=w.reduced?0:1
  if(state==='listen'&&(age>=listenUntil||f.skip||f.pressed)){
   if(f.skip||f.pressed)w.line('',0)
   present()
  }else if(state==='choose'&&waiting>=0){
   const selected=waiting;waiting=-1
   if(selected===3)hear()
   else{
    const hit=choose(selected)
    if(hit==='miss'){w.say(text[9],1.53);score.tone(37,.84,.12)}
    if(hit==='tool'){w.say('',0);score.tone(65,.77);present()}
    if(hit==='lift'){
     startCount=s.count-1;age=0;state='rise';w.actions=undefined
     w.line('',0);w.checkpoint(mark(12,s.count));score.wind(2.18,-.34,1300);score.tone(69+s.count,2.68)
    }
   }
  }else if(state==='rise'){
   const fwd=w.reduced?1:smooth(age/3.25)
   above=(startCount+fwd)*5.2
   if(fwd>=1||f.skip){above=s.count*5.2;hear()}
  }else if(state==='name'&&!finished&&(age>=Math.max(10.5,listenUntil+.29)||f.skip&&age>6.48)){
   finished=true;w.finishChapter?.();w.done()
  }
  const closing=state==='name',inLift=state==='rise'
  const display=closing?text[10]:inLift?'↑':text[Number(s.tool)]
  w.hud(titles[2]+'   '+s.count+' / 3',display+'    '+(closing?'ADA':'◆'.repeat(s.count)+'◇'.repeat(3-s.count)))
  score.tick(f.dt,s.count)
  cage.position.y=above
  const end=closing?smooth(age/5):0
  for(const [i,n] of tools.entries()){
   n.visible=!inLift&&i===s.count
   n.rotation.y=bob*Math.sin(1.48*t)*.46
   n.position.y=1.69+.055*bob*Math.sin(2*t)
  }
  thread.rotation.y=.126*bob*Math.cos(t*2)
  scraps.forEach((n,i)=>{
   n.visible=i<s.count
   n.position.set((i-1)*(.36+.064*end),1.26+.02*end,-.254+.07*end)
  })
  volume.visible=closing;volume.position.y=1.49+.026*bob*Math.cos(t)
  author.person.visible=closing
  author.person.position.y=.75*end
  author.arms[0].rotation.x=1.03*end
  halo.visible=!closing
  sun.intensity=1.8+end;hemi.intensity=1.66+.6*end
  eye.position.set(.4,above+2.06,1.55)
  for(const [i,q] of dust.entries()){
   const a=q.x+t*.047*bob,y=(q.y+t*.16*bob)%20
   pages.position.set(q.r*Math.sin(a),y,q.r*Math.cos(a))
   pages.rotation.set(.85*Math.sin(a*4+t*.6*bob),a,q.x)
   pages.updateMatrix();leaves.setMatrixAt(i,pages.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
  const tilt=inLift?Math.sin(pi*clamp01(age/3.25))*bob:0
  camera.position.set(0,above+1.82+tilt*.3,camera.aspect<.86?2.36:1.75)
  camera.lookAt(0,above+1.51+1.98*tilt+.23*end,-.71)
 },pause:score.pause,resume:score.resume,dispose(){w.actions=undefined;score.dispose()}}
}
function clamp01(n:number){return Math.max(0,Math.min(1,n))}
