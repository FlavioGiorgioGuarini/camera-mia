import * as T from 'three'

const {cos,sin,PI,abs,sqrt,exp,max,min}=Math
const {smoothstep:ease,clamp}=T.MathUtils
const tau=2*PI
type P=[number,number,number]
type Tint=number|T.Color
const rgb=(hex:number)=>new T.Color(hex)
const vector=([x,y,z]:P)=>new T.Vector3(x,y,z)
const bell=(n:number,w:number)=>exp(-((n/w)**2))
const ivory=0xfff0d6,gold=0xe7b961
const map=new T.Color()

// The close-ups use continuous surfaces. A few relative offsets carry jaw
// rotation, brow lift and lid closure, so seeking never replays a simulation.
function sculpt(expressive=false){
 const positions:number[]=[],tri:number[]=[],colours:number[]=[]
 const jaw:number[]=[],brow:number[]=[],blink:number[]=[],strands:number[]=[]
 function sample(x:number,y:number,z:number,c:Tint,j=0,b=0,l=0,protrude=0,across=0,along=0){
  positions.push(x,y,z)
  const {r,g,b:blue}=typeof c==='number'?map.setHex(c):c
  colours.push(r,g,blue)
  if(expressive){
   strands.push(Math.round(across*65535),Math.round(along*65535))
   jaw.push(0,j,j*.196+protrude)
   brow.push(0,b,0)
   blink.push(0,l,abs(l)*.34)
  }
 }
 function strip(n:number,m:number,fn:(u:number,v:number)=>void,reverse=false){
  const first=positions.length/3
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   fn(i/n,j/m)
   if(!i||!j)continue
   const d=first+j*(n+1)+i,a=d-n-2,b=a+1,c=d-1
   if(reverse)tri.push(a,c,b,b,c,d)
   else tri.push(a,b,c,b,d,c)
  }
 }
 function oval(x:number,y:number,z:number,w:number,h:number,d:number,c:Tint,n=10,jaw=0,brow=0){
  strip(n,max(5,n>>1),(u,v)=>{
   const a=tau*u,t=PI*(v-.5)
   sample(x+w*sin(a)*cos(t),y+h*sin(t),z+d*cos(a)*cos(t),c,jaw,brow)
  })
 }
 // The catchlight is smaller than two millimetres. Keep its curved front
 // and spend the triangles of the hidden hemisphere on the eye sockets.
 function glint(x:number){
  const centre=positions.length/3
  sample(x,.0023,.00418,ivory)
  for(let i=0;i<10;i++){
   const a=tau*i/10
   sample(x+.00113*cos(a),.0023+.00104*sin(a),.0037,ivory)
   tri.push(centre,centre+1+i,centre+1+(i+1)%10)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.setIndex(tri);g.computeVertexNormals()
  if(expressive){
   g.setAttribute('uv',new T.Uint16BufferAttribute(strands,2,true))
   g.morphTargetsRelative=true
   g.morphAttributes.position=[jaw,brow,blink].map((a,i)=>{
    const attr=new T.Float32BufferAttribute(a,3)
    attr.name=['Mandibola','Sopracciglia','Palpebre'][i];return attr
   })
   // Fit the same deformation to skin, lips, mouth cavity and teeth. The
   // mandible stays independent of the width and forward reach of the lips.
   const round=new T.BufferAttribute(new Float32Array(positions.length),3)
   round.name='Arrotondamento'
   for(let i=0;i<positions.length;i+=3){
    const x=positions[i],y=positions[i+1],z=positions[i+2]
    if(y<-.115||y>-.052||z<.055||abs(x)>.051)continue
    const weight=(1-ease(abs(x),.019,.051))*(1-ease(abs(y+.082),.008,.03))*ease(z,.055,.086)
    round.setXYZ(i/3,-.23*x*weight,(y+.082)*.15*weight,.0042*weight)
   }
   g.morphAttributes.position.push(round)
  }
  return g
 }
 return {sample,strip,oval,glint,finish}
}
type Sculpt=ReturnType<typeof sculpt>

