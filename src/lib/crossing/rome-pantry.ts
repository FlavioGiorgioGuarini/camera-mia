import * as T from 'three'
import {grip} from './rome-grip'
import {groceries,aisle,ease} from './rome-basket'
import {group,prng,vec,pi,tau,type Art} from './rome-art'
import type {World} from './api'

type Paint=CanvasRenderingContext2D
export function printMap(width:number,height:number,draw:(c:Paint)=>void){
 if(typeof document==='undefined')return null
 const paper=document.createElement('canvas');paper.width=width;paper.height=height
 const c=paper.getContext('2d')!
 draw(c)
 const map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function ink(c:Paint,txt:string,x:number,y:number,px:number,fill:string,w:number,family='system-ui'){
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=fill;c.font='900 '+px+'px '+family;c.fillText(txt,x,y,w)
}
function medallion(c:Paint,x:number,y:number,r:number,fill:string,text:string){
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 c.lineWidth=r*.04;c.strokeStyle='#ffefb0';c.stroke()
 ink(c,text,x,y,r*1.35,'#201421',r*1.54)
}
function printPack(i:number){
 const {word,mark,color,dark,light}=groceries[i],rice=i===2
 return printMap(1024,640,c=>{
  const rand=prng(801+i)
  if(rice){
   c.fillStyle='#cec3a4';c.fillRect(0,0,1024,640)
   for(let j=0;j<4850;j++){
    const x=rand()*1024,y=rand()*640
    c.fillStyle=['#a2967b','#f2e7ca','#d8cdb5','#ede4d6','#b0ac91'][Math.floor(rand()*5)]
    c.beginPath();c.ellipse(x,y,6+rand()*12,5,rand()*3,0,tau);c.fill()
   }
   c.fillStyle='#1b2824';c.fillRect(351,190,322,460)
   for(let j=0;j<9000;j++){
    c.fillStyle=rand()<.52?'#85aa7c38':'#11131977';c.fillRect(351+rand()*317,190+rand()*450,rand()*7,rand()*12)
   }
   c.fillStyle='#151a1c';c.fillRect(480,0,64,200)
   for(let k=0;k<6;k++){
    c.beginPath();c.moveTo(512,k*32+4);c.lineTo(493,k*32+25);c.lineTo(531,k*32+25);c.fillStyle='#da5032';c.fill()
   }
   c.save();c.translate(61.44,68);c.scale(.88,.88)
   c.fillStyle='#f8edd3';c.beginPath();c.roundRect(303,200,418,290,27);c.fill()
   ink(c,'おむすび',512,247,57,dark,364);ink(c,word,512,408,53,dark,360)
   ink(c,'ROMA   /   03:17   •   03',512,460,24,dark,347,'monospace')
   medallion(c,512,324,49,'#48ed9c',mark)
   c.restore()
   // Folded cellophane catches the strip lights at the side seams.
   for(const side of [-1,1]){
    c.save();c.translate(512,0);c.scale(side,1)
    for(let n=0;n<12;n++){
     c.beginPath();c.moveTo(91+n*3,96)
     c.lineTo(451-n*2,551);c.lineTo(317,590)
     c.strokeStyle=n%2?'#ffffff6c':'#100d1348';c.lineWidth=.4+rand()*2;c.stroke()
    }
    const film=c.createLinearGradient(235,440,378,350)
    film.addColorStop(0,'#fffffd00');film.addColorStop(.54,'#ffffff02')
    film.addColorStop(.62,'#ffffff71');film.addColorStop(1,'#ffffff00')
    c.fillStyle=film;c.fillRect(0,0,512,640);c.restore()
   }
  }else{
   const foil=c.createLinearGradient(0,0,0,640)
   foil.addColorStop(0,dark);foil.addColorStop(.28,color);foil.addColorStop(.7,color);foil.addColorStop(1,dark)
   c.fillStyle=foil;c.fillRect(0,0,1024,640)
   if(i===1){
    for(let j=0;j<9;j++){
     c.save();c.translate(35+j*119,290+rand()*230);c.rotate(rand()*.7-.35)
     c.lineWidth=3;c.strokeStyle='#e7e4a775';c.beginPath()
     c.moveTo(0,70);c.lineTo(0,-262);c.stroke()
     for(let k=0;k<8;k++){
      const side=k%2?-1:1
      c.fillStyle=k%3?'#e7e4a766':'#bdf5cd3f';c.beginPath()
      c.ellipse(side*23,26-k*35,34,11,side*-.77,0,tau);c.fill()
     }
     c.restore()
    }
   }else for(let j=0;j<29;j++){
    c.strokeStyle=j%4===0?light+'b2':dark+'aa'
    c.lineWidth=j%4===0?2:6
    c.beginPath()
    for(let k=0;k<=128;k++){
     const x=k*8,y=125+j*13+86*Math.sin(x*.01227+i+j*.066)+42*Math.cos(x*.02454+j*.1)
     c.lineTo(x,y)
    }
    c.stroke()
   }
   c.fillStyle=dark;c.fillRect(330,342,364,182)
   medallion(c,512,216,120,light,mark)
   ink(c,word,512,404,76,'#fff6d4',333)
   ink(c,'ROMA    •    03:17',512,483,24,light,290,'monospace')
   for(const x of [180,844]){
    ink(c,'0'+(i+1),x,166,103,light,144)
    ink(c,i===1?'330 ml':'240 ml',x,230,25,light,144,'monospace')
    for(let n=0;n<34;n++)c.fillRect(x-82+5*n,360,1+rand()*3,93)
   }
   for(const y of [26,35,590,612])c.fillRect(0,y,1024,3)
   for(let j=0;j<63;j++){
    const x=rand()*1024,y=rand()*640,r=rand()*5+2
    c.fillStyle='#0c142351';c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    c.fillStyle='#f4fff5a9';c.fillRect(x-r*.5,y-r*.56,r*.64,r*.41)
   }
  }
  for(let n=0;n<14500;n++){c.fillStyle=rand()<.5?'#fff9df1a':'#10091721';c.fillRect(rand()*1024,rand()*640,2,2)}
 })
}
// Round the three corners and bevel the sealed edges of the rice pouch.
function musubi(fine:boolean){
 const s=new T.Shape()
 s.moveTo(-.081,-.079);s.lineTo(.081,-.079);s.quadraticCurveTo(.104,-.079,.092,-.055)
 s.lineTo(.013,.083);s.quadraticCurveTo(0,.103,-.013,.083);s.lineTo(-.092,-.055);s.quadraticCurveTo(-.104,-.079,-.081,-.079)
 const g=new T.ExtrudeGeometry(s,{depth:.062,bevelEnabled:true,bevelThickness:.009,bevelSize:.006,bevelSegments:fine?3:1,curveSegments:fine?5:3}).translate(0,0,-.031)
 const {position:p,uv}=g.attributes
 for(let k=0;k<p.count;k++){
  const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
  p.setZ(k,z*(1+.11*Math.cos(y*32)*Math.cos(x*37)))
  uv.setXY(k,.5+x/.22*(z<-.031?-1:1),.47+y/.197)
 }
 g.computeVertexNormals();return g
}

// A drawn aluminium rim, recessed lid and pull tab on the soda. The matcha
// silhouette has sloping shoulders, a pressed PET base and a ribbed closure.
function product(a:Art,shop:T.Group,i:number,high:boolean){
 const tea=i===1,rice=i===2,x=aisle(i),h=rice?.068:tea?.109:.092
 const selected=group(shop,x,1.047+h,1.485)
 selected.name='03:17 / '+groceries[i].word
 const center=selected.position.clone()
 a.box(shop,0x0d1d1e,x,1.014,1.484,.441,.047,.36,0,'iron')
 a.box(shop,groceries[i].ink,x,1.04,1.483,.431,.01,.35,0,'light')
 a.box(shop,0x29413c,x,1.045,1.483,.4,.003,.326)
 a.put(shop,'pool',0x0c171c,x,1.048,1.485,.25,1,.194,0,'shade')
 const map=printPack(i)
 const surface=new T.MeshStandardMaterial({map,roughness:rice?.33:.27,metalness:rice?.025:tea?.05:.3,emissiveMap:map,emissive:0xffffff,emissiveIntensity:map?.26:0})
 const count=high?48:28
 if(rice){
  selected.add(new T.Mesh(musubi(high).scale(.79,.76,.76),surface))
  // Crimping on both side seams, folded corners, break-away paper tab.
  for(const s of [-1,1]){
   a.box(selected,0xe5dfcf,s*.044,.006,0,.002,.117,.059,0,'iron',0,s*.533)
   for(let j=0;j<13;j++){
    const t=j/12
    a.box(selected,0xaba690,s*(.069-.05*t),-.04+.09*t,.001,.005,.0013,.058,0,'matte',0,s*.533)
   }
  }
  a.box(selected,0x192926,0,.068,.001,.023,.023,.007)
  a.box(selected,0xeee4da,0,.076,.005,.014,.002,.001)
 }else{
  const tube=new T.CylinderGeometry(.0404,.0404,tea?.131:.154,count,1,true,-pi)
  if(tea)tube.translate(0,-.0215,0)
  selected.add(new T.Mesh(tube,surface))
  const profile=tea?
   [[0,-.098],[.026,-.106],[.035,-.106],[.038,-.102],[.039,-.093],[.037,-.091],[.0395,-.088],[.0395,.046],[.04,.05],
    [.0395,.054],[.0368,.057],[.039,.061],[.038,.064],[.036,.067],[.026,.08],[.018,.083],[.016,.087],[.019,.089],[.019,.09],[.016,.09],[.016,.102],[0,.102]]:
   [[0,-.086],[.024,-.088],[.029,-.092],[.033,-.092],[.034,-.088],[.0399,-.076],[.0399,.077],[.034,.085],[.035,.089],
    [.034,.091],[.032,.091],[.031,.087],[.029,.085],[.028,.088],[0,.088]]
  const foil=new T.MeshStandardMaterial({color:tea?0x72933e:0xe2e1d7,roughness:tea?.22:.29,metalness:tea?.11:.54})
  const press=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),count)
  selected.add(new T.Mesh(press,foil))
  if(tea){
   a.put(selected,'round',0xd1ce92,0,.099,0,.036,.018,.036)
   a.put(selected,'round',0x194331,0,.091,0,.037,.003,.037)
   for(let i=0;i<32;i++){
    const t=tau*i/32
    a.box(selected,0x979368,.018*Math.sin(t),.1,.018*Math.cos(t),.0008,.014,.001,t)
   }
   for(let i=0;i<6;i++)a.put(selected,'round',0x91a356,.021*Math.sin(tau*i/6),-.104,.021*Math.cos(tau*i/6),.022,.01,.022)
  }else{
   const tab=new T.Mesh(new T.TorusGeometry(.008,.0022,6,20).rotateX(pi/2),foil)
   tab.scale.z=1.38;tab.position.set(.001,.09,-.007);selected.add(tab)
   a.put(selected,'round',0x334040,0,.0881,.015,.022,.0006,.023)
   a.put(selected,'round',0xd7d8d1,0,.09,.003,.008,.003,.008,0,'iron')
  }
 }
 const fingers=grip(i,high)
 selected.add(fingers.mesh);fingers.mesh.visible=false
 return {selected,center,fingers}
}

