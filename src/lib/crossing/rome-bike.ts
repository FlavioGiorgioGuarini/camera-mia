import {cluster,brushed} from './rome-dials'
import * as T from 'three'
import {foundry,mount} from './rome-horde'

const tau=Math.PI*2,pi=Math.PI,midnight=0x101524,carbon=0x222836,rubber=0x111117,titanium=0xa9b8cb
const blue=0x2042d0,indigo=0x14206b,silver=0xe5f2fb,azure=0x55ccff,red=0xff291c,emerald=0x40b487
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
  steel.cable(emerald,[[x,.473,-.652],[x,.936,-.477]],.034)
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
 const enamel=brushed()
 const screen=cluster(dash)
 const core=0x1a212d,gunmetal=0x505c6e
 // The upper triple clamp spans both fork tubes. Cut a recess around the display.
 const frame=new T.Shape()
 frame.moveTo(-.149,-.225);frame.lineTo(-.126,-.17)
 frame.lineTo(-.103,-.154);frame.lineTo(.103,-.154)
 frame.lineTo(.126,-.17);frame.lineTo(.149,-.225)
 frame.lineTo(.121,-.279);frame.lineTo(-.121,-.279);frame.closePath()
 trim.add(new T.ExtrudeGeometry(frame,{depth:.031,bevelSegments:2,bevelSize:.006,bevelThickness:.004}).translate(0,0,-.585),carbon)
 trim.box(core,0,-.218,-.551,.231,.103,.015)
 trim.cable(midnight,[[-.28,-.262,-.46],[-.16,-.294,-.43],[0,-.27,-.427],[.16,-.294,-.43],[.28,-.262,-.46]],.022)
 trim.cable(rubber,[[-.26,-.212,-.47],[-.11,-.277,-.5],[.061,-.27,-.465],[.21,-.24,-.58]],.007)
 trim.cable(blue,[[-.284,-.269,-.744],[-.225,-.204,-.808],[0,-.142,-.87],[.225,-.204,-.808],[.284,-.269,-.744]],.005)
 trim.cable(titanium,[[-.284,-.264,-.744],[-.225,-.2,-.808],[0,-.138,-.87],[.225,-.2,-.808],[.284,-.264,-.744]],.0013)
 yield
 for(const s of [-1,1]){
  const x=s*.161
  trim.cable(carbon,[[s*.127,-.265,-.546],[s*.188,-.226,-.684],[s*.264,-.165,-.778]],.014,.009)
  trim.cable(titanium,[[s*.157,-.243,-.625],[s*.191,-.222,-.678],[s*.272,-.164,-.777]],.003)
  trim.cable(blue,[[s*.149,-.213,-.572],[s*.193,-.224,-.612],[s*.257,-.183,-.694]],.009,.003)
  trim.cable(midnight,[[s*.167,-.233,-.463],[s*.264,-.211,-.511],[s*.347,-.186,-.535]],.017)
  trim.cable(silver,[[s*.203,-.205,-.512],[s*.232,-.181,-.542],[s*.337,-.173,-.558]],.006,.004)
  trim.body(gunmetal,s*.339,-.173,-.558,.008,.008,.008)
  // Layered fork cap with lock ring, anodised centre and hex socket.
  for(const [j,color] of [core,titanium,midnight,blue,emerald,core].entries()){
   const r=[.035,.029,.026,.023,.013,.008][j]
   trim.add(new T.CylinderGeometry(r,r,.009,j>=4?6:20).rotateX(1.05).translate(x,-.258+.004*j,-.484+.007*j),color)
  }
  for(const t of [-1,1]){
   trim.body(gunmetal,s*.118,-.218+t*.027,-.536,.005,.005,.004)
   trim.body(midnight,s*.118,-.218+t*.027,-.533,.002,.002,.003)
  }
  trim.box(carbon,s*.196,-.226,-.49,.044,.061,.041)
  trim.box(s===1?red:blue,s*.197,-.218,-.465,.028,.018,.021,s*.14)
  trim.box(gunmetal,s*.19,-.239,-.462,.018,.008,.017)
  // Curled glove, knuckle plates, piping, finger seams and leather cuff.
  trim.body(rubber,s*.26,-.229,-.45,.063,.05,.058,s*.18)
  trim.cable(core,[[s*.26,-.226,-.439],[s*.276,-.248,-.409],[s*.329,-.318,-.339]],.054,.061)
  trim.cable(blue,[[s*.232,-.249,-.416],[s*.276,-.254,-.384],[s*.33,-.321,-.295]],.017,.026)
  for(let j=0;j<4;j++){
   const k=s*(.223+j*.024),y=-.207+.006*Math.sin(j*1.72)
   trim.cable(j%2?carbon:core,[[k,y-.011,-.426],[k,y+.012,-.459],[k,y+.009,-.491],[k,y-.011,-.507]],.016,.0115)
   trim.body(gunmetal,k,y+.001,-.438,.012,.017,.011,-s*.19)
   trim.body(midnight,k,y+.005,-.431,.009,.013,.007,-s*.19)
   trim.cable(j<3?titanium:blue,[[k-.009,y-.003,-.422],[k,y,-.418],[k+.009,y-.003,-.422]],.0015)
  }
  trim.cable(rubber,[[s*.262,-.238,-.405],[s*.244,-.243,-.421],[s*.22,-.244,-.455]],.026,.018)
 }
 trim.finish()
 for(const child of dash.children){
  if(child instanceof T.Mesh&&child.material instanceof T.MeshPhongMaterial){
   child.material.dispose();child.material=enamel
  }
 }
 let wheelPhase=0,lastTime=0
 function animate(time:number,speed01:number,lean:number,cap=240){
  const v=T.MathUtils.clamp(speed01,0,1)
  rider.rotation.z=-lean*.145
  rider.rotation.x=.112*v
  wheelPhase=(wheelPhase-T.MathUtils.clamp(time-lastTime,0,.05)*v*211*(cap/240))%tau
  lastTime=time
  for(const wheel of wheels)wheel.rotation.x=wheelPhase
  const camera=cockpit.parent
  if(camera instanceof T.PerspectiveCamera){
   const ratio=Math.tan(camera.fov*pi/360)
   dash.scale.x=Math.min(1,ratio*camera.aspect*1.52)
   dash.scale.y=ratio/.675
  }
  dash.rotation.z=lean*.113
  screen(cap*v)
  enamel.uniforms.phase.value=time*1.74
  enamel.uniforms.glow.value=v
 }
 return {bike,cockpit,dash,animate}
}
