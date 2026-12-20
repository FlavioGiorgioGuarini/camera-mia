import * as T from 'three'

type Family='cinema'|'usher'|'theatre'|'forest'|'flight'|'mars'
type Crest='antler'|'pinion'|'blade'|'pipe'|'film'|'iris'|'needle'
type Limb='wing'|'scythe'|'ram'|'jaw'|'squid'|'chain'|'shear'
type Head='beak'|'hound'|'lens'|'skull'|'wyrm'|'hive'
type Anatomy=[Crest,Limb,Head,number,number,number]
type Point=[number,number,number]
type Section=[number,number,number,number,number?]
const tau=Math.PI*2
const {cos,sin}=Math
const black=0x100f19,bone=0xf3dbb3,steel=0x8393a8,gold=0xd59153,iron=0x302636

// The last two measurements locate the scapula in the animated chest's
// local coordinates. Different silhouettes share the same six hinges.
const negatives:Anatomy[]=[
 ['film','shear','lens',0xff8353,.61,.41],   // Censor
 ['blade','ram','hound',0xb7f384,.66,.29],   // Metron
 ['pipe','chain','skull',0xfcca60,.62,.34],  // Libra
 ['pinion','squid','skull',0x72ebe6,.59,.35],// Echo
 ['antler','chain','beak',0x95fcc0,.59,.35], // Clavis
 ['iris','squid','wyrm',0x79deff,.74,.28],   // Abyssus
 ['blade','wing','lens',0xffab47,.69,.19],   // Sol Niger
 ['needle','scythe','lens',0xff8eab,.58,.32],// Tempus
 ['iris','shear','hive',0x9caaff,.61,.31],   // Vigil
 ['film','ram','skull',0xffdf74,.69,.25],    // Votum
 ['pipe','shear','lens',0x83d6ff,.65,.29],   // Norma
 ['pipe','wing','skull',0xf9a8d7,.63,.36],   // Mutus
 ['pipe','squid','hound',0xc6f976,.71,.29],  // Fumus
 ['needle','squid','hive',0x9aefff,.65,.24], // Sitis
 ['blade','shear','beak',0xffb565,.66,.35],  // Forfex
 ['needle','chain','hound',0xff5646,.61,.29],// Pulsus
 ['film','wing','hive',0xca94ff,.67,.33]     // Ultima Lux
]
const wardens:Anatomy[]=[
 ['antler','ram','hound',0xff743a,.71,1.05],
 ['pinion','wing','beak',0x71ebff,.54,.82],
 ['pipe','chain','skull',0xbf9aff,.51,1.02],
 ['needle','shear','hive',0xccff67,.42,1.04],
 ['antler','scythe','skull',0x98caff,.54,.83],
 ['iris','jaw','hive',0xff4b73,.73,.16],
 ['blade','wing','wyrm',0xffb445,.58,.88],
 ['pipe','squid','wyrm',0x60dcff,.62,1.06]
]
const ushers:Anatomy[]=[
 ['film','ram','hound',0xffb676,.51,1.05],
 ['iris','chain','lens',0xffed81,.54,1.06],
 ['blade','jaw','hound',0xff7763,.53,1.09],
 ['film','shear','hive',0xff5746,.55,1.11]
]
const visitors:Record<'forest'|'flight'|'mars',Anatomy>={
 forest:['antler','squid','hound',0xe8a250,.52,2.13],
 flight:['blade','wing','wyrm',0x84e8ff,.45,1.84],
 mars:['iris','scythe','hive',0xf57841,.59,.39]
}
const inert={tick(_time:number,_stage:number,_wind:number,_impact:number,_hurt:number,_death:number,_side:number){},dispose(){}}

/**
 * Attach to an animated chest joint, or to the feet for forest and flight.
 * Stage 0 is the untouched actor. Each interval (0,1], (1,2], (2,3]
 * unfolds one anatomical change. All action envelopes are in [0,1].
 * Side is the striking arm, not the player's safe side. Zero means both.
 */
