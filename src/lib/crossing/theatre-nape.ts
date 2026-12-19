import * as T from 'three'
import {Plate} from './club-print.ts'

const {sin,cos,abs,max,PI,exp}=Math,tau=2*PI
const {smoothstep}=T.MathUtils

// The two silhouettes between the incident lens and the threshold. Build
// the neck, jaw and cranium as one surface so a nod cannot open the nape.
export function thresholdReader(style:4|5,skin:number,high:boolean){
 const b=new Plate(),up=style===4,base=new T.Color(skin)
 const hair=up?0x302325:0x594036,ink=new T.Color(hair)
 const n=high?20:16
 const rows=[
  [-.243,.042,.039,-.005],[-.211,.056,.046,-.007],[-.192,.055,.05,-.009],
  [-.168,.049,.048,-.008],[-.141,.049,.051,-.006],[-.127,.053,.058,-.003],
  [-.112,up?.055:.061,.073,.014],[-.083,.07,.084,.013],[-.057,.079,.094,.008],
  [-.029,.085,.098,.005],[-.006,.082,.096,.003],[.022,.08,.096,.005],
  [.05,.077,.089,.009],[.09,.064,.071,.003],[.117,.04,.043,0],[.129,.003,.008,0]
 ]
 const points:number[]=[],colors:number[]=[],faces:number[]=[]
 function link(i:number,j:number,count:number){
  if(!j)return
  const p=(j-1)*count+i,q=(j-1)*count+(i+1)%count
  faces.push(p,q,p+count,q,q+count,p+count)
 }
 function surface(kind:number){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(faces.slice());g.computeVertexNormals();b.put(g,0xffffff,kind)
  g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
  points.length=colors.length=faces.length=0
 }
 for(const [j,[height,width,r,depth]] of rows.entries())for(let i=0;i<n;i++){
  const a=i*tau/n,s=sin(a),c=cos(a),front=max(0,c),back=max(0,-c)
  const neck=sin(PI*smoothstep(height,-.229,-.081))
  const tendon=neck*exp(-((abs(s)-.72-.16*neck)**2)*58)
  const jaw=j===5?front**4:0
  const under=j===6?front**2:0
  const cheek=exp(-((height+.046)**2)*1700-((abs(s)-.6)**2)*16)*front
  const groove=back**8*neck
  const x=s*(width+.004*tendon+.004*cheek+(!up&&j<9?.004:0))
  const y=height-.012*jaw-.014*under
  const orbit=front*exp(-((abs(x)-.038)**2)*1800-((height+.009)**2)*1800)
  const socket=.0014+.004*smoothstep(abs(x),.027,.049)
  const z=depth+r*c+.025*jaw+.006*under+.007*cheek+.003*groove-.004*tendon+socket*orbit
  points.push(x,y,z)
  const collar=smoothstep(height,-.216,-.165)
  const bounce=(.46+.54*collar)*(1-.24*groove+.115*tendon-.28*back*smoothstep(height,-.155,-.106))
  const stubble=up?0:smoothstep(z,-.024,.055)*(1-smoothstep(y,-.104,-.061))*(.9+.1*sin(a*79))
  const shade=bounce*(.76+.24*smoothstep(height,-.14,-.066))*(.87+.13*front-.25*orbit)
  colors.push(base.r*shade*(1-.54*stubble),base.g*shade*(1-.18*cheek-.39*stubble),base.b*shade*(1-.2*cheek-.28*stubble))
  link(i,j,n)
 }
 surface(0)

 // Turn the hairline back under the skull. The front and rear cut are at
 // different heights, with a shorter temple above the helix of the ear.
 const locks=high?34:22
 const widths=[.07,.083,.093,.099,.098,.087,.07,.041,.002]
 const radii=[.081,.099,.115,.126,.128,.116,.085,.05,.003]
 for(let j=0;j<9;j++)for(let i=0;i<locks;i++){
  const a=i*tau/locks,s=sin(a),c=cos(a),back=smoothstep(-c,-.16,.94)
  const groove=sin(11*a+.42*j+1.12*sin(3*a+.26*j))
  const curl=.5+.5*cos((up?9:7)*a-.43*j+.88*sin(3*a+style))
  const brow=.056+(up?.014:-.011)*s-.048*(1-c*c)
  const edge=brow*(1-back)-(up?.129:.099)*back+.003*groove+.005*curl
  const y=[edge+.013,edge,edge*.76+.027,edge*.48+.052,edge*.28+.078,
   edge*.12+.104,.126,.143,.149][j]+(up?.004:-.007)*smoothstep(j,3,7)
  const taper=back*(1-smoothstep(j,0,3))
  const roll=(.0035*groove+.008*curl)*sin(PI*j/8)
  const reach=radii[j]+roll-(up?.046:.039)*taper-.018*max(0,c)*sin(PI*j/8)
  const x=(widths[j]+roll-.02*taper)*s+(up?-.006:.012)*smoothstep(j,3,7)
  const z=reach*c-.007-.007*back+.004*max(0,c)
  points.push(x,y,z)
  const tone=(.47+.61*smoothstep(j,0,5))*(.71+.56*curl+.16*groove)
  colors.push(ink.r*tone,ink.g*tone,ink.b*tone)
  link(i,j,locks)
 }
 for(let i=1;i<locks-1;i++)faces.push(8*locks,8*locks+i,8*locks+i+1)
 surface(up?2:1)

 if(up){
  // A coiled knot wraps inward at the centre, with a dark recess between
  // the crown and the outer turn. Vary pitch as the bundle winds back.
  const sides=high?22:14
  const rings=[[.037,-.102],[.056,-.125],[.064,-.151],[.06,-.173],
   [.046,-.189],[.026,-.197],[.013,-.19],[.004,-.178]]
  for(const [j,[radius,z]] of rings.entries())for(let i=0;i<sides;i++){
   const a=tau*i/sides,wave=cos(5*a-j*1.52)
   const r=radius*(1+.081*wave+.046*sin(3*a+j*.62))
   points.push(-.009+r*sin(a),.045+r*.93*cos(a),z+.003*wave)
   const tone=(.84+.27*wave)*(j>5?.38:j<2?.53:1)
   colors.push(ink.r*tone,ink.g*tone,ink.b*tone)
   link(i,j,sides)
  }
  for(let i=1;i<sides-1;i++)faces.push(7*sides,7*sides+i,7*sides+i+1)
  surface(3)
  b.cable([[-.068,.011,-.096],[-.044,-.007,-.17],[-.009,-.013,-.179],
   [.026,-.007,-.17],[.05,.011,-.096]],.0027,0xbb8650,0,high?12:8,4)
  b.oval(-.009,-.013,-.179,.009,.006,.005,0xe3b97f,0,8)
  b.oval(-.009,-.013,-.182,.005,.004,.004,0x307676,0,6)
 }
 // Sink the edges of the bridge and nostrils into the cheek planes.
 const ridge=[[-.064,.009,.105],[-.058,.019,.115],[-.051,.02,.125],
  [-.044,.016,.121],[-.019,.011,.11],[.011,.013,.102],[.022,.014,.098]]
 for(const [j,[height,width,tip]] of ridge.entries())for(let i=0;i<7;i++){
  const u=(i-3)/3,wing=j===1&&abs(u)>.5
  points.push(u*width,height+.002*u*u,.091+(tip-.091)*(1-u*u)+(wing?.004:0))
  const k=wing?.29:j<2?.61:1-.095*abs(u)
  colors.push(base.r*k,base.g*k,base.b*k)
  if(i&&j){const q=j*7+i;faces.push(q-8,q-7,q,q-8,q,q-1)}
 }
 surface(0)
 // Follow the shared gaze surface. The two thin rims shade the canthi
 // without extending the moving eye or colouring its white.
 for(const s of [-1,1]){
  for(let strip=0;strip<3;strip++)for(let i=0;i<=6;i++){
   const t=s*(i/3-1),arc=1-t*t,eye=strip!==2
   const x=s*(eye?.033+.0164*t:.035+.023*t)
   const y=eye?-.009+.00112*t+(strip?-.00368:.00497)*arc:.014+.004*t+.006*arc
   const z=eye?.0955-.00575*t-.00395*t*t:.006+.096*Math.sqrt(1-(x/.0805)**2)
   const width=eye?.0009+.0006*arc:.001+.003*arc
   const j=points.length/3
   for(const k of [-1,0,1]){
    const root=strip===1?k===-1:k===1
    points.push(x,y+k*width*(root&&eye?3:1),z-(root?.007:0))
    const c=root||strip===1?base:ink,f=strip===1?.71:strip===0?.61:.82
    colors.push(c.r*f,c.g*f,c.b*f)
   }
   if(i)faces.push(j-3,j,j+1,j-3,j+1,j-2,j-2,j+1,j+2,j-2,j+2,j-1)
  }
  surface(0)
  b.oval(s*.085,-.028,-.005,.014,.032,.02,skin,0,high?9:6)
  b.oval(s*.094,-.028,-.006,.006,.021,.012,up?0x874838:0x552e27,0,5)
  if(up)b.oval(s*.085,-.059,.001,.005,.008,.005,0xe6b960,0,6)
 }
 // Keep the existing animated mouth visible between the vermilion edges.
 for(const sign of [-1,1])for(let i=0;i<=8;i++){
  const t=i/4-1,span=1-t*t,x=.023*t,j=points.length/3
  for(const k of [-1,1]){
   const outer=k===sign,border=outer?.006:.0016
   points.push(x,-.083+sign*span*border,.099-.006*t*t-(outer?.004:0))
   const f=sign===1?.7:.97
   colors.push(base.r*f,base.g*f*.49,base.b*f*.64)
  }
  if(i)faces.push(j-2,j,j+1,j-2,j+1,j-1)
 }
 surface(0)
 const g=b.bake(),p=g.getAttribute('position'),finish=g.getAttribute('finish')
 const weave=new Uint8Array(p.count)
 for(let i=0;i<p.count;i++)if(p.getZ(i)<.022)weave[i]=finish.getX(i)
 g.setAttribute('weave',new T.Uint8BufferAttribute(weave,1))
 g.setAttribute('color',g.getAttribute('pigment'))
 g.deleteAttribute('finish');g.deleteAttribute('pigment')
 return g
}
