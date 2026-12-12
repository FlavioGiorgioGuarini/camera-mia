import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// A damaged lens carries the parasite for a few seconds. Everything in the
// attack, including the translucent membranes and fibres, moves with the eye.
export function parasite(camera:T.PerspectiveCamera){
 const root=new T.Group();camera.add(root);root.visible=false
 const wet=new T.MeshStandardMaterial({color:0x4a0510,roughness:.19,metalness:.22,emissive:0x310008,fog:false})
 const gum=new T.MeshStandardMaterial({color:0x70221d,roughness:.25,emissive:0x340607,fog:false})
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
 // Droplets follow the surface of the lens. Narrow trailing rivulets break
 // up the rim, preserving the centre of the viewport and all HUD text.
 for(let i=0;i<32;i++){
  const a=rand()*tau,c=Math.cos(a),s=Math.sin(a)
  const x0=640+c*674,y0=400+s*427
  const dx=-c*(32+rand()*172),dy=-s*(18+rand()*98)
  const w=3+rand()*24
  q.beginPath()
  q.moveTo(x0-s*w,y0+c*w)
  for(let k=0;k<=27;k++){
   const u=k/27,v=w*(1-u)*(.64+.82*rand())
   q.lineTo(x0+dx*u-s*v,y0+dy*u+c*v+21*u*u)
  }
  for(let k=27;k>=0;k--){
   const u=k/27,v=w*(1-u)*(.38+1.09*rand())
   q.lineTo(x0+dx*u+s*v,y0+dy*u-c*v+21*u*u)
  }
  q.closePath()
  const wash=q.createLinearGradient(x0,y0,x0+dx,y0+dy)
  wash.addColorStop(0,'#2d0004ed');wash.addColorStop(.7,'#5d040b88');wash.addColorStop(1,'#75041026')
  q.fillStyle=wash;q.fill()
  for(let k=0;k<37;k++){
   const u=rand()*1.23,r=.38+Math.pow(rand(),3)*4.1
   const x=x0+dx*u+(rand()-.5)*68,y=y0+dy*u+(rand()-.5)*45
   q.fillStyle=k%3?'#39030ac0':'#86180ea8';q.beginPath()
   q.ellipse(x,y,r,r*(1+rand()*1.7),a-1.6,0,tau);q.fill()
   if(k%11||r<1.6)continue
   const end=y+Math.min(116,10+r*rand()*28)
   q.lineWidth=r*.59;q.strokeStyle='#4b0008a1'
   q.beginPath();q.moveTo(x,y)
   q.bezierCurveTo(x-3,y+8,x+4,end-25,x+2,end);q.stroke()
   q.beginPath();q.ellipse(x+2,end,r*.71,r*1.52,0,0,tau)
   q.fillStyle='#380104cb';q.fill()
   q.fillStyle='#ca80744d';q.fillRect(x+1,end-1,1,r*.8)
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
   const z=.55-progress*.162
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
