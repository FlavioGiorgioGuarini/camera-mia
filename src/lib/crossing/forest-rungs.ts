import * as T from 'three'
import type {World,Frame} from './api'
import {dreadPCM} from './forest-dread.ts'

type Footing={
 phase:'ground'|'ladder'|'deck'|'bridge';side:-1|1;y:number;velocity:number
 step:number;danger:number;roll:number;grip:number
}
type Joint=[x:number,y:number,z:number,width:number,depth:number,light?:number]
const pi=Math.PI,ease=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),forward=v(0,0,1)
const slate=0x485763,leather=0x35414a,edge=0x222933,hide=0x625246,thread=0xc3ac78,cloth=0x26303b

// Sections are in millimetres. Match the driving gloves and join stitches,
// panels and guards into a single buffer per articulated segment.
function pattern(high:boolean){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[]
 function sew(colour:number,rings:Joint[],wide=false,n=high?12:8){
  const rgb=new T.Color(colour),first=positions.length/3
  const path=rings.map(([x,y,z])=>v(x,y,z)),u=wide?v(0,1,0):v(1,0,0)
  for(let i=0;i<rings.length;i++){
   const [,,,a,b,light=1]=rings[i]
   const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
   u.addScaledVector(axis,-u.dot(axis)).normalize()
   const w=v().crossVectors(axis,u)
   for(let j=0;j<n;j++){
    const angle=j*pi*2/n
    const p=path[i].clone().addScaledVector(u,a*Math.cos(angle)).addScaledVector(w,b*Math.sin(angle))
    positions.push(.001*p.x,.001*p.y,.001*p.z)
    const ambient=light*(.95+.05*Math.sin(i*37+j*17))
    colors.push(rgb.r*ambient,rgb.g*ambient,rgb.b*ambient)
    const k=first+i*n+j,h=first+i*n+(j+1)%n
    if(i>0)indices.push(k-n,h-n,k,h-n,h,k)
    if(j>0&&j<n-1){
     if(!i)indices.push(first,h,k)
     if(i===rings.length-1)indices.push(k-j,k,h)
    }
   }
  }
 }
 function close(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 return {sew,close}
}
function glove(high:boolean){
 const palm=pattern(high),digits=pattern(high)
 palm.sew(leather,[
  [0,-65,83,29,21,.58],[2,-56,70,34,22],[2,-48,59,39,23],[0,-31,47,44,21],
  [0,-9,41,46,16],[0,9,38,44,15],[0,17,34,38,9]
 ])
 palm.sew(edge,[[-1,-56,91,16,2],[-1,-40,78,32,4],[-1,-17,60,37,5],[0,-3,56,35,3]])
 palm.sew(hide,[[0,-46,85,27,1],[0,-41,84,31,3],[0,-34,77,32,2]])
 for(const x of [-21,0,21])palm.sew(slate,[[x,-35,77,4,1],[x,-20,66,8,2],[x,-7,59,8,1]])
 // Opposed thumb crosses beneath the bar. Each finger curls over its top.
 palm.sew(leather,[[-20,-44,55,18,16],[-36,-37,38,17,16],[-49,-30,22,14,13],
  [-53,-34,6,12,11],[-53,-35,-7,12,11],[-48,-30,-17,10,9],[-46,-26,-22,5,4]],true)
 for(let i=0;i<4;i++){
  const x=-32+21.4*i,r=[10.9,11.3,10.6,9.3][i],d=[0,3,1,-7][i]
  digits.sew(leather,[
   [x,-4,40,r,10],[x,10,37,r,11],[x,22,30,r,11],[x,30,17,r,10],[x,33,2,r,10],
   [x,30,-12,r,10],[x,21,-24,r,9],[x,8,-31,r*.91,9],[x,-4-d,-31,r*.85,8],
   [x,-12-d,-27,r*.74,7,.8],[x,-15-d,-24,r*.4,4,.65]
  ])
  digits.sew(slate,[[x,0,49,r*.62,1],[x,13,48,r*.92,4],[x,24,40,r*.85,3],[x,32,29,r*.57,1]])
  if(high)for(const j of [-1,1])for(let n=0;n<3;n++){
   const y=2+n*5
   digits.sew(thread,[[x+j*5.9,y,51.58,.51,.5],[x+j*5.9,y+3,51.7,.51,.5]],false,5)
  }
 }
 const fingers=digits.close().translate(0,-.005,-.038)
 return {palm:palm.close(),fingers}
}
function segment(high:boolean,leg:boolean,cuff:boolean){
 const {sew,close}=pattern(high),r=leg?1.44:1
 const rings:Joint[]=cuff?[
  [0,0,-13,28,21,.62],[0,0,-5,36,32],[0,0,4,37,30],[0,0,12,33,31,.6],
  [0,0,18,39,32],[0,0,25,37,31,.67],[1,1,39,44,38],[1,-1,50,52,43],
  [-2,1,62,43,41,.63],[1,0,74,46,43],[0,2,114,52,47],[0,1,138,53,48],[0,0,155,48,44,.68],
  [0,0,172,54,49],[0,0,229,57,51],[0,0,258,58,50],[0,0,277,49,47,.75],[0,0,306,55,50],[0,0,320,43,39]
 ]:[
  [0,0,-19,36,34],[0,0,-5,51,48],[0,0,14,58,54],[0,0,34,53,51,.7],[0,0,53,57,56],
  [0,0,125,62,60],[0,0,171,66,63],[0,0,193,63,59,.66],[0,0,235,65,66],[0,0,280,69,67],[0,0,318,64,61]
 ]
 for(const a of rings){a[3]*=r;a[4]*=r}
 sew(leg?cloth:edge,rings,false,high?18:10)
 if(cuff&&!leg){
  sew(hide,[[0,0,-5,36,32],[0,0,1,37.5,32],[0,0,6,37,32]])
  sew(thread,[[0,0,1,37.8,32.4],[0,0,2.4,37.8,32.4]])
 }
 if(!cuff&&leg)sew(edge,[[0,0,4,85,80],[0,0,22,87,82],[0,0,57,86,79]])
 return close()
}
function boot(high:boolean){
 const {sew,close}=pattern(high)
 sew(edge,[[0,12,-166,17,8],[0,14,-158,42,12],[0,14,-132,54,14],[0,14,-80,56,14],[0,14,0,46,14],[0,14,94,44,14],[0,14,108,33,12]])
 sew(leather,[[0,31,-162,28,9],[0,40,-148,47,23],[0,46,-111,53,30],[0,56,-47,48,39],[0,68,17,48,52],[0,73,71,43,59],[0,60,99,36,44]])
 sew(edge,[[0,78,-88,28,7],[0,91,-47,30,6],[0,125,14,33,6]])
 for(let i=0;i<5;i++){
  const z=-84+i*17,y=86+6*i
  sew(hide,[[-27,y,z,2.8,3],[0,y+3,z+6,3,3],[28,y+1,z+11,3,3]],true,6)
 }
 return close()
}

// A limb plants on every other rung. Opposite swing windows never overlap.
// Driving this from height makes a stop or reversal continuous.
export function rungReach(y:number,index:number,arm:boolean){
 const d=(y+(arm?1.44:.065)-.34)/.41
 const rung=2*Math.floor((d-index)/2)+index
 const phase=ease(d-rung,.56,1.44)
 const level=(j:number)=>clamp(.34+j*.41,0,14.69)
 return {y:mix(level(rung),level(rung+2),phase),swing:Math.sin(pi*phase),
  release:Math.min(d-rung-.5,1.5-(d-rung))}
}

type Strike='metal'|'wood'|'below'|'breath'|'whisper'
export function rungPCM(id:Strike,noise:Float32Array){
 if(id==='breath'||id==='whisper')return dreadPCM(id,noise)
 const rate=24000,n=id==='below'?36500:id==='metal'?15360:21700
 const data=new Float32Array(n)
 let phase=0,low=0,peak=.02
 for(let i=0;i<n;i++){
  const t=i/rate,k=i/n,x=noise[i%noise.length]
  low+=.032*(x-low)
  let value:number
  if(id==='metal'){
   // An initial leather tap excites several non-harmonic modes in the tube.
   value=(x*.48+low)*Math.exp(-t*79)+Math.sin(2*pi*271*t)*.46*Math.exp(-t*10)
     +Math.sin(2*pi*796*t)*.15*Math.exp(-t*7)+Math.sin(2*pi*1513*t)*.09*Math.exp(-t*13)
     +Math.sin(2*pi*136*t)*.36*Math.exp(-t*28)
  }else if(id==='wood'){
   phase+=2*pi*(135+188*Math.sin(pi*k)**2+low*26)/rate
   const catchPoint=.3+.7*Math.cos(phase*.047)**4
   value=low*Math.exp(-t*6)+.25*Math.sin(t*82*pi)*Math.exp(-t*14)
    +Math.sin(pi*k)**2*catchPoint*(.085*Math.sin(phase)+.035*Math.sin(phase*2.35)+.051*x)
  }else{
   phase+=2*pi*(36+59*Math.exp(-t*3)+8*Math.sin(7*t))/rate
   value=(Math.sin(phase)*.24+Math.sin(phase*1.72)*.11+low*.78)*Math.sin(pi*k)**.72
  }
  data[i]=value*ease(i,0,96)*(1-ease(k,.79,1))
  peak=Math.max(peak,Math.abs(data[i]))
 }
 for(let i=0;i<n;i++)data[i]*=.8/peak
 data[n-1]=0
 return data
}

function soundDeck(w:World){
 if(!w.audio)return
 const {ctx,noise,fx}=w.audio,clips=new Map<Strike,AudioBuffer>()
 const active=new Set<{source:AudioBufferSourceNode;gain:GainNode;pan:StereoPannerNode|PannerNode}>()
 function play(name:Strike,gainValue:number,side:number,speed:number,below=false){
  if(active.size>=9)return
  let clip=clips.get(name)
  if(!clip){
   const data=rungPCM(name,noise.getChannelData(0))
   clip=ctx.createBuffer(1,data.length,24000);clip.getChannelData(0).set(data)
   clips.set(name,clip)
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  const pan=below&&w.high&&typeof ctx.createPanner==='function'?ctx.createPanner():ctx.createStereoPanner()
  if('pan' in pan)pan.pan.value=clamp(side,-1,1)
  else{
   pan.panningModel='HRTF';pan.rolloffFactor=0
   pan.positionX.value=side;pan.positionY.value=-.95;pan.positionZ.value=-.34
  }
  const note={source,gain,pan}
  active.add(note)
  gain.gain.value=gainValue*(w.mild||w.reduced?.56:1)
  source.playbackRate.value=speed;source.buffer=clip
  source.connect(gain);gain.connect(pan);pan.connect(fx)
  source.onended=()=>{
   active.delete(note);source.disconnect();gain.disconnect();pan.disconnect()
  }
  source.start()
 }
 function silence(){
  for(const {source,gain,pan} of active){
   source.onended=null;source.stop();source.disconnect();gain.disconnect();pan.disconnect()
  }
  active.clear()
 }
 return {play,silence,dispose(){silence();clips.clear()}}
}

function build(w:World){
 const root=new T.Group()
 root.name='Silos';root.visible=false;w.scene.add(root)
 const high=w.high,{palm,fingers}=glove(high)
 const cuff=segment(high,false,true),arm=segment(high,false,false)
 const lower=segment(high,true,true),leg=segment(high,true,false),sole=boot(high)
 const material=new T.MeshPhongMaterial({vertexColors:true,shininess:15,specular:0x39464d,emissive:0x080a0d})
 function mesh(g:T.BufferGeometry,parent:T.Object3D=root){
  const node=new T.Mesh(g,material);parent.add(node);return node
 }
 const body=[-1,1].map(side=>{
  const hand=mesh(palm),curl=mesh(fingers,hand)
  hand.scale.x=side;curl.position.set(0,.005,.038)
  return {side,hand,curl,wrist:mesh(cuff),sleeve:mesh(arm),shoe:mesh(sole),shin:mesh(lower),thigh:mesh(leg)}
 })
 function dispose(){
  root.removeFromParent()
  for(const g of [cuff,arm,lower,leg,sole,palm,fingers])g.dispose()
  material.dispose()
 }
 return {root,body,dispose}
}

export function forestRungs(w:World,sample?:(x:number)=>{y:number;z:number;roll:number}){
 const audio=soundDeck(w)
 let rig:ReturnType<typeof build>|undefined
 let prev:Footing['phase']='ground',disposed=false
 let prevY=0,lastBoard=0,lastStep=0,wait=0,breath=.46,creak=.26,call=.8,beat=0
 const axis=v(),bend=v(),joint=v(),from=v(),to=v(),torso=v()
 function place(mesh:T.Mesh,start:T.Vector3,end:T.Vector3){
  mesh.position.copy(start);axis.subVectors(end,start)
  const length=axis.length()
  if(length>.0001)mesh.quaternion.setFromUnitVectors(forward,axis.multiplyScalar(1/length))
  mesh.scale.z=length/.32
 }
 function chain(outer:T.Mesh,inner:T.Mesh,length:number,side:number,knee=false){
  // Symmetric two-bone solution. The bend pole keeps elbows outwards
  // and knees to the front even when looking over the shoulder.
  axis.subVectors(to,from)
  const half=axis.length()*.5
  axis.normalize()
  if(knee)bend.set(.34*side,0,-1)
  else bend.set(.76*side,-1,.16)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  joint.lerpVectors(from,to,.5).addScaledVector(bend,Math.sqrt(Math.max(0,length*length-half*half)))
  place(outer,to,joint);place(inner,joint,from)
 }
 function silence(hold=false){
  if(!hold){
   prev='ground'
   if(rig)rig.root.visible=false
  }
  audio?.silence()
 }
 function dispose(){
  if(disposed)return
  silence();audio?.dispose();rig?.dispose();disposed=true
 }
 function update(f:Frame,s:Footing){
  if(disposed)return
  const ladder=s.phase==='ladder'
  if((!ladder&&s.phase!=='bridge')||w.hp<=0||w.cinematic){
   if(prev!=='ground')silence()
   return
  }
  rig??=build(w)
  const {root,body}=rig
  const moving=Math.abs(s.velocity)>.025
  const turn=s.side*.71,travel=-s.side,dx=w.pos.x-(20+s.side*4.2),dz=w.pos.z+35
  const a=ladder?turn:-travel*pi/2
  // Looking over the side tucks the near shoulder out of the sightline.
  // Keep the wrist anchored on the rope throughout the turn.
  const across=ladder?0:Math.sin(a-w.yaw)*ease(-w.pitch,.14,.62)
  root.visible=true;root.rotation.y=a
  if(ladder)root.position.set(20+s.side*4.2+Math.sin(a)*2.56,0,-35+Math.cos(a)*2.56)
  else root.position.set(w.pos.x,0,-35)
  torso.set(ladder?dx*Math.cos(a)-dz*Math.sin(a):travel*dz,s.y,ladder?dx*Math.sin(a)+dz*Math.cos(a)-2.56:0)
  // Avoid stretching the wrists across the initial approach to the ladder.
  if(ladder&&Math.abs(torso.x)>.47||ladder&&torso.z>.77)root.visible=false
  const edgeStep=ease(s.y,14.16,14.92)
  const deck=15,rope=1.02,plank=3.34/14
  const board=Math.floor((w.pos.x-18.33)/plank)
  const phaseShift=(s.y+1.44-.34)/.41
  const handStep=Math.floor(phaseShift+.56)
  if(prev!==s.phase){
   wait=.1;breath=.36;creak=.19;call=.74
   lastBoard=board;lastStep=handStep;prevY=s.y
  }
  wait-=f.dt
  if(ladder&&Math.abs(prevY-s.y)>.0001&&handStep!==lastStep&&wait<=0&&s.y<13.9){
   const up=s.y>prevY,side=(Math.abs(handStep)%2?1:-1)*(up?1:-1)
   audio?.play('metal',.205,side*.54,.94+.061*side+.012*Math.sin(beat))
   beat++;wait=.125
  }
  if(moving){
   breath-=f.dt*(1+Math.min(1,Math.abs(s.velocity))*.28)
   if(breath<=0){
    audio?.play('breath',ladder?.097:.074,0,.99+.083*s.danger)
    breath=2.25-.36*s.danger
   }
  }
  if(!ladder){
   creak-=f.dt;call-=f.dt
   if((board!==lastBoard&&wait<=0)||creak<0){
    audio?.play('wood',.138+.042*s.danger,travel*.27*Math.sin(board*1.37),.84+.19*Math.cos(board*1.89))
    creak=1.73;wait=.21
   }
   if(call<=0){
    const lateral=clamp(-Math.sin(w.yaw)*.62+Math.sin(beat)*.22,-.86,.86)
    audio?.play('below',.126+.058*s.danger,lateral,.91,true)
    if(!w.mild&&!w.reduced)audio?.play('whisper',.104,-lateral,.84,true)
    call=4.8;beat++
   }
  }
  prev=s.phase;prevY=s.y;lastStep=handStep;lastBoard=board
  for(let i=0;i<2;i++){
   const {side,hand,curl,wrist,sleeve,shoe,shin,thigh}=body[i]
   const reach=rungReach(s.y,i,true),foot=rungReach(s.y,i,false)
   if(ladder){
    // Unhook before drawing the wrist away. The thumb clears the lower
    // edge while the fingertips pass over the 42 mm steel tube.
    const arc=w.reduced?.015:.05,transfer=phaseShift-34.5-i
    if(transfer<0){
     hand.position.set(side*.196,reach.y,.088*ease(reach.release,.025,.18)+arc*reach.swing)
     hand.rotation.set(0,0,0)
     curl.rotation.x=1.1*ease(reach.release,0,.108)
    }else{
     // Keep one grip until the opposite hand reaches its square rail.
     // Rest on the near corner, then let go before overextending the elbow.
     const turn=ease(transfer,.17,.81),plant=ease(transfer,.81,1)
     const exit=ease(s.y,13.875+i*.01,14.25+i*.01)
     const away=.088*ease(transfer,.025,.18)+arc*Math.sin(pi*turn)
     const z=mix(away,.029,plant)
     hand.position.set(side*mix(.196,.329,turn),mix(mix(14.28+i*.41,14.85,turn),s.y+1.08,exit),
      mix(z,torso.z-.32,exit))
     hand.rotation.set(0,0,-side*turn*pi*.5)
     curl.rotation.x=mix(1.1*ease(transfer,0,.108),.96,plant)+.14*exit
    }
    shoe.position.set(side*.13,foot.y+.021, .1+.186*foot.swing)
    if(s.y>14.16){
     shoe.position.y=mix(shoe.position.y,deck,edgeStep)+.09*Math.sin(pi*edgeStep)
     shoe.position.z=mix(shoe.position.z,torso.z,edgeStep)
    }
    shoe.rotation.set(foot.swing*.22,0,0)
   }else{
    const along=clamp(w.pos.x+travel*.24,18.33,21.67)
    const rail=sample?.(along)??{y:s.y,z:-35,roll:s.roll}
    const lateral=side*travel*.58,cos=Math.cos(rail.roll),sin=Math.sin(rail.roll)
    const railHeight=rail.y+rope*cos-lateral*sin
    const railX=travel*(rail.z+35+rope*sin+lateral*cos)
    const grip=clamp(s.grip,0,1)*(1-ease(Math.abs(torso.x-railX),.63,.8))
    const bob=w.reduced?0:.026*Math.sin(pi*s.step+pi*i)
    hand.position.set(mix(torso.x+side*.37,railX,grip),mix(s.y+1.16+bob,railHeight,grip),mix(-.38,travel*(w.pos.x-along),grip))
    hand.rotation.set(0,-side*pi/2,side*(1-grip)*.24)
    curl.rotation.x=.97*(1-grip)
    const offset=Math.sin(pi*(s.step+i))
    const step=.164*Math.cos(pi*(s.step+i)),support=sample?.(w.pos.x-travel*step)
    const sole=support?support.y-(w.pos.z+side*travel*.108-support.z)*Math.sin(support.roll):s.y
    shoe.position.set(torso.x+side*.108,sole+Math.max(0,offset)*.073,step)
    shoe.rotation.set(0,0,-s.roll*travel)
   }
   const tuck=Math.max(0,side*across)
   from.set(torso.x+side*(.196-.042*tuck),s.y+1.411-.082*tuck,torso.z+.056-.15*tuck)
   to.set(0,-.063,.083).applyQuaternion(hand.quaternion).add(hand.position)
   chain(wrist,sleeve,.342,side)
   from.set(torso.x+side*.115,s.y+.917,torso.z+.004)
   to.set(0,.118,.035).applyQuaternion(shoe.quaternion).add(shoe.position)
   chain(shin,thigh,.46,side,true)
  }
 }
 return {update,silence,dispose}
}
