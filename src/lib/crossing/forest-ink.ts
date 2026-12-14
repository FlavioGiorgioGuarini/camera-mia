import * as T from 'three'
import {seed,TAU} from './forest-land'
import {imprints,memories} from './forest-memories'
import {texts} from '../catalog'

type Pen=(...xy:number[])=>void
type Ring=(x:number,y:number,r:number,b?:number)=>void

function pencil(p:CanvasRenderingContext2D,rand:()=>number){
 let ink='#201418'
 function stroke(points:number[],size:number,color:string,wobble:number){
  p.beginPath()
  p.strokeStyle=color;p.lineWidth=size
  for(let l=0;l<points.length-2;l+=2){
   const x=points[l],y=points[l+1],dx=points[l+2]-x,dy=points[l+3]-y
   const n=Math.max(2,Math.round(Math.hypot(dx,dy)/9))
   for(let k=0;k<=n;k++)p.lineTo(x+k/n*dx+rand()*wobble,y+k/n*dy+rand()*wobble)
  }
  p.stroke()
 }
 function scratch(...a:number[]){
  stroke(a,4,'#53232365',4)
  stroke(a,1.8,ink,1.8)
 }
 function ring(x:number,y:number,r:number,b=r){
  const a=[]
  for(let j=0;j<43;j++)a.push(x+r*Math.sin(j/41*TAU),y+b*Math.cos(j/41*TAU))
  scratch(...a)
 }
 return {scratch,ring,stroke,color:(c:string)=>ink=c}
}
function recto(i:number,p:CanvasRenderingContext2D,rand:()=>number,scratch:Pen,ring:Ring){
    switch(i){
      case 0:
        scratch(64,268,450,266,451,372,440,374,439,279,78,278,76,377,65,377,64,268)
        scratch(160,129,344,133,343,234,159,236,160,129,175,148,326,147,326,215,179,211,175,148)
        scratch(243,235,243,256,211,261,288,261,264,257,264,235)
        for(const x of [115,391]){ring(x,224,20);ring(x,182,10);scratch(x-30,158,x+29,158,x+29,258,x-30,258,x-30,158)}
        scratch(195,237,182,333,252,385,279,342,251,328,221,377,370,392,374,248)
        break
      case 1:
        for(let n=0;n<7;n++)scratch(82+5*n,123,246+4*n,388,424+4*n,130,363,143,249,302,149,137,82+5*n,123)
        ring(254,222,127,99);ring(255,215,38);ring(255,216,12)
        break
      case 2:
        for(let n=0;n<4;n++)ring(256,257,126+n*3)
        for(let j=0;j<3;j++){
          p.save();p.translate(256,256);p.rotate(TAU*j/3)
          ring(0,-35,44,74);ring(0,-35,35,66)
          p.restore()
        }
        break
      case 3:
        scratch(68,203,177,154,219,182,239,163,286,178,326,145,438,216)
        scratch(88,236,418,231,421,367,92,372,88,236)
        ring(171,299,38);ring(344,298,38)
        for(let j=0;j<80;j++){
          const x=j*4+100
          scratch(x,299,x,299+(rand()-.5)*Math.sin(j*.29)*93)
        }
        break
      case 4:
        scratch(60,369,68,181,97,126,133,182,135,229,247,146,365,228,367,177,397,121,424,173,438,372,60,369)
        for(const x of [99,395])for(let n=0;n<4;n++)scratch(x-15,182+39*n,x-12,203+39*n,x+13,203+39*n,x+15,182+39*n,x-15,182+39*n)
        ring(249,231,42);ring(249,231,28)
        scratch(193,370,194,327,246,287,302,327,306,372)
        p.font='19px monospace';p.fillText('29 VI – 03 VII 2026',140,413)
        break
      case 5:
        for(let n=0;n<8;n++)for(let m=0;m<8;m++){
          const x=121+35*n,y=129+34*m
          scratch(x,y,x+26,y,x+26,y+26,x,y+26,x,y)
          if((n+m*13)%5===0)for(let k=0;k<8;k++)scratch(x+3*k,y,x+3*k,y+25)
        }
        break
      case 6:
        for(let k=0;k<7;k++){
          const d=k*14
          scratch(91+d,384-d,91+d,124+d,412-d,124+d,412-d,384-d,91+d,384-d)
        }
        ring(250,258,54,24);ring(251,258,19)
        break
      default:
        for(let n=0;n<40;n++){
          const x=85+rand()*330
          scratch(x,382,x+35*(rand()-.5),169+rand()*180,x-52*rand(),139+42*rand())
        }
        ring(248,215,120,54);ring(248,215,39);ring(248,215,9)
    }
}
// Eight negatives of the same drawings. The journal's second voice has
// altered the objects, leaving the grain and pencil pressure visible.
function verso(i:number,p:CanvasRenderingContext2D,rand:()=>number,pen:ReturnType<typeof pencil>){
 const {scratch,ring,stroke}=pen
 const blood='#7b1d1b',black='#170f12'
 function eye(x:number,y:number,r:number){
  for(let k=0;k<15;k++)stroke([x-r,y,x-r*.6,y-r*.31-k*.7,x,y-r*.38-k*.81,x+r*.55,y-r*.33-k*.55,x+r,y],1.2,black,4)
  scratch(x-r,y,x-r*.35,y+r*.3,x,y+r*.37,x+r*.43,y+r*.29,x+r,y)
  ring(x,y,r*.4);ring(x,y,r*.28)
  for(let n=0;n<94;n++){
   const a=TAU*n/94,d=r*(.26+rand()*.16)
   stroke([x,y,x+Math.cos(a)*d,y+Math.sin(a)*d],.87,blood,1)
  }
  p.fillStyle=black;p.beginPath();p.ellipse(x,y,r*.145,r*.276,0,0,TAU);p.fill()
  p.fillStyle='#ffeec9';p.beginPath();p.arc(x-r*.08,y-r*.13,r*.06,0,TAU);p.fill()
 }
 const wire=(x:number,y:number,X:number,Y:number,bend:number,color=black)=>{
  for(let n=0;n<8;n++){
   const a=[]
   for(let j=0;j<=32;j++){
    const u=j/32,b=Math.sin(u*Math.PI)
    a.push(x+(X-x)*u+Math.sin(u*7.7+n*.18)*bend*b+n*.95,y+(Y-y)*u+b*7*Math.cos(u*8.6))
   }
   stroke(a,.94,n%3?color:'#7a493660',2)
  }
 }
 switch(i){
  case 0:
   for(let j=0;j<8;j++){
    wire(50+j*57,110,239+j*5,221,17+j*4)
    for(let k=0;k<6;k++)stroke([48+j*57+k*2,110,48+j*57+k*2,99],1.1,black,1)
   }
   eye(256,249,121)
   for(let j=0;j<7;j++)wire(232+j*7,290,103+47*j,401,13+j*3,blood)
   stroke([35,331,100,331,121,317,147,350,162,291,174,336,222,332,416,330,431,305,448,349,457,333,484,332],2,blood,1)
   break
  case 1:
   for(let k=0;k<29;k++){
    const d=k*4.5
    stroke([36+d,119+d*.6,258,423-d,476-d,119+d*.6,36+d,119+d*.6],1.32,k%4?black:blood,2)
   }
   p.fillStyle='#e3c88a';p.beginPath();p.ellipse(255,235,123,53,0,0,TAU);p.fill()
   eye(256,236,136)
   for(let j=0;j<20;j++)stroke([140+j*12,217,80+j*17,132-rand()*39],1.5,black,3)
   break
  case 2:
   for(let j=0;j<4;j++){
    p.save();p.translate(258,251);p.rotate(TAU*j/4)
    pen.color(j===3?blood:black)
    for(let n=0;n<4;n++)ring(0,-61,47+n*3,87+n*2)
    for(let k=0;k<34;k++){
     const a=TAU*k/34
     stroke([47*Math.cos(a),-61+87*Math.sin(a),57*Math.cos(a+.045),-61+96*Math.sin(a+.045)],1.2,j===3?blood:black,2)
    }
    p.restore()
   }
   eye(256,251,68)
   break
  case 3:
   scratch(64,272,453,267,456,391,62,397,64,272)
   for(const x of [156,358]){
    ring(x,329,46);eye(x,326,47)
    for(let j=0;j<12;j++)wire(x+j-6,285,x+(j-6)*16,204+rand()*56,14)
   }
   pen.color(blood)
   for(let i=0;i<5;i++){
    const a=[]
    for(let j=0;j<170;j++)a.push(47+j*2.52,161+7*i+Math.sin(j*.73)*Math.sin(j*.21)*rand()*(j>44&&j<135?134:28))
    scratch(...a)
   }
   break
  case 4:
   for(let j=0;j<6;j++){
    const x=78+j*71
    pen.color(j===5?blood:black)
    ring(x,146,26,30)
    for(let line=0;line<35;line++){
     const y=line*1.6-27,dx=Math.sqrt(Math.max(0,27*27-y*y))
     stroke([x-dx,146+y,x+dx*(.92-j*.38),146+y-3],1.7,j===5?blood:black,1)
    }
    wire(x,184,x+(2-j)*36,246,13)
   }
   eye(258,284,137)
   for(let j=0;j<7;j++)wire(204+j*18,325,41+j*72,407,15+j)
   break
  case 5:
   for(let j=0;j<8;j++)for(let k=0;k<8;k++){
    const x=116+j*35,y=118+k*34,a=Math.hypot(j-3.5,k-3.5)
    if(a<2.1)continue
    for(let n=0;n<8;n++)stroke([x+3*n,y,x+3*n,y+21],2,(j+k)%3?black:blood,3)
   }
   eye(253,245,80)
   for(let j=0;j<13;j++)stroke([44,336-j*2,106,332-j*2,154,337-j*2,192,282-j,226,392-j*2,252,205-j,289,341-j,346,292-j,377,336-j,470,338-j],1,blood,2)
   break
  case 6:
   for(let j=0;j<24;j++){
    const x=j*5
    stroke([72+x,406-x*.42,72+x,102+x*.48,440-x,102+x*.48,440-x,408-x*.42,72+x,406-x*.42],1.42,j%5?black:blood,2)
   }
   for(let j=0;j<8;j++)wire(216+10*j,255,194+j*17,351,18)
   eye(256,216,94)
   pen.color(blood);ring(399,275,14)
   break
  default:
   for(let n=0;n<82;n++){
    const a=[]
    for(let k=0;k<=40;k++){
     const x=43+k*10.65,y=154+n*2.8+Math.sin(.36*k+n*.1)*13+Math.sin(k*1.9+n*.26)*6
     a.push(x,y)
    }
    stroke(a,.97,n%9?black:blood,3.8)
   }
   p.fillStyle='#dcbc82';p.beginPath();p.ellipse(256,231,123,55,0,0,TAU);p.fill()
   eye(256,237,157)
   for(let j=0;j<16;j++)wire(205+j*7,292,26+j*30,419+rand()*11,14+j,blood)
 }
}