// Cross sections from the chin pad to the crown. Each describes the half
// width, midline, temple, occiput and projection of the nose, in metres.
const profile=[
 [-.127,.003,.067,.063,.058,0],[-.124,.021,.082,.052,.04,0],
 [-.117,.036,.091,.032,.006,0],[-.109,.048,.095,.013,-.024,0],
 [-.099,.059,.093,.003,-.051,0],[-.091,.064,.094,.001,-.07,0],
 [-.082,.068,.096,.001,-.077,0],[-.071,.071,.097,.001,-.081,0],
 [-.061,.074,.098,0,-.085,.002],[-.056,.075,.099,0,-.087,.012],
 [-.052,.076,.099,0,-.089,.024],[-.047,.078,.099,0,-.091,.027],
 [-.042,.08,.099,0,-.095,.024],[-.033,.082,.099,0,-.097,.018],
 [-.021,.083,.098,0,-.1,.014],[-.01,.082,.098,0,-.102,.009],
 [0,.081,.099,0,-.104,.006],[.012,.081,.101,-.001,-.106,.003],
 [.025,.082,.101,-.002,-.107,0],[.045,.082,.098,-.003,-.106,0],
 [.067,.08,.093,-.006,-.102,0],[.087,.075,.082,-.009,-.092,0],
 [.103,.064,.066,-.011,-.078,0],[.116,.046,.042,-.013,-.058,0],
 [.124,.026,.016,-.014,-.038,0],[.127,.002,-.012,-.014,-.016,0]
]
function section(y:number,female:boolean){
 let i=1
 while(i<profile.length-1&&profile[i][0]<y)i++
 const a=profile[i-1],b=profile[i],prev=profile[max(0,i-2)],next=profile[min(profile.length-1,i+1)]
 const h=b[0]-a[0],u=clamp((y-a[0])/h,0,1)
 function smooth(k:number){
  const m=h*(b[k]-prev[k])/(b[0]-prev[0]),n=h*(next[k]-a[k])/(next[0]-a[0])
  return a[k]+u*(m+u*(3*(b[k]-a[k])-2*m-n+u*(m+n+2*(a[k]-b[k]))))
 }
 return {width:smooth(1)*(female?.93+.07*ease(y,-.11,-.053):1),front:smooth(2),side:smooth(3),
  rear:smooth(4),nose:smooth(5)*(female?.83:1)}
}
const eyeY=-.009,eyeX=.033
function front(x:number,y:number,female:boolean,ring=section(y,female)){
 const a=abs(x),q=a/ring.width
 const socket=bell(a-eyeX,.022)*bell(y-eyeY,.016)
 const cheek=bell(a-.047,.022)*bell(y+.032,.018)
 const ridge=bell(a-.031,.025)*bell(y-.011,.012)
 const wing=bell(a-.0124,.0063)*bell(y+.051,.005)
 const lip=bell(a,.023)*bell(y+.082,.009)
 const groove=bell(a,.0038)*bell(y+.066,.008)
 const crease=bell(a-.017-(.059+y)*-.302,.0038)*bell(y+.07,.018)
 return ring.side+(ring.front-ring.side)*max(0,1-q*q)**.427+
  ring.nose*bell(a,.0109)+.011*wing-.0031*socket+.0062*cheek+.0038*ridge+
  .0023*lip-.0012*groove-.0016*crease
}
function features(b:Sculpt,high:boolean,female:boolean,solo:boolean){
 const skin=rgb(female?(solo?0xd18c66:0xd89876):0xdfa984),rose=rgb(female?0xc66e55:0xd0846b),moustache=rgb(0x482f27)
 const shade=rgb(0x683824),col=rgb(0)
 const n=high?72:46,m=high?75:52
 const rings=Array.from({length:m+1},(_,i)=>section(-.127+.254*i/m,female))
 b.strip(n,m,(u,v)=>{
  const y=-.127+.254*v,ring=rings[Math.round(v*m)]
  const t=u<.16?(u/.16-2)*PI/2:u>.84?(1+(u-.84)/.16)*PI/2:(u-.5)*PI/.68
  const x=ring.width*sin(t),a=abs(x)
  const z=cos(t)>0?front(x,y,female,ring):ring.side+(ring.side-ring.rear)*cos(t)
  const socket=bell(a-eyeX,.022)*bell(y-eyeY,.013)
  const under=bell(a-eyeX,.021)*bell(y+.021,.008)
  const cheek=bell(a-.048,.024)*bell(y+.037,.022)
  const nose=bell(a,.021)*bell(y+.049,.013)
  const groove=bell(a-.022,.0038)*bell(y+.07,.012)
  const jitter=sin(x*2483+y*3141)*sin(z*3621)
  col.copy(skin)
  if(z>.01){
   col.lerp(rose,.39*cheek+.31*nose+.17*under)
   col.lerp(shade,.19*socket+.05*under+.084*groove+.17*bell(y+.095,.0043)*bell(a,.017))
   if(!female){
    const beard=1-ease(y,-.105+.052*ease(a,.008,.075),-.079+.052*ease(a,.008,.075))
    const lip=bell(y+.069,.0061)*bell(a-.011,.013)
    col.lerp(moustache,clamp((.55*beard+.31*lip)*(.87+.13*jitter),0,.68))
   }
  }
  const shadeY=(.63+.37*ease(y,-.127,-.065))*(1-.23*ease(y,.047,.097))
  col.multiplyScalar((.79+.21*ease(z,-.026,.092))*shadeY*(1+.024*jitter))
  // Carry the roots into the skin itself where the crown meets the temples.
  const root=.057+.013*ease(z,.024,.094)-.102*(1-ease(z,-.078,.037))
  if(female&&!solo&&y>.03&&z>.018){
   const edge=.068-.016*ease(a,.036,.081)+.0018*sin(355*x)-.005*bell(x-.013,.012)
   col.lerp(moustache,.79*ease(y,edge-.01,edge+.004))
  }
  if(!female&&y>.011){
   // Extend the dark roots onto the forehead under each lock. This also
   // leaves a soft contact shadow at the temples at low resolution.
   const edge=.068-.024*ease(a,.037,.083)+.0023*sin(x*212)-.005*bell(x+.019,.013)
   col.lerp(moustache,.84*ease(y,edge-.013,edge+.003)*ease(z,.012,.066))
  }
  if(y>root)col.lerp(moustache,ease(y,root,root+.008))
  const jaw=-.0102*(1-ease(y,-.099,-.078))*ease(z,-.058,.064)
  const brow=.0037*bell(a-.027,.028)*bell(y-.013,.012)*ease(z,.04,.07)
  b.sample(x,y,z,col,jaw,brow)
 })
 for(const s of [-1,1]){
  // Each nostril follows the underside of an alar wing.
  const x=s*.0107
  b.oval(x,-.0541,front(x,-.0541,female)-.00043,.0036,.00146,.00174,0x552c21)
  b.oval(.0816*s,-.026,-.003,.0107,.0274,.016,skin,high?14:10)
  b.oval(.0841*s,-.0244,.008,.0064,.018,.0065,rose)
  b.strip(high?15:9,6,(u,v)=>{
   const t=-1.24+u*4.48,a=tau*v,r=.0026*cos(a)
   b.sample(s*(.082+(.008+r)*cos(t)),-.024+(.022+r)*sin(t),.012+.0024*sin(a),skin)
  },s<0)
  if(female){
   b.oval(s*.084,-.051,.004,.004,.004,.004,gold)
   b.oval(s*.084,-.063,.004,.001,.012,.001,gold,6)
   b.oval(s*.084,-.076,.004,.0046,.007,.0046,ivory)
  }
 }
}

