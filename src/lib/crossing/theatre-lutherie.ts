import * as T from 'three'
import {Plate} from './club-print.ts'

const {sin,cos,PI}=Math
type Height=(x:number,y:number)=>number

// Roll the back, ribs and spruce table from the same outline. This avoids
// the broad flat cap and the faceted side of an extrusion under the table.
export function soundbox(b:Plate,outline:T.Shape,high:boolean,solo:boolean){
 const rim=outline.getPoints(solo?9:high?5:3).slice(0,-1),n=rim.length
 // Scale along each radius, depth and optional dyed binding. The turned
 // edge and inset purfling are part of the continuous surface.
 const rings=[
  [1.01,-.065,0x79301a],[.972,-.055,0x581b0c],[.972,.052,0x722411],
  [1.014,.057,0x54180b],[1.023,.065,0xb8652e],[.995,.070,0xce8848],
  ...(solo?[[.985,.069,0x572114],[.976,.068,0xdd9759],[.967,.0678,0x451807]]:[[.966,.068,0x632513]]),
  [.91,.071],...(solo?[[.81,.0784]]:[]),[.673,.084],...(solo?[[.52,.0885]]:[]),[.36,.0912],
  ...(solo?[[.18,.0934]]:[])
 ]
 const xyz:number[]=[],tri:number[]=[],rgb:number[]=[]
 const colour=new T.Color(),heart=new T.Color(0xd68438)
 let table=0
 for(const [j,[r,z,dye]] of rings.entries()){
  if(j===6)table=tri.length
  for(const [i,p] of rim.entries()){
   const x=p.x*r,y=p.y*r,k=j*n+i,l=j*n+(i+1)%n
   xyz.push(x,y,z)
   if(j)tri.push(k-n,k,l-n,l-n,k,l)
   // Vary the amber ground along the grain. The ribs carry the shorter
   // waves of figured maple. Shade the areas under the tail and neck.
   const radial=Math.max(0,1.08-r*r*.98)
   const lines=sin(x*157+.44*sin(9*y))
   const flame=cos(57*y+13*x)
   const grain=j<4?1+.19*flame+.09*lines:1+.105*lines+.056*cos(81*x+.36*sin(12*y))
   const shade=1-Math.max(0,1-Math.abs(x)*17)*(Math.abs(y)>.07?.51:.16)
   if(dye)colour.setHex(dye)
   else colour.setHex(0x651e0b).lerp(heart,radial**1.35)
   colour.multiplyScalar(grain*(j<4?1:shade))
   rgb.push(colour.r,colour.g,colour.b)
  }
 }
 const last=xyz.length/3,front=last-n
 xyz.push(0,0,-.065,0,0,.094)
 for(const i of [0x6a2313,0xc2712e]){
  colour.setHex(i);rgb.push(colour.r,colour.g,colour.b)
 }
 for(let i=0;i<n;i++){
  const next=(i+1)%n
  tri.push(last,i,next,last+1,front+next,front+i)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(tri)
 g.computeVertexNormals()
 b.put(g,0)
 g.setAttribute('pigment',new T.Float32BufferAttribute(rgb,3))

 // Interpolate on the very triangles that are rendered. A smooth
 // ellipsoid differs by several millimetres near the C-bouts.
 const height:Height=(x,y)=>{
  for(let i=table;i<tri.length;i+=3){
   const a=3*tri[i],b=3*tri[i+1],c=3*tri[i+2]
   if(xyz[a+2]<0)continue
   const ax=xyz[a],ay=xyz[a+1],bx=xyz[b]-ax,by=xyz[b+1]-ay,cx=xyz[c]-ax,cy=xyz[c+1]-ay
   const det=bx*cy-cx*by
   if(Math.abs(det)<1e-12)continue
   const u=((x-ax)*cy-(y-ay)*cx)/det,v=(bx*(y-ay)-by*(x-ax))/det
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return xyz[a+2]*(1-u-v)+xyz[b+2]*u+xyz[c+2]*v
  }
  throw Error('Point outside spruce table')
 }
 return height
}

// Narrow, tapered inlays follow the crown instead of tubular outlines.
// Each section gives the latitude and the inside and outside edges in mm.
export function soundHoles(b:Plate,height:Height,solo:boolean){
 const contour=[
  [68,66,72],[64,61,78],[57,60,84],[52,64,87],[49,76,88],
  [32,73,83],[-12,68,77],[-26,68,77],[-30,58,87],[-33,69,78],
  [-61,75,84],[-84,80,89],[-89,81,105],[-95,83,111],[-102,90,110],[-106,98,105]
 ]
 const xyz:number[]=[],idx:number[]=[],rgb:number[]=[],cols=solo?3:2
 const colour=new T.Color()
 for(const s of [-1,1])for(const [row,[y,l,r]] of contour.entries()){
  for(let j=0;j<cols;j++){
   const k=xyz.length/3,x=s*(l+(r-l)*j/(cols-1))*.001
   xyz.push(x,.001*y,height(x,.001*y)+(j===1&&solo?.00046:.00089))
   colour.setHex(solo?(j===1?0x080606:j?0x35150c:0x230f09):0x1b0b08)
   rgb.push(colour.r,colour.g,colour.b)
   if(row&&j){
    const a=k-cols-1
    if(s>0)idx.push(a,k-1,a+1,a+1,k-1,k)
    else idx.push(a,a+1,k-1,a+1,k,k-1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(idx);g.computeVertexNormals()
 b.put(g,0)
 g.setAttribute('pigment',new T.Float32BufferAttribute(rgb,3))
}

export function mapleBridge(b:Plate,height:Height,solo:boolean,high:boolean,course:(s:number)=>number){
 const outline=new T.Shape()
 const foot=(x:number)=>height(x,-.064)-.00025
 outline.moveTo(-.049,foot(-.049))
 outline.lineTo(-.026,foot(-.026))
 outline.bezierCurveTo(-.022,.119,.022,.119,.026,foot(.026))
 outline.lineTo(.049,foot(.049));outline.lineTo(.036,.111);outline.lineTo(.045,.127)
 // Cut the crown at the underside of all four courses, preserving the
 // bridge centre and the bow's original contact line at y = -64 mm.
 for(const s of [1,1/3,-1/3,-1])outline.lineTo(.0245*s,course(s))
 outline.lineTo(-.045,.127);outline.lineTo(-.036,.111);outline.closePath()
 if(solo)for(const s of [-1,1]){
  const hole=new T.Path()
  hole.absellipse(s*.021,.126,.008,.009,0,2*PI,true,0)
  outline.holes.push(hole)
 }
 const g=new T.ExtrudeGeometry(outline,{depth:.012,curveSegments:solo?(high?5:3):2,bevelEnabled:false})
 g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
 b.put(g,0xe6b574,0,0,-.058,0,PI/2)
 const p=g.attributes.position,c=g.attributes.pigment
 for(let i=0;i<p.count;i++){
  const scale=.54+.48*T.MathUtils.smoothstep(p.getZ(i),.091,.134)
  c.setXYZ(i,c.getX(i)*scale,c.getY(i)*scale,c.getZ(i)*scale)
 }
}

// End faces buried in the body, pegbox and bridge need no triangles.
// The exposed end of a peg retains its flat cap and normals.
export function shaft(b:Plate,a:number[],z:number[],r:number,end:number,sides:number,dye:number,cap=false){
 const start=new T.Vector3().fromArray(a),stop=new T.Vector3().fromArray(z)
 const axis=stop.clone().sub(start),mid=start.lerp(stop,.5)
 const g=new T.CylinderGeometry(end,r,axis.length(),sides,1,!cap)
 if(cap){
  const first=g.groups[1].start,rim=g.index!.getX(first)
  const triangles=Array.from(g.index!.array.slice(0,first))
  for(let i=1;i<sides-1;i++)triangles.push(rim,rim+i,rim+i+1)
  g.setIndex(triangles)
  g.clearGroups()
 }
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()))
 b.put(g,dye,0,mid.x,mid.y,mid.z)
}
