import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {base} from './catalog'

const TAU=Math.PI*2

// A three-colour print. The field behind the medallion remains visible
// edge-on. The empty circle at lower right is the link's registration mark.
function print(lite:boolean){
 const paper=document.createElement('canvas'),s=lite?1:1.5
 paper.width=900*s;paper.height=1200*s
 const p=paper.getContext('2d')!
 p.scale(s,s)
 const mint='#7df6ba',white='#eff3e9'
 p.fillStyle='#061610';p.fillRect(0,0,900,1200)
 const halo=p.createRadialGradient(430,600,0,450,600,495)
 halo.addColorStop(0,'#2ea886');halo.addColorStop(.64,'#145442');halo.addColorStop(1,'#051611')
 p.fillStyle=halo;p.fillRect(0,0,900,1200)
 const line=(x:number,y:number,u:number,v:number)=>{
  p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()
 }
 p.save();p.translate(450,597)
 for(let i=0;i<104;i++){
  const t=i/103
  p.beginPath();p.ellipse(0,0,204+t*219,158+t*90,Math.sin(t*5)*.51+t*2.7,0,TAU)
  p.strokeStyle='rgba(113,255,190,'+(.35+.39*t)+')';p.lineWidth=1.35;p.stroke()
 }
 p.strokeStyle=mint
 for(let i=0;i<120;i++){
  p.rotate(TAU/120)
  const n=i%10===0?17:i%5===0?9:4
  p.lineWidth=n>10?3:1.1;line(0,397,0,397-n)
 }
 p.restore()
 p.fillStyle=white;p.font='bold 131px Arial, sans-serif'
 const title='VISIONOIR',width=p.measureText(title).width
 p.save();p.translate(51,163);p.scale(798/width,1.08);p.fillText(title,0,0);p.restore()
 p.strokeStyle=mint;p.lineWidth=2;line(56,191,844,191);line(56,1006,844,1006)
 p.fillStyle=mint;p.font='26px monospace';p.fillText('V  /  01',57,234)
 p.textAlign='right';p.fillText('01  —  02',843,234);p.textAlign='left'
 p.font='bold 35px Arial';p.fillStyle=white;p.fillText('ART    ×    TECHNOLOGY',56,1082)
 p.font='24px monospace';p.fillStyle=mint;p.fillText('VISIONOIR-PLATFORM.GITHUB.IO',57,1141)
 p.beginPath();p.arc(770,1093,56,0,TAU);p.stroke()
 p.lineWidth=6;line(748,1114,791,1071);line(749,1071,791,1071);line(791,1071,791,1113)
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?4:8
 return new T.MeshBasicMaterial({map,toneMapped:false})
}

export async function edition(frame:T.Group,lite:boolean,reduced:boolean){
 const svg=await new SVGLoader().loadAsync(base+'art/visionoir.svg')
 const chrome=new T.MeshStandardMaterial({color:0xcadcd8,roughness:.2,metalness:.92,envMapIntensity:2.1})
 const ink=new T.MeshStandardMaterial({color:0x071410,metalness:.42,roughness:.27})
 const jade=new T.MeshStandardMaterial({color:0x9effc8,metalness:.47,roughness:.25,emissive:0x54bd89,envMapIntensity:1.32})
 const paper=new T.MeshStandardMaterial({color:0xf6fff1,emissive:0x969e94,metalness:.28,roughness:.31})
 const add=(parent:T.Group,g:T.BufferGeometry,m:T.Material,z:number)=>{
  const mesh=new T.Mesh(g,m);mesh.position.z=z;parent.add(mesh)
  return mesh
 }
 add(frame,new RoundedBoxGeometry(.94,1.24,.043,2,.009),ink,0)
 add(frame,new RoundedBoxGeometry(.926,1.226,.009,1,.004),chrome,.022)
 add(frame,new T.PlaneGeometry(.9,1.2),print(lite),.027)
 // Two standoffs carry a vertical spindle. The back edge of the rotating
 // piece clears the paper even when its diameter points toward the wall.
 const radius=.26,axis=.306
 for(const sign of [-1,1]){
  const y=sign*.298
  add(frame,new T.BoxGeometry(.035,.015,axis-.015),chrome,axis/2+.011).position.y=y
  add(frame,new T.CylinderGeometry(.009,.009,.044,16),ink,axis).position.y=sign*.28
  add(frame,new T.CylinderGeometry(.017,.017,.024,20),chrome,axis).position.y=y
 }
 const wheel=new T.Group();wheel.position.z=axis;frame.add(wheel)
 const n=lite?96:160
 const edge=add(wheel,new T.CylinderGeometry(radius,radius,.033,n),chrome,0)
 edge.rotation.x=Math.PI/2;edge.castShadow=true
 const ridges=new T.InstancedMesh(new T.BoxGeometry(.0036,.003,.028),ink,n)
 const m=new T.Matrix4()
 for(let i=0;i<n;i++){
  const a=i*TAU/n
  ridges.setMatrixAt(i,m.makeRotationZ(a).setPosition(radius*Math.cos(a),radius*Math.sin(a),0))
 }
 wheel.add(ridges)
 const shapes=svg.paths.flatMap(path=>SVGLoader.createShapes(path))
 const logo=new T.ExtrudeGeometry(shapes,{depth:17,bevelEnabled:true,bevelSize:2.4,bevelThickness:2.4,bevelSegments:lite?1:3})
 logo.center();logo.rotateX(Math.PI);logo.scale(.000516,.000516,.000516)
 const face=new T.CircleGeometry(radius-.008,n)
 const rim=new T.TorusGeometry(radius-.021,.003,8,n)
 for(const sign of [1,-1]){
  const side=new T.Group();side.rotation.y=sign===1?0:Math.PI;wheel.add(side)
  add(side,face,sign===1?paper:ink,.0168)
  add(side,rim,sign===1?ink:jade,.0175)
  const relief=add(side,logo,sign===1?ink:jade,.0226)
  relief.castShadow=true
 }
 let phase=0
 return (dt:number,visible:boolean)=>{
  if(reduced||!visible)return
  phase=(phase+Math.min(dt,.06)*1.44)%TAU
  wheel.rotation.y=phase-.327*Math.sin(2*phase)
 }
}
