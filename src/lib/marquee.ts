import {inks,type Ink,type Proof} from './foil'
import * as T from 'three'
import {pressing3d} from './pressing3d'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Enamel lightbox and a kinetic stack of copper hoops. The print never moves.
export function marquee(root:T.Group,t:Record<string,string>,lite:boolean,reduced:boolean){
 const enamel=(color:number)=>new T.MeshBasicMaterial({color,toneMapped:false})
 const casing=(width:number,height:number,depth:number,z:number,mat:T.Material)=>{
  const mesh=new T.Mesh(new RoundedBoxGeometry(width,height,depth,2,.014),mat)
  mesh.position.z=z
  root.add(mesh)
 }
 casing(.769,.413,.104,-.022,new T.MeshStandardMaterial({color:0x1e1a22,roughness:.29,metalness:.64}))
 const rim=enamel(0xff754f)
 casing(.755,.399,.034,.027,rim)
 casing(.748,.392,.032,.035,enamel(0x140e15))
 const paper=document.createElement('canvas'),ctx=paper.getContext('2d')!
 paper.width=1536;paper.height=768
 const rtl=document.documentElement.dir==='rtl'
 function line(str:string,y:number,size:number,color:string,max:number){
  ctx.fillStyle=color;ctx.font='800 '+size+'px "Manrope Variable", Arial, sans-serif'
  const scale=Math.min(1,max/ctx.measureText(str).width)
  ctx.save();ctx.translate(rtl?80+max:80,y);ctx.scale(scale,Math.max(scale,.8))
  ctx.fillText(str,0,0);ctx.restore()
 }
 function paint(name:string,ink:Ink){
  const tone=inks[ink]
  rim.color.set(tone.edge)
  const wash=ctx.createRadialGradient(1275,388,10,1275,388,742)
  wash.addColorStop(0,tone.light);wash.addColorStop(.24,tone.edge);wash.addColorStop(.59,tone.wash);wash.addColorStop(1,'#140e15')
  ctx.fillStyle=wash;ctx.fillRect(0,0,1536,768)
  ctx.direction=rtl?'rtl':'ltr';ctx.textAlign=rtl?'right':'left'
  if(name){
   line(t.badge.toUpperCase()+'   /   '+t.proof.toUpperCase(),78,47,tone.light,832)
   line(name,224,132,'#fff6df',832)
  }else line(t.badge.toUpperCase(),220,179,'#fff6df',832)
  ctx.direction='ltr';ctx.textAlign='left'
  ctx.fillStyle=tone.base;ctx.font='800 216px "Manrope Variable", Arial, sans-serif'
  ctx.fillText('€50K+',70,467,822)
  ctx.beginPath();ctx.roundRect(75,538,827,157,79);ctx.fillStyle=tone.base;ctx.fill()
  ctx.direction=rtl?'rtl':'ltr';ctx.textAlign=rtl?'right':'left'
  ctx.translate(48,0);line(t.pitch,648,94,'#1c1120',598);ctx.translate(-48,0)
  ctx.strokeStyle='#1c1120';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(781,650);ctx.lineTo(847,584)
  ctx.lineTo(779,584);ctx.moveTo(847,584);ctx.lineTo(847,651);ctx.stroke()
 }
 paint('','copper')
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 const sign=new T.Mesh(new T.PlaneGeometry(.732,.366),new T.MeshBasicMaterial({map,toneMapped:false}))
 sign.position.z=.052;root.add(sign)
 const copper=new T.MeshStandardMaterial({color:0xff863b,metalness:.7,roughness:.22,emissive:0xe93b0c,emissiveIntensity:.33,envMapIntensity:3.1})
 const count=21,hoops=new T.InstancedMesh(new T.TorusGeometry(.098,.0049,lite?6:10,lite?48:80),copper,count)
 const spool=new T.Object3D()
 for(let i=0;i<count;i++){
  const u=i/(count-1)-.5
  spool.position.set(0,0,.181*u)
  spool.rotation.set(u*.95,u*2.7,u*3)
  spool.scale.setScalar(.91+.14*Math.cos(u*6.28));spool.updateMatrix()
  hoops.setMatrixAt(i,spool.matrix)
  hoops.setColorAt(i,new T.Color(i%4===0?0xfff9ea:0xffac55))
 }
 hoops.position.set(.199,0,.181);hoops.scale.setScalar(.85);root.add(hoops)
 // Wall spill is a single transparent quad, excluded from pointer picking.
 const spill=document.createElement('canvas');spill.width=320;spill.height=220
 const s=spill.getContext('2d')!;s.shadowColor='#fff';s.shadowBlur=28;s.fillStyle='#fff'
 s.fillRect(57,55,206,110)
 const glow=new T.CanvasTexture(spill);glow.colorSpace=T.SRGBColorSpace
 const halo=new T.Mesh(new T.PlaneGeometry(1.19,.82),new T.MeshBasicMaterial({map:glow,color:0xff521f,transparent:true,opacity:.57,depthWrite:false,blending:T.AdditiveBlending}))
 halo.position.z=-.064;halo.raycast=()=>{};root.add(halo)
 const p=new T.Vector3()
 let pressing:ReturnType<typeof pressing3d>|undefined
 let clock=0
 function pose(){
  if(!hoops.visible)pressing?.pose(clock)
  hoops.rotation.set(.35+.38*Math.sin(clock*.91),.98+.43*Math.cos(clock*.8),-.62+clock*.34)
  hoops.position.y=.009*Math.sin(clock*1.1)
  halo.material.opacity=.56+.065*Math.sin(clock*1.42)
 }
 pose()
 function animate(dt:number,c:T.Camera){
  if(reduced)return
  root.getWorldPosition(p).project(c)
  if(p.z<0||p.z>1||Math.abs(p.x)>1.65||Math.abs(p.y)>1.45)return
  clock+=dt;pose()
 }
 let current:Proof|undefined
 function print(proof?:Proof){
  if(proof?.name===current?.name&&proof?.ink===current?.ink)return
  current=proof
  const {name,ink}=proof??{name:'',ink:'copper'}
  paint(name,ink);map.needsUpdate=true
  halo.material.color.set(inks[ink].edge)
  hoops.visible=!name
  if(name)pressing??=pressing3d(root,lite)
  pressing?.print(name,ink);pose()
 }
 return {animate,print,proof:()=>current}
}
