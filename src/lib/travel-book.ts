import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {travelCopy} from './travel-copy.ts'
import {isParking} from './park-maps.ts'

type Pen=CanvasRenderingContext2D
const pi=Math.PI,tau=2*pi,W=1500,H=1050
const serif='Georgia, "Times New Roman", serif',sans='system-ui, sans-serif'
const ink='#152e3a',teal='#1e625c',wine='#832d4c'
// The brass star stands 0.31 mm proud of the cover. The offset keeps
// its highest point above the table through the last few degrees of travel.
const hinge='DOMAIN · binding',flap='DOMAIN · front board',half=2.5,relief=.32

function paper(width:number){
 const sheet=document.createElement('canvas')
 sheet.width=width
 sheet.height=Math.round(width*H/W)
 const p=sheet.getContext('2d')!
 p.scale(width/W,sheet.height/H)
 return p
}
function texture(p:Pen,lite:boolean){
 const map=new T.CanvasTexture(p.canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=lite?2:8
 return map
}
function type(p:Pen,text:string,x:number,y:number,size:number,width:number,color:string,
              face=sans,align:CanvasTextAlign='center',rtl=false,weight=600){
 p.save()
 p.direction=rtl?'rtl':'ltr'
 p.textAlign=align
 p.textBaseline='middle'
 p.fillStyle=color
 p.font=weight+' '+size+'px '+face
 const fit=Math.min(1,width/Math.max(1,p.measureText(text).width))
 if(fit<1)p.font=weight+' '+size*fit+'px '+face
 p.fillText(text,x,y,width)
 p.restore()
}
function oval(p:Pen,x:number,y:number,a:number,b=a){
 p.beginPath()
 p.ellipse(x,y,a,b,0,0,tau)
 p.stroke()
}
function line(p:Pen,...pts:number[]){
 p.beginPath()
 for(let i=0;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1])
 p.stroke()
}
function star(p:Pen,x:number,y:number,r:number){
 p.beginPath()
 for(let k=0;k<16;k++){
  const a=k*tau/16,d=k%2?r*.19:k%4?r*.48:r
  p.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
 }
 p.closePath()
 p.fill()
}
function grain(p:Pen,n:number,skin=false){
 let state=931
 const rand=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
 for(let i=0;i<n;i++){
  p.fillStyle=skin?(i%2?'#ffdee527':'#10000e37'):(i%4?'#6c2b2014':'#ffffffe0')
  p.fillRect(W*rand(),H*rand(),1+rand()*5,skin?2:1.4)
 }
}
function guilloche(p:Pen,upper:boolean){
 const g=p.createLinearGradient(0,0,W,H)
 g.addColorStop(0,'#e2efe2')
 g.addColorStop(.49,'#fff8e4')
 g.addColorStop(1,'#efdccd')
 p.fillStyle=g
 p.fillRect(0,0,W,H)
 p.strokeStyle='#28726823'
 p.lineWidth=1.6
 for(let j=0;j<57;j++){
  p.beginPath()
  for(let x=0;x<=W;x+=6){
   p.lineTo(x,18*j+64*Math.sin(x*.009+j*.18)+27*Math.cos(x*.023-j*.22))
  }
  p.stroke()
 }
 p.save()
 p.translate(upper?740:1250,upper?550:280)
 p.strokeStyle='#9b4c6521'
 for(let i=0;i<40;i++){p.rotate(pi/40);oval(p,0,0,348,157)}
 p.restore()
 p.strokeStyle=teal
 p.lineWidth=3
 p.strokeRect(38,38,W-76,H-76)
 p.lineWidth=1
 p.strokeRect(47,47,W-94,H-94)
 grain(p,2700)
 const fold=p.createLinearGradient(0,upper?H:0,0,upper?H-90:90)
 fold.addColorStop(0,'#36122682')
 fold.addColorStop(.55,'#7647351a')
 fold.addColorStop(1,'#7c523000')
 p.fillStyle=fold
 p.fillRect(0,0,W,H)
}

