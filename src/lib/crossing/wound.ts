import * as T from 'three'
import {opticalEye} from './forest-eye'
import {membrane,strands} from './filaments'

// The parasite is lodged on the lens. Opposed rings of tapered barbs close
// around a separately articulated eye. No new meshes are built on impact.
export function parasite(camera:T.PerspectiveCamera,high:boolean){
 const root=new T.Group();camera.add(root);root.visible=false
 const grain=membrane(772)
 const material=(emissive:number,roughness:number,bumpScale:number)=>{
  const surface=new T.MeshStandardMaterial({
   map:grain,vertexColors:true,bumpMap:grain,bumpScale,roughness,metalness:.14,emissive,emissiveMap:grain,fog:false
  })
  // The lens can be a few cm from the flashlight. Compress its radiance
  // locally, retaining colour ratios instead of clipping the closest folds.
  surface.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
    outgoingLight/=1.+1.45*peak;
    #include <opaque_fragment>
   `)
  }
  return surface
 }
 const wet=material(0x220008,.235,.011),gum=material(0x260505,.29,.02),bone=material(0x472510,.39,.005)
 let seed=21
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function put(p:T.Group,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const b=new T.Mesh(g,m);p.add(b);b.position.set(x,y,z);b.renderOrder=502;return b
 }
 const jaw=new T.Group();root.add(jaw)
 const eye=new T.Group();jaw.add(eye)
 const black=new T.MeshBasicMaterial({color:0x060108,fog:false})
 put(jaw,new T.SphereGeometry(.86,24,16),black,0,0,-.32).scale.set(.72,1.02,.43)
 const lens=opticalEye(eye,high)
 const tau=Math.PI*2
 const shells=strands(),veins=strands(),tendons=strands(),teeth=strands()
 const count=high?74:49
 const rim=(a:number,r:number,z:number)=>new T.Vector3((.438+r)*Math.cos(a),(.607+.93*r)*Math.sin(a),z)
 for(let row=0;row<3;row++){
  const path=Array.from({length:53},(_,i)=>{
   const a=tau*i/52
   return rim(a,.069+row*.085+.027*Math.sin(5*a+row),.165-.027*row+.042*Math.cos(4*a+row))
  })
  shells.add(path,high?132:80,high?11:7,u=>.076+.016*Math.cos(u*23*tau),row===0?0x91342f:0x622128,.079)
 }
 for(let i=0;i<count;i++){
  const a=tau*(i+.33*rand())/count,z=.22+.038*Math.cos(4*a)+rand()*.026
  const depth=.094+.18*rand(),width=.011+.022*rand()
  // The far end hooks inward. A second recessed row is visible through the gaps.
  teeth.add([rim(a,.09,z-.077),rim(a,.018,z+.027),rim(a+.018,-depth*.47,z+.062),rim(a+.036,-depth,z-.025)],
   high?9:6,high?7:5,t=>width*(1-.989*t**1.54),i%4?0xf9cf94:0xcca073,.035)
  if(i%2===0)teeth.add([rim(a,-.009,z-.16),rim(a-.023,-.117,z-.085),rim(a-.05,-depth*.88,z-.09)],
   6,5,t=>.015*(1-.97*t),0xb57852,.058)
  const sweep=rand()-.5,r=.047+rand()*.062
  const path=Array.from({length:8},(_,j)=>{
   const t=j/7,b=a+t*sweep+.078*Math.sin(t*7+a*2.7)
   return rim(b,.07+t*.94,z-.07+.093*Math.sin(8*t+a*5)-.66*t*t)
  })
  shells.add(path,high?21:14,high?7:5,u=>r*(.58+.59*Math.sin(u*3.1)),i%3?0x590e1c:0x87302c,.115)
  const v=path.map((pt,n)=>pt.clone().add(new T.Vector3(.025*Math.cos(n+a),.023*Math.sin(n+a),r*.86)))
  veins.add(v,high?15:12,5,t=>.008+.015*Math.sin(t*4+.15)**2,i%5?0x9d2930:0xc6503e)
  if(i%4===0){
   const b=a+.52+rand()*.74
   tendons.add([rim(a,.07,z),rim(a+.16,-.04,.253),rim(b-.14,-.041,.206),rim(b,.056,z)],
    12,4,t=>.0019+.011*(1-Math.sin(t*Math.PI))**3,0xffd099)
  }
 }
 // Suspensory strands disappear behind the globe when the pupil contracts.
 for(let i=0;i<34;i++){
  const a=tau*(i+.22*rand())/34
  const p=new T.Vector3(.175*Math.cos(a+.46),.15*Math.sin(a+.46),.028)
  veins.add([rim(a,.06,.042),rim(a+.24,-.078,.024),p],8,5,u=>(.008+Math.cos(u*6)*.003)*(1+.57*Math.sin(a)),0x893329,.11)
 }
 put(jaw,shells.build(),gum)
 put(jaw,veins.build(),wet)
 const bite=put(jaw,teeth.build(),bone)
 const saliva=put(jaw,tendons.build(),material(0x482621,.14,.003))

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
   const phase=age/flash
   const progress=reduced?.75:T.MathUtils.smootherstep(phase,0,.32)*(1-T.MathUtils.smoothstep(phase,.72,1))
   const z=.55-progress*.162
   root.position.set(hand*((1-progress)*1.61+(fatal?0:.24))*h*camera.aspect*z,.005,-z)
   root.scale.setScalar(z*h*(fatal?1.25:.83)*Math.min(1,camera.aspect+.19))
   root.rotation.z=hand*(.22+progress*.174)
   jaw.scale.y=.72+.3*progress
   const instant=reduced?.22:age
   eye.rotation.y=-hand*.17+.131*Math.sin(instant*12)
   eye.rotation.x=.077*Math.cos(instant*10)
   lens.update(instant,progress)
   bite.rotation.z=.049*Math.sin(instant*9)
   bite.scale.y=1.13-.21*progress
   bite.scale.x=1.07-.14*progress
   saliva.scale.copy(bite.scale)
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