export function* groceries3d(w:World,shop:T.Group,a:Art){
 const rack:ReturnType<typeof product>[]=[]
 for(let i=0;i<groceries.length;i++){rack.push(product(a,shop,i,w.high));yield}
 const rot=new T.Quaternion(),orientation=new T.Quaternion(),held=new T.Quaternion(),tilt=new T.Euler()
 const eye=vec(),target=vec(),relative=vec()
 let age=2,current=-1,fromTray=false
 function view(){
  orientation.setFromEuler(tilt.set(w.pitch,w.yaw,0,'YXZ'))
  eye.copy(w.pos);eye.y+=w.eye
 }
 function take(i:number){
  if(current>=0)rack[current].selected.visible=false
  age=0;current=i
  view()
  relative.copy(rack[i].center).sub(eye).applyQuaternion(rot.copy(orientation).invert())
  // The encounter can be triggered from either side. An off-screen package
  // enters at the wrist, never flies through the display from behind the player.
  fromTray=relative.z<-.28&&Math.abs(relative.x)<-relative.z*w.camera.aspect*.8&&relative.y>relative.z*.85
 }
 function tick(dt:number,mask:number){
  age+=dt
  for(const [i,row] of rack.entries()){
   const obj=row.selected
   obj.visible=!(mask&(1<<i))
   if(i!==current)continue
   const t=age,quiet=w.reduced
   if(t>1.45){row.fingers.mesh.visible=false;current=-1;continue}
   view()
   obj.visible=true
   const up=quiet?1:ease(t,.02,.46),down=quiet?0:ease(t,1.06,1.45)
   const arc=Math.sin(pi*up),settle=quiet?0:Math.sin(11*t-4.9)*Math.exp(-5*Math.max(0,t-.46))*up
   const aspect=w.camera.aspect
   const z=(i===1?.342:.307)*Math.max(1,.53/aspect)
   // Keep the entire close-up in front of the side glass on narrow aisles.
   const scale=Math.min(1,Math.max(.32,(4.82-Math.abs(w.pos.x))/(z+.11)))
   const pull=quiet||fromTray?0:1-up
   target.set(z*(-.024+.175*down+.18*pull),z*(-.06-1.42*down-1.34*pull+.026*settle),-z)
   target.multiplyScalar(scale).applyQuaternion(orientation).add(eye)
   if(!quiet&&fromTray){
    obj.position.copy(row.center).lerp(target,up)
    obj.position.y+=arc*.139
   }else obj.position.copy(target)
   obj.scale.setScalar(fromTray?1+(scale-1)*up:scale)
   const turn=quiet?0:.19*Math.sin(5.1*t-1.86)-.12*down
   held.copy(orientation).multiply(rot.setFromEuler(tilt.set(-.164+.073*settle+.24*down,turn,-.05-.26*down+.073*arc)))
   obj.quaternion.identity().slerp(held,fromTray?up:1)
   const {mesh,close}=row.fingers
   mesh.visible=!fromTray||up>.02
   if(mesh.visible){
    const grab=quiet?1:ease(t,.045,.335)
    mesh.position.set(.15*(1-grab),-.16*(1-grab),.041*(1-grab))
    close(grab)
   }
  }
 }
 function stow(){if(current>=0)rack[current].fingers.mesh.visible=false;current=-1}
 return {tick,take,stow,held:()=>current!==-1}
}
