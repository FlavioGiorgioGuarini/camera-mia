import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'
import {head,gaze} from './theatre-players.ts'
import {seats,seatX} from './theatre-map.ts'

const {PI,sin,cos,abs,min,max}=Math
const {smoothstep}=T.MathUtils
const silk=[0x224957,0x743341,0x273652,0x6a5246,0x42495b,0x223526,0x482536,0x584373,0x224447,0x775031,0x302a2b,0x35687c]
const skin=[0xdba378,0xd18c66,0x985e43,0xe7b593,0xb47c5e,0x754533]
const lapel=[0xf1ba4e,0x93d3cb,0xe8788a,0x8eacc8,0xf2daae,0xa3bd7d]
const bone=0xffeed3,burgundy=0x8a1633,ebony=0x27191a,white=0xffffff

function fauteuil(high:boolean){
 const b=new Plate()
 b.box(0,.222,0,.224,.438,.235,ebony)
 b.box(0,.052,0,.432,.091,.406,0x4a2d23)
 b.box(0,.435,0,.524,.105,.43,burgundy)
 b.put(new T.BoxGeometry(.535,.541,.114),0x6b132b,0,0,.731,-.219,-.143)
 b.shell([[.949,.267,.06,-.25],[1.028,.24,.059,-.258],[1.057,.001,.001,-.26]],burgundy,0,high?12:6)
 for(const s of [-1,1]){
  b.box(s*.291,.346,.023,.042,.599,.081,0x57241e)
  b.box(s*.291,.662,0,.086,.055,.498,0x7d4631)
  if(high)b.box(s*.29,.636,0,.087,.013,.454,0xd4a468)
 }
 return carved(b)
}

function seated(high:boolean){
 const b=new Plate(),n=high?8:5
 b.shell([[.458,.148,.106],[.556,.174,.127],[.81,.165,.11],[.962,.224,.122],[1.061,.069,.061]],white,0,n)
 for(const s of [-1,1]){
  b.put(new T.CylinderGeometry(.062,.069,.378,n,1,true),white,0,s*.197,.797,.066,-.444)
  b.put(new T.CylinderGeometry(.058,.074,.256,n,1,true),white,0,s*.151,.644,.241,1.622,-s*.386)
  b.box(s*.108,.503,.202,.152,.113,.349,0x555259)
  b.box(s*.109,.256,.328,.106,.483,.121,0x3f3c41)
 }
 return carved(b)
}

function profile(high:boolean,style:number){
 const b=new Plate(),hair=[0x201c21,0xc0ad9a,0x553025,0x221b1d][style]
 const n=high?8:6
 b.shell([[-.193,.052,.049],[-.124,.054,.074,.023],[-.042,.084,.093,.003],[.066,.084,.097],[.095,.055,.056]],white,0,n)
 b.shell([[style===2?-.102:.027,.09,.056,-.045],[.051,.095,.105,-.011],[.136,.064,.071,-.011],[.151,.002,.003]],hair,0,n)
 if(high||style===0)b.box(0,-.015,.101,.027,.059,.022,0xdba888)
 for(const s of [-1,1])b.box(s*.034,.004,.094,.028,.008,.009,0x281e21)
 if(high)b.box(0,-.079,.089,.036,.006,.003,0x923b36)
 if(high&&style===3)b.oval(0,.079,-.129,.065,.067,.053,hair,0,6)
 return carved(b)
}

function programme(){
 const b=new Plate()
 b.box(0,0,0,.119,.192,.005,bone)
 for(const s of [-1,1])b.box(s*.052,0,0,.003,.173,.006,0xc28b46)
 b.box(0,.062,0,.073,.012,.006,0x381a20)
 for(let i=0;i<5;i++)b.box(0,.033-i*.019,0,.061+i%2*.015,.005,.006,0x5d493e)
 return carved(b)
}

