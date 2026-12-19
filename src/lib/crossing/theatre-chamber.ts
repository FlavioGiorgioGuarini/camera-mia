import * as T from 'three'
import {Plate} from './club-print.ts'

const {sin,cos,PI}=Math
function patch(b:Plate,xyz:number[],indices:number[],tints:number[]){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(indices);g.computeVertexNormals();b.put(g,0xffffff)
 g.setAttribute('pigment',new T.Float32BufferAttribute(tints,3))
}

// Keep the base tucked into the chest during the violinists' side tilt.
// The collar hides the wide root while the jaw casts a warm shadow on
// the two tendons. Six instanced variants share this profile.
export function chamberNeck(b:Plate,tone:number,high:boolean,close=false){
 const n=close?(high?12:10):8
 const xyz:number[]=[],tri:number[]=[],colors:number[]=[]
 const skin=new T.Color(tone)
 const rings=[
  [-.282,.034,.027,.001,.55],close?[-.219,.055,.047,.003,.84]:[-.219,.046,.04,-.003,.84],
  ...(close?[[-.19,.057,.047,-.004,.92]]:[]),
  [-.148,.045,.045,-.01,.71],[-.067,.053,.05,-.009,.51]
 ]
 for(const [j,[y,rx,rz,z,k]] of rings.entries())for(let i=0;i<n;i++){
  const a=2*PI*i/n,front=cos(a),side=sin(a)
  const tendon=Math.exp(-18*(front+.17+6.6*(y+.067))**2)
  // The rear desks include the steep left tilt of the violinists.
  // Bias the concealed root back into the opening, preserving the jaw.
  const root=!close&&j===1?.013:0
  xyz.push(root+side*(rx+.004*tendon),y,z+front*(rz+.003*tendon))
  const shade=k*(.92+.08*front+.21*tendon)
  colors.push(skin.r*shade,skin.g*shade*.98,skin.b*shade*.94)
  if(j){
   const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
   tri.push(u,v,u+n,v,v+n,u+n)
  }
 }
 patch(b,xyz,tri,colors)
}

// A tapered brow follows the slope of each socket. Falloff at both ends
// keeps a small projected eyebrow from reading as a solid black bar.
export function deskBrows(b:Plate,tone:number,style:number){
 const xyz:number[]=[],tri:number[]=[],colors:number[]=[]
 const dye=new T.Color(style===3?0x675246:tone)
 for(const s of [-1,1]){
  const lift=.0014*sin(style*2.7+s)
  for(const [j,[x,y,z,h,k]] of [
   [.013,.012,.101,.0014,1.38],[.027,.016,.097,.0035,.84],
   [.044,.018+lift,.087,.0029,.91],[.06,.013+lift,.072,.0009,1.53]
  ].entries()){
   const i=xyz.length/3
   xyz.push(s*x,y-h,z,s*x,y+h,z-.0005)
   for(const brightness of [.86,1.16])colors.push(dye.r*k*brightness,dye.g*k*brightness,dye.b*k*brightness)
   if(j)tri.push(...(s>0?[i-2,i,i-1,i-1,i,i+1]:[i-2,i-1,i,i-1,i+1,i]))
  }
 }
 patch(b,xyz,tri,colors)
}

// Both rims follow the cheek surface. The narrow opening keeps the
// existing independent mouth instance visible between them.
export function chamberLips(b:Plate,tone:number,high:boolean){
 const xyz:number[]=[],tri:number[]=[],colors:number[]=[],dye=new T.Color(tone)
 const n=high?12:8
 for(const upper of [false,true])for(let row=0;row<3;row++)for(let i=0;i<=n;i++){
  const u=i*2/n-1,r=u*u,t=upper?row*.5:1-row*.5
  const corner=.0015*r+.00044*u,span=(upper?.0057+.0022*sin(PI*Math.abs(u)*1.8):.0081)*(1-.9*r)
  const y=-.083+corner+(upper?1:-1)*(.0013*(1-r)**2+t*span)
  const z=(upper?.1:.0995)-.009*r+(row===1?.0019:t*(upper?-.0038:-.006))*(1-r)
  const shade=(upper?.87:1.04)*(row===1?1.13:t===0?.73:.97)
  const a=xyz.length/3
  xyz.push(.024*u,y,z);colors.push(dye.r*shade,dye.g*shade,dye.b*shade)
  if(row&&i)tri.push(a-n-2,a-n-1,a-1,a-n-1,a,a-1)
 }
 patch(b,xyz,tri,colors)
}
