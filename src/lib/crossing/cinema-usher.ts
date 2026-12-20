import * as T from 'three'
import {V,pivot,tau,studio,ink,noir,velvet,wine,brass,edge,bone,lip,coal,smoke} from './cinema-sculpt'
import {usherForms} from './cinema-usher-forms'
import type {DuelFrame} from './cinema-duel'
import type {World} from './api'
const {cos,sin,abs,PI}=Math
const smooth=T.MathUtils.smoothstep
type Art=ReturnType<typeof studio>
type Prefs=Pick<World,'mild'|'reduced'>

// A torn restraint on one cheek. The last link has been wrenched open.
function restraint(head:T.Group,metal:ReturnType<Art['layer']>,art:Art,high:boolean){
 const iron=0x66504a,rust=0xa66539
 metal.sweep(iron,.046,[[-.323,.216,.269],[-.356,.084,.331],[-.31,-.033,.394],[-.233,-.115,.497]],.79)
 metal.sweep(brass,.011,[[-.338,.211,.307],[-.37,.084,.369],[-.317,-.035,.432],[-.249,-.117,.526]],.7)
 metal.sweep(iron,.043,[[-.324,.038,.373],[-.387,-.044,.349],[-.456,-.066,.311]],.92,5)
 const link=(open=false)=>new T.TorusGeometry(.046,.012,high?5:4,high?12:8,open?PI*1.52:tau)
 metal.append(link().translate(-.453,-.071,.33),rust)
 for(const [x,y,z] of [[-.35,.141,.363],[-.32,-.027,.426],[-.247,-.109,.516]]){
  metal.append(new T.CylinderGeometry(.022,.025,.023,6).rotateX(PI/2).translate(x,y,z),edge)
 }
 const chain=pivot(head,-.453,-.112,.33),links=art.layer(chain,'wet')
 for(let i=0;i<7;i++){
  const end=i===6
  links.append(link(end).rotateZ(end?-1.03:0).scale(1,1.53,1)
   .rotateY(i%2?-.4:1.17).translate(0,-.055-i*.11,0),end?edge:i%2?brass:rust)
 }
 links.finish()
 return chain
}

// In the jaw bisector's frame the two attachment points have equal depth
// and opposite height. The web stretches between them even at full gape.
function throat(mandible:T.Group,art:Art){
 const web=pivot(mandible),tissue=art.layer(web,'wet')
 tissue.loft(0x160410,[[-.229,.171,.05,.22],[0,.205,.117,.125],[.229,.171,.05,.22]],.64,12)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const z=.224+i*.043,x=s*(.192-.009*i)
   tissue.sweep(i===0?0x74162b:i===1?0xae3840:0xc78766,.032-i*.012,
    [[x,z,z],[x*.97,z*.53,z-.016],[x*.91,-.028,z-.031],[x,-z,z]],.81,5,5)
  }
 }
 tissue.finish()
 return web
}

