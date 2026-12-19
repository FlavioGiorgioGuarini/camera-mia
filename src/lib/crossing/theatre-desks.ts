import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'

const {sin,cos,PI}=Math,tau=2*PI
const {smoothstep:ease}=T.MathUtils
const rim=0xe6b960
function surface(b:Plate,positions:number[],indices:number[],colors:number[]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(indices);g.computeVertexNormals();b.put(g,0xffffff)
 g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
}

// The shoulder of each lock belongs to the same cap as the hairline.
// A tucked inner edge and a shared pole avoid gaps and black radial seams.
function crown(b:Plate,style:number,tone:number,high:boolean){
 const n=high?20:16,rows=high?5:4,side=style%2?-1:1
 const tied=style===1||style===4,short=style===5,long=style===2
 const xyz:number[]=[],tri:number[]=[],colors:number[]=[],base=new T.Color(tone),c=new T.Color()
 const top=[.142,.139,.149,.153,.143,.133][style]
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
  const a=i*tau/n,t=Math.max(0,j-1)/rows
  const s=sin(a),back=(1-cos(a))*.5
  const wave=.006*sin(3*a+style*2.7)+.003*cos(5*a+style)
  const cut=.062+.014*s*side-.16*back**1.25-(long?.054:.007)*back**2+wave
  const az=a-side*t*(tied?.39:.67)+.03*sin(a*3+style)
  const ridge=sin(6*a+t*3+style)*.002+cos(3*a-t)*.002
  const r=(j===0?.81:1)*cos(t*PI*.5)
  const x=r*sin(az)*(.094+(short?-.003:.003)+ridge)+side*t*t*.013
  const y=cut+(top-cut)*sin(t*PI*.5)+(j===0?.004:0)+t*(wave+ridge)
  const z=r*cos(az)*(.116+ridge)-.009-.012*t-(long?.041:.013)*back**2*(1-t)
  xyz.push(x,y,z)
  const shine=.85+.16*cos(5*a+2*t)+.12*sin(7*a-3*t+style)
  c.copy(base).multiplyScalar(j===0?.49:shine*(.68+.54*t)).toArray(colors,colors.length)
  if(j){
   const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
   tri.push(u,v,u+n,v,v+n,u+n)
  }
 }
 const peak=xyz.length/3
 xyz.push(.013*side,top,-.021);base.toArray(colors,colors.length)
 for(let i=0;i<n;i++)tri.push(rows*n+i,rows*n+(i+1)%n,peak)
 surface(b,xyz,tri,colors)
 if(tied)b.oval(-.008,.041,-.137,.063,.058,.056,tone,0,high?9:7)
}

// Six instanced concert faces. Bridge, cheeks, chin, hair shadow and
// beard share one surface so no dark sphere breaks through the jaw.
export function deskHead(style:number,tone:number,mane:number,high:boolean){
 const b=new Plate(),jaw=[.061,.05,.056,.063,.051,.054][style]
 const beard=style===0||style===5
 // Height, half width, front, side, nape and projection of the nose.
 const rows=[
  [-.136,.014,.078,.057,.032,0],[-.112,jaw,.093,.027,-.03,0],
  [-.084,.072,.094,.008,-.064,0],[-.068,.076,.098,.006,-.079,.001],
  [-.055,.079,.098,.006,-.085,.014],[-.046,.082,.101,.005,-.089,.021],
  [-.028,.085,.101,.004,-.096,.013],[-.009,.085,.099,.001,-.1,.006],
  [.014,.084,.1,-.002,-.103,.001],[.048,.084,.096,-.003,-.101,0],
  [.082,.075,.079,-.006,-.092,0],[.117,.04,.039,-.012,-.057,0]
 ]
 const samples=high?[0,.105,.214,.4,.57,.72,.9,1]:[0,.21,.4,.63,.87,1]
 const front=samples.slice(1).reverse().map(q=>-q).concat(samples)
 const n=front.length+3,xyz:number[]=[],tri:number[]=[],colors:number[]=[]
 const skin=new T.Color(tone),hair=new T.Color(mane),c=new T.Color()
 for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
  const [y,rx,nose,side,nape,bridge]=rows[j]
  const rear=i>=front.length,a=(i-front.length+1)*PI/4
  const q=rear?cos(a):front[i],x=q*rx,u=Math.abs(x)
  const cheek=Math.exp(-((u-.05)**2*1300+(y+.043)**2*2900))
  const socket=Math.exp(-((u-.034)**2*4400+(y+.009)**2*6800))
  const z=rear?side+(nape-side)*sin(a):side+(nose-side)*Math.sqrt(1-q*q)+
   bridge*Math.exp(-x*x*10400)+.0035*cheek-.0037*socket
  xyz.push(x,y,z)
  c.copy(skin).multiplyScalar((.73+.27*ease(y,-.135,-.056))*(.82+.18*ease(z,-.04,.082)))
  if(!rear){
   c.g*=1-.15*cheek;c.b*=1-.17*cheek;c.multiplyScalar(1-.34*socket)
   if(beard)c.lerp(hair,.66*(1-ease(y,-.126+.022*ease(u,.033,.068),-.088+.026*ease(u,.033,.068))))
   if(j===4)c.multiplyScalar(.72+.28*ease(u,0,.026))
   if(j===2)c.lerp(new T.Color(0x963f34),.39*(1-ease(u,0,.028)))
  }
  c.lerp(hair,ease(y,.033+.038*ease(z,.04,.09),.06+.041*ease(z,.04,.09)))
  c.toArray(colors,colors.length)
  if(j){
   const from=(j-1)*n+i,to=(j-1)*n+(i+1)%n
   tri.push(from,to,from+n,to,to+n,from+n)
  }
 }
 surface(b,xyz,tri,colors)
 b.tube([0,-.241,-.01],[0,-.069,-.01],.052,tone,0,.048,7)
 crown(b,style,mane,high)
 for(const s of [-1,1]){
  b.oval(s*.085,-.028,-.005,.011,.029,.018,tone,0,high?6:5)
  b.tube([s*.014,.012,.098],[s*.055,.018,.076],.0037,style===3?0x675246:mane,0,.002,4)
  if(style===1||style===4)b.oval(s*.086,-.057,.001,.005,.009,.005,rim,0,4)
  if(high&&style===0)b.put(new T.RingGeometry(.024,.026,14),rim,0,s*.035,-.007,.102,0,s*.35)
 }
 if(high&&style===0)b.box(0,-.003,.11,.022,.002,.003,rim)
 return carved(b)
}

