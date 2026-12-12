import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// A damaged lens carries the parasite for a few seconds. Everything in the
// attack, including the translucent membranes and fibres, moves with the eye.
export function parasite(camera:T.PerspectiveCamera){
 const root=new T.Group();camera.add(root);root.visible=false
 const wet=new T.MeshStandardMaterial({color:0x740819,roughness:.19,metalness:.22,emissive:0x310008,fog:false})
 const gum=new T.MeshStandardMaterial({color:0x9c4332,roughness:.25,emissive:0x340607,fog:false})
 const bone=new T.MeshStandardMaterial({color:0xe1bda0,roughness:.41,emissive:0x38221a,fog:false})
 const black=new T.MeshBasicMaterial({color:0x050006,fog:false}),pupil=new T.MeshBasicMaterial({color:0xff9b54,fog:false})
 const white=new T.MeshBasicMaterial({color:0xfff8d6,fog:false})
 let seed=21
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function put(p:T.Group,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const b=new T.Mesh(g,m);p.add(b);b.position.set(x,y,z);b.renderOrder=502;return b
 }
 function ball(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number){
  return put(p,new T.SphereGeometry(r,20,16),m,x,y,z)
 }
 const jaw=new T.Group();root.add(jaw)
 const eye=new T.Group();jaw.add(eye)
 ball(jaw,black,0,0,-.31,.86).scale.set(.64,.99,.42)
 ball(eye,gum,0,.03,.046,.277).scale.y=.86
 ball(eye,pupil,0,.02,.232,.145)
 ball(eye,black,0,.014,.3,.108).scale.x=.6
 ball(eye,white,-.039,.07,.387,.019)
 const tau=Math.PI*2
 const shells:T.BufferGeometry[]=[],roots:T.BufferGeometry[]=[],teeth:T.BufferGeometry[]=[]
 for(let i=0;i<62;i++){
  const a=tau*i/62,ca=Math.cos(a),sa=Math.sin(a)
  const tooth=new T.ConeGeometry(.028+rand()*.019,.17+rand()*.23,7)
  tooth.rotateX(.48);tooth.rotateZ(a+Math.PI*.5);tooth.translate(ca*.46,sa*.71,.171+rand()*.088)
  teeth.push(tooth)
  for(let k=0;k<2;k++){
   const path=new T.CatmullRomCurve3(Array.from({length:7},(_,j)=>{
    const u=j/6,b=a+.21*Math.sin(u*11+i*3.1)
    return new T.Vector3((.47+.96*u)*Math.cos(b),(.79+u*.88)*Math.sin(b),.14+.15*Math.cos(4*u+a*7)-u*.64)
   }))
   ;(k?roots:shells).push(new T.TubeGeometry(path,15,k?.018+rand()*.046:.078+rand()*.035,5))
  }
 }
 for(const [gs,m] of [[teeth,bone],[roots,wet],[shells,gum]] as const){
  put(jaw,mergeGeometries(gs),m);gs.forEach(g=>g.dispose())
 }
 const light=new T.PointLight(0xffbc8d,.3,.84,1.4);light.position.set(-.19,.13,-.055);camera.add(light);light.intensity=0
 const image=document.createElement('canvas');image.width=1280;image.height=800
 const q=image.getContext('2d')!
 for(let i=0;i<660;i++){
  const angle=rand()*tau,d=.62+rand()*.65,x=640+Math.cos(angle)*d*658,y=400+Math.sin(angle)*d*418
  const rad=(1-rand()**.13)*78+1
  const fill=q.createRadialGradient(x+rad*.3,y-rad*.29,.1,x,y,rad)
  fill.addColorStop(0,'#bd3c2cba');fill.addColorStop(.21,'#78141ac9');fill.addColorStop(.75,'#380311d4');fill.addColorStop(.91,'#200208e0');fill.addColorStop(1,'#51030f00')
  q.fillStyle=fill;q.beginPath();q.arc(x,y,rad,0,tau);q.fill()
  if(rad>16){
   q.strokeStyle='#54030a85';q.lineWidth=.4+rand()*2.2;q.beginPath();q.moveTo(x,y)
   q.bezierCurveTo(x,y+rad*2,x+8,y+rad*2,x+6,y+rad*5);q.stroke()
  }
 }
 const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace
 const stain=new T.MeshBasicMaterial({transparent:true,map,depthWrite:false,depthTest:false,fog:false})
 const film=new T.Mesh(new T.PlaneGeometry(1,1),stain);film.renderOrder=960;camera.add(film);film.visible=false
 let age=50,hand=1,fatal=false
 function hit(dead:boolean){age=0;hand*=-1;fatal=dead}
 function render(dt:number,mild:boolean,reduced:boolean){
  age+=dt
  const flash=fatal?1.32:.78,h=Math.tan(camera.fov*Math.PI/360)
  root.visible=!mild&&age<flash
  light.intensity=0
  if(root.visible){
   const f=Math.sin(Math.PI*age/flash),progress=reduced?.52:f**.48
   const z=.49-progress*.184
   root.position.set(hand*((1-progress)*1.61+(fatal?0:.32))*h*camera.aspect*z,.005,-z)
   root.scale.setScalar(z*h*(fatal?1.25:.83)*Math.min(1,camera.aspect+.19))
   root.rotation.z=hand*(.28+progress*.27)
   jaw.scale.y=.72+.3*progress
   eye.rotation.y=-hand*.3+.16*Math.sin(age*12)
   light.intensity=progress*.245
  }
  film.visible=!mild&&age<6
  if(film.visible){
   stain.opacity=Math.min(.91,(6-age)*.21)
   film.position.set(0,0,-.055);film.scale.set(h*.11*camera.aspect,h*.11,1)
  }
 }
 return {hit,render}
}
