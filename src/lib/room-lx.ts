import * as T from 'three'
import {profiles} from './profiles.ts'
import {lxFaderRest,lxKnobRest} from './keys-controls.ts'

// Static room prop. Same top photograph registration and resting pose as keys-lx,
// with the key edge bevels retained even in the mobile version.
const {widthMM,depthMM,firstNote,keyCount,name}=profiles.lx
const X=(u:number)=>(u-750)*widthMM/1468, Z=(v:number)=>(v-573.5)*depthMM/315
const offsets:Record<number,number>={1:-2.2,3:2.2,6:-3.35,8:0,10:3.35}
const polymer=0x333438, lower=0x212327, rubber=0x19191c, black=0x121317, ivory=0xecebef, dark=0x060609
const ash=0xced1d7, blue=0x7fbbdc, green=0x36fa65, red=0xee2726, amber=0xffcd6c

// Bake millimetres into two indexed meshes. The light guides keep their colour
// in the shade, while the keytops and printed legends receive the room light.
function batch() {
  const pos:number[]=[],norm:number[]=[],rgb:number[]=[],idx:number[]=[]
  const color=new T.Color()
  function add(g:T.BufferGeometry,ink:number,x:number,y:number,z:number){
    const base=pos.length/3, p=g.getAttribute('position'), n=g.getAttribute('normal')
    color.setHex(ink)
    for(let i=0;i<p.count;i++){
      pos.push((x+p.getX(i))*.001,(y+p.getY(i))*.001,(z+p.getZ(i))*.001)
      norm.push(n.getX(i),n.getY(i),n.getZ(i))
      rgb.push(color.r,color.g,color.b)
    }
    const index=g.index
    if(index) for(let i=0;i<index.count;i++) idx.push(base+index.getX(i))
    else for(let i=0;i<p.count;i++) idx.push(base+i)
  }
  function finish(material:T.Material,label:string) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(idx)
    const mesh=new T.Mesh(g,material)
    mesh.name=name+' · '+label
    mesh.castShadow=false
    mesh.receiveShadow=material instanceof T.MeshStandardMaterial
    return mesh
  }
  return {add,finish}
}

function raised(s:T.Shape,depth:number,bevel:number,segments=1) {
  return new T.ExtrudeGeometry(s,{depth,bevelSegments:segments,bevelSize:bevel,bevelThickness:bevel}).rotateX(-Math.PI/2)
}

function keyboard(body:ReturnType<typeof batch>){
  const pitch=1205/52,h=(pitch-1.6)/2
  // Taper the sharps along their height, keeping the back of each key fixed.
  const sharp=new T.Shape()
  sharp.moveTo(-6.1,-.75); sharp.lineTo(6.1,-.75)
  sharp.lineTo(6.1,-90.25); sharp.lineTo(-6.1,-90.25); sharp.closePath()
  const ebony=raised(sharp,23.5,.75).translate(0,.75,0)
  const p=ebony.getAttribute('position')
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)/25
    p.setXYZ(i,p.getX(i)*(1-.1*t),p.getY(i),p.getZ(i)*(1-8.5/91*t))
  }
  ebony.computeVertexNormals()
  const shapes=new Map<string,T.BufferGeometry>()
  let white=0
  for(let n=firstNote;n<firstNote+keyCount;n++){
    const edge=-602.5+white*pitch
    if(n%12 in offsets){
      body.add(ebony,black,edge+offsets[n%12],47,-19)
      continue
    }
    const l=n>firstNote&&(n-1)%12 in offsets?7.7+offsets[(n-1)%12]:0
    const r=n<firstNote+keyCount-1&&(n+1)%12 in offsets?7.7-offsets[(n+1)%12]:0
    const id=l+'/'+r
    let geo=shapes.get(id)
    if(!geo){
      const s=new T.Shape()
      s.moveTo(-h+l,0);s.lineTo(h-r,0)
      if(r){s.lineTo(h-r,-93);s.lineTo(h,-93)}
      s.lineTo(h,-141);s.lineTo(-h,-141)
      if(l){s.lineTo(-h,-93);s.lineTo(-h+l,-93)}
      s.closePath()
      geo=raised(s,21,.4)
      shapes.set(id,geo)
    }
    body.add(geo,ivory,edge+pitch/2,37.5,-19)
    white++
  }
}

