import * as T from 'three'
import type {Plate} from './club-print.ts'

const {sin,cos,PI,max,min,abs,sqrt}=Math
const {smoothstep}=T.MathUtils
const hair=[0x724332,0xb6a290,0x38222c,0x241e24,0x50342e]
const jaws=[.067,.064,.057,.061,.061]
export const face=3,mane=4
type Point=[number,number,number]
function shell(pos:number[],indices:number[]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

// Concentrate the profile samples at the bridge, the sockets and the
// cheekbones. The nape needs only a single fan, hidden by the back hair.
export function sitterHead(b:Plate,high:boolean,style:number){
 const far=style===4,rich=high&&!far,long=style===2,sweep=style%2?1:-1
 const half=rich?[.197,.444,.744,1.121,PI/2]:far?[.581,PI/2]:[.246,.859,PI/2]
 const angles=[...half.map(a=>-a).reverse(),0,...half]
 const cols=angles.length,last=cols-1
 const cut:Point[]=[],points:number[]=[],tri:number[]=[]
 function temple(a:number):Point{
  const side=sin(a),front=max(0,cos(a)),back=max(0,-cos(a))
  const part=style===1?.009:style===2?-.012:0
  const fringe=.009*sin(3*a+style)*front+.009*side*sweep
  const y=.009+.051*front+part*front+fringe-back*(long?.108:.087)
  return [side*(.085+(long?.018:.012)*back),y,.093*front-.115*back-.003]
 }
 for(let r=0;r<5;r++)for(let i=0;i<cols;i++){
  const a=angles[i],s=sin(a),f=cos(a),bridge=i===half.length
  const x=s*[.044,jaws[style],.077,.083,.084][r]
  if(r===0)points.push(x,-.086-.036*f,.004+.061*f)
  if(r===1)points.push(x,-.077-.009*f,.002+.083*f)
  if(r===2)points.push(x,-.047+.004*f,.088*f+(bridge?.021:.002))
  if(r===3)points.push(x,-.022+.021*f,.096*f+(bridge?.005:0))
  if(r===4){const p=temple(a);cut.push(p);points.push(...p)}
  if(r&&i<last){
   const k=(r-1)*cols+i
   tri.push(k,k+1,k+cols,k+1,k+cols+1,k+cols)
  }
 }
 for(const a of [.75*PI,PI,1.25*PI]){
  const p=temple(a);cut.push(p);points.push(...p)
 }
 const border=[...angles.map((_,i)=>i),2*cols-1,3*cols-1,4*cols-1,
  5*cols-1,5*cols,5*cols+1,5*cols+2,4*cols,3*cols,2*cols,cols]
 // Split the UV seam at the temples. The nape must not interpolate
 // between the left and right eye across the back of the head.
 const printed=cols*5
 const rim=border.flatMap(i=>points.slice(3*i,3*i+3))
 points.length=printed*3
 points.push(...rim)
 const neck=points.length/3
 points.push(0,-.114,-.023)
 for(let i=0;i<border.length;i++)tri.push(neck,printed+(i+1)%border.length,printed+i)
 const skull=shell(points,tri)
 const normals=skull.getAttribute('normal'),n=new T.Vector3(),v=n.clone()
 for(let i=0;i<printed;i++){
  const [x,y,z]=v.fromBufferAttribute(skull.attributes.position,i).toArray()
  // The underside should not turn the cheeks downwards at the jaw.
  n.set(x/.083,y/.153,z/.102).normalize()
  v.fromBufferAttribute(normals,i).lerp(n,.62).normalize()
  normals.setXYZ(i,v.x,v.y,v.z)
 }
 for(let i=0;i<border.length;i++)if(border[i]<printed){
  n.fromBufferAttribute(normals,border[i])
  normals.setXYZ(printed+i,n.x,n.y,n.z)
 }
 b.put(skull,0xffffff,face)
 if(rich)for(const s of [-1,1]){
  const helix=[s*.096,-.027,.001],edges:number[]=[]
  for(let i=0;i<8;i++){
   const a=s*i*PI/4
   helix.push(s*(.082+.003*cos(a)),-.027+.026*cos(a),.017*sin(a)-.004)
   edges.push(0,1+i,1+(i+1)%8)
  }
  b.put(shell(helix,edges),0xfddac4,face)
 }
 // Copy the same boundary into both materials. Nothing extends through
 // the crown, even when the head turns away from the stall camera.
 const locks=cut.flat(),cap:number[]=[],count=cut.length,peak=far?0:6
 const crownIndex=(k:number)=>{
  const angle=angles[k]??(k-cols+3)*PI/4
  return Math.round((angle+PI/2)*peak/(2*PI))%peak+2*count
 }
 for(let k=0;k<count;k++){
  const [x,y,z]=cut[k],back=max(0,-z/.107),side=x/.086
  const lift=style===1?-.012:style===3?.012:0
  locks.push(x*(.962-.14*max(0,z/.09))+.003*sweep,
   (far?.093:.068)+.31*y+.008*side*sweep+lift*.3-.017*back,z*.94-.006)
  const l=(k+1)%count
  cap.push(k,l,k+count,l,l+count,k+count)
  if(far)cap.push(k+count,l+count,2*count)
  else{
   const a=crownIndex(k),b=crownIndex(l)
   cap.push(k+count,l+count,a)
   if(a!==b)cap.push(l+count,b,a)
  }
 }
 for(let i=0;i<peak;i++){
  const a=i*2*PI/peak-PI/2
  locks.push(.056*sin(a)+sweep*.009,.123+.006*sweep*sin(a)+(style===3?.008:0),.062*cos(a)-.016)
  cap.push(2*count+i,2*count+(i+1)%peak,2*count+peak)
 }
 locks.push(.009*sweep,style===3?.151:style===1?.135:.14,-.014)
 const crown=shell(locks,cap),normal=crown.attributes.normal
 for(let i=0;i<normal.count;i++){
  v.fromBufferAttribute(crown.attributes.position,i)
  n.set(v.x/.096,(v.y-.028)/.135,v.z/.11).normalize()
  v.fromBufferAttribute(normal,i).lerp(n,.75).normalize()
  normal.setXYZ(i,v.x,v.y,v.z)
 }
 b.put(crown,hair[style],mane)
 if(style===3)b.put(new T.SphereGeometry(.062,6,3).scale(1,.94,.87),hair[style],mane,0,.03,-.135)
 return printed
}

// Eight faces, each in repose and alarm, above one band of brushed hair.
// Millimetres in face space keep brows, lids and lips on the facial relief.
const fall=(d:number)=>{const a=max(0,1-d*d);return a*a}
const oval=(x:number,y:number)=>{const a=max(0,1-x*x-y*y);return a*a}
// One tile per unit of the existing opening scheduler. The expensive
// raster loop stays outside the generator, and nothing uploads on cancel.
export function* paintAudience(high:boolean):Generator<void,T.DataTexture>{
 const n=high?88:64,w=n*4,h=n*5
 const pixels=new Uint8ClampedArray(w*h*4).fill(255)
 const brow=[.82,.57,.72,.44,.88,.55,.72,.65]
 const space=[32,35,33,31,34,32,36,33],width=[23,19,21,24,17,22,25,20]
 let r=0,g=0,b=0
 function paint(red:number,green:number,blue:number,weight:number){
  r+=(red-r)*weight;g+=(green-g)*weight;b+=(blue-b)*weight
 }
 function tile(k:number){
  const id=k%8,alarm=k>=8?1:0,years=id===1||id===4||id===6
  const glance=(id%3-1)*2.1,raise=(id%4-1.5)*1.5
  const eyeY=-7+id%3-1,mouthY=-79+(id%4-1.5)*2
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*208,y=(j+.5)/n*224-136
   const a=abs(x),side=x<0?-1:1,dx=a-space[id]
   const edge=1-smoothstep(a,73,95)
   const offset=4*((n*(1+(k>>2))+j)*w+(k%4)*n+i)
   r=g=b=255
   // Reflected warmth at the cheeks, cooler shadow under the lower lip.
   paint(245,165,144,.49*oval((a-47)/34,(y+35)/30))
   paint(125,85,78,.28*oval(x/25,(y-mouthY+11)/8))
   if(y> -40&&y<39){
    const slant=(id%4-1.5)*.084-.085*alarm
    const dy=y-eyeY-dx*slant
    const arch=eyeY+14+raise+side*.88+alarm*(6-4*dx/20)-.018*(dx-1)**2
    paint(117,76,68,.49*oval(dx/33,dy/22))
    paint(68,45,38,brow[id]*fall((y-arch)/(id%2?5:6))*fall(dx/32))
    const opening=4.2+.63*(id%3)+2.1*alarm
    const contour=max(0,1-(dx/16)**2)*opening
    if(abs(dx)<19){
     paint(114,77,66,.31*fall((dy-contour-4.1)/3.2))
     paint(54,34,32,fall((dy-contour)/3.5)*fall(dx/24))
     const eye=smoothstep(contour-abs(dy),-1.6,1.3)*(1-smoothstep(abs(dx),14,17))
     paint(248,241,234,eye)
     const u=dx-side*glance,v=dy-1
     const d=sqrt(u*u+v*v)
     paint(id%2?84:55,id%2?93:48,id%2?91:39,eye*(1-smoothstep(d,4.7,6.1)))
     paint(22,16,19,eye*(1-smoothstep(d,2.1,3.8)))
     paint(255,255,255,eye*oval((u+2*side)/2.8,(v-1.4)/2.7))
    }
    if(years)paint(137,97,82,.29*fall((dy+10-.012*dx*dx)/2.3)*fall(dx/20))
    if(id===1||id===6){
     const rim=sqrt((dx/25)**2+(dy/(id===1?17:23))**2)
     const bridge=a<space[id]-24?fall((dy-3)/3):0
     paint(65,49,39,.86*max(bridge,fall((rim-1)/.157)))
    }
   }
   if(y<0&&y> -69){
    paint(152,92,76,.38*oval((a-11)/9,(y+33)/27))
    paint(76,38,33,.85*oval((a-8)/5.7,(y+49)/4))
    paint(138,80,74,.35*oval(x/14,(y+51)/4.2))
    if(years)paint(130,87,73,.24*fall((a-18+(y+52)*.36)/4.8)*fall((y+64)/22))
   }
   if(y< -55){
    const u=x/width[id],curve=(id%3-1)*4.8-alarm*4
    const dy=y-mouthY-curve*u*u+.6*sin(x*.28)
    const gap=1.5+alarm*(1+id%4)
    paint(166,65,75,.72*oval(u*.83,dy/(9+gap)))
    paint(66,31,30,.95*fall((dy+.5)/(2.3+gap))*fall(u*.76))
   }
   if(years&&id!==1){
    const beard=smoothstep(-y+a*.41,78,101)*smoothstep(-y,49,71)*fall(x/77)*smoothstep(y,-128,-103)
    paint(85,67,61,.59*max(beard,oval((a-14)/20,(y+66)/8)))
   }
   pixels[offset]=255+(r-255)*edge
   pixels[offset+1]=255+(g-255)*edge
   pixels[offset+2]=255+(b-255)*edge
  }
 }
 for(let k=0;k<16;k++){tile(k);yield}
 // Leave the origin white for the unprinted skin, seat and jacket UVs.
 for(let j=0;j<n;j++)for(let i=n/2;i<w;i++){
  const y=j/n,x=i/w+.056*sin(3*y)+.027*sin(17*i/w+4*y)
  const strand=.5+.5*cos(446*x+1.6*sin(i*.27))
  const tuft=.5+.5*cos(109*x+3*y)
  const value=173+33*strand+35*tuft+10*sin(42*x)
  const offset=(j*w+i)*4
  pixels[offset]=value;pixels[offset+1]=value*.98;pixels[offset+2]=value*.96
 }
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,h)
 map.name='IX · Platea · Ritratti'
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.needsUpdate=true
 return map
}

export function portraitPrint(high:boolean){
 const steps=paintAudience(high)
 let result=steps.next()
 while(!result.done)result=steps.next()
 return result.value
}
