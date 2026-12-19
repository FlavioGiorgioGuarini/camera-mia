import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'
import {fragments,montageIndex} from './theatre-map.ts'
import type {theatreCopy} from './theatre-copy.ts'

type Brush=CanvasRenderingContext2D
const {PI,sin}=Math
// Small drawings from the programme, in the order of the Italian inscriptions.
const seals=[
 'M2 5H30V10Q25 12 30 14V19H2V14Q7 12 2 10Z M21 5V8M21 11V13M21 16V19',
 'M3 19L10 6H22L29 19ZM16 6V19M7 12H25M11 3L6 0M21 3L26 0',
 'M16 1V21M3 8Q16 26 29 8M9 5Q16 16 23 5M6 12V17M26 12V17',
 'M2 20V8A6 6 0 0 1 14 8V20ZM18 20V8A6 6 0 0 1 30 8V20ZM6 15L10 9M22 9L26 15',
 'M2 21H9V16H16V11H23V6H30M3 15L22 1',
 'M1 4H31M3 20H29M5 5V18M12 5V18M20 5V18M27 5V18',
 'M16 21C-10 14 6 -4 12 10C10 -3 22 -3 20 10C26 -4 42 14 16 21ZM16 18L7 9M16 18L25 9',
 'M16 0V4M7 8L16 4L25 8L22 19H10ZM7 8H25M16 9V21',
 'M5 12V7Q16 -1 27 7V12M3 10V17H29V10M7 17V22M25 17V22M9 13H23',
 'M2 4Q11 2 16 7Q21 2 30 4V19Q22 17 16 21Q10 17 2 19ZM16 7V21',
 'M2 21L29 2L22 10ZM13 3L26 21M11 5L24 23',
 'M3 5H29M4 20H28M6 5Q16 23 26 5M16 6V14',
 'M1 10Q8 1 15 10Q8 19 1 10ZM8 9V12M17 10Q24 1 31 10Q24 19 17 10ZM24 9V12',
 'M1 21V2H31V21M2 13Q10 13 13 3Q16 10 19 3Q22 13 30 13M2 13L9 21M30 13L23 21',
 'M2 14A6 6 0 1 0 14 14A6 6 0 1 0 2 14M18 14A6 6 0 1 0 30 14A6 6 0 1 0 18 14M3 11L9 3H23L29 11M14 13H18',
 'M1 19H31M2 4H30M3 15V8H10V15H7V12M13 15V8H20V15H17V12M23 15V8H30V15H27V12',
 'M2 7H20C29 7 28 1 24 2M1 12H26C32 12 32 6 29 6M4 17H15C23 17 22 22 19 22',
 'M10 17V5L25 2V14M10 17C9 10 -2 17 4 20Q9 21 10 17M25 14C24 7 13 14 19 17Q24 18 25 14',
 'M2 12C2 0 30 0 30 12C30 24 2 24 2 12ZM9 12C9 4 23 4 23 12C23 20 9 20 9 12Z',
 'M6 1H20L27 8V22H6ZM20 1V8H27M10 11H22M10 15H20M10 19H16',
 'M5 2H27M6 6H26M16 6V17L25 19L23 22H11L9 19L14 17V6',
 'M1 21H31M3 17V11H8V8H13V17M14 17V9Q21 -3 28 9V17M21 4V1',
 'M25 7A10 10 0 1 0 26 14M8 20L30 1M9 18L15 13'
]