const atEye=(s:number,t:number)=>s*(eyeX+t*.0164)
const orbit=(t:number)=>.0954-.00575*t-.00395*t*t
const arc=(t:number)=>max(0,1-t*t)**.715
const fissure=(t:number,upper:boolean)=>eyeY+.00112*t+arc(t)*(upper?.00497:-.00368)
function eyelids(b:Sculpt,s:number,high:boolean,female:boolean,solo:boolean){
 const n=high?28:18
 const deep=rgb(female?0x673525:0x52311e),skin=rgb(female?(solo?0xd18c66:0xd89876):0xdfa984),fold=rgb(0x754133)
 const shade=rgb(0)
 for(const upper of [true,false]){
  b.strip(n,high?9:6,(u,v)=>{
   const t=2*u-1,x=atEye(s,t)+s*.002*t*v
   const y=fissure(t,upper)+(upper?1:-1)*v*(.0011+.0112*arc(t))
   const z=orbit(t)+.00065+.00046*sin(v*PI)
   const depth=T.MathUtils.lerp(z,front(x,y,female)-.00046,upper?ease(v,.02,.94):v)
   shade.copy(skin).lerp(fold,.063+.089*bell(v-.46,.123)+.122*(1-v))
   if(upper)shade.lerp(deep,.38*bell(v,.157))
   const close=(upper?-.00559:.00322)*arc(t)*(1-v)**1.67
   b.sample(x,y,depth,shade,0,upper?.0019*v:0,close)
  },upper?s<0:s>0)
  // The lash line stops at the tear duct. Keep the lower waterline warm.
  b.strip(n,1,(u,v)=>{
   const t=2*u-1,x=atEye(s,t),depth=orbit(t)+.00094
   const y=fissure(t,upper)+(upper?1:-1)*v*(upper?.00127:.00056)*arc(t)
   b.sample(x,y,depth,upper?0x40241e:0xc7876c,0,0,(upper?-.00559:.00322)*arc(t))
  },upper?s<0:s>0)
 }
 // A tapered brow with a soft lower edge and a higher outer arch.
 const brow=rgb(female?0x613326:0x38211b)
 b.strip(high?26:15,5,(u,v)=>{
  const x=s*(.012+.048*u)
  const base=.0088+.0053*sin(u*PI*.94)-.0021*u
  const y=base+(v-.5)*(.0011+.0051*sqrt(1-u))*(.44+.56*ease(u,0,.074))+.00026*sin(71*u)
  shade.copy(brow).multiplyScalar(.68+.48*v+.21*sin(u*53)+.18*sin(u*79+v))
  b.sample(x,y,front(x,y,female)+.00155,shade,0,.0056*(1-u)+.0023)
 },s<0)
}

