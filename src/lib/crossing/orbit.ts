import * as T from 'three'
import {base} from '../catalog'

export const tau=Math.PI*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,limit=T.MathUtils.clamp
export function random(s:number){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export function put<A extends T.Object3D>(owner:T.Object3D,a:A,x=0,y=0,z=0){owner.add(a);a.position.set(x,y,z);return a}
export const group=(p:T.Object3D,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
export const pigment=(color:number,metalness=.1,roughness=.54)=>new T.MeshStandardMaterial({color,metalness,roughness})
export const neon=(color:number)=>new T.MeshBasicMaterial({color})
export const mesh=(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>put(p,new T.Mesh(g,m),x,y,z)
const unit=new T.SphereGeometry(1,22,14),cube=new T.BoxGeometry()
export function shape(p:T.Object3D,m:T.Material,x:number,y:number,z:number,a:number,b:number,c:number,box=false){
 const v=mesh(p,box?cube:unit,m,x,y,z);v.scale.set(a,b,c);return v
}
export function line(p:T.Object3D,m:T.Material,r:number,points:number[][],steps=22){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y,z])=>V(x,y,z))),steps,r,8),m)
}
export function flare(p:T.Object3D,col:number,x:number,y:number,z:number,d:number,opacity=.68){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')!,g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [v,a] of [[0,1],[.06,.7],[.27,.23],[.69,.035],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const obj=put(p,new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),color:col,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
 obj.scale.setScalar(d);return obj
}
export function stars(root:T.Object3D,high:boolean){
 const gen=random(122),v=[],c=[]
 for(let i=0;i<(high?6900:2400);i++){
  const a=gen()*tau,u=gen()*2-1,k=Math.sqrt(1-u*u),h=.14+gen()**4*.86
  v.push(Math.cos(a)*k*840,u*840,Math.sin(a)*k*840)
  c.push(h*(.5+gen()),h*(.62+gen()*.4),h*(.7+gen()*.68))
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 return put(root,new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:1.55,sizeAttenuation:false})))
}
export function planet(root:T.Object3D,mars:boolean,high:boolean){
 const load=(name:string)=>{
  const t=new T.TextureLoader().load(base+'orbit/'+name+'.webp');t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;return t
 }
 const sphere=group(root),day=load(mars?'mars':'earth_daymap')
 const skin=new T.MeshStandardMaterial({map:day,roughness:.89,bumpMap:day,bumpScale:.26})
 const haze=mars?undefined:new T.MeshBasicMaterial({map:load('earth_clouds'),transparent:true,opacity:.81,depthWrite:false,blending:T.AdditiveBlending})
 const core=neon(0xf56424)
 const atmosphere=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{tint:{value:new T.Color(mars?0xff8c5c:0x42aeff)}},
  vertexShader:'varying vec3 v,n; void main(){vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec3 v,n; uniform vec3 tint;void main(){float a=1.-abs(dot(normalize(v),normalize(n)));gl_FragColor=vec4(tint,pow(a,4.)*.83);\n#include <colorspace_fragment>\n}'})
 const halves=[-1,1].map(s=>{
  const g=group(sphere)
  const shell=(r:number,m:T.Material)=>{
   const geo=new T.SphereGeometry(r,high?96:48,high?92:46,s*Math.PI/2,Math.PI)
   const uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+s*.25+.16)
   return mesh(g,geo,m)
  }
  shell(50,skin);if(haze)shell(50.42,haze);shell(50.82,atmosphere)
  if(!mars)mesh(g,new T.CircleGeometry(49.99,120),core).rotation.y=-s*Math.PI/2
  return g
 })
 function split(v:number){halves.forEach((g,i)=>{g.position.x=(i?1:-1)*10*v;g.rotation.z=(i?-1:1)*.15*v})}
 return {sphere,split}
}
export function ship(root:T.Object3D){
 const p=group(root),dark=pigment(0x15151c,.66,.33),glass=neon(0xf6a57d)
 for(let i=0;i<5;i++){
  const g=group(p);g.rotation.y=i*tau/5
  const body=mesh(g,new T.OctahedronGeometry(1,1),dark,0,0,.7)
  body.scale.set(1.05,3.8,1.45);body.rotation.x=.16
  line(g,glass,.021,[[0,3,.83],[0,0,2.1],[0,-3,.29]])
 }
 const iris=mesh(p,new T.TorusGeometry(1.73,.038,5,66),glass)
 iris.rotation.x=1.48
 return p
}
export function sky(scene:T.Scene,root:T.Group){
 const light=put(root,new T.DirectionalLight(0xffc690,2.35),-64,45,-36)
 put(root,new T.HemisphereLight(0xffebdc,0xa37e73,1.73))
 const sky=mesh(root,new T.SphereGeometry(1860,32,28),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;void main(){
   vec3 d=normalize(p);float g=pow(max(0.,dot(d,normalize(vec3(-.84,.21,-.51)))),9.);
   vec3 c=mix(vec3(.94,.53,.31),vec3(.11,.23,.49),smoothstep(-.075,.56,d.y));
   c+=vec3(.4,.14,.08)*g+vec3(.13,.085,.068)*smoothstep(.17,.57,sin(49.*d.y+2.*sin(d.z*14.))*sin(36.*d.y+d.x*9.));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}))
 scene.fog=new T.FogExp2(0xf5cda9,.00162)
 return {sky,light}
}
