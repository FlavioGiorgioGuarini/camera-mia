import * as T from 'three'
import {aisle,groceries,kiosk,panel} from './rome-basket'
import {prng,pi,tau,sign,vec,halo,type Art} from './rome-art'
import {stock} from './rome-stock'
import {printMap} from './rome-pantry'

export function* fixtures(a:Art,g:T.Group){
  const box=a.box.bind(a)
  // Retract the mural and all its trim as one piece to reveal the landing.
  const shutter=new T.Group()
  shutter.name='03:17 / aqueduct';g.add(shutter)
  box(shutter,0x304341,0,1.9,6.2,12,4,.2)
  box(g,0x263336,0,3.8,0,12,.1,12.5,0,'stone')
  for(let k=-6;k<=6;k++){
    box(g,0x121f21,k,3.72,0,.029,.041,12.2)
    box(g,0x121f21,0,3.72,k,12.2,.041,.03)
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)a.rod(g,vec(s*(4.42+i*.082),3.48,-6.14),vec(s*(4.42+i*.082),3.48,6.12),.052,i===3?0x562e1e:0x212425,'iron')
  }
  backWall(shutter,a)
  service(a,g)
  // Separate the wall panel from the drinks cabinet, even before GLTF is ready.
  const {x,y,z}=panel
  box(g,0x0b191b,x+.152,y,z,.17,1.66,1.26,0,'iron')
  for(const s of [-1,1]){
    box(g,0x5dffc0,x+.048,y,z+s*.601,.032,1.66,.018,0,'light')
    box(g,0x304340,x+.078,y+s*.512,z,.052,.04,1.15,0,'iron')
  }
  sign(g,'B / 02   ·   GARAGE',x+.046,2.185,z,1.15,.237,'#a4ffd9','#00342b',-pi/2)
  sign(g,'PIN   /   • • • • • •',x+.046,.873,z,1.15,.235,'#85ffd8','#062923',-pi/2)
  sign(g,'B / 02',x+.06,1.527,z,.84,.21,'#acfbe1','#102824',-pi/2)
  sign(g,'B / 02   ↗',3.25,.214,1.68,1.22,.13,'#6effbd','#06231d')
  yield
  for(const s of [-1,1]){
    box(g,0x0e2830,6*s,1.9,0,.2,4,12.5)
    for(let i=-5;i<=5;i++){
      box(g,0x142627,s*5.58,1.3,i,.8,2.6,.96)
      box(g,0x34635f,s*5.19,1.3,i,.04,2.37,.85,0,'iron')
      for(let j=0;j<5;j++)box(g,0x203438,s*5.161,1.35,i+(j-2)*.173,.015,2.18,.013,0,'iron')
      for(let j=0;j<5;j++){
        box(g,0xc0c8b9,s*5.08,.32+j*.4,i,.27,.03,.87)
      }
    }
    for(let i=0;i<5;i++){
      box(g,0x354041,s*2.7,3.63,i*2.5-5,.38,.15,1.95)
      box(g,i===2&&s<0?0x518c89:0xe6fff6,s*2.7,3.53,i*2.5-5,.29,.04,1.8,0,'light')
    }
    const l=new T.PointLight(s<0?0x7affd7:0xffdcb7,19,10,1.8);l.position.set(s*2.6,3,-.6);g.add(l)
    box(g,0x0b161b,s*3.48,1.36,-5.7,3.55,2.7,.45)
    box(g,0x13292d,s*3.76,1.94,-6.18,4.52,4,.19)
    sign(g,s<0?'深夜 24 • NIGHT':'ROMA • 03 17',s*3.42,2.4,-5.44,2.8,.4,'#ffb9a2','#461722')
    for(let k=0;k<8;k++)box(g,0x274947,s*3.5,.25+k*.25,-5.4,3.3,.19,.1)
  }

  box(g,0x162224,0,3.29,-6.16,3.16,1.28,.19)
  sign(g,'出口    •    USCITA',0,3.04,-6.05,3.2,.58,'#baffdf','#144036')
  for(const [i,p] of groceries.entries()){
    const x=aisle(i)
    box(g,0x25383d,x,.45,0,1.8,.9,3.3)
    box(g,0x597369,x,.94,0,1.96,.11,3.42,0,'stone')
    for(const dir of [-1,1]){
      box(g,0x122127,x+dir*.932,.51,0,.061,.793,3.25)
      box(g,0x9aa79b,x+dir*.904,.73,0,.025,.18,3.25)
      box(g,0x4b5651,x+dir*.906,.96,0,.027,.059,3.31)
      box(g,0x192621,x+dir*.932,.26,0,.062,.032,3.24)
    }
    for(let j=-4;j<=4;j++)box(g,0x273c39,x+j*.214,.201,1.654,.146,.094,.021)
    box(g,0x243232,x,.914,1.716,1.785,.083,.012)
    for(let j=-2;j<=2;j++)box(g,0x384849,x+j*.379,.914,1.726,.228,.076,.021)
    box(g,0x132122,x,2.573,.06,2.34,.604,.102)
    box(g,p.ink,x,.7,1.66,1.78,.12,.03,0,'light')
    for(const dir of [-1,1])box(g,0x465854,x,.7+dir*.057,1.669,1.79,.009,.019)

    const tag=aislePrint(i)
    for(const dir of [-1,1]){
     const signboard=new T.Mesh(new T.PlaneGeometry(2.26,.526),tag)
     signboard.position.set(x,2.57,.06+dir*.057)
     if(dir<0)signboard.rotation.y=pi
     g.add(signboard)
     const end=new T.Mesh(new T.PlaneGeometry(1.47,.344),tag)
     end.position.set(x,.461,1.67*dir);if(dir<0)end.rotation.y=pi
     g.add(end)
     a.rod(g,vec(x+dir*.88,2.8,.12),vec(x+dir*.88,3.78,.12),.018,0x647679)
     a.put(g,'pool',0x050c0f,x,.005,dir*1.52,3.68,1,1.93,0,'shade')
     a.put(g,'pool',p.ink,x,.006,dir*1.686,2.4,1,1.67,0,'sheen')
    }
    for(let k=0;k<8;k++)box(g,0x424f49,x-.864+k*.247,.996,0,.009,.003,3.25)
    for(let k=-4;k<=4;k++)box(g,0x132323,x+k*.21,.156,1.654,.159,.059,.022)
    halo(g,p.ink,x,.815,1.79,1.5,.6,.154)
  }
  shelfPrices(g)
  yield
  refrigerate(a,g)
  yield
  yield* stock(g,a)
}
// One shared paper insert for the fifteen metal price clips.
function shelfPrices(g:T.Group){
 const map=printMap(216,68,c=>{
  c.fillStyle='#fffae7';c.fillRect(0,0,216,68)
  c.fillStyle='#126253';c.fillRect(0,0,15,68);c.fillRect(201,0,15,68)
  c.fillStyle='#092b2c';c.font='900 57px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.fillText(kiosk.price+' €',108,32,158)
 })
 if(!map)return
 const inserts=new T.InstancedMesh(new T.PlaneGeometry(.221,.068),new T.MeshBasicMaterial({map,toneMapped:false}),groceries.length*5)
 const m=new T.Matrix4()
 for(let i=0;i<groceries.length;i++)for(let j=-2;j<=2;j++)
  inserts.setMatrixAt(i*5+j+2,m.makeTranslation(aisle(i)+j*.379,.914,1.738))
 g.add(inserts)
}
function aislePrint(i:number){
 const item=groceries[i]
 const map=printMap(960,224,c=>{
  c.fillStyle=item.dark;c.fillRect(0,0,960,224)
  c.fillStyle=item.color;c.fillRect(0,0,194,224)
  const acrylic=c.createLinearGradient(0,0,0,224)
  acrylic.addColorStop(0,'#ffffff34');acrylic.addColorStop(.21,'#ffffff08')
  acrylic.addColorStop(.23,'#ffffff00');acrylic.addColorStop(1,'#080e233c')
  c.fillStyle=acrylic;c.fillRect(0,0,960,224)
  c.strokeStyle=item.light;c.lineWidth=3;c.strokeRect(7,7,946,210)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#fffcf0';c.font='900 130px system-ui';c.fillText(item.mark,97,108,149)
  c.font='900 120px system-ui';c.fillText(item.word,469,87,505)
  c.fillStyle=item.light;c.font='bold 36px monospace';c.fillText('0'+(i+1)+'  /  03:17  •  ROMA',469,179,492)
  c.beginPath();c.roundRect(746,26,188,172,18);c.fill()
  c.fillStyle=item.dark;c.font='900 91px system-ui';c.fillText(kiosk.price+' €',840,108,162)
 })
 return new T.MeshBasicMaterial({map,toneMapped:false})
}

