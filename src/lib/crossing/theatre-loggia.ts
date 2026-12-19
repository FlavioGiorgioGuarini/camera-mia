import * as T from 'three'
import type {workshop} from './theatre-ornaments.ts'

const {PI,sin,cos}=Math,tau=2*PI
type Brush=CanvasRenderingContext2D
// Each tile covers one bay, shared by every gallery. The long shadows are
// part of the colour atlas so the sconces do not need additional lights.
export function galleryFinishes(set:ReturnType<typeof workshop>,high:boolean){
 const {maps,finish,velvet}=set
 function paint(name:string,w:number,h:number,draw:(p:Brush)=>void,repeatY=false){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas'),s=high?1:.5
  c.width=w*s;c.height=h*s
  const p=c.getContext('2d')
  if(!p)return null
  p.scale(s,s);draw(p)
  const map=new T.CanvasTexture(c)
  map.name='IX · '+name
  map.wrapS=T.RepeatWrapping
  if(repeatY)map.wrapT=T.RepeatWrapping
  map.anisotropy=high?4:2;map.colorSpace=T.SRGBColorSpace
  return map
 }
 function palette(g:CanvasGradient,colors:string[]){
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function panel(p:Brush,x:number,y:number,w:number,h:number,paletteStops:string[],across=false){
  const g=p.createLinearGradient(x,y,x+(across?w:0),y+(across?0:h))
  p.fillStyle=palette(g,paletteStops);p.fillRect(x,y,w,h)
 }
 function glow(p:Brush,x:number,y:number,w:number,h:number,c:string){
  p.save();p.translate(x,y);p.scale(w,h)
  const g=p.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
  p.fillStyle=g;p.fillRect(-1,-1,2,2);p.restore()
 }
 function bead(p:Brush,x:number,y:number,r:number){
  p.beginPath();p.arc(x,y,r,0,tau);p.fill()
 }
 function frame(p:Brush,x:number,y:number,w:number,h:number){
  for(const [distance,c] of [[0,'#2b100c'],[2,'#ac6638'],[4,'#ffecad'],[6,'#8b4e24'],[8,'#3f1e13']] as const){
   p.strokeStyle=c;p.lineWidth=2
   p.strokeRect(x+distance,y+distance,w-2*distance,h-2*distance)
  }
 }
 const gold=['#481e0e','#aa6932','#f8ca75','#fff3bd','#cc853a','#76421b']
 const walnut=['#351912','#82401e','#ae5b2b','#673218','#402014','#7b3b1a','#381710']
 const join=['#120605c2','#1206053b','#12060500']
 const shade=['#180904b9','#18090447','#18090400']
 const wall=paint('Damasco e boiserie',512,512,p=>{
  panel(p,0,0,512,512,['#400f1a','#8e1c32','#a52a3c','#771228','#421019'])
  // Offset, mirrored palmettes with a fine gold thread in deep red silk.
  p.lineWidth=1.8
  for(let j=0;j<7;j++)for(let i=-1;i<8;i++){
   p.save();p.translate(32+64*i+(j%2)*32,7+j*64)
   for(const s of [-1,1]){
    p.save();p.scale(s,1);p.strokeStyle='#ffb27b43';p.fillStyle='#4b0d1d56'
    p.beginPath();p.moveTo(0,28);p.bezierCurveTo(4,8,27,17,22,-4)
    p.bezierCurveTo(20,-19,7,-4,13,1);p.bezierCurveTo(4,-3,14,-16,0,-26)
    p.quadraticCurveTo(7,8,0,28);p.fill();p.stroke();p.restore()
   }
   p.fillStyle='#e6935c70';bead(p,0,-10,2.1);p.restore()
  }
  panel(p,0,386,512,126,walnut)
  if(maps.boards){
   p.globalAlpha=.38;p.drawImage(maps.boards.image,0,386,512,126);p.globalAlpha=1
  }
  for(let j=0;j<3;j++)frame(p,44+144*j,402,137,89)
  frame(p,44,30,424,340)
  for(const y of [16,378,388,488])panel(p,0,y,512,7,gold)
  for(const x of [0,512]){
   panel(p,x-32,0,64,512,walnut,true)
   for(const s of [-1,1]){
    panel(p,x+22*s-4,0,8,512,gold,true)
    panel(p,x+7*s-3,0,6,512,gold,true)
   }
   glow(p,x,220,130,320,'#1908058c')
  }
  glow(p,256,256,164,193,'#160607cb')
  panel(p,0,0,512,102,shade)
  panel(p,0,512,512,-58,join)
 })
 const floor=paint('Passatoia dei palchi',384,384,p=>{
  if(maps.boards)p.drawImage(maps.boards.image,0,0,384,384)
  else panel(p,0,0,384,384,walnut)
  panel(p,0,56,384,112,['#350f15','#80152a','#a02239','#771328','#390d16'])
  for(const y of [61,66,156,161])panel(p,0,y,384,2.7,gold)
  p.strokeStyle='#edb25a7a';p.lineWidth=1.3
  for(let i=0;i<8;i++){
   const x=i*48
   p.beginPath();p.moveTo(x,112);p.lineTo(x+24,76);p.lineTo(x+48,112)
   p.lineTo(x+24,148);p.closePath();p.stroke()
  }
  // The screen between adjacent boxes stops at the back aisle.
  for(const x of [0,384]){
   glow(p,x,312,69,177,'#16070adc')
   glow(p,x,315,21,149,'#120609d7')
  }
  panel(p,0,0,384,69,join);panel(p,0,384,384,-96,shade)
 })
 const ceiling=paint('Cassettoni delle logge',384,384,p=>{
  panel(p,0,0,384,384,walnut)
  if(maps.boards){
   p.globalAlpha=.44;p.drawImage(maps.boards.image,0,0,384,384);p.globalAlpha=1
  }
  // Recesses have independent bevels and a shaded fillet at every joint.
  for(const y of [17,199])for(const x of [15,196]){
   panel(p,x,y,173,169,['#381d12','#d89a57','#f9deaa','#deb686','#ad7139'])
   frame(p,x,y,173,169);frame(p,x+18,y+18,137,133)
   p.save();p.translate(x+86.5,y+84.5)
   for(let i=0;i<12;i++){
    p.rotate(PI/6)
    p.fillStyle='#894a24'
    p.beginPath();p.ellipse(0,29,6,19,0,0,tau);p.fill()
    p.fillStyle='#ffe2a2'
    p.beginPath();p.ellipse(1,27,4,16,0,0,tau);p.fill()
   }
   p.fillStyle='#754826';bead(p,0,0,16);p.fillStyle='#ffdc8a';bead(p,-1,-1,12)
   p.restore()
  }
  for(const x of [0,384])glow(p,x,304,58,192,'#150607e0')
  panel(p,0,0,384,95,shade);panel(p,0,384,384,-66,join)
 })
 const front=paint('Intaglio e foglia d’oro',512,160,p=>{
  if(maps.frieze)p.drawImage(maps.frieze.image,0,0,512,160)
  panel(p,0,0,512,13,walnut);panel(p,0,11,512,7,gold)
  panel(p,0,141,512,7,gold);panel(p,0,148,512,12,walnut)
  // Recessed gold lozenges at the hinge of each scroll.
  for(const s of [-1,1]){
   const x=s>0?512:0
   glow(p,x,82,91,117,'#461d0c77')
   glow(p,x,100,34,32,'#14080ae2')
   glow(p,x,51,117,64,'#ffd77285')
  }
  for(const y of [6,154])for(let i=0;i<32;i++){
   p.fillStyle='#421817';bead(p,8+i*16,y+1,3.8)
   p.fillStyle='#f8c770';bead(p,8+i*16,y,3)
   p.fillStyle='#ffefbc';bead(p,7+i*16,y-1,1.3)
  }
  panel(p,0,0,512,33,shade)
 })
 const column=paint('Colonnine scanalate',128,256,p=>{
  panel(p,0,0,128,256,['#c39057','#fff1cf','#f6d29f','#d9af72'])
  for(let i=0;i<8;i++){
   panel(p,16*i,0,13,256,['#fff3d4','#bf8d5f','#c6986a','#ecc795','#ffebbb'],true)
   panel(p,16*i+13,0,3,256,gold,true)
  }
  for(const y of [19,26,225,232])panel(p,0,y,128,6,gold)
  panel(p,0,0,128,39,join);panel(p,0,256,128,-44,shade)
 })
 // An etched impression of the facing boxes under off-axis glass. This is
 // painted once, and does not render a second view or bind a cube map.
 const glass=paint('Specchiere dei palchi',192,224,p=>{
  panel(p,0,0,192,224,['#121524','#54434b','#a7714c','#46272d','#171220'])
  for(const y of [28,93,158]){
   for(let j=0;j<4;j++){
    const x=6+j*60
    panel(p,x,y,57,38,['#160d17','#5d1d2c','#341620'])
    panel(p,x,y,6,42,gold,true);panel(p,x,y+34,60,8,gold)
    glow(p,x,y+31,19,19,'#ffb753fa');p.fillStyle='#ffdf95';bead(p,x,y+32,2.4)
   }
  }
  p.fillStyle='#1920338e';p.fillRect(0,0,192,224)
  p.save();p.transform(1,0,-.52,1,86,0)
  for(const x of [22,43,117])panel(p,x,0,x===43?47:10,224,['#e2f9ff76','#f2dcbc23','#b6cde749'])
  p.restore()
  frame(p,2,2,188,220);frame(p,15,15,162,194)
  for(const x of [12,180])for(const y of [12,212]){
   p.fillStyle='#73421f';bead(p,x,y,10)
   p.fillStyle='#ffdaa0';bead(p,x-1,y-1,6)
  }
 })
 const boards=finish(.65,0,floor),carving=finish(.41,.21,front),shaft=finish(.47,.19,column)
 const ceilingPanel=finish(.68,.083,ceiling),lining=finish(.84,0,wall)
 const pane=finish(.25,.33,glass)
 // Keep the original material's textile response and shared weave maps.
 const valance=velvet.clone()
 valance.onBeforeCompile=velvet.onBeforeCompile;valance.vertexColors=true
 carving.bumpMap=front;carving.bumpScale=.009
 if(high){
  shaft.bumpMap=column;shaft.bumpScale=.008
  ceilingPanel.bumpMap=ceiling;ceilingPanel.bumpScale=.008
  boards.bumpMap=floor;boards.bumpScale=.003
 }
 return {boards,carving,shaft,ceilingPanel,lining,pane,valance}
}
