import * as T from 'three'
import {festival,number,paint} from './cinema-films'
import type {World} from './api'
import type {CinemaText,Echoes} from './cinema-i18n'
type Preferences=Pick<World,'mild'|'reduced'>
const {cos,sin,PI}=Math
const black=0x100c19,purple=0x422a68,cyan=0x44fff8,pink=0xff375a,gold=0xffbb60,cream=0xfff0ce
const dark=0x21172c,wine=0x681b36
const flip=(v:number)=>Math.max(0,Math.min(1,v))
function canvas(w:number,h:number){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=false;map.minFilter=T.LinearFilter
  return {ctx:c.getContext('2d')!,map}
}
function group(parent:T.Object3D,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
// Architecture and articulations use one draw call per profile, including the crowd.
class Batch {
  private arrays:T.InstancedMesh[]=[]
  private lengths:number[]=[]
  private transform=new T.Object3D()
  private color=new T.Color()
  private up=new T.Vector3(0,1,0)
  private axis=new T.Vector3()
  parent:T.Object3D
  space?:T.Matrix4
  max:number
  constructor(parent:T.Object3D,max=460){
    this.parent=parent;this.max=max
  }
  put(shape:number,col:number,x:number,y:number,z:number,X:number,Y:number,Z:number,ry=0,rx=0,rz=0){
    const t=this.transform
    let m=this.arrays[shape]
    if(!m){
      const geo=shape===2||shape===3?new T.SphereGeometry(1,10,7):
        shape===4?new T.CylinderGeometry(1,1,1,10):
        shape===5?new T.ConeGeometry(1,1,9):
        shape===6?new T.TorusGeometry(1,.17,6,16,PI):
        shape===8?new T.TorusGeometry(1,.021,5,32,PI):
        shape===7?new T.TorusGeometry(1,.12,7,24):new T.BoxGeometry()
      const mat=[0,2,4,5].includes(shape)?new T.MeshToonMaterial():new T.MeshBasicMaterial()
      m=this.arrays[shape]=new T.InstancedMesh(geo,mat,this.max)
      m.frustumCulled=false;this.parent.add(m);this.lengths[shape]=0
    }
    const i=this.lengths[shape]++
    if(i===this.max)throw Error('Cinema scenery exceeds instance budget')
    t.position.set(x,y,z);t.scale.set(X,Y,Z)
    if(shape===4&&ry===Infinity)t.quaternion.setFromUnitVectors(this.up,this.axis)
    else t.rotation.set(rx,ry,rz,'YXZ')
    t.updateMatrix()
    if(this.space)t.matrix.premultiply(this.space)
    m.setMatrixAt(i,t.matrix);m.setColorAt(i,this.color.setHex(col))
  }
  bar(col:number,r:number,x:number,y:number,z:number,X:number,Y:number,Z:number){
    this.axis.set(X-x,Y-y,Z-z)
    const len=this.axis.length();this.axis.normalize()
    this.put(4,col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,Infinity)
  }
  begin(){this.lengths.fill(0)}
  end(){this.arrays.forEach((m,j)=>{m.count=this.lengths[j];m.instanceMatrix.needsUpdate=true;m.instanceColor!.needsUpdate=true})}
}
function panel(p:T.Group,x:number,y:number,z:number,width:number,height:number,text:string,bg:string,fg:string,ry=0){
  const {ctx,map}=canvas(512,Math.round(512*height/width))
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,ctx.canvas.height)
  ctx.font='900 '+Math.floor(ctx.canvas.height*.73)+'px sans-serif'
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(text,256,ctx.canvas.height*.54,476)
  const plane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
  plane.position.set(x,y,z);plane.rotation.y=ry;p.add(plane)
  return plane
}
function doubleDoor(p:T.Group,z:number,w:number,h:number,trim:number){
  return [-1,1].map(s=>{
    const door=group(p,s*w/2,0,z),b=new Batch(door,16)
    b.put(0,black,-s*w/4,h/2,0,w/2,h,.11)
    b.put(0,wine,-s*w/4,h/2,.055,w*.43,h-.18,.04)
    b.put(1,trim,-s*.935*w/2,h/2,.084,.016,h-.25,.015)
    b.put(1,trim,-s*w/4,1.12,.1,w*.37,.036,.08)
    b.end();return door
  })
}
function beams(p:T.Group,x:number,y:number,z:number,target:T.Vector3,w:number,h:number,color:number,opacity=.04){
  const geometry=new T.CylinderGeometry(.02,1,1,24,1,true)
  geometry.translate(0,-.5,0);geometry.rotateX(PI/2)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,target.distanceTo(mesh.position));mesh.lookAt(mesh.position.clone().multiplyScalar(2).sub(target));p.add(mesh)
  return mesh
}
function ravePoster(parent:T.Group,high:boolean){
  // Printed in three simulated passes. No external fonts, logos or image sources.
  const {ctx:g,map}=canvas(high?1536:768,high?768:384)
  g.scale(g.canvas.width/1536,g.canvas.height/768)
  function poly(fill:string,...p:number[]){
    g.fillStyle=fill;g.beginPath();g.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.closePath();g.fill()
  }
  function dot(x:number,y:number,r:number,color:string,w=0){
    g.beginPath();g.ellipse(x,y,r,r,0,0,2*PI)
    if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
  }
  function type(text:string,x:number,y:number,size:number,color:string){
    g.font='900 '+size+'px sans-serif';g.textAlign='center';g.fillStyle=color;g.fillText(text,x,y,1450)
  }
  const deep='#1c1027',cream='#ffdb9a',warm='#ff465c',ice='#4ff7df'
  g.fillStyle=deep;g.fillRect(0,0,1536,768)
  for(let i=0;i<32;i++){
    const a=PI*i/16,r=i%3===0?1023:660+i*8
    poly(i%2?'#79213a':'#472542',768,383,768+cos(a)*r,383+sin(a)*r,768+cos(a+.12)*r,383+sin(a+.12)*r)
  }
  // Coarse variable-radius halftones along the two printed edges.
  for(let i=0;i<86;i++)for(let j=0;j<42;j++){
    if(i>19&&i<66)continue
    dot(i*18,j*18,1+5*Math.abs(i-44)/45,i%2?'#250f21':'#12091f')
  }
  type('XVII',768,632,705,'#270c25')
  type('XVII',752,612,705,warm)
  type('XVII',726,586,705,cream)
  g.save();g.translate(759,368);g.rotate(-.16)
  for(const s of [-1,1]){
    poly(deep,0,-184,318*s,0,0,184)
    poly(ice,0,-143,262*s,0,0,143)
    for(let j=0;j<9;j++){
      const left=324+j*37
      poly(deep,s*left,-80+j*8,s*(left-57),76-j*7,s*(left-40),69-j*7,s*(left+27),-77+j*8)
    }
  }
  dot(0,0,132,deep)
  for(let i=0;i<6;i++)dot(0,0,117-i*10,i%2?warm:cream,5)
  dot(-14,28,21,cream)
  g.restore()
  type('N U L L    H O U R      /      E N D    O F    S I G N A L',768,721,33,ice)
  g.fillStyle=warm;g.fillRect(31,35,1474,8)
  const mat=new T.MeshBasicMaterial({map})
  const backdrop=new T.Mesh(new T.PlaneGeometry(14.36,7.18),mat)
  backdrop.position.set(-7.45,1.08,-25.5);parent.add(backdrop)
  for(let i=0;i<4;i++){
    const flyer=new T.Mesh(new T.PlaneGeometry(4.31,2.155),mat)
    flyer.rotation.y=-PI/2;flyer.position.set(1.784,1.85,.88-i*5.52);parent.add(flyer)
  }
}
export function club(parent:T.Scene,high:boolean,prefs:Preferences){
  const p=group(parent),b=new Batch(p,1100),crowd=new Batch(p,high?1500:700)
  b.put(0,black,-6,-3.68,-10,24,.25,35)
  b.put(0,dark,-6,6,-10,24,.12,35)
  b.put(0,black,-17,1,-10,.3,13,35)
  b.put(0,purple,1.94,1,-10,.26,11,35)
  b.put(0,dark,-6,1,-26,24,12,.24)
  b.put(0,black,-6,1,7,24,12,.24)
  b.put(0,black,0,-.18,-7,3.8,.36,28)
  ravePoster(p,high)
  // Narrow gantry with sight line over the floor.
  for(let i=0;i<27;i++){
    const z=5.5-i*.92
    b.put(0,i%2?0x2d1f45:dark,0,.001,z,3.61,.024,.91)
    for(const s of [-1,1]){
      b.put(0,0x522d55,s*1.41,.016,z,.39,.016,.84)
      for(let j=0;j<5;j++)b.put(0,black,s*1.41,.028,z+.16*(j-2),.23,.009,.038)
      if(i%4===0)b.put(1,0x995875,s*.148,.019,z,.048,.009,.449,s*.74)
    }
    if(i%3===1){
      b.put(0,black,1.74,4.24,z,.54,.29,2.79)
      b.put(0,black,-1.62,4.14,z,.45,.27,2.79)
      for(let k=0;k<8;k++)b.put(0,0x503054,-1.62,4.41,z+(k-4)*.35,.116,.48,.087,0,k%2?.82:-.82)
      for(let k=0;k<4;k++)b.put(1,i%2?0x55cec9:0xe67863,1.433,4.21,z+(k-2)*.36,.06,.12,.19)
    }
    b.put(1,pink,1.73,.024,z,.04,.025,.91)
    b.put(1,cyan,-1.69,.035,z,.025,.029,.88)
    b.put(0,dark,-1.69,.535,z,.048,1.08,.055)
    if(i%3===0){
      b.put(0,black,1.77,2,z,.17,4,.28)
      b.put(1,i%2?cyan:pink,1.668,2,z,.018,2.73,.055)
      b.put(0,black,-5.7,5.3,z,16,.47,.29)
      for(let j=0;j<4;j++)b.put(0,0x241d2c,-3.3-j*3.1,4.63,z,.36,.91,.39,0,.68,j*.43)
      b.put(1,cyan,-5.7,5.06,z,11,.05,.1)
    }
  }
  for(const h of [.33,1.03])b.put(0,black,-1.69,h,-6.5,.075,.08,26)
  b.put(1,cyan,-1.69,1.074,-6.5,.04,.017,26)
  for(const x of [-1.46,1.46])b.put(1,pink,x,1.72,-19,.09,3.44,.14)
  b.put(1,pink,0,3.45,-19,3.04,.08,.14)
  b.put(0,black,0,2,-20,4,7,.2)
  panel(p,0,3.83,-18.88,2.16,.47,'C I N E   XVII','#170f1e','#fff4cf')
  const doors=doubleDoor(p,-19,2.84,3.45,gold)
  const entrance=doubleDoor(p,2,3.63,4,pink)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=-9+s*(5.6+i%2*1.63),y=-2.46+Math.floor(i/2)*1.95
      b.put(0,dark,-15,y,z,1.4,1.9,1.57)
      b.put(4,black,-14.22,y,z,.69,.19,.69,0,0,PI/2)
      b.put(7,pink,-14.08,y,z,.57,.57,.57,PI/2)
      b.put(2,black,-14.07,y,z,.12,.27,.27)
    }
  }
  for(let i=0;i<6;i++)b.put(7,i%2?cyan:pink,-14.82-i*.18,.29,-9,1.25+i*.61,1.25+i*.61,.41,PI/2)
  b.put(0,black,-14.2,-2.36,-9,2,2.5,8)
  for(let i=0;i<67;i++)b.put(1,i%3?pink:cyan,-13.17,-2.39,-12.78+i*.114,.05,.37+Math.abs(sin(i)*1.36),.055)
  panel(p,-14,.48,-9,5.7,1.18,'NULL   HOUR','#1e0f32','#f3ff60',PI/2)
  for(let i=0;i<19;i++){
    b.put(1,purple,-2.1-.78*i,-3.54,-10,.036,.034,27)
    b.put(1,purple,-9,-3.54,-23+i*1.47,15,.034,.036)
  }
  for(let i=0;i<7;i++){
    const x=-2.2-i*1.96
    b.put(0,0x2a1325,x,-2.36,-23.53,1.88,2.25,1.33)
    b.put(7,i%2?gold:pink,x,-2.16,-22.79,.596,.596,.18)
    b.put(2,black,x,-2.16,-22.81,.49,.49,.11)
    b.put(1,i%2?pink:gold,x,-1.24,-22.85,1.74,.06,.06)
  }
  b.end()
  const wash=new T.PointLight(0xff267f,29,17);wash.position.set(-6,.4,-12);p.add(wash)
  const sky=new T.PointLight(0x60fff8,28,20);sky.position.set(-9,.7,-3);p.add(sky)
  const lights=Array.from({length:high?10:5},(_,i)=>beams(p,-15,4.7,2-i*2.7,new T.Vector3(-3,-3.34,-10),1.6,.65,i%2?pink:cyan,.098))
  const footlights=Array.from({length:high?7:4},(_,i)=>
    beams(p,-2.2-i*(high?1.96:3.88),-1.23,-22.77,new T.Vector3(-3+i*.55,5.45,-13),.7,1.5,i%2?gold:pink,.072))
  function animate(seconds:number,turn:number,enter:number,leave:number){
    footlights.forEach((v,i)=>{v.rotation.y=PI+phaseShift(i,seconds)})
    function phaseShift(i:number,t:number){return (prefs.reduced?.12:.56)*sin(i*.28+t*.6)}
    entrance.forEach((d,i)=>d.rotation.y=(i?1:-1)*enter*1.58)
    doors.forEach((d,i)=>d.rotation.y=(i?1:-1)*leave*1.57)
    const beat=seconds*2.5*PI,phase=prefs.reduced?.28:1
    wash.intensity=28+10*phase*sin(beat*.5)
    lights.forEach((light,i)=>{
      light.rotation.y=-PI/2+phase*.6*sin(i*.88+seconds*.74)
      light.rotation.x=-.58+phase*.12*cos(i*.6+seconds)
      light.rotation.order='YXZ'
    })
    crowd.begin()
    const n=high?88:40
    for(let i=0;i<=n;i++){
      const witness=i===n,row=i%(high?8:5),col=Math.floor(i/(high?8:5))
      const x=witness?-2.12:-3-row*(high?1.32:2.17)-.18*sin(i)
      const z=witness?-15.9:1-col*(high?2.16:2.93)-.41*cos(2*i)
      const pulse=beat+.7*sin(i*7)+i%3*PI
      const k=phase*(1-turn)
      const y=witness?-1.42+turn*1.75:-3.51+.105*k*(.5+.5*cos(pulse*2))
      const angle=Math.atan2(-15.53-z,-.84-x)
      const ry=-1.52+.28*sin(i+seconds*.5)*k+turn*(PI-angle)
      const C=cos(ry),S=sin(ry)
      const tint=[cyan,pink,0xecc439,0xb6abff,0xdfeed8][i%5]
      const sway=sin(pulse)*.17*k,hip=y+.86+.1*cos(2*pulse)*k
      const top=hip+.53+(i%4)*.042
      const X=x+sway*C,Z=z-sway*S
      for(const s of [-1,1]){
        const u=.13*s,q=.23*s
        crowd.bar(dark,.073,X+C*u,hip,Z-S*u,x+C*q,y+.11,z-S*q)
        crowd.put(0,tint,x+C*q+S*.07,y+.066,z-S*q+C*.07,.156,.121,.34,ry)
        const lift=.48*sin(pulse+s)*k+.13*k
        const reach=.26*turn+.14
        const ax=X+C*s*.4+S*reach,az=Z-S*s*.4+C*reach
        crowd.bar(black,.064,X+C*q,top-.12,Z-S*q,ax,top+lift-.23,az)
        crowd.bar(tint,.067,ax,top+lift-.23,az,ax+S*.23,top+lift,az+C*.23)
        crowd.put(2,cream,ax+S*.23,top+lift,az+C*.23,.088,.096,.088)
      }
      crowd.put(0,tint,X,(top+hip)*.5,Z,.44,top-hip,.28,ry,0,.11*sin(pulse)*k)
      const cy=top+.23
      crowd.put(0,black,X,cy,Z,.53,.42,.45,ry,.1*sin(pulse)*k)
      crowd.put(1,tint,X,cy+.189,Z,.57,.032,.47,ry)
      for(const d of [-.118,.118]){
        crowd.put(3,turn>.6?pink:cyan,X+C*d+S*.226,cy+.057,Z-S*d+C*.226,.044,.058,.022,ry)
      }
      if(turn>.31)crowd.put(6,cream,X+S*.236,cy-.153,Z+C*.236,.15,.077,.055,ry)
    }
    crowd.end()
  }
  return {p,animate}
}
export const doorZ=(id:number)=>-4-id*5
export const side=(id:number)=>id%2?1:-1
export function lobby(parent:T.Scene,copy:CinemaText){
  const p=group(parent),b=new Batch(p,1250)
  b.put(0,0x140e19,0,-.12,-44,7,.22,97)
  b.put(0,0x3f1123,0,.001,-44,3.54,.02,97)
  b.put(0,dark,0,5.75,-44,7,.16,97)
  for(const z of [-91.7,3.5])b.put(0,dark,0,2.7,z,7,6,.22)
  for(const s of [-1,1]){
    b.put(0,wine,3.26*s,2.68,-44,.16,6,97)
    b.put(0,dark,3.11*s,.78,-44,.15,1.56,97)
    for(const y of [.23,1.61,4.96])b.put(1,gold,3*s,y,-44,.07,.032,97)
    for(const x of [1.62,1.69])b.put(1,0x996543,x*s,.016,-44,.027,.02,97)
  }
  for(let i=0;i<38;i++){
    const z=2-i*2.5
    b.put(0,black,0,5.24,z,6.6,.47,.23)
    b.put(1,0xffdb9c,0,4.989,z,1.84,.045,.36)
    for(const s of [-1,1]){
      b.put(0,dark,s*2.99,2.77,z,.41,5.55,.34)
      b.put(1,0xed724a,s*2.776,2.99,z,.035,3.6,.055)
      b.put(0,black,s*2.55,4.83,z,.39,1.61,.3,0,0,-s*.76)
      b.put(0,0x55263a,s*2.41,.006,z,1.1,.017,1.88)
      b.put(1,0x773744,s*.43,.016,z,.048,.011,.59,-s*.81)
    }
  }
  const numbers=festival.map((_,i)=>{
    const z=doorZ(i),s=side(i)
    b.put(0,black,2.99*s,1.63,z,.14,3.26,2.19)
    for(const d of [-1,1]){
      b.put(0,0x992943,2.884*s,1.54,z+d*.52,.14,3.04,.94)
      b.put(1,gold,2.79*s,1.26,z+d*.52,.044,.058,.81)
      b.put(1,i%2?cyan:pink,2.76*s,1.64,z+d*1.12,.06,3.28,.046)
    }
    b.put(1,cream,2.77*s,3.28,z,.05,.06,2.32)
    b.put(0,black,2.48*s,2.98,z+1.1,.95,1.22,.13)
    const flag=panel(p,2.48*s,2.98,z+1.184,.88,.97,number(i),'#fbdda6','#2b1220')
    const mark=panel(p,2.75*s,2.11,z,1.58,.85,number(i),'#220e1a','#fff2c8',-s*PI/2)
    return [flag,mark]
  })
  b.end()
  const gate=doubleDoor(p,-91.38,3.2,3.7,cyan)
  panel(p,0,3.97,-91.21,3.33,.75,['it','en'].includes(copy.locale)?'F I N E   /   E X I T':copy.exit.toLocaleUpperCase(copy.locale),'#10101b','#50ffff')
  const lamp=new T.PointLight(0xffcc89,13,13);lamp.position.set(0,4,0);p.add(lamp)
  return {p,lamp,gate,update:(ids:Set<number>)=>{
    numbers.forEach((els,i)=>els.forEach(el=>el.material.color.setHex(ids.has(i)?0x48ffac:0xffffff)))
  }}
}
export function theatre(parent:T.Scene,high:boolean,it:boolean,prefs:Preferences,copy:CinemaText){
  // The walkable footprint stays constant. Rebuild the physical set and auditorium
  // on a door change, reusing the GPU buffers so only one set is resident.
  const p=group(parent),b=new Batch(p,1250)
  const palettes=[
    [0x401623,0x752d2d,0xf5c679], // registry drawers
    [0x222433,0x464859,0xff603a], // measuring rods
    [0x33515e,0x654927,0xffca72], // gilded granary
    [0x163758,0x117668,0x4deee1], // vocal synthesis laboratory
    [0x123644,0x265d48,0xffcc75], // coastal homes
    [0x0d2757,0x155382,0x81edfa], // harbor locks
    [0x23507c,0x496a98,0xffc530], // official weather broadcast
    [0x61214c,0x892b5a,0xffb8b2], // suspended clocks
    [0x252044,0x46357e,0x9fe0ff], // observatory
    [0x4f1434,0x235169,0xffdc91], // ballot boxes
    [0x143540,0x31718d,0xff8557], // sorting line
    [0x4b1f43,0x773370,0xffb1cf], // paper aviary
    [0x15382d,0x3e5855,0xa2e691], // smokestacks
    [0x142957,0x34579a,0x5adedc], // cooling reservoir
    [0x342c28,0x6a3622,0xfab361], // cropped filmstrip
    [0x2a3445,0x35485d,0xff5d6e], // cardiac ward
    [0x2f1844,0x5c215d,0xd1a5ff], // empty balcony
  ]
  function build(id:number){
    b.begin()
    const [walls,fabric,trim]=palettes[id]
    const gala=[0,2,7,9,11,16].includes(id),cold=[3,8,10,13,15].includes(id)
    const box=(c:number,x:number,y:number,z:number,X:number,Y:number,Z:number,a=0)=>b.put(0,c,x,y,z,X,Y,Z,0,0,a)
    const neon=(x:number,y:number,z:number,X:number,Y:number,Z:number,a=0)=>b.put(1,trim,x,y,z,X,Y,Z,0,0,a)
    const round=(x:number,y:number,z:number,r:number,c=trim)=>b.put(7,c,x,y,z,r,r,.1)
    box(black,0,-.12,2,14,.2,20)
    box(walls,0,7.53,2,14,.24,20)
    for(const z of [-7.3,11.86])box(black,0,3.48,z,14,8,.35)
    // Reflected floor stripes, ribs and aisle markers.
    for(let i=0;i<9;i++){
      const z=-5.7+i*2.03
      box(black,0,7.23,z,13,.4,.32)
      if(gala)b.put(8,trim,0,4.14,z,6.35,3.16,1)
      else{
        const h=cold?6.95:6.68
        neon(0,h,z,i%2?7.46:4.89,.054,.096)
        for(const s of [-1,1])box(fabric,s*5.31,h-.11,z,2.77,.31,.37,s*.56)
      }
    }
    for(const s of [-1,1]){
      box(walls,s*6.79,3.5,2,.34,8,19.5)
      for(let i=0;i<19;i++){
        const z=-6.5+i
        const niche=[1.59,5.02,8.45].some((center,i)=>(high||i===0)&&Math.abs(z-center)<1.64)
        if(niche)box(black,s*6.59,3.5,z,.04,7.4,.99)
        else if(gala)b.put(4,fabric,s*6.44,3.5,z,.38,7.5,.53)
        else box(i%2?walls:fabric,s*6.51,3.5,z,.36,7.4,.93)
        neon(s*6.01,.094,z,.14,.08,.56)
        if(!niche&&i%3===0)neon(s*6.022,4.12,z,.035,1.32,.08)
        if(gala)b.put(4,i%2?walls:fabric,s*(4.4+i*.13),3.48,-5.62+.2*sin(i),.171,7.23,.27)
      }
      for(let j=0;j<7;j++){
        const z=-.2+j*1.41
        for(let i=0;i<5;i++){
          const x=s*(1.21+i*.81)
          box(black,x,.23,z,.67,.5,.5)
          box(fabric,x,.52,z,.724,.168,.72)
          const h=gala?1.12:cold?.84:.99
          b.put(0,walls,x,.79,z+.33,.72,h,.18,0,.1)
          b.put(0,fabric,x,.88,z+.197,.64,.65,.13,0,.1)
          if(gala)b.put(2,fabric,x,1.28,z+.29,.35,.17,.086)
          if(cold)neon(x,1.1,z+.41,.29,.031,.047)
          box(black,x+.37,.64,z,.095,.15,.68)
        }
        neon(s*.76,.024,z,.027,.023,1.19)
      }
      // Proscenium wings are outside the 8.42 m screen and behind the performer.
      box(walls,s*5.55,3.42,-5.2,2.53,6.82,.48)
      neon(s*4.32,3.23,-4.78,.033,4.48,.046)
      for(let bay=0;bay<(high?4:2);bay++){
        const x=bay?0:s*5.22,z=bay?0:-4.66
        b.space=bay?new T.Matrix4().makeRotationY(-s*PI/2).scale(new T.Vector3(1.47,1,.52)).setPosition(s*6.59,0,-1.84+bay*3.43):undefined
        box(black,x,3.46,z,1.55,5.75,.22)
        box(walls,x,3.41,z+.14,1.43,5.57,.14)
        const Z=z+.31
        switch(id){
          case 0:
            for(let j=0;j<9;j++){
              const y=1+j*.573
              box(j%2?walls:fabric,x,y,Z,1.37,.515,.14)
              box(black,x,y,Z+.08,.83,.249,.067)
              neon(x,y+.051,Z+.122,.58,.047,.046)
              b.bar(trim,.035,x-.245,y-.071,Z+.16,x+.245,y-.071,Z+.16)
            }
            break
          case 1:
            for(let i=0;i<25;i++){
              const w=i%5?.28:.78
              neon(x+s*(.64-w/2),1+i*.192,Z,w,.039,.1)
            }
            box(0xe63c31,x,3.62,Z+.13,1.61,.3,.2,-s*.34)
            break
          case 2:
            b.put(4,cream,x,3.3,Z,.528,4.64,.53)
            for(let j=0;j<6;j++)b.put(4,j%2?trim:fabric,x,j<3?1-.12*j:5.27+.12*(j-3),Z,.58+(j%3)*.06,.105,.63)
            for(let i=-2;i<3;i++)b.put(4,0xb7a078,x+i*.18,3.16,Z+.49-Math.abs(i)*.068,.046,4.06,.041)
            break
          case 3:
            for(let j=0;j<4;j++){
              const y=1.38+j*1.27
              box(black,x,y,Z,1.39,1.19,.25)
              round(x,y,Z+.18,.466)
              b.put(2,fabric,x,y,Z+.203,.373,.373,.141)
              b.put(3,trim,x,y,Z+.33,.099,.099,.04)
            }
            break
          case 4:
            round(x,4.98,Z,.54)
            neon(x,3.37,Z,.182,2.26,.16)
            for(let j=0;j<3;j++)neon(x+.204*s,2.29+j*.266,Z,.5,.145,.16)
            for(let j=0;j<8;j++)b.put(2,j%2?0x80b571:0x366341,x+.47*sin(j),1.27+j*.28,Z+.116,.103,.38,.158,0,0,1.12*cos(j))
            break
          case 5:
            for(let j=0;j<5;j++)b.put(4,0x4e789f,x-.59+j*.3,3.49,Z,.082,5.96,.1)
            for(let j=0;j<4;j++){
              b.put(6,trim,x,1.75+j*.35,Z+.11,.63,.24,.15)
              box(0x1d7a90,x,1.4+j*.35,Z+.06,1.29,.17,.13)
            }
            round(x,4.6,Z+.16,.48,0xf5774a)
            break
          case 6:
            for(let i=0;i<12;i++){
              const a=PI*i/6
              neon(x+.621*sin(a),4.78+.621*cos(a),Z,.057,.29,.112,-a)
            }
            b.put(3,trim,x,4.78,Z,.37,.37,.23)
            for(let j=0;j<9;j++)b.put(2,0x91adcf,x+.46*sin(j*6.97),3.6+.2*cos(j),Z,.365,.32,.231)
            for(let j=0;j<5;j++)b.put(1,0x84e7ef,x-.42+.23*j,2.57-.14*(j%3),Z,.029,.71,.043,0,0,-.19)
            break
          case 7:
            for(let j=0;j<3;j++){
              const y=1.75+j*1.57
              round(x,y,Z,.634)
              const a=(j+s)*.87
              neon(x+.21*sin(a),y+.21*cos(a),Z,.051,.435,.049,-a)
              neon(x-.14,y+.12,Z,.049,.366,.049,.88)
              for(let k=0;k<12;k++)neon(x+.47*sin(k*PI/6),y+.47*cos(k*PI/6),Z,.026,.076,.045,-k*PI/6)
            }
            break
          case 8:
            for(let j=0;j<3;j++){
              const y=2+j*1.47
              b.put(2,black,x,y,Z,.84,.83,.5)
              b.put(3,cream,x,y,Z+.404,.64,.411,.264)
              b.put(3,trim,x-s*.144,y-.101,Z+.604,.318,.316,.145)
              b.put(3,black,x-s*.144,y-.101,Z+.745,.14,.22,.077)
              b.put(3,cream,x-s*.224,y+.003,Z+.8,.036,.049,.025)
            }
            break
          case 9:
            for(let j=0;j<4;j++){
              const y=1.48+j*1.18
              box(fabric,x,y,Z,1.4,.92,.44)
              neon(x,y+.22,Z+.24,1.09,.054,.046)
              box(cream,x,y+.51,Z+.29,.48,.57,.034,-s*.23)
              box(walls,x,y+.5,Z+.32,.37,.064,.029,-s*.23)
            }
            break
          case 10:
            for(let j=0;j<4;j++){
              const y=1.1+j*1.366
              if(j%2===0)round(x,y,Z,.54)
              else{
                for(const d of [-1,1]){
                  neon(x+d*.47,y,Z,.085,1,.09)
                  neon(x,y+d*.47,Z,1,.085,.09)
                }
              }
              b.put(2,fabric,x,y,Z+.087,.292,.293,.276)
            }
            break
          case 11:
            for(let j=0;j<11;j++){
              const y=1.19+j*.45,X=x+.414*sin(j)
              for(const d of [-1,1])b.put(1,j%3?cream:trim,X+.16*d,y,Z,.398,.14,.118,0,0,d*.48)
              b.put(5,gold,X,y-.12,Z,.069,.29,.12,0,0,PI)
            }
            break
          case 12:
            for(let j=-1;j<2;j++){
              const h=3.14+j*.76,X=x+j*.49
              b.put(4,0x68676e,X,h*.5+.52,Z,.211,h,.212)
              for(let k=0;k<3;k++)b.put(4,trim,X,h+.49-k*.334,Z,.227,.162,.227)
              for(let k=1;k<5;k++)b.put(2,0x415344,X+.068*sin(k),h+.46+k*.34,Z,.22+k*.046,.33,.291)
            }
            break
          case 13:
            for(let j=0;j<10;j++){
              const y=1.29+j*.46
              box(black,x,y,Z,1.534,.412,.311)
              for(let k=0;k<8;k++)box(0x456677,x-.61+k*.174,y,Z+.16,.04,.274,.087)
              b.put(3,j%3?trim:gold,x+.64,y,Z+.2,.047,.047,.047)
            }
            break
          case 14:
            for(let j=0;j<4;j++){
              const y=1.4+j*1.177
              box(fabric,x,y,Z,.966,1.05,.172)
              b.put(3,trim,x,y,Z+.114,.221,.22,.037)
              for(const d of [-1,1])for(let n=0;n<4;n++)neon(x+d*.65,y-.425+n*.266,Z,.16,.125,.095)
            }
            break
          case 15:
            for(let j=0;j<3;j++){
              const y=1.86+j*1.73
              neon(x,y,Z,.298,1.09,.123)
              neon(x,y,Z,1.053,.302,.13)
              round(x,y,Z,.711,0xb8cdda)
            }
            break
          default:
            for(let j=0;j<7;j++){
              const y=1.18+j*.68
              b.put(6,trim,x,y,Z,.67,.284,.143)
              box(fabric,x,y-.09,Z,1.45,.16,.277)
              for(const d of [-1,0,1])b.put(2,black,x+.36*d,y-.046,Z+.11,.158,.22,.131)
            }
        }
        b.space=undefined
      }
    }
    box(walls,0,.15,-4.88,12,.32,3.26)
    neon(0,.3,-3.22,11,.016,.018)
    box(black,0,4.5,-5.99,9.3,6,.9)
    box(fabric,0,6.14,-5.41,12,1,.65)
    neon(0,5.68,-5.064,11,.039,.037)
    for(let k=-13;k<=13;k++){
      const x=k*.33
      if(gala){
        b.put(2,fabric,x,6.36,-4.98,.342,.417+.26*cos(k*.73),.16)
        b.put(3,trim,x,.505,-4.01,.051,.051,.04)
      }else if(cold){
        const h=Math.abs(.56*cos(k*1.7+id))+.11
        neon(x,5.71+h*.5,-4.91,.083,h,.087)
        neon(x,.58,-4.64,.23,.04,.17)
      }else{
        box(walls,x,6.23,-4.9,.252,.82,.133,k*.012)
        neon(x,6.22,-4.82,.024,.72,.041,k*.012)
      }
    }
    b.end()
  }
  const {ctx,map}=canvas(high?1280:768,high?640:384)
  const sheet=new T.PlaneGeometry(8.42,4.21,48,1)
  const attr=sheet.attributes.position
  for(let j=0;j<attr.count;j++)attr.setZ(j,attr.getX(j)**2*.034)
  sheet.computeVertexNormals()
  const screen=new T.Mesh(sheet,new T.MeshBasicMaterial({map,fog:false}))
  screen.position.set(0,3.19,-5.11);p.add(screen)
  const light=new T.PointLight(0xfde5b1,31,16);light.position.set(0,4.8,-1);p.add(light)
  const booth=new Batch(p,32),lamp=new Batch(p,64)
  const actor=group(p),operator=new Batch(actor,80)
  const shaft=beams(p,4.9,2.75,2,new T.Vector3(0,3.2,-4.97),3.93,2.1,cream,.046)
  shaft.rotation.order='YXZ'
  const lens=new T.PointLight(cream,4,4);p.add(lens)
  // A shape cuts across the projector beam in every fourth room.
  const visitor=group(p,0,.33,-4.24),shade=new Batch(visitor,18)
  shade.put(3,black,0,1.01,0,.48,1.18,.21)
  shade.put(3,black,0,2.24,0,.43,.42,.18)
  for(const d of [-1,1]){
    shade.put(5,black,.26*d,2.64,0,.195,.58,.13,0,0,-.52*d)
    shade.put(3,pink,.155*d,2.22,.19,.047,.029,.026)
  }
  shade.end()
  let frame=-1
  function enter(id:number){
    build(id)
    frame=-1
    const s=side(id),x=s*4.94,z=1.89
    booth.begin()
    booth.put(0,black,x,1.1,z,.62,2.21,.66)
    booth.put(0,dark,x,2.56,z,.69,.8,1.27)
    booth.put(3,cream,x,2.75,z-.67,.18,.18,.12)
    booth.put(1,festival[id][4],x,2.36,z+.64,.4,.14,.045)
    booth.end()
    lens.position.set(x,2.77,z-.79)
    shaft.position.set(x,2.75,z-.68)
    shaft.lookAt(2*x,2.3,2*(z-.68)+5.11)
    light.color.setHex(festival[id][4]).lerp(new T.Color(cream),.61)
    actor.position.set(s*4.66,.35,-3.67)
  }
  function animate(id:number,seconds:number,signal=-1){
    const {reduced}=prefs
    const t=seconds*(reduced?.75:2.5),s=side(id),x=s*4.94,z=1.89
    visitor.visible=!prefs.mild&&id%4===2&&seconds>2.9&&seconds<5.68
    if(visitor.visible){
      const f=flip((seconds-2.9)/2.78)
      visitor.position.x=s*(prefs.reduced?3.54:5.22-10.44*f)
      visitor.rotation.z=.13*sin(6.28*f)
      visitor.scale.setScalar(.32+1.02*Math.sin(f*PI))
    }
    const tick=Math.floor(seconds*(reduced?6:12))
    if(frame!==tick){paint(ctx,id,seconds,it,reduced,copy);map.needsUpdate=true;frame=tick}
    lamp.begin()
    for(const d of [-1,1]){
      lamp.put(7,gold,x,3.21,z+d*.44,.415,.415,.415,PI/2)
      for(let j=0;j<5;j++){
        const a=t*d+2*PI*j/5
        lamp.bar(gold,.024,x,3.21,z+d*.44,x,3.21+.4*sin(a),z+d*.44+.4*cos(a))
      }
    }
    lamp.end()
    const col=festival[id][4],dance=t*(2.45+.16*(id%7))+id
    const pulse=sin(dance),k=cos(dance)
    const blink=Math.abs(sin(seconds*1.25+id))<.075,trim=palettes[id][2]
    const h=1.51+(id%4)*.1,hip=.77+.11*pulse,dx=.17*k
    actor.rotation.y=.27*k+(s===1?-.61:.61)
    operator.begin()
    for(const d of [-1,1]){
      operator.bar(black,.078,dx+d*.14,hip,0,d*.19,.39,.06+d*.094*k)
      operator.bar(black,.06,d*.19,.39,.06+d*.094*k,d*.22,.09,.13*d*pulse)
      operator.put(2,gold,d*.22,.09,.09+.13*d*pulse,.15,.11,.21)
      const call=signal>=0&&d===-s
      const elbow=call?h-.47+signal*.49:h-.51+.14*k
      const hand=call?h-.3+signal*.78:h-.24+.26*k*d
      operator.bar(black,.061,-dx*.8+d*.2,h-.37,0,d*.44,elbow,.08)
      operator.bar(black,.052,d*.44,elbow,.08,d*.5,hand,.2)
      operator.put(call?3:2,call&&signal>=.85?cyan:cream,d*.5,hand,.2,.11,.11,.1)
      if(call){
        operator.put(7,signal>=.85?cyan:gold,d*.5,hand,.23,.197,.197,.085)
        if(signal>=.85)operator.put(7,cyan,d*.5,hand,.235,.278,.278,.06)
      }
    }
    operator.put(2,col,dx,hip,0,.34,.23,.22)
    operator.put(0,col,0,(hip+h-.3)/2,0,.44,h-.3-hip,.28,0,0,.35*k)
    operator.put(0,cream,0,h-.51,.155,.052,.25,.03)
    operator.put(2,black,-dx,h,0,.326,.313,.262)
    for(const d of [-1,1]){
      const x=-dx+.13*d
      operator.put(3,cream,x,h,.232,.071,blink?.014:.092,.027)
      if(!blink)operator.put(3,black,x+.021*sin(t),h+.011,.256,.024,.044,.011)
      operator.put(1,trim,x,h+.126,.243,.124,.021,.013,0,0,d*.19*pulse)
      operator.put(2,trim,-dx+d*.309,h-.014,0,.042,.092,.098)
      operator.put(5,trim,-dx*.72+d*.083,h-.342,.166,.074,.148,.086,0,0,d*PI/2)
      if(id%4===0)operator.put(7,gold,x,h,.262,.111,.111,.05)
    }
    operator.put(7,gold,-dx,h-.122,.252,.043,.051+.012*k,.061)
    // Each performer borrows a silhouette from their stage.
    const hat=(x:number,y:number,r:number,H:number,c:number=col)=>operator.put(4,c,x-dx,h+y,0,r,H,r)
    const badge=(x:number,y:number,r:number,c=trim)=>operator.put(3,c,x-dx,h+y,.209,r,r,.041)
    hat(0,.27,.325,.075,trim)
    switch(id){
      case 0:hat(0,.405,.261,.254);hat(0,.552,.285,.062,black);badge(0,.419,.056);break
      case 1:for(let i=-2;i<=2;i++)operator.put(0,cream,i*.094-dx,h+.434,0,.067,.41-(i+2)*.049,.21);break
      case 2:for(let i=-2;i<=2;i++)operator.put(2,cream,i*.099-dx,h+.38+.061*cos(i),0,.136,.146,.199);break
      case 3:operator.put(0,col,-dx,h+.356,0,.518,.163,.43);for(let i=-2;i<=2;i++)badge(i*.08,.37,.025);break
      case 4:operator.put(7,trim,-dx,h+.483,0,.161,.161,.057);badge(0,.32,.053);break
      case 5:hat(0,.344,.324,.14,cream);hat(0,.41,.267,.04);badge(0,.32,.065);break
      case 6:for(let j=0;j<9;j++)badge(.27*cos(j*PI/8),.29+.27*sin(j*PI/8),.046);break
      case 7:operator.put(5,col,-dx,h+.46,0,.236,.52,.223);operator.put(5,trim,-dx,h+.649,0,.17,.247,.155,0,PI);break
      case 8:badge(0,.4,.145,cream);operator.put(3,black,-dx+.04*k,h+.4,.253,.055,.085,.023);break
      case 9:hat(0,.39,.244,.25,black);operator.put(0,cream,-dx,h+.535,0,.24,.15,.06,0,0,.17);break
      case 10:operator.put(0,col,-dx,h+.385,0,.403,.25,.395);break
      case 11:for(const d of [-1,1])operator.put(5,cream,-dx+d*.243,h+.407,0,.14,.53,.144,0,0,-d*.81);break
      case 12:hat(0,.472,.188,.35);hat(0,.602,.207,.061,gold);break
      case 13:hat(0,.38,.244,.202);for(let j=0;j<3;j++)hat(0,.35+j*.067,.248,.021,trim);break
      case 14:for(const d of [-1,1])operator.put(7,trim,-dx+d*.132,h+.431,0,.121,.121,.052);break
      case 15:hat(0,.36,.25,.211,cream);for(const d of [0,1])operator.put(1,pink,-dx,h+.36,.26,.04,.151,.02,0,0,d*PI/2);break
      default:operator.put(5,col,-dx,h+.465,0,.3,.44,.28);badge(0,.662,.058)
    }
    operator.end()
  }
  function restore(seconds:number,recovered:Echoes){
    // A resumed final checkpoint can arrive here without a visit to a screening.
    if(frame<0){enter(0);animate(0,0)}
    const tick=Math.floor(seconds*(prefs.reduced?1:12))
    if(actor.visible||tick!==frame){
      actor.visible=visitor.visible=false
      paint(ctx,0,seconds,it,prefs.reduced,copy,recovered)
      map.needsUpdate=true;frame=tick
    }
  }
  return {p,enter,animate,restore,performer:actor.position}
}
// The usher wears a torn crimson uniform and shakes the bucket when it detects light.
export function usher(parent:T.Group,high:boolean,prefs:Preferences){
  const body=group(parent),head=group(body,0,3.07,.08)
  const coat=new Batch(body,130),face=new Batch(head,100),arms=new Batch(body,90)
  const rim=new T.PointLight(0xff3d40,6.6,4);rim.position.set(0,3,.97);body.add(rim)
  const fur=0x493245,cloth=0x841231,stain=0xa40e22
  coat.put(2,cloth,0,2.1,0,.78,.96,.46)
  coat.put(2,black,0,1.56,0,.49,.46,.39)
  for(const s of [-1,1]){
    coat.put(0,black,s*.22,2.24,.343,.215,1.28,.101,0,0,-s*.302)
    coat.put(2,fur,s*.66,2.51,.1,.39,.39,.35)
    coat.put(0,gold,s*.63,2.73,.32,.49,.086,.2,0,0,s*.14)
    face.put(5,fur,s*.39,.48,-.093,.218,.76,.213,0,0,-s*.56)
    face.put(5,stain,s*.385,.486,.009,.094,.39,.08,0,0,-s*.55)
    face.put(2,black,s*.209,.061,.296,.189,.115,.11)
    face.put(3,pink,s*.209,.045,.396,.083,.05,.04)
    face.put(3,black,s*.209,.045,.432,.014,.033,.01)
    face.put(0,fur,s*.228,.152,.398,.4,.097,.113,0,0,s*.32)
  }
  for(let i=0;i<5;i++)coat.put(3,gold,0,1.82+i*.159,.473,.037,.037,.039)
  coat.end()
  face.put(2,fur,0,.03,0,.58,.54,.42)
  face.put(2,black,0,-.309,.557,.303,.289,.265)
  face.put(2,fur,0,-.067,.566,.352,.163,.36)
  face.put(2,black,0,-.028,.867,.164,.102,.091)
  for(let i=-5;i<=5;i++){
    const x=i*.049
    for(const d of [-1,1])face.put(5,cream,x,-.32+d*.14,.816-x*x*1.72,.028,i%3?.132:.219,.038,0,d>0?PI:0)
    if(i%2)face.put(5,stain,x,-.526,.703,.032,.17+.069*sin(i),.03)
  }
  face.end()
  // Thousands of tapered, downward swept tufts following the skull and shoulder normals.
  let seed=379
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function plume(p:T.Group,x:number,y:number,z:number,r:number,n:number){
    const verts:number[]=[],colors:number[]=[]
    for(let i=0;i<n;i++){
      const u=rnd()*2*PI,v=rnd()*2-1,q=Math.sqrt(1-v*v)
      const dx=cos(u)*q,dz=sin(u)*q
      if(dz>.51)continue
      const X=x+dx*r,Y=y+v*r,Z=z+dz*r*.77,tangent=Math.abs(dz)<.1?(dz<0?-.2:.2):dz
      const len=(.09+.26*rnd())*r/.43,w=.022+.018*rnd()
      verts.push(X+tangent*w,Y,Z-dx*w,X-tangent*w,Y,Z+dx*w,X+dx*.66*len,Y-len*(1-v*.74),Z+dz*len*.48)

      const h=.08+rnd()*.14
      colors.push(h,h*.74,h*.84,h*.5,h*.26,h*.42,.015,.006,.02)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    p.add(new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})))
  }
  plume(head,0,0,0,.55,high?5300:1200)
  for(const s of [-1,1])plume(body,s*.66,2.51,.1,.37,high?1700:480)
  const eye=group(parent),teeth=new Batch(eye,52)
  teeth.put(2,cream,0,0,0,.245,.245,.245)
  teeth.put(3,stain,0,.093,.198,.126,.112,.063)
  teeth.put(3,black,0,.097,.249,.072,.077,.034)
  teeth.put(3,black,0,-.092,.208,.18,.101,.05)
  for(let i=-3;i<=3;i++)for(const d of [-1,1])teeth.put(5,cream,i*.04,-.092+d*.058,.25,.021,.081,.017,0,d>0?PI:0)
  teeth.end()
  let mild:boolean|undefined
  function animate(seconds:number,run:boolean,windup:number){
    if(mild!==prefs.mild){
      mild=prefs.mild
      const mask=(o:T.Object3D)=>{
        if(!(o instanceof T.InstancedMesh))return
        const color=new T.Color()
        for(let i=0;i<o.count;i++){
          o.getColorAt(i,color)
          const k=color.getHex()
          if(k===stain||k===0x524458)o.setColorAt(i,color.setHex(mild?0x524458:stain))
          if(k===pink||k===0xffdc62)o.setColorAt(i,color.setHex(mild?0xffdc62:pink))
        }
        o.instanceColor!.needsUpdate=true
      }
      head.traverse(mask);eye.traverse(mask)
      rim.color.setHex(mild?gold:0xff3d40)
    }
    const phase=seconds*(prefs.reduced?3:run?10:3.6),k=sin(phase)
    head.rotation.z=.12*k+.48*windup;head.rotation.x=.24-.29*windup
    body.position.y=.056*Math.abs(k)
    arms.begin()
    for(const s of [-1,1]){
      const armY=1.44+.17*k*s+(s>0?windup*.6:0)
      arms.bar(cloth,.212,.72*s,2.41,.03,1.02*s,1.97,-.103+.179*k*s)
      arms.bar(fur,.152,1.02*s,1.97,-.103+.179*k*s,.8*s,armY,.65)
      arms.put(2,fur,.8*s,armY,.65,.199,.24,.21)
      arms.bar(black,.203,s*.25,1.46,0,.35*s,.85,.39+.32*s*k)
      arms.bar(fur,.148,.35*s,.85,.39+.32*s*k,.51*s,.2,.55*s*k)
      arms.put(2,black,.51*s,.13,.55*s*k+.12,.21,.15,.37)
      if(s>0){
        arms.put(4,cloth,.75,armY+.16,.91,.375,.697,.375)
        arms.put(7,cream,.75,armY+.51,.91,.389,.39,.39,0,PI/2)
        for(let i=0;i<9;i++){
          const x=.75+.21*cos(i*2.39),y=armY+.49+.124*sin(i*.82+phase*.31),z=.91+.223*sin(i*2.39)
          arms.put(2,cream,x,y,z,.138,.139,.138)
          arms.put(3,mild?0x524458:stain,x,y,z+.124,.073,.073,.037)
          arms.put(3,black,x,y,z+.151,.039,.037,.033)
          const u=i*.698
          arms.put(0,cream,.75+.381*cos(u),armY+.146,.91+.381*sin(u),.028,.596,.08,-u)
        }
      }
    }
    arms.end()
  }
  return {body,eye,animate}
}
