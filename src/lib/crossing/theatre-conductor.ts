import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'

const {PI,sin,cos,max,abs}=Math
const tau=2*PI
export const batonLength=.382

// Wrist and tip are still the two scored endpoints. A transverse offset
// puts the cork under the pads rather than in the centre of the cuff.
export function conductingFrame(){
 const direction=new T.Vector3(),radial=new T.Vector3(),side=new T.Vector3()
 const axis=new T.Vector3(),butt=new T.Vector3(),normal=new T.Vector3()
 const rest=new T.Vector3(-.18,.21,-.19),pose=new T.Matrix4()
 const s=.038/batonLength,c=Math.sqrt(1-s*s)
 return (tip:T.Vector3,wrist:T.Vector3,elbow:T.Vector3)=>{
  direction.subVectors(tip,wrist).normalize()
  // Resolve pronation from the forearm. A relaxed bias keeps the tangent
  // continuous when the tip passes nearly through the elbow line.
  radial.subVectors(wrist,elbow).normalize().add(rest)
  radial.addScaledVector(direction,-radial.dot(direction)).normalize()
  side.copy(radial).multiplyScalar(c).addScaledVector(direction,s)
  axis.copy(direction).multiplyScalar(c).addScaledVector(radial,-s)
  normal.crossVectors(side,axis)
  butt.copy(tip).addScaledVector(axis,-batonLength)
  return pose.makeBasis(side,axis,normal).setPosition(butt)
 }
}

