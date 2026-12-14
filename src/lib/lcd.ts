import * as T from 'three'
import {apps,layout,type Layout,type ScreenFrame} from './display-state'
import {base} from './catalog'
import {transport} from './audio'

const symbols=['▤','›_','◎','♫','▧','☼']
const inks=['#48ed9c','#6ed5ed','#92eba2']
const tau=2*Math.PI
function round(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function sheet(width:number,height:number){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 return canvas.getContext('2d')!
}
function wallpaper(index:number,lite:boolean){
 const W=lite?496:816,H=W*9/16,ctx=sheet(W,H)
 const image=ctx.createImageData(W,H),rgb=image.data
 // Interference of dark glass ridges, built once in panel coordinates.
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
  const u=x/W,v=y/H,s=Math.sin(6*u-2.8*v+index)*.13+.28*u
  const p=v+s+.07*Math.sin(v*4+u*5)
  const d=p*4.3-Math.floor(p*4.3)
  const grain=Math.sin(x*77+y*17)*3
  const light=(.3+.7*u)*(.58*Math.pow(1-d,3)+.36*(1-v)+.23*Math.cos(p*8.6))
  const edge=Math.exp(-d*137)*(.4+.6*v)
  rgb[i]=grain+18+(index?51:26)*light+45*edge
  rgb[i+1]=grain+18+(index?72:122)*light+78*edge
  rgb[i+2]=grain+30+(index?122:82)*light+64*edge
  rgb[i+3]=255
 }
 ctx.putImageData(image,0,0)
 return ctx.canvas
}
const records=new Map<string,HTMLCanvasElement>()
function grooves(c:CanvasRenderingContext2D,cx:number,cy:number,radius:number,ink:string){
 const key=radius+'-'+ink
 let image=records.get(key)
 if(!image){
  const half=Math.ceil(radius*1.35)
  const record=sheet(2*half,2*half)
  etch(record,half,half,radius,ink)
  image=record.canvas;records.set(key,image)
 }
 c.drawImage(image,cx-image.width/2,cy-image.height/2)
}
function etch(c:CanvasRenderingContext2D,cx:number,cy:number,radius:number,ink:string){
 c.save();c.translate(cx,cy);c.strokeStyle=ink
 for(let j=0;j<52;j++){
  const r=radius*(.29+.0123*j)
  c.beginPath();c.globalAlpha=.44+.44*Math.cos(j*.17)
  for(let k=0;k<=180;k++){
   const a=k*tau/180,d=r*(1+.085*Math.cos(a*4+.032*j)+.14*Math.sin(a*2-.019*j))
   c.lineTo(d*Math.cos(a+.2),d*Math.sin(a+.2))
  }
  c.stroke()
 }
 c.restore()
}
const paper=['27.seq','A-Z.txt','80.mid','León.webp']
function draw(c:CanvasRenderingContext2D,k:0|1,state:Layout|undefined,background:HTMLCanvasElement,photos:HTMLImageElement[],roomName:string){
 const W=1120,H=630,ink=inks[state?.theme??0],white='#f3eee6',blue='#92c6ff',muted='#a3afbf'
 const text=(s:string,x:number,y:number,size=18,color=white,bold=false,max=1100)=>{
  c.fillStyle=color;c.font=(bold?'650 ':'')+size+'px '+(bold?'sans-serif':'monospace')
  c.fillText(s,x,y,max)
 }
 c.save();c.scale(c.canvas.width/W,c.canvas.height/H)
 c.drawImage(background,0,0,W,H)
 c.fillStyle='#11151cde';c.fillRect(0,0,W,39)
 text('S / 27',19,26,21,ink,true);text(k?'B    GAWFOLK':'A    MACBOOK',128,26,16)
 text('●    80 BPM     ◖◗    48 kHz',802,26,16,white,false,297)
 const frames=state?state.windows.filter(w=>w.side===k):[
  {side:k,id:k?'player':'files',x:k?.58:.24,y:.41,title:k?'FILO DI RITORNO':roomName.toLocaleUpperCase()} as ScreenFrame]
 if(!frames.length)grooves(c,540,308,216,k?blue:ink)
 const stream=transport()
 for(const {id,title,x,y} of frames){
  c.save()
  const a=26+Math.round(x*198),b=53+Math.round(y*79)
  c.translate(a,b)
  c.shadowBlur=24;c.shadowOffsetY=9;c.shadowColor='#08051499'
  round(c,0,0,868,428,15,'#505363')
  c.shadowBlur=c.shadowOffsetY=0;c.shadowColor='transparent'
  round(c,1,1,866,426,14,state?.contrast?'#020305':'#151820')
  round(c,2,2,864,44,13,'#30323b')
  text(symbols[apps.indexOf(id)]+'   '+title,24,31,20,white,true,620)
  text('⇄    −    ×',702,31,20,muted)
  if(id==='files'){
   text('04  /  04',26,91,16,blue)
   paper.forEach((s,i)=>{
    const y=114+63*i
    if(state?.file===s||(!state&&!i))round(c,17,y,249,51,9,'#354459')
    round(c,33,y+15,21,21,4,[ink,blue,'#a8cd85','#cf9cff'][i])
    text(s,73,y+34,22)
   })
   for(const [x,y,r,t] of [[535,243,92,blue],[684,151,46,'#83cf98'],[711,295,58,ink],[410,133,52,'#d292e8'],[408,324,20,'#9cc0fc']] as const){
    c.strokeStyle=t+'88';c.beginPath();c.moveTo(536,243);c.lineTo(x,y);c.stroke()
    for(let i=0;i<82;i++){
     const a=i*2.39996,R=r*Math.sqrt(i/81),px=x+Math.sin(a)*R,py=y+Math.cos(a)*R*.91
     c.strokeStyle=t+'71';c.beginPath();c.moveTo(x,y);c.lineTo(px,py);c.stroke()
     round(c,px,py,i%9?3:7,i%9?3:7,2,t)
    }
   }
   text(state?.file||'S / 27',25,398,19,ink)
  }else if(id==='player'){
   round(c,24,70,249,250,6,'#213044')
   grooves(c,149,193,113,ink)
   text('FGG   /   01',306,107,17,blue);text('Filo di ritorno',305,166,48,white,true)
   text('80 BPM    ·    00:48',306,205,20,muted)
   const buf=stream?.buffer.getChannelData(0)
   const phase=stream?stream.time/stream.duration:.0
   for(let i=0;i<174;i++){
    let amp=0
    if(buf){
     const n=Math.floor(buf.length*i/174)
     for(let j=0;j<90;j++)amp=Math.max(amp,Math.abs(buf[n+j*29]||0))
    }else amp=.26*Math.abs(Math.sin(i*.154)*Math.cos(i*.088))+.045*Math.cos(i*i)
    const h=3+Math.min(.5,Math.abs(amp))*100
    c.fillStyle=i/174<phase?white:ink;c.fillRect(305+i*3.06,273-h,2,h*2)
   }
   round(c,29,359,806,4,2,'#3b4454')
   round(c,29,359,806*phase,4,2,ink)
   round(c,26+806*phase,355,12,12,6,white)
   text((stream?'Ⅱ':'▷')+'   00:'+String(Math.floor(phase*48)).padStart(2,'0'),29,402,18)
   text('D3     A3     E4     F4',569,402,17,muted)
  }else if(id==='gate'){
   const n=state?.stage||0
   text('S / 27     ›_',37,115,31,ink)
   for(let j=0;j<4;j++){
    const x=38+j*204
    round(c,x,158,180,123,8,j<n?'#315346':'#222a35')
    text(String(j+1).padStart(2,'0'),x+23,236,48,j<=n?ink:muted)
    round(c,x,297,180,5,2,j<n?'#87e2bc':'#39475b')
   }
   text('›   '+String(n)+' / 4    _',38,385,25,blue)
  }else if(id==='photos'){
   const img=photos[state?.slide??0]
   if(img?.naturalWidth){
    const scale=Math.min(804/img.naturalWidth,352/img.naturalHeight)
    c.drawImage(img,434-img.naturalWidth*scale*.5,235-img.naturalHeight*scale*.5,img.naturalWidth*scale,img.naturalHeight*scale)
   }
   text(state?.slide?'02  /  02':'01  /  02',29,399,16,white)
  }else if(id==='web'){
   text('←    →    +',36,94,23,blue)
   text(state?.page||'Flavio Giorgio Guarini',40,203,44,white,true,785)
   text(roomName.toLocaleUpperCase()+'     /     VISIONOIR     /     NOCTURNE',43,265,19,ink)
   for(let j=0;j<4;j++)round(c,41,306+18*j,670-j*j*48,6,3,'#454e5b')
  }else{
   text('S / 27',36,132,34,white,true)
   inks.forEach((t,i)=>{round(c,42+204*i,190,170,86,8,t);text('0'+(i+1),42+204*i,320,25)})
   text('◐   '+(state?.contrast?'1':'0'),42,382,24,ink)
  }
  c.restore()
 }
 round(c,340,553,440,64,18,'#181c24e0')
 apps.forEach((a,i)=>{
  const left=358+i*69
  round(c,left,559,52,48,12,[ink,blue,'#83c3b0','#50e69f','#b492eb','#ced0d5'][i])
  text(symbols[i],left+13,592,24,'#1c2431',true,34)
  if(frames.some(w=>w.id===a))round(c,left+20,610,12,3,2,white)
 })
 c.restore()
}