// Three souvenir stamps. The lighthouse, arches and planet are drawn in ink.
function stamp(p:Pen,i:number,x:number,y:number,a:number,label:string,rtl:boolean){
 p.save()
 p.translate(x,y)
 p.rotate(a)
 const tone=[teal,wine,'#2d4d85'][i]
 p.globalAlpha=.91
 p.strokeStyle=p.fillStyle=tone
 p.lineWidth=11
 p.setLineDash([35,2,85,1.3,40,1.8])
 if(i===1)p.strokeRect(-188,-166,376,332)
 else oval(p,0,0,193,i===2?163:193)
 p.setLineDash([])
 p.lineWidth=4
 if(i===1)p.strokeRect(-172,-150,344,300)
 else oval(p,0,0,178,i===2?148:178)
 p.lineWidth=8
 if(i===0){
  line(p,-38,3,-23,-75,23,-75,38,3)
  line(p,-24,-75,-24,-110,0,-128,24,-110,24,-75)
  for(const s of [-1,1]){
   line(p,s*41,-97,s*102,-114)
   line(p,s*41,-88,s*119,-75)
  }
  for(let j=0;j<2;j++){
   p.beginPath()
   for(let k=-122;k<123;k++)p.lineTo(k,4+j*19+5*Math.sin(k*.09))
   p.stroke()
  }
 }else if(i===1){
  for(let j=-1;j<2;j++){
   const k=j*80
   p.beginPath()
   p.moveTo(k-29,23)
   p.arc(k,-19,29,pi,tau)
   p.lineTo(k+29,23)
   p.stroke()
  }
  line(p,-134,24,-134,-74,134,-74,134,24,-134,24)
  line(p,-145,-96,145,-96)
 }else{
  oval(p,0,-43,64)
  p.save()
  p.translate(0,-43)
  p.rotate(-.25)
  oval(p,0,0,118,22)
  p.restore()
  star(p,-98,-85,16)
  star(p,109,5,21)
 }
 type(p,label,0,85,71,258,tone,sans,'center',rtl,800)
 p.restore()
}
function route(p:Pen,copy:ReturnType<typeof travelCopy>,rtl:boolean){
 guilloche(p,true)
 type(p,'D O M A I N    X V I I',750,160,79,1190,ink,serif)
 type(p,copy.name,750,259,50,1180,wine,sans,'center',rtl)
 p.save()
 p.strokeStyle=ink
 p.setLineDash([20,13])
 p.lineWidth=5
 p.beginPath()
 p.moveTo(107,656)
 p.bezierCurveTo(621,-97,834,1259,1390,416)
 p.stroke()
 p.restore()
 stamp(p,0,304,580,-.21,copy.stamps[0],rtl)
 stamp(p,1,742,558,.1,copy.stamps[1],rtl)
 stamp(p,2,1191,598,-.18,copy.stamps[2],rtl)
 p.fillStyle=wine
 for(let i=-2;i<=2;i++)star(p,750+i*67,873,i===0?37:16)
 p.strokeStyle=teal
 p.lineWidth=3
 line(p,122,873,528,873)
 line(p,972,873,1378,873)
 grain(p,4100)
}

function identity(p:Pen,copy:ReturnType<typeof travelCopy>,rtl:boolean){
 guilloche(p,false)
 type(p,'DOMAIN XVII',750,158,92,1300,ink,serif)
 p.lineWidth=3
 p.strokeStyle=wine
 line(p,94,238,1406,238)
 p.strokeStyle=teal
 p.strokeRect(96,290,456,558)
 p.strokeRect(104,298,440,542)
 type(p,'XVII',324,572,120,385,teal,serif)
 type(p,copy.name,324,917,43,452,wine,sans,'center',rtl)
 const x=rtl?1406:617,align=rtl?'right':'left'
 copy.fields.forEach(([label,value],i)=>{
  const y=320+i*166
  type(p,label,x,y,40,789,teal,sans,align,rtl,700)
  type(p,value,x,y+71,57,789,ink,sans,align,rtl)
  p.strokeStyle='#22645f73'
  p.lineWidth=2
  line(p,617,y+124,1406,y+124)
 })
}
function portrait(p:Pen,image:HTMLImageElement){
 const w=424,h=526,scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)
 const sw=w/scale,sh=h/scale
 p.fillStyle='#ded9ca'
 p.fillRect(112,306,w,h)
 p.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,112,306,w,h)
 p.strokeStyle='#8c234337'
 p.lineWidth=2
 for(let j=0;j<5;j++){
  p.beginPath()
  for(let x=112;x<=536;x++)p.lineTo(x,784+7*j+7*Math.sin(x*.075+j*.35))
  p.stroke()
 }
}

