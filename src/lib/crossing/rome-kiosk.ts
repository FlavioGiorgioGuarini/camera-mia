import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {base} from '../base'
import {group,vec,pi,type Art} from './rome-art'
import {foundry} from './rome-horde'
import {printMap} from './rome-pantry'
import {balanceDisplay,ease,kiosk} from './rome-basket'
import type {World} from './api'

// Cash intake, in local metres. The back of the throat is recessed behind
// the two lips. Paper entering it must stay horizontal until it is hidden.
const mouth=vec(.084,.913,.256)
const shell=0xf2f4f3,black=0x15181e,steel=0x39404a,rubber=0x0a0c12

function dispenser(w:World,root:T.Group){
 const gate=group(root,mouth.x,mouth.y,mouth.z)
 const cast=foundry(w.high,true,true),inlet=cast(gate)
 inlet.box(0x020306,0,0,-.021,.151,.027,.014)
 for(const s of [-1,1]){
  inlet.box(steel,0,.019*s,-.013,.152,.025,.026)
  inlet.box(rubber,0,.009*s,-.007,.142,.006,.014)
  inlet.box(black,.072*s,0,-.01,.012,.021,.02)
  inlet.box(0x818b93,0,.03*s,.0005,.143,.001,.001)
  for(const x of [-.066,.066]){
   inlet.add(new T.CylinderGeometry(.003,.003,.001,8).rotateX(pi/2).translate(x,.02*s,.0005),0xb9c0c6)
   inlet.box(black,x,.02*s,.001,.004,.00075,.0005,s*.66)
  }
  for(let i=-6;i<=6;i++)inlet.box(steel,i*.0088,.009*s,.00016,.002,.004,.0006)
 }
 inlet.box(0x163a31,0,-.015,.0005,.118,.004,.001)
 inlet.finish()
 const status=new T.Mesh(new T.PlaneGeometry(.116,.0026),new T.MeshBasicMaterial({color:0x50f1ac}))
 gate.add(status)
 const pinch=group(gate),hand=foundry(w.high)(pinch)
 // Pinch at the right corner. Under the paper the index curves back
 // towards the wrist, leaving the rest of the engraving unobstructed.
 const skin=0xc47a59,soft=0xe6a57d
 hand.body(skin,.067,-.033,.05,.037,.036,.047,-.62)
 hand.cable(skin,[[0,-.007,0],[.021,-.011,.002],[.042,-.011,.011],[.063,-.012,.037]],.007,.012)
 hand.body(soft,0,-.0067,0,.008,.0065,.007)
 hand.cable(skin,[[.064,-.023,.054],[.032,.001,.039],[.021,.011,.021],[.005,.009,.002]],.019,.008)
 hand.body(soft,.004,.008,.002,.01,.0076,.011,-.27)
 hand.body(0xf1c6a9,.001,.015,.003,.006,.0016,.0065,-.29)
 for(let i=0;i<3;i++){
  const h=-.026-.014*i,z=.004+.009*i,x=.013+.008*i
  hand.cable(skin,[[.071,h,.051],[.057,h,z],[x+.014,h-.004,z-.007],
   [x,h-.006,z+.008],[x+.007,h-.001,z+.022]],.009-.0005*i,.006)
  hand.body(soft,x+.004,h-.001,z+.017,.007,.006,.009)
 }
 hand.cable(skin,[[.081,-.042,.059],[.099,-.059,.082],[.133,-.071,.121]],.032,.037)
 hand.cable(black,[[.101,-.06,.089],[.14,-.085,.137],[.27,-.157,.244]],.042,.075)
 for(let j=0;j<4;j++)hand.cable(steel,[[.071+j*.004,-.046,.109+j*.004],
  [.093+j*.004,-.025,.115+j*.004],[.133+j*.004,-.027,.073+j*.004]],.002)
 hand.finish()
 const segments=w.high?20:12,cols=8
 const paper=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xdfede3})
 if(typeof document!=='undefined'&&typeof Image!=='undefined'){
  const map=new T.TextureLoader().load(base+'crossing/euro-5-specimen.jpg',undefined,undefined,()=>{
   paper.map=null;paper.color.setHex(0xdfede3);paper.needsUpdate=true;map.dispose()
  })
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;paper.color.setHex(0xffffff);paper.map=map
 }
 const sheets=Array.from({length:3},(_,i)=>{
  const sheet=new T.PlaneGeometry(.12,.062,cols,segments)
  const v=sheet.getAttribute('position') as T.BufferAttribute,uv=sheet.getAttribute('uv') as T.BufferAttribute
  v.setUsage(T.DynamicDrawUsage);uv.setUsage(T.DynamicDrawUsage)
  sheet.boundingSphere=new T.Sphere(vec(0,-.315,.096),.412)
  const note=new T.Mesh(sheet,paper)
  note.name='5 EUR · SPECIMEN'+(i?' '+(i+1):'')
  gate.add(note);note.visible=false
  return {note,v,uv}
 })
 pinch.visible=false
 // A single pinch delivers a fanned pack. Only the uppermost note feeds;
 // the others stay compressed against the stop until the next roller pulse.
 return (time:number,count:number,settled:number)=>{
  const age=time-kiosk.start,active=!w.reduced&&age>=0&&settled<count
  // The slot lights up from the left as each sheet clears the gate.
  // Keep the full-width static signal in reduced motion.
  const scan=active?ease(age,kiosk.feed-.349+settled*kiosk.step,kiosk.feed+settled*kiosk.step):1
  status.scale.x=.22+.78*scan
  status.position.set((status.scale.x-1)*.058,-.015,.0012)
  status.material.color.setHex(active?0xc1ffdf:0x50f1ac)
  const lift=1-ease(age,0,.443),release=ease(age,.477,.757)
  const rise=.493*(1-ease(age,0,.235))
  const lateral=lift*.022
  pinch.visible=active&&release<1
  for(let i=0;i<3;i++){
   const {note,v,uv}=sheets[i]
   note.visible=active&&i<count&&i>=settled
   if(!note.visible)continue
   const feed=ease(age,kiosk.feed-.349+i*kiosk.step,kiosk.feed+i*kiosk.step)
   const tip=.115*lift-.063*feed,hidden=Math.max(0,-tip-.011)
   const fan=i*.063*lift
   const depth=(u:number,d:number)=>tip+d+.014*u*lift+(u-.392)*fan*.12
   function height(u:number,d:number){
    const z=Math.max(0,depth(u,d)),curl=Math.min(1,z/.062)
    return -rise-lift*(.103+.65*d)-curl*(.011*curl+.004*Math.cos(u*6.28))-i*.00065
   }
   for(let j=0;j<=segments;j++){
    const d=hidden+(.062-hidden)*j/segments
    for(let k=0;k<=cols;k++){
     const u=k/cols-.5,n=j*(cols+1)+k
     v.setXYZ(n,lateral+.12*u+(d-.054)*fan,height(u,d),depth(u,d))
     uv.setY(n,1-d/.062)
    }
   }
   v.needsUpdate=uv.needsUpdate=true
   if(i===0){
    pinch.position.set(lateral+.047+.156*release,height(.392,.054)-.13*release,
     depth(.392,.054)+.126*release)
    pinch.rotation.x=-.19*release+.19*lift
   }
  }
 }
}

