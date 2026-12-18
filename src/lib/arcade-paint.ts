import {Chords,Patience,Rally,Wire,toneCols,toneRows} from './arcade-rules'
export type Machine=Chords|Patience|Wire|Rally
const mint='#89ffd0',bone='#f5fbdf',tangerine='#ffb573',ink='#072522'
const colors=[ink,mint,bone,tangerine,'#7cd6ff']

export function screen(canvas:HTMLCanvasElement,m:Machine,preview=false){
 const ctx=canvas.getContext('2d',{alpha:false})!
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const chord=m instanceof Chords
 const width=chord&&!preview?244:320
 const height=chord&&!preview?252:200
 const scale=preview?2:4
 canvas.width=width*scale;canvas.height=height*scale
 ctx.scale(scale,scale)
 function rect(x:number,y:number,w:number,h:number,c=mint){
  ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)
 }
 function label(msg:string,x:number,y:number,size:number,color=bone){
  ctx.font='bold '+size+'px ui-monospace,Menlo,monospace'
  ctx.textAlign='center'
  ctx.fillStyle=color;ctx.fillText(msg,x,y)
 }
 function tile(n:number,x:number,y:number){
  rect(x+2,y,14,18,colors[n]);rect(x,y+2,18,14,colors[n])
  rect(x+2,y+15,14,2,'#0003')
  if(n===1){rect(x+4,y+7,10,3,ink);rect(x+8,y+4,3,10,ink)}
  if(n===2){rect(x+4,y+4,10,10,ink);rect(x+7,y+7,4,4,bone)}
  if(n===3)for(let k=0;k<5;k++)rect(x+8-k,y+4+k*2,2+k*2,2,ink)
  if(n===4){rect(x+4,y+4,4,10,ink);rect(x+10,y+4,4,10,ink)}
 }
 const swatch=document.createElement('canvas')
 swatch.width=swatch.height=8
 const dot=swatch.getContext('2d')!
 dot.fillStyle=ink;dot.fillRect(0,0,8,8);dot.fillStyle='#18413a';dot.fillRect(2,2,1,1)
 const pattern=ctx.createPattern(swatch,'repeat')!
 return function paint(){
  ctx.fillStyle=pattern;ctx.fillRect(0,0,width,height)
  if(m instanceof Chords){
   if(preview){
    const bars=['  43    ','  1 4   ',' 11243  ',' 213222 ','33321414']
    ctx.save();ctx.translate(38,23);ctx.scale(1.55,1.55)
    bars.forEach((row,j)=>[...row].forEach((value,i)=>{if(Number(value))tile(Number(value),20*i,20*j)}))
    ctx.restore();return
   }
   rect(5,5,182,242,'#346957');rect(6,6,180,240,'#001411')
   for(let j=0;j<toneRows;j++)for(let i=0;i<toneCols;i++){
    const n=m.board[j*toneCols+i]
    const x=i*20+7,y=j*20+7
    if(n)tile(n,x,y)
    else rect(x+8,y+8,2,2,'#173f38')
   }
   if(!m.result){
    let bottom=m.y
    while(m.fits(m.x,bottom+1,m.turn))bottom++
    ctx.globalAlpha=.26
    m.spots(m.x,bottom).forEach(({x,y},i)=>tile(m.pair[i],x*20+7,y*20+7))
    ctx.globalAlpha=1
    m.spots().forEach(({x,y},i)=>tile(m.pair[i],x*20+7,y*20+7))
   }
   label('»',215,22,18)
   tile(m.next[0],195,30);tile(m.next[1],215,30)
   if(m.chain)label('×'+m.chain,215,132,17,tangerine)
   for(let j=0;j<5;j++)rect(197+j*8,238-[10,17,30,18,12][j],5,[10,17,30,18,12][j],mint)
  }else if(m instanceof Wire){
   rect(32,8,256,184,'#4e8d74');rect(34,10,252,180,'#001411')
   const body=preview?[[14,5],[13,5],[12,5],[11,5],[10,5],[9,5],[8,5],[8,6],[8,7],[8,8],[9,8],[10,8],[11,8],[12,8],[12,9],[12,10],[12,11],[11,11],[10,11],[9,11],[8,11],[7,11],[6,11],[6,10]].map(([x,y])=>({x,y})):m.body
   for(let i=0;i<body.length;i++){
    const p=body[i],x=p.x*12+35,y=p.y*12+11
    rect(x,y,10,10,i?mint:bone)
    if(i===0){
     const dir=preview?'right':m.direction
     for(const edge of [1,6]){
      if(dir==='left'||dir==='right')rect(x+(dir==='left'?2:6),y+edge,2,3,ink)
      else rect(x+edge,y+(dir==='up'?2:6),3,2,ink)
     }
    }else rect(x+2,y+2,3,3,'#cef4dc')
   }
   const x=(preview?17:m.snack.x)*12+35,y=(preview?5:m.snack.y)*12+11
   rect(x+4,y-2,2,5,mint);rect(x+6,y-2,3,2,mint)
   rect(x+2,y+2,6,8,tangerine);rect(x,y+4,10,4,tangerine);rect(x+2,y+4,2,2,bone)
  }else if(m instanceof Rally){
   for(let i=0;i<height;i+=13)rect(159,i,2,7,'#69ac91')
   rect(0,0,width,2);rect(0,height-2,width,2)
   label(String(m.score),118,45,38,'#5e927d');label(String(m.rival),202,45,38,'#5e927d')
   const span=m.span
   rect(8,(preview?127:m.player)-span,8,span*2)
   rect(304,(preview?62:m.cpu)-span,8,span*2,tangerine)
   const x=preview?91:m.x,y=preview?97:m.y
   if(!reduced.matches&&(m.wait<=0||preview)){
    for(let i=4;i>0;i--)rect(x-m.vx*.052*i-3,y-m.vy*.052*i-3,6,6,'#557864')
   }
   rect(x-4,y-4,8,8,bone)
  }else{
   for(let i=0;i<3;i++){
    ctx.save();ctx.translate(160+54*(i-1),88+13*Math.abs(1-i));ctx.rotate((i-1)*.31)
    rect(-48,-65,96,134,ink);rect(-45,-62,90,128,bone)
    label(['J','Q','K'][i],-30,-36,23,i===1?'#b82f20':ink)
    label(['♣','♥','♠'][i],0,28,58,i===1?'#b82f20':ink)
    ctx.restore()
   }
  }
 }
}