// A night-shift coffee station and an old warming oven in the left alcove.
function service(a:Art,g:T.Group){
 const box=a.box.bind(a),x=-1.89,z=-4.76
 box(g,0x293535,x,.477,z,.884,.914,.772)
 box(g,0x39463d,x,.026,z,.851,.052,.749,0,'iron')
 box(g,0x97a597,x,.948,z,.932,.048,.8,0,'iron')
 box(g,0x172326,x,.974,z,.915,.005,.789)
 for(const s of [-1,1]){
  box(g,0x5c6358,x+s*.212,.484,z+.395,.417,.828,.021)
  box(g,0xc0c0b2,x+s*.212,.77,z+.424,.206,.014,.024,0,'iron')
 }
 for(let n=0;n<9;n++)box(g,0x162224,x-.176+n*.044,.243,z+.406,.01,.17,.002)
 a.put(g,'pool',0x050c0f,x,.005,z,1.66,1,1.51,0,'shade')
 const cx=x-.173
 box(g,0x707473,cx,1.175,z-.047,.496,.398,.491,0,'iron')
 box(g,0x101619,cx,1.182,z+.209,.488,.371,.038)
 box(g,0x1e2b2c,cx-.041,1.175,z+.23,.357,.284,.01)
 box(g,0x845d41,cx-.056,1.175,z+.236,.291,.212,.003)
 for(let n=0;n<23;n++)box(g,0x34292b,cx-.056,1.075+n*.009,z+.239,.293,.005,.003)
 box(g,0xbdc7bb,cx+.114,1.173,z+.271,.023,.274,.021,0,'iron')
 for(const d of [-1,1])box(g,0x818b80,cx+.114,1.173+d*.116,z+.251,.023,.018,.041,0,'iron')
 for(let j=0;j<2;j++)a.put(g,'round',0xb7ae89,cx+.187,1.1+j*.085,z+.239,.056,.031,.056,0,'iron',pi/2)
 sign(g,'0:17',cx+.187,1.29,z+.229,.083,.045,'#99ffe6','#0c1a14')
 // The working brewer occupies the right half of this counter.
 const cup=new T.CylinderGeometry(.044,.029,.103,16,1,true)
 const paper=new T.MeshStandardMaterial({color:0xe9d8b7,roughness:.79,side:T.DoubleSide})
 for(const [j,ox] of [x-.279,x-.164].entries()){
  const y=1.378,d=z+.042
  const shell=new T.Mesh(cup,paper)
  shell.position.set(ox,y+.051,d);g.add(shell)
  a.put(g,'round',0x793329,ox,y+.054,d,.079,.031,.079)
  for(let n=0;n<8+j*3;n++){
   a.put(g,'round',0xc3b093,ox,y+.099+n*.008,d,.086,.009,.086)
   a.put(g,'round',0xf3ecd1,ox,y+.104+n*.008,d,.091,.004,.091)
  }
  a.put(g,'round',0xb7a180,ox,y+.107+(7+j*3)*.008,d,.078,.001,.078,0,'iron')
 }
 // A half-open box of paper stirrers, loose sachets and a dog-eared receipt.
 box(g,0xb38b5d,x-.382,1.444,z+.091,.057,.14,.085)
 for(let k=0;k<11;k++)box(g,0xe3c7a2,x-.402+(k%4)*.013,1.531,z+.066+Math.floor(k/4)*.023,.008,.123+k*.004,.004,0,'matte',0,(k%4-1.5)*.09)
 for(let n=0;n<4;n++)box(g,n%2?0xa64e53:0xe1dfb8,x+.206+n*.041,.977+n*.001,z+.261,.062,.002,.091,.23*n-.5)
 box(g,0xf6f1db,x-.09,.977,z+.32,.087,.002,.156,-.19)
 for(let j=0;j<9;j++)box(g,0x626765,x-.082-j*.002,.9782,z+.263+j*.011,.062-j%3*.009,.0003,.002,-.19)
}