function visage(neck:T.Group,art:Art,high:boolean){
 const {layer,pelage}=art
 const head=pivot(neck),mandible=pivot(head,0,-.135,.19)
 const cranium=layer(head),mouth=layer(mandible,'wet'),maxilla=layer(head,'wet')
 const gore=pivot(mandible),blood=layer(gore,'wet')
 const stare=pivot(head,0,.084,.433),eyes=layer(stare,'lit')
 const ears:T.Group[]=[]
 const chain=restraint(head,maxilla,art,high),web=throat(mandible,art)
 cranium.loft(coal,[[-.36,.06,.12,0],[-.26,.24,.31,.06],[-.09,.34,.36,.069],[.08,.375,.36,.054],[.28,.306,.283,.025],[.37,.19,.206,.014],[.4,.001,.005,0]])
 pelage(head,[0,.02,0],[.369,.333,.352],high?5100:1900,.134,-.78,true)
 for(const s of [-1,1]){
  const ear=pivot(head,s*.324,.201,-.027)
  ears.push(ear)
  const pinna=layer(ear)
  ear.rotation.z=-s*.684;ear.scale.set(1.13,1.52,1.06)
  pinna.loft(coal,[[-.08,.128,.09,0],[.06,.144,.084,-.01],[.23,.094,.053,-.017],[.37,.033,.031,-.04],[.473,.002,.003,-.069]])
  pinna.loft(lip,[[.04,.005,.006,.094],[.09,.078,.016,.076],[.26,.044,.014,.032],[.394,.001,.001,-.017]])
  pinna.sweep(smoke,.022,[[-s*.089,.062,.059],[-s*.064,.208,.056],[.001,.405,-.034]],.22)
  pinna.finish()
  pelage(ear,[0,.06,0],[.111,.136,.081],high?283:94,.068,.216,true)
  cranium.mass(ink,s*.305,-.035,.112,.156,.246,.235,s*.27)
  pelage(head,[s*.316,-.035,.139],[.13,.221,.183],high?2300:650,.247,-.93)
  pelage(head,[s*.312,-.193,.065],[.104,.126,.118],high?1150:370,.26,-1.2)
  // Blunt ridges frame recessed, oblique sockets.
  cranium.mass(noir,s*.183,.094,.368,.161,.102,.069,s*.25)
  for(let j=0;j<4;j++){
   cranium.sweep(noir,.024-j*.002,[[s*(.146+j*.026),.089,.396],[s*(.169+j*.021),.022,.436],[s*(.21+j*.024),-.07+.011*j,.378],[s*(.32+j*.02),-.18+.022*j,.298]],.012)
  }
  cranium.sweep(smoke,.079,[[s*.048,.122,.403],[s*.158,.177,.405],[s*.297,.216,.31],[s*.401,.19,.119]],.33)
  cranium.sweep(coal,.045,[[s*.046,.107,.416],[s*.147,.134,.429],[s*.245,.178,.382],[s*.351,.154,.219]],.69)
  cranium.sweep(smoke,.044,[[s*.086,.047,.416],[s*.19,.017,.399],[s*.294,.06,.338],[s*.324,.097,.268]],.82)
  eyes.mass(0x1e7652,s*.178,0,0,.099,.048,.024,s*.31)
  eyes.mass(0x7dff9d,s*.165,0,.014,.068,.041,.018,s*.29)
  eyes.mass(0xdfffb6,s*.155,0,.028,.033,.039,.01)
  eyes.mass(0x030907,s*.155,0,.037,.009,.041,.005)
  eyes.mass(0xffffff,s*.155+.009,.016,.042,.008,.008,.003)
  for(let i=0;i<5;i++){
   const k=i*.027
   cranium.sweep(i%2?ink:smoke,.023,[[s*.12,.008-k,.424],[s*.234,-.025-k,.405],[s*(.409+i*.023),.042-k,.273]],.02)
  }
  for(let i=0;i<4;i++){
   const x=.025*i
   cranium.sweep(ink,.008,[[s*(.054+x),.039,.475],[s*(.078+x),.052,.499],[s*(.113+x),.037,.51]],.14)
  }
  cranium.mass(smoke,s*.107,-.108,.551,.131,.086,.209,s*.17,.024)
  pelage(head,[s*.113,-.097,.558],[.126,.077,.198],high?1270:359,.031,-.34)
  pelage(head,[s*.216,.176,.349],[.124,.045,.054],high?612:170,.059,.06)
  pelage(head,[s*.23,-.018,.315],[.107,.046,.078],high?563:170,.056,-.8)
  for(let i=0;i<4;i++){
   for(let j=0;j<3;j++){
    cranium.append(new T.OctahedronGeometry(.007).translate(s*(.092+.021*i),-.063-.017*j-.008*(i%2),.759-.01*i-.007*j),coal)
   }
  }
  maxilla.mass(noir,s*.061,-.019,.743,.042,.034,.031)
  maxilla.mass(0x050408,s*.065,-.028,.769,.024,.021,.014)
  maxilla.sweep(noir,.032,[[s*.003,-.146,.741],[s*.154,-.167,.699],[s*.226,-.151,.516],[s*.256,-.154,.327]],.84)
  for(let i=0;i<6;i++){
   const z=.681-.058*i,x=.151+.014*i,r=i===1?.042:.024
   const tip=i===1?(s<0?-.403:-.364):-.256-.027*cos(i*2+s)
   maxilla.sweep(bone,r,[[x*s,-.166,z],[s*(x+.009),i===1?-.283:-.203,z+.004],[s*(x-.018),tip,z-.041]],.03)
   mouth.sweep(0xdac597,r*.76,[[x*s,-.138,z-.186],[s*x,-.094,z-.165],[s*(x-.016),i===0?.016:-.056,z-.176]],.04)
  }
  for(let i=0;i<8;i++){
   const t=i/8
   cranium.sweep(0x997660,.0025,[[s*.166,-.077-t*.046,.649-t*.098],[s*.261,-.089-t*.073,.689-t*.113],[s*(.329+t*.155),-.112-t*.13,.712-t*.238]],.07,5,3)
  }
  blood.sweep(0x750d18,.014,[[s*.122,-.148,.457],[s*.118,-.208,.49],[s*.132,-.29,.468],[s*.13,-.332,.482]],.19)
  blood.mass(0x960819,s*.13,-.337,.482,.011,.021,.012)
 }
 cranium.mass(coal,0,-.022,.432,.158,.135,.265,0,.19)
 for(let j=0;j<3;j++){
  const x=.192+j*.039
  cranium.sweep(lip,.013,[[x-.05,.254,.334-j*.014],[x-.03,.184,.441-j*.018],[x,.142,.456-j*.027],[x+.038,.115,.39-j*.018]],.11)
 }
 maxilla.mass(noir,0,-.024,.717,.123,.082,.062)
 pelage(head,[0,-.004,.473],[.104,.097,.167],high?1050:311,.041,.12)
 maxilla.sweep(ink,.006,[[-.093,.008,.743],[0,.045,.761],[.09,.009,.743]],.4)
 maxilla.mass(lip,0,-.137,.516,.22,.062,.249)
 maxilla.mass(0x100710,0,-.213,.311,.237,.179,.172)
 mouth.mass(coal,0,-.172,.237,.213,.093,.279)
 mouth.mass(lip,0,-.123,.235,.194,.058,.277)
 mouth.mass(0x921f36,0,-.09,.294,.119,.052,.171,0,-.04)
 mouth.sweep(lip,.006,[[0,-.043,.219],[0,-.038,.346],[0,-.054,.399]],.14)
 for(let i=-3;i<=3;i++){
  const x=i*.037,z=.738-.021*abs(i)
  maxilla.sweep(bone,.021,[[x,-.15,z],[x,-.197,z+.003],[x*.98,-.229-.011*cos(i*4),z-.006]],.13,4)
  mouth.sweep(bone,.018,[[x,-.148,z-.252],[x,-.103,z-.24],[x*1.04,-.069+.01*sin(i),z-.246]],.22,4)
 }
 // A battered peak with twin brass binding and the iris of the projector.
 const hat=pivot(head,0,.298,-.021)
 hat.rotation.set(-.118,.03,.096)
 const cap=layer(hat),badge=layer(hat,'wet')
 cap.loft(ink,[[-.045,.331,.312,0],[.066,.36,.351,0],[.097,.352,.361,0]])
 cap.loft(velvet,[[.073,.348,.341,0],[.171,.413,.382,-.015],[.226,.415,.391,-.023],[.262,.363,.346,-.025],[.268,.001,.001,0]])
 cap.mass(noir,0,-.016,.299,.341,.029,.212,0,.098)
 for(const y of [.021,.096,.219])badge.band(brass,0,y,y>.12?-.02:0,y>.12?.412:.357,.008,.956)
 for(let i=-6;i<=6;i++){
  const a=i*.178
  badge.append(new T.OctahedronGeometry(.011).translate(.358*sin(a),.058,.351*cos(a)),edge)
 }
 badge.mass(brass,0,.144,.363,.092,.091,.022)
 badge.mass(noir,0,.144,.38,.066,.066,.021)
 for(let i=0;i<6;i++)badge.mass(edge,.036*sin(i*tau/6),.144+.036*cos(i*tau/6),.401,.011,.011,.004)
 badge.mass(edge,0,.144,.405,.016,.016,.004)
 cap.finish();badge.finish();cranium.finish();maxilla.finish();mouth.finish();blood.finish();eyes.finish()
 return {head,mandible,gore,chain,web,ears,stare}
}