const printer=vec(.285,1.437,.211)
function receipt(unit:T.Group,cost:(n:number)=>string){
 const ink=printMap(256,512,()=>{})
 const geo=new T.PlaneGeometry(.079,.156,1,16)
 const v=geo.getAttribute('position') as T.BufferAttribute,uv=geo.getAttribute('uv') as T.BufferAttribute
 const tint=new T.BufferAttribute(new Float32Array(v.count*3),3)
 for(let j=0;j<=16;j++){
  const ambient=.69+.31*(1-Math.exp(-j*.68))
  for(let i=0;i<2;i++)tint.setXYZ(j*2+i,ambient,ambient,ambient)
 }
 geo.setAttribute('color',tint)
 const slip=new T.Mesh(geo,new T.MeshBasicMaterial({map:ink,vertexColors:true,side:T.DoubleSide}))
 slip.position.copy(printer);slip.name='TM-T20II';slip.visible=false
 geo.boundingSphere=new T.Sphere(vec(0,-.06,.04),.13)
 unit.add(slip)
 let printed=0
 return (time:number,count:number,quiet:boolean)=>{
  const age=time-kiosk.start-kiosk.feed-(count-1)*kiosk.step
  slip.visible=count>0&&age>.15
  if(!slip.visible)return
  if(ink&&printed!==count){
   printed=count
   const c=(ink.image as HTMLCanvasElement).getContext('2d')!
   c.fillStyle='#fffcf2';c.fillRect(0,0,256,512)
   c.fillStyle='#212020';c.textAlign='center';c.font='bold 30px monospace'
   c.fillText('03:17 / ROMA',128,46)
   c.font='22px monospace';c.fillText('----------------',128,83)
   for(let i=0;i<count;i++)c.fillText('0'+(i+1)+'   '+cost(1),128,122+42*i,226)
   c.fillText('----------------',128,259)
   c.font='bold 36px monospace';c.fillText(cost(count),128,309,222)
   for(let i=0;i<45;i++)c.fillRect(36+i*4,355,(i*17%3)+1,58)
   c.font='22px monospace';c.fillText('✓   '+count+' × '+cost(1),128,465,228)
   ink.needsUpdate=true
  }
  const amount=quiet?1:ease(age,.15,.995)
  for(let j=0;j<=16;j++){
   const u=amount*j/16,h=.156*u
   for(let i=0;i<2;i++){
    v.setXYZ(j*2+i,(i-.5)*.079,-h+.026*(1-Math.exp(-h*35)),.041*(1-Math.exp(-h*36))+.002*Math.sin(u*6))
    uv.setY(j*2+i,amount-u)
   }
  }
  v.needsUpdate=uv.needsUpdate=true
 }
}

