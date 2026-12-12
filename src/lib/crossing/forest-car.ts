import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi=Math.PI,tau=pi*2,sides=[-1,1]
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const carbon=0x222836,ink=0x101821,seal=0x11151a,steel=0xa8b5b4,jade=0x275f68,enamel=0x397d83,leather=0x343e43
const amber=0xffad39,ivory=0xffe6b2,ember=0xff8837
const dashX=-.382,dashY=1.023,dashZ=-.582,radius=.333,axle=1.323

function group(parent:T.Object3D,x=0,y=0,z=0){
 const base=new T.Group();base.position.set(x,y,z);parent.add(base);return base
}

// The shoulder, roof, wings and cushions share the same longitudinal loft.
// The sections run from the nose (-Z) to the tail (+Z).
function loft(profiles:number[][][]){
 const vs:number[]=[],idx:number[]=[],n=profiles[0].length
 for(let i=0;i<profiles.length;i++)for(let j=0;j<n;j++){
  const p=profiles[i][j],a=n*i+j,b=a+n
  vs.push(p[0],p[1],p[2])
  if(i<profiles.length-1&&j<n-1)idx.push(a,b,b+1,a,b+1,a+1)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vs,3));shape.setIndex(idx)
 shape.computeVertexNormals();return shape
}

// Flatten only parts that move together. No material groups or separate draws for trim.
function batch(parent:T.Object3D,high:boolean,defaultMaterial:T.Material){
 const parts=new Map<T.Material,T.BufferGeometry[]>()
 function add(g:T.BufferGeometry,col:number,m=defaultMaterial){
  const rgb=new T.Color(col),n=g.getAttribute('normal'),colors=new Float32Array(3*n.count)
  for(let i=0;i<n.count;i++){
   const k=m===defaultMaterial ? .8+.2*n.getY(i):1
   colors[i*3]=rgb.r*k;colors[i*3+1]=rgb.g*k;colors[i*3+2]=rgb.b*k
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.deleteAttribute('uv')
  if(!g.index)g.setIndex(Array.from({length:n.count},(_,i)=>i))
  if(!parts.has(m))parts.set(m,[])
  parts.get(m)!.push(g)
 }
 function slab(c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=0,m=defaultMaterial,rx=0,rz=0){
  const g=r?new RoundedBoxGeometry(w,h,d,high&&r>.028?2:1,r):new T.BoxGeometry(w,h,d)
  add(g.rotateX(rx).rotateZ(rz).translate(x,y,z),c,m)
 }
 function bar(c:number,points:number[][],r:number,m=defaultMaterial){
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z)))
  const n=points.length===2?1:(points.length-1)*(high?4:3)
  add(new T.TubeGeometry(curve,n,r,high?7:5),c,m)
 }
 function disk(c:number,x:number,y:number,z:number,r:number,m=defaultMaterial){
  add(new T.CircleGeometry(r,high?24:16).translate(x,y,z),c,m)
 }
 function finish(){
  for(const [m,gs] of parts){
   const merged=mergeGeometries(gs)
   gs.forEach(g=>g.dispose());parent.add(new T.Mesh(merged,m))
  }
  parts.clear()
 }
 return {add,slab,bar,disk,finish}
}

