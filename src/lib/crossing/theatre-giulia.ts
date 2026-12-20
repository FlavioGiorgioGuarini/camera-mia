import * as T from 'three'
import {Plate} from './club-print.ts'

// Original metre-scale coachwork. Local front -Z, left seat -X. Both paint
// and glass carry their own dusk street reflection, independent of scene lights.
const {sin,cos,sqrt,abs,PI}=Math,tau=2*PI
const paint=1,chrome=2,lit=3,blueL=4,blueR=5,glass=6,rubber=7
const navy=0x10233e,dark=0x080e1b,silver=0xd4e0ea,black=0x070912,
 red=0xf11729,white=0xf9fcff,cloth=0x1b2743,gold=0xf3c16c
const axleF=-1.426,axleR=1.394,tyre=.329
type P=[number,number,number]
type MapPoint=(u:number,v:number)=>P
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(t:number)=>Math.max(0,Math.min(1,t))
function finish(flashes:T.Vector2,transparent=false){
 return new T.ShaderMaterial({
  uniforms:{flashes:{value:flashes}},side:T.DoubleSide,transparent,depthWrite:!transparent,
  vertexShader:`
   attribute float finish;
   attribute vec3 pigment;
   varying float k;
   varying vec3 colour,n,v;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal;v=-p.xyz;colour=pigment;k=finish;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform vec2 flashes;
   varying float k;
   varying vec3 colour,n,v;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    if(dot(N,V)<0.)N=-N;
    vec3 R=reflect(-V,N);
    float rim=pow(clamp(1.-dot(N,V),0.,1.),3.);
    float key=max(0.,dot(N,normalize(vec3(-.57,.82,.39))));
    float sky=smoothstep(-.18,.54,R.y);
    float band=abs(R.y-.125*R.x);
    float lintel=1.-smoothstep(.019,.066,abs(band-.31));
    float glow=pow(max(0.,dot(R,normalize(vec3(-.43,.57,.67)))),30.);
    float windows=step(.73,fract(atan(R.x,R.z)*5.))*step(.08,R.y)*step(R.y,.24);
    vec3 env=mix(vec3(.016,.022,.038),vec3(.32,.54,.87),sky);
    env+=vec3(.97,.87,.61)*(glow*1.25+windows*.33+lintel*.44);
    vec3 c=colour*(.46+.76*key+.13*N.y);
    float opacity=1.;
    if(k>.5&&k<1.5)c+=env*(.031+.24*rim)+.105*glow;
    if(k>1.5&&k<2.5)c=colour*(.18+env*1.42+.2*key);
    if(k>2.5&&k<3.5)c=colour*(1.3+.46*rim);
    if(k>3.5&&k<5.5){
     float f=k<4.5?flashes.x:flashes.y;
     c=vec3(.005,.04,.32)+env*.14+vec3(.17,.61,1.8)*f;
    }
    if(k>5.5&&k<6.5){c=env*.53+vec3(.008,.04,.079);opacity=.2+rim*.46+lintel*.14;}
    if(k>6.5)c+=vec3(.012,.017,.024)*(.32+rim+key);
    gl_FragColor=vec4(c,opacity);
    #include <colorspace_fragment>
   }`
 })
}
function surface(p:Plate,m:number,n:number,point:MapPoint,col:number,k=paint){
 const xyz:number[]=[],tri:number[]=[]
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
  xyz.push(...point(i/m,j/n))
  if(i&&j){
   const b=j*(m+1)+i,a=b-m-2
   tri.push(a,a+1,b,a,b,b-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(tri);g.computeVertexNormals()
 p.put(g,col,k)
}
function line(p:Plate,pts:P[],r:number,col:number,k=paint,n=10){
 p.cable(pts,r,col,k,n,4)
}
function range(n:number,f:(t:number)=>P){return Array.from({length:n+1},(_,i)=>f(i/n))}
// Narrow single-stroke upper case. All lettering is geometry, including the
// fictional fleet identification plate. No fonts, canvas or image fetches.
// Glyph coordinates run from 00 at the top left to 69 at the bottom right.
const glyphs:Record<string,string>={
 A:'093069 1555',B:'09004051624334044455685909',
 C:'615040201001081929495968',E:'60000969 0454',I:'3039',
 R:'0900405162433404 3469',N:'09006960',
 '1':'123039 1959','2':'0110506163450969','7':'006029','0':'100108195968615010','X':'0069 0960'
}
function lettering(p:Plate,text:string,w:number,h:number,at:MapPoint,col=white,weight=.16){
 const widths=[...text].map(c=>c==='I'?3.4:9)
 const unit=w/(widths.reduce((a,b)=>a+b,0)-3)
 let start=-w/2
 for(let i=0;i<text.length;i++){
  const path=glyphs[text[i]]
  const left=start-(text[i]==='I'?2.8*unit:0)
  start+=widths[i]*unit
  for(const segment of path.split(' '))for(let j=2;j<segment.length;j+=2){
   const u=left+Number(segment[j-2])*unit,v=h*(.5-Number(segment[j-1])/9)
   const du=(Number(segment[j])-Number(segment[j-2]))*unit,dv=(Number(segment[j-1])-Number(segment[j+1]))*h/9
   const len=Math.hypot(du,dv)
   if(!len)continue
   const t=weight*h*.5/len
   surface(p,1,1,(a,b)=>at(u+du*(a+(2*a-1)*t)-dv*(2*b-1)*t,v+dv*(a+(2*a-1)*t)+du*(2*b-1)*t),col,lit)
  }
 }
}
function wheelDistance(z:number){return Math.min(abs(z-axleF),abs(z-axleR))}
function arch(z:number){
 const a=wheelDistance(z)
 return a<=.365?tyre+sqrt(.365**2-a*a):mix(tyre,.152,clamp((a-.365)*31))
}
function girth(z:number){
 const x=wheelDistance(z)
 return .88+.049*Math.exp(-x*x*3.1)-.09*Math.pow(abs(z)/2.12,13)
}
function sill(z:number){return .904+.036*z-.12*Math.pow(Math.max(0,-z/2.12),7)}
function flank(s:number,z:number,y:number,d=0):P{
 const a=clamp((sill(z)-y)/.75)
 return [s*(girth(z)+d-.058*(1-a)**6-.051*a**6+.014*sin(a*PI*2)),y,z]
}
function cap(s:number,u:number,y:number,d=0):P{
 const z=s*2.12
 return [u*abs(flank(1,z,y)[0]),y,s*(2.12+.171*(1-u**4)+d-.064*Math.pow(clamp((.36-y)/.21),2))]
}
function deck(z:number,x:number):P{
 const w=flank(1,z,sill(z))[0],u=x/w
 return [x,sill(z)+(.062+.02*Math.cos(z*2))*(1-u*u)+.014*Math.exp(-((abs(u)-.73)**2)*76),
 z+Math.sign(z)*.171*Math.pow(abs(z)/2.12,9)*(1-u**4)]
}
function coach(p:Plate,high:boolean){
 // Body cross-sections explicitly meet the circular wheel wells. Extra
 // stations at the spring lines keep the arches round at mobile detail.
 const zs=[-2.12,-2.085,-1.99,-1.91,-.9,-.779,-.68,-.6,-.25,0,.25,.6,.9,1.485,1.56,1.61,1.91,2.01,2.085,2.12]
 for(const z of [axleF,axleR]){
  const n=high?28:14
  zs.push(z-.397,z+.397)
  for(let i=0;i<=n;i++)zs.push(z-.365*cos(i*PI/n))
 }
 zs.sort((a,b)=>a-b)
 const station=(u:number)=>zs[Math.round(u*(zs.length-1))]
 for(const s of [-1,1]){
  surface(p,zs.length-1,high?13:7,(u,v)=>{
   const z=station(u)
   return flank(s,z,mix(arch(z),sill(z),v))
  },navy)
  surface(p,zs.length-1,2,(u,v)=>{
   const z=station(u)
   return flank(s,z,arch(z),-.29*v)
  },dark,rubber)
  for(const z of [axleF,axleR]){
   const arc=range(22,t=>{
    const a=PI*t
    return flank(s,z-.365*cos(a),tyre+.365*sin(a),.002)
   })
   line(p,arc,.009,0x243b52,paint,high?28:18)
  }
  // Body crease, split repeating red coachline and inset door handles.
  const stripe=(z:number)=>.765+.02*z-.045*Math.max(0,-z-1.6)
  surface(p,54,2,(u,v)=>{
   const z=mix(-2.01,2.06,u)
   return flank(s,z,stripe(z)+(.037+.059*u)*(v-.5),.007)
  },red,lit)
  line(p,range(20,u=>{const z=mix(-1.04,1.8,u);return flank(s,z,sill(z)-.067,.003)}),.005,0x506073,paint,24)
  for(const [a,b,c] of [[-.94,-.92,-.88],[.19,.18,.13],[1.28,1.15,.975]]){
   line(p,[[a,sill(a)],[a,.72],[b,.52],[c,.274],[c-.025,.216]].map(([z,y])=>flank(s,z,y,.004)),.005,black)
  }
  for(const z of [.046,1.013]){
   const y=sill(z)-.102
   p.oval(...flank(s,z,y,.004),.008,.029,.109,dark)
   p.oval(...flank(s,z,y,.014),.018,.017,.089,0x284464,paint)
   p.box(...flank(s,z,y+.007,.029),.008,.006,.136,silver,chrome)
  }
  line(p,range(10,u=>flank(s,mix(-.985,.97,u),.213,.003)),.012,0x26374a)
  lettering(p,'CARABINIERI',1.65,.147,(x,y)=>flank(s,-s*x,.532+y+.026*(-s*x),.009))
  lettering(p,'112',.276,.116,(x,y)=>flank(s,1.872-s*x,.631+y,.016))
  surface(p,high?30:20,10,(u,v)=>cap(s,2*u-1,mix(.152,sill(s*2.12),v)),navy)
  surface(p,high?30:20,2,(u,v)=>{
   const x=(u*2-1)*flank(1,s*2.12,sill(s*2.12))[0]
   const a=cap(s,u*2-1,sill(s*2.12)),b=deck(s*2.12,x)
   return [mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],v)]
  },navy)
 }
 surface(p,high?24:16,zs.length-1,(u,v)=>{
  const z=station(v)
  const pt=deck(z,(2*u-1)*flank(1,z,sill(z))[0])
  // Drop the surface below the belt line inside the passenger cell.
  const inside=clamp((.769-abs(pt[0]))*16)*clamp((z+.779)*11)*clamp((1.56-z)*14)
  pt[1]-=.425*inside
  return pt
 },navy)
 p.box(0,.177,0,1.29,.108,4.27,black,rubber)
 for(const s of [-1,1])line(p,range(12,t=>{
  const [x,y,z]=deck(mix(-2.11,-.87,t),s*(.22+.32*t))
  return [x,y+.004,z]
 }),.009,0x233d59,paint,16)
}