function paint(p:Brush,text:string,lang:string){
 const east=lang==='ja'||lang==='zh-Hans'
 p.direction=lang==='ar'||lang==='he'?'rtl':'ltr'
 p.textAlign='center';p.textBaseline='middle'
 const tokens=east?text.match(/[「『（“]?.[。、！？，」』）”]*/gu)??[text]:text.split(/\s+/)
 const lines:string[]=[]
 let size=44
 for(;size>=20;size-=2){
  p.font='bold '+size+'px system-ui, sans-serif'
  lines.length=0
  let row=''
  for(const word of tokens){
   const next=row+(row&&!east?' ':'')+word
   if(row&&p.measureText(next).width>451){lines.push(row);row=word}
   else row=next
  }
  lines.push(row)
  if(lines.length*size*1.29<232||size===20)break
 }
 // Keep the chosen type size and line count. Shorten a line only when
 // moving its last word makes both lines fit within the longer one.
 if(!east){
  for(let end=lines.length-1;end>0;end--){
   for(let i=end;i>0;i--){
    const prev=lines[i-1],split=prev.lastIndexOf(' ')
    if(split<0)continue
    const next=prev.slice(split+1)+' '+lines[i]
    if(p.measureText(next).width<Math.min(451,p.measureText(prev).width)){
     lines[i-1]=prev.slice(0,split);lines[i]=next
    }
   }
  }
 }
 p.fillStyle='#fffae5'
 for(let i=0;i<lines.length;i++)p.fillText(lines[i],256,181+(i-(lines.length-1)/2)*size*1.29,453)
}

function folios(graffiti:string[],lang:string,high:boolean){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas'),p=canvas.getContext('2d')
 if(!p)return null
 const scale=high?.75:.5
 canvas.width=5*512*scale;canvas.height=5*352*scale
 p.scale(scale,scale)
 graffiti.forEach((text,i)=>{
  p.save();p.translate(i%5*512,Math.floor(i/5)*352)
  const ink=p.createLinearGradient(0,0,476,352)
  ink.addColorStop(0,'#1b6459');ink.addColorStop(.38,'#0b292e');ink.addColorStop(.7,'#10252e');ink.addColorStop(1,'#305868')
  p.fillStyle=ink;p.fillRect(0,0,512,352)
  // Emboss and pin the numbered enamel into its brass rebate. Bake the
  // guilloché into the existing atlas, preserving a quiet centre for text.
  const trim=p.createLinearGradient(0,0,512,300)
  for(const [at,color] of [[0,'#a07037'],[.17,'#ffe5a7'],[.48,'#846038'],[.78,'#f3d09a'],[1,'#755632']] as const)
   trim.addColorStop(at,color)
  p.strokeStyle='#0a1719';p.lineWidth=9;p.strokeRect(9,10,494,332)
  p.strokeStyle=trim;p.lineWidth=3;p.strokeRect(10,11,492,330)
  p.lineWidth=1.5;p.strokeRect(16,17,480,318)
  p.beginPath()
  for(let row=0;row<8;row++){
   for(let x=23;x<491;x+=2){
    const y=314+10*sin(x*.103+row*.43)+4*sin(.041*x-row*.68)
    if(x===23)p.moveTo(x,y)
    else p.lineTo(x,y)
   }
  }
  p.globalAlpha=.52;p.lineWidth=1.1;p.stroke();p.globalAlpha=1
  for(const x of [23,489])for(const y of [24,328]){
   p.fillStyle='#061e22';p.beginPath();p.arc(x+1,y+2,5,0,2*PI);p.fill()
   p.fillStyle=trim;p.beginPath();p.arc(x,y,4.2,0,2*PI);p.fill()
   p.fillStyle='#614421';p.fillRect(x-2.8,y-.9,5.6,1.8)
  }
  p.fillStyle='#a5edd2';p.font='bold 27px monospace';p.direction='ltr'
  p.fillText(String(i+1).padStart(2,'0'),35,51)
  for(let n=0;n<23;n++)p.fillRect(87+n*7,36,n===i?5:3,n===i?17:8)
  p.fillStyle=trim
  for(let n=0;n<5;n++)p.fillRect(308,28+n*5,163,1.4)
  if(typeof Path2D!=='undefined'){
   p.save();p.translate(253,20);p.scale(1.37,1.37)
   p.strokeStyle='#f6d995';p.lineWidth=1.5;p.lineJoin='round'
   p.stroke(new Path2D(seals[i]));p.restore()
  }
  p.translate(256,181);p.rotate(.009*sin(i*1.7));p.translate(-256,-181)
  paint(p,text,lang)
  // Pinholes in the ink catch light like a worn silkscreen.
  p.fillStyle='#6fc5ae3a'
  for(let n=0;n<136;n++)p.fillRect(28+(71*n+17*i)%454,27+(43*n+7*i)%297,1+n%5,1.3)
  p.restore()
 })
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=high?4:2
 return map
}