// The same elliptical aperture fits the existing blink transform on the
// front row. No additional mesh, material or shader is needed on that row.
export function readerEyes(){
 const b=sculpt(),colour=rgb(0),iris=rgb(0x69402c),pupil=rgb(0x181416)
 for(const s of [-1,1]){
  b.strip(16,6,(u,v)=>{
   const t=2*u-1,x=.0164*t,y=T.MathUtils.lerp(fissure(t,false),fissure(t,true),v)-eyeY
   const r=Math.hypot(x,y-.00086)
   colour.setHex(0xf4ddc6).lerp(iris,1-ease(r,.0051,.0069)).lerp(pupil,1-ease(r,.0022,.0038))
   colour.multiplyScalar(.81+.19*sin(PI*v))
   b.sample(atEye(s,t),y,orbit(t)-.093+.00025*sin(v*PI),colour)
  },s<0)
  b.glint(s*eyeX-.0019)
 }
 return b.finish()
}

function lips(b:Sculpt,high:boolean,female:boolean){
 const red=rgb(female?0xb65349:0xb76a57),deep=rgb(0x652c26),reflect=rgb(0xe4a080),shade=rgb(0)
 for(const upper of [true,false]){
  b.strip(high?30:20,6,(u,v)=>{
   const t=2*u-1,a=abs(t),width=max(0,1-t*t)**.77
   const x=.0251*t
   const border=upper?.0042+.0025*bell(a-.29,.172):.00645
   const y=-.082-.00217*a*a+(upper?1:-1)*(.00071+v*border)*width
   // The vermilion edges sit just in front of the oral cavity.
   const z=T.MathUtils.lerp((female?.09917:.1013)-.0074*t*t,front(x,y,female)-.00037,v)+
    (female?(upper?.00159:.00098):.00313)*sin(v*PI)*width
   shade.copy(red).lerp(deep,.31*a+.32*(1-v)+(upper?.15:0))
   if(!upper)shade.lerp(reflect,.31*bell(v-.56,.172)*width)
   b.sample(x,y,z,shade,(upper?.00117:-.0107)*width-.0028*(1-width),0,0,.00048*width)
  },!upper)
 }
}
function mouthInterior(b:Sculpt,high:boolean,reader=false){
 const n=high?30:20
 const depth=reader?.09856:.1005
 // The upper incisors are visible through the widening opening. The
 // lower lip follows the jaw rather than scaling a dark sphere.
 b.strip(n,2,(u,v)=>{
  const t=u*2-1,w=max(0,1-t*t)**.77
  b.sample(.0247*t,-.082-.00217*t*t+(v-.5)*.00285*w,depth-.007*t*t,
   v<.4?0x652c2a:0x36191b,(-.0107+.012*v)*w-.0028*(1-w))
 })
 b.strip(n,2,(u,v)=>{
  const t=u*2-1,w=max(0,1-t*t)
  b.sample(.0178*t,-.08165-.0011*t*t-.00027*w*(1-v),depth+.00043-.00365*t*t,
   v<.5?0xd8b598:0xaa7d69,-.00323*w*(1-v))
 })
}
function speakingMouth(high:boolean){
 const b=sculpt(true)
 mouthInterior(b,high)
 return b.finish()
}