function facework(p:Plate,high:boolean){
 // Horizontal rear light pockets wrap onto each haunch. The raised upper
 // ribbon and lower return stay lit even under a dark theatre exposure.
 for(const s of [-1,1]){
  const rear=(t:number,y:number,d=0):P=>t<=1?cap(1,s*(.305+.695*t),y,d):flank(s,2.12-(t-1)*.86,y,d)
  const lamp=(u:number,v:number,d=0)=>{
   const a=1.29*u
   const centre=.766+.033*u+.023*sin(PI*u)
   const w=.013+.047*sin(PI*u)+.025*Math.exp(-((u-.72)**2)*20)
   return rear(a,centre+w*v,.008+d)
  }
  surface(p,30,4,(u,v)=>lamp(u,2*v-1),0x6a0818)
  surface(p,30,2,(u,v)=>lamp(u,v*.57+.25,.006),0xff2430,lit)
  surface(p,25,2,(u,v)=>lamp(u*.89+.04,v*.42-.84,.007),0xe20c17,lit)
  line(p,range(12,t=>lamp(.16+.48*t,-.12,.012)),.007,0xffd9c9,chrome)
  line(p,range(10,t=>rear(.15+.65*t,.384+.008*t,.009)),.013,0xb50c10,lit)
  line(p,range(10,t=>cap(1,s*(.49+.15*t),.945-.37*t,.004)),.005,black)
  line(p,range(10,t=>cap(1,s*.61*t,.57+.008*t,.004)),.005,black)
  // Scudetto, trilobo intakes and tapered projector housings.
  surface(p,12,4,(u,v)=>cap(-1,s*mix(.192+.139*v,.91-.084*v,u),.223+.163*v+.025*sin(PI*u),.009),black,rubber)
  for(let j=0;j<3;j++)line(p,range(8,t=>cap(-1,s*(.344+.45*t),.255+.049*j+.023*sin(PI*t),.018)),.007,0x354254,chrome)
  const front=(u:number,v:number):P=>{
   const y=.514+.115*u+v*(.067-.046*u)+.03*sin(u*PI)
   return u<=.8?cap(-1,s*(.31+.69*u/.8),y,.012):flank(s,-2.12+(u-.8)*1.16,y,.012)
  }
  surface(p,20,3,(u,v)=>front(u,2*v-1),0x080f20,paint)
  line(p,range(15,t=>front(t,.78)),.012,white,lit,16)
  line(p,range(15,t=>front(.07+t*.79,-.68)),.009,0x9fe5ff,lit,16)
  for(const u of [.213,.412,.58]){
   const [x,y,z]=front(u,0)
   p.oval(x,y,z,.048,.045,.02,silver,chrome).oval(x,y,z-.015,.032,.031,.011,0xd7faff,lit)
  }
  line(p,range(10,t=>cap(-1,s*(.044+.212*t),.222+.424*t,.027)),.021,silver,chrome,12)
  // Rear diffuser with satin exhaust surrounds.
  p.tube([s*.523,.228,2.207],[s*.523,.228,2.268],.067,silver,chrome,.067,16)
  p.tube([s*.523,.228,2.269],[s*.523,.228,2.273],.05,black,rubber,.05,16)
  for(const x of [.1,.238,.37])p.box(s*x,.188,2.254-x*x*.13,.019,.115,.106,black,rubber)
 }
 surface(p,24,5,(u,v)=>cap(1,(2*u-1)*(.859-.067*v),.148+v*(.129+.03*sin(u*PI)),.011),dark,rubber)
 line(p,range(20,u=>cap(1,1.74*u-.87,.951-.023*(2*u-1)**2,.007)),.013,0x253951)
 lettering(p,'CARABINIERI',.767,.069,(x,y)=>cap(1,x/.831,.903+y,.017),white,.16)
 surface(p,12,9,(u,v)=>cap(-1,(u*2-1)*(.039+.209*v),.209+.437*v,.013),black,rubber)
 line(p,range(12,t=>cap(-1,(2*t-1)*.25,.643+.022*sin(PI*t),.033)),.018,silver,chrome)
 for(let j=0;j<6;j++){
  const a=j/5
  line(p,range(5,t=>cap(-1,(2*t-1)*(.059+.15*a),.273+.305*a,.019)),.005,0x576472,chrome,6)
 }
 for(const s of [-1,1]){
  const y=s===1?.765:.653
  const z=s*2.31
  p.tube([0,y,s*2.275],[0,y,z],.057,silver,chrome,.057,20)
  p.tube([0,y,z],[0,y,z+s*.003],.047,0x0d2f55,paint,.047,20)
  p.box(-s*.017,y,z+s*.006,.026,.05,.004,white)
  p.box(-s*.017,y,z+s*.009,.008,.05,.003,red)
  p.box(-s*.017,y+.009,z+s*.009,.026,.007,.003,red)
  line(p,[[s*.012,y+.022,z+s*.01],[s*.029,y+.009,z+s*.01],[s*.011,y-.004,z+s*.01],[s*.023,y-.021,z+s*.01]],.006,0x36ab7c)
  const x=s>0?0:-.422,py=s>0?.456:.424,w=s>0?.469:.345
  const tag=(u:number,v:number,d:number):P=>{
   const dx=x+s*u
   return [dx,py+v,s*(2.12+.171*(1-(dx/.8)**4)+d)]
  }
  surface(p,14,2,(u,v)=>tag((u-.5)*(w+.029),(v-.5)*.13,.011),black)
  surface(p,14,2,(u,v)=>tag((u-.5)*w,(v-.5)*.106,.015),white)
  lettering(p,'CC',w*.198,.069,(u,v)=>tag(u-w*.36,v,.019),0xb3091c,.17)
  lettering(p,'IX017',w*.61,.07,(u,v)=>tag(u+w*.119,v,.019),dark,.155)
 }
 lettering(p,'CARABINIERI',.97,.146,(x,y)=>{
  const [a,b,c]=deck(-1.813+y,-x)
  return [a,b+.008,c]
 })
 if(high)line(p,range(20,t=>cap(-1,t*1.9-.95,.17,.017)),.014,0x303e51,chrome,22)
}