// Three instrument faces occupy one texture. Needle pivots use these same fractions.
const gauges=[
 {x:-.134,r:.049,max:8,n:8,title:'× 1000',accent:'#fe9a59'},
 {x:0,r:.073,max:120,n:6,title:'km/h',accent:'#baf6ee'},
 {x:.134,r:.049,max:1,n:4,title:'FUEL',accent:'#fe9a59'}
]
const sweep=pi*1.52,low=pi*1.26
function instruments(high:boolean){
 const c=document.createElement('canvas'),p=c.getContext('2d')!
 c.width=high?1024:512;c.height=c.width*3/8
 p.scale(c.width/420,c.height/157.5);p.translate(210,78.75)
 p.fillStyle='#10151a';p.fillRect(-210,-79,420,158)
 p.textAlign='center';p.textBaseline='middle'
 for(const {x,r,max,n,title,accent} of gauges){
  p.save();p.translate(x*1000,0)
  const size=r*1000,face=p.createRadialGradient(0,0,1,0,0,size)
  face.addColorStop(0,'#1b3338');face.addColorStop(.8,'#0c191e');face.addColorStop(1,'#21363b')
  p.fillStyle=face;p.beginPath();p.arc(0,0,size,0,tau);p.fill()
  p.strokeStyle='#526567';p.lineWidth=1.3;p.stroke()
  for(let j=0;j<=n*5;j++){
   const a=low-sweep*j/(n*5),u=Math.cos(a),v=-Math.sin(a),big=j%5===0
   const c=j>=n*4&&max!==1?'#ff643c':accent
   p.strokeStyle=c;p.lineWidth=big?2:.78;p.beginPath()
   p.moveTo(u*(size-4),v*(size-4));p.lineTo(u*(size-(big?14:9)),v*(size-(big?14:9)));p.stroke()
   if(big){
    p.font='bold '+(max===120?12:9)+'px sans-serif';p.fillStyle=c
    const label=max===1?['E','','½','','F'][j/5]:String(Math.round(max*j/(n*5)))
    p.fillText(label,u*(size-22),v*(size-22))
   }
  }
  p.font='bold 8px monospace';p.fillStyle='#afc9bd';p.fillText(title,0,size*.51)
  if(max===120){
   p.fillStyle='#070d0e';p.fillRect(-22,43,44,13)
   p.font='bold 10px monospace';p.fillStyle='#e2bc82';p.fillText('121226',0,50)
  }
  p.restore()
 }
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return texture
}