export function displays(lite:boolean,reduced:boolean,roomName:string){
 let prev:Layout|undefined,old=false,then=-1,dirty=true
 const photos:HTMLImageElement[]=[]
 const panels=([0,1] as const).map(index=>{
  const w=index===0?(lite?672:1008):(lite?896:1456)
  const ctx=sheet(w,Math.round(w*(index?.554:.606)))
  const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace
  map.anisotropy=lite?2:6
  const material=new T.MeshStandardMaterial({color:0x050608,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:map,emissiveIntensity:1.04})
  return {material,index,ctx,map,background:wallpaper(index,lite)}
 })
 function update(){
  const stream=transport(),running=!!stream,now=performance.now()
  if(layout!==prev||old!==running)dirty=true
  if(!dirty&&(!running||reduced||now-then<(lite?500:250)))return
  const active=layout
  if(active?.windows.some(w=>w.id==='photos')&&!photos[active.slide]){
   const img=new Image()
   img.onload=()=>{dirty=true}
   img.src=base+'art/'+(active.slide?'leon':'studio')+'.webp'
   photos[active.slide]=img
  }
  for(const panel of panels){
   const {ctx,map,index,background}=panel
   const player=active?active.windows.some(w=>w.side===index&&w.id==='player'):index===1
   if(!dirty&&!player)continue
   draw(ctx,index,active,background,photos,roomName)
   map.needsUpdate=true
  }
  then=now;prev=active;old=running;dirty=false
 }
 update()
 return {left:panels[0].material,right:panels[1].material,update}
}
