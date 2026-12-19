import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'
import {chamberNeck,deskBrows} from './theatre-chamber.ts'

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
  [-.133,.029,.08,.048,.018,0],[-.112,jaw,.094,.027,-.03,0],
  [-.084,.072,.094,.008,-.064,0],[-.068,.076,.098,.006,-.079,.001],
  [-.055,.079,.098,.006,-.085,.014],[-.046,.082,.101,.005,-.089,.021],
  [-.028,.085,.101,.004,-.096,.013],[-.009,.085,.099,.001,-.1,.006],
  [.014,.084,.1,-.002,-.103,.001],[.048,.084,.096,-.003,-.101,0],
  [.082,.075,.079,-.006,-.092,0]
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
 // Trade the last hidden ring under the hair for a closed underside
 // to the jaw, visible from the stalls. Both fans share their poles.
 const chin=xyz.length/3,peak=chin+1
 xyz.push(0,-.136,.055,0,.123,-.012)
 c.copy(skin).lerp(hair,beard?.62:0).multiplyScalar(.62).toArray(colors,3*chin)
 hair.toArray(colors,3*peak)
 for(let i=0;i<n;i++){
  const k=(i+1)%n
  tri.push(k,i,chin,chin-n+i,chin-n+k,peak)
 }
 surface(b,xyz,tri,colors)
 chamberNeck(b,tone,high)
 deskBrows(b,mane,style)
 crown(b,style,mane,high)
 for(const s of [-1,1]){
  b.oval(s*.085,-.028,-.005,.011,.029,.018,tone,0,high?6:5)
  if(style===1||style===4)b.oval(s*.086,-.057,.001,.005,.009,.005,rim,0,4)
  if(high&&style===0)b.put(new T.RingGeometry(.024,.026,14),rim,0,s*.035,-.007,.102,0,s*.35)
 }
 if(high&&style===0)b.box(0,-.003,.11,.022,.002,.003,rim)
 return carved(b)
}

// The shirt and the inside edge of the satin roll follow exactly the same
// seam. A shared, turned collar closes the gap around a moving neck.
export function concertCoat(high:boolean){
 const b=new Plate(),n=high?12:10
 // Spend one hidden waist loop on the collar instead of stacking cloth.
 b.shell([[.392,.103,.08],[.438,.183,.134],[.79,.146,.114,.01],
  [.894,.195,.114,.02],[.977,.213,.088,.012],[1.041,.085,.075,.006]],0x26232a,0,n)
 const xyz:number[]=[],tri:number[]=[],colors:number[]=[],tint=new T.Color()
 function stitch(s:number,a:number,b:number,c:number){
  if(s>0)tri.push(a,b,c)
  else tri.push(a,c,b)
 }
 function point(s:number,[x,y,z]:number[],color:number){
  const i=xyz.length/3
  // Lift the whole stand and roll together, tapering into the chest. Keep
  // the lower button line and the sleeve sockets at their original height.
  // Give the turned edge a separate 19 mm band above the shirt front.
  xyz.push(s*x,y+.016*ease(y,.924,1.015)+.005*ease(y,1.015,1.029),z)
  tint.setHex(color).toArray(colors,3*i)
  return i
 }
 function cloth(s:number,rows:number[][][]){
  const n=rows[0].length,start=xyz.length/3
  for(const [j,row] of rows.entries())for(const [i,p] of row.entries()){
   const a=point(s,p,p[3])
   if(j&&i){
    stitch(s,a-n-1,a-n,a-1)
    stitch(s,a-n,a,a-1)
   }
  }
  return start
 }
 // Height, shirt centre, seam, and outer edge of the shawl lapel.
 const chest=[
  [.757,.13,.004,.129,.019,.768,.127],
  [.878,.145,.051,.134,.097,.87,.115],
  [.936,.135,.073,.118,.145,.925,.097],
  [.977,.128,.077,.111,.134,.979,.086],
  [1.015,.115,.066,.085,.092,1.016,.053]
 ]
 const collar=[
  [0,1.015,.115,0,1.029,.114],[.066,1.015,.088,.062,1.038,.087],
  [.082,1.015,.015,.081,1.044,.018],[.058,1.015,-.05,.057,1.045,-.046],
  [0,1.015,-.074,0,1.046,-.066]
 ]
 for(const s of [-1,1]){
  cloth(s,chest.map(([y,front,x,z],i)=>[
   [0,y,front,i===1?0xffefda:i===3?0xc2a993:0xe4cdb9],
   [x,y,z,i===4?0xf5dfcc:0xbba18b]
  ]))
  // A narrow curved welt catches the light above the dark cloth.
  const satin=chest.map(([y,,x,z,u,v,w],i)=>[
   [x,y,z,0x211e29],
   [x+.31*(u-x),y+.31*(v-y),z+.31*(w-z)+(i===0?.003:.012),i===2?0x575360:0x44404c],
   [u,v,w,0x211f28]
  ])
  satin.push([[.062,1.038,.087,0x211e29],[.073,1.037,.071,0x393843],[.09,1.034,.015,0x211f28]])
  cloth(s,satin)
  const fold=cloth(s,collar.map(([x,y,z,u,v,w],i)=>[
   [u,v,w,0xfff0de],[x,y,z,i<2?0xbfa18a:0xaa8e77]
  ]))
  // Turn the collar in towards the throat rather than leaving a dark hole.
  const inside=point(s,[0,1.009,.015],0x72594b)
  for(let i=0;i<4;i++)stitch(s,fold+2*i,fold+2*i+2,inside)
  cloth(s,[
   [[.033,.939,.145,0xb6967a],[.04,.946,.142,0xdac6af]],
   [[.003,1.015,.116,0xe6cbb2],[.066,1.015,.088,0xfff3e5]]
  ])
  // Two folded wings gather into a raised knot.
  cloth(s,[
   [[.006,.946,.151,0x1b1823],[.052,.935,.142,0x231f28]],
   [[.004,.958,.155,0x302a3a],[.054,.953,.15,0x413846]],
   [[.004,.961,.154,0x16141c],[.054,.958,.144,0x1e1b23]],
   [[.006,.968,.149,0x322c37],[.05,.976,.134,0x423d49]]
  ])
 }
 cloth(-1,[
  [[.101,.862,.118,0xb7a592],[.15,.861,.089,0xc7b4a1]],
  [[.107,.877,.114,0xffefda],[.145,.871,.094,0xe6d8cb]]
 ])
 cloth(-1,[
  [[.096,.854,.121,0x28242e],[.157,.852,.086,0x2a2731]],
  [[.096,.865,.123,0x48424d],[.157,.863,.09,0x3b3740]]
 ])
 cloth(1,[
  [[-.009,.945,.156,0x18161e],[.009,.945,.156,0x18161e]],
  [[-.01,.96,.16,0x393542],[.01,.96,.16,0x302a38]],
  [[-.009,.971,.154,0x25212b],[.009,.971,.154,0x1a1722]]
 ])
 for(const [y,z] of [[.675,.127],[.732,.129],[.795,.137],[.844,.146],[.889,.148]]){
  const start=xyz.length/3
  const facets=y<.77?5:4
  for(let i=0;i<facets;i++){
   const a=2*PI*i/facets
   point(1,[.0048*cos(a),y+.0048*sin(a),z],y<.77?0xb39568:0x493b37)
   if(i>1)tri.push(start,start+i-1,start+i)
  }
 }
 surface(b,xyz,tri,colors)
 return carved(b)
}