function mounting(high:boolean){
 const b=new Plate(),gold=0xefcb87,bronze=0x875531,bright=0xffe6aa
 b.box(0,0,0,.733,.51,.046,0x203b39)
 for(const d of [-1,1]){
  b.box(0,d*.256,0,.705,.009,.054,gold)
  b.box(d*.367,0,0,.01,.467,.054,0xb3935e)
  // Both aisles see the raised lip and the fasteners. Share the casting
  // across all 23 mounts, including the two swept arms of the crown.
  for(const z of [-.027,.027]){
   b.tube([-.35,d*.25,z],[.35,d*.25,z],.003,bright,0,.003,6)
   b.tube([d*.36,-.235,z],[d*.36,.235,z],.003,bright,0,.003,6)
  }
  for(const s of [-1,1]){
   b.box(d*.35,s*.24,0,.066,.017,.063,bronze,0,-d*s*.785)
   b.box(d*.35,s*.24,0,.068,.006,.068,bright,0,-d*s*.785)
   b.tube([d*.363,s*.252,-.032],[d*.363,s*.252,.032],.012,bronze)
   b.oval(d*.363,s*.252,0,.008,.008,.038,gold,0,high?8:6)
  }
  b.cable([[.285*d,.258,0],[.174*d,.277,0],[.124*d,.32,0],[.089*d,.361,0]],.006,gold,0,high?13:7,6)
  b.cable([[.185*d,.26,0],[.119*d,.286,0],[.081*d,.312,0]],.004,bronze,0,high?9:5)
  b.oval(.087*d,.36,0,.009,.012,.013,bright,0,high?10:6)
  for(let n=0;n<9;n++)b.box(d*(.064+n*.027),-.269,0,.013,.017+(8-n)*.0015,.021,gold)
 }
 b.hoop(0,.35,0,.088,.006,gold,0,0,0,high?32:16)
 if(high)b.hoop(0,.35,0,.093,.002,bronze,0,0,0,32)
 b.tube([0,.255,0],[0,.272,0],.024,0x876441,0,.015)
 return carved(b)
}

function leaf(i:number){
 // Two front faces so the inscription reads correctly from either aisle.
 const g=mergeGeometries([
  new T.PlaneGeometry(.714,.491).translate(0,0,.024),
  new T.PlaneGeometry(.714,.491).rotateY(PI).translate(0,0,-.024)
 ])
 const uv=g.getAttribute('uv')
 for(let j=0;j<uv.count;j++){
  uv.setXY(j,(i%5+.005+uv.getX(j)*.99)/5,(4-Math.floor(i/5)+.007+uv.getY(j)*.986)/5)
 }
 return g
}

