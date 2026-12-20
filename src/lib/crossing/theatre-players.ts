import * as T from 'three'
import {Plate} from './club-print.ts'
import {contact} from './theatre-ornaments.ts'
import {batonLength,baton,conductingFrame,coatPanel} from './theatre-conductor.ts'
import {receivers,stageShadows} from './theatre-boards.ts'
import {actionAt,bowed,carved,grand,neckBack,noteZ,pit,podium,stand,wind,rise,stringX,stringZ,wireRadius,
 windFinish,fluteLip,lipDepth,mouthCup,buttons,drumScale,headHeight,feltRadius,stickLength,
 tripod,kettleFeet,pianoX,pianoZ,pianoFeet} from './theatre-instruments.ts'
import {codaStart,lidCue,pianoNote,quarter} from './theatre-score.ts'
import {standFinish} from './theatre-stand.ts'
import {flavioMark,type TheatreCue} from './theatre-cues.ts'
import {flavioPortrait,portraitEyes,portraitSkin,readerEyes,readerHead,speakingFace} from './theatre-portrait.ts'
import {concertCoat,deskHead} from './theatre-desks.ts'
import {soloJacket} from './theatre-tailoring.ts'
import {bowHand,heel,wristPose} from './theatre-bow-hand.ts'
import {chamberLips,chamberNeck} from './theatre-chamber.ts'

const {sin,cos,PI}=Math,tau=PI*2
const {smoothstep:ease,clamp}=T.MathUtils
const ink=0x1b1921,lapel=0x35323b,shirt=0xffefda,brass=0xe6b960
const skins=[0xdba378,0xd18c66,0x985e43,0xe7b593,0xb47c5e,0x754533]
const hair=[0x30201e,0x682f1c,0x231e21,0xc0ad9a,0x221b1d,0x594036]
type Role='violin'|'cello'|'bass'|'flute'|'reed'|'horn'|'drum'|'piano'|'maestro'
const at=(x:number,y:number,z:number,yaw=0)=>new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z)

function chair(){
 const p=new Plate()
 p.box(0,.429,0,.427,.068,.409,0x5c1820)
 p.box(0,.729,-.207,.412,.262,.056,0x411920)
 for(const s of [-1,1]){
  p.tube([.188*s,0,-.214],[.182*s,.824,-.219],.016,ink,0,.016,5)
  p.tube([.185*s,0,.183],[.182*s,.415,.183],.017,ink,0,.017,5)
  p.tube([.185*s,.373,-.21],[.185*s,.373,.18],.014,ink,0,.014,5)
 }
 return carved(p)
}
function guestJacket(high:boolean){
 const b=new Plate()
 b.shell([[.392,.103,.08],[.438,.183,.134],[.599,.157,.115],[.797,.146,.114,.01],[.894,.195,.114,.02],[.968,.213,.088,.012],[1.025,.082,.07]],0x26232a,0,high?13:8)
 b.tube([0,.765,.127],[0,1.016,.091],.008,0x175659,0,.077)
 for(const s of [-1,1]){
  b.tube([s*.006,.761,.136],[s*.128,.974,.075],.009,lapel,0,.033,6)
  b.cable([[0,.771,.146],[s*.074,.894,.133],[s*.134,.967,.104],[s*.09,1.006,.059]],.0026,0x68b4ac,0,9,4)
 }
 b.hoop(.134,.936,.115,.014,.0024,brass,0,0,0,12)
 b.oval(.134,.936,.116,.008,.008,.005,0x6cdac6)
 for(let i=0;i<3;i++)b.box(0,.66+i*.054,.121,.011,.011,.014,brass)
 return carved(b)
}
// A raised white collar, side-body seams, and two vents distinguish the
// conductor from the players, particularly when seen from the stalls.
function tails(high:boolean){
 const b=new Plate()
 b.shell([[.39,.144,.082],[.473,.177,.129],[.58,.165,.11],[.672,.145,.096],
  [.77,.16,.107,.005],[.871,.195,.119,.012],[.941,.219,.109,.013],[.972,.212,.088],
  [1,.113,.078],[1.022,.08,.066,.015]],0x262532,0,high?18:12)
 b.shell([[.99,.117,.077,.025],[1.029,.087,.07,.027],[1.044,.076,.059,.03]],lapel,0,12)
 b.shell([[1.032,.078,.062,.032],[1.063,.068,.061,.034]],shirt,0,12)
 b.tube([0,.71,.129],[0,1.013,.11],.007,shirt,0,.065)
 b.cable([[0,.597,-.11],[0,.67,-.098],[0,.902,-.108],[0,.996,-.08]],.0022,0x15141c,0,7,3)
 for(const s of [-1,1]){
  coatPanel(b,high,s)
  b.cable([[.055*s,.594,-.099],[.084*s,.738,-.081],[.126*s,.874,-.078],[.198*s,.952,-.041]],.0033,0x42404d,0,6,3)
  b.tube([s*.006,.719,.134],[s*.113,.982,.076],.014,lapel,0,.033,6)
  b.tube([0,.988,.162],[s*.053,.984,.15],.012,ink,0,.023,5)
  b.oval(s*.056,.594,-.105,.01,.01,.006,0x897053,0,5)
 }
 return carved(b)
}

// Round cap and elbow, narrowing biceps, compression at the joint, then a
// turned cuff. Colours and piping are baked in the two instanced surfaces.
function sleeveShape(lower:boolean,high:boolean,concert=false){
 const p=new Plate(),n=high?6:5
 if(lower){
  p.shell([[-.686,.08,.08],[-.637,.71,.69],[-.52,1,1],[-.33,1.028,.981],
   [.049,.832,.802],[.342,.76,.752],[.387,.775,.778],[.393,.543,.533]],0x22212a,0,n)
  p.shell([[.367,.609,.589],[concert?.49:.476,.59,.56],[concert?.506:.486,.468,.433]],shirt,0,n)
 }else{
  p.shell([[-.697,.057,.063],[-.659,.701,.708],[-.517,1.14,1.04],[-.292,1.09,1.02],
   [.231,.882,.829],[.292,.912,.886],[.466,.818,.796],[.579,.611,.588]],0x24232b,0,n)
 }
 const g=carved(p),pos=g.getAttribute('position'),colour=g.getAttribute('color')
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),z=pos.getZ(i)
  const fold=Math.abs(y-(lower?.342:.231))<.0001
  if(fold){
   // The folded rim must not cross the following ring at y=.387.
   pos.setY(i,y+z*(concert&&lower?.034:.067))
   colour.setXYZ(i,colour.getX(i)*.56,colour.getY(i)*.56,colour.getZ(i)*.67)
  }
  if(concert){
   const cuff=lower&&y>=.367&&colour.getX(i)>.7
   const satin=cuff?(y<.39?.66:y>.5?.79:1):.95+.13*z+.08*pos.getX(i)
   colour.setXYZ(i,colour.getX(i)*satin,colour.getY(i)*satin,colour.getZ(i)*satin)
  }
 }
 g.computeVertexNormals()
 return g
}

