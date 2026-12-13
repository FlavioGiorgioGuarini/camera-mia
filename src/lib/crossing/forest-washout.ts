import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The last note is pinned on the strip of road between the car and the slip.
// The back wall is beyond the walkable limit so it cannot hide an interaction.
export function washout(road:T.Group,earth:T.MeshStandardMaterial,glow:T.Texture,high:boolean){
 const root=new T.Group()
 root.name='Washout';road.add(root)
 root.position.z=-156
 let seed=341
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const V=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 const rock=new T.IcosahedronGeometry(1,high?2:1)
 const p=rock.attributes.position,uv=rock.attributes.uv
 const colours=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const r=.93+.087*Math.sin(x*11+y*2)*Math.cos(z*5)+.07*Math.cos(4*z+y)
  const k=.48+.31*y+.23*rand()
  p.setXYZ(i,r*x+.19*y,r*y,r*z)
  colours.push(k,k,k)
  uv.setXY(i,x+z*.44,y+z*.83)
 }
 rock.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 rock.computeVertexNormals()
 const count=high?146:78
 const stones=new T.InstancedMesh(rock,earth,count)
 const temp=new T.Object3D()
 let i=0
 function stone(x:number,y:number,z:number,w:number,h:number,d:number,tint:number){
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  temp.rotation.set(-.2+rand()*.4,rand()*6.28,rand()*.6-.3)
  temp.updateMatrix();stones.setMatrixAt(i,temp.matrix);stones.setColorAt(i++,new T.Color(tint))
 }
 for(let j=0;j<14;j++){
  const x=1.42*(j-7)
  stone(x,.15,-6-rand()*3,2.2+rand(),3+rand()*2.2+x*.24,3.8,0xb6b8bf)
 }
 while(i<count){
  const u=rand(),x=rand()*14-7,s=.05+1.6*u*u
  stone(x,0,-.55-s*1.35-rand()*2.32,s,s*(.63+rand()*.56),s*.81,i%3?0xffefda:0x958987)
 }
 stones.receiveShadow=true;root.add(stones)
 const debris:T.BufferGeometry[]=[]
 const piece=(g:T.BufferGeometry,tint:number)=>{
  const colour=new T.Color(tint),n=g.attributes.position.count,values=new Float32Array(n*3)
  for(let i=0;i<n;i++)colour.toArray(values,i*3)
  g.setAttribute('color',new T.BufferAttribute(values,3));debris.push(g)
 }
 function trunk(a:T.Vector3,b:T.Vector3,r:number,col:number){
  const delta=b.clone().sub(a),center=a.clone().lerp(b,.5)
  const rotation=new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.clone().normalize())
  piece(new T.CylinderGeometry(r*.79,r,delta.length(),9).applyQuaternion(rotation).translate(...center.toArray()),col)
 }
 // Fractured utility pole and hanging service line, with a single dim lamp.
 const top=V(-1.3,3.77,-.13)
 trunk(V(5.43,-.1,-.38),top,.155,0x614032)
 trunk(V(-1.95,2.38,-.16),V(-.6,4.76,-.14),.095,0x7d6856)
 for(const x of [-.11,.16]){
  const curve=new T.CatmullRomCurve3([V(-5.4+x,8,16),V(-4.81+x,4.96+x,9),V(-3.39+x,3.1+x,3),V(top.x+x,top.y,0),V(-1.03+x,2.61,.3)])
  piece(new T.TubeGeometry(curve,22,.019,5),0x1e1b19)
 }
 trunk(V(-6.37,2.86,-2),V(3.43,.48,-1.7),.393,0x473329)
 for(let j=0;j<13;j++){
  const f=rand(),a=V(-6.37+f*9.8,2.86-f*2.38,-2+.3*f)
  trunk(a,a.clone().add(V(rand()*1.7-1,.46+rand(),rand()*1.8-1)),.023+rand()*.056,0x372b23)
 }
 // Loose asphalt, clear in front of the eighth sheet.
 for(let j=0;j<27;j++){
  const w=.08+.51*rand(),x=rand()*11-5.5
  piece(new T.BoxGeometry(w*2,w*.78,w*1.7).rotateY(rand()*4).rotateX(-rand()*.38)
    .translate(x,.069,-.62+rand()*(1.71+Math.abs(x)*.63)),j%3===0?0x564f47:0x34363b)
 }
 const fixed=mergeGeometries(debris)
 debris.forEach(g=>g.dispose())
 const ruins=new T.Mesh(fixed,new T.MeshStandardMaterial({vertexColors:true,roughness:.72}))
 ruins.receiveShadow=true;root.add(ruins)
 const light=new T.Group()
 light.position.set(-1.03,2.61,.3);root.add(light)
 const gold=new T.MeshBasicMaterial({color:0xff9a41})
 const bulb=new T.Mesh(new T.SphereGeometry(.082,10,7),gold)
 bulb.position.y=-.23;light.add(bulb)
 const cord=new T.Mesh(new T.CylinderGeometry(.025,.037,.21,7),new T.MeshStandardMaterial({color:0x44332b}))
 cord.position.y=-.105;light.add(cord)
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,color:0xff7c28,depthWrite:false,blending:T.AdditiveBlending}))
 halo.scale.setScalar(3.2);halo.position.copy(bulb.position);light.add(halo)
 function update(z:number,t:number,reduced:boolean){
  root.visible=z< -67
  if(!root.visible)return
  light.rotation.z=reduced?0:.32*Math.sin(3.8*t)+.21*Math.sin(1.7*t)
  halo.material.opacity=reduced?.83:.79+.11*Math.cos(2*t)
 }
 return update
}
