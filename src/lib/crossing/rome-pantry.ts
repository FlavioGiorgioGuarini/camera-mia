import * as T from 'three'
import {foundry,mount} from './rome-horde'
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
   c.fillStyle='#f8edd3';c.beginPath();c.roundRect(303,200,418,290,27);c.fill()
   ink(c,'おむすび',512,247,57,dark,364);ink(c,word,512,408,53,dark,360)
   ink(c,'ROMA   /   03:17   •   03',512,460,24,dark,347,'monospace')
   medallion(c,512,324,49,'#48ed9c',mark)
  }else{
   const foil=c.createLinearGradient(0,0,0,640)
   foil.addColorStop(0,dark);foil.addColorStop(.28,color);foil.addColorStop(.7,color);foil.addColorStop(1,dark)
   c.fillStyle=foil;c.fillRect(0,0,1024,640)
   for(let j=0;j<29;j++){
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
    ink(c,'240 ml',x,230,25,light,144,'monospace')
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
function product(a:Art,shop:T.Group,i:number,high:boolean,rand:()=>number){
 const rice=i===2,x=aisle(i),h=rice?.085:.112
 const graphic=printPack(i)
 const surface=new T.MeshStandardMaterial({map:graphic,roughness:rice?.48:.29,metalness:rice?.045:.24,emissiveMap:graphic,emissive:0xffffff,emissiveIntensity:.23})
 const geo=rice?musubi(high):new T.CylinderGeometry(.055,.055,.186,high?32:16,1,true,-pi)
 const selected=group(shop,x,1.046+h,1.485)
 selected.name='03:17 / '+groceries[i].word
 const skin=new T.Mesh(geo,surface);selected.add(skin)
 const instances:T.Matrix4[]=[],dummy=new T.Object3D()
 // Leave a clear spot for the one packet that can be taken from this tray.
 const center=selected.position.clone()
 a.box(shop,0x0d1d1e,x,1.014,1.484,.441,.047,.36,0,'iron')
 a.box(shop,groceries[i].ink,x,1.04,1.483,.431,.01,.35,0,'light')
 a.box(shop,0x29413c,x,1.045,1.483,.4,.003,.326)
 a.put(shop,'pool',0x0c171c,x,1.048,1.485,.308,1,.284,0,'shade')
 for(let z=-6;z<=6;z++)for(let line=-3;line<=3;line++){
  if((z>=5&&Math.abs(line)<=1)||rand()<.184)continue
  const dx=x+line*.246+(rand()-.5)*.021,dz=z*.241+(rand()-.5)*.024,ry=(rand()-.5)*.84+(z<0?pi:0)
  dummy.position.set(dx,.996+h,dz);dummy.rotation.y=ry;dummy.updateMatrix()
  instances.push(dummy.matrix.clone())
  a.put(shop,'pool',0x09161b,dx,1,dz,rice?.32:.235,1,.19,ry,'shade')
  if(!rice){
   a.put(shop,'round',0x99a9a8,dx,1.108,dz,.104,.217,.104,0,'iron')
   a.put(shop,'round',0x151f25,dx,1.217,dz+.018,.025,.002,.04)
   a.put(shop,'round',0xc0c7c7,dx,1.219,dz-.01,.021,.005,.033,0,'iron')
  }
 }
 if(!rice){
  const silver=new T.MeshStandardMaterial({color:0xb6b8b2,roughness:.27,metalness:.48})
  const profile=[[0,-.11],[.041,-.11],[.044,-.111],[.046,-.104],[.054,-.093],[.054,.093],[.046,.102],[.046,.11],[.043,.11],[.041,.106],[0,.106]]
  const press=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),high?42:25)
  selected.add(new T.Mesh(press,silver))
  const tab=new T.Mesh(new T.TorusGeometry(.012,.0027,6,20).rotateX(pi/2),silver)
  tab.scale.z=1.38;tab.position.set(.001,.109,-.007);selected.add(tab)
  a.put(selected,'round',0x263336,0,.1063,.019,.024,.002,.031)
  a.put(selected,'round',0xced1c5,0,.109,.002,.009,.006,.009,0,'iron')
 }else{
  for(const s of [-1,1])a.box(selected,0xe2d6ae,s*.056,.013,0,.004,.161,.076,0,'iron',0,s*.508)
 }
 const copies=new T.InstancedMesh(geo,surface,instances.length)
 instances.forEach((m,k)=>copies.setMatrixAt(k,m));copies.computeBoundingSphere();shop.add(copies)
 return {selected,center}
}
export function* groceries3d(w:World,shop:T.Group,a:Art){
 const rand=prng(108)
 const rack:ReturnType<typeof product>[]=[]
 for(let i=0;i<groceries.length;i++){
  rack.push(product(a,shop,i,w.high,rand))
  yield
 }
 const hand=mount(shop)
 const shape=foundry(w.high,false,false)
 const palm=shape(hand),rubber=0x242a34,edge=0x393e47
 // Right glove. The palm sits behind the pack. Thumb and index reach
 // around opposite edges and the wrist runs down and out of frame.
 palm.body(rubber,.071,-.042,-.046,.058,.081,.047,-.36)
 palm.cable(rubber,[[.068,-.088,-.032],[.122,-.146,.024],[.228,-.252,.146],[.319,-.388,.232]],.05,.094)
 for(let n=0;n<6;n++)palm.cable(n===2?0xa66034:edge,[[.075+n*.007,-.103-n*.007,.013+n*.009],[.117+n*.007,-.092-n*.007,.011+n*.009],[.142+n*.007,-.122-n*.007,-.001+n*.008]],.006)
 for(let n=0;n<4;n++){
  const y=.011-.031*n
  palm.cable(rubber,[[.066,y,-.066],[.035,y+.009,-.071],[-.046,y-.002,-.053],[-.063,y-.003,-.009],[-.055,y+.008,.009]],.015,.012)
  palm.body(edge,-.053,y+.005,.012,.014,.013,.012)
 }
 palm.cable(0x252731,[[.085,-.068,.002],[.074,-.039,.033],[.04,-.026,.061],[.011,-.033,.067]],.025,.016)
 palm.cable(0x635e4e,[[.069,-.041,.055],[.043,-.034,.077],[.017,-.043,.081]],.0019)
 palm.body(0x262b33,.013,-.034,.066,.019,.017,.017)
 for(let k=0;k<6;k++){
  const t=k*.013
  palm.cable(k===2?0xb98551:0x3c4651,[[.13+t,-.18-t,.121+t],[.176+t,-.156-t,.132+t],[.214+t,-.187-t,.101+t]],.0048)
 }
 palm.finish()
 hand.visible=false
 const origin=new T.Quaternion(),orientation=new T.Quaternion(),held=new T.Quaternion(),tilt=new T.Euler()
 const eye=vec(),target=vec()
 let age=2,current=-1
 function take(i:number){
  if(current>=0)rack[current].selected.visible=false
  age=0;current=i
 }
 function tick(dt:number,mask:number){
  age+=dt
  for(const [i,row] of rack.entries()){
   const obj=row.selected
   obj.visible=!(mask&(1<<i))
   if(i!==current)continue
   const t=age,quiet=w.reduced
   if(t>1.17){hand.visible=false;current=-1;continue}
   obj.visible=true
   const up=quiet?1:ease(t,.06,.37),down=quiet?0:ease(t,.756,1.17)
   orientation.setFromEuler(tilt.set(w.pitch,w.yaw,0,'YXZ'))
   const z=.394*Math.max(1,.54/w.camera.aspect)
   target.set(z*(.114+.184*down),z*(-.097-down*1.29),-z)
   eye.copy(w.pos);eye.y+=w.eye
   target.applyQuaternion(orientation).add(eye)
   obj.position.copy(row.center).lerp(target,up)
   obj.position.y+=quiet?0:Math.sin(pi*up)*.172
   held.copy(orientation).multiply(origin.setFromEuler(tilt.set(.208+.4*down,.22*Math.sin(6*t)*Number(!quiet),-.139-.27*down)))
   obj.quaternion.identity().slerp(held,up)
   hand.visible=up>.52
   hand.quaternion.copy(obj.quaternion)
   hand.position.copy(obj.position).add(target.set(.21*(1-ease(up,.52,1))+(i===2?.013:0),-.039*(1-up)-(i===2?.023:0),.09*(1-up)).applyQuaternion(hand.quaternion))
  }
 }
 function stow(){hand.visible=false;current=-1}
 return {tick,take,stow,held:()=>current!==-1}
}