function lettering(p:Pen,caption:string,rtl:boolean){
 p.strokeStyle=p.fillStyle='#ffdf93'
 p.lineWidth=7
 p.strokeRect(65,84,1370,901)
 p.lineWidth=2
 p.strokeRect(82,101,1336,867)
 for(const x of [136,1364])for(const y of [158,911])star(p,x,y,27)
 type(p,'DOMAIN XVII',750,207,144,1070,'#ffdea2',serif)
 type(p,caption,750,851,69,1160,'#ffdea2',sans,'center',rtl)
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   p.beginPath()
   for(let k=0;k<362;k+=2){
    p.lineTo(750+s*(242+k),435+j*17+28*Math.sin(k*.027+j*.3))
   }
   p.stroke()
  }
 }
}
function leather(p:Pen,lite:boolean){
 const g=p.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'#3f0b20')
 g.addColorStop(.032,'#721533')
 g.addColorStop(.046,'#48071c')
 g.addColorStop(.074,'#7c1838')
 g.addColorStop(.94,'#671330')
 g.addColorStop(1,'#590a26')
 p.fillStyle=g
 p.fillRect(0,0,W,H)
 grain(p,lite?12500:38000,true)
 p.strokeStyle='#bd6f79'
 p.lineWidth=2
 p.setLineDash([12,8])
 p.strokeRect(32,54,W-64,H-87)
}
function outline(w:number,h:number,r:number){
 const a=w/2,s=new T.Shape()
 s.moveTo(-a+r,0)
 s.lineTo(a-r,0)
 s.quadraticCurveTo(a,0,a,-r)
 s.lineTo(a,r-h)
 s.quadraticCurveTo(a,-h,a-r,-h)
 s.lineTo(r-a,-h)
 s.quadraticCurveTo(-a,-h,-a,r-h)
 s.lineTo(-a,-r)
 s.quadraticCurveTo(-a,0,-a+r,0)
 s.closePath()
 return s
}

function emblem(lite:boolean){
 const n=lite?32:64,parts:T.BufferGeometry[]=[]
 const rose=new T.Shape()
 for(let i=0;i<16;i++){
  const a=i*pi/8,r=i%2?3.6:i%4?8.2:14.5
  if(i)rose.lineTo(Math.cos(a)*r,Math.sin(a)*r)
  else rose.moveTo(r,0)
 }
 rose.closePath()
 parts.push(new T.ExtrudeGeometry(rose,{depth:.07,bevelSize:.18,bevelThickness:.1,bevelSegments:1}))
 for(const r of [16.3,18.1])parts.push(new T.TorusGeometry(r,.19,6,n).toNonIndexed())
 for(const s of [-1,1]){
  const curve:T.Vector3[]=[]
  for(let i=0;i<30;i++){
   curve.push(new T.Vector3(s*(20.2+i),.6+Math.sin(i*.32)*2.7,.01))
  }
  parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(curve),lite?23:48,.22,6,false).toNonIndexed())
 }
 return mergeGeometries(parts).translate(0,-43.9,half+.08)
}

// Leaves run into the gutter rather than ending on an exposed straight edge.
// The inner face of the moving board is built in reading order, then folded.
function leaf(upper:boolean,lite:boolean){
 const page=new T.PlaneGeometry(1,1,lite?10:20,lite?16:32)
 const {position,uv}=page.attributes
 for(let i=0;i<position.count;i++){
  const u=uv.getX(i),v=uv.getY(i),d=(upper?v:1-v)*86.6+.2
  const corner=Math.max(0,d-83.8)
  const edge=3-Math.sqrt(Math.max(0,9-corner*corner))
  // The card bows gently, with all four edges seated on the page block.
  const curl=Math.min(1,u*20,(1-u)*20,(86.8-d)*.3)
  const z=1.97+curl*(.35*(1-Math.exp(-d/4))+.065*Math.sin(pi*d/88)*Math.cos(5*u))
  position.setXYZ(i,(u-.5)*(122.4-2*edge),upper?d:-d,upper?z-half:z)
 }
 page.computeVertexNormals()
 if(upper)page.rotateX(pi)
 return page
}

// The moving objects are found by name on the supplied hierarchy. Clones
// can be opened independently, with the same textures and no shared pose.
export function liftCover(root:T.Object3D,t:number):void{
 const u=Number.isFinite(t)?T.MathUtils.clamp(t,0,1):0
 const front=root.getObjectByName(flap),bridge=root.getObjectByName(hinge)
 if(!front||!bridge)return
 const angle=pi*u,s=Math.sin(angle/2),c=Math.cos(angle/2)
 front.rotation.x=-angle
 bridge.rotation.x=-angle/2
 bridge.position.set(0,half*s*c,relief+half*c*c)
 bridge.scale.set(1,.001+.55*Math.sin(angle),Math.max(.001,half*c))
 bridge.visible=u<.999
 for(const name of ['DOMAIN · stamps','DOMAIN · profile']){
  const page=root.getObjectByName(name)
  if(page)page.visible=u>0
 }
 root.userData.openT=u
}

