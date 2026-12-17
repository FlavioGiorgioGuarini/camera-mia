import * as T from 'three'
import {ease} from './rome-basket'

// Coordinates in metres relative to the item. Each ring follows a bone, with
// separate breadth and depth so the distal pads can flatten against the pack.
type Ring=[number,number,number,number,number]
const {sin,cos,PI}=Math
const palm=0xb87858,light=0xe6a57d,knuckle=0xc47a59
export function grip(item:number,fine:boolean){
 const rice=item===2,tea=item===1
 const pos:number[]=[],tri:number[]=[],colors:number[]=[],motion:number[]=[]
 const tint=new T.Color(),up=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3()
 const n=fine?18:12
 function vertex(v:T.Vector3,col:number,shade:number,digit=-1,flex=0){
  tint.setHex(col).multiplyScalar(shade)
  pos.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b);motion.push(digit,flex)
 }
 function strip(index:number,count:number,loop:boolean){
  for(let i=0;i<(loop?count:count-1);i++){
   const j=(i+1)%count,p=index+i,q=index+j
   tri.push(p,q,q+count,p,q+count,p+count)
  }
 }
 function loft(rows:Ring[],col:number,axisX=false,digit=-1){
  const skin=digit>=0,thumb=digit===4,first=pos.length/3
  const nail:number[][]=[]
  up.set(axisX?1:0,axisX?0:1,0)
  for(const [j,row] of rows.entries()){
   const [x,y,z,rx,ry]=row,t=j/(rows.length-1)
   const prev=rows[Math.max(j-1,0)],next=rows[Math.min(j+1,rows.length-1)]
   axis.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
   a.crossVectors(up,axis).normalize();b.crossVectors(axis,a).normalize()
   const at=(u:number,h=0)=>new T.Vector3(x,y,z).addScaledVector(a,(rx+h)*cos(u)).addScaledVector(b,(ry+h)*sin(u))
   const joint=skin&&(j===3||j===6)
   const flex=skin?Math.pow(t,1.65):0
   for(let i=0;i<n;i++){
    const u=i*PI*2/n
    const base=skin&&t>.74?light:joint?knuckle:col
    const shadow=(joint?.83:1)*(.9+.095*sin(u)+.05*cos(3*u+t*4))
    vertex(at(u),base,shadow,digit,flex)
   }
   if(j)strip(first+(j-1)*n,n,true)
   // Nail follows the last phalanx with a raised cuticle and pale free edge.
   if(skin&&j>=7&&j<=10){
    const arc=[.34,.66,.68,.49][j-7]
    for(let i=-3;i<=3;i++){
     const v=at((thumb?0:PI)+i/3*arc,.00034)
     nail.push([v.x,v.y,v.z,flex,i])
    }
   }
  }
  if(!nail.length)return
  const start=pos.length/3
  nail.forEach(([x,y,z,f,i],k)=>{
   vertex(new T.Vector3(x,y,z),k>=21?0xf9d9b4:k<7?0xc48272:0xf0af93,1-.019*i*i,digit,f)
   if(k%7===6&&k>=7)strip(start+k-13,7,false)
  })
 }
 // A flattened metacarpal fan behind the label. The wrist runs directly into
 // the seam of a ribbed knit cuff, then a wider and heavier jacket sleeve.
 const back=rice?-.044:-.054
 loft([[.108,-.127,.026,.034,.027],[.091,-.102,.003,.035,.026],[.073,-.079,-.021,.038,.029],
       [.058,-.055,back+.015,.026,.044],[.042,-.027,back,.021,.049],
       [.033,-.001,back-.002,.016,.044],[.028,.012,back,.011,.032],[.028,.017,back,.002,.001]],palm,true)
 const cloth:Ring[]=[]
 for(let k=0;k<=14;k++){
  const t=k/14,r=.039+.0016*cos(k*PI)+.004*t
  cloth.push([.091+t*.044,-.1-t*.051,.005+t*.042,r,r*.89])
 }
 loft(cloth,0x354244,true)
 loft([[.12,-.142,.042,.044,.038],[.125,-.15,.049,.052,.045],[.132,-.16,.057,.058,.049],
       [.14,-.166,.066,.055,.048],[.157,-.187,.08,.063,.056],[.177,-.206,.098,.061,.056],
       [.221,-.267,.137,.071,.06],[.35,-.45,.249,.082,.074]],0x233039,true)
 loft([[.119,-.135,.034,.044,.039],[.121,-.138,.036,.044,.039]],0x76807a,true)
 for(let i=0;i<4;i++){
  const y=(rice?-.009:tea?.004:.018)-i*.021
  const h=rice?.051+i*.009:.04
  const z=rice?.032:.029,r=[.0102,.0108,.0098,.0085][i]
  const u=h+.012
  loft([
   [.026,y-.005,back,r*1.04,r],[.001,y-.003,back-.002,r,r],[-h*.58,y,back+.002,r*.95,r],
   [-h*.76,y+.001,back+.005,r*.95,r*.92],[-h*.90,y+.001,back+.011,r*1.08,r],
   [-u+.003,y+.001,-.017,r,r],[-u,y,0,r*.91,r*.95],
   [-u+.002,y,.013,r,r],[-h-.006,y+.001,z,r,r],
   [-h+.001,y+.002,z+.008,r*.94,r*.96],[-h+.008,y+.003,z+.013,r*.71,r*.77],
   [-h+.011,y+.003,z+.014,.0008,.001]
  ],0xda9471,false,i)
 }
 const side=rice?.087:tea?.055:.054,front=rice?.043:.052
 loft([
  [.066,-.066,-.027,.023,.024],[.072,-.061,-.012,.023,.022],[side+.008,-.054,.005,.021,.022],
  [side+.006,-.047,.018,.017,.017],[side,-.04,.031,.017,.017],
  [side-.008,-.034,front-.006,.015,.016],[side-.015,-.03,front,.013,.014],
  [side-.019,-.028,front+.003,.014,.014],[side-.025,-.026,front+.004,.014,.014],
  [side-.032,-.023,front+.004,.013,.013],[side-.038,-.022,front+.004,.011,.01],
  [side-.043,-.021,front+.004,.001,.001]
 ],0xdd9c76,false,4)
 const geometry=new T.BufferGeometry(),v=new T.Float32BufferAttribute(pos,3)
 geometry.setAttribute('position',v);geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(tri);geometry.computeVertexNormals()
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.65,emissive:0x170c09}))
 mesh.name=rice?'Presa / involucro':tea?'Presa / bottiglia':'Presa / lattina'
 const curl=new Float32Array(5)
 let last=-1
 function close(fraction:number){
  if(last===fraction)return
  last=fraction
  for(let i=0;i<5;i++)curl[i]=1-ease(fraction,.075*i,.59+.09*i)
  for(let i=0;i<v.count;i++){
   const finger=motion[i*2]
   if(finger<0)continue
   const reach=motion[i*2+1]*curl[finger]
   v.setXYZ(i,pos[i*3]+reach*(finger===4?.035:-.029),pos[i*3+1]+reach*(.012-.006*finger),pos[i*3+2]-reach*.024)
  }
  v.needsUpdate=true
  geometry.computeVertexNormals()
 }
 return {mesh,close}
}