function hair(b:Sculpt,high:boolean,female:boolean,solo:boolean){
 const base=rgb(female?(solo?0x52241a:0x622e20):0x301f1b),light=rgb(female?0xa35b37:0x69402b),shade=rgb(0)
 const rows=high?28:17
 // The boundary tracks the recession at the temples and drops behind the
 // ears. The cap remains under the swept locks at all head rotations.
 b.strip(high?66:42,rows,(u,v)=>{
  const t=(u-.5)*tau,a=abs(t)
  const line=.069-.016*ease(a,.35,.98)-.068*ease(a,.94,1.51)-.062*ease(a,1.43,2.52)
    +(female?(solo?0:.0016*sin(31*t)+.0011*cos(18*t)-.0047*bell(t-.15,.098)):.0027*sin(15*t)+.0023*cos(32*t)-.0039*bell(t+.23,.165))
  const phi=(1-v)*Math.acos((line-.006)/.137)
  const radius=sin(phi),comb=.51+.29*sin(36*t+13*v)+.19*sin(62*t+7*v)
  const y=.006+.137*cos(phi)
  const root=solo?0:(1-ease(v,0,.18))*(1-ease(a,1.,1.5))
  const x=(.096+.0027*comb-.007*root)*radius*sin(t)
  const z=(.12+.0019*comb)*radius*cos(t)-.004
  const contact=root>0?T.MathUtils.lerp(z,front(x,y,female)+.0001,root):z
  shade.copy(base).lerp(light,.219*comb+.094*v).multiplyScalar(1-.29*root)
  b.sample(x,y,contact,shade,0,0,0,0,.1+.9*u,v)
 })
 // Convex ribbons follow a spline with their normal pointing away from
 // the skull. Taper both width and depth at the tips.
 let lock=0
 function wave(path:P[],width:number,height:number,detail=false){
  const curve=new T.CatmullRomCurve3(path.map(vector))
  const n=detail?8:female?(high?12:8):high?16:10,m=detail?2:female?(high?5:3):high?7:4,index=++lock
  const frames=Array.from({length:n+1},(_,i)=>{
   const p=curve.getPoint(i/n),T=curve.getTangent(i/n)
   // Conform the side locks to the same ellipsoid as the underlayer.
   // Otherwise an oblique shot can see the backdrop through the sweep.
   if(female||path[2][2]<.055){
    const r=Math.hypot(p.x/.096,(p.y-.006)/.137,(p.z+.004)/.12)
    if(r>1.001){
     const k=1.001/r
     p.set(k*p.x,.006+k*(p.y-.006),-.004+k*(p.z+.004))
    }
   }
   const normal=p.clone().multiplyScalar(1.2);normal.y*=.82;normal.z+=.011
   const axis=normal.clone().cross(T).normalize()
   normal.crossVectors(T,axis).normalize()
   return {p,axis,normal}
  })
  b.strip(n,m,(u,v)=>{
   const {p,axis,normal}=frames[Math.round(u*n)]
   const f=.036+.964*max(0,sin(u*PI))**.61
   const x=(v-.5)*2
   const lift=height*f*(1-x*x)-.0024*f*x*x,d=width*f*x
   const ridge=.43+.19*sin(37*v+index)+.13*cos(v*27+u*5)
   shade.copy(base).lerp(light,(detail?.61:.24+.46*ridge)*(.35+.65*bell(u-.46,.291))*(1-.56*x*x))
   b.sample(p.x+axis.x*d+normal.x*lift,p.y+axis.y*d+normal.y*lift,p.z+axis.z*d+normal.z*lift,shade,
    0,0,0,0,.12+.013*(index%19)+v*width*2.9,u)
  })
 }
 for(const s of [-1,1]){
  const n=female?(high?7:4):high?10:6
  for(let i=0;i<n;i++){
   const k=i/(n-1)
   wave([[s*.018,.131,.033-.094*k],[s*.06,.116,.061-.128*k],[s*.084,.068,.035-.118*k],
    [s*(.082-.02*k),.006-.035*k,.014-.126*k],[s*.052,-.052-.019*k,-.079]],.017,.006)
  }
  wave([[s*.069,.079,.048],[s*.086,.044,.024],[s*.084,.008,.02],[s*.079,-.027,.023]],.011,.0056)
 }
 if(female){
  b.oval(-.008,solo?-.021:.04,-.117,.067,.067,.058,base,high?18:12)
  for(const s of [-1,1])for(let i=0;i<(high?5:3);i++){
   const k=i/(high?4:2)
   wave([[solo?-.026:.014,.1+.029*k,.078-.038*k],[s*.039,.098+.02*k,.084-.031*k],
    [s*.071,.068+.024*k,.056-.017*k],[s*.083,.029,.022-.059*k],[s*.074,-.005,-.056]],.018,.006)
  }
 }else{
  const layers=high?10:7
  for(let i=0;i<layers;i++){
   const k=i/(layers-1)
   wave([[.063-.027*k,.061+.052*k,.069-.039*k],[.032-.014*k,.094+.047*k,.094-.065*k],
    [-.021,.096+.045*k,.093-.058*k],[-.059,.076+.038*k,.075-.047*k],
    [-.079,.044+.026*k,.045-.047*k],[-.082,.019,.02-.041*k]],.016,.0057+.002*cos(i*4))
  }
  // Broken front edge, with the old side part kept above the left brow.
  for(let i=0;i<(high?12:7);i++){
   const k=i/(high?11:6)
   const x=-.021-.049*k,y=.057+.006*sin(12*k)
   wave([[.057-.046*k,.097+.013*sin(PI*k),.077],[.034-.058*k,.088,.103-.014*k],
    [-.004-.053*k,.078+.006*cos(k*8),.103-.033*k],
    [x,y,front(x,y,false)-.0007]],.0054,.0032,i%2!==0)
  }
 }
}
function neck(b:Sculpt,female:boolean,solo=false){
 const colour=rgb(0)
 const skin=female?(solo?0xd18c66:0xd89876):0xdfa984
 b.strip(26,12,(u,v)=>{
  const t=(u-.5)*tau
  const tendon=bell(abs(t)-(.32+.87*v),.187)
  const radius=.049+(female?-.011:.02)*(1-ease(v,0,.46))+.006*v+.0027*tendon
  const x=radius*sin(t),z=(radius+.006)*cos(t)-.013+.003*bell(v-.5,.093)*bell(t,.31)
  colour.setHex(skin).multiplyScalar((.57+.32*sin(PI*v)+.055*tendon)*(1-.41*ease(v,.44,.74)))
  if(!female)colour.multiplyScalar(.94-.59*ease(v,.49,.69)-.43*bell(v-.53,.039))
  b.sample(x,-.244+.179*v,z,colour)
 })
}
function headGeometry(high:boolean,female:boolean,solo=false){
 const b=sculpt(true)
 features(b,high,female,solo)
 for(const s of [-1,1])eyelids(b,s,high,female,solo)
 lips(b,high,female)
 // Both speaking women use one instanced draw, including their teeth.
 if(female)mouthInterior(b,high,true)
 hair(b,high,female,solo)
 if(female)neck(b,true,solo)
 return b.finish()
}
export const readerHead=(high:boolean,solo=false)=>headGeometry(high,true,solo)