// A limited-ink silkscreen for the otherwise blank wall opposite the exit.
// The night tram, aqueduct and overhead cables run across the tiled panels.
function backWall(g:T.Group,a:Art){
 const map=printMap(1536,448,c=>{
  const r=prng(753)
  const sky=c.createLinearGradient(0,0,0,448)
  sky.addColorStop(0,'#1d3344');sky.addColorStop(1,'#c89581')
  c.fillStyle=sky;c.fillRect(0,0,1536,448)
  c.beginPath();c.arc(1151,183,118,0,tau);c.fillStyle='#ffcb96';c.fill()
  for(let n=0;n<21;n++){
   c.fillStyle='#e7e1af55';c.fillRect(658+r()*879,87+r()*171,33+r()*242,1+r()*4)
  }
  for(let x=510;x<1536;x+=38){
   const y=188+r()*91
   c.fillStyle='#514354';c.fillRect(x,y,38,204);c.fillRect(x+8,y-r()*18,16,20)
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    if(r()<.73)continue
    c.fillStyle='#ebba82';c.fillRect(x+2+j*9,y+6+k*17,4,8)
   }
  }
  c.fillStyle='#203041'
  c.fillRect(0,352,1536,96)
  for(let j=0;j<14;j++){
   const x=j*121-15
   c.beginPath();c.moveTo(x,314);c.lineTo(x,375);c.lineTo(x+19,375)
   c.arc(x+70,371,51,pi,2*pi);c.lineTo(x+121,285);c.lineTo(x,285);c.fill()
  }
  c.fillStyle='#c95451';c.fillRect(724,239,317,44)
  c.fillStyle='#e8ca9d';c.fillRect(727,270,309,3)
  for(let n=0;n<16;n++)c.fillRect(731+19*n,246,14,16)
  c.lineWidth=2;c.strokeStyle='#131c27'
  for(let x=701;x<1550;x+=311){
   c.fillStyle='#131c27';c.fillRect(x,65,6,221);c.fillRect(x-31,88,66,5)
   for(let n=0;n<4;n++){
    c.beginPath();c.moveTo(x,91+n*18)
    c.quadraticCurveTo(x+177,216+n*6,x+311,91+n*18);c.stroke()
   }
  }
  c.fillStyle='#112933';c.fillRect(0,0,623,448)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#efbda3';c.font='900 48px system-ui';c.fillText('深 夜  商 店',311,79)
  c.fillStyle='#faf0cd';c.font='900 166px monospace';c.fillText('03:17',311,222)
  c.font='700 36px monospace';c.fillText('KONBINI  /  ROMA',311,363)
  for(let k=0;k<4000;k++){
   c.fillStyle=k%2?'#ffffff20':'#0a1a1b28';c.fillRect(r()*1536,r()*448,1+r()*4,2)
  }
  c.lineWidth=4;c.strokeStyle='#e2d9bc';c.strokeRect(17,17,1502,414)
 })
 const wall=new T.Mesh(new T.PlaneGeometry(7.84,2.24),new T.MeshBasicMaterial({map}))
 wall.position.set(0,1.842,6.072);wall.rotation.y=pi;g.add(wall)
 for(const x of [-3.96,3.96])a.box(g,0x1b2b2d,x,1.842,6.054,.068,2.318,.081,0,'iron')
 for(const y of [.694,2.987])a.box(g,0x8e958b,0,y,6.054,8,.07,.081,0,'iron')
 a.box(g,0x132427,0,.273,6.05,10.4,.53,.112)
 a.box(g,0xa69b85,0,.49,5.984,10.4,.041,.045,0,'iron')
 a.box(g,0x18272b,0,3.27,5.986,7.47,.128,.213,0,'iron')
 a.box(g,0xffefd7,0,3.228,5.869,7.26,.032,.039,0,'light')
}