function pupil(parent:T.Group,art:Art){
 const g=pivot(parent),jaw=pivot(g,0,-.055,.052)
 const white=art.layer(g,'wet'),red=art.layer(g,'lit'),bite=art.layer(jaw,'wet')
 white.mass(0xe4c695,0,.044,0,.23,.208,.214)
 white.mass(0x1d0b1a,0,-.078,.064,.209,.101,.165)
 bite.mass(wine,0,-.112,.02,.198,.088,.148)
 bite.mass(0xefcca1,0,-.142,.022,.189,.086,.146)
 red.mass(0x8e142d,0,.065,.185,.126,.112,.045)
 red.mass(0xf76030,0,.065,.212,.09,.089,.027)
 red.mass(noir,0,.064,.228,.057,.061,.025)
 red.mass(0xfff3d9,.031,.098,.251,.021,.022,.008)
 for(let i=0;i<13;i++){
  const a=i/13*tau
  white.sweep(0x962138,.005,[[.114*cos(a),.059+.102*sin(a),.196],[.149*cos(a+.14),.053+.131*sin(a+.14),.165],[.188*cos(a),.045+.154*sin(a),.122]],.18,4,4)
 }
 for(let i=-5;i<=5;i++){
  const x=i*.032,z=.211-x*x*3.1
  white.sweep(bone,.018,[[x,-.018,z],[x*.93,-.068,z+.014],[x*.92,-.095-.02*cos(i*2),z-.01]],0,4)
  bite.sweep(bone,.016,[[x,-.114,z-.056],[x*.95,-.072,z-.044],[x*.86,-.048+.025*cos(i*2),z-.063]],0,4)
 }
 white.finish();red.finish();bite.finish()
 return {g,jaw}
}