export function travelBook(lite:boolean,lang:string,url:string):T.Group{
 const root=new T.Group(),mm=new T.Group(),front=new T.Group()
 root.name='DOMAIN XVII'
 root.userData.displayTick=0
 mm.scale.setScalar(.001)
 root.add(mm)
 front.name=flap
 front.position.z=half+relief
 mm.add(front)
 const rtl=lang==='he'||lang==='ar',copy=travelCopy(lang)
 const width=lite?900:1500
 const cover=paper(lite?512:1024),foil=paper(width),visa=paper(width),profile=paper(width)
 leather(cover,lite)
 lettering(foil,copy.name,rtl)
 route(visa,copy,rtl)
 identity(profile,copy,rtl)
 const leatherMap=texture(cover,lite),foilMap=texture(foil,lite)
 const face=texture(profile,lite)
 face.name='DOMAIN · portrait'
 if(url){
  const image=new Image()
  image.decoding='async'
  const stop=()=>{
   if(isParking(face))return
   image.onload=image.onerror=null;face.removeEventListener('dispose',stop)
  }
  image.onerror=stop
  image.onload=()=>{
   portrait(profile,image)
   face.needsUpdate=true
   root.userData.displayTick++
   stop()
  }
  face.addEventListener('dispose',stop)
  image.src=url
 }

 const body=new T.ExtrudeGeometry(outline(124.6,87.6,3.8),{
  depth:.4,curveSegments:lite?3:6,bevelSize:.2,bevelThickness:.2,bevelSegments:lite?1:3
 }).translate(0,-.2,.2)
 const {position,uv}=body.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/125+.5,1+position.getY(i)/88)
 const hide=new T.MeshStandardMaterial({map:leatherMap,roughness:.58,metalness:.035,
  bumpMap:lite?null:leatherMap,bumpScale:.00012})
 const flat=new T.Mesh(body,hide),lid=flat.clone()
 flat.castShadow=lid.castShadow=true
 lid.position.z=half
 lid.rotation.y=pi
 mm.add(flat)
 front.add(lid)

 const binding=new T.Mesh(
  new T.CylinderGeometry(1,1,122,lite?6:14,1,true,0,pi).rotateZ(-pi/2),
  new T.MeshStandardMaterial({color:0x57112c,roughness:.63,side:T.DoubleSide})
 )
 binding.name=hinge
 mm.add(binding)
 const gold=new T.MeshStandardMaterial({color:0xffd787,metalness:.66,roughness:.29})
 const letters=new T.Mesh(new T.PlaneGeometry(125,88),new T.MeshStandardMaterial({
  map:foilMap,alphaTest:.3,metalness:.47,roughness:.32,bumpMap:lite?null:foilMap,bumpScale:.00009
 }))
 letters.position.set(0,-44,half+.038)
 front.add(letters,new T.Mesh(emblem(lite),gold))

 const pieces:T.BufferGeometry[]=[],sheets=lite?5:10
 for(let i=0;i<sheets;i++){
  const step=1.17/sheets
  const g=new T.ExtrudeGeometry(outline(122.4+.3*Math.sin(i*2),86.75+.17*Math.cos(i*3),3),{
   depth:step,bevelEnabled:false,curveSegments:lite?2:4
  }).translate(0,0,.8+i*step)
  const c=new T.Color(i%2?0xf9eccd:0xc2aa85)
  const rgb=new Float32Array(g.attributes.position.count*3)
  for(let j=0;j<rgb.length;j+=3)c.toArray(rgb,j)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  pieces.push(g)
 }
 const leaves=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.85}))
 mm.add(leaves)
 const top=leaves.clone()
 top.rotation.y=pi
 top.position.z=half
 front.add(top)
 for(const up of [false,true]){
  const map=up?texture(visa,lite):face
  const page=new T.Mesh(leaf(up,lite),new T.MeshStandardMaterial({
   map,roughness:.87,emissive:0xffffff,emissiveIntensity:.13,emissiveMap:map
  }))
  page.name=up?'DOMAIN · stamps':'DOMAIN · profile'
  page.receiveShadow=true
  if(up)front.add(page)
  else mm.add(page)
 }
 liftCover(root,0)
 return root
}
