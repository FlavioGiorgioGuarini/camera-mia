import type {Factory} from './api'
import {T,group,place,lamp,material,world,craft,haze,mesh,pi,tau,seed} from './tide-kit'
import {calls,crossing,clamp,smooth,gateDistance,lanes,mark} from './tide-state'
import {soundscape} from './tide-sound'
import {tideText} from './tide-copy'

// Reflections of the lamps run along the water. Three interfering wave fronts
// displace the geometry while faster capillary waves break the highlights.
function canal(root:T.Scene,high:boolean){
 const uniforms={t:{value:0},hull:{value:new T.Vector2()},bell:{value:new T.Vector3()}}
 const water=mesh(root,new T.PlaneGeometry(34,220,high?85:35,high?450:190).rotateX(-pi/2),
  new T.ShaderMaterial({uniforms,vertexShader:`
   uniform float t;
   uniform vec2 hull;
   varying vec3 surface;
   void main(){
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;
    float d=distance(hull,p.xz);
    p.y+=.045*sin(p.x*1.1+p.z*.66+t*1.6)+.033*sin(p.z*1.8-t*1.52)+.03*cos(p.x*2.7+t*.96);
    p.y+=.074*sin(5.*d-3.1*t)*exp(-.39*d);
    surface=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`
   varying vec3 surface;
   uniform float t;
   uniform vec2 hull;
   uniform vec3 bell;
   void main(){
    vec2 a=surface.xz;
    float v=.08*sin(a.x*3.1+a.y*5.7+t)+.071*cos(a.y*10.-t*1.8)+.052*sin(a.x*19.+a.y*12.+t);
    vec3 n=normalize(vec3(v+.04*sin(a.x*9.),1.,.08*cos(a.y*2.-t)+v));
    vec3 r=reflect(normalize(surface-cameraPosition),n);
    float edge=pow(1.-clamp(dot(n,normalize(cameraPosition-surface)),.0,1.),3.);
    vec3 color=mix(vec3(.006,.064,.071),vec3(.034,.18,.204),edge);
    color+=pow(max(.0,dot(r,normalize(vec3(-.25,.17,-1.)))),25.)*vec3(.08,.33,.32);
    float lamp=abs(mod(a.x+v*7.+3.2,6.4)-3.2);
    color+=vec3(.37,.17,.041)*exp(-lamp*2.15)*(.56+.44*cos(a.y*5.+v*38.+t));
    float echo=abs(a.x-bell.x+v*4.);
    color+=vec3(.1,.77,.53)*bell.z*exp(-echo*1.72-.11*abs(a.y-bell.y));
    float d=distance(surface,cameraPosition);
    color+=vec3(.34,.69,.68)*exp(-16.*abs(distance(hull,a)-1.12-.25*sin(a.x*4.+t)));
    gl_FragColor=vec4(mix(color,vec3(.017,.062,.088),smoothstep(8.,45.,d)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}),0,0,-80)
 water.name='Lungomare'
 return uniforms
}
export const create:Factory=(w,raw)=>{
 const {scene,camera,high}=w
 const {water:text,titles}=tideText(w.lang??(w.it?'it':'en'))
 const {s,step,gate}=crossing(raw),score=soundscape(w,0),dice=seed(1734)
 const {eye,hemi,sun}=world(w,0x0b263e,0x193e4b,.043,0x91d9f9,0x354968)
 sun.intensity=1.1
 const {unit,batch,rod,globe,cube,keeper}=craft(high)
 const waves=canal(scene,high)
 const stone=0x9c9081,gold=0xf5c371,light=0xffecb2,slate=0x31535f
 const patina=0x385d58,brass=material(0xc89150,.62,.34),lampGreen=lamp(0x9cffe2)
 const arch=new T.TorusGeometry(2.77,.16,6,high?32:17,pi)
 function arcade(i:number){
  const root=group(scene,0,0,-gateDistance(i)),b=batch(root)
  for(const x of [-9.6,-3.2,3.2,9.6]){
   b.add(stone,x,1.56,0,.96,4.45,1.62)
   for(let j=0;j<=5;j++)b.add(j%2?0xb5aa94:0x938776,x,.57*j+.27,0,1.04,.533,1.69)
   for(const y of [.35,3.23,3.48])b.add(0xdac6a0,x,y,0,1.31,.153,1.94)
  }
  b.add(stone,0,6.95,0,22,1.25,2.1)
  b.add(0xd6c6ab,0,6.41,0,22,.17,2.39)
  for(let k=0;k<16;k++)b.add(patina,-10+k*1.33,7.56,0,.75,.9,1.87)
  // Ocular tracery under the inverted bell tower.
  b.add(0x91786c,0,11.3,0,5.7,7.4,4.95)
  b.add(0x2d4d55,0,10.48,2.49,4.1,.19,4.1,0,0,rod,false,pi/2)
  for(let k=0;k<16;k++){
   const a=tau*k/16
   b.add(0xf2d295,Math.cos(a),10.48+Math.sin(a),2.6,.1,2.06,.08,0,a-pi/2)
   b.add(gold,1.7*Math.cos(a+.18),10.48+1.7*Math.sin(a+.18),2.6,.16,.16,.12,0,0,globe,true)
  }
  const slots=lanes.map((x,j)=>{
   for(let k=0;k<=14;k++){
    const a=pi*(k+.5)/15
    b.add(k===7?0xf6d8a8:k%2?0xc0ad8e:0x9e8d75,x+3.03*Math.cos(a),3.4+3.03*Math.sin(a),0,.695,.63,1.83,0,a)
   }
   for(const d of [-1,1])b.add(0xe4cba3,x,3.4,d*.94,1,1,1,d===1?0:pi,0,arch)
   const leaf=group(root,x,0,0),bars=batch(leaf)
   for(let n=-5;n<=5;n++){
    const y=3.45+Math.sqrt(7.4-(n*.48)**2)
    bars.add(0x1a292b,n*.48,y/2-.17,0,.094,y+.47,.14)
   }
   for(const y of [.75,1,2.97])bars.add(0x42545b,0,y,0,5.44,.125,.18)
   bars.finish()
   const beacon=group(root,x,3.63,1.16)
   const ring=mesh(beacon,new T.TorusGeometry(.48,.044,6,28),brass)
   const core=unit(beacon,lampGreen,0,0,.03,.398,.398,.37,globe)
   const halo=haze(beacon,0x80ffc9,0,0,.23,3.4)
   const reply=mesh(root,new T.RingGeometry(.72,.79,40).rotateX(-pi/2),lampGreen,x,.13,1)
   return {leaf,ring,core,halo,reply,x,j}
  })
  b.finish()
  return {root,slots}
 }
 const gates=calls.map((_,i)=>arcade(i))
 // Inverted waterfront houses. Balconies, doors, shutters and balconies'
 // shadow bands are local to a block so far streets can be culled together.
 const streets=Array.from({length:10},(_,i)=>{
  const root=group(scene,0,0,5-18*i),b=batch(root)
  for(const d of [-1,1])for(const offset of [0,-9]){
   const h=7+dice()*3,shade=[0xc9a577,0xc3c1ab,0x8e6060,0x648080][Math.floor(dice()*4)]
   b.add(shade,d*13.39,h*.5-1,offset,5.73,h+2.6,8.91)
   b.add(0xe4d5ba,d*10.54,.22,offset,.32,.31,8.95)
   b.add(slate,d*10.61,4.04,offset,.36,.19,8.98)
   for(let f=0;f<3;f++)for(let r=0;r<3;r++){
    const z=offset-2.85+r*2.85,y=1.77+f*2.53,on=dice()>.72
    b.add(0x312c35,d*10.46,y,z,.17,1.9,1.67)
    b.add(on?light:0x294952,d*10.37,y,z,.055,1.52,1.3,0,0,cube,on)
    b.add(patina,d*10.31,y,z,.07,.092,1.35)
    b.add(patina,d*10.31,y,z,.07,1.52,.083)
    for(const a of [-1,1])b.add(0x354948,d*10.27,y,z+a*.98,.113,1.62,.354)
    if(r===1||high&&f===1){
     b.add(stone,d*10.03,y+.91,z,.98,.17,2.33)
     for(let q=-4;q<=4;q++)b.add(patina,d*9.63,y+.5,z+q*.244,.046,.83,.045)
     b.add(patina,d*9.63,y+.11,z,.067,.067,2.1)
    }
   }
   b.add(0x75554b,d*12,13,offset,7,5.4,8.96)
   b.add(0xc9bb9a,d*12,10.42,offset,7.3,.24,9)
   for(let k=-1;k<=1;k++)b.add(0x12212d,d*8.46,12.12,offset+k*2.5,.1,2,1.59)
  }
  b.finish();return root
 })
 const boat=group(scene),hull=batch(boat),oars:{pivot:T.Group,d:number}[]=[]
 for(let i=0;i<15;i++){
  const z=(i-7)*.208,r=.83-.53*(Math.abs(z)/1.52)**2
  hull.add(0x542a22,0,.115,z,r*2,.24,.211)
  for(const d of [-1,1]){
   hull.add(0x147573,d*r,.283,z,.136,.419,.233)
   hull.add(0xfbe0a4,d*r,.5,z,.143,.05,.223)
  }
 }
 for(const z of [-.84,.18,1])hull.add(0x946041,0,.404,z,z===1?1.19:1.41,.066,.235)
 hull.add(0xc1894f,0,.61,-1.34,.08,.56,.08)
 hull.add(light,0,.89,-1.34,.19,.24,.19,0,0,globe,true)
 hull.finish()
 for(const d of [-1,1]){
  const pivot=group(boat,d*.82,.456,.08)
  const arm=batch(pivot)
  arm.add(0xbe9364,d*.494,0,0,.058,2.31,.058,0,pi/2,rod)
  arm.add(0x9a6d4a,d*1.438,0,0,.616,.065,.195)
  arm.finish();oars.push({pivot,d})
 }
 haze(boat,gold,0,.91,-1.34,1.14)
 const home=group(scene,6.4,-5,-155),b=batch(home)
 b.add(0xb7a58d,0,-1.95,0,9,4.5,6)
 b.add(0xf1dfbc,0,.12,0,9.27,.23,6.27)
 b.add(0xb38472,-2.61,1.6,-.68,2.94,3.13,3.48)
 b.add(0xeadcbe,-2.61,3.17,-.68,3.34,.19,3.88)
 b.add(0x362535,-2.55,1.38,1.072,1.43,2.39,.14)
 b.add(light,-2.55,1.38,1.157,1.16,2.28,.054,0,0,cube,true)
 for(const x of [-.4,3.97])b.add(0x422f28,x,1.65,-1.62,.073,3,.073)
 b.add(0xcdb19c,1.81,2.88,-1.62,4.44,.028,.021)
 for(let i=0;i<4;i++)b.add(i%2?0x9e4e41:0xf2ead0,.29+i,2.31,-1.62,.77,1.13,.027)
 b.finish()
 const host=keeper(home,.14,.235,2.13,0x944137)
 const torch=haze(home,light,-2.53,1.59,1.31,5)
 // A shoal seeks the active bell, separates around the bow and reforms.
 const swimmers=Array.from({length:high?24:11},()=>({x:dice()*13-6.5,z:-6-dice()*7,v:0,turn:dice()*tau}))
 const flock=place(scene,new T.InstancedMesh(globe,lamp(0x77ccbc),swimmers.length))
 flock.frustumCulled=false
 const fish=new T.Object3D()
 let time=0,ending=0,oldBeat=0,pitch=0,finished=false
 w.cinematic=true;w.driving=true
 return {tick(f){
  const dt=f.dt,t=time+=dt,bob=w.reduced?0:1
  const result=step(dt,f.right,f.forward,f.pressed,w.mild||w.reduced)
  if(result?.passed){w.checkpoint(mark(10,s.count));score.tone(65,2.5);score.wind(.89)}
  if(result?.bump)score.tone(35,.65,0,.083)
  if(result?.reply!==undefined&&result.reply>=0){
   score.tone([55,62,69][result.reply],s.pulse===5?2.36:.88,(result.reply-1)*.86,.096)
   score.wind(.29,(result.reply-1)*.62,1550)
  }else if(f.pressed&&s.pulse===0)score.tone(43,1.7)
  const done=s.count===5
  const j=s.pulse>0?calls[s.count][s.pulse-1]:1
  const active=lanes[j],z=-s.z
  const wave=clamp(s.age/( w.mild||w.reduced?.85:.68),0,1)
  const ready=s.pulse===5
  for(const [i,g] of gates.entries()){
   g.root.visible=i>=s.count-1&&i<=s.count+1
   if(!g.root.visible)continue
   for(const slot of g.slots){
    const show=i===s.count&&s.pulse>0&&slot.j===j
    slot.leaf.position.y=i<s.count&&calls[i][4]===slot.j?7.2:show&&ready?7.2*smooth(s.opened):0
    slot.halo.visible=slot.core.visible=show
    slot.ring.material=show?lampGreen:brass
    slot.halo.scale.setScalar(w.reduced?2.4:2.7+Math.sin(4*t)*.46)
    slot.reply.visible=show&&(!ready||s.age<.64)
    slot.reply.position.z=1.6+(z-g.root.position.z-1.6)*(w.reduced?0:wave)
    slot.reply.scale.setScalar(1+1.55*(w.reduced?.5:wave))
   }
  }
  streets.forEach((g,i)=>g.visible=Math.abs(g.position.z-z+10)<48)
  pitch+=dt*Math.min(1,Math.hypot(s.vz,s.vx)*.41)*5.12
  if(pitch>oldBeat+tau){oldBeat=pitch;score.wind(.93,Math.sin(t),950)}
  for(const {d,pivot} of oars){
   pivot.rotation.z=d*(-.218-.152*Math.cos(pitch))
   pivot.rotation.y=d*.39*Math.sin(pitch)
  }
  boat.position.set(s.x,bob*.043*Math.sin(t*1.4),z)
  boat.rotation.set(.027*bob*Math.cos(t*2),-.044*s.vx,-.021*bob*Math.sin(1.7*t)-.011*s.vx)
  waves.t.value=t*(w.reduced?.12:1)
  waves.hull.value.set(s.x,z)
  waves.bell.value.set(active,-gate(),s.pulse>0?1:0)
  swimmers.forEach((q,i)=>{
   const dx=q.x-s.x,dz=q.z-z,dist=Math.hypot(dx,dz)
   const avoid=dist<2.9?Math.sign(dx)*6:0
   q.v+=((active+Math.sin(q.turn+t)*2.1-q.x)*.85+avoid-q.v)*dt*2
   q.x=clamp(q.x+q.v*dt,-8.7,8.7)
   q.z+=dt*((z-6+3*Math.sin(q.turn+t*.57)-q.z)*1.44+avoid*.18)
   fish.position.set(q.x,.104+.035*Math.sin(t*2+q.turn),q.z)
   fish.scale.set(.075,.035,.28)
   fish.rotation.y=-.23*q.v+.19*Math.sin(8*t+i)
   fish.updateMatrix();flock.setMatrixAt(i,fish.matrix)
  })
  flock.instanceMatrix.needsUpdate=true
  score.tick(dt,s.count)
  let rise=0
  if(done){
   if(!ending&&dt>0){
    if(w.line)w.line('tide.roof',5.8)
    else w.say(text[4],5.8)
    score.wind(2.18,0,414)
   }
   ending+=dt;rise=smooth(ending/5.18)
   home.position.y=-4.5+rise*5.53;torch.visible=rise>.54
   host.arms[1].rotation.z=rise*(2.5+.24*Math.cos(t*3))
   hemi.intensity=1.42+rise*1.85
   w.hud(titles[0],'Ⅴ / Ⅴ')
   if(!finished&&(ending>=8.6||f.skip&&ending>5.4)){finished=true;w.finishChapter?.();w.done()}
  }else{
   const clue=ready?text[3]:s.pulse<0?text[0]:text[2]
   const row=calls[s.count].map((k,i)=>i<s.pulse?['↖','↑','↗'][k]:'·').join(' ')
   w.hud(titles[0]+'   '+(s.count+1)+' / 5',clue+'   ⁦'+row+'⁩   '+Math.max(0,Math.ceil(gate()-s.z))+' m',s.pulse<0?text[1]:'')
  }
  eye.position.set(s.x,1.43,z-.8)
  const framing=camera.aspect<.86?.12:0
  camera.position.set(s.x,1.77+framing+bob*.033*Math.sin(t*1.4)+rise*1.72,z+1.86)
  camera.lookAt(s.x+(done?(6.4-s.x)*rise:clamp(active-s.x,-3,3)*.32),.58+rise*1.41,z-7.9)
 },pause:score.pause,resume:score.resume,dispose(){w.driving=false;score.dispose()}}
}