// Sewn panels follow the chest contour. Edge colours model satin catches
// and pressed folds without a separate material or a second cloth layer.
export function concertCoat(high:boolean){
 const b=new Plate(),n=high?12:10
 b.shell([[.392,.103,.08],[.438,.183,.134],[.599,.157,.115],[.797,.146,.114,.01],
  [.894,.195,.114,.02],[.968,.213,.088,.012],[1.025,.082,.07]],0x26232a,0,n)
 const xyz:number[]=[],tri:number[]=[],colors:number[]=[],tint=new T.Color()
 // Each row gives the inside and outside edges, from waist to collar.
 function panel(s:number,rows:number[][]){
  rows.forEach(([x,y,z,inner,u,v,w,outer],i)=>{
   const a=xyz.length/3
   xyz.push(s*x,y,z,s*u,v,w)
   tint.setHex(inner).toArray(colors,colors.length)
   tint.setHex(outer).toArray(colors,colors.length)
   if(i)tri.push(...(s>0?[a-2,a-1,a,a-1,a+1,a]:[a-2,a,a-1,a-1,a,a+1]))
  })
 }
 for(const s of [-1,1]){
  panel(s,[
   [0,.761,.129,0xe6d6c6,.004,.76,.128,0xa79486],
   [0,.879,.142,0xffefda,.048,.883,.133,0xd4bda9],
   [0,.957,.128,0xf8e8d8,.079,.962,.107,0xc0ad9b],
   [0,1.015,.099,0xe2cbb8,.07,1.016,.081,0xfff0da]])
  panel(s,[
   [.003,.748,.131,0x35323b,.018,.761,.128,0x1e1b24],
   [.05,.88,.136,0x47424b,.099,.875,.118,0x2a2631],
   [.074,.939,.121,0x494553,.133,.922,.104,0x32313f],
   [.08,.95,.118,0x36323c,.102,.946,.103,0x25212b],
   [.079,.956,.117,0x4e4951,.148,.971,.085,0x322d37],
   [.061,1.014,.096,0x3c3942,.088,1.019,.062,0x252431]])
  panel(s,[
   [.044,.929,.137,0xbaa99c,.047,.934,.135,0xddcdb9],
   [.005,.977,.131,0xcbb7a5,.086,.98,.109,0xfff0dd],
   [.004,1.005,.117,0xfff2dd,.066,1.025,.071,0xf0dfcd]])
  panel(s,[
   [.003,.943,.146,0x17151e,.051,.932,.141,0x211c29],
   [.002,.957,.149,0x292635,.055,.952,.147,0x40394a],
   [.003,.961,.15,0x201e27,.054,.959,.145,0x24212c],
   [.003,.97,.146,0x282630,.05,.977,.133,0x383440]])
 }
 panel(-1,[
  [.09,.862,.124,0xb7a592,.15,.861,.089,0xc7b4a1],
  [.096,.879,.123,0xffefda,.146,.87,.094,0xe6d8cb]])
 panel(-1,[
  [.084,.854,.125,0x28242e,.157,.852,.086,0x2a2731],
  [.084,.865,.127,0x48424d,.157,.863,.09,0x3b3740]])
 surface(b,xyz,tri,colors)
 b.box(0,.957,.149,.019,.024,.009,0x282430)
 for(const [y,z] of [[.675,.123],[.732,.126],[.795,.137],[.844,.143],[.889,.145]])
  b.put(new T.CircleGeometry(.0048,6),y<.77?0xb39568:0x493b37,0,0,y,z)
 return carved(b)
}