function hamper(body:T.Group,art:Art){
 const g=pivot(body)
 const tin=art.layer(g),trim=art.layer(g,'wet')
 tin.loft(wine,[[-.356,.001,.001,0],[-.35,.265,.265,0],[.294,.381,.381,0],[.32,.361,.361,0],[.236,.34,.34,0],[.232,.008,.008,0]],1,48)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  const panel=new T.CylinderGeometry(.381,.274,.608,4,1,true,a-.125,.25)
  tin.append(panel.translate(0,-.014,0),0xead6ac)
  for(const s of [-1,1])trim.sweep(brass,.004,[[.273*sin(a+s*.144),-.329,.273*cos(a+s*.144)],[.378*sin(a+s*.144),.293,.378*cos(a+s*.144)]],1,2)
 }
 for(const s of [-1,1]){
  trim.band(brass,0,.298+.027*s,0,.384,.017)
  trim.band(brass,0,-.32+.017*s,0,.278,.011)
 }
 tin.mass(noir,0,.02,.339,.15,.167,.031,0,.18)
 trim.append(new T.TorusGeometry(.141,.012,5,30).rotateX(.18).translate(0,.022,.362),brass)
 for(let i=0;i<7;i++){
  const a=tau*i/7
  trim.mass(edge,.078*sin(a),.02+.078*cos(a),.368+.014*cos(a),.038,.036,.009)
 }
 tin.finish();trim.finish()
 const brood=[]
 for(let i=0;i<7;i++){
  const a=i*tau/7,r=.231
  const o=pivot(g,r*sin(a),.321,r*cos(a))
  o.rotation.y=.54*sin(a)
  const globe=art.layer(o,'wet')
  globe.mass(0xe6c294,0,0,0,.113,.11,.108)
  globe.mass(lip,0,.018,.091,.069,.061,.024)
  globe.mass(noir,0,.015,.11,.04,.039,.017)
  globe.mass(0xffecc9,-.017,.026,.13,.01,.01,.006)
  globe.finish()
  brood.push(o)
 }
 return {g,brood}
}
function regalia(spine:T.Group,art:Art){
 const coat=art.layer(spine),braid=art.layer(spine,'wet')
 coat.loft(velvet,[[-.14,.42,.285,-.058],[.035,.486,.346,-.059],[.28,.455,.338,-.036],[.62,.555,.38,-.016],[.91,.73,.407,.013],[1.09,.706,.32,-.022],[1.23,.47,.184,-.04],[1.28,.055,.044,-.046]],.8)
 coat.loft(noir,[[.089,.48,.357,-.04],[.213,.475,.363,-.039]])
 for(const i of [-1,1]){
  coat.sweep(ink,.173,[[i*.363,1.123,.143],[i*.305,.937,.303],[i*.224,.749,.338],[i*.039,.362,.353]],.26)
  braid.sweep(brass,.009,[[i*.455,1.14,.284],[i*.413,.975,.405],[i*.285,.731,.437],[i*.063,.383,.381]],.75)
  braid.sweep(edge,.007,[[i*.408,1.128,.311],[i*.34,.947,.467],[i*.213,.743,.45],[i*.038,.4,.395]],.72)
  braid.sweep(brass,.019,[[i*.046,.67,.425],[i*.246,.55,.44],[i*.45,.686,.35],[i*.54,.76,.272]],.48)
  for(let j=0;j<6;j++){
   const h=.29+.142*j
   braid.mass(j%2?edge:brass,i*.104,h,.366+.081*h,.03,.032,.024)
   if(j<5)coat.sweep(wine,.012,[[i*.142,h,.361],[i*.338,h-.034,.293],[i*.481,h-.028,.146]],.04,4)
  }
  coat.sweep(ink,.035,[[i*.19,.067,.286],[i*.39,-.017,.183],[i*.441,-.143,.064]],.6)
 }
 for(let i=0;i<3;i++)braid.append(new T.BoxGeometry(.162-.034*i,.089-.026*i,.014).translate(0,.15,.327+i*.014),brass)
 coat.finish();braid.finish()
}
function shadow(p:T.Group,x:number,z:number,rx:number,rz:number){
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{},
  vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){float a=max(0.,1.-dot(v,v));gl_FragColor=vec4(.006,.002,.013,.83*a*a);}'
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(rx*2,rz*2),mat)
 mesh.rotation.x=-PI/2;mesh.position.set(x,.034,z);p.add(mesh)
 return mesh
}
const down=V(0,-1,0)
// Socket relative to the tin. The back of the hand meets the cuff while
// the palm supports the dished bottom and the nails turn up past the rim.
const socket=V(.08,-.58,-.34)
function limb(p:T.Group,art:Art,s:number,high:boolean){
 const {layer,pelage}=art
 const upper=pivot(p),lower=pivot(p),thigh=pivot(p),hock=pivot(p),wrist=pivot(p),paw=pivot(p)
 const sleeve=layer(upper),trim=layer(upper,'wet'),arm=layer(lower),pants=layer(thigh),shank=layer(hock)
 const claws=layer(wrist),toes=layer(paw),shade=shadow(p,0,0,.39,.62)
 sleeve.loft(velvet,[[-1,.168,.17,0],[-.81,.189,.201,0],[-.61,.193,.191,.013],[-.47,.226,.194,-.008],[-.21,.244,.24,0],[.08,.259,.257,0],[.238,.109,.138,0]])
 sleeve.mass(wine,0,-.959,0,.204,.189,.19)
 trim.mass(brass,0,.017,.025,.303,.145,.32)
 trim.band(edge,0,-.018,.02,.295,.015)
 for(let i=0;i<11;i++){
  const a=-1.52+i*.304
  trim.sweep(brass,.013,[[sin(a)*.287,-.061,.026+.297*cos(a)],[sin(a)*.281,-.16,.025+.31*cos(a)],[sin(a)*.265,-.244-.053*cos(i),.021+.293*cos(a)]],.34,4)
 }
 arm.loft(coal,[[-1,.12,.136,0],[-.69,.13,.159,.02],[-.28,.173,.173,0],[-.01,.176,.175,0]])
 arm.loft(noir,[[-.855,.17,.174,0],[-.618,.183,.196,.025]])
 for(const y of [-.838,-.654])arm.band(brass,0,y,.009,.175,.012)
 pelage(lower,[0,-.259,0],[.169,.272,.167],high?1088:344,.152,-.89)
 pants.loft(ink,[[-1,.144,.143,0],[-.745,.182,.183,.008],[-.45,.193,.214,-.017],[-.131,.225,.262,0],[.087,.208,.226,.03]])
 pants.sweep(brass,.009,[[s*.212,.024,.044],[s*.227,-.254,.014],[s*.178,-.731,0],[s*.139,-.967,.029]],1,7)
 pants.mass(ink,0,-1,.014,.166,.183,.179)
 shank.loft(coal,[[-1,.124,.152,0],[-.62,.107,.116,-.127],[-.437,.121,.133,-.147],[-.33,.142,.159,-.109],[0,.144,.154,0]])
 pelage(hock,[0,-.315,-.097],[.13,.207,.143],high?765:290,.166,-1)
 if(s>0)claws.mass(coal,-.07,.1078,.205,.181,.119,.237)
 else claws.mass(coal,0,-.024,.053,.155,.187,.134)
 toes.mass(coal,0,0,.063,.193,.151,.22)
 for(let i=-1.5;i<2;i++){
  const dx=.074*i,x=dx*s,len=.23-.055*abs(i)
  if(s>0){
   const u=dx-socket.x,z=Math.sqrt(.32**2-dx**2)-socket.z
   claws.sweep(smoke,.047,[[u,.117,.331],[u,.169,.441],[u,.191,.538],
    [u,.187,z-.052],[u,.231,z],[u,.278,z+.006]],.56)
   claws.sweep(bone,.023,[[u,.268,z+.01],[u,.318,z+.003],[u,.365-.016*abs(i),z-.02]],.029)
  }else{
   claws.sweep(smoke,.05,[[x,-.06,.106],[x*1.14,-.143,.164],[x*1.32,-len,.193],[x*1.16,-len-.066,.16]],.5)
   claws.sweep(bone,.024,[[x*1.18,-len-.052,.17],[x*1.1,-len-.107,.11],[x*1.05,-len-.105,.045]],.029)
  }
  toes.mass(smoke,dx,0,len,.064,.111,.14)
  toes.sweep(bone,.027,[[dx,.024,len+.108],[dx,-.02,len+.166],[dx,-.069,len+.171]],.02)
 }
 if(s>0)claws.sweep(smoke,.061,[[-.156,.084,.162],[-.275,.154,.195],
  [-.36,.19,.218],[-.389,.253,.22],[-.378,.332,.213]],.46)
 else claws.sweep(smoke,.063,[[.119,.07,.07],[.193,-.044,.125],[.175,-.14,.186]],.43)
 for(const layer of [sleeve,trim,arm,pants,shank,claws,toes])layer.finish()
 const v=V()
 function point(node:T.Object3D,from:T.Vector3,to:T.Vector3){
  node.position.copy(from);v.copy(to).sub(from)
  node.scale.y=v.length();node.quaternion.setFromUnitVectors(down,v.normalize())
 }
 const hip=V(),knee=V(),elbow=V(),shoulder=V()
 function pose(spine:T.Group,cycle:number,hunt:number,coil:number,crouch:number,tin:T.Group,reach:number,
   draw=0,cut=0,fall=0){
  // One contact half-cycle and one recovery. Start and end a swing with zero lift.
  const t=(cycle+(s===1?.5:0))%1
  const lift=t<.5?0:sin(tau*(t-.5))**2
  const stride=t<.5?1-4*t:-1+2*smooth(t,.5,1)
  const foot=(.235+.183*hunt)*stride
  hip.set(s*.238,-.055,0).applyMatrix4(spine.matrix)
  paw.position.set(s*(.384+crouch*.127),.153+(.139+.054*hunt)*lift,foot)
  paw.rotation.set(.41*lift,s*.13,0)
  shade.position.set(paw.position.x,.039,foot+.1)
  knee.lerpVectors(hip,paw.position,.51)
  knee.z+=.24+.19*crouch+.195*lift
  knee.x+=s*(.047+.132*crouch)
  point(thigh,hip,knee);point(hock,knee,paw.position)
  shoulder.set(s*.633,1.039,.02).applyMatrix4(spine.matrix)
  if(s>0){
   wrist.quaternion.copy(tin.quaternion)
   wrist.position.copy(socket).applyQuaternion(tin.quaternion).add(tin.position)
  }else{
   wrist.position.set(-.872-.144*coil+.396*reach,shoulder.y-1.153+.25*hunt+.382*crouch+.38*reach,
    .17-foot*1.21+.53*crouch+.213*reach)
   wrist.position.x+=.498*cut-.301*draw
   wrist.position.y+=1.09*draw+.47*cut+.472*fall
   wrist.position.z+=.646*cut+.328*draw
   wrist.rotation.set(-.198-.96*crouch-.38*reach-1.72*draw-.923*cut,-.159+.69*reach+.28*cut,
    -.21-.56*reach-.55*draw+.49*cut)
  }
  elbow.lerpVectors(shoulder,wrist.position,.513)
  // Keep the forearm beneath the rim as the torso twists into a cut.
  if(s>0){
   elbow.y-=.11+.152*cut+.106*fall
   elbow.z-=.243*cut+.109*fall
  }
  elbow.x+=s*(.253+.068*coil);elbow.z-=.237+.211*coil
  point(upper,shoulder,elbow);point(lower,elbow,wrist.position)
 }
 return {pose,wrist}
}