function cabin(p:Plate,windows:Plate,high:boolean){
 // Windshield, roof and rear glass use a common set of curved rails.
 const roof=(u:number,v:number):P=>[u*(.594+.032*sin(PI*v)),1.413+.037*sin(PI*v)-.042*u*u-.033*v*v,
  mix(-.177+.079*u*u,.996-.124*u*u,v)]
 const waist=(u:number,back:boolean):P=>{
  const z=back?1.744-.139*u*u:-.907+.129*u*u
  const [x,y]=deck(z,.771*u)
  return [x,y-.005,z]
 }
 const pane=(u:number,v:number,back:boolean):P=>{
  const a=waist(u,back),b=roof(u,back?1:0)
  return [mix(a[0],b[0],v),mix(a[1],b[1],v)+.049*sin(PI*v),mix(a[2],b[2],v)]
 }
 surface(p,high?22:12,10,(u,v)=>roof(2*u-1,v),white)
 for(const back of [false,true]){
  surface(windows,high?22:12,8,(u,v)=>pane(2*u-1,v,back),0x507898,glass)
  for(const h of [0,1])line(p,range(18,t=>pane(2*t-1,h,back)),h?.017:.027,dark,paint,18)
  if(high&&back)for(let i=1;i<=9;i++)line(p,range(12,t=>pane((2*t-1)*.92,i/11,true)),.0013,0x7d695b,0,12)
 }
 for(const s of [-1,1]){
  const port=(u:number,v:number):P=>{
   const a=pane(s,v,false),b=pane(s,v,true)
   return [s*(mix(abs(a[0]),abs(roof(s,u)[0]),v)+.019*sin(PI*u)*(1-v)),
    mix(a[1],b[1],u)+.018*sin(PI*u),mix(a[2],b[2],u)]
  }
  surface(windows,10,7,port,0x507898,glass)
  surface(p,16,3,(u,v)=>{
   const [x,y,z]=port(u,0)
   return [mix(x,flank(s,z,sill(z))[0],v),mix(y,sill(z),v),z]
  },navy)
  surface(p,10,7,(u,v)=>port(mix(.855-.293*v*v,1,u),v),navy)
  line(p,range(12,t=>port(.855-.293*t*t,t)),.024,navy)
  line(p,range(10,t=>pane(s,t,false)),.039,navy)
  line(p,range(12,t=>port(t,1)),.029,navy)
  for(const v of [0,1]){
   const points=range(16,t=>{const [x,y,z]=port((.855-.293*v)*t,v);return [x+s*(v?.024:.008),y,z]})
   line(p,points,v?.008:.015,silver,chrome,16)
  }
  // Body-coloured rear quarter, blacked-out B pillar and side mirror.
  line(p,range(10,t=>port(.392-.103*t,t)),.033,black)
  line(p,range(8,t=>port(.66-.11*t,t)),.011,dark)
  line(p,range(12,t=>pane(s,t,true)),.035,navy)
  line(p,range(12,t=>{const [x,y,z]=port(.855-.293*t*t,t);return [x+s*.021,y,z]}),.007,silver,chrome,12)
  p.tube([s*.782,.957,-.652],[s*.924,1,-.632],.024,dark,paint,.037)
  p.oval(s*.936,1.027,-.636,.114,.057,.085,navy,paint,12)
  p.oval(s*.936,1.024,-.583,.098,.041,.045,silver,chrome,12)
  p.oval(s*.945,1.022,-.707,.082,.011,.014,white,s<0?blueL:blueR)
 }
 for(const s of [-1,1]){
  line(p,range(12,u=>pane(s*.49+u*.71-.34,.058+.044*u,false)),.007,dark)
  p.oval(s*.35,.839,.115,.218,.27,.112,0x17223a,rubber,16)
  p.oval(s*.35,.749,.062,.197,.162,.213,dark,rubber,12)
  p.oval(s*.35,.82,1.23,.287,.219,.146,cloth,rubber,12)
  p.box(s*.35,1.083,.139,.138,.107,.041,dark)
  p.oval(s*.35,1.085,1.22,.136,.096,.083,0x212a3b,rubber,12)
  p.oval(s*.35,1.002,1.21,.218,.071,.122,0x17223a,rubber,12)
  p.oval(s*.35,1.108,.178,.117,.127,.069,0x232e42,rubber)
 }
 p.box(0,1.321,-.26,.227,.072,.036,black)
 p.box(0,1.321,-.239,.211,.059,.009,silver,chrome)
 p.box(0,1.348,-.264,.025,.104,.024,black)
 p.oval(0,.898,-.647,.787,.124,.277,dark,rubber,20)
 p.box(0,.685,-.014,.226,.183,1.164,dark,rubber)
 p.box(0,.821,-.501,.311,.319,.193,dark,rubber)
 p.oval(0,.732,.868,.734,.106,.346,black,rubber,14)
 p.oval(0,.803,1.288,.751,.215,.198,0x182338,rubber,16)
 p.oval(-.351,.998,-.56,.183,.076,.146,cloth,rubber,14)
 line(p,[[-.672,.991,-.595],[-.194,1.019,-.434],[0,1.014,-.423],[.564,.997,-.526]],.007,silver,chrome)
 p.box(0,1.057,1.583,.328,.04,.055,black,rubber)
 p.box(0,1.061,1.614,.28,.019,.005,red,lit)
}

