import * as T from 'three'
import type {World} from './api'
export {T}
export const pi=Math.PI,tau=2*pi
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function place<O extends T.Object3D>(p:T.Object3D,o:O,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export const group=(p:T.Object3D,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z)
export const material=(color:number,metalness=.1,roughness=.57)=>new T.MeshStandardMaterial({color,metalness,roughness})
export const lamp=(color:number)=>new T.MeshBasicMaterial({color})
export const mesh=(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>place(p,new T.Mesh(g,m),x,y,z)
export function seed(n:number){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
export function world(w:World,sky:number,mist:number,strength:number,light:number,bounce:number){
 const scene=w.scene
 scene.background=new T.Color(sky)
 scene.fog=new T.FogExp2(mist,strength)
 const hemi=place(scene,new T.HemisphereLight(light,bounce,1.42))
 const sun=place(scene,new T.DirectionalLight(0xffe6c1,2.1),-8,17,5)
 const rim=place(scene,new T.DirectionalLight(0x84f2ee,1.34),7,4,-8)
 const eye=place(scene,new T.PointLight(0xffddb5,9,10,1.7))
 w.music('')
 return {hemi,sun,rim,eye}
}
// Small moving assemblies and repeated ornament share geometry. Preserve the
// local coordinate system of each moving part when instancing a batch.
export function craft(high:boolean){
 const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,high?18:10)
 const globe=new T.SphereGeometry(.5,high?16:10,high?11:7)
 const matte=material(0xffffff),glint=lamp(0xffffff)
 function unit(parent:T.Object3D,m:T.Material,x:number,y:number,z:number,a:number,b:number,c:number,g:T.BufferGeometry=cube){
  const n=mesh(parent,g,m,x,y,z);n.scale.set(a,b,c);return n
 }
 function batch(p:T.Object3D){
  const groups=new Map<T.BufferGeometry,Map<T.Material,{matrix:T.Matrix4,tint:T.Color}[]>>()
  const transform=new T.Object3D()
  function add(color:number,x:number,y:number,z:number,a:number,b:number,c:number,yaw=0,roll=0,g:T.BufferGeometry=cube,bright=false,pitch=0){
   const m=bright?glint:matte
   if(!groups.has(g))groups.set(g,new Map())
   const layer=groups.get(g)!
   if(!layer.has(m))layer.set(m,[])
   transform.position.set(x,y,z);transform.rotation.set(pitch,yaw,roll,'YXZ')
   transform.scale.set(a,b,c);transform.updateMatrix()
   layer.get(m)!.push({matrix:transform.matrix.clone(),tint:new T.Color(color)})
  }
  function finish(){
   for(const [g,layers] of groups)for(const [m,items] of layers){
    const out=new T.InstancedMesh(g,m,items.length)
    items.forEach((v,i)=>{out.setMatrixAt(i,v.matrix);out.setColorAt(i,v.tint)})
    p.add(out)
   }
   groups.clear()
  }
  return {add,finish}
 }
 // Silhouettes with collars, bent elbows and articulated shoulders.
 function keeper(p:T.Object3D,x:number,y:number,z:number,shade:number){
  const person=group(p,x,y,z),body=batch(person)
  body.add(0x221f29,0,1.66,0,.29,.34,.3,0,0,globe)
  body.add(0xc19878,0,1.59,.04,.254,.287,.256,0,0,globe)
  body.add(shade,0,1.07,0,.475,.86,.34,0,0,globe)
  body.add(0xeee6ce,0,1.44,.02,.262,.074,.236,0,0,rod)
  const arms=[]
  for(const s of [-1,1]){
   body.add(0x201c2b,s*.102,.45,0,.164,.83,.171,0,0,rod)
   body.add(0x100e13,s*.102,.067,.046,.16,.13,.28,0,0,globe)
   const joint=group(person,s*.214,1.33),arm=batch(joint)
   arm.add(shade,0,-.157,0,.128,.39,.128,0,0,rod)
   arm.add(shade,0,-.378,.125,.11,.286,.11,0,0,rod,false,-1.23)
   arm.add(0xc19878,0,-.43,.272,.09,.102,.136,0,0,globe)
   arm.finish();arms.push(joint)
  }
  body.finish()
  return {person,arms}
 }
 return {unit,batch,keeper,cube,rod,globe}
}
export function haze(p:T.Object3D,col:number,x:number,y:number,z:number,width:number){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=64
 const c=sheet.getContext('2d')!,g=c.createRadialGradient(32,32,1,32,32,32)
 g.addColorStop(0,'#ffffffaa');g.addColorStop(.26,'#ffffff28');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,64,64)
 const s=place(p,new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(sheet),color:col,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
 s.scale.setScalar(width)
 return s
}
