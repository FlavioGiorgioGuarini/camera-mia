import {base} from '../base.ts'
import {clubFrame,danceCell} from './club-track'
import {shutter} from './club-passage'
import {doors} from './cinema-doors'
import {gateZ,thresholdZ,lobbyExit,side,doorZ,hinge,spans,backZ} from './cinema-camera'
import {puppet} from './cinema-puppet'
import {dance} from './club-dance'
import {entrySprite} from './club-preview.ts'
import {clubRig} from './club-rig'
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
export class Batch {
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
// Telescoping brass panels stow in the jambs. All three leaves move
// on parallel tracks and remain on the far side of the player's capsule.
export function pocketGate(p:T.Group,z:number,w:number,h:number,trim:number){
  const n=3,width=w/(2*n)
  const leaves=[-1,1].flatMap(s=>Array.from({length:n},(_,i)=>{
    const leaf=group(p,0,0,z-i*.047),b=new Batch(leaf,40)
    b.put(0,black,0,h/2,0,width+.014,h,.04)
    b.put(0,wine,0,h/2,.021,width-.021,h-.09,.012)
    b.put(1,trim,-s*(width/2-.022),h/2,.03,.013,h-.25,.005)
    b.put(1,0xc4835c,s*width*.38,h/2,.03,.009,h-.44,.005)
    for(const dir of [-1,1]){
      const y=h/2+dir*(.94-i*.18)
      b.put(0,black,0,y,.031,width*.66,.23,.012,0,0,-dir*s*.37)
      b.put(1,trim,0,y,.039,width*.66,.035,.005,0,0,-dir*s*.37)
      for(let j=0;j<3;j++)b.put(1,0xd66a40,0,h/2+dir*(.26+.064*j),.034,width*.31,.018,.01)
    }
    b.put(0,black,0,h/2,.03,width*.64,.21,.01)
    b.put(1,trim,0,h/2,.04,width*.47,.041,.005)
    b.end()
    return {leaf,s,i}
  }))
  function slide(open:number){
    for(const {leaf,s,i} of leaves)leaf.position.x=s*width*(.5+i+open*(n-i))
  }
  slide(0)
  return slide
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
  type('G N L C    T A T O O      /      E N D    O F    S I G N A L',768,721,33,ice)
  g.fillStyle=warm;g.fillRect(31,35,1474,8)
  const mat=new T.MeshBasicMaterial({map})
  const backdrop=new T.Mesh(new T.PlaneGeometry(13.18,6.59),mat)
  backdrop.position.set(-10.31,1.08,-25.5);parent.add(backdrop)
  for(let i=0;i<4;i++){
    const flyer=new T.Mesh(new T.PlaneGeometry(4.31,2.155),mat)
    flyer.rotation.y=-PI/2;flyer.position.set(1.784,1.85,.88-i*5.52);parent.add(flyer)
  }
}
export function club(parent:T.Scene,high:boolean,prefs:World){
  const p=group(parent),b=new Batch(p,1100),crowd=dance(p,high,prefs)
  b.put(0,black,-6,-3.68,-10,24,.25,35)
  b.put(0,dark,-6,6,-10,24,.12,35)
  b.put(0,black,-17,1,-10,.3,13,35)
  b.put(0,purple,1.94,1,-5.75,.26,11,26.5)
  b.put(0,dark,-10.65,1,-26,14.2,12,.24)
  b.put(0,dark,-3.62,1,-22.55,.14,11,7.1)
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
  // A real opening onto the lobby, with opaque side returns.
  for(const s of [-1,1]){
    b.put(0,black,s*2.6,1.39,gateZ-.32,2.36,8.8,.31)
    b.put(0,0x714055,s*1.485,1.7,gateZ-.12,.13,3.4,.34)
    b.put(0,black,s*1.78,1.98,thresholdZ,.106,3.96,.21)
    b.put(1,s===1?pink:cyan,s*1.746,1.82,thresholdZ+.11,.022,3.59,.04)
    b.put(4,black,s*1.74,3.84,thresholdZ+.704,.753,.139,.753,0,0,PI/2)
  }
  b.put(0,black,0,4.59,gateZ-.32,7.15,2.3,.24)
  b.put(0,black,0,.015,gateZ-.041,3.61,.03,.17)
  b.put(4,0x251225,0,3.84,thresholdZ+.704,.631,3.48,.631,0,0,PI/2)
  panel(p,0,3.83,-18.88,2.16,.47,'C I N E   XVII','#170f1e','#fff4cf')
  const doors=pocketGate(p,gateZ,2.84,3.45,gold)
  const entrance=shutter(p,high)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const z=-9+s*(5.6+i%2*1.63),y=-2.46+Math.floor(i/2)*1.95
      b.put(0,dark,-15,y,z,1.4,1.9,1.57)
      b.put(4,black,-14.22,y,z,.69,.19,.69,0,0,PI/2)
      b.put(7,pink,-14.08,y,z,.57,.57,.57,PI/2)
      b.put(2,black,-14.07,y,z,.12,.27,.27)
    }
  }
  const rig=clubRig(p,b,high,prefs)
  b.put(0,black,-14.2,-2.36,-9,2,2.5,8)
  // NOCTURNE's original four-cell AtlasTexture. One plane on the deck,
  // in front of the clock. The changing UV never moves the soles off stage.
  let closed=false
  const loader=new T.TextureLoader()
  function prepare(t:T.Texture){
    t.colorSpace=T.SRGBColorSpace;t.repeat.x=.25
    t.magFilter=T.NearestFilter
    return t
  }
  let atlas=prepare(new T.Texture())
  const guest=new T.Mesh(new T.PlaneGeometry(2.46,3.28),
    new T.MeshBasicMaterial({map:atlas,alphaTest:.42,toneMapped:false}))
  guest.name='Gianluca · NOCTURNE'
  guest.rotation.y=PI/2;guest.position.set(-13.65,.365,-9);p.add(guest)
  async function original(){
    for(let i=0;i<2&&!closed;i++){
      try{
        const full=prepare(await loader.loadAsync(base+'crossing/gianluca-dance.png'))
        if(closed){full.dispose();return}
        full.offset.copy(atlas.offset)
        const old=atlas
        guest.material.map=atlas=full
        old.dispose();return
      }catch{if(i===0&&!closed)await new Promise(ok=>setTimeout(ok,1100))}
    }
  }
  async function start(){
    // Both boot assets are embedded in this chapter. The original sprite
    // replaces the small atlas at the exact same cell when it is decoded.
    const [small]=await Promise.all([loader.loadAsync(entrySprite),crowd.start()])
    if(closed){small.dispose();return []}
    atlas.dispose()
    guest.material.map=atlas=prepare(small)
    void original()
    return [small]
  }
  panel(p,-13.6,2.39,-9,3.6,.64,'Gianluca','#160f29','#8affef',PI/2)
  panel(p,-13.13,-1.58,-9,5.8,.86,'GNLC TATOO','#180d2b','#efff60',PI/2)
  for(const s of [-1,1]){
    b.put(1,cyan,-13.14,-1.58,-9+s*2.99,.038,.96,.069)
    b.put(1,pink,-13.13,-1.15,-9+s*2,.056,.045,3.85)
  }
  for(let i=0;i<19;i++){
    b.put(1,purple,-2.1-.78*i,-3.54,-10,.036,.034,27)
    b.put(1,purple,-9,-3.54,-23+i*1.47,15,.034,.036)
  }
  for(let i=0;i<7;i++){
    const x=-4.6-i*1.6
    b.put(0,0x2a1325,x,-2.36,-23.53,1.88,2.25,1.33)
    b.put(7,i%2?gold:pink,x,-2.16,-22.79,.596,.596,.18)
    b.put(2,black,x,-2.16,-22.81,.49,.49,.11)
    b.put(1,i%2?pink:gold,x,-1.24,-22.85,1.74,.06,.06)
  }
  b.end()
  const wash=new T.PointLight(0xff267f,29,17);wash.position.set(-6,.4,-12);p.add(wash)
  const sky=new T.PointLight(0x60fff8,28,20);sky.position.set(-9,.7,-3);p.add(sky)
  // Fade the stage artwork along with the practical lights. Keep the
  // animated optical plates on their own exposure for the close-up.
  const stage=new Map<T.MeshBasicMaterial|T.MeshToonMaterial,T.Color>()
  p.traverse(o=>{
    if(o instanceof T.Mesh&&(o.material instanceof T.MeshBasicMaterial||o.material instanceof T.MeshToonMaterial))
      stage.set(o.material,o.material.color.clone())
  })
  let last=1
  function animate(seconds:number,turn:number,enter:number,leave:number,shot=turn){
    const gain=1-T.MathUtils.smoothstep(turn,.18,.96)*(.952-.69*T.MathUtils.smoothstep(shot,.8,1))
    if(gain!==last){
      for(const [mat,c] of stage)mat.color.copy(c).multiplyScalar(gain)
      last=gain
    }
    entrance(enter)
    doors(leave)
    const music=clubFrame(prefs.audio?.raveTime?.()??seconds)
    const beat=music.beat*PI,phase=prefs.reduced?0:(1-turn)*(prefs.mild?.27:1)
    if(turn<.5)atlas.offset.x=prefs.reduced?.25:danceCell(music.beat)*.25
    sky.intensity=28-24*turn
    wash.color.setRGB(1,.019+.108*turn,.209-.17*turn)
    wash.intensity=28+phase*(6*music.drive*sin(beat*.5)+4*music.hit)
    rig(beat*2,turn,gain,music)
    crowd.move(seconds,turn,shot,music)
  }
  return {p,animate,start,dispose(){closed=true;crowd.dispose()}}
}
export {doorZ,side}
export function lobby(parent:T.Scene,copy:CinemaText,high:boolean){
  const p=group(parent),b=new Batch(p,1250)
  b.put(0,0x140e19,0,-.12,-44,7,.22,97)
  b.put(0,0x3f1123,0,.001,-44,3.54,.02,97)
  b.put(0,dark,0,5.75,-44,7,.16,97)
  b.put(0,dark,0,2.7,-91.7,7,6,.22)
  const back=new T.Mesh(new T.BoxGeometry(7,6,.22),new T.MeshToonMaterial({color:dark}))
  back.position.set(0,2.7,3.5);p.add(back)
  for(const s of [-1,1]){
    b.put(0,wine,3.26*s,4.41,-44,.16,2.52,97)
    b.put(1,gold,3*s,4.96,-44,.07,.032,97)
    for(const {middle,length} of spans(s)){
      b.put(0,wine,3.26*s,1.57,middle,.16,3.16,length)
      b.put(0,dark,3.11*s,.78,middle,.15,1.56,length)
      for(const y of [.23,1.61])b.put(1,gold,3*s,y,middle,.07,.032,length)
    }
    for(const x of [1.62,1.69])b.put(1,0x996543,x*s,.016,-44,.027,.02,97)
  }
  for(let i=0;i<38;i++){
    const z=2.25-i*2.5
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
    const trim=i%2?cyan:pink
    for(const d of [-1,1]){
      const pillar=z+d*(hinge+.055)
      b.put(0,black,3.02*s,1.61,pillar,.54,3.22,.11)
      b.put(1,gold,2.736*s,1.61,pillar,.032,3.22,.019)
      b.put(1,trim,2.76*s,1.61,pillar+d*.049,.05,3.22,.025)
      for(const y of [.18,3.09])b.put(0,0x84462c,2.99*s,y,pillar,.58,.21,.157)
    }
    b.put(0,black,3*s,3.233,z,.55,.204,2.36)
    b.put(1,cream,2.719*s,3.197,z,.037,.039,2.28)
    b.put(1,trim,2.723*s,3.287,z,.03,.021,2.14)
    b.put(0,black,2.43*s,2.98,z+1.23,.99,1.15,.1)
    b.put(1,gold,2.43*s,2.42,z+1.23,1.01,.028,.14)
    return panel(p,2.43*s,2.98,z+1.285,.88,.97,number(i),'#fbdda6','#2b1220')
  })
  const leaves=doors(p,high)
  b.end()
  const gate=pocketGate(p,lobbyExit,3.2,3.7,cyan)
  panel(p,0,3.97,-91.21,3.33,.75,['it','en'].includes(copy.locale)?'F I N E   /   E X I T':copy.exit.toLocaleUpperCase(copy.locale),'#10101b','#50ffff')
  const lamp=new T.PointLight(0xffcc89,13,13);lamp.position.set(0,4,0);p.add(lamp)
  return {p,lamp,gate,back,swing:leaves.swing,update:(ids:Set<number>)=>{
    leaves.stamp(ids)
    numbers.forEach((el,i)=>el.material.color.setHex(ids.has(i)?0x48ffac:0xffffff))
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
    box(black,0,3.48,-7.3,14,8,.35)
    box(black,0,5.4,backZ,14,4.5,.35)
    for(const s of [-1,1]){
      box(black,s*(7+hinge)*.5,1.55,backZ,7-hinge,3.2,.35)
      neon((hinge+.074)*s,1.53,backZ-.187,.031,3.06,.023)
    }
    neon(0,3.18,backZ-.188,2.26,.044,.026)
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
    // An apron under the winding bench and footlights under the dancer.
    const wing=side(id)
    box(black,wing*4.995,.14,-3.36,1.88,.34,.65)
    neon(wing*4.995,.259,-3.025,1.83,.028,.022)
    for(let i=0;i<8;i++){
      const x=wing*(4.2+i*.226)
      b.put(4,black,x,.326,-3.127,.068,.067,.068)
      b.put(3,trim,x,.37,-3.127,.045,.026,.045)
    }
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
  const stock=new T.Color(cream),tint=new T.Color()
  const booth=new Batch(p,64),lamp=new Batch(p,64)
  const actor=group(p),pose=puppet(new Batch(actor,176),high)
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
  let frame=-1,lastTime=-1,lastSignal=-1,lastBow=0,lastText=false,lastReduced=false
  function enter(id:number){
    build(id)
    frame=lastTime=-1
    const s=side(id),x=s*4.94,z=1.89
    booth.begin()
    booth.put(0,black,x,1.1,z,.62,2.21,.66)
    booth.put(0,dark,x,2.56,z,.69,.8,1.27)
    const ink=festival[id][4]
    // Brass feet, service door, pressure vents, return rollers and reader.
    for(const y of [.055,.172,2.14,2.96]){
      booth.put(0,y===.172||y===2.96?gold:dark,x,y,z,.745,.065,y<1?.83:1.32)
    }
    booth.put(0,wine,x,1.14,z+.339,.52,1.57,.026)
    for(let i=0;i<6;i++)booth.put(1,black,x,1.68-i*.061,z+.36,.396,.028,.012)
    booth.put(7,gold,x,.94,z+.368,.131,.131,.075)
    booth.put(3,ink,x,.94,z+.372,.078,.078,.031)
    booth.put(1,ink,x,2.36,z+.64,.4,.14,.045)
    for(const d of [-1,1]){
      const flank=x+d*.352
      booth.put(1,wine,flank,2.55,z,.026,.594,1.107)
      for(let j=0;j<7;j++)booth.put(1,black,flank+d*.019,2.55,z+.124*j-.372,.012,.39,.066,0,.2)
      booth.bar(gold,.045,x,2.82,z+.225*d,x,3.307,z+d*.44)
      booth.put(4,dark,x,3.307,z+d*.44,.316,.145,.316,0,0,PI/2)
      booth.put(4,gold,x,3.307,z+d*.44,.074,.266,.074,0,0,PI/2)
    }
    // Angle the lens and its cone together, onto the centre of the screen.
    const pivot=new T.Vector3(x,2.75,z-.61)
    const target=new T.Vector3(0,3.19,-5.11)
    const axis=target.clone().sub(pivot).normalize()
    const rim=pivot.clone().addScaledVector(axis,.37)
    booth.bar(black,.185,pivot.x,pivot.y,pivot.z,rim.x,rim.y,rim.z)
    for(const depth of [.193,.282,.346]){
      const a=pivot.clone().addScaledVector(axis,depth),b=a.clone().addScaledVector(axis,.024)
      booth.bar(gold,.2,a.x,a.y,a.z,b.x,b.y,b.z)
    }
    booth.put(3,cream,rim.x,rim.y,rim.z,.148,.148,.148)
    booth.end()
    lens.position.copy(rim).addScaledVector(axis,.22)
    shaft.position.copy(rim)
    shaft.scale.z=target.distanceTo(rim)
    shaft.lookAt(rim.clone().multiplyScalar(2).sub(target))
    tint.setHex(festival[id][4])
    light.color.copy(tint).lerp(stock,.61)
    light.intensity=31
    actor.visible=true
    actor.position.set(s*4.79,.313,-3.869)
    actor.rotation.y=-s*.655
  }
  function projector(id:number,s:number,seconds:number){
    const t=seconds*PI*(6+id%4)/4,x=s*4.94,z=1.89
    lamp.begin()
    for(const d of [-1,1]){
      const X=x-s*.097,Y=3.307,Z=z+d*.44
      lamp.put(7,gold,X,Y,Z,.415,.415,.215,PI/2)
      for(let j=0;j<5;j++){
        const a=t*(d===1?1:.5)+2*PI*j/5
        lamp.bar(gold,.024,X,Y,Z,X,Y+.4*sin(a),Z+.4*cos(a))
      }
    }
    // A few motes close to the lens. Avoid drawing over the movie.
    if(high)for(let i=0;i<22;i++){
      const d=(i+.5)/22,cycle=3.72*i+seconds*PI/4
      const r=.002+.004*(1+cos(cycle))
      lamp.put(3,cream,shaft.position.x*(1-d*.42)+.47*d*sin(cycle),
        shaft.position.y+d*(.16+.52*cos(cycle)),shaft.position.z-d*2.35,r,r,r)
    }
    lamp.end()
  }
  function animate(id:number,seconds:number,signal=-1,bow=0,externalText=false){
    const {reduced}=prefs,s=side(id)
    visitor.visible=!prefs.mild&&id%4===2&&seconds>2.9&&seconds<5.68
    if(visitor.visible){
      const f=flip((seconds-2.9)/2.78)
      visitor.position.x=s*(reduced?3.54:5.22-10.44*f)
      visitor.rotation.z=reduced?0:.13*sin(6.28*f)
      visitor.scale.setScalar(reduced?1:.32+1.02*Math.sin(f*PI))
    }
    const tick=Math.floor(seconds*(reduced?6:12))
    if(frame!==tick||lastText!==externalText||lastReduced!==reduced){
      paint(ctx,id,seconds,it,reduced,copy,undefined,externalText);map.needsUpdate=true;frame=tick
      lastText=externalText
      const spill=reduced?0:flip((seconds-1.31)/1.3)*(1-flip((seconds-5.3)/1.16))
      light.color.copy(tint).lerp(stock,.61-.22*spill)
      light.intensity=31+11*spill
    }
    // The movie continues in reduced motion. The projector and performer
    // have a separate, still pose until a hand signal or answer changes.
    const sample=reduced?0:seconds
    if(sample!==lastTime||reduced!==lastReduced)projector(id,s,sample)
    else if(lastSignal===signal&&lastBow===bow)return
    lastTime=sample;lastSignal=signal;lastBow=bow;lastReduced=reduced
    pose(id,s,seconds,signal,festival[id][4],palettes[id][2],reduced,bow)
  }
  function restore(seconds:number,recovered:Echoes){
    // A resumed final checkpoint can arrive here without a visit to a screening.
    if(frame<0){enter(0);animate(0,0)}
    const tick=Math.floor(seconds*(prefs.reduced?1:12))
    if(actor.visible||tick!==frame){
      actor.visible=visitor.visible=false
      paint(ctx,0,seconds,it,prefs.reduced,copy,recovered,true)
      map.needsUpdate=true;frame=tick
    }
  }
  // Once inside, seal the rear portal with the auditorium-side door.
  const rear=group(p,0,0,backZ),inner=new Batch(rear,20)
  for(const s of [-1,1]){
    inner.put(0,wine,s*.51,1.56,0,1.019,3.17,.169)
    inner.put(0,black,s*.51,1.06,-.09,.92,.16,.039)
    inner.put(1,gold,s*.51,1.06,-.17,.86,.036,.042)
    inner.put(1,cream,s*.51,2.223,-.09,.25,.49,.038)
    inner.put(1,black,s*.51,2.223,-.114,.219,.46,.017)
  }
  inner.end()
  return {p,rear,enter,animate,restore,performer:actor.position}
}