// Vector ink, no canvas or texture on room entry. Coordinates within each
// glyph run from the back to the front of the deck.
function legends(body:ReturnType<typeof batch>){
  const glyphs:Record<string,string>={
    n:'0903 0513435459',e:'06565443130408194958',k:'0009 5307 2559',t:'101849 0343',
    a:'03435459 56160608194958',r:'0903 052353',
    I:'0050 2029 0959',M:'0900255059',P:'09004051534404',A:'09203059 1545',
    C:'501001081959',T:'0050 2029',L:'000959',X:'0059 5009',
    '8':'104051534414030110 144455584919080514','+':'0353 2027'
  }
  function print(text:string,x:number,z:number,step:number,h:number,ink:number){
    for(const letter of text){
      for(const path of (glyphs[letter]??'').split(' ')){
        for(let i=2;i<path.length;i+=2){
          const x0=+path[i-2],z0=+path[i-1],x1=+path[i],z1=+path[i+1]
          const dx=(x1-x0)*step/7,dz=(z1-z0)*h/9
          const line=new T.PlaneGeometry(Math.hypot(dx,dz)+1.2,1.9)
            .rotateX(-Math.PI/2).rotateY(-Math.atan2(dz,dx))
          body.add(line,ink,x+(x0+x1)*step/14,66.22,z+(z0+z1-9)*h/18)
        }
      }
      x+=step
    }
  }
  print('nektar',X(100)-44,Z(435),15,17,ash)
  print('IMPACT LX',X(1356)-80,Z(437),12,11,ash)
  print('88',X(1356)+40,Z(437),14,12,blue)
  print('+',X(1356)+69,Z(437),12,10,ash)
}