function lower(standing:boolean){
 const b=new Plate()
 const z=standing?0:.387
 // One leg per instance. A crease over the instep and a raised vamp
 // replace the intersecting cylinders, knee sphere and two oval shoes.
 b.shell([[.072,.053,.058,z-.032],[.112,.057,.063,z-.028],[.132,.05,.058,z-.036],
  [.285,.062,.07,z-.044],[.434,.066,.065,z-.006],[.482,.071,.07,z],
  ...(standing?[[.52,.068,.071],[.766,.081,.087,-.014],[.972,.077,.081,-.009]]:
   [[.531,.052,.054,z-.008],[.546,.009,.012,z-.02]])],ink,0,6)
 if(!standing)b.tube([0,.527,0],[0,.48,z],.084,ink,0,.069,6)
 b.shell([[.001,.06,.147,z+.02],[.017,.061,.148,z+.02],[.052,.059,.139,z+.014],
  [.088,.054,.091,z-.02],[.111,.047,.048,z-.031]],0x17151c,0,7)
 return carved(b)
}
// One continuous scalp from the nape, around the temples and up over the
// crown. In the stalls the main camera sees mostly these back profiles.
export function coiffure(b:Plate,tone:number,style:number,high:boolean,portrait:boolean){
 const n=portrait?(high?30:18):high?10:7
 const long=style===2||style===4,sweep=style%2===0?1:-1
 const p:number[]=[],tri:number[]=[]
 for(let row=0;row<4;row++)for(let j=0;j<n;j++){
  const a=j*tau/n,s=sin(a),c=cos(a),back=(1-c)*.5
  const wave=.004*sin(3*a+style*2.7)+.003*cos(5*a+style)
  const cut=.061+.022*sweep*s-.182*back+(long?-.075:0)*back**2+wave
  const radius=row===0?.077+back*(long?.025:-.015):row===1?.097:row===2?.077:.018
  const y=row===0?cut:row===1?.086-.109*back:row===2?.129-.046*back:.148
  const x=s*radius+(row>1?(row-1)*.007*sweep:0)
  const z=row===0?c*(.1-.044*back)-back*(long?.04:.012):c*(radius+.015)-.013
  p.push(x,y+wave,z)
  if(row){
   const k=(row-1)*n+j,l=(row-1)*n+(j+1)%n
   tri.push(k,l,k+n,l,l+n,k+n)
  }
 }
 for(let j=1;j<n-1;j++)tri.push(3*n,3*n+j,3*n+j+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(tri);g.computeVertexNormals()
 b.put(g,tone)
 const color=g.getAttribute('pigment'),base=new T.Color(tone)
 for(let j=0;j<color.count;j++){
  const shade=(.53+.22*Math.floor(j/n))*(1+.19*sin((j%n)*4.18+style))
  color.setXYZ(j,base.r*shade,base.g*shade,base.b*shade)
 }
}
// Close the interval between the moving eye aperture and the cheek.
// The inner edge follows the same arc as readerEyes in the open pose.
function socket(b:Plate,side:number,tone:number){
 const p:number[]=[],tri:number[]=[],col:number[]=[]
 const skin=new T.Color(tone)
 for(const sign of [-1,1])for(let i=0;i<=8;i++){
  const t=side*(i/4-1),arc=Math.max(0,1-t*t)**.715
  const x=side*(.033+.0164*t)
  const y=-.009+.00112*t+(sign>0?.00497:-.00368)*arc
  const z=.096-.00575*t-.00395*t*t
  const a=p.length/3
  for(let j=0;j<3;j++){
   const v=sign>0?j:2-j
   const shade=v===0?(sign>0?.22:.61):v===1?.83:.94
   p.push(x+side*t*v*.0007,y+sign*[0,.002,.003+arc*.007][v],z+[0,.0004,-.007][v])
   col.push(shade*skin.r,shade*skin.g,shade*skin.b)
  }
  if(i)tri.push(a-3,a,a+1,a-3,a+1,a-2,a-2,a+1,a+2,a-2,a+2,a-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(tri);g.computeVertexNormals();b.put(g,tone)
 g.setAttribute('pigment',new T.Float32BufferAttribute(col,3))
}
export function head(style:number,high:boolean,portrait=false){
 if(portrait&&style===1)return readerHead(high)
 const b=new Plate(),tone=skins[style],mane=hair[style],n=portrait&&high?24:16
 const bridge=n===24?.0024:0
 const jaw=[.063,.051,.056,.064,.053,.054][style]
 // Keep the temples and occiput inside the swept cap even on the coarser
 // silhouette. The front rim still meets the brows and bridge of the nose.
 b.shell([[-.141,.017,.027,.056],[-.114,jaw,.059,.028],[-.073,.076,.084,.013],[-.029,.085,.098-bridge,.005],
  [.008,.081,.094-bridge,.005],[.045,.078,.09,.012],[.096,.059,.067,.006],[.122,.027,.038],[.13,.001,.005]],tone,0,n)
 b.tube([0,-.241,-.01],[0,-.068,-.01],.054,tone,0,.049)
 coiffure(b,mane,style,high,portrait)
 if(style===1||style===4)b.oval(-.008,.051,-.144,.078,.073,.063,mane)
 if(style===0||style===5)b.oval(0,-.112,.044,jaw,.041,.045,mane)
 b.tube([0,.014,.09],[0,-.05,.118],.008,tone,0,.016,7)
 b.oval(0,-.051,.111,.02,.012,.014,tone,0,7)
 for(const s of [-1,1]){
  if(!portrait)socket(b,s,tone)
  b.oval(s*.085,-.027,-.004,.012,.032,.02,tone,0,6)
  b.tube([s*.013,.016,.099],[s*.055,.023,.078],.0059,mane,0,.004,5)
  b.oval(s*.077,.026,-.019,.014,.052,.059,mane,0,6)
  if(style===1||style===4)b.oval(s*.085,-.067,.01,.006,.014,.006,brass,0,6)
  if(high&&style===0)b.hoop(s*.036,-.006,.102,.027,.0026,brass,0,0,s*.15,12)
 }
 if(high&&style===0)b.box(0,-.003,.104,.022,.003,.004,brass)
 if(portrait){
  const warm=style===0?0xba7657:style===1?0xaf5946:0x763e32
  for(const s of [-1,1]){
   b.oval(s*.089,-.026,.012,.007,.022,.009,warm,0,7)
   b.oval(s*.011,-.053,.114,.006,.003,.007,0x64352c,0,6)
   b.cable([[s*.014,.011,.1],[s*.029,.017,.097],[s*.051,.019,.088],[s*.065,.012,.075]],.0033,mane,0,7,4)
   b.cable([[s*.013,-.009,.099],[s*.029,-.002,.101],[s*.044,-.004,.098],[s*.054,-.009,.091]],.0018,mane,0,6,4)
   b.cable([[0,-.079,.099],[s*.006,-.077,.098],[s*.018,-.08,.096],[s*.025,-.083,.091]],.0026,warm,0,6,5)
   if(style===0)b.tube([s*.064,.002,.095],[s*.083,.003,-.012],.0023,brass,0,.002,6)
   if(style===1){
    b.tube([s*.085,-.067,.01],[s*.086,-.087,.01],.0018,brass)
    b.oval(s*.086,-.092,.01,.0045,.008,.0045,shirt)
   }
   // Locks follow the crown from the parting to the ear, then disappear
   // into the bun. Vary their width so the ridges do not read as a grid.
   for(let j=0;j<(high?7:4);j++){
    const t=j/(high?7:4)
    b.cable([[.014-.028*t,.112,.069-.033*t],[s*.059,.109,.045-.077*t],
     [s*.083,.074,.005-.072*t],[s*.081,.027,-.058-.025*t],[s*.032,.001,-.127]],
     .005+.005*cos(j*2.35)**2,j%2?mane:[0x49302a,0x834326,0x392c2b][style]??mane,0,high?13:8,5)
   }
  }
  b.oval(0,-.089,.094,.015,.004,.004,warm,0,8)
  // Warm shadow under cheekbones and chin, without a second skin pass.
  const g=carved(b),c=g.getAttribute('color'),p=g.getAttribute('position')
  const skin=new T.Color(tone)
  for(let i=0;i<c.count;i++){
   if(Math.abs(c.getX(i)-skin.r)>.001||Math.abs(c.getY(i)-skin.g)>.001)continue
   const y=p.getY(i),x=Math.abs(p.getX(i)),z=p.getZ(i)
   const blush=Math.exp(-((x-.053)**2+(y+.043)**2)*1300)
   const bounce=(.78+.22*ease(y,-.154,-.035))*(.91+.09*ease(z,-.02,.08))
   c.setXYZ(i,skin.r*bounce,skin.g*bounce*(1-.19*blush),skin.b*bounce*(1-.17*blush))
  }
  return g
 }
 return carved(b)
}
export function gaze(){
 return readerEyes()
}
// The front desk gets a continuous face, recessed eyes and hinged lids.
// Keep the public head/gaze helpers above for the much larger house cast.
const eyeY=-.009,eyeZ=.0875
function lid(upper:boolean,high:boolean){
 const n=high?10:7,pos:number[]=[],tri:number[]=[]
 // Continue under the brow so a closed lid still covers the inner corner
 // in the oblique shot across the first cello desk.
 const lat=upper?[0,.098,.55,1.03,1.51,2.06]:[-1.53,-.78,-.45,-.316]
 const left=lat.length*(n-1),right=left+1
 for(let j=0;j<lat.length;j++)for(let i=1;i<n;i++){
  const a=PI*(i/n-.5),r=.0149*cos(a)
  pos.push(.018*sin(a),r*sin(lat[j]),r*cos(lat[j]))
  if(j){
   const b=j*(n-1)+i-1,k=b-n+1
   if(i===1)tri.push(left,k,b)
   else tri.push(k-1,k,b,k-1,b,b-1)
   if(i===n-1)tri.push(k,right,b)
  }
 }
 pos.push(-.018,0,0,.018,0,0)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(tri)
 g.computeVertexNormals()
 return g
}
function lashes(high:boolean){
 const p=new Plate(),g=lid(true,high)
 p.put(g,0xffffff)
 const c=g.getAttribute('pigment')
 for(let i=0;i<c.count;i++){
  const shade=i>=c.count-2?.41:[.041,.49,.94,.87,.64,.42][Math.floor(6*i/(c.count-2))]
  c.setXYZ(i,shade,shade*.86,shade*.81)
 }
 return carved(p)
}
function iris(high:boolean){
 // One corneal surface. Even the catchlight has to pass behind the lid.
 // Centre the polar fan at the pupil to keep the surface smooth on axis.
 return new T.SphereGeometry(1,high?12:10,high?8:7).rotateX(PI/2).scale(.01545,.01291,.01317)
}
function cornea(){
 const mat=new T.MeshStandardMaterial({roughness:.36})
 mat.onBeforeCompile=shader=>{
  const link='varying vec2 vCornea;\n'
  shader.vertexShader=link+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n vCornea=position.xy*1000.;')
  shader.fragmentShader=link+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   // Millimetres on the moving eye. Filter the limbus and the warm
   // reflection as the lens pulls back from the soloists.
   vec2 p=vCornea;
   float r=length(p);
   float pixel=max(.03,.5*max(fwidth(p.x),fwidth(p.y)));
   float edge=clamp(pixel,.12,3.);
   float pupil=1.-smoothstep(2.49-edge,2.49+edge,r);
   float iris=1.-smoothstep(6.14-edge,6.14+edge,r);
   float rim=smoothstep(5.23-edge,5.75+edge,r);
   float shade=1.-.55*smoothstep(1.7,7.3,p.y);
   vec3 sclera=mix(vec3(.605,.518,.439),vec3(.292,.151,.118),smoothstep(8.,15.,r));
   vec3 ring=diffuseColor.rgb*(1.17-.69*rim+.26*smoothstep(.7,4.2,-p.y));
   diffuseColor.rgb=mix(sclera,mix(ring,vec3(.006,.004,.005),pupil),iris)*shade;
   float d=length((p-vec2(-1.85,1.77))*vec2(.91,1.16));
   float spot=(1.-smoothstep(.866-edge,.866+edge,d))/max(1.,pixel*pixel*.57);
   totalEmissiveRadiance+=vec3(.89,.73,.53)*spot;`)
 }
 return mat
}
function farGaze(){
 // Follow the same sloping socket as deskHead. These still blink as one
 // instance, including the lash and the small warm reflection.
 const p=new Plate()
 for(const s of [-1,1]){
  const x=s*.034
  p.put(new T.CircleGeometry(1,8).scale(.016,.0056,1),0xc7ac96,0,x,0,-.0061)
  p.put(new T.CircleGeometry(1,8).scale(.0068,.0055,1),0x32221d,0,x,0,-.0056)
  p.put(new T.CircleGeometry(1,4).scale(.00135,.00125,1),0xffe6bc,0,x-.0018,.0014,-.0051)
  p.put(new T.CircleGeometry(1,6).scale(.0156,.00185,1),0x402725,0,x,.0043,-.0048)
 }
 const g=carved(p),pos=g.getAttribute('position')
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)-.53*(Math.abs(pos.getX(i))-.034))
 g.computeVertexNormals()
 return g
}
// Crest and shadow are part of the same cap. Separate narrow tubes read
// as black stripes on the conductor when seen from the auditorium.
function stageHair(b:Plate,style:number,high:boolean){
 const close=style===5,long=style===2,bun=style===1,sweep=bun||close?-1:1
 const n=high?64:40,rows=high?7:5
 const pos:number[]=[],tri:number[]=[],shades:number[]=[]
 function scalp(a:number,t:number){
  const u=sin(a),back=(1-cos(a))*.5,front=1-back
  const wave=sin(a*3+style)*.0034+cos(a*7-t*2)*.002
  // A receding temple and a short point just in front of each ear. The
  // conductor's longer cut curves back in towards the nape.
  const temple=Math.exp(-((back-.17)**2)*166),sideburn=Math.exp(-((back-.38)**2)*244)
  const edge=.062+(close?.006:.014)*sweep*u-.154*back**1.38-(long?.039:.009)*back**2+
   (close?.019:.012)*temple-(long?.021:.033)*sideburn+wave
  const height=close?.139:long?.15:.151
  const start=Math.asin(clamp(edge/height,-.91,.91))
  const phi=start+(PI/2-start)*t
  const az=a-sweep*t*(close?.14:.55)+.029*sin(a*4+t*PI)
  // Keep the part, crests and reflected colour on the same flowing rows.
  const lock=close?sin(15*a+10*t)*cos(16*t-a):sin(11*a+3*t)+.47*sin(6*a-2*t+style)
  const part=close?0:Math.exp(-((1-cos(a+(long?.92:.57)))*106))
  const ridge=(close?.0019:.0023)*lock-.003*part
  const w=sin(PI*t),r=cos(phi),lift=w*front*front*(close?.001:long?.008:.011)
  const x=((long?.104:close?.098:.101)+w*.006+ridge)*r*sin(az)+sweep*(close?.003:.012)*t*t
  const y=height*sin(phi)+w*(wave+ridge)+lift
  const z=(.124+w*.007+ridge)*r*cos(az)-.009-.009*t-(long?.042:.018)*back**2*(1-t)+lift*.36
  const sheen=1+.15*lock+.09*cos(7*a-4*t+style)-.39*part
  return [x,y,z,sheen]
 }
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
  const a=i*tau/n,t=Math.max(0,j-1)/rows
  const [x,y,z,shine]=scalp(a,t)
  pos.push(j?x:.83*x,j?y:y+.006,j?z:.81*z)
  shades.push(j?(.55+.56*t+.13*sin(PI*t))*shine:.51)
  if(j){
   const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
   tri.push(u,v,u+n,v,v+n,u+n)
  }
 }
 // Weld the crown to one pole instead of stacking a full ring of
 // coincident vertices with independent normals at the same point.
 const pole=(rows+1)*n
 const [x,y,z]=scalp(0,1)
 pos.push(x,y,z);shades.push(1.05)
 for(let i=0;i<n;i++)tri.push(pole-n+i,pole-n+(i+1)%n,pole)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(tri);g.computeVertexNormals()
 b.put(g,hair[style])
 const c=g.getAttribute('pigment')
 for(let i=0;i<c.count;i++){
  const f=shades[i]
  c.setXYZ(i,c.getX(i)*f,c.getY(i)*f,c.getZ(i)*f)
 }
 if(bun)b.oval(-.008,.046,-.139,.067,.061,.057,hair[style],0,high?12:8)
}
// Seat the open base inside the chest for the full range of head tilt.
// The two raised tendons run from behind the jaw towards the collar bones.
function throat(b:Plate,tone:number,high:boolean){
 const n=high?12:10,pos:number[]=[],tri:number[]=[],tints:number[]=[]
 const pigment=new T.Color(tone)
 const rings=[
  [-.279,.048,.038,.004,.61],[-.224,.055,.047,.003,.78],
  [-.174,.047,.048,-.003,.92],[-.121,.049,.049,-.008,.64],
  [-.067,.053,.049,-.009,.61]
 ]
 for(const [j,[y,rx,rz,z,shade]] of rings.entries())for(let i=0;i<n;i++){
  const a=i*tau/n,front=cos(a),side=sin(a)
  const ridge=Math.exp(-18*(front-(1.26-.39*j))**2)
  pos.push((rx+.003*ridge)*side,y,z+(rz+.004*ridge)*front)
  const k=shade*(.91+.09*front+.13*ridge)
  tints.push(pigment.r*k,pigment.g*k,pigment.b*k)
  if(j){
   const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
   tri.push(u,v,u+n,v,v+n,u+n)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(tri);g.computeVertexNormals();b.put(g,tone)
 g.setAttribute('pigment',new T.Float32BufferAttribute(tints,3))
}
function stagePortrait(style:number,high:boolean,guest=false){
 const b=new Plate(),tone=skins[style],dark=hair[style],jaw=guest?.055:[.063,.051,.056,0,0,.054][style]
 const beard=style===0||style===5
 const chamber=beard&&!guest
 // Rows from chin to cranium. Keep the nose bridge, nostrils, eye sockets,
 // cheekbones and lip groove on the same shaded surface to preserve profiles.
 const rows=[
  [-.128,jaw*(chamber?.69:.56),.087,.05,.024,0],
  [-.112,jaw+(chamber?.003:0),chamber?.095:.093,.027,-.029,0],[-.097,.068,.092,.012,-.056,0],
  [-.084,.072,.096,.008,-.068,0],[-.072,.075,.097,.007,-.077,0],
  [-.061,.078,.099,.007,-.081,.002],[-.055,.079,.1,.006,-.085,.014],
  [-.049,.081,.1,.005,-.088,.023],[-.042,.083,.101,.005,-.091,.02],
  [-.029,.085,.101,.004,-.096,.014],[-.016,.085,.1,.002,-.099,.01],
  [-.008,.084,.099,0,-.101,.006],[.003,.083,.099,-.001,-.102,.003],
  [.014,.084,.1,-.002,-.105,0],[.025,.086,.099,-.003,-.106,0],
  [.05,.085,.096,-.003,-.103,0],[.078,.08,.088,-.005,-.096,0],
  [.101,.065,.065,-.009,-.082,0],[.119,.041,.039,-.012,-.059,0]
 ]
 const samples=high?[0,.075,.147,.213,.29,.4,.52,.65,.79,.92,1]:[0,.104,.206,.32,.46,.64,.85,1]
 const front=samples.slice(1).reverse().map(x=>-x).concat(samples)
 const back=high?9:6,n=front.length+back
 const pos:number[]=[],tri:number[]=[],tints:number[]=[]
 const skin=new T.Color(tone),mane=new T.Color(dark),pigment=new T.Color()
 for(let j=0;j<rows.length;j++)for(let i=0;i<n;i++){
  const [y,rx,nose,side,nape,bridge]=rows[j]
  const angle=(i-front.length+1)*PI/(back+1)
  const rear=i>=front.length,q=rear?cos(angle):front[i],x=q*rx,u=Math.abs(x)
  const socket=Math.exp(-((u-.034)**2*2000+(y+.009)**2*5100))
  const cheek=Math.exp(-((u-.049)**2*1300+(y+.038)**2*2530))
  const ridge=Math.exp(-((u-.029)**2*1200+(y-.014)**2*8500))
  const ala=Math.exp(-((u-.012)**2*18000+(y+.052)**2*35400))
  const z=rear?side+(nape-side)*sin(angle):side+(nose-side)*(1-q*q)**.46+
   bridge*Math.exp(-x*x*11900)+.009*ala+.0046*cheek-.007*socket+.0026*ridge
  pos.push(x,y,z)
  pigment.copy(skin)
  const shadow=(.72+.28*ease(y,-.136,-.052))*(.82+.18*ease(z,-.01,.082))
  if(!rear){
   pigment.g*=1-.15*cheek-.09*ala
   pigment.b*=1-.18*cheek-.11*ala
   pigment.multiplyScalar(1-.48*socket)
   if(beard){
    const side=ease(u,.019,.066)
    pigment.lerp(mane,.53*(1-ease(y,-.126+.039*side,-.091+.05*side))+.21*side*(1-ease(y,-.046,-.018)))
   }
  }
  // An underlayer follows the hairline, including the partly hidden temples.
  pigment.lerp(mane,ease(y,.049+.033*ease(z,.04,.09),.077+.028*ease(z,.04,.09)))
  pigment.multiplyScalar(shadow).toArray(tints,3*(j*n+i))
  if(j){
   const a=(j-1)*n+i,k=(j-1)*n+(i+1)%n
   tri.push(a,k,a+n,k,k+n,a+n)
  }
 }
 // Single poles close the chin and crown. Spend the saved rim triangles
 // on the transition into the collar instead.
 const chin=pos.length/3,top=chin+1
 pos.push(0,-.136,.062,0,.128,-.014)
 pigment.copy(skin).lerp(mane,beard?.61:0).multiplyScalar(.64).toArray(tints,3*chin)
 mane.toArray(tints,3*top)
 for(let i=0;i<n;i++){
  const k=(i+1)%n
  tri.push(k,i,chin,chin-n+i,chin-n+k,top)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(tri);g.computeVertexNormals()
 b.put(g,tone);g.setAttribute('pigment',new T.Float32BufferAttribute(tints,3))
 if(chamber)chamberNeck(b,tone,high,true)
 else throat(b,tone,high)
 stageHair(b,style,high)
 const blush=[0xb96f51,0xa55744,0x743f32,0,0,0x59322b][style]
 for(const s of [-1,1]){
  const lower=lid(false,high)
  b.put(lower,tone,0,s*.034,eyeY,eyeZ,0,s*.3)
  const shadow=lower.getAttribute('pigment')
  for(let i=0;i<shadow.count;i++){
   const k=i>=3*(shadow.count-2)/4?.51:.84
   shadow.setXYZ(i,skin.r*k,skin.g*k*.88,skin.b*k*.83)
  }
  b.oval(s*.011,-.055,.113,.0045,.0022,.0038,0x41231d,0,5)
  b.cable([[s*.013,.011,.1],[s*.028,.016,.099],[s*.048,.02,.088],[s*.062,.014,.078]],.0033,dark,0,6,4)
  b.oval(s*.086,-.027,-.006,.012,.029,.018,tone,0,7)
  b.oval(s*.09,-.027,.007,.007,.018,.009,blush,0,6)
  b.cable([[s*.091,-.045,.007],[s*.095,-.024,.012],[s*.093,-.005,.006],[s*.087,-.001,-.011]],.0039,tone,0,6,4)
  if(!chamber)b.cable([[0,-.079,.099],[s*.006,-.077,.098],[s*.018,-.08,.096],[s*.024,-.083,.09]],.0026,blush,0,6,4)
  if(style===0&&!guest){
   b.hoop(s*.036,-.006,.105,.026,.00175,brass,0,0,s*.17,high?18:12)
   b.tube([s*.062,.002,.1],[s*.085,.003,-.012],.00195,brass,0,.0015,5)
  }
  if(style===1){
   b.tube([s*.085,-.052,.008],[s*.086,-.079,.008],.0018,brass,0,.0018,5)
   b.oval(s*.086,-.082,.008,.0045,.008,.0045,shirt,0,5)
  }
 }
 if(style===0&&!guest)b.box(0,-.002,.108,.023,.002,.003,brass)
 if(guest)for(let i=0;i<5;i++){
  const d=i*.009
  b.cable([[.044-d,.117,.052],[-.008-d,.105,.093],[-.046-d*.45,.072,.095-d*.4],
   [-.031-d*.7,.044+d*.3,.095-d*.4]],.0054,i%2?dark:0x432821,0,10,5)
 }
 if(chamber)chamberLips(b,blush,high)
 else b.oval(0,-.088,.095,.014,.0038,.004,blush,0,6)
 return carved(b)
}
// Rear desks only. A single tapered palm and a tucked thumb. The back
// and palm share the same profile for the two opposed hand poses.
function distantHand(){
 const p=new Plate()
 p.shell([[-.022,.007,.007,.015],[-.016,.031,.048,.015],[0,.039,.058,.014],
  [.016,.031,.048,.015],[.022,.007,.007,.015]],0xffefe3,0,5)
 p.tube([-.028,0,0],[-.036,-.006,.046],.013,0xffeadf,0,.008,4)
 return carved(p)
}
export function hand(sign:number,detail:boolean,grip=false){
 const p=new Plate()
 p.oval(0,0,0,.039,.024,.047,0xffffff,0,detail?9:6)
 p.oval(-sign*.032,-.005,.018,.014,.017,.033,0xffeadf,0,6)
 if(detail){
  p.tube([-sign*.035,-.01,.025],[-sign*.029,-.03,.047],.012,0xf9dfcb,0,.009,6)
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.0167*sign,z=[.071,.079,.072,.062][j]
   p.tube([x,.004,.021],[x*1.04,-.003,z-.015],.009,0xffefe3,0,.008,6)
   p.tube([x*1.04,-.003,z-.015],[x,grip?-.038:-.021,z],.0083,0xffede0,0,.0073,6)
   p.oval(x,grip?-.039:-.022,z,.0072,.007,.007,0xf7dfd1,0,5)
  }
 }else p.box(0,-.004,.044,.061,.022,.044,0xfff0e2)
 return carved(p)
}
// Both grips are defined in the instrument's local frame. Sleeve IK ends
// at the heel of each palm, leaving the fingertips on the frog and strings.
const thumbReach=.118,thumbRadius=.012
// The elbow hangs below the horizontal violin. Its wrist approaches from
// the little-finger end of the hand, unlike the upright cello. Distances
// here are metres on the player, independent of the instrument scale.
const bassWrist=[.083,-.044,-.061],trebleWrist=[.087,.024,-.062]
function neckGrip(high:boolean,violin:boolean){
 const p=new Plate()
 const [x,y,z]=violin?trebleWrist:bassWrist
 const size=violin?violinScale:1
 const rows=[
  [x,y,z,.019,.023,violin?.61:-.88],
  [.079,y*.78,-.046,.021,.03,violin?.44:-.57],
  [.071,y*.33,-.029,.022,.039,violin?.25:-.3],
  [.066,0,-.013,.018,.042,violin?.12:-.12],
  [.063,0,.004,.011,.036,0]
 ]
 const palm=new T.BufferGeometry(),positions:number[]=[],triangles:number[]=[]
 const n=high?12:7
 for(const [row,[cx,cy,cz,rx,ry,pitch]] of rows.entries()){
  for(let i=0;i<n;i++){
   const u=tau*i/n,dy=ry*sin(u)
   positions.push(cx+rx*cos(u),cy+dy*cos(pitch),(cz+dy*sin(pitch))/size)
   const a=row*n+i,b=row*n+(i+1)%n
   if(row)triangles.push(a-n,b-n,a,b-n,b,a)
  }
 }
 const end=(rows.length-1)*n
 for(let i=1;i<n-1;i++)triangles.push(end,end+i,end+i+1)
 palm.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 palm.setIndex(triangles);palm.computeVertexNormals()
 p.put(palm,0xfff6ec)
 p.cable([[.066,.015,-.039],[.06,.012,-.072],[.041,.006,-.104],
  [.022,.004,-.124],[.006,0,-.132]],.011,0xf0cfbd,0,high?7:4,5)
 const pad=new T.SphereGeometry(1,6,4).rotateX(PI/2).scale(.013,.012,thumbRadius)
 p.put(pad,0xffe6d9,0,0,0,-thumbReach-thumbRadius)
 p.oval(.001,0,-.141,.0067,.0078,.0018,0xffeee6,0,4)
 return carved(p)
}
// One instanced phalanx chain per stopping finger. The origin is at the
// contact patch, so changing the span never slides a planted fingertip.
function stoppingFinger(high:boolean){
 const p=new Plate()
 p.cable([[.064,0,-.006],[.055,0,.018],[.027,0,.031],[.007,0,.024],[0,0,.008]],.0085,0xffeadb,0,high?6:4,high?5:4)
 // Put the pole on the string. An odd equator otherwise leaves a flat
 // chord suspended above the intended contact even when the IK is exact.
 const pad=new T.SphereGeometry(1,high?6:5,4).rotateX(-PI/2).scale(.008,.0081,.008)
 p.put(pad,0xf8d5c4,0,0,0,.008)
 if(high)p.oval(-.006,0,.011,.002,.0056,.0065,0xffede4,0,4)
 return carved(p)
}
function horsehair(high:boolean){
 const b=new Plate()
 b.cable([[-.063,0,.022],[.094,0,.019],[.494,0,.012],[.671,0,.02],[.688,0,.004]],.0048,0x683824,0,high?13:9,high?6:4)
 // The flat ribbon meets the strings at its underside, 3.3 mm below
 // the bow reference. A brass ferrule holds it at the ebony frog.
 b.box(.3445,0,-.00165,.679,.01,.0033,0xfff0ce)
 b.box(.04,0,.003,.008,.016,.012,brass)
 b.box(.013,0,.01,.062,.015,.022,0x241815)
 b.box(.684,0,.009,.012,.009,.019,shirt)
 // Closed adjuster, ebony centre, brass collars and inset pearl.
 b.tube([-.069,0,.022],[-.032,0,.022],.0064,high?ink:brass,0,.0064,high?8:6)
 if(high){
  for(const x of [-.069,-.051,-.036])b.tube([x-.0005,0,.022],[x+.004,0,.022],.007,brass,0,.007,8)
  for(const s of [-1,1])b.tube([-.006,.007*s,.01],[-.006,.0078*s,.01],.004,shirt,0,.004,9)
 }else b.box(-.006,0,.01,.007,.0156,.007,shirt)
 b.box(.054,0,.017,.024,.012,.012,lapel)
 return carved(b)
}

// Score times, in quarter notes at 80 bpm. Each interval describes a single
// bow stroke. The phase is continuous across the changes of direction.
const bassPhrases=[4,5.5,6,7,8,10,11,12,13.75,14,16,20]
const treblePhrases=[12,14,15,16,18,20]
const reprise=[20,22,25]
// La, Re, Sol and Do run across the bridge from -1 to +1. The cello
// cues mirror overture() and the two notes of the answer in theatre-score.
const course=[-1,-1/3,-1/3,-1/3,-1/3,1/3,1/3,1/3,1/3,-1/3,1/3,1/3,1]
const interval=[57,55,53,52,50,49,48,46,48,50,45,45,38].map((pitch,i)=>pitch-(57-10.5*(course[i]+1)))
const stopped=interval.map(n=>n===0?-1:Math.min(3,n-1))
const stopY=interval.map((n,i)=>n ? .678*2**(-n/12)-.064-(1.5-stopped[i])*.019 : .527)
// Three violin desks play the upper, inner and lower lines of overture().
// The first two beats of the answer are a rest before the final two parts.
// Courses run from E5 to G3. Finger offsets stay in real hand units when
// the cello outline is scaled down, the sounding length scales with the body.
const violinScale=.466
const trebleLines=[
 [77,76,74,73,76,76,69],
 [69,72,70,69,70,70,66],
 [62,65,67,64,62,62,66]
].map(notes=>notes.map(midi=>{
 const string=Math.ceil((76-midi)/7)
 const half=midi-(76-string*7)
 const finger=[-1,0,0,1,1,2,3][half]
 const centre=half ? .678*2**(-half/12)-.064-(1.5-finger)*.019/violinScale:.5
 return {course:string*2/3-1,finger,centre}
}))
const stringsAcross=[-1,-1/3,1/3,1]
const contactY=-.022,crown=rise*(.614-contactY)/.678
const spacing=stringX(contactY,1)
function crossingHeight(slope:number,tilt:number,scale:number,course:number,sag:number){
 // The strings converge at the nut. Solve the four projected intersections
 // and take the outermost contact, even halfway between two adjacent strings.
 const stretch=Math.sqrt(1+slope*slope)
 let offset=0
 for(const s of stringsAcross){
  const x=s*spacing/(1+s*.0245*.31/.678*tilt*stretch)
  const y=contactY+x*tilt*stretch
  const down=Math.abs(s-course)<.01?sag*(y+.064):0
  offset=Math.max(offset,stringZ(y,s)-down+x*slope)
 }
 return offset+(wireRadius+.0033/scale)*stretch
}
function bowPhase(beat:number,low:boolean){
 const marks=beat>=20?reprise:low?bassPhrases:treblePhrases
 let j=0
 while(j<marks.length-2&&beat>marks[j+1])j++
 return j+clamp((beat-marks[j])/(marks[j+1]-marks[j]),0,1)
}
// A speaking double for the first-person player. The reverse shot uses the
// same aisle mark without changing the saved or playable camera position.
// Separate from the curled grip on bows and programmes. The wrist is at
// the base of the palm, +Z runs to the tips, and -Y is the palm surface.
function openHand(sign:number,high:boolean){
 const b=new Plate(),n=high?8:6
 b.oval(0,0,.043,.045,.02,.057,0xfff6ea,0,high?12:9)
 b.oval(-sign*.018,-.009,.039,.023,.014,.036,0xffdfd1,0,n)
 b.tube([-sign*.018,-.005,.028],[-sign*.052,-.015,.068],.018,0xffefdb,0,.011,n)
 b.tube([-sign*.052,-.015,.068],[-sign*.065,-.024,.091],.0115,0xffecdb,0,.01,n)
 b.oval(-sign*.065,-.024,.091,.0098,.0095,.011,0xffdcce,0,n)
 for(let i=0;i<4;i++){
  const x=sign*(i-1.5)*.019,tip=[.158,.17,.159,.138][i],r=i===3?.008:.0093
  // One continuous surface per finger. The first ring meets the palm
  // from inside. Only the fingertip needs a cap.
  const y=-.016-i*.001,positions:number[]=[],triangles:number[]=[]
  const rings=[[x,0,.069,1.17],[x*1.35,-.003,.078+(tip-.078)*.55,1.04],
   [x*1.57,y+.004,tip-.01,.88],[x*1.64,y,tip,.81],[x*1.66,y-.002,tip+.006,.52]]
  for(const [j,[cx,cy,z,radius]] of rings.entries())for(let k=0;k<n;k++){
   const theta=tau*k/n
   positions.push(cx+r*radius*cos(theta),cy+r*radius*sin(theta),z)
   const a=j*n+k,c=j*n+(k+1)%n
   if(j)triangles.push(a-n,c-n,a,c-n,c,a)
   if(j===rings.length-1)triangles.push(a,c,n*rings.length)
  }
  positions.push(x*1.66,y-.003,tip+.0085)
  const finger=new T.BufferGeometry()
  finger.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  finger.setIndex(triangles);finger.computeVertexNormals()
  b.put(finger,0xffe8d9)
  if(high)b.oval(x*1.64,y+.006,tip-.003,.005,.0028,.009,0xfff7f6,0,6)
 }
 const geo=carved(b)
 // Fold the relaxed fingers from the knuckles, then the middle joints.
 // Precompute the bent surface and its normals once for each hand.
 const folded=geo.clone(),points=folded.getAttribute('position')
 const joints=[[.118,.68],[.078,.46]]
 for(let i=0;i<points.count;i++){
  const x=points.getX(i)
  let y=points.getY(i),z=points.getZ(i)
  const curl=ease(x*sign,-.056,-.04) // thumb stays opposed
  for(const [joint,angle] of joints){
   if(z<=joint)continue
   const a=curl*angle*ease(z,joint,joint+.015),dy=y+.009,dz=z-joint
   y=dy*cos(a)-dz*sin(a)-.009
   z=joint+dy*sin(a)+dz*cos(a)
  }
  points.setXYZ(i,x,y,z)
 }
 folded.computeVertexNormals()
 geo.morphAttributes.position=[points]
 geo.morphAttributes.normal=[folded.getAttribute('normal')]
 return geo
}
export function theatreFlavio(parent:T.Object3D,high:boolean,reduced:boolean){
 const root=new T.Group(),face=new T.Group()
 root.name='IX · Flavio';face.name='Flavio · volto'
 root.position.set(flavioMark.x,0,flavioMark.z)
 root.rotation.y=PI;root.visible=false;parent.add(root);root.add(face)
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const skin=cloth.clone();skin.color.setHex(skins[0])
 function part(parent:T.Object3D,geometry:T.BufferGeometry,material=cloth){
  const mesh=new T.Mesh(geometry,material);parent.add(mesh);return mesh
 }
 const perform=flavioPortrait(root,face,high,flavioMark.y)
 part(root,guestJacket(high)).position.y=.501
 const leg=lower(true)
 const top=sleeveShape(false,high),cuff=sleeveShape(true,high)
 const sides=[-1,1].map(s=>{
  part(root,leg).position.set(s*.108,0,s*.029)
  const upper=part(root,top),lower=part(root,cuff),palm=part(root,openHand(s,high),skin)
  palm.name=s<0?'Flavio · destra':'Flavio · sinistra'
  return {s,upper,lower,palm}
 })
 const up=new T.Vector3(0,1,0),axis=new T.Vector3()
 const shoulder=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3()
 function sleeve(mesh:T.Mesh,a:T.Vector3,b:T.Vector3,width:number){
  axis.subVectors(b,a)
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.set(width,axis.length(),width)
  mesh.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 const gaze=new T.Vector3(),inverse=new T.Quaternion()
 return (cue:TheatreCue|undefined,age:number,voice:number,timbre:number,lens?:T.Vector3)=>{
  root.visible=cue?.speaker==='flavio'
  if(!root.visible||!cue)return
  const t=reduced?0:age-cue.start,calling=cue.phase==='alarm',pleading=cue.phase==='incident'
  const u=t/(cue.voiceEnd-cue.start)
  const gesture=ease(u,.01,.11)*(1-ease(u,calling?.18:.71,calling?.31:.96))
  const direction=calling?-.12:pleading?.17:-.05
  const blink=reduced?1:ease(Math.abs(sin(t*cue.pace*.94+.62)),0,.091)
  face.position.set(0,flavioMark.y+.004*sin(t*2.7),.018+.016*gesture)
  face.rotation.set(-.065+.027*sin(t*3.1)+(reduced?0:.044*voice),direction+.055*sin(t*1.52),.029*sin(t*2.39),'YXZ')
  if(lens){
   // Follow the moving lens in head space, even after a screen rotation.
   gaze.copy(lens).sub(root.position).applyQuaternion(inverse.copy(root.quaternion).invert())
   gaze.sub(face.position).applyQuaternion(inverse.copy(face.quaternion).invert())
   gaze.y+=.009;gaze.z-=.093;gaze.setLength(.012)
  }
  perform(t,voice,blink,calling,pleading,reduced,timbre,lens?gaze:undefined)
  for(const {s,upper,lower,palm} of sides){
   // Stagger the appeal by one breath. The nearer hand comes in towards
   // the lapel before the other opens to the stalls. Both bones keep their
   // lengths while the wrist supinates and clears the sleeve.
   const reach=u-(s>0?.127:0)
   const offer=ease(reach,.025,.165)*(1-ease(reach,.65,.855))
   const lift=pleading?offer*(1-.12*ease(reach,.2,.34)+.12*ease(reach,.41,.53)):
    calling?gesture*(s<0?1:.18):gesture*.45
   const pitch=.15+lift*(s<0?.77:.71),bend=.23+lift*2.7
   shoulder.set(s*.188,1.427,0)
   elbow.set(s*.075,-.3*cos(pitch),.3*sin(pitch)).add(shoulder)
   wrist.set(-s*.13*lift,-.265*cos(bend),.265*sin(bend)).setLength(.27).add(elbow)
   sleeve(upper,shoulder,elbow,.072);sleeve(lower,elbow,wrist,.064)
   palm.rotation.set(PI/2-bend-lift*.17-.95*sin(PI*lift),-s*(.12+.26*lift),-s*(.13+.18*lift),'YXZ')
   palm.position.copy(wrist)
   palm.morphTargetInfluences![0]=1-ease(lift,.4,.98)
  }
 }
}
export function theatrePlayers(scene:T.Scene,high:boolean,reduced=false){
 const stage=new T.Group(),cast=new T.Group()
 stage.name='Orchestra · D A E F';cast.name='Interpreti'
 scene.add(stage);stage.add(cast)
 const flavio=theatreFlavio(stage,high,reduced)
 const satin=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
 const polished=new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.22})
 const warm=new T.MeshStandardMaterial({roughness:.59})
 const tint=new T.Color(),local=new T.Object3D(),basis=new T.Matrix4()
 const dynamic:T.InstancedMesh[]=[]
 const bounds=new T.Sphere(new T.Vector3(0,2.4,-17.4),8.9)
 let recolor=true
 function batch(name:string,geometry:T.BufferGeometry,count:number,parent=cast,material:T.Material=satin,animated=true){
  const b=new T.InstancedMesh(geometry,material,count)
  b.count=0;b.name=name;parent.add(b)
  if(animated){
   dynamic.push(b);b.instanceMatrix.setUsage(T.DynamicDrawUsage)
   // Keep moving bows and faces inside one conservative, cullable pit volume.
   b.boundingSphere=bounds.clone()
  }
  return b
 }
 function put(mesh:T.InstancedMesh,matrix:T.Matrix4,color?:number){
  const id=mesh.count++
  mesh.setMatrixAt(id,matrix)
  if(recolor&&color!==undefined)mesh.setColorAt(id,tint.setHex(color))
 }
 function place(mesh:T.InstancedMesh,space:T.Matrix4,x:number,y:number,z:number,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,color?:number){
  local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(sx,sy,sz);local.updateMatrix()
  basis.multiplyMatrices(space,local.matrix)
  put(mesh,basis,color)
 }
 const players:{role:Role;space:T.Matrix4;style:number;lift:number;index:number;phase:number}[]=[]
 function seat(role:Role,x:number,z:number,yaw:number,step=0){
  const index=players.length
  players.push({role,index,space:at(x,pit+step,z,yaw),style:index%6,lift:role==='maestro'||role==='bass'||role==='drum'?.461:0,phase:(index*2.39)%tau})
 }
 seat('cello',2.05,-14.8,-.4)
 seat('violin',-1.29,-14.94,.37)
 seat('maestro',0,-14.35,PI,.162)
 seat('piano',-4.96,-14.63,PI/2)
 seat('violin',-6.3,-14.98,.56)
 for(let i=0;i<3;i++)seat('cello',3.42+i*1.35,-14.99,-.48)
 const tiers=new Plate()
 for(let row=0;row<4;row++){
  const y=row*.175,z=-16.31-row*1.302
  if(row){
   // The staggered desks reach 0.88 m forward. Leave the chair feet of
   // the next row clear of the fascia and extend the last tread backstage.
   const front=z+.914,depth=row===3?1.54:1.302
   tiers.box(0,y/2,front-depth/2,14.18,y,depth,0x62392b)
   tiers.box(0,y-.027,front,14.18,.05,.012,0x40241d)
   tiers.box(0,y-.012,front+.006,14.18,.006,.003,0xb47c43)
  }
  for(let j=0;j<=10;j++){
   const x=(j-5)*1.26
   const role:Role=row<2?(x<2?'violin':x>5?'bass':'cello'):
    row===2?(j<4?'flute':j<8?'reed':'horn'):
    (j<2||j>8?'drum':'horn')
   seat(role,x,z-.078*cos(j*PI),-x*.064,y)
  }
 }
 const risers=new T.Mesh(carved(tiers),satin)
 risers.position.y=pit;stage.add(risers)
 const n=players.length
 const chairs=batch('Sedie',chair(),n,stage,satin,false)
 const desks=batch('Leggii',stand(high),n,stage,standFinish(high),false)
 const legs=[false,true].map(a=>batch('Pantaloni e scarpe',lower(a),n*2,cast,satin,false))
 const lowStrings=players.filter(p=>p.role==='bass'||p.role==='cello')
 const pins=batch('Puntali',new T.CylinderGeometry(.006,.006,1,6),lowStrings.length*8,stage,warm,false)
 const alloy=windFinish(),skinY=drumScale*headHeight
 const percussion=batch('Timpani',wind('drum',high),4,stage,alloy,false)
 for(const p of players){
  const {space,role,lift,index}=p
  if(!lift)put(chairs,space)
  if(role==='drum')place(percussion,space,0,0,.494,0,0,0,1,drumScale,1)
  else if(role!=='piano'&&index>1&&index%2===0){
   const x=role==='maestro'?0:.349,z=role==='maestro'?.313:.626
   place(desks,space,x,0,z,0,Math.atan2(x,z))
  }
  if(role==='cello'||role==='bass'){
   const height=lift?.562:.219
   place(pins,space,0,height/2,lift?.314:.418,0,0,0,1,height,1,0x88868b)
  }
 }
 // Use one existing batch for all contacts. Put permanent objects first so
 // an empty-house tour can hide the performers by changing the count alone.
 const fixtures=desks.count*(1+tripod.length)+percussion.count*(1+kettleFeet.length)+pins.count+pianoFeet.length+2
 const seats=batch('Ombra di contatto',new T.PlaneGeometry(1,1).rotateX(-PI/2),n*3+fixtures+receivers,stage,contact(scene),false)
 const footprint=new T.Matrix4()
 function shade(space:T.Matrix4,x:number,z:number,width:number,depth=width){
  place(seats,space,x,.004,z,0,0,0,width,1,depth)
 }
 for(let i=0;i<desks.count;i++){
  desks.getMatrixAt(i,footprint)
  shade(footprint,0,0,.205)
  for(const [x,z] of tripod)shade(footprint,x,z,.088)
 }
 for(let i=0;i<percussion.count;i++){
  percussion.getMatrixAt(i,footprint)
  shade(footprint,0,0,.82,.657)
  for(const [x,z] of kettleFeet)shade(footprint,x,z,.11)
 }
 const ferrule=new T.Vector3()
 for(let i=0;i<pins.count;i++){
  pins.getMatrixAt(i,footprint)
  footprint.makeTranslation(ferrule.set(0,-.5,0).applyMatrix4(footprint))
  shade(footprint,0,0,.111)
 }
 const casework=at(pianoX,pit,pianoZ)
 shade(casework,.495,0,1.48,1.82);shade(casework,1.65,-.205,2.38,1.22)
 for(const [x,z] of pianoFeet)shade(casework,x,z,.32)
 for(const {space,lift} of players)if(!lift)shade(space,0,.07,1.04,1.1)
 stageShadows(seats,cast,high,players,desks,percussion,casework)
 // In an empty-house tour the low strings lean on a padded rack. Reuse
 // the endpin cylinders. Leave every rack outside the concert draw range.
 const bare=pins.count,stowed=new Map<number,{body:T.Matrix4;hook:T.Vector3}>()
 for(const {space,index,lift} of lowStrings){
  const scale=lift?1.46:1,z=lift?.314:.418,pin=lift?.562:.219
  const angle=-.08,depth=.065*scale+.015
  const y=pin-.008+.37*scale*cos(angle),cz=z+.37*scale*sin(angle)
  const support=cz-depth*cos(angle),bar=y+depth*sin(angle)
  const x=-.295*scale,h=Math.max(.82,bar+.173)
  const body=new T.Matrix4().makeRotationX(angle).setPosition(0,y,cz).premultiply(space)
  body.scale(new T.Vector3(scale,scale,scale))
  const hook=new T.Vector3(x+.035,h+.048,support-.0068)
  stowed.set(index,{body,hook})
  const r=lift?.222:.166
  place(pins,space,0,.009,z,0,0,0,r/.006,.018,r/.006,ink)
  place(pins,space,0,bar/2,support,0,0,0,2,bar,2,ink)
  place(pins,space,x*.5,bar,support,0,0,PI/2,1.3,-x,1.3,ink)
  place(pins,space,0,bar,support,0,0,PI/2,2.5,.176*scale,2.5,0x453531)
  place(pins,space,x,(bar+h)/2,support,0,0,0,1.4,h-bar,1.4,ink)
  place(pins,space,x+.023,h,support,0,0,PI/2,.67,.046,.67,brass)
  place(pins,space,x+.046,h+.005,support,0,0,0,.65,.017,.65,brass)
 }
 const racks=pins.count
 // Fit the static bounds with all hooks extended before a concert can
 // cache a smaller sphere for just the twelve exposed endpins.
 pins.computeBoundingSphere()
 const empty=seats.count
 for(const {space,lift} of players)if(lift)shade(space,0,.02,.72,.68)
 for(const {space,lift,role} of players)for(const s of [-1,1]){
  // The cello tilts towards +X about its endpin. Open the corresponding
  // knee further so both kneecaps rest against the ribs of the lower bout.
  const cradle=(s<0?-.395:.563)+(high?0:s*.013)
  const yaw=lift?s*.153:role==='cello'?cradle:s*.23
  const x=s*(lift?.108:.091),z=lift?s*.046:0,r=lift?.02:.407
  place(legs[Number(!!lift)],space,x,0,z,0,yaw)
  place(seats,space,x+r*sin(yaw),.009,z+r*cos(yaw),0,yaw,0,.26,1,.48)
 }
 const occupied=seats.count
 podium(stage,polished)
 const keyShadows=new T.Vector2(2,2)
 const piano=grand(stage,high,keyShadows)
 const shells=batch('Vestiti di scena',concertCoat(high),n)
 const tailcoat=batch('Frac',tails(high),1)
 const wand=batch('Direzione · presa',baton(high,skins[2]),1)
 const conduct=conductingFrame()
 const silk=batch('Primo violino · seta',soloJacket(high),1)
 const faces=skins.map((tone,i)=>batch('Ritratti · '+(i+1),deskHead(i,tone,hair[i],high),Math.ceil(n/6)))
 // These four portraits are the only faces seen close up. Keep all other
 // chairs instanced in six groups, and leave the audience geometry untouched.
 const portraits=new Map<number,T.InstancedMesh>()
 for(const [index,name] of [[0,'Primo violoncello'],[1,'Primo violino'],[2,'Direttore'],[5,'Secondo violoncello']] as const){
  portraits.set(index,batch(name,index===1?readerHead(high,true):stagePortrait(index,high),1,cast,index===1?portraitSkin():satin))
 }
 const eyes=batch('Sguardi',farGaze(),n)
 const articulate=speakingFace(portraits.get(1)!)
 const soloEyes=portraitEyes(high)
 soloEyes.mesh.name='Primo violino · sguardo'
 soloEyes.mesh.matrixAutoUpdate=false
 cast.add(soloEyes.mesh)
 const pupils=batch('Iridi',iris(high),portraits.size*2,cast,cornea())
 const lids=batch('Palpebre',lashes(high),portraits.size*2)
 // The first violin has sculpted lips. For the other desks the back of
 // the lip is buried in the face. Keep only the forward half of the sphere.
 const mouths=batch('Labiale',new T.SphereGeometry(1,3,4,0,PI),n-1,cast,warm)
 // The front of a six-sided equator is a chord, not the unit radius.
 const lipPlane=.095+.006*cos(PI/6)
 const hands=batch('Mani',distantHand(),n*2)
 const fingers=[-1,1].map(s=>batch('Diteggiatura',hand(s,true,true),5))
 // The first two violin chairs also use the articulated grips. Rotate
 // them in the neck frame rather than mirroring instanced normals.
 const gripDesks=players.filter(({role,index})=>role==='cello'||role==='violin'&&index<5)
 const closeStrings=gripDesks.length
 const frogs=batch('Violoncello · presa',bowHand(high),closeStrings)
 const bowWrist=wristPose(frogs),toGrip=new T.Matrix4(),toSeat=new T.Matrix4()
 // One fixed shape per desk. Keep both hands in the same draw call and
 // upload the shape selection once, even across the empty-house tour.
 const neck=neckGrip(high,false),treble=neckGrip(high,true)
 neck.morphAttributes.position=[treble.getAttribute('position')]
 neck.morphAttributes.normal=[treble.getAttribute('normal')]
 const grips=batch('Violoncello · pollice',neck,closeStrings)
 const gripShape=new T.Mesh(neck,satin)
 grips.count=closeStrings
 gripDesks.forEach(({role},i)=>{
  gripShape.morphTargetInfluences![0]=Number(role==='violin')
  grips.setMorphAt(i,gripShape)
 })
 grips.morphTexture!.needsUpdate=true
 grips.count=0
 const stops=batch('Violoncello · dita',stoppingFinger(high),4*closeStrings)
 const cloth=batch('Maniche',sleeveShape(false,high,true),n*2)
 const cuffs=batch('Polsini',sleeveShape(true,high,true),n*2)
 const strings=batch('Archi',bowed(high),n,stage,polished)
 const principal=batch('Archi · tavola armonica',bowed(high,true),2,stage,polished)
 const courses=batch('Archi · corde',new T.CylinderGeometry(wireRadius,wireRadius,1,high?5:3,1,true),16,stage,warm)
 const bows=batch('Archetti',horsehair(high),n,stage,polished)
 const winds={
  flute:batch('Flauti',wind('flute',high),4,stage,alloy),
  reed:batch('Oboi',wind('reed',high),4,stage,alloy),
  horn:batch('Ottoni',wind('horn',high),12,stage,alloy)
 }
 const sticks=batch('Bacchette',new T.CylinderGeometry(.005,.009,1,7),9,stage,warm)
 const felt=batch('Feltri',new T.SphereGeometry(feltRadius,7,5),8,stage,warm)
 const up=new T.Vector3(0,1,0),axis=new T.Vector3(),elbow=new T.Vector3(),bend=new T.Vector3()
 const shoulder=new T.Vector3(),wrist=new T.Vector3(),tip=new T.Vector3()
 const pivot=new T.Matrix4(),torso=new T.Matrix4(),pose=new T.Euler(0,0,0,'YXZ')
 const headSpace=new T.Matrix4(),mount=new T.Matrix4(),frogSpace=new T.Matrix4()
 const flex=new T.Matrix4()
 const endPin=new T.Vector3(),chin=new T.Vector3(),lean=new T.Euler(0,0,0,'YXZ')
 // Each close-up string runs bridge–finger–nut, in the instrument's
 // coordinates. Keep the instance order fixed for tinting and scrub seeks.
 function wire(x0:number,y0:number,z0:number,x1:number,y1:number,z1:number,tone:number){
  axis.set(x1-x0,y1-y0,z1-z0)
  local.position.set((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5)
  local.scale.set(1,axis.length(),1)
  local.quaternion.setFromUnitVectors(up,axis.normalize());local.updateMatrix()
  put(courses,basis.multiplyMatrices(mount,local.matrix),tone)
 }
 function stringsAt(y:number,s:number,down:number){
  for(const key of stringsAcross){
   const x=stringX(y,key),z=stringZ(y,key)-(Math.abs(s-key)<.01?down:0)
   const tone=key>0?0xeed3a6:0xffefd8
   wire(.0245*key,-.064,stringZ(-.064,key),x,y,z,tone)
   wire(x,y,z,.0245*.69*key,.614,.098,tone)
  }
 }
 function bone(mesh:T.InstancedMesh,space:T.Matrix4,a:T.Vector3,b:T.Vector3,r:number,color?:number){
  axis.subVectors(b,a)
  local.position.lerpVectors(a,b,.5);local.scale.set(r,axis.length()+.003,r)
  local.quaternion.setFromUnitVectors(up,axis.normalize());local.updateMatrix()
  put(mesh,basis.multiplyMatrices(space,local.matrix),color)
 }
 // Solve each pair of rigid arm bones backwards from the key, bow frog or baton.
 function bendArm(s:number){
  axis.subVectors(wrist,shoulder)
  const reach=axis.length()
  axis.normalize();bend.set(s*.43,-1,-.16)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  elbow.lerpVectors(shoulder,wrist,.495).addScaledVector(bend,Math.sqrt(Math.max(.001,.309**2-.25*reach**2)))
 }
 function sleeves(space:T.Matrix4,s:number,y:number,z:number,lead:boolean,keyboard=false){
  shoulder.set(s*.192,y,z)
  if(lead)shoulder.applyMatrix4(pivot)
  bendArm(s)
  bone(cloth,space,shoulder,elbow,.072)
  // The keyboard target is the palm centre. Stop the shirt at the heel
  // without moving the fingertips off the hinged keys.
  bone(cuffs,space,elbow,keyboard?tip.lerpVectors(wrist,elbow,.106):wrist,.064)
 }
 function arm(space:T.Matrix4,s:number,y:number,z:number,skin:number,palm:number,near:boolean,turn=0,gripped=false,lead=false){
  sleeves(space,s,y,z,lead)
  if(!gripped)place(near?fingers[s<0?0:1]:hands,space,wrist.x,wrist.y,wrist.z,palm,turn,s*.087+(!near&&s<0?PI:0),1,1,1,skin)
 }
 let previousCast:boolean|undefined
 return (seconds:number,phase:string,age:number,visible:boolean,cue?:TheatreCue,voice=0,view?:T.Frustum,timbre=0,lens?:T.Vector3)=>{
  flavio(cue,age,voice,timbre,lens)
  cast.visible=visible
  if(!visible)keyShadows.set(2,2)
  seats.count=visible?occupied:empty
  pins.count=visible?bare:racks
  const returning=phase==='resolve'
  const alarm=phase==='alarm',playing=phase==='concert'||returning&&age>=codaStart
  const frozen=phase==='stand'||phase==='centre'||alarm
  const beat=phase==='concert'?clamp(seconds/quarter,0,19.999):returning?20+clamp((age-codaStart)/quarter,0,4.999):frozen?19.999:0
  const time=phase==='concert'?seconds:age
  const hit=beat%1
  const press=playing?(beat>=19&&beat<20||beat>=24?1:1-ease(hit,.38,.72)):0
  const show=phase==='concert'?ease(seconds,lidCue,14.37):frozen?1:0
  piano(beat,press,show,reduced?0:time,alarm&&age>=37.5)
  // All animated instances use the same world-space pit volume. Their
  // poses are absolute, so no simulation step is needed while out of view.
  if(view&&!view.intersectsSphere(bounds))return
  // Only an empty-house tour changes the player order or instrument tints.
  if(previousCast===false&&!visible)return
  recolor=previousCast!==visible
  previousCast=visible
  const movement=reduced?.26:1
  const answering=cue?.speaker==='violinist'
  const reply=answering?clamp(voice,0,1):0
  const lowered=returning?1-ease(age,codaStart+.24,codaStart+1.32):
   Number(phase==='incident'||phase==='montage'||phase==='search'||phase==='lost')
  for(const mesh of dynamic)mesh.count=0
  for(const p of players){
   const {role,index,space,style,lift}=p
   const lead=role==='maestro',keys=role==='piano',drum=role==='drum'
   const low=role==='cello'||role==='bass',bow=low||role==='violin'
   if(!visible){
    // Small instruments rest on their seats. Hang the large bows by
    // the frog and let the mallets sit on the drum skins.
    if(low){
     const {body,hook}=stowed.get(index)!
     mount.copy(body)
     if(index===0)stringsAt(.5,0,0)
     put(index===0?principal:strings,body)
     place(bows,space,hook.x,hook.y,hook.z,0,0,-PI/2)
     continue
    }
    if(role==='violin'){
     place(strings,space,0,.499,.038,-PI/2,PI-.58,0,.466,.466,.466)
     place(bows,space,-.208,.48,-.093,-PI/2,0,-.644)
     continue
    }
    if(role==='flute'||role==='reed'||role==='horn'){
     const horn=role==='horn'
     const rest=horn?.5913:role==='flute'?.485:high?.487:.4838
     place(winds[role],space,-.17,rest,-.145,horn?0:PI/2,.83)
     continue
    }
    if(drum)for(const s of [-1,1]){
     const tilt=Math.acos((feltRadius-.009)/stickLength)
     place(sticks,space,s*.1,skinY+(.009+feltRadius)*.5,.478,tilt,0,0,1,stickLength,1,brass)
     place(felt,space,s*.1,skinY+feltRadius,.478+stickLength*.5*sin(tilt),0,0,0,1,1,1,shirt)
    }
    if(lead){
     // Rest both ends of the tapered, seven-sided stick on the tray.
     const edge=sin(4*PI/7),tilt=Math.atan(.004*edge/batonLength)
     place(sticks,space,0,.760+.007*edge*cos(tilt),.214,0,0,PI/2+tilt,1,batonLength,1,shirt)
    }
   }
   const t=(lead&&frozen?15:time)+p.phase,wave=sin(t*1.62)*.006*movement
   const entry=keys||lead?0:low?4:role==='violin'?12:role==='horn'||drum?16:8
   const lag=p.phase*.014
   const start=returning?1-ease(age,codaStart+3.41,codaStart+4.4):ease(beat,entry-.34+lag,entry+lag)
   const delay=low?2.16:bow?1.13:.46
   const stop=alarm?ease(age,delay+lag,delay+.61+lag):0
   const release=role==='violin'?(alarm?stop:lowered):0
   const energy=playing?start:frozen&&!keys?1-stop:returning&&(bow||lead)?.24:0
   const pulse=sin((beat-lag)*PI)
   const raised=index===0?(phase==='seat'?ease(age,.33,1.75):phase==='concert'?1-ease(beat,3.47,4):phase==='resolve'?sin(PI*clamp(age/1.76,0,1)):0):0
   const glance=index===1?(alarm?-.99*ease(age,6,7.23)+1.37*ease(age,8.52,9.49)-1.17*ease(age,10.22,10.97)+.79*ease(age,13.43,14.4):
     phase==='incident'?.32*ease(age,26,28)-1.01*ease(age,30.74,31.78)+.43*ease(age,34.2,35.17):0):
     lead&&alarm?.86*ease(age,.46,1.08)-1.59*ease(age,4.76,6.11):0
   const words=index===1?reply:0
   const forward=wave+(keys?.059:bow?.017:.01)+pulse*.014*energy*movement
   const stretch=lead&&playing?.047*ease(beat,7.27,7.88)*(1-ease(beat,8,8.35)):0
   const h=lift+stretch
   const cello=role==='cello'
   const phrase=cello?sin((beat-lag)*PI*.5)*energy*movement:0
   const watch=cello?(1-ease(beat,3.8,4.7)+ease(beat,15.2,16.3))*(1-stop):0
   if(visible){
    if(lead){
     // Counterbalance the baton about a lumbar pivot. Keep the pelvis
     // over the podium and carry the shoulder sockets and head together.
     const drive=energy*movement
     pose.set(.052+.059*drive*cos((beat+.1)*tau),-.112*drive*sin(beat*PI*.5),.054*drive*sin((beat-.3)*PI*.5))
     pivot.makeRotationFromEuler(pose)
     tip.set(0,.588+h,forward)
     pivot.setPosition(bend.copy(tip).sub(shoulder.copy(tip).applyMatrix4(pivot)))
     torso.multiplyMatrices(space,pivot)
    }
    const body=lead?torso:space
    place(lead?tailcoat:index===1?silk:shells,body,0,h,forward,0,0,0,style%2?.94:1,1,1)
    const nod=.067+(keys?.212:0)+(pulse*.061*energy+(reduced?0:words*.051))*movement+(cello?.12*(1-watch)+.042*phrase:0)
    const turn=(bow&&!low?.16*energy:0)+sin(t*.72)*.045*movement+glance*(reduced?.57:1)+(cello?.14-.38*watch:0)
    const cant=cello?.06+.051*phrase:bow&&!low?-.062-.148*energy:0
    const portrait=portraits.get(index)
    if(index===1){
     // Keep the nape in the collar as she inclines towards the violin.
     const yaw=T.MathUtils.lerp(.49+.046*sin(t*.72)*movement,turn,release)
     const roll=T.MathUtils.lerp(-.09-.04*energy*movement,cant,release)
     pose.set(nod,yaw,roll)
     tip.set(0,.214,.013).applyEuler(pose)
     tip.y+=1.032+h;tip.z+=.02+forward
     chin.set(0,-.127,.064).applyEuler(pose).add(tip)
     place(portrait!,body,tip.x,tip.y,tip.z,nod,yaw,roll)
    }else place(portrait??faces[style],body,cello?-.019-.012*phrase:0,(cello?1.228:1.246)+h,.047+forward,nod,turn,cant)
    headSpace.copy(basis)
    const cycle=(t+p.phase)*.784+.29*sin(t*.61),blink=Math.abs(sin(cycle))
    const open=ease(blink,0,.074)
    if(index===1){
     // Look to the lid just before turning. On the second line the eyes
     // follow the two figures in the aisle. Use the cut clock for seeks.
     const shift=alarm?ease(age,10.05,10.16):ease(age,30.54,30.67)
     const fixation=answering?(alarm?.00153:.00108)*(1-2*shift):0
     const aperture=reduced?1:ease(blink,.014,sin(2*cycle)>0?.103:.061)
     const stress=answering?(alarm?.69:.37)+.19*words:0
     const round=reduced?0:clamp(timbre,-1,1)*ease(words,.025,.57)
     articulate(words,reduced?0:stress,1-aperture,round)
     soloEyes.mesh.matrix.copy(headSpace)
     soloEyes.mesh.matrixWorldNeedsUpdate=true
     soloEyes.mesh.visible=aperture>.001
     soloEyes.opening.value=aperture
     if(reduced)soloEyes.focus.set(0,0)
     else soloEyes.focus.set(.00122*glance+fixation+.00033*sin(t*1.84),-.00054+.00079*words)
    }else if(portrait){
     // The first desk watches the baton, then looks down at the strings.
     // A short fixation precedes the violinist's answer. The eyelid, not
     // the iris, traverses the cornea on the original blink envelope.
     const reading=cello?1-watch:lead?1:.7
     const glanceUp=words*.044+movement*.013*sin(t*3.1)
     const sweep=(cello?.092-.28*watch:lead?-.084*sin(t*1.1):.16*glance)+movement*.021*sin(t*1.84)
     const pitch=.057+.127*reading-glanceUp
     // Fix both pupils on one point in head space. A nearby string
     // requires more convergence than the conductor across the pit.
     const focus=lead?.82:.48+watch*(index===0?1.68:2.99)
     const depth=focus*cos(sweep),across=focus*sin(sweep)
     // Keep the original beat, with a quick fall, brief contact and
     // a slower reopening. Reduced motion retains the old envelope.
     const aperture=reduced?open:ease(blink,.014,sin(2*cycle)>0?.103:.061)
     for(const s of [-1,1]){
      const gaze=across-s*.034
      place(pupils,headSpace,s*.034,eyeY,eyeZ,Math.atan2(focus*Math.tan(pitch),Math.hypot(gaze,depth)),
       Math.atan2(gaze,depth),0,1,1,1,
       style===5?0x4c3021:style===0?0x625139:0x404a43)
      // The upper lid tracks the descending iris when reading the score.
      place(lids,headSpace,s*.034,eyeY,eyeZ,.476-(.815-.091*reading)*aperture-.035*words,s*.3,0,1,1,1,skins[style])
     }
    }else place(eyes,headSpace,.0004*sin(t)+.0009*glance,eyeY,.096,0,0,0,1,.07+.93*open,1)
    if(index!==1)place(mouths,headSpace,0,-.083,.095,0,0,0,.019,.0028,.006,0x5e2725)
   }
   if(bow){
    const size=low?(lift?1.46:1):violinScale
    const y=low?.579+1.05*lift:1.074-.178*release
    const yaw=low?-.08:.578+PI-.222*release
    const pitch=low?(lift?-.144:-.224):-1.543-.13*release
    if(cello){
     // Turn the shoulders of the instrument about the foot, clearing the
     // face behind its scroll without letting the endpin skate on stage.
     lean.set(-.303+.015*phrase,yaw+.046*phrase,-.223-.009*(index%3)+.018*phrase)
     endPin.set(0,.37,0).applyEuler(lean)
     place(index<2?principal:strings,space,endPin.x,.211+endPin.y,.418+endPin.z,lean.x,lean.y,lean.z)
    }else if(index===1){
     // Carry the bridge, bow and both hands with the soundbox. Fit the
     // chin to the bass side of the lower bout, clear of the tailpiece.
     lean.set(pitch,yaw,.012)
     tip.set(.095,-.351,.0747).multiplyScalar(size).applyEuler(lean)
     chin.sub(tip).lerp(bend.set(.117,y,.265),release)
     place(principal,space,chin.x,chin.y,chin.z,pitch,yaw,.012,size,size,size)
    }else place(strings,space,low?0:.117,y,low?.238:.19+.075*release,pitch,yaw,low?-.066:.012,size,size,size)
    mount.copy(basis)
    const bowBeat=bowPhase(beat,low)
    const strokeAngle=PI*((alarm?bowPhase(19.999,low)+age/quarter:bowBeat)-lag)
    const stroke=cos(strokeAngle)
    const rest=!low&&returning?1-ease(beat,21.64,22):0
    const travel=.298+.145*stroke*energy*(1-rest)*(reduced?.44:1)
    // Anticipate a string crossing by a small fraction of a beat. Set the
    // hair tangent to the bridge crown and keep it there through reversals.
    const line=low?undefined:trebleLines[index===1?0:index===4?1:index%3]
    const note=line?(beat>=20?5+bowBeat:bowBeat):beat>=20?11+bowBeat:bowBeat
    const next=Math.min(line?6:12,Math.floor(note+.5)),prev=Math.max(0,next-1)
    // Measure the preparation in beats. The sixteenth-note pickup needs
    // a larger fraction of its duration than a held note for the same shift.
    const marks=beat>=20?reprise:low?bassPhrases:treblePhrases
    const mark=beat>=20?next-(line?5:11):next
    const span=mark?clamp(.36/(marks[mark]-marks[mark-1]),.18,.48):.18
    const change=clamp((note-next+span)/(span+.005),0,1)
    const a=line?.[prev],b=line?.[next]
    const articulated=cello||!low&&index<5
    const handScale=1/size,side=low?1:-1
    const before=a?.course??course[prev],after=b?.course??course[next]
    const from=a?.finger??stopped[prev],to=b?.finger??stopped[next]
    // Release before travelling across a course. Land the new fingertip
    // after the shift, so a crossing cannot drag two strings together.
    const transfer=articulated&&(before!==after||from!==to)
    const move=transfer?ease(change,.16,.84):ease(change,0,1)
    const finger=change<.5?from:to
    const pressure=finger<0?0:transfer?ease(Math.abs(change-.5),.34,.5):1
    const string=lift?0:T.MathUtils.lerp(before,after,move)
    const vibrato=articulated?pressure*sin(PI*(note%1)):1
    const shift=T.MathUtils.lerp(a?.centre??stopY[prev],b?.centre??stopY[next],move)
      +.002*energy*movement*sin(time*33+p.phase)*(1-rest)*vibrato
    const point=finger<0?shift:shift+(1.5-finger)*.019*handScale
    const down=index<2?pressure*actionAt(point):0
    if(index<2)stringsAt(point,string,down)
    const slope=2*crown*string/spacing,roll=Math.atan(slope)
    const tilt=.046-raised*.68+energy*pulse*.039
    // The violin frog travels in the opposite direction. Reverse the
    // projected hair slope as well as the visible stick rotation.
    const into=crossingHeight(slope,low?tilt:-tilt,size,string,down/(point+.064))+raised*.08+rest*.054
    const frog=(low?-1:1)*travel/size
    const frogY=contactY-tilt*travel/size
    place(bows,mount,frog*cos(roll),frogY,into-frog*sin(roll),0,roll,low?Math.atan(tilt):PI-Math.atan(tilt),1/size,1/size,1/size)
    frogSpace.copy(basis)
    const neckZ=stringZ(shift),gripZ=neckBack(shift)+thumbReach
    if(articulated){
     // Roll the wrist about the stick at each reversal. The pivot stays
     // inside the grip and the sleeve follows the same heel of the palm.
     const rollHand=energy*movement*(1-rest)*(.14*sin(strokeAngle)+.045*stroke)
     flex.makeRotationX(rollHand)
     flex.setPosition(0,.019*flex.elements[6],.019*(1-flex.elements[5]))
     frogSpace.multiply(flex)
     put(frogs,frogSpace,skins[style])
     // Keep the thumb on the back of the maple neck during shifts and
     // vibrato. The violinist reaches from the other side of the neck.
     place(grips,mount,0,shift,gripZ,0,0,low?0:PI,handScale,handScale,1,skins[style])
     for(let i=0;i<4;i++){
      const y=shift+(1.5-i)*.019*handScale,x=stringX(y,string)
      const lift=(1-(finger===i?pressure:0))*(.01+.003*(i%2))
      const z=stringZ(y,string)+wireRadius-(finger===i?down:0)+lift*handScale
      place(stops,mount,x,y,z,0,side*lift/.064,low?0:PI,handScale-side*x/.064,handScale,handScale,skins[style])
     }
    }
    for(const s of [-1,1]){
     if(articulated&&s<0){
      // Estimate the forearm in bow coordinates before fitting the
      // flexible wrist. Solve again from the adjusted cuff in arm().
      toSeat.copy(space).invert().multiply(frogSpace)
      toGrip.copy(toSeat).invert()
      shoulder.set(-.192,.925+h,forward)
      wrist.set(...heel).applyMatrix4(toSeat)
      bendArm(s)
      axis.subVectors(wrist,elbow).transformDirection(toGrip)
      wrist.copy(bowWrist.aim(frogs.count-1,axis,low,flex.elements[6])).applyMatrix4(toSeat)
      arm(space,s,.925+h,forward,skins[style],.36,true,0,true)
      continue
     }else if(articulated){
      const [x,y,z]=low?bassWrist:trebleWrist
      wrist.set(side*x*handScale,shift+side*y*handScale,gripZ+z*handScale).applyMatrix4(mount)
     }else if(s<0)wrist.set(0,0,0).applyMatrix4(frogSpace)
     else if(!low)wrist.set(-.065,shift,neckZ-.078).applyMatrix4(mount)
     else wrist.set(.022,.49+energy*(.058*sin(bowBeat*1.74)+.005*sin(time*35)),.076).applyMatrix4(mount)
     const x=wrist.x-space.elements[12],z=wrist.z-space.elements[14]
     wrist.set(x*space.elements[0]+z*space.elements[2],wrist.y-space.elements[13],x*space.elements[8]+z*space.elements[10])
     arm(space,s,.925+h,forward,skins[style],s<0?.36:-.97,index<5,s<0?-.29:-.33,articulated)
    }
   }else if(role==='flute'||role==='reed'||role==='horn'){
    const flute=role==='flute',reed=role==='reed'
    // Arrive just before the attack, allowing for the desk's individual lag.
    // Resolve the mouthpiece in the animated head frame. A change of breath
    // pitches the far end of the instrument about the lip, not its midpoint.
    const seal=playing&&!returning?ease(beat,entry-.43+lag,entry-.09+lag):energy
    const breath=movement*seal*(.024*pulse+.017*sin(beat*PI*.5+p.phase))
    local.rotation.set((reed?2.69:.037)+breath,flute?-.225:breath,flute?-1.625+breath:0,'YXZ')
    local.scale.setScalar(1)
    tip.set(0,flute?fluteLip:0,flute?-lipDepth:reed?0:-mouthCup).applyQuaternion(local.quaternion)
    local.position.set(0,-.083-.227*(1-seal),lipPlane+.054*(1-seal)).sub(tip)
    local.updateMatrix();mount.multiplyMatrices(headSpace,local.matrix)
    put(winds[role],mount)
    for(const s of [-1,1]){
     // Carry the hands with the keywork. The trumpet's right palm sits on
     // its three piston caps while the left encloses their lower casings.
     if(flute)place(hands,mount,.034,s<0?.303:.523,-.014,0,0,s*PI/2,1,1,1,skins[style])
     else if(reed)place(hands,mount,s*(s<0?.039:.036),s<0?.358:.193,-.014,0,0,s*PI/2,1,1,1,skins[style])
     else if(s<0)place(hands,mount,-.009,-.061,.155,0,0,-PI/2,1,1,1,skins[style])
     else place(hands,mount,.026,buttons+.022,.155,0,0,0,1,1,1,skins[style])
     const x=basis.elements[12]-space.elements[12],z=basis.elements[14]-space.elements[14]
     wrist.set(x*space.elements[0]+z*space.elements[2],basis.elements[13]-space.elements[13],x*space.elements[8]+z*space.elements[10])
     arm(space,s,.925+h,forward,skins[style],0,false,0,true)
    }
   }else if(visible){
    for(const s of [-1,1]){
     if(lead){
      const anticipated=beat+.12,stroke=cos(anticipated*tau)
      const figure=sin(anticipated*PI/2),force=energy*(reduced?.45:1)
      const reach=force*(.121*(1-stroke)+.045*sin(anticipated*PI)+.061*figure)
      // Baton marks the ictus. The free hand shapes the phrase and cues the winds.
      if(s<0)wrist.set(-.27+force*(.141*figure-.047*sin(anticipated*PI)),1.365+reach,.316+.063*stroke)
      else wrist.set(.259+.094*force*cos(PI*beat/2),1.236+.14*force*(1-sin(beat*PI/4)),.33+.053*figure)
      if(s<0){
       tip.set(wrist.x+.127+.058*figure,wrist.y+.221+reach*.37-.091*stroke*force,wrist.z+.251)
       // Preserve the scored tip trajectory exactly. Take up its movement
       // at the wrist, never by stretching the conductor's baton or fingers.
       axis.subVectors(tip,wrist).normalize()
       wrist.copy(tip).addScaledVector(axis,-batonLength)
      }
      arm(space,s,.925+h,forward,skins[style],-.62-force*.34*figure,true,-.41+.22*force*stroke,s<0,true)
      if(s<0)put(wand,basis.multiplyMatrices(space,conduct(tip,wrist,elbow)))
      continue
     }else if(keys){
      const note=pianoNote(beat),next=pianoNote(Math.min(returning?24:19,Math.floor(beat)+1))
      const strike=s===(note<55?1:-1),prepare=s===(next<55?1:-1)
      // The free hand stays in its own register. Release the key before
      // crossing over to the next one, then settle onto the index pad.
      const rest=s>0?50:60
      const x=-noteZ(strike?note:rest),target=-noteZ(prepare?next:rest)
      const engage=playing?Math.max(strike?Math.max(press,1-ease(hit,.72,.865)):0,prepare?ease(hit,.865,1):0):0
      const lift=(1-engage)*movement
      // The rolled hand's pad is 6.9 mm inward and 70.4 mm below the wrist.
      // This point, forward of the sharps, travels 6.3 mm on the hinged ivory.
      wrist.set(x+(target-x)*ease(hit,.72,.965)+s*.0069,.82142+.014*lift-(strike?.0063*press:0),.455)
      const side=s<0?0:1
      keyShadows.setComponent(side,-wrist.x)
      sleeves(space,s,.925+h,forward,false,true)
      place(fingers[side],space,wrist.x,wrist.y,wrist.z,.27,-s*.13,s*(.6-.37*lift),1,1,1,skins[style])
      continue
     }else if(drum){
      const distance=beat-(returning?22:s<0?16:18.5)
      const active=playing&&(!returning||s<0)
      const strike=active?ease(distance,-.22,0)*(1-ease(distance,0,.25)):0
      const bounce=active?ease(distance,-.64,-.25)*(1-ease(distance,-.25,0)):0
      const stroke=.139*(1-strike)+.167*bounce*movement
      // A rigid shaft runs through the grip, with 286 mm ahead of the hand.
      // Keep the entire preparation above the skin and land on the pulse.
      wrist.set(s*.21,1.212+stroke*.49,.29)
      tip.set(s*.147,skinY+feltRadius+stroke,0)
      tip.z=wrist.z+Math.sqrt(.286**2-(tip.x-wrist.x)**2-(tip.y-wrist.y)**2)
      axis.subVectors(tip,wrist).normalize()
      local.position.copy(tip).addScaledVector(axis,-stickLength*.5);local.scale.set(1,stickLength,1)
      local.quaternion.setFromUnitVectors(up,axis);local.updateMatrix()
      put(sticks,basis.multiplyMatrices(space,local.matrix),brass)
      place(felt,space,tip.x,tip.y,tip.z,0,0,0,1,1,1,shirt)
      arm(space,s,.925+h,forward,skins[style],Math.asin(-axis.y),false,Math.atan2(axis.x,axis.z))
      continue
     }
    }
   }
  }
  bowWrist.commit()
  for(const mesh of dynamic){
   mesh.instanceMatrix.needsUpdate=true
   if(recolor&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
}