// A different cut for each inscription. The four families follow the route
// through the foyer, stalls, boxes and stage. Facets share one draw per stone.
function jewel(index:number){
 const zone=index<8?0:index<11?1:index<19?2:3
 const sides=[5,6,8,7,9,10,12,11,6,9,12,5,7,8,9,10,11,12,14,6,8,10,12][index]
 const vertices:number[]=[],tints:number[]=[]
 const stone=new T.Color([0x11dfae,0x339bff,0xbd8aff,0xffad39][zone])
 const point=(n:number,y:number,r:number,phase=0)=>{
  const a=(n+phase)*2*PI/sides
  const radius=r*(zone===2&&n%2?.79:1)
  return [Math.cos(a)*radius,y,sin(a)*radius]
 }
 function face(a:number[],b:number[],c:number[],shade:number){
  vertices.push(...a,...b,...c)
  for(let i=0;i<3;i++){
   const k=shade*(i===0?1.12:i===1?.93:1)
   tints.push(stone.r*k,stone.g*k,stone.b*k)
  }
 }
 const crown=[.042,.022,.035,.045][zone],width=[.046,.055,.05,.043][zone]
 const ankle=[-.012,-.021,-.007,-.017][zone]
 const twist=zone===1?.33:zone===3?-.46:0
 for(let n=0;n<sides;n++){
  const m=(n+1)%sides
  const a=point(n,crown,width*.55,twist),b=point(m,crown,width*.55,twist)
  const c=point(n,0,width),d=point(m,0,width)
  const e=point(n,ankle,width*.87),f=point(m,ankle,width*.87)
  const l=.5+.3*sin(13*n+index*2)
  face([0,.058,0],b,a,1.3-l*.5)
  face(a,b,c,l+.32);face(c,b,d,.93-l*.6)
  face(c,d,e,.18+l*.6);face(d,f,e,.22+l*.6)
  face(e,f,[0,-.061,0],.92-l)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 g.computeVertexNormals()
 return g
}

// Reflections of the warm house lights and the cool gate on each cut face.
// The response is view-dependent and follows only the existing motion.
function enamel(){
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.18})
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 reflected=reflect(-normalize(vViewPosition),normal);
   float rail=abs(reflected.y+.16);
   float crown=max(0.,dot(reflected,normalize(vec3(-.72,.54,.42))));
   float wing=max(0.,dot(reflected,normalize(vec3(.63,.13,-.65))));
   float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   // Light from the core passes through the stone. Only the polished
   // facets reflect the white light directly, even beside the portal.
   float focus=1.-smoothstep(1.6,2.7,length(vViewPosition));
   vec3 tint=vColor.rgb;
   vec3 body=outgoingLight/(1.+outgoingLight);
   float streak=1.-smoothstep(.0,.11,rail);
   outgoingLight=body*.52+tint*(.48+.38*focus+.45*abs(reflected.x))+
    vec3(1.,.86,.68)*pow(crown,28.)+vec3(.48,.83,1.)*pow(wing,19.)+
    (.24+tint)*(.8*edge+.78*streak);
   #include <opaque_fragment>
  `)
 }
 return m
}

export function theatreFragments(scene:T.Scene,high:boolean,copy:ReturnType<typeof theatreCopy>,lang:string){
 const frame=mounting(high)
 const glow=enamel()
 const brass=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.36})
 const paper=new T.MeshBasicMaterial({map:folios(copy.graffiti,lang,high),toneMapped:false})
 const camera=scene.children.find(o=>o instanceof T.PerspectiveCamera)
 const items=fragments.map((p,i)=>{
  const item=new T.Group(),gem=new T.Mesh(jewel(i),glow)
  item.name='IX / '+String(i+1).padStart(2,'0')
  item.position.set(p.x,p.y+1.14,p.z)
  item.visible=false
  item.rotation.order='YXZ'
  gem.position.y=.35
  item.add(new T.Mesh(frame,brass),new T.Mesh(leaf(i),paper),gem)
  scene.add(item)
  return {item,gem,yaw:Math.abs(p.x)>11?-Math.sign(p.x)*PI/2:0}
 })
 return (phase:string,age:number,found:Set<number>,reduced:boolean)=>{
  const focus=montageIndex(age,reduced)
  for(let i=0;i<items.length;i++){
   const {item,gem,yaw}=items[i]
   item.visible=phase==='montage'?i===focus:phase==='search'&&!found.has(i+1)
   if(!item.visible)continue
   const t=reduced?0:age*1.7+i*2.4
   gem.rotation.y=t+.45
   let approach=0,turn=yaw,tilt=0
   if(phase==='search'&&camera){
    const dx=camera.position.x-item.position.x,dz=camera.position.z-item.position.z
    const dist=Math.hypot(dx,dz)
    // Start turning before the pickup prompt. Looking down while close
    // must not flip the inscription back to its distant pose.
    approach=1-T.MathUtils.smoothstep(dist,1.52,2.9)
    turn=dist>.001?Math.atan2(dx,dz):item.rotation.y
    tilt=-approach*Math.atan2(camera.position.y-item.position.y,dist)
   }
   gem.scale.setScalar(1+.19*approach+.06*sin(t*2))
   item.rotation.set(tilt,turn+.055*sin(t)*(1-approach),.012*sin(t*1.2)*(1-approach))
  }
 }
}