function threshold(scene:T.Scene){
 const m=new T.ShaderMaterial({
  uniforms:{age:{value:0}},transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
  vertexShader:`
   varying vec2 screen;
   void main(){
    screen=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float age;varying vec2 screen;
   void main(){
    float theta=atan(screen.x,screen.y);
    float d=length(screen)+.018*sin(theta*7.+age*2.)+.009*cos(theta*13.-age);
    float fringe=.0035/(.005+abs(d-.826));
    float seam=sin(d*31.+age+sin(theta*9.+age*.72));
    vec3 glow=mix(vec3(.24,.76,.98),vec3(1.,.876,.55),.5+.5*seam);
    float alpha=1.-smoothstep(.85,1.,d);
    gl_FragColor=vec4(glow*(fringe*2.7+.058*(1.+seam))+.08,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const iris=new T.Mesh(new T.PlaneGeometry(2.449,3.396),m)
 iris.name='IX · Soglia';iris.position.set(0,1.317,9)
 iris.visible=false;scene.add(iris)
 return (phase:string,t:number)=>{
  iris.visible=phase==='incident'||phase==='montage'||phase==='search'
  if(!iris.visible)return
  const s=phase==='incident'?smoothstep(t,0,.948):1
  iris.scale.set(s*s,s,1);m.uniforms.age.value=t
 }
}

// The signature on the printed page is part of the Italian acrostic in every locale.
function inscription(row:T.Group){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx)return
 canvas.width=256;canvas.height=420
 ctx.fillStyle='#ffeed3';ctx.fillRect(0,0,256,420)
 ctx.strokeStyle='#c28b46'
 for(const k of [6,10])ctx.strokeRect(k,k,256-2*k,420-2*k)
 ctx.fillStyle='#6b132b';ctx.textAlign='center'
 ctx.font='44px Georgia, serif';ctx.fillText('IX',128,90)
 ctx.font='bold 30px Georgia, serif'
 for(const [i,s] of ['ORA','FLAVIO HA','VENTITRÉ','ANNI'].entries())ctx.fillText(s,128,157+45*i)
 ctx.font='17px Georgia, serif';ctx.fillText('FGG · Bari · XII 2026',128,372)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const mark=new T.Mesh(new T.PlaneGeometry(.116,.188),new T.MeshStandardMaterial({map}))
 mark.visible=false;mark.matrixAutoUpdate=false;row.add(mark)
 return mark
}

export function theatreAudience(scene:T.Scene,high:boolean){
 const house=new T.Group(),crowd=new T.Group(),row=new T.Group()
 house.name='IX · Platea';crowd.name='Pubblico';row.name='I dodici'
 scene.add(house);house.add(crowd,row)
 const gate=threshold(scene)
 const satin=new T.MeshStandardMaterial({roughness:.693,vertexColors:true})
 const cloth=new T.MeshStandardMaterial({roughness:.861})
 const light=new T.Color(),ref=new T.Object3D(),base=new T.Matrix4(),tmp=new T.Vector3(),up=new T.Vector3(0,1,0)
 const moving:T.InstancedMesh[]=[]
 function batch(parent:T.Group,g:T.BufferGeometry,count:number,mat:T.Material=satin){
  const b=new T.InstancedMesh(g,mat,count)
  b.count=0;parent.add(b)
  if(parent===row){
   b.instanceMatrix.setUsage(T.DynamicDrawUsage)
   b.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,1.7),9.2)
   moving.push(b)
  }
  return b
 }
 function put(mesh:T.InstancedMesh,c:number,x:number,y:number,z:number,X=1,Y=1,Z=1,yaw=0,pitch=0,roll=0){
  ref.position.set(x,y,z);ref.rotation.set(pitch,yaw,roll,'YXZ');ref.scale.set(X,Y,Z)
  ref.updateMatrix();ref.matrix.premultiply(base)
  const i=mesh.count++
  mesh.setMatrixAt(i,ref.matrix);mesh.setColorAt(i,light.setHex(c))
 }
 const chairs=batch(house,fauteuil(high),384)
 const headBob={value:0},reaction={value:0}
 const faces=satin.clone()
 faces.onBeforeCompile=s=>{
  s.uniforms.breath=headBob;s.uniforms.startle=reaction
  s.vertexShader='uniform float breath,startle;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float offset=instanceMatrix[3].x*3.71+instanceMatrix[3].z*2.46;
   float yaw=.112*sin(breath*.765+offset)+startle*sin(offset)*.631;
   transformed.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*transformed.xz;
   transformed.y+=.008*sin(breath*1.72+offset)+startle*.026;`)
 }
 const bodies=batch(crowd,seated(high),512)
 const profiles=Array.from({length:4},(_,i)=>batch(crowd,profile(high,i),160,faces))
 let id=0
 function observer(x:number,y:number,z:number,yaw:number,balcony:boolean){
  id++
  const style=id%4,scale=.909+.158*(.5+.5*sin(id*3.93))
  base.makeRotationY(yaw).setPosition(x,y,z)
  put(bodies,silk[(id*5+Math.floor(id/8))%silk.length],0,.48*(1-scale),0,.87+.11*cos(id*2.73),scale,1)
  put(profiles[style],skin[(id*7+Math.floor(id/6))%6],0,.48+.742*scale,.016,1,1,1,.141*cos(id),balcony?.147:-.092)
 }
 for(let r=0;r<seats.length;r++){
  const {z,n}=seats[r]
  for(const side of [-1,1])for(let i=0;i<n;i++){
   const x=side*seatX(i),yaw=PI+.019*x
   base.makeRotationY(yaw).setPosition(x,0,z)
   put(chairs,white,0,0,0)
   if(i===0&&(r<6||r===6&&side===1))continue
   observer(x,0,z,yaw,false)
  }
 }
 for(let level=1;level<=7;level++)for(let bay=0;bay<19;bay++){
  if((bay+level*3)%11===0)continue
  const sign=(level+bay)%2===0?1:-1
  const u=bay+.5+.331*sign,a=T.MathUtils.clamp((u-9.5)*PI/11,-PI/2,PI/2)
  const x=11.57*sin(a),z=11.57*cos(a)+min(0,u-4,15-u)*3
  const yaw=PI+a-.22*sin(a)
  observer(x,3*level,z,yaw,true)
  put(chairs,white,0,0,0)
 }
 // The near row uses articulated limbs. A scene-relative time also reconstructs
 // the gesture exactly when playback resumes half-way through the sequence.
 const portraits=skin.map((_,i)=>batch(row,head(i,high),2))
 const eyes=batch(row,gaze(),12)
 const joint=batch(row,new T.SphereGeometry(1,high?9:6,high?6:4),12*11,cloth)
 const sleeves=batch(row,new T.CylinderGeometry(.82,1,1,high?9:6),96,cloth)
 const b=new Plate()
 b.shell([[-.064,.153,.102],[.038,.169,.132],[.2,.153,.103],[.403,.213,.115],[.464,.218,.092],[.523,.083,.061]],white,0,high?12:8)
 const coat=batch(row,carved(b),12)
 const paper=batch(row,programme(),24)
 const mark=inscription(row)
 const stem=new T.Matrix4(),face=new T.Matrix4(),leaf=new T.Matrix4()
 function limb(col:number,w:number,x:number,y:number,z:number,X:number,Y:number,Z:number){
  tmp.set(X-x,Y-y,Z-z)
  ref.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
  ref.scale.set(w,tmp.length()+.017,w)
  ref.quaternion.setFromUnitVectors(up,tmp.normalize())
  ref.updateMatrix()
  sleeves.setMatrixAt(sleeves.count,ref.matrix.premultiply(base))
  sleeves.setColorAt(sleeves.count++,light.setHex(col))
 }
 function openBook(fold:number,signature:boolean){
  leaf.copy(base)
  const angle=.079+fold*1.41
  for(const s of [-1,1]){
   base.copy(leaf).multiply(face.makeRotationY(s*angle))
   put(paper,white,s*.06,0,0)
   if(signature&&s===1&&mark){
    mark.visible=true
    mark.matrix.copy(base).multiply(face.makeTranslation(.06,0,.0036))
    mark.matrixWorldNeedsUpdate=true
   }
  }
  base.copy(leaf)
 }
 function fall(i:number,t:number){
  const u=t-12-.042*((i*5)%12)
  if(u<0)return
  const lift=i===11?smoothstep(u,2.4,6.6):0
  if(lift===1)return
  const progress=min(1,u/(2.4+.3*sin(i))),drift=sin(progress*9+i)*(1-progress)
  const spiral=cos(u*5+i)*(1-progress)
  const y=.01+(1.93+.47*cos(i))*(1-progress)+drift*.199+lift*6
  const x=(i%2?1:-1)*(.232+.181*(i%6))+drift*.213
  const z=8.85-progress*(.282+.694*Math.floor(i/6)+.119*(i%3))
  ref.position.set(x,y,z);ref.rotation.set(PI/2+spiral*1.286-lift*2,i*1.612,drift*2,'YXZ')
  ref.scale.set(1,1,1);ref.updateMatrix();base.copy(ref.matrix)
  openBook(.15*(1-progress),false)
 }
 function spectator(i:number,phase:string,age:number){
  const side=i%2?1:-1,r=Math.floor(i/2),style=(i*5+1)%6
  const incident=phase==='incident',resolve=phase==='resolve'
  const t=incident?age-1-(5-r)*.27-(side<0?.12:0):0
  const reveal=resolve?smoothstep(age-i*.111,3,3.719):1
  if(!reveal)return
  const rise=smoothstep(t,0,.63),step=smoothstep(t,.517,1.278)
  const speed=2.27+.024*cos(i)
  const run=max(0,t-1.131)*speed
  const x=side*(seatX(0)-1.085*step),z=seats[r].z-.274*rise+run
  if(z>=9.15)return
  const through=smoothstep(z,8.77,9.15)
  const yaw=-side*PI*(1-.5*smoothstep(t,.287,.828)-.5*smoothstep(t,.81,1.307))
  const wave=sin(step*PI*1.74+run*4.003)*rise
  const stature=.951+.08*(.5+.5*cos(i*3.449))
  const hip=.507+rise*(.42+.035*(1-abs(wave)))
  const breath=.008*sin(1.48*age+i*3.1)
  const look=i===11?(phase==='seat'?sin(min(2.3,age)*PI/2.3):resolve?smoothstep(age,5,6)*(1-smoothstep(age,8,9)):0):0
  const alarm=phase==='alarm'?smoothstep(age,13+i*.08,14+i*.08):incident?1-step:0
  base.makeRotationY(yaw).setPosition(x,0,z).scale(tmp.set(1-through,reveal,1-through))
  stem.copy(base)
  put(coat,silk[i],0,hip,.012,stature,stature,1,0,.075*rise)
  put(joint,bone,0,hip+.409*stature,.112,.059,.109,.013)
  put(joint,lapel[style],0,hip+.429*stature,.129,.054,.023,.013,0,0,.13*sin(i))
  const fold=i!==11?.172+.14*sin(i):phase==='seat'?smoothstep(age,.17,1.719):resolve?1-smoothstep(age,5.1,8.238):
   ['arrival','ticket','foyer','prologue','won','tour'].includes(phase)?0:1
  const bookY=hip+.33+breath-.169*rise+.045*look
  const bookZ=.282+.04*look+.138*fold
  const handX=.066+.058*(1-fold)
  for(const s of [-1,1]){
   const gait=s*wave,kneeX=s*.112,kneeZ=.34-.251*rise+gait*.117
   const kneeY=.48+.039*max(0,gait)
   const ankleZ=.296-.344*rise+gait*.255
   const ankleY=.074+.155*max(0,s*cos(run*4.003))*step
   limb(0x2e2632,.085,kneeX,hip,0,kneeX,kneeY,kneeZ)
   limb(0x2e2632,.068,kneeX,kneeY,kneeZ,kneeX,ankleY,ankleZ)
   put(joint,0x2e2632,kneeX,kneeY,kneeZ,.069,.069,.069)
   put(joint,0x1d1923,kneeX,ankleY-.018,ankleZ+.043,.068,.054,.126,0,.307*rise*gait)
   const elbowY=hip+.14+breath,elbowZ=.116-.044*gait
   const handY=bookY-.037+gait*.023,handZ=bookZ-.112*fold
   limb(silk[i],.069,s*.18,hip+.428*stature,.036,s*.205,elbowY,elbowZ)
   limb(silk[i],.061,s*.205,elbowY,elbowZ,s*handX,handY,handZ)
   put(joint,silk[i],s*.205,elbowY,elbowZ,.063,.065,.063)
   put(joint,skin[style],s*handX,handY,handZ,.037,.039,.056,s*.255)
  }
  face.makeRotationY(.128*sin(age*.86+i*2.881)-side*.784*alarm)
  face.multiply(leaf.makeRotationX(-.087+.142*rise+.639*look+.053*sin(age+i)))
  face.setPosition(.013*wave,hip+.731*stature+breath,.019+rise*.046+.03*look)
  base.multiply(face)
  put(portraits[style],white,0,0,0)
  const blink=.086+.914*smoothstep(abs(sin(age*1.116+i*2.881)),0,.098)
  put(eyes,white,0,-.009,.093,1,blink,1)
  put(joint,0x6a2c28,0,-.083,.095,.019,.0028+.008*alarm,.006)
  base.copy(stem).multiply(face.makeRotationX(.34+.257*look).setPosition(0,bookY,bookZ))
  openBook(fold,i===11&&((resolve&&age>5)||phase==='won'||phase==='tour'))
 }

 return (phase:string,age:number,empty:boolean)=>{
  gate(phase,age)
  crowd.visible=!empty
  row.visible=!empty&&!['montage','search','lost'].includes(phase)
  if(empty)return
  reaction.value=phase==='alarm'?smoothstep(age,14,17):phase==='incident'?1-smoothstep(age,28,34):0
  headBob.value=phase==='incident'?min(age,33):phase==='search'||phase==='montage'?33:age
  if(mark)mark.visible=false
  for(const m of moving)m.count=0
  if(!row.visible)return
  for(let i=0;i<12;i++){
   if(phase==='incident'&&age>=12)fall(i,age)
   else spectator(i,phase,age)
  }
  for(const m of moving){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
}