export function manuscript(high:boolean){
 const paper=document.createElement('canvas')
 paper.width=high?704:512;paper.height=high?894:650
 const ctx=paper.getContext('2d')!
 const texture=new T.CanvasTexture(paper)
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 function write(i:number,lang:string,reverse:boolean){
  const copy=memories[lang]??memories.en
  const p=ctx,rand=seed(733+i)
  p.save();p.scale(paper.width/512,paper.height/650)
  const wash=p.createRadialGradient(251,276,66,253,300,438)
  wash.addColorStop(0,reverse?'#ebd3a6':'#faeacc');wash.addColorStop(.74,'#dfc392');wash.addColorStop(1,'#794734')
  p.fillStyle=wash;p.fillRect(0,0,512,650)
  for(let n=0;n<5400;n++){
   p.fillStyle=rand()<.4?'#211d1a26':'#8f634425'
   p.fillRect(rand()*512,rand()*650,rand()*2.2,rand()*3.2)
  }
  for(let j=0;j<20;j++){
   const x=j%2?rand()*33:480+rand()*40,y=rand()*650,r=15+rand()*100
   const stain=p.createRadialGradient(x,y,0,x,y,r)
   stain.addColorStop(0,'#5e271228');stain.addColorStop(.72,'#38190f10');stain.addColorStop(.9,'#47201218');stain.addColorStop(1,'#9b563900')
   p.fillStyle=stain;p.fillRect(x-r,y-r,2*r,2*r)
  }
  p.strokeStyle='#552c1d26';p.lineWidth=.85
  for(let j=0;j<18;j++){p.beginPath();p.moveTo(6,123+j*24);p.lineTo(502,120+j*24);p.stroke()}
  const pen=pencil(p,rand)
  p.fillStyle='#7f291d';p.textAlign='left'
  p.font='bold 20px monospace';p.fillText('CM   /   0'+(i+1)+'    ' + (reverse?'B':'A'),35,51)
  for(let n=0;n<8;n++){
   p.fillStyle=n===i?'#942b21':'#60342570'
   p.fillRect(344+n*16,31,8,n===i?23:14)
  }
  p.fillStyle='#341d16'
  const imprint=i===7?texts(lang).myRoom.toLocaleUpperCase():imprints[i]
  p.direction=/[\u0590-\u08ff]/.test(imprint)?'rtl':'ltr'
  p.font='bold 41px Georgia, serif';p.fillText(imprint,35,103,432)
  pen.scratch(34,112,476,110)
  p.save()
  p.translate(0,22);p.scale(1,1.19)
  if(reverse)verso(i,p,rand,pen)
  else recto(i,p,rand,pen.scratch,pen.ring)
  p.restore()
  p.fillStyle='#67231144'
  for(let j=0;j<19;j++){
   p.beginPath()
   p.arc(rand()*121+366,rand()*104+437,3+rand()*12,0,TAU)
   p.fill()
  }
  p.save()
  p.translate(417,475);p.rotate(i*.39)
  for(let n=0;n<16;n++){
   p.beginPath();p.strokeStyle='#65121654';p.lineWidth=1.5
   p.ellipse(0,0,6+n*2.15,10+n*2.8,-.4,n*.17,4.4+n*.13);p.stroke()
  }
  p.restore()
  pen.scratch(34,541,470,542)
  p.fillStyle=reverse?'#922c20':'#281613'
  p.font='italic 31px Georgia, serif';p.textAlign='center'
  p.direction=['he','ar'].includes(lang)?'rtl':'ltr'
  p.fillText(copy.front[i],256,589,434)
  p.restore()
  texture.needsUpdate=true
  return texture
 }
 return {texture,write}
}