export function roomLX(lite:boolean):T.Group {
  const root=new T.Group()
  root.name=name
  const body=batch(),led=batch(), sides=lite?8:12
  const box=(ink:number,x:number,y:number,z:number,w:number,h:number,d:number)=>
    body.add(new T.BoxGeometry(w,h,d),ink,x,y,z)
  const drum=(base:number,top:number,h:number)=>new T.CylinderGeometry(top,base,h,sides)
  box(lower,0,15,0,1270,24,272)
  const foot=drum(13,13,4)
  for(const x of [-572,0,572])for(const z of [-96,96])body.add(foot,rubber,x,2,z)
  box(dark,0,26.7,53,1216,1.3,153)
  box(dark,0,32,-21,1216,10,5)
  box(polymer,0,33,134,1214,14,10)
  const shell=new T.Shape()
  shell.moveTo(-636.5,-138); shell.lineTo(-606,-138); shell.lineTo(-606,21)
  shell.lineTo(606,21); shell.lineTo(606,-138); shell.lineTo(636.5,-138)
  shell.lineTo(636.5,138); shell.lineTo(-636.5,138); shell.closePath()
  const wheel=new T.Shape()
  for(let i=-12;i<12;i++){
    const a=i*Math.PI/12,r=22.72-4.8*Math.exp(-a*a/.067)
    const x=r*Math.sin(a),y=r*Math.cos(a)
    if(i===-12)wheel.moveTo(x,y)
    else wheel.lineTo(x,y)
  }
  wheel.closePath()
  const rotor=new T.ExtrudeGeometry(wheel,{depth:14.2,bevelEnabled:false}).translate(0,0,-7.1).rotateY(-Math.PI/2)
  for(const u of [211,258]){
    const x=X(u),z=Z(472),slot=new T.Path()
    slot.moveTo(x-9,-z-25);slot.lineTo(x-9,-z+25)
    slot.lineTo(x+9,-z+25);slot.lineTo(x+9,-z-25);slot.closePath()
    shell.holes.push(slot)
    body.add(rotor,rubber,x,55,z)
    if(!lite)for(const d of [-1,1])for(let i=3;i<=6;i++){
      const a=i*d*.106,r=23.05-4.8*Math.exp(-a*a/.067)
      body.add(new T.BoxGeometry(11,.95,.88).rotateX(a),lower,x,55+Math.cos(a)*r,z+Math.sin(a)*r)
    }
  }
  body.add(raised(shell,36,1.5,lite?1:2),polymer,0,28.5,0)
  keyboard(body)
  legends(body)

  const ring=drum(7.65,7.65,1.25),sw=drum(6.55,5.86,3.25)
  const lamps=[red,green,red,amber,green,green,red,amber,green]
  const section=new T.Shape()
  section.moveTo(-4.25,-3.15);section.lineTo(-5.1,3.8);section.lineTo(0,2.8)
  section.lineTo(5.1,3.8);section.lineTo(4.25,-3.15);section.closePath()
  const cap=new T.ExtrudeGeometry(section,{depth:15.6,bevelEnabled:false}).translate(0,0,-7.8).rotateY(Math.PI/2)
  const sliders=[413,441,470,499,528,557,585,614,643]
  sliders.forEach((u,i)=>{
    const x=X(u),z=Z(479-44*lxFaderRest[i])
    box(lower,x,66.43,Z(457),16,.85,51)
    box(dark,x,66.7,Z(457),3,1,44)
    body.add(cap,rubber,x,70.7,z)
    box(ash,x,73.94,z,13,.8,1)
    led.add(ring,lamps[i],x,66.77,Z(503))
    body.add(sw,rubber,x,68.15,Z(503))
  })
  const a=(.5-lxKnobRest)*5.1
  const knob=drum(7.8,7.05,20.4),socket=drum(8.7,8.7,1.5)
  const mark=new T.BoxGeometry(1.15,.28,6).rotateY(a)
  const end=new T.BoxGeometry(1,7,.4).rotateY(a)
  const pots=[870,904,939,974,887,922,957,991]
  pots.forEach((u,i)=>{
    const x=X(u),z=Z(i<4?435:467)
    body.add(socket,dark,x,66.85,z)
    body.add(knob,rubber,x,77.7,z)
    body.add(mark,ash,x-3.56*Math.sin(a),87.86,z-3.56*Math.cos(a))
    body.add(end,ash,x-7.2*Math.sin(a),84.48,z-7.2*Math.cos(a))
  })
  for(const u of [317,351]){
    led.add(ring,red,X(u),66.63,Z(459))
    body.add(sw,0x561116,X(u),67.65,Z(459))
    body.add(drum(7.6,7,3),rubber,X(u),67.5,Z(481))
  }
  const button=(u:number,v:number)=>box(black,X(u),67.75,Z(v),17,3.5,12)
  for(let i=0;i<3;i++)button(727+23*i,482)
  for(let i=0;i<5;i++)button(704+23*i,503)
  for(const u of [880,901,921,943,964,986])button(u,502)
  button(810,459);button(1235,437);button(1235,457)
  box(black,0,67,Z(445),63,2,36)
  box(0x190f16,0,68.25,Z(445),59,.55,32)
  for(const x of [-15,0,15])led.add(new T.BoxGeometry(8.2,.3,1.7),0xff1741,x,68.8,Z(445))
  function pad(size:number,height:number,round:number){
    const h=size*.5-round,s=new T.Shape()
    s.moveTo(-h,-h);s.lineTo(h,-h);s.lineTo(h,h);s.lineTo(-h,h);s.closePath()
    return raised(s,height-2*round,round).translate(0,round-height*.5,0)
  }
  const rim=pad(33.5,3.4,1.5),face=pad(29.35,4.7,2.1)
  for(const u of [1057,1101,1144,1187])for(const v of [494,451]){
    led.add(rim,green,X(u),67.8,Z(v))
    body.add(face,rubber,X(u),69.8,Z(v))
  }
  root.add(body.finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.035}),'instrument'),
    led.finish(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),'LED'))
  return root
}
