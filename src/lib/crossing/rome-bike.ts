import * as T from 'three'
import {foundry,mount} from './rome-horde'

const coal=0x211c33
const tau=Math.PI*2,pi=Math.PI,midnight=0x101524,carbon=0x222836,rubber=0x111117,titanium=0xa9b8cb
const blue=0x2042d0,indigo=0x14206b,silver=0xe5f2fb,azure=0x55ccff,red=0xff291c,amber=0xf6a736
// Longitudinal sections of the fairing. Each row gives z, centre, beam, rise and chine.
function hull(sections:number[][]){
 const positions:number[]=[],triangles:number[]=[]
 const loop=[[0,1],[.71,.9],[1,.37],[.87,-.57],[.45,-1],[-.45,-1],[-.87,-.57],[-1,.37],[-.71,.9]]
 const n=loop.length
 for(const [j,[z,y,r,h,chine]] of sections.entries())for(let i=0;i<n;i++){
  const [a,b]=loop[i]
  positions.push(a*r,y+b*h,z+chine*Math.abs(a))
  const k=j*n+i,l=j*n+(i+1)%n
  if(j)triangles.push(k-n,k,l,l,l-n,k-n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(triangles);g.computeVertexNormals()
 return g
}
export function* createBike(parent:T.Object3D,high:boolean){
 const bike=mount(parent),cockpit=mount(parent),batch=foundry(high,true,true),steel=batch(bike)
 bike.name='Fuga 04';cockpit.name='Fuga 04 · onboard'
 const wheels:T.Group[]=[]
 for(const [i,z] of [-.715,.712].entries()){
  const hub=mount(bike,0,.316,z),rim=batch(hub),width=i ? .101:.081
  function loop(r:number,d:number,c:number,x=0,k=1){
   rim.add(new T.TorusGeometry(r,d,high?13:8,high?48:32).scale(1,1,k).rotateY(pi/2).translate(x,0,0),c)
  }
  loop(.264,.052,rubber,0,width/.052)
  loop(.218,.022,indigo,0,2.38)
  rim.body(titanium,0,0,0,.112,.049,.049)
  yield
  for(const s of [-1,1]){
   loop(.22,.009,azure,.049*s)
   loop(.138,.02,titanium,.058*s)
   for(let j=0;j<10;j++){
    const a=tau*j/10
    rim.cable(blue,[[s*.029,0,0],[s*.036,.215*Math.cos(a+.27),.215*Math.sin(a+.27)]],.018,.011)
    rim.body(rubber,.078*s,.14*Math.cos(a),.14*Math.sin(a),.004,.012,.012)
   }
   for(let j=0;j<(high?28:15);j++){
    const a=tau*j/(high?28:15)
    rim.cable(carbon,[[.016*s,.315*Math.cos(a),.315*Math.sin(a)],[width*.82*s,.293*Math.cos(a+.097),.293*Math.sin(a+.097)]],.003)
   }
   yield
  }
  rim.finish();wheels.push(hub)
  yield
 }
 steel.add(hull([[-.8,.74,.015,.025,0],[-.67,.66,.179,.172,.07],[-.35,.49,.21,.23,.049],[.17,.476,.188,.196,-.09],[.39,.61,.12,.064,-.09],[.51,.7,.04,.01,0]]),carbon)
 steel.add(hull([[-1.001,.841,.026,.008,0],[-.939,.83,.183,.068,.04],[-.714,.83,.265,.182,.039],[-.553,.71,.24,.229,.086],[-.346,.548,.238,.299,.089],[-.074,.44,.173,.166,.14],[.16,.41,.023,.022,.03]]),blue)
 steel.add(hull([[-.613,.84,.062,.025,0],[-.449,.851,.2,.118,.074],[-.185,.869,.228,.139,.043],[.08,.805,.15,.051,-.047],[.184,.761,.102,.016,0]]),indigo)
 steel.add(hull([[.04,.732,.087,.038,0],[.214,.75,.149,.065,-.057],[.526,.791,.137,.076,.027],[.784,.888,.16,.069,-.064],[.944,.931,.063,.029,-.05],[.969,.938,.023,.007,0]]),blue)
 steel.body(rubber,0,.825,.307,.177,.054,.264)
 steel.add(hull([[-.9,.918,.119,.021,0],[-.76,1.008,.158,.046,.014],[-.57,1.115,.123,.012,.027]]),0x526581)
 for(const s of [-1,1]){
  const x=.126*s
  steel.cable(titanium,[[x,.316,-.715],[x,.973,-.462]],.028)
  steel.cable(amber,[[x,.473,-.652],[x,.936,-.477]],.034)
  steel.cable(carbon,[[s*.143,.319,.711],[s*.154,.461,.062]],.058,.083)
  steel.cable(blue,[[x,.461,-.914],[x,.604,-.756],[x,.499,-.54]],.044)
  steel.cable(silver,[[s*.231,.695,-.617],[s*.248,.592,-.343],[s*.209,.386,-.042]],.031,.003)
  steel.panel(indigo,[[s*.267,.831,-.688],[s*.254,.614,-.425],[s*.251,.752,-.322]])
  steel.cable(azure,[[s*.051,.834,-.961],[s*.174,.846,-.919],[s*.249,.89,-.722]],.018,.007,true)
  steel.cable(red,[[0,.911,.966],[s*.142,.897,.824],[s*.125,.848,.697]],.023,.008,true)
  steel.cable(titanium,[[x,.953,-.482],[s*.367,.879,-.397]],.026)
  steel.cable(carbon,[[s*.262,.91,-.44],[s*.365,.89,-.407]],.033)
  steel.cable(carbon,[[s*.201,.892,-.819],[s*.307,1.017,-.68]],.014)
  steel.body(midnight,s*.321,1.015,-.68,.083,.045,.033,s*.2)
  steel.body(titanium,s*.321,1.015,-.654,.072,.036,.009,s*.2)
  steel.cable(titanium,[[s*.141,.311,.188],[s*.241,.327,.278]],.022)
 }
 steel.cable(carbon,[[.198,.319,.102],[.225,.339,.438],[.235,.529,.787]],.044,.076)
 steel.body(titanium,.235,.528,.785,.074,.073,.042)
 steel.body(rubber,.235,.528,.812,.062,.057,.032)
 steel.finish()
 yield

 const rider=mount(bike,0,.783,.249),suit=batch(rider)
 suit.body(rubber,0,.109,.081,.196,.165,.196)
 suit.cable(carbon,[[0,.115,.074],[0,.232,-.127],[0,.32,-.372]],.174,.202)
 suit.cable(blue,[[0,.268,.096],[0,.419,-.179],[0,.49,-.375]],.077,.098)
 for(const s of [-1,1]){
  suit.cable(midnight,[[s*.123,.124,.088],[s*.235,-.138,-.308],[s*.215,-.387,.128]],.104,.063)
  suit.body(blue,s*.31,-.144,-.3,.049,.106,.08)
  suit.cable(rubber,[[s*.22,-.319,.046],[s*.226,-.424,.093],[s*.243,-.429,-.096]],.069,.052)
  suit.cable(silver,[[s*.144,.145,.186],[s*.234,.06,.021],[s*.307,-.123,-.286]],.018,.008)
  suit.body(blue,s*.194,.32,-.372,.113,.113,.101)
  suit.cable(midnight,[[s*.198,.323,-.377],[s*.363,.141,-.292],[s*.313,.115,-.645]],.084,.062)
  suit.cable(blue,[[s*.24,.366,-.361],[s*.38,.237,-.297],[s*.412,.159,-.367]],.04,.016)
  suit.body(carbon,s*.319,.123,-.655,.067,.053,.077)
  suit.cable(azure,[[s*.082,.345,.015],[s*.123,.443,-.242],[s*.175,.421,-.378]],.011,.016,true)
 }
 suit.body(rubber,0,.385,-.459,.114,.122,.114)
 suit.body(silver,0,.475,-.531,.155,.166,.184)
 suit.body(blue,0,.452,-.54,.162,.124,.19)
 suit.body(midnight,0,.471,-.609,.153,.106,.149)
 suit.body(0x567ca4,0,.493,-.635,.146,.069,.132)
 suit.body(rubber,0,.39,-.623,.123,.062,.126)
 suit.cable(red,[[-.093,.484,-.383],[0,.478,-.347],[.093,.484,-.383]],.013,.013,true)
 suit.finish()
 yield

 // Camera space. At 68° vertical FOV the visor stays below the vanishing point.
 const dash=mount(cockpit),trim=batch(dash)
 trim.box(carbon,0,-.316,-.578,.292,.161,.052)
 trim.box(midnight,0,-.313,-.542,.255,.124,.022)
 trim.box(0x0b1628,0,-.3,-.527,.226,.083,.008,0,true)
 const litBar=mount(dash,-.103,-.279,-.519),diodes=batch(litBar)
 diodes.box(azure,.103,0,0,.206,.01,.004,0,true);diodes.finish()
 for(let n=0;n<21;n++)trim.box(n>16?red:silver,-.1+n*.01,-.267,-.519,.002,n%5 ? .005:.01,.002,0,true)
 for(let i=0;i<5;i++)trim.box(indigo,-.07+i*.035,-.31,-.519,.027,.014,.006,0,true)
 trim.cable(blue,[[-.306,-.254,-.469],[-.18,-.249,-.49],[0,-.318,-.489],[.18,-.249,-.49],[.306,-.254,-.469]],.022)
 trim.cable(azure,[[-.317,-.265,-.85],[-.244,-.208,-.861],[0,-.162,-.88],[.244,-.208,-.861],[.317,-.265,-.85]],.003,.003,true)
 const meters=Array.from({length:5},(_,i)=>{
  const g=mount(dash,-.07+i*.035,-.31,-.511),b=batch(g)
  b.box(i===4?red:amber,0,0,0,.025,.014,.004,0,true);b.finish();return g
 })
 const skyline=[.008,.015,.022,.009,.017,.024,.01,.021,.017,.01,.025,.02,.012]
 yield
 const reflections=[-1,1].map(s=>{
  trim.cable(carbon,[[s*.124,-.308,-.543],[s*.201,-.232,-.712],[s*.312,-.16,-.76]],.017)
  trim.body(midnight,s*.329,-.148,-.75,.118,.061,.019,s*.2)
  trim.body(0x7087a3,s*.329,-.148,-.731,.104,.051,.003,s*.2,true)
  for(const [index,h] of skyline.entries()){
   const x=(index-6)*.012
   trim.box(0x273148,s*.329+x,-.166+x*s*.2+h*.5,-.724,.012,h,.001,0,true)
  }
  trim.panel(0x1b2233,[[s*.329,-.157,-.723],[s*.298,-.187,-.723],[s*.36,-.187,-.723]],true)
  const reflection=mount(dash,s*.329,-.149,-.715),shadow=batch(reflection)
  shadow.body(coal,0,.018,0,.016,.018,.002,.131,true)
  for(const dir of [-1,1]){
   shadow.cable(coal,[[0,0,0],[dir*.027,-.004,0],[dir*.041,-.021,0]],.006,.002,true)
   shadow.body(dir===-1?red:midnight,.007*dir,.017,.003,.003,.003,.001,0,true)
  }
  for(let i=0;i<4;i++)shadow.box(coal,0,-.008-i*.007,0,.051-i*.009,.004,.001,0,true)
  shadow.finish()
  trim.body(midnight,s*.169,-.297,-.533,.036,.035,.023)
  trim.body(titanium,s*.169,-.295,-.508,.026,.025,.01)
  trim.body(blue,s*.169,-.295,-.496,.018,.018,.006)
  trim.cable(rubber,[[s*.197,-.268,-.472],[s*.326,-.271,-.458]],.031)
  trim.cable(titanium,[[s*.181,-.247,-.509],[s*.319,-.219,-.498]],.007)
  trim.body(carbon,s*.261,-.263,-.449,.059,.044,.069,-s*.328)
  trim.body(blue,s*.268,-.265,-.398,.052,.037,.026,-s*.328)
  trim.cable(midnight,[[s*.278,-.288,-.427],[s*.362,-.382,-.344]],.054,.064)
  for(let j=0;j<4;j++)trim.body(silver,s*(.236+j*.017),-.238-j*.004,-.404,.008,.01,.011)
  return reflection
 })
 trim.finish()
 let wheelPhase=0,lastTime=0
 function animate(time:number,speed01:number,lean:number,threat:number,mild:boolean){
  const v=T.MathUtils.clamp(speed01,0,1),danger=T.MathUtils.clamp(threat,0,1)
  rider.rotation.z=-lean*.145
  rider.rotation.x=.112*v
  wheelPhase=(wheelPhase-T.MathUtils.clamp(time-lastTime,0,.05)*v*211)%tau
  lastTime=time
  for(const wheel of wheels)wheel.rotation.x=wheelPhase
  const camera=cockpit.parent
  if(camera instanceof T.PerspectiveCamera){
   const ratio=Math.tan(camera.fov*pi/360)
   dash.scale.x=Math.min(1,ratio*camera.aspect*1.52)
   dash.scale.y=ratio/.675
  }
  dash.rotation.z=lean*.113
  litBar.scale.x=.057+.94*v
  meters.forEach((meter,i)=>meter.visible=v*5>=i+.3)
  reflections.forEach((mirror,i)=>{
   mirror.scale.setScalar(.52+.33*danger)
   mirror.position.x=(i?1:-1)*.329-.019*lean
   mirror.position.y=-.149+.002*Math.sin(time*1.53)
   mirror.visible=!mild||danger>.24
  })
 }
 return {bike,cockpit,animate}
}