type Section=[number,number,number,number,number]
type Digit=[number,number,number,number]
export function baton(high:boolean,tone:number){
 const b=new Plate(),base=new T.Color(tone),sides=high?8:6
 // Four independent knuckles, thenar pad and opposing thumb. Dimensions
 // in millimetres. Each finger has an oval cross section and a sealed tip.
 const up=new T.Vector3(0,1,0),x=new T.Vector3(),z=new T.Vector3(),axis=new T.Vector3()
 function sweep(rows:Section[],palm=false,thumb=false){
  const count=palm?(high?12:9):sides
  const p:number[]=[],tri:number[]=[],colors:number[]=[]
  for(const [j,[cx,cy,cz,w,d]] of rows.entries()){
   const prev=rows[max(0,j-1)],next=rows[Math.min(rows.length-1,j+1)]
   if(palm){
    const tilt=.425*max(0,1-j/4)
    x.set(cos(tilt),-sin(tilt),0);z.set(0,0,-1)
   }
   else{
    axis.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
    x.crossVectors(up,axis).normalize();z.crossVectors(axis,x)
   }
   for(let i=0;i<count;i++){
    const a=tau*i/count,u=w*cos(a),v=d*sin(a)
    p.push(.001*(cx+u*x.x+v*z.x),.001*(cy+u*x.y+v*z.y),.001*(cz+u*x.z+v*z.z))
    const outer=thumb?-cos(a):cos(a)
    const nail=!palm&&j>=rows.length-3&&j<rows.length-1&&outer>.64
    const fold=!palm&&(j===2||j===5)
    const light=palm?.82+.14*sin(a)+.11*sin(j*.7):
     (.88+.12*outer+.13*sin(a))*(fold?.8:j===0?.73:1)
    colors.push(base.r*light+(nail?.104:0),base.g*light+(nail?.064:0),base.b*light+(nail?.047:0))
    if(j){
     const l=(j-1)*count+i,r=(j-1)*count+(i+1)%count
     tri.push(l,r,l+count,r,r+count,l+count)
    }
   }
  }
  const end=(rows.length-1)*count
  for(let i=1;i<count-1;i++)tri.push(0,i+1,i,end,end+i,end+i+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(tri);g.computeVertexNormals();b.put(g,tone)
  g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
 }
 sweep([[-45,-16,0,19,17],[-39,1,0,28,25],[-34,14,0,25,25],[-32,30,-1,22,26],
  [-31,47,-2,21,25],[-29,59,-2,17,21],[-28,66,-2,12,16],[-26,69,-2,6,9]],true)
 function digit(path:Digit[],thumb=false){
  sweep(path.map(([a,b,c,r])=>[a,b,c,r,r*.91]),false,thumb)
 }
 for(let i=0;i<4;i++){
  const y=73-i*17.9,r=9.4-i*.62,reach=1-.054*i
  const path:Digit[]=[[-36,y-14,-9,10.6],[-29,y-5,-18*reach,10.2],[-17,y-1,-20*reach,r]]
  for(let j=0;j<10;j++){
   const a=-.42+.475*j-.23*max(0,j-7),h=y-j*.85-.54*max(0,j-4)
   const radius=r*(j<5?1-.016*j:j===5?.885:j===6?.82:j===7?.72:j===8?.54:.27)
   const cork=11-4*(h-3)/81
   // A fraction of a millimetre of compression at the pads.
   const around=cork+max(radius,r*.76)-.23
   path.push([around*sin(a),h,-around*cos(a),radius])
  }
  digit(path)
 }
 digit([[-44,9,10,14],[-33,23,17,15],[-25,39,22,13.2],[-20,53,24,11.8],
  [-17,62,21,10.8],[-11,71,18,10.2],[-5,76,16.7,9.7],[1,78,15.9,9],[5,78,15.4,6.6],[7,78,15.1,3.8]],true)
 // Turned cork with recessed butt, warm ferrule and tapered ivory shaft.
 b.shell([[.001,.005,.005],[.003,.011,.011],[.04,.0092,.0092],[.078,.0073,.0073],
  [.082,.006,.006]],0xb37a47,0,high?14:10)
 b.put(new T.CircleGeometry(.005,high?14:10,PI/2),0x935a2f,0,0,.001,0,PI/2)
 b.shell([[.006,.01085,.01085],[.009,.01091,.01091],[.01,.0106,.0106]],0x684129,0,high?14:10)
 b.shell([[.077,.0074,.0074],[.078,.008,.008],[.086,.008,.008],[.089,.005,.005],
  [.089,.003,.003]],0xe5b86b,0,high?12:8)
 b.tube([0,.088,0],[0,batonLength,0],.0042,0xffefda,0,.00185,high?9:7)
 return carved(b)
}

// A vent has two faces, joined at the centre seam, hem and side return.
// Its upper ring is recessed beneath the waist and the next follows the hip.
export function coatPanel(b:Plate,high:boolean,sign:number){
 const width=high?10:7
 const rows=[[.616,.143,.098],[.592,.17,.115],[.532,.179,.125],
  [.473,.185,.135],[.395,.187,.144],[.281,.185,.157],[.175,.181,.17],
  [.123,.178,.174],[.111,.177,.175]]
 const points:number[]=[],colors:number[]=[],indices:number[]=[]
 const N=width+1,total=N*rows.length,lining=new T.Color(0x1d1923),wool=new T.Color(0x292733)
 for(const inner of [0,1])for(const [j,[height,r,depth]] of rows.entries()){
  const t=(.616-height)/.505
  for(let i=0;i<=width;i++){
   const u=i/width,a=u*1.082,fold=sin(PI*(4*u+t*.36))
   const outer=.004+.013*t+r*sin(a)+fold*.004*t
   const hem=t*(.017*u+.042*u**4)
   const x=sign*(outer-inner*.006*sin(a))
   const y=height+hem+.004*t*fold
   // The feet are staggered by 92 mm. Let the rear panel drape around
   // the trailing thigh, including when the waist turns into the upbeat.
   const flare=T.MathUtils.smoothstep(t,.037,.264)
   const drag=sign<0?(.088-.041*t)*(.61+.61*u):.014
   const z=-depth*cos(a)-.026*t*u*u+.012*t*fold+inner*.006*cos(a)-drag*flare
   points.push(x,y,z)
   const c=inner?lining:wool,k=(j===7?1.31:j===8?.77:1)*(.94+.175*fold-.27*(i===0?1:0))
   colors.push(c.r*k,c.g*k,c.b*k)
  }
 }
 function quad(a:number,b:number,c:number,d:number){
  if(sign>0)indices.push(a,b,c,a,c,d)
  else indices.push(a,d,c,a,c,b)
 }
 for(let j=0;j<rows.length-1;j++){
  const l=j*N,r=l+width
  for(let v=l;v<r;v++){
   quad(v,v+1,v+1+N,v+N)
   const p=v+total
   quad(p,p+N,p+N+1,p+1)
  }
  quad(l,l+N,l+N+total,l+total)
  quad(r,r+total,r+N+total,r+N)
 }
 for(let i=0;i<width;i++){
  quad(i,i+total,i+total+1,i+1)
  const p=total-N+i
  quad(p,p+1,p+1+total,p+total)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(indices);g.computeVertexNormals();b.put(g,0x292733)
 g.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
}
