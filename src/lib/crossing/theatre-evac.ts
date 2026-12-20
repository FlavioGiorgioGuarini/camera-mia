import * as T from 'three'
import type {World} from './api'
import {beast} from './theatre-beasts'

const {sin,cos,PI}=Math
const plaster=0xffdbac,stone=0xb88e70,white=0xffefc9,red=0xac3528,coal=0x251f29,brass=0xb98043,glass=0x492e28
const sides=[-1,1]
const ease=T.MathUtils.smoothstep

/** Four seconds on the piazza. Coordinates are local to the front doors.
 * The crowd is already through the exits before the first cornice breaks. */
export function evacuation(w:World,high:boolean){
 const root=new T.Group(),lens=w.camera
 root.name='IX · Piazza'
 let seed=59436
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const boxGeo=new T.BoxGeometry(),round=new T.SphereGeometry(1,high?16:10,high?8:6)
 const shaft=new T.CylinderGeometry(.442,.5,1,high?12:7)
 const flat=new T.MeshBasicMaterial({vertexColors:true})
 const color=new T.Color(),local=new T.Object3D(),p=new T.Vector3(),normal=new T.Vector3()
 const sun=new T.Vector3(-.6,.64,.48).normalize()
 // Stone courses, windows and mouldings are baked together per falling section.
 function block(x:number,y:number,z:number){
  const xyz:number[]=[],rgb:number[]=[],idx:number[]=[]
  function part(geom:T.BufferGeometry,c:number,a:number,b:number,d:number,sx:number,sy:number,sz:number,rz=0){
   local.position.set(a,b,d)
   local.scale.set(sx,sy,sz)
   local.rotation.set(0,0,rz)
   local.updateMatrix()
   const attrs=geom.attributes,first=xyz.length/3,facets=geom.index!
   color.setHex(c)
   for(let i=0;i<attrs.position.count;i++){
    p.fromBufferAttribute(attrs.position,i).applyMatrix4(local.matrix)
    normal.fromBufferAttribute(attrs.normal,i).applyQuaternion(local.quaternion)
    const v=c===0xffce73?1:.32+.72*Math.max(0,normal.dot(sun))+.071*normal.y
    xyz.push(p.x,p.y,p.z)
    rgb.push(color.r*v,color.g*v,color.b*(v+.07))
   }
   for(let i=0;i<facets.count;i++)idx.push(first+facets.getX(i))
  }
  const box=(c:number,a:number,b:number,d:number,sx:number,sy:number,sz:number,rz=0)=>part(boxGeo,c,a,b,d,sx,sy,sz,rz)
  function arch(a:number,b:number,d:number,r:number,h:number,door=false){
   const rise=b+h
   box(door?0x170e18:glass,a,b+h*.5,d,2*r,h,.137)
   part(round,glass,a,rise,d,r,r,.074)
   for(const s of sides){
    box(plaster,a+s*(r+.146),b+h*.5,d+.093,.272,h,.38)
    box(white,a+s*(r+.146),rise,d+.156,.41,.178,.57)
    box(brass,a+s*r*.47,rise+r*.221,d+.128,.053,r*.84,.074)
   }
   const n=high?13:9
   for(let i=0;i<n;i++){
    const t=(i+.5)*PI/n
    box(i===n>>1?white:plaster,a+(r+.145)*cos(t),rise+(r+.145)*sin(t),d+.09,.308,(r+.167)*PI/n,.386,t)
   }
   box(brass,a,rise,d+.104,2*r,.084,.085)
   box(0xffce73,a,rise+r*.44,d+.092,r*.66,.23,.09)
   if(!door)for(const s of sides){
    box(brass,a+s*r*.436,b+h*.5,d+.097,.051,h,.083)
    for(let i=0;i<4;i++)box(i%2?0xa0653d:0xf79a47,a+s*r*.437,b+h*(i+.48)/4,d+.074,r*.79,h*.217,.026)
   }
  }
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setIndex(idx)
   const m=new T.Mesh(geo,flat)
   m.position.set(x,y,z)
   root.add(m)
   return m
  }
  return {box,part,arch,finish}
 }
 const square=block(0,0,0)
 square.box(0x675754,0,-.091,9,180,.18,117)
 for(let k=-15;k<26;k++){
  square.box(0x453944,0,.001,k*1.41,110,.004,.023)
  square.box(0x897566,0,.001,k*1.41+.045,110,.004,.033)
 }
 for(let k=-16;k<=16;k++)square.box(0x483e40,k*2.35,.002,19,.023,.004,49)
 for(const s of sides){
  square.box(0xa18573,s*13,.017,17,.32,.034,38)
  for(let k=0;k<6;k++){
   const x=s*(9.4+k*.854),z=18+.631*k
   square.box(0xa58a6e,x,.008,z,.316,.012,3.8)
  }
  for(const z of [8,20]){
   const x=s*(z===8?11.8:15.42)
   square.part(shaft,coal,x,3,z,.167,6,.167)
   square.part(shaft,coal,x,.56,z,.492,1.12,.492)
   for(const a of [-1,0,1]){
    square.box(coal,x+a*.445,5.32,z,.094,1.211,.113,-a*.875)
    square.part(round,0xffce73,x+a*.851,6.148-.41*Math.abs(a),z,.233,.311,.233)
   }
  }
 }
 for(let i=0;i<3;i++)square.box(i===2?plaster:stone,0,.057+i*.112,1.773-i*.286,20.86-i*.32,.113,4.1-i*.786)
 square.finish()
 const pieces:{mesh:T.Mesh,origin:T.Vector3,side:number,start:number,drop:number,twist:number}[]=[]
 function section(unit:ReturnType<typeof block>,s:number,start:number,drop:number,twist:number){
  const mesh=unit.finish()
  pieces.push({mesh,origin:mesh.position.clone(),side:s,start,drop,twist})
  return mesh
 }
 // The three loggia bays have the spacing and colour of the playable exterior.
 const entry=block(0,0,0)
 entry.box(stone,0,3.84,-1.23,19.81,7.66,2.52)
 for(const s of [-1,0,1]){
  const x=4.86*s
  entry.arch(x,.325,.144,1.401,4.302,true)
  for(const u of sides){
   entry.box(0x642e1e,x+1.184*u,1.51,.313,.375,2.457,.197)
   entry.box(brass,x+1.171*u,1.54,.416,.081,2.232,.026)
   entry.part(shaft,coal,x+1.973*u,3.86,.573,.097,.72,.096)
   entry.part(round,0xffce73,x+1.973*u,4.275,.567,.164,.307,.166)
  }
 }
 for(const s of sides)for(const x of [7.54,9.189]){
  entry.box(plaster,s*x,3.65,.325,1.246,7.29,1.344)
  for(let i=0;i<11;i++)entry.box(stone,s*x,.459+i*.608,1.017,1.266,.071,.096)
 }
 entry.box(white,0,7.18,.079,20.21,.51,1.971)
 section(entry,1,2.885,6.87,.167)
 const loggia=block(0,7.37,0)
 loggia.box(red,0,5.36,-1.411,19.732,10.72,2.843)
 for(const s of [-1,0,1]){
  const x=s*4.86
  loggia.arch(x,.971,.116,1.237,6.212)
  for(const sign of sides){
   const u=x+sign*1.824
   loggia.part(shaft,white,u,5.36,.364,.563,9.65,.583)
   for(const y of [.764,9.91])loggia.box(plaster,u,y,.32,.821,.462,.843)
  }
 }
 for(const s of sides)for(const x of [7.54,9.189]){
  loggia.part(shaft,plaster,s*x,5.38,.568,1.037,10.26,1.043)
  for(const y of [.578,9.932])loggia.box(white,s*x,y,.57,1.34,.57,1.33)
 }
 loggia.box(white,0,.341,.781,20.437,.487,2.051)
 for(let k=-32;k<=32;k++)loggia.box(coal,k*.232,1.162,1.725,.046,1.026,.041)
 loggia.box(coal,0,1.709,1.722,15.151,.087,.113)
 section(loggia,-1,2.221,14.31,.372)
 const crown=block(0,18,0)
 crown.box(red,0,2.633,-1.509,19.734,5.281,3.081)
 for(const y of [.21,.654,2.561,4.612,5.081])crown.box(white,0,y,.248,20.723,.344,1.644)
 for(const s of sides){
  crown.box(plaster,s*4.833,6.339,.243,10.476,.511,1.548,-s*.302)
  for(const x of [7.58,8.814]){
   crown.part(shaft,plaster,s*x,6.221,.067,.844,2.471,.76)
   crown.part(round,white,s*x,7.592,.067,.316,.409,.35)
  }
 }
 crown.part(round,red,0,5.094,-.467,8.215,3.06,1.136)
 crown.part(round,brass,0,6.531,.556,1.21,1.21,.221)
 crown.part(round,white,0,6.531,.751,.958,.958,.102)
 for(let i=-1;i<2;i++)crown.part(shaft,white,i*.746,8.612,.18,.53,i?1.77:2.271,.56)
 const roof=section(crown,1,1.588,23.68,.632)
 const panel=document.createElement('canvas')
 panel.width=high?1024:512;panel.height=panel.width/8
 const paint=panel.getContext('2d')!
 paint.fillStyle='#dbc094';paint.fillRect(0,0,panel.width,panel.height)
 paint.fillStyle='#302221';paint.textAlign='center';paint.textBaseline='middle'
 paint.font='bold '+panel.height*.52+'px Georgia, serif'
 paint.fillText('TEATRO  PETRUZZELLI',panel.width*.5,panel.height*.53,panel.width*.941)
 const texture=new T.CanvasTexture(panel)
 texture.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(17.68,1.42),new T.MeshBasicMaterial({map:texture}))
 sign.position.set(0,1.604,.437)
 roof.add(sign)
 for(const s of sides){
  const wing=block(s*15.311,0,-1.159)
  wing.box(red,0,9.148,-4.238,10.905,18.296,8.504)
  wing.box(stone,0,3.657,-.144,10.924,7.314,.561)
  for(const y of [.496,6.47,7.436,15.76,18.455])wing.box(plaster,0,y,.121,11.06,.431,.953)
  for(const x of [-2.276,2.276]){
   wing.arch(x,.435,.294,1.136,4.137)
   wing.arch(x,8.53,.252,.928,4.271)
   wing.box(plaster,x,14.11,.321,2.763,.331,.879)
   for(const u of sides)wing.box(plaster,x+1.517*u,11.672,.17,.184,7.716,.44)
  }
  section(wing,s,s>0?1.823:1.571,15.683,.806)
  const palazzo=block(s*30.281,0,-3.267)
  palazzo.box(s>0?0xc68a55:0xd9aa88,0,11.164,-3.966,16.513,22.338,8)
  for(let k=0;k<4;k++){
   const y=.394+5.52*k
   palazzo.box(plaster,0,y,.171,16.86,.341,.819)
   for(let i=-1;i<=1;i++)palazzo.arch(4.834*i,y+.18,.176,1.171,3.157,k===0)
  }
  section(palazzo,s,s>0?2.104:1.813,19.721,.843)
 }

 // A distant skyline and storm front. The angular scale of the 400 m giant
 // is compressed into the playable camera's 350 m clipping range.
 const horizon=block(0,0,-53)
 for(let i=-12;i<=12;i++){
  const h=7+random()*15,x=i*7.63
  horizon.box(0x443545,x,h*.5,0,7.61,h,6)
  const n=Math.floor(h/3)
  for(let k=0;k<n;k++)for(let j=-1;j<2;j++)if(random()>.33)horizon.box(0xb77b5d,x+j*1.987,k*3+1.414,3.019,.749,1.32,.16)
 }
 horizon.finish()
 const skyGeo=new T.SphereGeometry(228,36,22)
 const skyColor=new T.Color(),hi=new T.Color(0x081427),lo=new T.Color(0xbd7762)
 const skyRGB=[]
 for(let i=0;i<skyGeo.attributes.position.count;i++){
  p.fromBufferAttribute(skyGeo.attributes.position,i).normalize()
  const t=ease(p.y+.051*sin(17*p.x+11*p.z),-.08,.716)
  skyColor.copy(lo).lerp(hi,t).multiplyScalar(.69+.26*sin(p.y*41+p.x*4+sin(p.x*19)))
  skyRGB.push(skyColor.r,skyColor.g,skyColor.b)
 }
 skyGeo.setAttribute('color',new T.Float32BufferAttribute(skyRGB,3))
 const sky=new T.Mesh(skyGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide}))
 root.add(sky)
 const giant=beast(7,high)
 giant.root.scale.setScalar(46)
 giant.root.position.set(-11,-9,-124)
 root.add(giant.root)
 // All limbs share one instance buffer. Each runner has a pace, phase,
 // footfall line, outfit, and a clear lane angling away from the façade.
 const population=high?28:17
 const crowd=new T.InstancedMesh(new T.SphereGeometry(1,high?8:6,high?6:4),new T.MeshStandardMaterial({roughness:.89}),population*27)
 const shade=new T.InstancedMesh(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({color:0x160f1f,transparent:true,opacity:.54,depthWrite:false}),population)
 const heap=block(0,0,-2.61)
 for(let k=0;k<(high?415:232);k++){
  const x=(random()-.5)*53,z=-random()*7,y=random()*(.42+1.62*Math.abs(sin(x*.211))+1.316*Math.abs(sin(x*.374)))
  heap.box([stone,red,plaster,0x755145,0xb36a45][k%5],x,y,z,.431+random()*3.04,.427+random()*1.28,.627+random()*2.13,(random()-.5)*1.8)
 }
 const rubble=heap.finish()
 boxGeo.dispose();shaft.dispose();round.dispose()
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({roughness:.98}),high?172:81)
 for(const mesh of [crowd,shade,stones]){
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
 }
 const coats=[0xa74134,0x243848,0x774552,0x463b43,0x33564b,0x2d233b,0xbf8656,0x885735,0x55486a,0x2d495d]
 const people=Array.from({length:population},(_,i)=>{
  const lane=i%3-1,row=Math.floor(i/3),side=lane|| (row%2?-1:1)
  return {x:4.86*lane+(random()-.5)*1.273,z:1.034+row*1.276,dx:side*(.481+random()*1.08+Math.abs(lane)*.54),pace:4.57+random()*1.546,
   size:.936+random()*.173,phase:random()*PI*2,skin:[0xb66e51,0xf6b689,0x94523a,0x78442a][i%4],coat:coats[i%coats.length],gown:i%4===0}
 })
 let fill=0,painted=false
 function limb(c:number,x:number,y:number,z:number,a:number,b:number,d:number,rx=0,rz=0){
  local.position.set(x,y,z);local.scale.set(a,b,d);local.rotation.set(rx,0,rz)
  local.updateMatrix()
  if(!painted)crowd.setColorAt(fill,color.setHex(c))
  crowd.setMatrixAt(fill++,local.matrix)
 }
 function run(t:number){
  fill=0
  for(let i=0;i<population;i++){
   const person=people[i],{size:h,skin,coat}=person
   const x=person.x+person.dx*t,z=person.z+t*person.pace
   const base=z>3.867?.025:z>3.267?.126:z>2.669?.234:.345
   const angle=person.phase+t*person.pace*2.56
   const y=base+h*(.869-.043*cos(angle*2))
   const legs=person.gown?coat:0x201e2f
   limb(coat,x,y+.256*h,z+.092,.231*h,.374*h,.155*h,.309,.031*sin(angle))
   limb(legs,x,y,z,.191*h,.147*h,.14*h)
   if(person.gown)limb(coat,x,y-.154,z-.055,.248*h,.363*h,.191*h,.221)
   limb(0xecd7b9,x,y+.461*h,z+.199,.117*h,.126*h,.041,.294)
   limb(skin,x,y+.567*h,z+.19,.076*h,.126*h,.081*h,.234)
   limb(skin,x,y+.696*h,z+.216,.124*h,.161*h,.125*h,.122)
   limb(i%3?coal:0x754539,x,y+.786*h,z+.179,.14*h,.108*h,.137*h,.122)
   limb(skin,x,y+.68*h,z+.216+.117*h,.022*h,.032*h,.028*h)
   limb(0x65312d,x,y+.628*h,z+.216+.109*h,.038*h,.009*h,.008*h)
   if(person.gown)limb(coal,x,y+.736*h,z+.078,.104*h,.137*h,.108*h)
   else limb(0xb78a60,x,y+.308*h,z+.09+.173*h,.015*h,.121*h,.022*h,.276)
   for(const s of sides)limb(coal,x+s*.051*h,y+.706*h,z+.216+.113*h,.018*h,.01*h,.011*h)
   for(const s of sides){
    const cycle=angle+(s>0?PI:0),stride=sin(cycle)
    const hip=x+s*h*.103,thigh=-.261-stride*.751,bend=thigh+.742-.454*cos(cycle)
    const kneeY=y-h*.413*cos(thigh),kneeZ=z-h*.413*sin(thigh)
    limb(legs,hip,(y+kneeY)*.5,(z+kneeZ)*.5,.098*h,.256*h,.102*h,thigh)
    const footY=Math.max(base+.067,kneeY-.443*h*cos(bend)),footZ=kneeZ-h*.443*sin(bend)
    limb(legs,hip,(kneeY+footY)*.5,(kneeZ+footZ)*.5,.071*h,.262*h,.077*h,bend)
    limb(coal,hip,footY,footZ+.073,.081*h,.068*h,.151*h,.184)
    const arm=x+s*h*.234,shoulderY=y+.441*h,shoulderZ=z+.145
    const swing=.451+stride*.994,elbowY=shoulderY-h*.307*cos(swing),elbowZ=shoulderZ-h*.307*sin(swing)
    limb(coat,arm,(shoulderY+elbowY)*.5,(shoulderZ+elbowZ)*.5,.08*h,.191*h,.082*h,swing)
    const lower=swing-1.42,handY=elbowY-h*.265*cos(lower),handZ=elbowZ-h*.265*sin(lower)
    limb(coat,arm,(elbowY+handY)*.5,(elbowZ+handZ)*.5,.067*h,.16*h,.069*h,lower)
    limb(skin,arm,handY,handZ,.061*h,.074*h,.073*h)
   }
   local.position.set(x+.143,base+.008,z-.176)
   local.rotation.set(-PI/2,0,.255)
   local.scale.set(.385*h,.722*h,1)
   local.updateMatrix()
   shade.setMatrixAt(i,local.matrix)
  }
  crowd.count=fill
  painted=true
  crowd.instanceMatrix.needsUpdate=true
  shade.instanceMatrix.needsUpdate=true
 }
 // Ejected stone stays over the building footprint. Dust catches the light
 // along the sill line in front of the receding masonry.
 const chunks=Array.from({length:stones.count},(_,i)=>{
  const s=i%2?-1:1,x=s*random()*24
  stones.setColorAt(i,color.setHex([red,stone,plaster,0x5e423a][i%4]))
  return {x,y:Math.abs(x)>10?11+random()*8:16+random()*9,z:random()*1.97-1,
   size:.089+random()**2*.782,delay:1.539+random()*.839,vx:s*(.58+random()*3.32),vy:random()*2.13}
 })
 const mist=high?46:27
 const smoke=new T.PlaneGeometry(1,1)
 const opacity=new T.InstancedBufferAttribute(new Float32Array(mist),1)
 smoke.setAttribute('weight',opacity)
 const dust=new T.InstancedMesh(smoke,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
   attribute float weight;
   varying float opacity;
   varying vec2 uv0;
   void main(){
    opacity=weight;
    uv0=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying float opacity;
   varying vec2 uv0;
   void main(){
    float n=sin(uv0.y*19.+sin(uv0.x*13.))+sin(uv0.x*11.+uv0.y*8.);
    float a=1.-smoothstep(.0,1.,length(uv0)+.036*n);
    gl_FragColor=vec4(mix(vec3(.108,.059,.055),vec3(.69,.46,.31),.48+.38*uv0.y+.039*n),a*opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),mist)
 dust.frustumCulled=false
 root.add(dust)
 const clouds=Array.from({length:mist},(_,i)=>({x:(random()-.5)*44,y:i%4===0?8+random()*10:.331+random()*4,z:1.01+random()*1.83,
  delay:(i%4===0?1.797:2.266)+random()*.71,k:.63+.82*random()}))
 function tick(timeSeconds:number){
  const t=Math.max(0,timeSeconds)
  root.visible=t<4
  if(!root.visible)return
  const lift=ease(t,.077,1.783),rush=ease(t,1.68,3.87)
  const shake=w.reduced?0:ease(t,1.64,1.979)*(1-ease(t,3.27,3.96))
  const wide=Math.max(0,Math.min(1,(.976-lens.aspect)*1.7))
  const pull=w.reduced?1:lift
  const stand=w.reduced?1:rush
  const z=14.661+14.902*pull+6.926*stand+wide*(3+10*pull)
  lens.position.set(1.751*(1-pull)-stand*.767+shake*.084*sin(33*t),1.568+pull*1.235+shake*.093*sin(41*t),z)
  lens.lookAt(.193+shake*.167*sin(36*t),4.519+7.61*pull+2.691*stand+shake*.114*sin(44*t),0)
  run(t)
  rubble.visible=t>2.114
  rubble.position.y=-4.53*(1-ease(t,2.117,3.664))
  const strike=ease(t,.896,1.826)*(1-ease(t,1.91,2.733))
  giant.pose(t+1.23,ease(t,0,.931)*(1-strike)*(1-ease(t,1,1.897)),strike,0,0,-1)
  for(const {mesh,origin,side,start,drop,twist} of pieces){
   const f=Math.max(0,t-start)
   const distance=Math.min(drop,7.879*f*f),a=distance/drop
   mesh.position.set(origin.x+side*a*twist*5.22,origin.y-distance,origin.z-a*7.76)
   mesh.rotation.set(-a*.588,side*a*.225,-side*a*twist)
  }
  for(let i=0;i<chunks.length;i++){
   const {x,y,z,size,delay,vx,vy}=chunks[i],u=Math.max(0,t-delay)
   const h=Math.max(size*.53,y+vy*u-6.57*u*u)
   const r=u?size:.00001
   local.position.set(x+vx*u,h,z+.54*u)
   local.scale.set(r,r*.617,r*.841)
   local.rotation.set(3.12*u+i,2.16*u,1.861*u)
   local.updateMatrix()
   stones.setMatrixAt(i,local.matrix)
  }
  stones.visible=t>=1.53
  stones.instanceMatrix.needsUpdate=true
  for(let i=0;i<mist;i++){
   const c=clouds[i],u=Math.max(0,t-c.delay),r=1+c.k*7.563*Math.sqrt(u)
   local.position.set(c.x*(1+u*.133),c.y+u*1.489,c.z+u*1.867)
   local.scale.set(r*1.431,r,1)
   local.rotation.set(0,0,sin(i+u*.631)*.471)
   local.updateMatrix()
   dust.setMatrixAt(i,local.matrix)
   opacity.setX(i,.689*ease(u,0,.429)*(1-.291*ease(u,1.09,2)))
  }
  dust.visible=t>=1.791
  dust.instanceMatrix.needsUpdate=true
  opacity.needsUpdate=true
 }
 return {root,tick}
}
