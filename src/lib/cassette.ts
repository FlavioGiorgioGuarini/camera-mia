import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {trace} from './objects-foley'

const {PI,cos,sin}=Math
const TAU=2*PI
// Original two-sided artwork. The trace is the envelope of the six-second
// listening exercise, not a scan of the commercial insert or a seismogram.
function inlay(back:boolean,lite:boolean){
 const paper=document.createElement('canvas'),s=lite?10:16
 paper.width=96*s;paper.height=56*s
 const c=paper.getContext('2d')!
 c.scale(s,s);c.direction='ltr'
 const coal='#14131a',cream='#dcd6c7',jade='#08845b'
 c.fillStyle=cream;c.fillRect(0,0,96,56)
 c.fillStyle=coal;c.fillRect(0,40.5,96,16)
 function type(x:number,y:number,h:number,text:string,color:string,max:number){
  c.font='bold '+h*s+'px "IBM Plex Mono",monospace';c.fillStyle=color
  c.save();c.scale(1/s,1/s);c.fillText(text,x*s,y*s,max*s);c.restore()
 }
 c.fillStyle=back?coal:jade
 c.fillRect(3,2,8,7.8)
 type(5,8.4,6.6,back?'B':'A',cream,5)
 type(13,7.9,5.75,back?'3   1   4   2':'ETNA SONICA',coal,45)
 type(59,7.8,3.55,'DATA SISMIC #01',coal,35)
 c.fillStyle=coal;c.fillRect(3,11,90,.38)
 for(const x of [25.5,70.5]){
  c.beginPath();c.arc(x,26,14.18,0,TAU);c.fill()
  c.strokeStyle=cream;c.lineWidth=.2;c.beginPath();c.arc(x,26,13.66,0,TAU);c.stroke()
 }
 for(let i=0;i<5;i++)c.fillRect(2.8+i*1.35,14,.62,14-i*2.35)
 for(let i=0;i<8;i++)c.fillRect(86+i*.97,28-i*.95,.4,10+i*.95)
 c.fillStyle=jade;c.fillRect(40,16,16,1.3)
 type(41,36.3,2.38,'OS / 01',coal,14)
 type(3,47.6,3.9,back?'OPERA FESTIVAL':'MATTEO NASINI',cream,35)
 type(3,52.3,2.6,'ETNASONICA',cream,28)
 // One irregular ink line with a slow fold and two orthogonal aftershocks.
 for(let k=0;k<3;k++){
  c.beginPath();c.strokeStyle=k?'#48ed9c':cream;c.lineWidth=k?.19:.36
  for(let i=0;i<=790;i++){
   const t=i*6/790,y=trace(back?1:0,t)*5.5*(sin(t*113+k)*.45+cos(57*t+k*3)*.47+sin(t*357)*.14)
   c.lineTo(39+i*54/790,48+y+k*.51)
  }
  c.stroke()
 }
 // Speckle in the paper and toner, repeatable on both sides.
 let seed=23
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 for(let j=0;j<32000;j++){
  c.fillStyle=j%3?'#3a25131c':'#fff9e42d'
  c.fillRect(96*rand(),56*rand(),.04+.19*rand(),.04+.13*rand())
 }
 const tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshStandardMaterial({map:tex,roughness:.83,metalness:0})
}

function rectangle(w:number,h:number,r:number){
 const s=new T.Shape(),x=w/2,y=h/2
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r)
 s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y)
 s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y)
 return s
}
function apertures(s:T.Shape){
 for(const x of [-22.5,22.5]){
  const p=new T.Path();p.absarc(x,2,12.95,0,TAU,true);s.holes.push(p)
 }
 const slot=new T.Path()
 slot.moveTo(-7,-3.5);slot.lineTo(-7,7.5);slot.lineTo(7,7.5);slot.lineTo(7,-3.5);slot.closePath()
 s.holes.push(slot)
}