function officer(p:Plate,high:boolean){
 const x=-.351,skin=0xd98b5d,hair=0x291e21
 // White shirt, dark tie and the diagonal bandolier of the service uniform.
 p.oval(x,.919,-.032,.201,.233,.126,cloth,0,14)
 p.oval(x,1.055,-.113,.081,.087,.028,white)
 p.tube([x,.987,-.149],[x,1.102,-.143],.021,black,0,.013)
 p.tube([x,1.043,-.063],[x,1.148,-.091],.064,skin,0,.049)
 line(p,[[x-.168,1.06,-.085],[x-.091,1.061,-.148],[x+.084,.922,-.152],[x+.149,.856,-.099]],.017,white)
 p.hoop(x,.991,-.318,.16,.014,black,rubber,-.211,0,high?22:12)
 p.oval(x,.992,-.316,.064,.053,.019,dark)
 for(const s of [-1,1]){
  const shoulder:P=[x+s*.161,1.054,-.036],elbow:P=[x+s*.20,.945,-.184],hand:P=[x+s*.141,1.065,-.337]
  p.tube(shoulder,elbow,.064,cloth,0,.052)
  p.oval(...shoulder,.068,.064,.064,cloth)
  p.tube(elbow,hand,.053,cloth,0,.038)
  p.oval(...hand,.036,.047,.033,skin)
  p.tube([x+s*.061,.996,-.315],[x+s*.145,1.018,-.325],.009,silver,chrome)
  p.box(x+s*.146,1.108,-.052,.101,.012,.046,black)
  p.box(x+s*.146,1.111,-.077,.097,.007,.009,red)
  p.box(x+s*.074,1.077,-.137,.034,.039,.006,red,0,s*.42)
  p.oval(x+s*.074,1.075,-.142,.009,.009,.004,silver,lit)
  if(high){
   p.box(x+s*.17,1.116,-.053,.009,.009,.039,gold,chrome)
   p.box(x+s*.154,1.116,-.053,.009,.009,.039,gold,chrome)
   p.tube([x+s*.207,1.074,-.057],[x+s*.234,.955,-.188],.007,red)
  }
 }
 const head=new Plate()
 const n=high?18:12
 head.shell([[-.109,.04,.056,-.026],[-.077,.072,.077,-.022],[-.033,.085,.094,-.009],
  [.025,.09,.095],[.068,.078,.088],[.104,.043,.046]],skin,0,n)
 head.oval(0,.046,.023,.097,.085,.095,hair,0,n)
 head.oval(0,-.013,-.106,.013,.024,.021,0xd0895b)
 line(head,[[-.028,-.053,-.099],[0,-.05,-.101],[.028,-.053,-.099]],.004,0x743c30)
 // Mirrored aviators, a peaked service cap, piping and central flame.
 head.box(0,.013,-.112,.037,.006,.008,gold,chrome)
 for(const s of [-1,1]){
  head.oval(s*.088,-.003,.003,.014,.025,.018,skin)
  head.oval(s*.042,.003,-.099,.044,.032,.011,gold,chrome,n)
  head.oval(s*.042,.002,-.103,.042,.03,.012,0x060d1b,paint,n)
  head.tube([s*.075,.013,-.10],[s*.093,.021,.015],.004,gold,chrome)
  head.tube([s*.031,.022,-.115],[s*.062,.009,-.115],.0025,0xa0e6ff,lit)
 }
 head.oval(0,.071,-.059,.104,.012,.097,black,paint,n)
 head.oval(0,.097,0,.124,.044,.127,dark,0,n)
 head.oval(0,.092,0,.124,.011,.13,red,0,n)
 head.oval(0,.108,0,.126,.024,.131,cloth,0,n)
 head.oval(0,.076,-.023,.102,.008,.102,silver,chrome,n)
 head.oval(0,.105,-.134,.014,.016,.005,silver,chrome)
 for(let i=-1;i<=1;i++)head.tube([0,.109,-.135],[.013*i+.006,.135-abs(i)*.005,-.133],.006,silver,chrome,.001,5)
 return head.bake()
}