// A speaking portrait has a single instance. Keep the weights local to
// that actor and avoid a texture upload when returning to the same pose.
export function speakingFace(speaker:T.InstancedMesh){
 const expression=new T.Mesh(speaker.geometry,speaker.material)
 const weights=expression.morphTargetInfluences!
 return (jaw:number,brow:number,lids:number,round:number)=>{
  if(speaker.morphTexture&&weights[0]===jaw&&weights[1]===brow&&weights[2]===lids&&weights[3]===round)return
  weights[0]=jaw;weights[1]=brow;weights[2]=lids;weights[3]=round
  speaker.setMorphAt(0,expression)
  speaker.morphTexture!.needsUpdate=true
 }
}

export function portraitEyes(high:boolean){
 const b=sculpt()
 for(const s of [-1,1]){
  b.strip(high?24:16,6,(u,v)=>{
   const t=2*u-1
   b.sample(atEye(s,t),T.MathUtils.lerp(fissure(t,false),fissure(t,true),v),orbit(t)+.00023*sin(v*PI),ivory)
  },s<0)
 }
 const focus=new T.Vector2(),opening={value:1}
 const material=new T.ShaderMaterial({
  uniforms:{focus:{value:focus},opening},
  vertexShader:`
   varying vec2 at;
   uniform float opening;
   void main(){
    vec3 surface=position;
    float t=(abs(position.x)-.033)/.0164;
    float seam=-.009+.00112*t-.00054*pow(max(0.,1.-t*t),.715);
    surface.y=mix(seam,position.y,opening);
    at=surface.xy-vec2(sign(position.x)*.033,-.009);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(surface,1.);
   }`,
  fragmentShader:`
   varying vec2 at;
   uniform vec2 focus;
   void main(){
    vec2 p=(at-focus)*169.;
    float r=length(p);
    float dir=atan(p.y,p.x+.00001);
    float fiber=.42+.17*sin(27.*dir+r*2.)+.15*sin(43.*dir-r*5.7);
    vec3 iris=mix(vec3(.048,.019,.011),vec3(.269,.116,.031),fiber);
    iris*=.82-.41*p.y;
    iris=mix(iris,vec3(.015,.008,.007),smoothstep(.76,.985,r));
    iris=mix(vec3(.006,.004,.004),iris,smoothstep(.35,.47,r));
    vec3 white=mix(vec3(.88,.77,.673),vec3(.404,.182,.113),smoothstep(.008,.017,abs(at.x)));
    vec3 c=mix(iris,white,smoothstep(.955,1.071,r));
    float lid=smoothstep(-.0016,.0053,at.y);
    c*=.77-.48*lid-.26*smoothstep(.007,.016,abs(at.x));
    c+=vec3(1.,.945,.84)*1.58*(1.-smoothstep(.056,.207,distance(p,vec2(-.3,.34))));
    c+=vec3(.57,.74,.96)*.69*(1.-smoothstep(.01,.147,distance(p,vec2(.31,-.23))));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 return {mesh:new T.Mesh(b.finish(),material),focus,opening}
}

function collar(){
 const b=sculpt(),colour=rgb(0)
 neck(b,false)
 // Gathered knit around the root of the neck, in the jacket's teal lining.
 b.strip(64,15,(u,v)=>{
  const t=(u-.5)*tau
  const fold=sin(v*PI*3.7+.51*cos(t*3))
  const r=.055+.035*(1-v)**1.72+.012*sin(PI*v)+.002*fold
  const y=-.216+.068*v-.009*cos(t)+.0025*sin(2*t+v)
  colour.setHex(0x175659).multiplyScalar((.76+.18*fold+.12*cos(t*23))*(.7+.3*v))
  b.sample(r*sin(t),y,(r+.014*(1-v))*cos(t)-.005,colour)
 })
 return b.finish()
}

export function portraitSkin(bearded=false){
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.64})
 if(bearded)skin.defines={...skin.defines,BEARD:1}
 skin.onBeforeCompile=shader=>{
  const varying='varying vec3 localSkin;\nvarying vec2 comb;\n'
  shader.vertexShader=varying+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\nlocalSkin=position;comb=uv;')
  shader.fragmentShader=varying+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    float exposed=smoothstep(.17,.43,diffuseColor.r);
    vec3 pores=fract(localSkin*vec3(891.,673.,593.));
    float stipple=fract(dot(pores,pores.yzx+13.72));
    #ifdef BEARD
    float beard=(1.-smoothstep(-.105,-.077,localSkin.y-.25*abs(localSkin.x)))*
      smoothstep(-.14,-.121,localSkin.y);
    #else
    float beard=0.;
    #endif
    diffuseColor.rgb*=1.+(stipple-.5)*(.051+.183*beard)*exposed;
    vec2 side=vec2(abs(localSkin.x),localSkin.y);
    float plane=smoothstep(.058,.081,localSkin.z);
    vec2 socket=(side-vec2(.033,-.007))*vec2(40.,61.);
    vec2 wing=(side-vec2(.012,-.052))*vec2(78.,167.);
    float smile=side.x-.017+.39*(side.y+.052);
    float crease=exp(-smile*smile*41000.)*(1.-smoothstep(.007,.023,abs(side.y+.068)));
    float occlusion=.38*exp(-dot(socket,socket))+.31*exp(-dot(wing,wing))+.18*crease;
    diffuseColor.rgb*=vec3(1.)-vec3(.84,1.,1.09)*occlusion*plane;
    // Ribbon coordinates stay locked to the combing even during a camera push.
    // Fade individual fibres below a pixel instead of sampling noisy highlights.
    float hairMask=step(.09,comb.x);
    float strand=comb.x*790.+.64*sin(7.*comb.y+comb.x*96.);
    float widthPx=fwidth(strand);
    float locks=sin(strand)*(1.-smoothstep(.65,3.,widthPx));
    float strands=sin(3.7*strand)*(1.-smoothstep(.25,.79,widthPx));
    diffuseColor.rgb*=1.+hairMask*(-.21+.26*locks+.17*strands);`)
   .replace('#include <opaque_fragment>',`
    float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight+=diffuseColor.rgb*vec3(.128,.093,.069)*exposed;
    outgoingLight+=vec3(.16,.085,.043)*grazing*grazing*(.25+.75*exposed);
    float sheen=1.-smoothstep(.0,.32,abs(normal.y-.49+.044*locks));
    outgoingLight+=vec3(.036,.024,.017)*sheen*sheen*hairMask*(1.+.45*locks);
    #include <opaque_fragment>`)
 }
 return skin
}