export function ascension(host:T.Object3D,family:Family,id:number,cycle=0,high=true,reduced=false){
 if(!(cycle>0))return inert
 const anatomy=family==='theatre'?wardens[id]:family==='cinema'?negatives[id]:family==='usher'?ushers[id]:visitors[family]
 if(!anatomy)return inert
 const [crest,limb,face,light,width,lift]=anatomy
 const strength=Math.min(8,cycle)
 const scorpion=family==='theatre'&&id===5
 const long=limb==='chain'||limb==='scythe'||scorpion
 const spurs=4+Math.floor(strength/3)
 const hide=new T.Color(light).multiplyScalar(.25).getHex()
 const bronze=family==='cinema'||family==='usher'||id===0||id===6?gold:steel
 const root=new T.Group()
 root.name='Ascension / '+family+' / '+id
 root.visible=false
 host.add(root)
 if(family==='flight')root.scale.setScalar(.32)
 if(family==='forest')root.scale.setScalar(.78)
 const source=new T.SphereGeometry(1,high?10:7,high?6:5)
 const cube=new T.BoxGeometry()
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const geometries:T.BufferGeometry[]=[]
 const colour=new T.Color(),local=new T.Object3D()
 const point=new T.Vector3(),axis=new T.Vector3(),cross=new T.Vector3(),front=new T.Vector3()
 const key=new T.Vector3(-.59,.66,.45).normalize()
 function batch(){
  const xyz:number[]=[],rgb:number[]=[],triangle:number[]=[]
  function vertex(x:number,y:number,z:number,c:number,value:number){
   const f=c===light?1:value
   colour.setHex(c)
   xyz.push(x,y,z)
   rgb.push(colour.r*f,colour.g*f,colour.b*f)
  }
  function volume(g:T.BufferGeometry,c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
   const start=xyz.length/3,attributes=g.attributes
   local.position.set(x,y,z)
   local.scale.set(w,h,d)
   local.rotation.set(0,0,a)
   local.updateMatrix()
   for(let i=0;i<attributes.position.count;i++){
    point.fromBufferAttribute(attributes.position,i).applyMatrix4(local.matrix)
    axis.fromBufferAttribute(attributes.normal,i).applyQuaternion(local.quaternion)
    vertex(point.x,point.y,point.z,c,.31+.82*Math.max(0,axis.dot(key)))
   }
   const index=g.index!
   for(let i=0;i<index.count;i++)triangle.push(start+index.getX(i))
  }
  function oval(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
   volume(source,c,x,y,z,w,h,d,a)
  }
  function box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
   volume(cube,c,x,y,z,w,h,d,a)
  }
  // Parallel transport keeps a flat blade's edge aligned through the bend.
  function sweep(c:number,line:Section[],n=high?8:6){
   const start=xyz.length/3
   for(let k=0;k<line.length;k++){
    const [x,y,z,rx,ry=rx]=line[k]
    const prev=line[Math.max(0,k-1)],next=line[Math.min(k+1,line.length-1)]
    axis.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
    if(k===0){
     if(Math.abs(axis.z)>.94)cross.set(1,0,0)
     else cross.set(-axis.y,axis.x,0)
    }
    cross.addScaledVector(axis,-cross.dot(axis)).normalize()
    front.crossVectors(axis,cross)
    const lx=cross.dot(key),ly=front.dot(key)
    for(let i=0;i<n;i++){
     const a=tau*i/n,q=cos(a),r=sin(a)
     vertex(x+rx*q*cross.x+ry*r*front.x,y+rx*q*cross.y+ry*r*front.y,z+rx*q*cross.z+ry*r*front.z,c,.32+.77*Math.max(0,lx*q+ly*r))
     if(k){
      const u=start+k*n+i,v=u-i+(i+1)%n
      triangle.push(u-n,v-n,u,u,v-n,v)
     }
    }
   }
   const end=start+(line.length-1)*n
   for(let i=1;i<n-1;i++)triangle.push(start,start+i+1,start+i,end,end+i,end+i+1)
  }
  function thorn(c:number,a:Point,b:Point,t:Point,r:number,depth=.68){
   sweep(c,[[...a,r*.63,r*depth],[...b,r,r*depth],[...t,.003,.003]],high?7:5)
  }
  function ring(c:number,x:number,y:number,z:number,r:number,d:number,stretch=1){
   const count=high?19:13,line:Section[]=[]
   for(let i=0;i<=count;i++)line.push([x+r*cos(tau*i/count),y+stretch*r*sin(tau*i/count),z,d])
   sweep(c,line,high?6:4)
  }
  function lens(x:number,y:number,z:number,r:number){
   oval(black,x,y,z,r,r,.49*r)
   ring(bronze,x,y,z+r*.24,r,.12*r)
   oval(light,x,y,z+r*.41,.574*r,.547*r,.284*r)
   oval(black,x,y,z+r*.671,.13*r,.421*r,.066*r)
  }
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setIndex(triangle)
   geometries.push(geo)
   return geo
  }
  return {oval,box,sweep,thorn,ring,lens,finish}
 }
 // I. A new vertebral crest opens like a pair of clavicles.
 const mantle=batch()
 mantle.sweep(bronze,[[-.37,-.18,-.026,.117],[.055,-.013,.018,.231],[.479,.163,-.074,.167],[.747,.158,-.073,.021]])
 for(let k=0;k<spurs;k++){
  const f=k/(spurs-1),x=.072+f*.542,y=.061+f*.146,h=1.145-.526*f,z=-.075*f
  const shade=k%2?hide:bronze
  switch(crest){
   case 'antler':{
    const r=.861-.356*f,b=x+.228,a=y+r*.5
    mantle.sweep(k%2?bone:bronze,[[x,y,z,.097],[b,a,z,.061],[b+.237,y+r*.79,z-.093,.043],[b+.313,y+r,z-.027,.004]])
    mantle.thorn(bone,[b,a,z],[b-.066,a+.137,z],[b-.073,a+.37,z+.087],.037)
    mantle.thorn(light,[b+.241,y+r*.79,z-.057],[b+.283,y+r*.901,z-.042],[b+.314,y+r+.017,z],.021)
    break
   }
   case 'pinion':
    mantle.thorn(k%2?bone:hide,[x,y,z],[x+.306,y+.449,z-.112],[x+.661,y+h,z-.174],.144,.367)
    mantle.thorn(gold,[x,y,z+.066],[x+.31,y+.468,z-.038],[x+.661,y+h,z-.161],.017)
    break
   case 'blade':
    mantle.thorn(shade,[x,y,z],[x+.121,y+.241,z],[x+.293+f*.374,y+h,z-.23],.114,.35)
    mantle.thorn(light,[x-.052,y,z+.046],[x+.055,y+.274,z+.049],[x+.279+f*.374,y+h,z-.213],.021)
    break
   case 'pipe':{
    const t=.411+h*.511+(k%2?.18:0)
    mantle.sweep(shade,[[x,y,z,.092],[x+.122,t-.126,z-.169,.064],[x+.15,t,z-.171,.092]])
    mantle.box(gold,x+.127,t-.093,z-.157,.156,.041,.159,-.146)
    mantle.box(light,x+.093,t-.263,z-.079,.031,.202,.028,-.147)
    mantle.thorn(bone,[x+.152,t,z-.17],[x+.152,t+.081,z-.171],[x+.193,t+.276,z-.117],.068)
    break
   }
   case 'film':
    mantle.box(k%2?iron:hide,x+.162,y+h*.389,z,.207,h*.904,.075,-.383)
    for(let i=0;i<5;i++){
     const r=i*.148*h
     mantle.box(i===3?light:bone,x+.056+.393*r,y+r,z+.051,.121,.043,.033,-.383)
    }
    mantle.thorn(steel,[x+.211,y+.523*h,z],[x+.279,y+.692*h,z],[x+.437,y+h,z-.036],.093,.54)
    break
   case 'iris':{
    const a=1.36*f+.063,u=.62*cos(a)+.246,v=.72*sin(a)+.133
    mantle.sweep(iron,[[x,y,z,.082],[u,v,z-.022,.049]])
    mantle.lens(u,v,z,.129)
    mantle.thorn(bone,[u,v,z-.079],[u+.062,v+.148,z-.118],[u+.16,v+.401,z-.179],.061)
    break
   }
   case 'needle':
    mantle.sweep(steel,[[x,y,z,.071],[x+.206,y+.427,z-.143,.073],[x+.235,y+.511,z-.168,.028],[x+.369+f*.18,y+h+.17,z-.276,.003]])
    mantle.thorn(light,[x,y,z+.068],[x+.16,y+.289,z-.018],[x+.245,y+.482,z-.099],.03)
    break
  }
 }
 for(let k=0;k<4;k++){
  const a=.016+k*.082
  mantle.thorn(k%2?iron:bronze,[a,-.096,.154],[a+.281,-.122-k*.047,.133],[a+.636,-.401-k*.077,.026],.095,.59)
 }
 // The three lock plates bridge the crest to the sternum. Their central
 // opening leaves the original weak point visible throughout the fight.
 for(let k=0;k<3;k++){
  const y=-.086-.132*k,x=-width*.932+.189+.037*k
  mantle.sweep(k===1?bronze:hide,[[x,y-.171,.347,.032],[x+.174,y-.131,.377,.079,.043],[.121,y,.326,.089,.056],[.412,y+.014,.202,.013]],6)
  mantle.sweep(k===1?light:bone,[[x,y-.184,.376,.011],[x+.165,y-.178,.408,.022],[.112,y-.058,.381,.021],[.413,y-.027,.212,.006]],5)
 }
 mantle.sweep(iron,[[-.18,-.116,.059,.089],[.128,.01,.129,.19],[.316,.077,.229,.146],[.413,.103,.293,.059]])
 mantle.lens(.327,.068,.346,.158)
 const clavicle=mantle.finish()
 // II. A second pair of arms gains independent shoulder and elbow pivots.
 const humerus=batch(),hand=batch()
 humerus.sweep(hide,[[-.074,0,0,.197],[.191,.046,-.074,.184],[.482,.041,-.052,.114],[.753,.127,0,.131]])
 for(let i=0;i<4;i++){
  const x=.089+i*.145
  humerus.thorn(i%2?bronze:steel,[x,.075,.026],[x+.201,.138,.016],[x+.354,.411,-.112],.112)
  humerus.box(bone,x,-.008,.12,.028,.169,.061,-.19)
 }
 humerus.lens(.716,.112,.062,.141)
 hand.sweep(iron,[[0,0,0,.121],[.341,-.091,.027,.161],[.665,-.217,.122,.083]])
 switch(limb){
  case 'wing':
   for(let i=0;i<10;i++){
    const f=i*.111
    hand.thorn(i%2?hide:bronze,[.492*f,-.143*f,.031],[.346+.528*f,-.497+.683*f,-.092],[.644+.681*f,-1.23+1.846*f,-.299],.157,.217)
    hand.thorn(i%3?bone:light,[.492*f,-.143*f,.076],[.352+.532*f,-.49+.68*f,-.044],[.649+.679*f,-1.222+1.841*f,-.289],.024)
   }
   hand.thorn(bone,[.022,.052,.129],[.399,.121,.083],[1.296,.635,-.284],.099)
   break
  case 'jaw':case 'shear':
   for(const s of [-1,1]){
    hand.sweep(s<0?bronze:hide,[[.228,-.092,.083,.086],[.417,-.112+s*.218,.096,.132],[.746,-.171+s*.352,.103,.071],[1.027,-.305+s*.162,.223,.003]])
    const teeth=limb==='jaw'?6:2
    for(let k=0;k<teeth;k++){
     const x=.422+.477*k/teeth,y=-.117+s*.226
     hand.thorn(k%2?bone:light,[x,y,.17],[x+.063,y-s*.038,.17],[x+.136,y-s*.149,.211],.038)
    }
    if(limb==='shear')hand.ring(gold,.269,-.066+s*.223,.117,.127,.032)
   }
   hand.lens(.399,-.114,.189,.099)
   break
  case 'ram':
   hand.box(iron,.702,-.214,.053,.374,.781,.435,.169)
   for(const s of [-1,1]){
    hand.box(bronze,.702-s*.051,-.213+s*.297,.081,.446,.173,.499,.169)
    hand.thorn(bone,[.711,-.213+s*.342,.122],[.721,-.21+s*.437,.126],[.912,-.218+s*.681,.211],.152)
   }
   hand.lens(.712,-.199,.295,.144)
   for(let k=0;k<4;k++)hand.thorn(light,[.877,-.478+k*.179,.117],[.95,-.489+k*.178,.127],[1.081,-.495+k*.177,.239],.051)
   break
  case 'scythe':
   hand.sweep(bronze,[[.263,-.102,.017,.054],[.942,-.239,.138,.081]])
   hand.sweep(bone,[[.772,-.23,.155,.091],[.913,-.61,.17,.184,.068],[.883,-1.037,.214,.114,.048],[.483,-1.347,.391,.003]])
   hand.sweep(light,[[.873,-.239,.171,.02],[1.073,-.636,.187,.041],[.977,-1.102,.22,.025],[.483,-1.348,.391,.003]])
   break
  case 'squid':
   for(let k=0;k<4;k++){
    const a=k*.178
    hand.sweep(k%2?hide:bronze,[[.17,-.078,.044,.074],[.47+a,-.147-a,.029,.081],[.66+a,-.596-a*.62,.226,.041],[.539+a,-.811-a*.711,.388,.025],[.33+a,-.781-a*.458,.402,.004]])
    for(let i=0;i<4;i++)hand.oval(i%2?bone:light,.508+a+.049*i,-.199-a-i*.112,.152+.046*i,.04,.031,.029)
   }
   break
  case 'chain':
   for(let k=0;k<8;k++)hand.ring(k%2?steel:bronze,.624+.044*sin(.62*k),-.22-k*.131,.148,k%2?.037:.077,.025,k%2?2.54:1.322)
   hand.oval(iron,.619,-1.36,.137,.201,.204,.189)
   for(let i=0;i<7;i++){
    const x=cos(tau*i/7),y=sin(tau*i/7)
    hand.thorn(i%2?bone:light,[.619,-1.356,.132],[.619+x*.154,-1.356+y*.151,.138],[.619+x*.376,-1.356+y*.373,.141],.054)
   }
   break
 }
 const arm=humerus.finish(),forearm=hand.finish()
 // III. Two ribbed necks unfold from behind the shoulders. The satellites
 // have their own bite, gaze and recoil and never occupy the central face.
 const stem=batch(),skull=batch(),mandible=batch()
 stem.sweep(hide,[[0,0,0,.191],[.397,.308,-.144,.184],[.564,.832,-.026,.117],[.856,1.116,.143,.132],[1.013,1.225,.339,.178]])
 for(let k=0;k<8;k++){
  const t=k/7,x=.364+t*.495,y=.283+.854*t,z=-.128+.285*t*t
  stem.thorn(k%2?bronze:steel,[x,y,z],[x+.138,y+.119,z-.058],[x+.423,y+.217,z-.187],.091)
  stem.box(k%2?bone:light,x,y,z+.142,.19,.037,.056,-.508)
 }
 skull.oval(iron,0,0,0,.309,.271,.292)
 const sides=[-1,1]
 if(face==='lens'){
  skull.lens(0,.01,.229,.291)
  for(let i=0;i<spurs*2;i++){
   const a=tau*i/(spurs*2),x=cos(a),y=sin(a)
   skull.thorn(i%2?bone:bronze,[.112*x,.116*y,.087],[.321*x,.322*y,.066],[.553*x,.535*y,-.121],.071)
  }
  mandible.ring(light,0,.131,.314,.204,.014)
 }else if(face==='hive'){
  for(let k=0;k<6;k++){
   const a=tau*k/6
   skull.lens(.211*cos(a),.171*sin(a),.214,.093)
   skull.thorn(hide,[.15*cos(a),.179*sin(a),.045],[.303*cos(a),.316*sin(a),-.069],[.46*cos(a+.313),.478*sin(a+.313),-.175],.083)
  }
  skull.lens(0,0,.283,.106)
  for(const s of sides)mandible.thorn(bone,[s*.173,.068,.01],[s*.269,-.041,.17],[-s*.073,-.282,.282],.094)
 }else{
  const long=face==='beak'?.62:face==='wyrm'?.577:face==='hound'?.478:.297
  const ivory=face==='skull'?bone:face==='beak'?gold:bronze
  skull.sweep(ivory,[[0,.047,.105,.206,.161],[0,.015,long*.723,.16,.126],[0,-.045,long,face==='beak'?.037:.136,.061]])
  if(face==='beak')skull.thorn(gold,[0,.068,.38],[0,-.039,.591],[0,-.199,.586],.084)
  else skull.oval(black,0,-.031,long,.094,.051,.041)
  mandible.sweep(iron,[[0,.04,0,.153,.079],[0,-.045,long*.462,.14,.071],[0,.001,long-.082,.089,.059]])
  for(const s of sides){
   const x=s*.175
   skull.oval(black,x,.061,.23,.119,.078,.084,s*.216)
   skull.oval(light,x,.054,.308,.079,.031,.023,s*.281)
   skull.thorn(ivory,[0,.096,.298],[x,.149,.246],[s*.373,.272,.053],.056)
   if(face==='skull'){
    skull.thorn(bone,[x,.039,.159],[s*.185,-.108,.239],[s*.078,-.197,.253],.073)
    skull.thorn(gold,[x,.102,.017],[s*.214,.261,.043],[s*.416,.496,-.108],.087)
   }else if(face==='hound'){
    skull.thorn(hide,[x,.112,.046],[s*.242,.239,-.021],[s*.334,.442,-.128],.122,.41)
   }else if(face==='wyrm'){
    skull.sweep(bone,[[x,.12,0,.106],[s*.277,.287,-.109,.076],[s*.272,.474,-.104,.044],[s*.193,.642,.012,.003]])
   }
   for(let k=0;k<4;k++){
    const y=.134-k*.098
    skull.thorn(k%2?hide:ivory,[x,y,.04],[s*.291,y-.052,-.014],[s*(.47-k*.016),y+(face==='wyrm'?.141:-.181),-.256],.089)
    if(face!=='beak'){
     const z=.101+(long-.126)*k/3
     skull.thorn(bone,[s*.124,-.06,z],[s*.132,-.105,z],[s*.097,-.186-(k%2)*.048,z+.031],.029)
     mandible.thorn(bone,[s*.112,-.023,z-.086],[s*.113,.035,z-.063],[s*.089,.081,z-.041],.022)
    }
   }
  }
 }
 const neck=stem.finish(),mask=skull.finish(),bite=mandible.finish()
 source.dispose()
 cube.dispose()
 function mount(parent:T.Object3D,g:T.BufferGeometry,x:number,y:number,z:number){
  const mesh=new T.Mesh(g,material)
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
 }
 const joints=sides.map(side=>{
  const mirrored=new T.Group()
  mirrored.scale.x=side
  root.add(mirrored)
  const shoulder=mount(mirrored,clavicle,width*.975,lift+.086,.058)
  const upper=mount(mirrored,arm,width*.752,lift-(scorpion?.089:.353),-.073)
  const lower=mount(upper,forearm,.727,.12,.028)
  const throat=mount(mirrored,neck,width*.343,lift+.091,-.321)
  const head=mount(throat,mask,1.013,1.225,.339)
  const jaw=mount(head,bite,0,-.138,.061)
  return {side,shoulder,upper,lower,throat,head,jaw}
 })
 const ease=(a:number)=>T.MathUtils.smoothstep(a,0,1)
 let disposed=false
 function tick(time:number,stage:number,wind:number,impact:number,hurt:number,death:number,side:number){
  if(disposed)return
  const alive=1-ease((death-.12)/.865)
  root.visible=stage>0&&alive>.001
  if(!root.visible)return
  const first=ease(stage),second=ease(stage-1),third=ease(stage-2)
  const amplitude=reduced?.213:1
  const t=reduced?0:time*(1.076+.071*strength+.162*second+.283*third)
  const attack=(wind*.639+impact)*amplitude
  material.color.setRGB(1+.561*hurt,1+.115*attack,1+.251*attack)
  for(const {side:s,shoulder,upper,lower,throat,head,jaw} of joints){
   const active=!side||s===side?1:.14
   const retract=amplitude*wind*active,thrust=amplitude*impact*active
   const recoil=amplitude*hurt,sway=reduced?0:sin(t*1.912+.826*s+id*.53)
   const fan=first*(1-.18*second)
   const rise=Math.max(.001,first*alive)
   shoulder.scale.set(rise*(1.09+.057*retract),rise*(1.139+.051*retract),rise)
   shoulder.rotation.set(.062*sway-.421*retract+.517*thrust-.19*recoil,
    .127+.413*(1-fan)-.146*thrust,-1.13*(1-fan)-.284*third+.129*retract-.171*thrust)
   upper.visible=second>0
   if(upper.visible){
    const stroke=limb==='wing'?.218*sway:.069*sway
    upper.scale.setScalar(Math.max(.001,second*alive*(scorpion?.967:1)))
    upper.rotation.set(stroke+.612*retract-.429*thrust,
     .073+1.414*(1-second)+.257*retract-1.11*thrust+.364*recoil,
     (long?.337:-.257)+stroke+(long?.122:.318)*third+.643*retract-(long?.039:.169)*thrust-.327*death)
    lower.rotation.set(.121*sway-.084*recoil,-.165-1.103*thrust+.237*retract,
     -.781*(1-second)+.134*sway+.382*retract-.22*thrust+.281*third)
   }
   throat.visible=third>0
   if(throat.visible){
    throat.scale.setScalar(Math.max(.001,third*alive))
    throat.rotation.set(-1.164*(1-third)+.11*sway-.192*retract+.357*thrust-.32*recoil,
     .059*sway-.289*thrust,-.058-.081*sway-.106*retract-.191*death)
    head.rotation.set(.091-.166*sway+.178*retract-.228*thrust,-.361+.137*sway+.154*thrust,.108*sway+.163*recoil)
    jaw.rotation.x=.114+.086*sway+.529*retract+.993*thrust+.314*recoil
   }
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.removeFromParent()
  for(const g of geometries)g.dispose()
  material.dispose()
 }
 return {tick,dispose}
}

