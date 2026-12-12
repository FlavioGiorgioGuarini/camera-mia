import type {CinemaText,Echoes} from './cinema-i18n'
// Seventeen independent eight-second vector shorts for the nocturnal festival.
// Every shape is drawn locally. The figures represent fictional institutions.
export const festival = [
  ['Il registro chiuso','The sealed ledger','Ogni firma lasciò un buco.','Each signature left a hole.',0xfd6339],
  ['Il metro unico','One measure','Tutte le ombre dovevano marciare al passo.','Even shadows had to march in step.',0xe54a34],
  ['Parti uguali','Equal shares','Prima di dividere il pane, contarono i palazzi.','Before sharing the bread, they counted the palaces.',0xd65c40],
  ['Testimone sintetico','Synthetic witness','Mille voci. Un solo originale.','A thousand voices. One original.',0x00b8a4],
  ['Le chiavi della costa','Keys to the coast','La casa sparì. La chiave rimase.','The house was gone. Its key remained.',0x3e9b64],
  ['La riva sbagliata','The wrong shore','Il confine raggiunse anche il mare.','The border reached the sea.',0x2d8ec0],
  ['Bel tempo obbligatorio','Mandatory sunshine','La pioggia smise di fare notizia.','Rain fell out of the news.',0xf78423],
  ['Asta del minuto','The minute auction','Tutto il nostro tempo, al miglior offerente.','All our time went to the highest bidder.',0xdd5778],
  ['Il turno di notte','Night shift','Chi osserva gli osservatori?','Who watches the watchers?',0x545bcc],
  ['Voto di ritorno','Return ballot','Un solo ingresso. Una sola uscita.','One way in. One way out.',0xb59429],
  ['La forma giusta','The right shape','Il colloquio finì prima di cominciare.','The interview ended before it began.',0x307b9b],
  ['Un minuto di silenzio','A minute of silence','Le parole trovarono un’altra via.','The words found another way.',0xc25797],
  ['Aria pulita','Clean air','Spostarono il fumo oltre il cartello.','They moved the smoke past the sign.',0x4c9586],
  ['Nuvola a secco','Dry cloud','La nuvola bevve l’ultimo fiume.','The cloud drank the last river.',0x447cbf],
  ['Fuori campo','Out of frame','Lo schermo non mostrò la fila degli aiuti.','The frame left out the aid queue.',0xd57522],
  ['Attesa stimata','Estimated wait','Il numero avanzava. Il cuore rallentava.','The number climbed. The heart slowed.',0xe7445b],
  ['Ultima fila','Back row','Alla fine lo schermo guardò noi.','At last the screen looked back.',0x8155b3],
] as const
export const filmLength=8
export const number=(i:number)=>String(i+1).padStart(2,'0')
const ink='#160f20', paper='#f9ebce', blue='#5f6680', white='#fff8e4'
export function paint(ctx:CanvasRenderingContext2D,id:number,seconds:number,it:boolean,reduced:boolean,copy?:CinemaText,recovered?:Echoes){
  const film=festival[id], red='#'+film[4].toString(16).padStart(6,'0')
  const t=Math.floor(seconds*(reduced?6:12))/(reduced?6:12)
  const {sin,cos,PI}=Math, two=PI*2
  const cut=(at:number,d:number)=>{const a=Math.max(0,Math.min(1,(t-at)/d));return a*a*(3-2*a)}
  const a=cut(.3,2),b=cut(2.4,2.1),c=cut(4.7,1.9)
  const range=(n:number,fn:(i:number)=>void)=>{for(let i=0;i<n;i++)fn(i)}
  function rect(x:number,y:number,w:number,h:number,color=ink){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
  }
  function line(color:string,width:number,...p:number[]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
    for(let i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1])
    ctx.stroke()
  }
  function poly(color:string,...p:number[]){
    ctx.beginPath();ctx.fillStyle=color
    for(let i=0;i<p.length;i+=2)i?ctx.lineTo(p[i],p[i+1]):ctx.moveTo(p[i],p[i+1])
    ctx.closePath();ctx.fill()
  }
  function oval(x:number,y:number,rx:number,ry:number,color=ink){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,two);ctx.fill()
  }
  function caption(s:string,x:number,y:number,sz:number,color=ink){
    ctx.fillStyle=color;ctx.font='900 '+sz+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(s,x,y,900)
  }
  function at(x:number,y:number,rotation:number,scale:number,fn:()=>void){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);fn();ctx.restore()
  }
  function eye(x:number,y:number,sz:number,focus=0){
    oval(x,y,sz,sz*.59);oval(x,y,sz*.93,sz*.49,white)
    oval(x+sz*focus,y,sz*.43,sz*.48,red);oval(x+sz*focus,y,sz*.22,sz*.37)
    oval(x+(focus+.1)*sz,y-.18*sz,sz*.08,sz*.08,white)
  }
  function walker(x:number,y:number,s:number,step:number,color=ink){
    at(x,y,0,s,()=>{
      const dx=16*sin(step)
      for(const sign of [-1,1]){
        line(ink,12,0,-34,dx*sign,-22,dx*sign*1.6,0)
        line(ink,9,0,-64,-dx*sign*1.5,-50,-dx*sign*2,-42)
      }
      poly(color,-12,-73,12,-73,24,-28,-22,-28)
      oval(0,-89,22,22);oval(2,-87,17,17,paper)
      poly(ink,-20,-84,-16,-110,7,-115,24,-102,11,-92,3,-97,0,-89,-8,-94)
      rect(6,-89,4,8)
    })
  }
  // The archivist returns in profile. The pupils track the action between held cels.
  function witness(x:number,y:number,scale:number,mirror=false){
    at(x,y,.031*sin(t*2),scale,()=>{
      if(mirror)ctx.scale(-1,1)
      const wind=sin(t*3.1)*8
      poly(ink,-160,198,-118,119,-67,97,-16,92,55,126,91,197)
      poly(red,-145,198,-107,131,-57,112,28,144,-18,198)
      poly(paper,-70,120,-53,43,6,63,-7,125,-29,152)
      poly(blue,-62,102,-47,56,2,64,-6,122)
      poly(ink,-108,-16,-72,-103,26,-119,85,-61,78,-14,93,12,74,18,62,54,24,90,-46,67,-91,27)
      poly(paper,-103,-16,-68,-100,24,-115,81,-60,74,-12,87,9,71,16,58,51,23,85,-44,62,-88,23)
      poly(ink,-82,-70,-131,72,-85,41,-94,116,-43,42,-42,-34,-10,-1,5,-58,30,-21,56,-61,88,-35,96,-56,46,-111,-36,-135,-111,-82,-134,6)
      poly(blue,-101,-70,-43,-113,23,-100,-15,-97,-9,-81,-30,-90,-70,-72,-56,-85)
      poly(ink,-89,-34,-53,-62,-36,53,-63,2,-77,91,-106+wind,124,-97,73,-155+wind,95,-126,52,-198+wind,45,-145,29)
      line(blue,3,-97,2,-124,36,-168+wind,49)
      line(blue,3,-88,12,-99,53,-126+wind,72)
      poly(blue,-7,-45,12,-35,18,-18,6,12,-11,47,-28,30)
      const blink=Math.abs(t-6.64)<.1||Math.abs(t-1.42)<.1
      if(!blink){
        poly(white,15,4,30,-11,66,-16,51,16,33,19)
        oval(46,2,12,17);oval(46,3,8,14,red)
        oval(47+2*sin(t*2),1,4,10);oval(50,-5,4,4,white)
      }
      line(ink,5,12,6,30,blink?13:-13,63,blink?9:-16,71,blink?4:-23)
      line(ink,4,11,-25,49,-35,66,-32)
      line(ink,3,52,36,64,33);line(ink,2,26,21,36,24)
      line(ink,2,-48,118,-19,158,17,125)
      for(let j=0;j<7;j++)line(ink,2,-132+j*10,188,-117+j*10,156)
      oval(-56,60,8,8,red);line(red,4,-56,60,-54+wind,93)
    })
  }
  function home(x:number,y:number,k:number){
    rect(x-49*k,y-74*k,98*k,74*k)
    poly(ink,x-66*k,y-74*k,x,y-120*k,x+66*k,y-74*k)
    rect(x-18*k,y-55*k,36*k,55*k,paper)
  }
  function letter(x:number,y:number,angle:number){
    at(x,y,angle,1,()=>{
      rect(-49,-61,98,122);rect(-43,-55,86,110,white)
      range(4,i=>rect(-29,i*14-36,58,4));oval(12,33,13,13,red)
    })
  }
  function waves(y:number){
    range(4,j=>{for(let x=0;x<1100;x+=16){
      rect(x,y+j*17+Math.sin(x*.042+3*t+j*.5)*7,18,8,j%2?ink:red)
    }})
  }
  ctx.save()
  ctx.setTransform(ctx.canvas.width/1000,0,0,ctx.canvas.height/500,0,0)
  ctx.lineJoin='round';ctx.lineCap='round'
  rect(0,0,1000,500,paper)
  ctx.save();ctx.beginPath();ctx.rect(0,56,1000,392);ctx.clip()
  if(!reduced){ctx.translate(.7*sin(46*t),.8*cos(28*t))}
  ctx.globalAlpha=.12
  range(33,i=>{line(ink,2,-200+i*50,446,i*50+20,50)})
  ctx.globalAlpha=1
  oval(500,265,151+21*b,151+21*b,white)
  line(ink,6,0,392,1000,392)
  if(recovered){
    // Reassemble the three missing voices on the very strip that hid them in reel 01.
    const reveal=reduced?1:cut(.2,2.4)
    rect(0,51,1000,403,ink)
    oval(500,265,280,280,'#ffc980')
    range(47,i=>line(ink,3,i*29-184,405,i*29-66,360))
    range(3,i=>{
      const x=286+i*214
      const lift=reduced?0:Math.sin(t*2.7+i*.43)
      walker(x,394,1.44+i*.24,lift,[red,blue,ink][i])
      for(let j=0;j<2;j++){
        const y=184-i*28-j*30+lift*4
        line(ink,6,x-33,y-16,x,y,x+33,y-16)
      }
    })
    range(4,i=>rect(0,164+i*51,1000*(1-reveal),27))
    const part=reduced?2:Math.min(2,Math.floor(t/1.29))
    ctx.restore()
    ctx.direction=copy?.rtl?'rtl':'ltr'
    rect(0,0,1000,56);rect(0,448,1000,52)
    caption(recovered.frame.toUpperCase(),500,29,25,white)
    caption(t<3.86&&!reduced?recovered.lines[part]:recovered.caption,500,475,25,white)
    ctx.restore()
    return
  }
  switch(id){
    case 0:
      range(5,i=>letter(150+i*175,248+25*sin(i+2*t),.13*sin(i+t)))
      range(4,i=>rect(0,170+i*43,1000*cut(.5+i*.83,1.4),25))
      range(5,i=>eye(150+i*175,248+15*sin(i+t),38*c,.28*sin(t)))
      break
    case 1:
      range(10,i=>{
        const h=156+sin(i*4)*90*(1-b)
        rect(i*95+43,390-h,20,h,red)
        walker(65+i*95,390,1.1+.36*sin(i)*(1-a),t*6+i*(1-a))
      })
      rect(0,60+151*b,1000,14);range(61,i=>rect(i*17,63+151*b,3,i%4?18:32))
      rect(0,63,1000,140*c)
      break
    case 2:
      range(6,i=>{
        const x=85+i*93
        walker(x,375,1.25,0)
        oval(x+(740-x)*b,232-112*sin(b*PI)+i*21*b,40,19,red)
      })
      range(4,i=>rect(650+i*64,197,35,194))
      poly(ink,603,187,765,83,936,187)
      oval(758,167,122*c,58*c,red);line(white,6,699,155,726,180,784,138)
      break
    case 3:
      walker(100,385,2.1,t*3,red)
      range(5,i=>line(ink,4,157,200+i*11,300,120+i*44))
      rect(294,131,152,224);caption(copy?.ai??'AI',370,242,65,white)
      range(4,i=>range(3,j=>{if(cut(.5+i*.8+j*.4,.5)>0)walker(530+i*130,163+j*113,.9,2*t,blue)}))
      range(4,i=>{if(c)rect(510+i*130,75,47,19,red)})
      break
    case 4:
      waves(338)
      range(5,i=>{const x=105+i*124,k=1.05*(1-cut(.5+i*.47,.65))
        home(x,333,k)
        poly(ink,x-63,335,x-11,335-39*(1-k),x+57,335)
      })
      walker(815,388,1.6,-4*t*(1-b),red)
      at(560,221-42*c,-.33,1.2*b,()=>{
        oval(0,0,51,51);oval(0,0,26,26,paper);rect(29,-12,158,24);rect(161,0,25,46);rect(126,0,13,32)
      })
      line(red,7,320,334,320,334-c*140,366,334-c*170)
      oval(293,331-95*c,32*c,15*c,red)
      break
    case 5:
      waves(353);home(854,339,1.65)
      at(110+342*a,313+10*sin(t*3),.12*sin(t),1,()=>{
        walker(0,6,.86,0);poly(ink,-115,-4,115,-4,68,31,-73,31)
      })
      range(7,i=>rect(540+i*29,75,21,316*cut(.9+i*.49,.65),red))
      range(5,i=>oval(450-i*16*c,279-i*28*c,5*c,5*c))
      break
    case 6:
      rect(200,88,600,298);rect(216,104,568,266,blue)
      range(74,i=>{const x=i*131%995,y=65+(i*107+t*193)%318;line(ink,4,x,y,x-13,y+22)})
      rect(216,104,568*b,266,paper)
      oval(477,220,88*b,88*b,red)
      walker(723,364,1.32,0);walker(85,389,1.5,t*4)
      range(2,i=>line(ink,11,490,88,431+i*109,29))
      break
    case 7:
      poly(ink,338,84,665,84,522,249,665,393,338,393,477,249)
      poly(red,363+116*b,105+139*b,641-124*b,105+139*b,500,251)
      poly(red,356,381,638,381,500,381-110*b)
      range(5,i=>oval(500,250+(i*14+t*130)%61,4,4,paper))
      walker(191,381,2,t*2);walker(819,381,2,2*t)
      caption('×'+Math.floor(1+99*c),810,109,66,red)
      break
    case 8:
      range(5,i=>{
        line(ink,15,106+194*i,52,106+194*i,126)
        eye(106+i*194,149+26*cos(i+t),68,.4*Math.sin(i+3*t))
      })
      walker(110+720*a,385,1.25,t*5)
      eye(500,255,170*b,.29*sin(t*3))
      eye(500,255,64*c)
      break
    case 9:
      rect(299,220,407,172);rect(350,218,292,20,white)
      caption('✓',503,313,90,red)
      range(3,i=>{
        const v=cut(.25+i*1.64,2)
        letter(500+281*sin(v*two),115+172*(1-cos(v*two))*.5,v*two)
      })
      rect(299,247,406,142)
      caption('1 / 1',500,319,67,white);walker(100,388,1.6,t*3)
      break
    case 10:
      walker(91+250*a,385,1.8,t*3*(1-a));rect(403,72,177,315)
      rect(427,159,129,129,white);oval(280+157*a-200*b,225+102*b,68,68,red)
      rect(701,185,92,92,red);walker(749,382,1.1,t*4)
      if(c)line(red,18,381,113,616,332,496,222,381,332,616,113)
      break
    case 11:
      walker(181,389,2,0,red);rect(189,211,167*a,9)
      range(13,i=>{
        const x=356+i*41
        rect(x,180,26,101,ink)
        const y=228-105*c-41*c*cos(i+t)
        line(red,7,x-24*c,y-22*c*sin(i+5*t),x,y,x+24*c,y-22*c*sin(i+5*t))
      })
      rect(307,151,630*b,143)
      if(c)range(8,i=>{const x=320+i*74,y=141-36*c*cos(i+t)
        line(red,5,x-23,y-13*sin(6*t+i),x,y,x+23,y-13*sin(6*t+i))})
      break
    case 12:
      range(4,i=>home(119+i*156,387,1))
      rect(257,211,60,172);rect(641,94,12,293,red);home(853,387,1.23)
      range(9,i=>oval(286+i*(20+49*b),185-57*Math.sin(.33*i)-9*cos(i+3*t),36+i*4,32+i*3))
      caption('✓',440,223,99,red)
      break
    case 13:
      rect(0,391,1000,52-50*b,red)
      range(4,i=>rect(350+i*85,121,73,230))
      range(5,i=>rect(350,137+42*i,318,10,blue))
      range(16,i=>oval(355+(i*53)%312,389-((i*37+135*t)%157),5,7,red))
      range(5,i=>oval(327+i*89,130,61+17*b,53+14*b))
      range(3,i=>line(ink,4,122+i*300,393,146+i*300,394+c*18,106+i*300,394+c*52))
      break
    case 14:
      range(10,i=>walker(65+i*88,381,1.3,1.6*t))
      rect(59,243,156,146,red);rect(117,268,36,95,white);rect(87,297,95,36,white)
      const edge=287+446*b
      rect(0,54,edge,396);rect(edge,54,244,395,paper)
      oval(edge+122,230,75,75,red);rect(edge+244,54,735,395)
      rect(0,54,1000,22);rect(0,423,1000,26)
      break
    case 15:
      rect(107,99,785,248)
      range(72,i=>{
        const x=120+10.5*i,offset=(i*8-t*71)%99
        line(red,7,x,238,x+5,238-93*Math.exp(-((offset-42)**2)/105)*(1-c),x+11,238)
      })
      caption(String(100+Math.floor(t*152)),500,153,49,white)
      walker(201,395,1.5,0);walker(781,395,1.5,0)
      break
    default:
      range(4,j=>range(7,i=>{
        const x=96+i*135,y=137+j*76
        rect(x-44,y-24,88,54);eye(x,y,29*a,.3*sin(t+i))
      }))
      eye(500,248,260*b,.1*cos(2*t))
      walker(500,380,c*1.75,0,red)
  }
  if([0,5,8,11,14,16].includes(id)){
    const mirror=id%2===0
    const entrance=cut(5.43,.88)
    const x=mirror?1230-entrance*382:-230+entrance*382
    witness(x,279,1.19,mirror)
  }
  ctx.restore()
  rect(0,0,1000,56);rect(0,448,1000,52)
  rect(0,0,94,56,red)
  caption(number(id),47,29,30,white)
  const translated=copy?.films[id]
  ctx.direction=copy?.rtl?'rtl':'ltr'
  caption((translated?.[0]??film[it?0:1]).toLocaleUpperCase(copy?.locale),533,29,25,white)
  caption(t>4?(translated?.[1]??film[it?2:3]):'•   •   •',500,475,25,white)
  rect(0,496,1000*Math.min(1,t/filmLength),4,red)
  ctx.restore()
}