export function flavioPortrait(root:T.Group,face:T.Group,high:boolean,mark:number){
 const skin=portraitSkin(true)
 const head=new T.Mesh(headGeometry(high,false),skin)
 head.name='Flavio · lineamenti'
 const eyes=portraitEyes(high)
 eyes.mesh.name='Flavio · sguardo'
 const mouth=new T.Mesh(speakingMouth(high),new T.MeshStandardMaterial({roughness:.51,vertexColors:true}))
 mouth.name='Flavio · labiale'
 const knit=collar()
 knit.setAttribute('uv',new T.Uint16BufferAttribute(new Uint16Array(knit.getAttribute('position').count*2),2,true))
 const throat=new T.Mesh(knit,skin)
 throat.position.set(0,mark,.019)
 throat.name='Flavio · collo'
 root.add(throat);face.add(head,eyes.mesh,mouth)
 return (time:number,voice:number,open:number,call:boolean,appeal:boolean,reduced:boolean,timbre=0,aim?:T.Vector3)=>{
  const articulation=clamp(voice,0,1)
  const concern=call?.41:appeal?.77:.063
  const f=head.morphTargetInfluences!
  f[0]=mouth.morphTargetInfluences![0]=articulation
  f[1]=concern+(reduced?0:.118*sin(time*2.35)+.14*articulation)
  f[2]=1-open
  eyes.opening.value=open
  eyes.mesh.visible=open>.001
  f[3]=mouth.morphTargetInfluences![3]=reduced?0:clamp(timbre,-1,1)*ease(articulation,.025,.57)
  // Two short fixations on the balconies, then meet the lens. Time is
  // relative to the line so seeking or pausing never leaves a lagging iris.
  const turn=reduced?0:ease(time,.53,.597)-ease(time,1.08,1.15)
  const back=reduced?0:ease(time,2.38,2.461)-ease(time,2.74,2.8)
  const glance=(call?1:-1)*(.00157*turn-.00109*back)
  eyes.focus.set((aim?.x??(call?-.00136:appeal?.00158:-.00081))+glance,(aim?.y??.00039)+.00087*turn-.00036*back)
 }
}