// A small contact layer on the enamel. Both readers sit proud of the
// front, so sample the same footprint under each lip with a softer falloff.
function cabinetShade(unit:T.Group){
 const map=printMap(256,416,c=>{
  c.scale(256/.37,416/.59);c.translate(.185,1.005)
  for(const [x,y,b,h] of [[-.106,.812,.147,.396],[mouth.x,.891,.167,.136]]){
   for(let i=1;i<=12;i++){
    const r=i*.0018
    c.fillStyle='rgba(12,21,34,'+(.074*(1-i/13))+')'
    c.beginPath()
    c.roundRect(x-b/2-r,-y-h/2+r*.45,b+2*r,h+r*1.35,.012+r)
    c.fill()
   }
  }
 })
 if(!map)return
 const contact=new T.Mesh(new T.PlaneGeometry(.37,.59),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 contact.position.set(0,.71,.18325)
 unit.add(contact)
}

export function register(w:World,shop:T.Group,a:Art){
 const unit=group(shop,kiosk.x,0,kiosk.z)
 // The reference has two 32" panels. A 27" head fits the same cash unit
 // and keeps the intake, printer and customer's reach in the same place.
 const diagonal=typeof location!=='undefined'&&new URLSearchParams(location.search).get('vp')==='27'?27:32
 const scale=diagonal/32
 unit.name='Cashmatic · Self Kiosk VP'+diagonal+' Double + SelfPay 1060'
 a.put(unit,'pool',0x05090c,0,.003,0,.951,1,.946,0,'shade')
 a.put(unit,'pool',0x3278eb,0,.004,.28,.812,1,.82,0,'sheen')
 const build=foundry(w.high,true,true),body=build(unit)
 const round=(c:number,x:number,y:number,z:number,b:number,h:number,d:number,r:number,rx=0)=>{
  const g=new RoundedBoxGeometry(b,h,d,w.high?2:1,r)
  body.add(g.rotateX(rx).translate(x,y,z),c)
 }
 round(rubber,0,.008,0,.555,.016,.495,.005)
 round(black,0,.039,0,.36,.049,.309,.007)
 round(shell,0,.229,0,.401,.335,.366,.015)
 body.box(0x585f62,0,.394,0,.388,.013,.355)
 round(shell,0,.71,0,.401,.625,.366,.015)
 if(w.high)cabinetShade(unit)
 round(0xd8dcdf,0,1.055,-.033,.177,.093,.149,.007)
 body.body(steel,.2,.833,-.122,.002,.011,.011)
 body.body(black,.202,.833,-.122,.002,.006,.006)
 // Left note return, narrow status LCD and pocket. Right intake is level.
 round(steel,-.106,.812,.202,.147,.396,.063,.012)
 round(black,-.106,.825,.233,.133,.361,.017,.007)
 body.box(rubber,-.106,.98,.243,.101,.017,.008)
 body.box(0x9ea5ae,-.106,.988,.248,.096,.003,.003)
 round(rubber,-.106,.704,.244,.102,.069,.021,.006)
 round(steel,-.106,.669,.256,.108,.013,.033,.004)
 body.box(0x444950,-.106,.735,.256,.094,.009,.006)
 for(let j=-5;j<=5;j++)body.box(steel,-.106+j*.008,.696,.255,.002,.032,.002)
 body.box(0x90959a,-.106,.674,.273,.097,.001,.001)
 for(const x of [-.163,-.049])for(const y of [.755,.955]){
  body.add(new T.CylinderGeometry(.0032,.0032,.002,8).rotateX(pi/2).translate(x,y,.242),steel)
  body.box(rubber,x,y,.243,.004,.001,.0005,1.1)
 }
 round(steel,mouth.x,.891,.204,.167,.136,.047,.012)
 round(black,mouth.x,.875,.226,.155,.066,.028,.007)
 body.box(0x1d2129,mouth.x,.848,.241,.136,.004,.005)
 // The feed pictogram remains in the close-up when the portrait display
 // is out of frame. Etched into the front, below the path of the paper.
 const x=mouth.x
 body.panel(steel,[[x-.013,.789,.1837],[x+.013,.789,.1837],[x,.802,.1837]])
 body.box(steel,x,.783,.1837,.009,.012,.0006)
 body.box(steel,x,.755,.1837,.068,.035,.0006)
 body.box(shell,x,.755,.1842,.061,.028,.0005)
 body.add(new T.CircleGeometry(.0105,16).translate(x,.755,.1848),steel)
 for(const s of [-1,1]){
  body.box(steel,x+s*.023,.755,.1848,.003,.014,.0005)
  body.box(0x909ca2,x+s*.074,.903,.2278,.0015,.084,.0008)
  body.box(0xa6b1b8,-.106+s*.055,.855,.2421,.0013,.181,.0008)
 }
 for(let j=0;j<2;j++)body.box(steel,x,.732-j*.005,.1837,.062-j*.004,.002,.0006)
 body.box(0x86929a,x,.948,.228,.136,.002,.001)
 body.box(0x252930,x,.833,.228,.136,.002,.001)
 // Recesses under the reader and LCD frame, batched into the cabinet.
 body.box(0x97a09e,x,.823,.1836,.145,.004,.0012)
 body.box(0x97a09e,-.106,.614,.1836,.125,.004,.0012)
 // 32-inch diagonal, native 9:16. A central trunk joins the two opposing
 // displays; the lower bezel carries two card readers and a 2D scan window.
 const panel=printMap(432,768,()=>{}),lcd=printMap(192,328,()=>{})
 function display(parent:T.Group,map:T.Texture|null,x:number,y:number,z:number,b:number,h:number){
  const plane=new T.Mesh(new T.PlaneGeometry(b,h),new T.MeshBasicMaterial({map,color:map?0xffffff:0x2454e6}))
  parent.add(plane);plane.position.set(x,y,z)
 }
 const logo=printMap(192,42,p=>{
  p.fillStyle='#19233e';p.fillRect(0,0,192,42)
  p.fillStyle='white';p.textAlign='center';p.font='bold 26px sans-serif';p.fillText('CASHMATIC',96,31)
 })
 round(shell,.043,1.399,0,.24,.805*scale,.102,.016)
 // Large, gusseted side bracket on the SelfPay cabinet.
 round(shell,.354,.951,.012,.327,.023,.321,.008)
 // Support the printer stack across the gap above the cantilever.
 body.box(steel,.285,.968,0,.141,.011,.158)
 body.box(shell,.285,1.055,0,.116,.165,.138)
 body.box(0x8e999e,.285,1.137,0,.119,.006,.144)
 for(const dir of [-1,1]){
  for(let j=-3;j<=3;j++)body.box(0x687780,.285+.058*dir,1.055+j*.012,0,.001,.002,.088)
 }
 for(const s of [-1,1]){
  const z=s*.146
  body.panel(0xc9d2db,[[.198,.908,z],[.508,.94,z],[.198,.94,z]])
  body.box(0xced3db,.516,.961,z*.5,.007,.023,.153)
 }
 body.box(0x9ca5ad,-.106,1.015,.207,.079,.014,.025)
 body.box(rubber,-.106,1.022,.207,.072,.003,.018)
 for(let i=0;i<5;i++)body.box(steel,.037*i-.071,.262,.184,.023,.002,.001)
 for(const s of [1,-1]){
  const tilt=-.116*s
  const centre=.202-.226*scale
  const screen=group(unit,centre,1.511,.123*s)
  screen.rotation.set(-.116,s===1?0:pi,0,'YXZ')
  screen.scale.set(scale,scale,1)
  const bezel=build(screen)
  round(shell,centre,1.511,.123*s,.453*scale,.792*scale,.083,.013,tilt)
  round(black,centre,1.517,.167*s,.449*scale,.786*scale,.015,.007,tilt)
  display(screen,panel,0,.019,.053,.399,.708)
  const top=1.511+.394*scale
  body.box(0x4adb5d,.051*s,top+.022,.091*s,.061,.041,.016,0,true)
  body.box(0x218346,.051*s,top+.017,.102*s,.027,.018,.006)
  body.box(0x4f565d,.051*s,top,.091*s,.052,.007,.023)
  for(let i=0;i<10;i++){
   bezel.box(0x535960,-.143+i*.028,-.362,.053,.016,.012,.004)
   bezel.box(0xe4ddca,-.143+i*.028,-.361,.056,.005,.002,.001,0,true)
  }
  bezel.box(0x10141a,.179,-.362,.054,.041,.027,.006)
  bezel.box(0x941623,.179,-.362,.058,.035,.017,.003)
  bezel.box(0xff463f,.179,-.362,.06,.034,.002,.002,0,true)
  bezel.box(0x020303,-.185,-.366,.054,.048,.004,.004)
  for(let i=0;i<3;i++){
   const k=.004+.003*i
   bezel.cable(0xb8c3d4,[[-.195+k*.7,-.351+k,.056],[-.194+k,-.351,.056],[-.195+k*.7,-.351-k,.056]],.00074)
  }
  bezel.finish()
  // Two accessory bodies. Leave both POS cradles empty and fit the
  // thermal paper mechanism only to the customer-facing side.
  round(shell,.285,1.362,.095*s,.169,.445,.187,.013)
  round(steel,.285,1.434,.194*s,.164,.292,.022,.008)
  round(rubber,.285,1.226,.177*s,.151,.153,.049,.008)
  round(black,.285,1.151,.199*s,.158,.018,.087,.006)
  for(const k of [-1,1]){
   body.box(steel,.285+k*.069,1.19,.206*s,.008,.072,.021)
   body.body(0x979b9d,.285+k*.051,1.244,.202*s,.004,.004,.002)
  }
  body.box(black,.285,1.439,.206*s,.097,.022,.008)
  body.box(0x878d9e,.285,1.427,.207*s,.096,.003,.004)
  for(let j=-3;j<=3;j++)body.box(black,.285+j*.013,1.539,.2055*s,.008,.003,.0015)
  body.box(0xc3cdd1,.285,1.461,.206*s,.116,.0015,.002)
  if(s<0){
   body.box(0x535960,.285,1.439,-.211,.092,.017,.003)
   const rear=group(unit,.285,1.386,-.206)
   rear.rotation.y=pi;display(rear,logo,0,0,0,.084,.018)
  }
 }
 body.finish()
 display(unit,lcd,-.106,.855,.243,.104,.177)
 display(unit,logo,.084,.634,.184,.076,.017)
 display(unit,logo,.285,1.386,.206,.084,.018)
 const glass=panel
 const money=new Intl.NumberFormat(w.lang??(w.it?'it':'en'),{style:'currency',currency:'EUR'})
 const feed=dispenser(w,unit)
 let last=-1
 const cost=(n:number)=>money.format(n*kiosk.price)
 const print=receipt(unit,cost)
 function update(time:number,count:number,settled:number){
  feed(time,count,settled);print(time,count,w.reduced)
  if(last===4*count+settled||!glass||!lcd)return
  last=4*count+settled
  for(const [map,large] of [[glass,true],[lcd,false]] as const){
   const canvas=map.image as HTMLCanvasElement
   paintBalance(canvas.getContext('2d')!,canvas.width,canvas.height,large,count,settled,cost)
   map.needsUpdate=true
  }
 }
 update(0,0,0)
 return {update,cost}
}

// Both displays use the same balance. Repaint on a change of count only.
function paintBalance(c:CanvasRenderingContext2D,b:number,h:number,large:boolean,count:number,settled:number,cost:(n:number)=>string){
 const {paid,total,notes}=balanceDisplay(count,settled,cost)
 c.save()
 const blue=c.createLinearGradient(0,0,b,h)
 blue.addColorStop(0,paid?'#042838':'#071e5d')
 blue.addColorStop(.54,paid?'#00705a':'#1256d4')
 blue.addColorStop(1,paid?'#023f38':'#061c5e')
 c.fillStyle=blue;c.fillRect(0,0,b,h)
 const glass=c.createLinearGradient(0,0,b*.66,h*.49)
 glass.addColorStop(0,'#c6ebff32');glass.addColorStop(.36,'#d7f0ff08')
 glass.addColorStop(.381,'#d7f0ff17');glass.addColorStop(.41,'#d7f0ff17')
 glass.addColorStop(.422,'#d7f0ff07');glass.addColorStop(1,'#c1dfff00')
 c.fillStyle=glass;c.fillRect(0,0,b,h)
 c.strokeStyle='#020c2744';c.lineWidth=7;c.strokeRect(0,0,b,h)
 c.fillStyle='#061d43a8';c.strokeStyle='#afe5ff55';c.lineWidth=large?2:1
 c.beginPath();c.roundRect(b*.035,h*(large?.405:.22),b*.93,h*(large?.405:.54),b*.045)
 c.fill();c.stroke()
 c.fillStyle='white';c.textAlign='center';c.textBaseline='middle'
 c.font='900 '+(large?36:20)+'px sans-serif'
 c.fillText('CASHMATIC',b*.5,h*(large?.108:.126),b*.85)
 if(large){
  c.save();c.translate(b*.5,h*.275)
  c.lineWidth=4;c.lineCap='round';c.lineJoin='round'
  c.strokeStyle=paid?'#adffe2':'#d5efff';c.beginPath()
  c.arc(0,0,66,0,2*pi);c.stroke()
  if(paid){
   c.lineWidth=7;c.beginPath();c.moveTo(-26,0);c.lineTo(-8,18);c.lineTo(28,-20);c.stroke()
  }else{
   c.strokeRect(-25,-36,50,72)
   for(let j=-2;j<=2;j++){
    c.beginPath();c.moveTo(-13,j*11);c.lineTo(j===2?3:14,j*11);c.stroke()
   }
  }
  c.restore()
 }
 c.font='900 '+(large?69:44)+'px sans-serif'
 c.fillText(total,b*.5,h*(large?.518:.35),b*.86)
 c.fillStyle=paid?'#adffe2':'#dbf2ff'
 c.font='bold '+(large?36:24)+'px sans-serif'
 c.fillText(notes,b*.5,h*(large?.625:.516),b*.84)
 for(let j=0;j<count;j++){
  c.fillStyle=j<settled?'#88ffbb':'#ffffff54';c.beginPath()
  c.roundRect(b*(.41+(j-(count-1)*.5)*.212),h*(large?.724:.648),b*.18,b*.032,b*.016)
  c.fill()
 }
 c.restore()
}