function beacons(p:Plate,high:boolean){
 p.box(0,1.455,.29,1.129,.032,.153,dark)
 p.box(0,1.49,.292,.57,.091,.149,dark,rubber)
 p.box(0,1.495,.371,.54,.065,.01,black)
 p.box(0,1.495,.213,.54,.065,.01,black)
 lettering(p,'CARABINIERI',.456,.047,(u,v)=>[u,1.496+v,.38],0xff932d)
 p.tube([.226,1.434,.662],[.25,1.656,.746],.006,black,0,.002,6)
 p.oval(0,1.406,.861,.039,.064,.102,white)
 for(const s of [-1,1]){
  const x=s*.465,k=s<0?blueL:blueR
  p.box(x,1.421,.298,.137,.071,.176,black)
  p.oval(x,1.463,.298,.151,.021,.125,silver,chrome)
  p.tube([x,1.467,.298],[x,1.555,.298],.136,0x0e4bcb,k,.121,high?20:12)
  p.oval(x,1.554,.298,.121,.023,.121,0x0078ef,k,high?18:10)
  p.hoop(x,1.48,.298,.133,.006,0x468fff,chrome,PI/2,0,16)
  if(high)for(let i=0;i<12;i++){
   const a=tau*i/12
   p.tube([x+.136*cos(a),1.48,.298+.136*sin(a)],[x+.122*cos(a),1.551,.298+.122*sin(a)],.004,0x134e88,chrome,.003,4)
  }
 }
}
function wheel(high:boolean){
 const p=new Plate(),n=high?32:18
 const profile=[[.098,.214],[.118,.263],[.108,.312],[.087,tyre],[-.087,tyre],[-.11,.312],[-.116,.245],[-.11,.211]]
 surface(p,n,profile.length-1,(u,v)=>{
  const [x,r]=profile[Math.round(v*(profile.length-1))]
  return [x,r*cos(tau*u),r*sin(tau*u)]
 },0x0e1016,rubber)
 p.tube([-.106,0,0],[.056,0,0],.218,0x303443,chrome,.218,n)
 p.tube([.061,0,0],[.063,0,0],.178,0x858890,chrome,.178,n)
 p.hoop(.106,0,0,.218,.014,silver,chrome,0,PI/2,n)
 p.hoop(.102,0,0,.221,.008,dark,rubber,0,PI/2,n)
 // Five-hole Alfa-inspired alloys with cutouts that reveal the brake disc.
 for(let i=0;i<5;i++){
  const a=i*tau/5,y=.137*cos(a),z=.137*sin(a)
  p.hoop(.101,y,z,.073,.016,silver,chrome,0,PI/2,high?16:9)
  p.tube([.125,0,0],[.096,.221*cos(a+.628),.221*sin(a+.628)],.034,silver,chrome,.014,7)
  p.tube([.128,y*.267,z*.267],[.136,y*.267,z*.267],.008,dark,0,.008,5)
 }
 p.tube([.08,0,0],[.129,0,0],.061,silver,chrome,.057,12)
 p.tube([.13,0,0],[.134,0,0],.031,navy,paint,.031,10)
 if(high)for(const r of [.252,.3])p.hoop(.114,0,0,r,.002,0x161926,rubber,0,PI/2,n)
 return p.bake()
}