export function usher(parent:T.Group,high:boolean,prefs:Prefs){
 const art=studio(high)
 const body=pivot(parent),spine=pivot(body,0,1.34,0),neck=pivot(body)
 const {head,mandible,gore,chain,web,ears,stare}=visage(neck,art,high)
 const tin=hamper(body,art),orb=pupil(parent,art)
 const eye=orb.g
 const rim=new T.PointLight(0xff8238,4,4.7);body.add(rim)
 const glimmer=new T.PointLight(0x5ab1e9,6.6,4.9);body.add(glimmer)
 glimmer.position.set(-1.06,3.54,-1.03)
 const arms=[limb(body,art,-1,high),limb(body,art,1,high)]
 regalia(spine,art)
 shadow(body,0,-.024,1.59,1.88)
 art.pelage(spine,[0,1.149,.013],[.505,.214,.294],high?2800:716,.23,-.83)
 const chest=art.layer(spine)
 chest.mass(ink,0,.02,0,.459,.331,.329)
 chest.mass(coal,0,1.207,-.028,.275,.284,.255,0,.53)
 chest.finish()
 const anchor=V()
 let cycle=0,hunt=0,carry=0,previous=0
 let forms:ReturnType<typeof usherForms>|undefined
 // Copy the ordinary pose once before any boss motion. Replaying a reveal,
 // a hit or a return to the corridor must never accumulate joint offsets.
 const rest={neck:V(),head:new T.Euler(),back:V(),lean:new T.Euler(),tin:V(),
  chain:new T.Quaternion(),skull:new T.Quaternion(),jaw:0,stare:1,coil:0,crouch:0,reach:0}
 function throatPose(){
  const half=mandible.rotation.x*.5+.116
  web.rotation.x=half-mandible.rotation.x
  web.scale.set(1,sin(half),cos(half))
 }
 function animate(t:number,dt:number,travel:number,d:number,windup:number,recoil:number,flying=false){
  forms?.hide()
  const reduced=prefs.reduced
  const strain=dt>0?Math.min(travel/dt*.32,1):0
  hunt=T.MathUtils.damp(hunt,strain,6,dt)
  cycle=(cycle+travel/(1.17+.54*hunt))%1
  const beat=cos(cycle*tau),step=Math.sin(2*tau*cycle)
  const crouch=1-smooth(d,1.54,4.02)
  const bite=(1-smooth(recoil,.05,.391))*crouch
  const coil=smooth(windup,0,.72)*(1-smooth(windup,.72,1))
  const snap=smooth(windup,.74,1)
  // The duel samples poses with dt=0. Only live throws have follow-through.
  carry=snap||(dt>0?Math.max(0,carry-dt*3.1):0)
  const sway=reduced?.14:1
  const breath=.026*sin(3.21*t)*sway
  const turn=beat*.064*hunt*sway
  const bend=crouch*.46+.094*hunt
  const shake=sin(39*t)*coil*sway
  const near=1-smooth(d,.96,1.8)
  const fold=near*.69
  // Stop mid-stride to listen, then square up before the tin rises.
  // Suppress secondary gestures during the dodge cue and in comfort modes.
  const menace=prefs.mild?0:1,motion=reduced?0:menace
  const phase=t%4.7
  const listen=motion*smooth(phase,.36,.5)*(1-smooth(phase,1.31,1.74))
    *(1-smooth(windup,0,.24))*(1-carry)*smooth(d,3.8,5.6)
  // Contact resets recoil. Snap shut, hold the bite and peel the jaw back open.
  const clamp=motion*crouch*smooth(recoil,0,.078)*(1-smooth(recoil,.19,.56))
  const gape=menace*crouch*(1-clamp)
  const reach=motion*crouch*(.54+.46*bite)
  spine.position.set(turn,1.355+breath-.294*crouch-.053*step*hunt,-.111-.537*crouch-fold)
  spine.rotation.set(bend,-turn*1.76+.18*coil,turn*.84+.061*coil)
  spine.updateMatrix()
  neck.position.set(-.036+turn*1.53-.081*coil,2.973+breath*1.6-1.11*crouch-.116*hunt-.043*bite,.288-.126*crouch+.067*bite-fold)
  neck.position.x-=.137*listen
  neck.position.z+=.132*clamp+.068*gape
  // Follow the visitor's eye line even when they stand still.
  const angle=Math.atan2(neck.position.y-1.64,Math.max(1.13,d-.22))
  head.rotation.set(angle*.95+.118+.085*coil+breath-.105*gape+.057*clamp,
   -turn*1.16+.09*listen,(.091*beat*sway)*(1-listen)+.38*coil+.13*bite+.56*listen-.16*clamp)
  mandible.rotation.x=.066+.032*sin(t*5)+.252*coil+crouch*(.2+.102*bite)
    +.54*gape-.233*clamp+.18*listen+.28*motion*carry
  throatPose()
  web.visible=!prefs.mild
  stare.scale.y=1+.38*gape+.25*coil-.52*listen-.26*clamp
  for(let i=0;i<ears.length;i++){
   const pin=motion*(.34*crouch+.22*coil)+listen*(i?.46:-.24)
   ears[i].rotation.set(-pin,0,(i?-1:1)*(.684+pin))
  }
  // Cancel the skull's tilt so the broken chain hangs under gravity.
  chain.quaternion.copy(head.quaternion).invert()
  chain.rotateZ(motion*(.17*beat*hunt+.26*listen-.15*coil))
  chain.rotateX(-.14-.32*crouch-motion*(.16*step*hunt+.28*clamp))
  gore.visible=!prefs.mild
  const drop=.66*crouch
  tin.g.position.set(.867+.136*coil,1.925+.08*beat+.093*hunt+.26*coil+.226*carry-drop,.751-.228*coil+.237*carry-.284*crouch-fold)
  tin.g.rotation.set(-.102*coil+.21*carry+.026*shake,.04*beat,.014*shake+.045*step-.11*coil)
  for(const [i,o] of tin.brood.entries()){
   o.position.y=.314+.052*sin(3.35*t+i*1.51)*sway+.073*coil*cos(t*24+i)
   o.rotation.x=.13-.197*sin(i+t*2.35)*sway
  }
  rest.neck.copy(neck.position);rest.head.copy(head.rotation)
  rest.back.copy(spine.position);rest.lean.copy(spine.rotation);rest.tin.copy(tin.g.position)
  rest.chain.copy(chain.quaternion);rest.skull.copy(head.quaternion)
  rest.jaw=mandible.rotation.x;rest.stare=stare.scale.y
  rest.coil=coil;rest.crouch=crouch;rest.reach=reach
  for(const arm of arms)arm.pose(spine,cycle,hunt,coil,crouch,tin.g,reach)
  anchor.set(0,.387+windup*.137,0).applyQuaternion(tin.g.quaternion).add(tin.g.position)
  rim.position.set(.16,neck.position.y+.57,neck.position.z+1.29)
  rim.intensity=1.22+coil*1.23;rim.color.setHex(prefs.mild?0xffdda1:0xff9f68)
  if(!flying){
   body.localToWorld(eye.position.copy(anchor));parent.worldToLocal(eye.position)
   eye.rotation.set(-.08,body.rotation.y,0)
   eye.scale.setScalar(.71+.26*windup)
  }
  orb.jaw.rotation.x=.076+(flying?.68:windup*.46)*(.7+.3*sin(t*(reduced?6:23)))
  eye.visible=body.visible&&d>1.17||flying
  const contact=previous<=.5&&cycle>.5||cycle<previous
  previous=cycle
  return contact
 }
 function metamorph(stage:number,time:number,reveal:number,wind:number,strike:number,hit:number,death:number,frame?:DuelFrame,range?:number){
  if(!forms&&stage===0)return
  forms??=usherForms(art,high,prefs,head,arms[0].wrist,spine,neck)
  const weight=stage===0?0:stage===1?smooth(reveal,0,.72):1
  const amplitude=weight*(prefs.reduced?.29:prefs.mild?.66:1)
  const fall=smooth(death,.04,.994)*weight
  const draw=amplitude*Math.max(wind,strike>0?Math.max(0,1-strike*3):0)
  const cut=amplitude*sin(PI*strike)**2,flinch=amplitude*hit
  const wrench=amplitude*sin(PI*reveal)**2
  const twist=.39*draw-.53*cut
  spine.position.copy(rest.back)
  spine.position.y-=.162*draw+(.59-.19*rest.crouch)*fall
  spine.rotation.copy(rest.lean)
  spine.rotation.x+=.24*cut-.12*draw-.17*flinch+.62*fall
  spine.rotation.y+=twist
  spine.rotation.z+=.167*flinch-.187*fall
  spine.updateMatrix()
  neck.position.copy(rest.neck)
  neck.position.y-=.18*draw+.16*cut+(1.23-.39*rest.crouch)*fall+.109*wrench
  neck.position.z+=.37*cut-.126*draw-.172*flinch+.37*fall
  head.rotation.copy(rest.head)
  head.rotation.x+=.17*draw-.107*cut-.29*flinch+.76*fall
  head.rotation.y-=.66*twist
  head.rotation.z+=.287*draw-.47*flinch+.29*wrench-.57*fall
  mandible.rotation.x=rest.jaw+.23*draw+.47*cut+.24*flinch+.39*wrench+.24*fall
  throatPose()
  stare.scale.y=rest.stare*Math.max(.014,1+.28*draw-.67*flinch-fall)
  chain.quaternion.copy(head.quaternion).invert().multiply(rest.skull).multiply(rest.chain)
  tin.g.position.copy(rest.tin)
  tin.g.position.y-=(.798-.15*rest.crouch)*fall
  for(const arm of arms)arm.pose(spine,cycle,hunt,rest.coil,rest.crouch,tin.g,rest.reach,draw,cut,fall)
  forms.pose(stage,time,reveal,draw,cut,flinch,fall,frame,range)
 }
 return {body,eye,animate,metamorph,spine}
}