// A collapse runs to completion before this reversal starts. A different
// movement, camera path and stagger mark each prop, even on a silent run.
export function reversalShot(id:number,stage:number,u:number,reduced:boolean){
 const motif=(id+3*stage)%7
 const f=T.MathUtils.smoothstep(u,0,1)
 const pulse=sin(f*Math.PI)
 const hand=(id+stage)%2?1:-1
 const a=reduced?0:pulse
 const cuts=[.67,.24,.46,.59,.79,.51,.31]
 const turn=[.14,-.27,.09,.43,.21,-.51,-.14]
 return {
  // The shattered aperture closes, a weight drops, an echo stutters,
  // the negative rewinds, a pendulum swings, a mask splits, a beam rises.
  body:stage===1?1-T.MathUtils.smoothstep(u,.028,cuts[motif]+.15):0,
  pan:a*hand*(motif===4?sin(tau*f)*.482:turn[motif]),
  roll:a*hand*(motif===3?.418:motif===5?-.282:.087),
  tilt:a*(motif===1?-.483:motif===6?.338:.177),
  lift:a*(motif===1?-.466:motif===2?.37*sin(3*tau*f):motif===6?.726:.227),
  lunge:a*(motif===0?.493:motif===2?-.441:.223),
  spill:pulse*(motif===2?.68+.32*cos(3*tau*f):1),
  growth:stage-1+T.MathUtils.smoothstep(u,stage===1?.26:.035,.971)
 }
}
