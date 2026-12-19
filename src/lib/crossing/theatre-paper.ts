import * as T from 'three'

// One two-storey atlas. Both sheets are drawn here, with no external font,
// image or request. The score is a short original piano miniature.
export function engravings(high:boolean){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas'),s=high?1:.5
 canvas.width=1024*s;canvas.height=1536*s
 const p=canvas.getContext('2d')
 if(!p)return null
 p.scale(s,s)
 const line=(x:number,y:number,X:number,Y:number,w=1)=>{
  p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.lineWidth=w;p.stroke()
 }
 const oval=(x:number,y:number,a:number,b:number,r=0)=>{
  p.beginPath();p.ellipse(x,y,a,b,r,0,Math.PI*2);p.fill()
 }
 const paper=p.createLinearGradient(0,0,1024,0)
 for(const [x,c] of [[0,'#c7a778'],[.03,'#edd3a0'],[.25,'#fceac4'],[.47,'#e6ce9f'],
   [.497,'#aa7e52'],[.5,'#805332'],[.526,'#e2cb9e'],[.82,'#fff0c8'],[.985,'#f2d6a5'],[1,'#baa06a']] as const)paper.addColorStop(x,c)
 p.fillStyle=paper;p.fillRect(0,0,1024,768)
 p.fillStyle=p.strokeStyle='#302018'
 const clef=new Path2D('M 2 13 C 13 13 14 -3 3 -2 C -4 -2 -5 5 0 7 C -3 -1 9 -2 9 5 C 9 15 -8 16 -9 5 C -11 -6 15 -16 2 -29 C -7 -22 14 26 2 26 C -5 27 -6 21 -3 20')
 const phrase=[0,2,4,5,4,2,1,-1,1,3,5,6,5,2,1,0,2,3,6,4,3,2,0,-1,0,4,2,1,0,-2,-1,0]
 for(let page=0;page<2;page++){
  const left=page*512+42
  p.textAlign='center';p.font='bold 27px Georgia, serif'
  p.fillText(page?'II':'I',left+216,53)
  p.font='italic 16px Georgia, serif';p.textAlign='left'
  p.fillText(page?'dolce':'Andante',left,77)
  for(let system=0;system<4;system++){
   const y=100+system*159
   line(left,y,left,y+94,2)
   for(let bass=0;bass<2;bass++){
    const top=y+70*bass
    for(let i=0;i<5;i++)line(left,top+i*6,left+426,top+i*6,1.15)
    p.save();p.translate(left+13,top+14)
    if(!bass){p.lineWidth=2.2;p.stroke(clef);oval(-3,21,2.4,2.4)}
    else{
     oval(-5,-6,2.8,2.8);oval(8,-10,1.6,1.6);oval(8,-4,1.6,1.6)
     p.stroke(new Path2D('M -6 -5 C -7 -21 19 -9 -6 6'))
    }
    p.restore()
    for(let bar=0;bar<3;bar++){
     const x=left+35+bar*130
     line(x+130,y,x+130,y+94,1.5)
     const n=(page*12+system*3+bar)*8
     if(bass){
      for(let j=0;j<4;j++){
       const q=top+18-3*([0,2,4,2][j]+[0,-2,1,0][bar])
       const u=x+9+j*31
       oval(u,q,4.35,3.04,-.35);line(u-4,q,u-4,q+20,1.55)
       if(!j)oval(u,q-12,4.35,3.04,-.35)
      }
     }else{
      for(let j=0;j<8;j++){
       const q=top+16-phrase[(n+j)%32]*3,u=x+9+j*15.46
       const stem=top-13-(j%2?0:3)
       oval(u,q,4.32,3.19,-.35);line(u+4,q,u+4,stem,1.53)
       if(j%2)line(u+4-15.46,stem-3,u+4,stem,3.5)
      }
      p.beginPath();p.moveTo(x+7,top+28);p.quadraticCurveTo(x+65,top+42,x+120,top+28);p.lineWidth=1.48;p.stroke()
     }
    }
   }
   p.font='bold italic 16px Georgia, serif';p.fillText(['p','mf','pp','f'][system],left+44,y+52)
  }
 }
 // Framed pen-and-wash elevation of the imaginary theatre above the desk.
 p.save();p.translate(0,768)
 const sky=p.createLinearGradient(0,0,0,768)
 sky.addColorStop(0,'#375760');sky.addColorStop(.71,'#ddaf73');sky.addColorStop(1,'#735340')
 p.fillStyle=sky;p.fillRect(0,0,1024,768)
 p.fillStyle='#ffddb0';oval(716,233,96,96)
 p.strokeStyle='#734b3e'
 for(let i=0;i<132;i++)line(48,120+i*4.38,976,120+i*4.38,.46)
 const block=(x:number,y:number,w:number,h:number,c:string)=>{
  p.fillStyle=c;p.fillRect(x,y,w,h);p.strokeStyle='#3c2c26';p.lineWidth=2;p.strokeRect(x,y,w,h)
 }
 p.fillStyle='#3f5047';oval(512,346,179,174)
 for(let i=-6;i<=6;i++){
  p.beginPath();p.moveTo(512,169);p.quadraticCurveTo(512+36*i,215,512+29*i,359);p.lineWidth=3;p.stroke()
 }
 block(492,141,40,31,'#af6746');block(486,137,52,10,'#f6d692')
 line(512,97,512,137,4)
 for(let j=0;j<3;j++){
  const x=[79,697,313][j],w=j===2?398:248,top=j===2?289:386,count=j===2?5:3
  block(x,top,w,637-top,'#b26041')
  for(let i=0;i<count;i++){
   const cx=x+w*(i+.5)/count
   for(const [y,h] of [[557,62],[447,44],...(j===2?[[353,18]]:[])]){
    p.fillStyle='#462e2c';p.beginPath();p.arc(cx,y,21,Math.PI,0);p.lineTo(cx+21,y+h);p.lineTo(cx-21,y+h)
    p.closePath();p.fill();p.lineWidth=6;p.strokeStyle='#ebbc80';p.stroke()
    line(cx,y-19,cx,y+h,2);line(cx-20,y,cx+20,y,2)
   }
   for(const d of [-1,1]){
    block(cx+d*32-4,top+13,8,616-top,'#eac492')
    block(cx+d*32-6,top+13,12,10,'#f5d399')
   }
  }
  for(const y of [top,505,627])block(x-5,y,w+10,11,'#ebc98e')
 }
 for(let i=0;i<7;i++)block(75-i*6,640+i*5,874+i*12,5,'#c8956f')
 p.strokeStyle='#f0d19a';p.lineWidth=4;p.strokeRect(29,29,966,710)
 p.restore()
 // Dry paper fibres and flecks are stable between visits.
 let seed=92
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 p.fillStyle='#58361d30'
 for(let i=0;i<(high?14500:4200);i++)p.fillRect(rand()*1024,rand()*1536,rand()*3+.6,rand()+.45)
 const map=new T.CanvasTexture(canvas)
 map.name='IX · Incisioni della direzione';map.colorSpace=T.SRGBColorSpace;map.anisotropy=high?8:2
 return map
}