// Dimensions in mm inside the shell. The hubs and the contact shadow retain
// their own transforms when the desktop batches the rigid parts by material.
export function cassette(target:T.Group,lite:boolean){
 const frame=new T.Group();frame.scale.setScalar(.001);target.add(frame)
 const material=(color:number,roughness:number,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const graphite=material(0x282731,.33),poly=material(0x8c8990,.24,.25),dark=material(0x0d0b10,.59)
 const nickel=material(0xc3b7a3,.28,.84),acetate=material(0x271612,.36,.15)
 const ivory=material(0xf3edda,.46),accent=material(0x1cc885,.48)
 const n=lite?28:56
 function place(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o
 }
 function box(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  return place(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function rail(p:T.Object3D,m:T.Material,x:number,y:number,z:number,r:number,t:number){
  return place(p,new T.TorusGeometry(r,t,5,n),m,x,y,z)
 }
 const shell=rectangle(108,69,3.1)
 apertures(shell)
 place(frame,new T.ExtrudeGeometry(shell,{depth:12,bevelEnabled:true,bevelSegments:2,bevelSize:.55,bevelThickness:.6,curveSegments:lite?8:14}),poly,0,0,-6)
 for(const x of [-54.3,54.3])box(frame,graphite,x,0,0,.62,62,.72)
 for(const y of [-34.5,34.5])box(frame,graphite,0,y,0,102,.6,.72)
 const moving:T.Object3D[]=[]
 for(const dir of [-1,1]){
  const reel=new T.Group()
  reel.name=dir<0?'supply':'takeup';reel.position.set(dir*22.5,2,0);frame.add(reel);moving.push(reel)
  const cyl=(r:number,h:number,m:T.Material)=>place(reel,new T.CylinderGeometry(r,r,h,n).rotateX(PI/2),m,0,0,0)
  cyl(12.88,6,acetate)
  cyl(8.15,7.7,graphite)
  cyl(6.6,8.3,ivory)
  cyl(5.18,8.42,dark)
  for(const s of [-1,1]){
   rail(reel,ivory,0,0,s*4.05,6.28,.55)
   for(let j=0;j<6;j++){
    const a=TAU*j/6
    box(reel,ivory,4.84*cos(a),4.84*sin(a),s*4.53,2.43,1.75,1.03,.22).rotation.z=a
    box(reel,j===0?accent:poly,8.48*cos(a+.37),8.48*sin(a+.37),s*3.23,1.63,.98,.44).rotation.z=a+.37
   }
   for(let i=0;i<4;i++)rail(reel,i%2?dark:acetate,0,0,s*3.07,9.78+.8*i,.2)
  }
 }
 const windowMat=new T.MeshStandardMaterial({color:0xbad5fc,roughness:.12,transparent:true,opacity:.105,depthWrite:false})
 for(const s of [-1,1]){
  const sheet=new T.Group();sheet.rotation.y=s<0?PI:0;frame.add(sheet)
  const label=rectangle(96,56,1.25);apertures(label)
  const g=new T.ShapeGeometry(label,lite?9:16)
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++)g.attributes.uv.setXY(i,.5+pos.getX(i)/96,.5+pos.getY(i)/56)
  place(sheet,g,inlay(s<0,lite),0,0,6.72)
  box(sheet,dark,0,2,2.6,14.1,11.1,1)
  for(const d of [-1,1]){
   box(sheet,acetate,d*5.2,2,4.6,3.59,10.96,.32)
   for(let j=0;j<5;j++)box(sheet,graphite,d*(4+j*.61),2,4.9,.26,11,.2)
   rail(sheet,poly,d*22.5,2,6.47,12.96,.39)
   rail(sheet,graphite,d*22.5,2,5.2,12.6,.33)
   for(const a of [-1,1]){
    const x=d*49.76,y=a*29.84
    rail(sheet,graphite,x,y,6.6,2.07,.35)
    place(sheet,new T.CylinderGeometry(1.76,1.88,.5,14).rotateX(PI/2),nickel,x,y,6.76)
    for(const f of [0,PI/2])box(sheet,dark,x,y,7.06,2.36,.44,.12).rotation.z=f+a*.31
   }
   for(const a of [-1,1])box(sheet,graphite,d*51.41,a*15,6.69,.55,23,.21)
   box(sheet,nickel,0,d*32.64,6.66,91,.38,.28)
   for(let i=0;i<8;i++)box(sheet,graphite,d*(40-i*1.4),-30.5,6.66,.56,2.85,.29)
  }
  for(let i=-2;i<=2;i++)box(sheet,ivory,2.16*i,2,5.63,.35,i?3.4:5.74,.44)
  box(sheet,windowMat,0,2,6.04,13.92,10.74,.27)
  for(const d of [-1,1])place(sheet,new T.RingGeometry(7.21,12.73,n),windowMat,d*22.5,2,5.53)
 }
 return moving
}