export function coupe(scene:T.Group,glow:T.Texture,high:boolean){
 const body=group(scene);body.name='Litorale · 12/12'
 const lacquer=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:47,specular:0x8eabb4,emissive:0x03080a})
 const matte=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:13,specular:0x32353c,emissive:0x040608})
 const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const stop=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0xbb4939})
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.068,depthWrite:false,forceSinglePass:true})
 const shell=batch(body,high,lacquer)
 const outline=new T.CatmullRomCurve3([
  V(.731,.714,-2.14),V(.842,.737,-2.094),V(.901,.78,-1.936),V(.952,.846,-1.342),
  V(.904,.883,-.79),V(.921,.878,.31),V(.966,.901,1.35),V(.906,.852,1.95),V(.781,.803,2.127)
 ])
 const sections=outline.getPoints(high?120:84)
 const skirt=(z:number)=>.264+Math.sqrt(Math.max(0,.39**2-(Math.abs(z)-axle)**2))
 const skin=sections.map(({x:w,y:h,z})=>{
  const base=skirt(z),a=h-.103,outer=(s:number)=>[
   [s*w*.934,base,z],[s*w,base+.055,z],[s*w*1.012,a-.045,z],[s*w,a,z],
   [s*w*.984,h-.046,z],[s*w*.94,h-.012,z],[s*w*.815,h,z],[s*w*.431,h+.016,z]
  ]
  return [...outer(-1),[0,h+.019,z],...outer(1).reverse()]
 })
 shell.add(loft(skin),enamel)
 shell.slab(ink,0,.298,0,1.576,.158,3.994,.059,matte)
 shell.slab(jade,0,.491,-2.068,1.539,.467,.177,.066)
 shell.slab(jade,0,.529,2.049,1.61,.541,.165,.075)
 shell.slab(seal,0,.601,-2.164,1.428,.174,.031,.015,matte)
 shell.slab(seal,0,.643,2.134,1.49,.182,.036,.015,matte)
 for(const s of sides){
  // Chrome bumpers with black impact strips.
  shell.slab(steel,0,.353,s*2.087,1.782,.133,.216,.054)
  shell.slab(seal,0,.356,s*2.192,1.714,.054,.018,.008,matte)
  shell.slab(seal,s*.974,.922,-.738,.208,.108,.122,.043,matte)
  shell.slab(steel,s*.977,.916,-.676,.18,.08,.008,.003)
  shell.bar(seal,[[s*.852,.85,-.805],[s*.96,.894,-.749]],.023,matte)
  const rail=sections.filter((_,i)=>i%6===0)
  shell.bar(steel,rail.map(({x,y,z})=>[s*x*1.007,y-.104,z]),.009)
  shell.bar(ink,rail.map(({x,y,z})=>[s*x*.943,y-.008,z]),.004,matte)
  for(const sign of sides){
   const arch:number[][]=[]
   for(let j=0;j<=18;j++)arch.push([s*(.956+.018*Math.sin(pi*j/18)),.267+.437*Math.sin(pi*j/18),sign*axle+.393*Math.cos(pi*j/18)])
   shell.bar(ink,arch,.018,matte)
  }
  shell.bar(steel,[[s*.874,.273,-.91],[s*.901,.271,.04],[s*.893,.284,.92]],.012)
  shell.bar(ink,[[s*.947,.787,.617],[s*.949,.65,.617],[s*.917,.329,.533],[s*.91,.313,-.68],[s*.921,.597,-.727],[s*.935,.765,-.74]],.006,matte)
  shell.slab(steel,s*.949,.689,.448,.038,.029,.173,.013)
  shell.bar(jade,[[s*.842,.852,-1.15],[s*.799,1.073,-.879],[s*.693,1.438,-.405],[s*.663,1.483,-.302]],.039)
  shell.bar(steel,[[s*.875,.862,-1.149],[s*.83,1.1,-.884],[s*.715,1.453,-.412]],.009)
  shell.bar(seal,[[s*.846,.873,.661],[s*.694,1.474,.551]],.037,matte)
  shell.bar(jade,[[s*.67,1.489,-.328],[s*.688,1.52,.045],[s*.672,1.481,.69],[s*.733,1.317,1.014],[s*.852,.921,1.576]],.047)
  shell.add(loft([[[s*.692,1.467,.699],[s*.84,.903,.989]],[[s*.735,1.309,1.041],[s*.85,.901,1.327]],[[s*.827,.967,1.491],[s*.851,.903,1.557]]]),jade)
  shell.add(loft([[[s*.798,1.061,-.88],[s*.832,.891,-1.053]],[[s*.686,1.451,-.366],[s*.84,.903,-.42]],[[s*.693,1.457,.581],[s*.844,.901,.669]],[[s*.692,1.467,.699],[s*.84,.903,.989]]]),0x679cb8,glass)
  for(let j=0;j<2;j++){
   const x=s*(.448+j*.198)
   shell.disk(steel,x,.593,-2.187,.096)
   shell.disk(ivory,x,.593,-2.193,.079,light)
   for(let k=-2;k<=2;k++)shell.slab(0xf8c879,x+k*.025,.593,-2.195,.004,.119,.001,0,light)
  }
  shell.slab(0x641d2a,s*.499,.641,2.154,.48,.134,.02,.009,matte)
  for(let j=0;j<3;j++){
   shell.slab(0xff5d3b,s*.47,.605+j*.039,2.165,.373,.024,.004,0,stop)
  }
  shell.slab(ember,s*.698,.641,2.165,.052,.109,.004,0,light)
  shell.slab(seal,s*.584,.231,2.092,.133,.081,.237,.039,matte)
  shell.slab(steel,s*.584,.231,2.208,.127,.072,.022,.011)
  shell.slab(ink,s*.584,.231,2.222,.105,.054,.009,.004,matte)
 }
 for(let i=0;i<6;i++)shell.slab(steel,0,.529+i*.024,-2.187,.588,.006,.007)
 shell.slab(0xefddb0,0,.55,2.163,.407,.106,.017,.007)
 for(let j=0;j<5;j++)shell.slab(ink,-.094+j*.047,.55,2.175,.021,.056,.005,0,matte)
 shell.slab(0x37bcc3,0,.604,-2.193,.054,.054,.012,0,light,0,pi/4)
 shell.add(loft([[-.427,1.46,.654],[-.339,1.498,.693],[.063,1.54,.706],[.61,1.505,.69],[.744,1.456,.652]].map(([z,y,w])=>
  [-1,-.91,-.6,0,.6,.91,1].map(x=>[x*w,y+.039*(1-x*x),z]))),jade)
 // A gently curved windscreen. The centre is almost clear and the wet rim catches moonlight.
 const wind=(u:number,t:number)=>[u*(.84-.164*t),.905+.568*t+.017*(1-u*u),-1.159+.74*t-.055*(1-u*u)]
 const row=[-1,-.72,-.3,0,.3,.72,1]
 shell.add(loft([0,.46,1].map(t=>row.map(x=>wind(x,t)))),0x698dae,glass)
 shell.add(loft([row.map(x=>[x*.654,1.464,.747]),row.map(x=>[x*.837,.881,1.562])]),0x6381a8,glass)
 for(const t of [0,1])shell.bar(seal,row.map(x=>wind(x,t)),.019,matte)
 for(const s of sides)shell.bar(seal,[[.036+s*.382,.957,-1.104],[.282+s*.382,.994,-1.081]],.009,matte)

 // Upholstery, headrests and fluted door cards. Keep the driver's eye forward of the seat.
 for(const s of sides){
  const x=s*.4
  shell.slab(leather,x,.854,.001,.641,.116,.681,.046,matte)
  shell.slab(leather,x,1.016,.299,.613,.562,.163,.068,matte,.103)
  shell.slab(ink,x,1.332,.351,.38,.187,.153,.071,matte)
  for(const a of sides){
   shell.slab(seal,x+a*.257,1.033,.237,.115,.49,.174,.054,matte,.103)
   shell.bar(steel,[[x+a*.095,1.191,.32],[x+a*.095,1.326,.34]],.011)
  }
  for(let i=0;i<6;i++)shell.slab(0x46525a,x-.157+i*.063,1.059,.208,.051,.365,.035,.017,matte,.103)
  shell.slab(leather,s*.811,.768,0,.076,.294,1.56,.027,matte)
  shell.slab(ink,s*.791,.867,.11,.079,.049,.65,.021,matte)
 }
 shell.slab(ink,0,1.366,-.789,.241,.077,.029,.012,matte)
 shell.slab(0x334a5a,0,1.366,-.773,.221,.062,.007,.003)
 shell.bar(ink,[[0,1.388,-.805],[0,1.465,-.466]],.008,matte)
 shell.slab(carbon,0,.928,-.873,1.657,.216,.494,.059,matte)
 shell.slab(ink,0,1.014,-.87,1.616,.068,.431,.031,matte)
 shell.slab(0x463329,0,.94,-.616,1.57,.108,.028,.012,matte)
 shell.slab(steel,0,1.001,-.609,1.554,.009,.012)
 shell.slab(carbon,0,.788,-.516,.25,.331,.267,.033,matte)
 for(const x of [-.681,.018,.645]){
  shell.slab(seal,x,.947,-.593,.154,.08,.019,.008,matte)
  for(let j=0;j<5;j++)shell.slab(0x57646b,x,.919+j*.014,-.58,.143,.005,.009,0,matte)
 }
 shell.slab(ink,.017,.842,-.38,.194,.113,.021,.009,matte)
 for(const s of sides)shell.disk(steel,.017+s*.067,.844,-.362,.019)
 for(let i=0;i<13;i++)shell.slab(i<9?amber:0x513a21,-.022+i*.007,.855,-.367,.004,.014,.002,0,light)
 // The binnacle sits just ahead of the wheel, with its top below the near-road sightline.
 shell.slab(ink,dashX,1.004,-.793,.493,.214,.381,.048,matte)
 shell.slab(0x151b21,dashX,1.099,-.772,.456,.038,.311,.017,matte)
 shell.slab(0x070b11,dashX,dashY,dashZ-.012,.445,.178,.018,.009,matte)
 const card=new T.Mesh(new T.PlaneGeometry(.42,.1575),new T.MeshBasicMaterial({map:instruments(high)}))
 card.position.set(dashX,dashY,dashZ);body.add(card)
 const needles=gauges.map(({x,r},i)=>{
  const hand=group(body,dashX+x,dashY,dashZ+.005),basis=batch(hand,high,light)
  basis.slab(i===1?0xff5425:0xff9a47,r*.34,0,0,r*.98,.003,.001)
  basis.disk(0xdac597,0,0,.001,.006);basis.finish()
  shell.add(new T.TorusGeometry(r+.001,.0035,6,high?48:30).translate(dashX+x,dashY,dashZ+.005),steel)
  return hand
 })
 const wheel=group(body,dashX,.987,-.432),steering=batch(wheel,high,matte)
 wheel.rotation.x=-.36;wheel.scale.setScalar(1.04)
 steering.add(new T.TorusGeometry(.181,.014,high?12:7,high?56:36),seal)
 steering.add(new T.TorusGeometry(.17,.002,5,40).translate(0,0,.008),0xa75e30)
 for(let j=0;j<3;j++){
  const a=[-.14,pi+.14,-pi/2][j]
  steering.slab(0x879293,.094*Math.cos(a),.094*Math.sin(a),0,.149,.032,.011,.005,matte,0,a)
  for(let i=0;i<3;i++){
   const l=.083+i*.029
   steering.disk(seal,l*Math.cos(a),l*Math.sin(a),.006,.008)
  }
 }
 steering.slab(carbon,0,0,.013,.112,.072,.036,.017)
 steering.slab(steel,0,0,.033,.026,.026,.004,0,matte,0,pi/4)
 steering.finish()
 shell.bar(seal,[[dashX,.951,-.698],[dashX,.987,-.432]],.039,matte)
 shell.bar(seal,[[dashX,.965,-.537],[dashX-.212,1.008,-.559]],.012,matte)
 shell.finish()

 // One merged wheel, shared by four hubs. The body banks independently in world space.
 const tyre=group(body),rolling=batch(tyre,high,matte)
 const profile=[[.207,-.112],[.265,-.113],[.31,-.095],[radius,-.071],[radius,.071],[.31,.095],[.265,.113],[.207,.112]]
 rolling.add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),high?44:28).rotateZ(pi/2),seal)
 for(const s of sides){
  rolling.add(new T.TorusGeometry(.211,.018,6,32).rotateY(pi/2).translate(s*.103,0,0),steel)
  rolling.add(new T.CylinderGeometry(.201,.201,.015,24).rotateZ(pi/2).translate(s*.066,0,0),ink)
  rolling.add(new T.CylinderGeometry(.063,.063,.056,18).rotateZ(pi/2).translate(s*.101,0,0),steel)
  for(let j=0;j<12;j++){
   const a=tau*j/12
   rolling.bar(0x8997a2,[[s*.108,.042*Math.cos(a),.042*Math.sin(a)],[s*.101,.204*Math.cos(a+.134),.204*Math.sin(a+.134)]],.016)
   if(!(j%2))rolling.slab(ink,s*.129,.041*Math.cos(a),.041*Math.sin(a),.016,.012,.012)
  }
 }
 rolling.finish()
 const hubs=[tyre,...Array.from({length:3},()=>{const t=tyre.clone();body.add(t);return t})]
 hubs.forEach((v,j)=>v.position.set(j%2 ? .855:-.855,radius,j<2?-axle:axle))
 const beam=new T.SpotLight(0xffebc3,96,39,.63,.66,1.21)
 beam.position.set(0,.62,-2.23);beam.target=group(body,0,-.58,-24);body.add(beam)
 const flares=sides.map(s=>{
  const make=(c:number,z:number,a:number)=>{
   const m=new T.SpriteMaterial({map:glow,color:c,depthWrite:false,transparent:true,opacity:a,blending:T.AdditiveBlending})
   const v=new T.Sprite(m);v.position.set(s*.559,.617,z);body.add(v);return v
  }
  const front=make(0xffedc4,-2.222,.49),rear=make(0xff2922,2.218,.55)
  front.scale.set(1.37,.64,1);rear.scale.set(1,.54,1)
  return {front,rear}
 })
 function update(metres:number,speed:number,braking:boolean){
  const v=Math.abs(speed),angle=-metres/radius%tau
  for(const hub of hubs)hub.rotation.x=angle
  const road=v*3.6,gear=Math.min(5,Math.floor(road/22))
  const readings=[v?Math.min(.92,.165+(road-gear*18)*.019):0,Math.min(1,road/120),.68-Math.min(.45,Math.abs(metres)*.001)]
  needles.forEach((n,j)=>n.rotation.z=low-sweep*readings[j])
  stop.color.setHex(braking?0xffffff:0xbc6259)
  for(const {rear,front} of flares){
   rear.material.opacity=braking ? .93:.42
   front.material.opacity=beam.intensity>0 ? .65:.19
  }
 }
 update(0,0,false)
 return {body,wheel,beam,update}
}