// Texture rather than individual geometry for label rolls and condensation.
function coldTags(a:Art,g:T.Group){
 const map=printMap(768,64,c=>{
  const r=prng(28419)
  c.fillStyle='#192e32';c.fillRect(0,0,768,64)
  for(const [j,x] of [86,474].entries()){
   c.fillStyle=j?'#e1e9d8':'#f3d37e';c.fillRect(x,3,179,58)
   c.fillStyle='#182523';c.font='900 22px monospace';c.fillText(j?'02':'01',x+14,31)
   c.font='800 14px monospace';c.fillText('03:17',x+9,48)
   for(let n=0;n<27;n++)c.fillRect(x+61+n*4,11,1+r()*2,39)
  }
 })
 const tickets=new T.InstancedMesh(new T.PlaneGeometry(.871,.039),new T.MeshBasicMaterial({map}),110)
 const p=new T.Object3D()
 let n=0
 for(const dir of [-1,1]){
  p.rotation.y=-dir*pi/2
  for(let i=-5;i<=5;i++)for(let j=0;j<5;j++){
   const y=.32+.4*j
   a.box(g,0x26373b,dir*4.953,y,i,.027,.049,.9)
   p.position.set(dir*4.938,y,i);p.updateMatrix()
   tickets.setMatrixAt(n++,p.matrix)
  }
 }
 g.add(tickets)
}
function refrigerate(a:Art,g:T.Group){
 const map=printMap(384,896,c=>{
  const r=prng(8281)
  const mist=c.createLinearGradient(0,0,384,0)
  for(const [x,tint] of [[0,'#e3fffea1'],[.11,'#ccfffd27'],[.24,'#0d222709'],[.7,'#10263206'],[.91,'#b3f1e021'],[1,'#b5ffed72']] as const)mist.addColorStop(x,tint)
  c.fillStyle=mist;c.fillRect(0,0,384,896)
  for(let i=0;i<2400;i++){
   const x=r()*384,y=r()*896
   if(x>39&&x<344&&r()<.86)continue
   const radius=.49+r()**3*2.7
   if(radius>2.8&&r()<.18){
    c.fillStyle='#e7fff841';c.fillRect(x,y-48*r(),radius*.7,43)
   }
   c.fillStyle='#09212439';c.beginPath();c.arc(x,y,radius,0,tau);c.fill()
   c.fillStyle='#defffca1';c.fillRect(x-radius*.66,y-radius*.5,radius*.79,radius*.62)
  }
  c.save();c.transform(1,0,-.3,1,0,0)
  const gleam=c.createLinearGradient(0,0,0,896)
  gleam.addColorStop(0,'#e3fff660');gleam.addColorStop(.24,'#defffe0e')
  gleam.addColorStop(.62,'#feffe614');gleam.addColorStop(1,'#cffcee00')
  c.fillStyle=gleam
  for(const x of [251,263,338,432])for(const y of [0,452])c.fillRect(x,y,x===263?61:8,441)
  c.restore()
 })
 const glass=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.76})
 const geo=new T.PlaneGeometry(.923,2.127)
 const box=a.box.bind(a)
 coldTags(a,g)
 for(const dir of [-1,1]){
  const panel=new T.InstancedMesh(geo,glass,11),p=new T.Object3D()
  p.rotation.y=-dir*pi/2
  for(let i=-5;i<=5;i++){
   p.position.set(dir*4.925,1.357,i);p.updateMatrix();panel.setMatrixAt(i+5,p.matrix)
   const cool=dir<0?i<-2:i>2,dead=i===-2&&dir===1
   const lamp=dead?0x2d4648:cool?0xffead1:0xaffff1
   box(g,0x162224,dir*4.897,1.31,i-.478,.08,2.57,.049,0,'iron')
   box(g,0x667376,dir*4.85,1.31,i-.478,.023,2.57,.016,0,'iron')
   box(g,0x133237,dir*4.907,1.343,i+.471,.047,2.11,.031)
   for(const y of [1.052,1.587]){
    box(g,0x313730,dir*4.863,y,i-.39,.115,.045,.043,0,'iron')
    box(g,0x708482,dir*4.791,y,i-.39,.032,.041,.039,0,'iron')
   }
   box(g,0xadc2bb,dir*4.81,1.318,i-.39,.035,.583,.035,0,'iron')
   box(g,0x3c4749,dir*4.815,1.318,i-.39,.028,.391,.038)
   box(g,0x445652,dir*5.037,.155,i,.355,.28,.97,0,'iron')
   box(g,0x121c22,dir*4.849,.147,i,.025,.173,.855)
   for(let k=0;k<6;k++)box(g,0x586365,dir*4.828,.088+k*.025,i,.02,.007,.846,0,'iron',0,dir*.15)
   box(g,0x283637,dir*5.061,2.502,i,.397,.203,.971)
   box(g,0x8c9789,dir*4.856,2.413,i,.029,.036,.962,0,'iron')
   box(g,lamp,dir*4.962,2.381,i,.075,.025,.855,0,'light')
   box(g,lamp,dir*4.975,1.346,i+.419,.017,2.024,.016,0,'light')
   box(g,0x0d1d1c,dir*4.851,2.506,i+.281,.024,.069,.154)
   box(g,dead?0x9b3731:0x8affcc,dir*4.835,2.506,i+.291,.006,.02,.037,0,'light')
   if(!dead)a.put(g,'pool',cool?0xebc19c:0x50e2da,dir*4.89,.01,i,2.33,1,2.53,0,'sheen')
  }
  g.add(panel)
 }
 // Missing diffuser and a few exposed filaments over the tills.
 for(const x of [-2.7,2.7])for(let i=-2;i<=2;i++){
  a.box(g,0x283739,x,3.495,i*2.5,.021,.036,1.8)
  for(const z of [-.84,.84])a.box(g,0x354548,x,3.497,i*2.5+z,.34,.057,.039)
  halo(g,x<0?0x8affda:0xffe9bd,x,3.457,i*2.5,2.58,1.13,.14)
 }
}