// Four view-facing falloff discs, batched into one draw. Keep depth testing
// so a wall or the opposite flank can hide the light on the far mirror.
function bloom(flashes:T.Vector2){
 const pos:number[]=[],local:number[]=[],tri:number[]=[]
 for(const s of [-1,1])for(const roof of [false,true]){
  const i=pos.length/3
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(s*(roof?.465:.945),roof?1.516:1.027,roof?.298:-.694)
   local.push(u,v,s*(roof?.395:.119))
  }
  tri.push(i,i+1,i+2,i,i+2,i+3)
 }
 const g=new T.BufferGeometry()
 g.setIndex(tri)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('local',new T.Float32BufferAttribute(local,3))
 const m=new T.ShaderMaterial({
  uniforms:{flashes:{value:flashes}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   attribute vec3 local;
   varying vec3 disc;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    disc=local;
    p.xyz+=abs(local.z)*vec3(local.xy,.36);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   uniform vec2 flashes;
   varying vec3 disc;
   void main(){
    float f=disc.z<0.?flashes.x:flashes.y;
    float glow=pow(max(0.,1.-length(disc.xy)),2.);
    gl_FragColor=vec4(.03,.31,1.,glow*f*.92);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(g,m)
 mesh.name='Giulia · lampeggianti'
 mesh.renderOrder=1
 return mesh
}

export function giulia(high:boolean){
 const root=new T.Group()
 root.name='IX · Giulia Radiomobile'
 const flashes=new T.Vector2(),mat=finish(flashes),body=new Plate(),windows=new Plate()
 coach(body,high);facework(body,high);cabin(body,windows,high);beacons(body,high)
 const head=new T.Mesh(officer(body,high),mat)
 head.name='Giulia · conducente';head.position.set(-.351,1.214,-.089)
 root.add(head,bloom(flashes))
 body.fix(root,mat).name='Giulia · carrozzeria'
 windows.fix(root,finish(flashes,true)).name='Giulia · cristalli'
 const alloy=wheel(high),hubs:{mesh:T.Mesh,front:boolean,side:number}[]=[]
 for(const z of [axleF,axleR])for(const side of [-1,1]){
  const mesh=new T.Mesh(alloy,mat)
  mesh.name='Giulia · '+(z<0?'anteriore':'posteriore')+(side<0?' sx':' dx')
  mesh.position.set(side*.792,tyre,z)
  mesh.rotation.order='YXZ'
  root.add(mesh);hubs.push({mesh,front:z<0,side})
 }
 let previous=0,roll=0
 function drive(time:number,speed:number,steer:number){
  const dt=Math.max(0,Math.min(time-previous,.15))
  previous=time;roll=(roll-dt*speed/tyre)%tau
  const turn=T.MathUtils.clamp(steer,-1,1)
  for(const {mesh,front,side} of hubs){
   mesh.rotation.x=roll*side
   mesh.rotation.y=(side<0?PI:0)-(front?turn*(.33+.028*side*turn):0)
  }
  head.rotation.y=-turn*.27
  head.rotation.z=turn*.058
  const phase=time*1.6%1
  const pulse=(t:number)=>Math.max(0,1-abs(t-.15)*5.5)
  flashes.set(pulse(phase),pulse((phase+.5)%1))
 }
 drive(0,0,0)
 return {root,drive}
}
