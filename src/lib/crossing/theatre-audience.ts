import * as T from 'three'
import {Plate} from './club-print.ts'
import {contact,upholstery} from './theatre-ornaments.ts'
import {carved} from './theatre-instruments.ts'
import {head,gaze,hand,coiffure} from './theatre-players.ts'
import {seats,seatX} from './theatre-map.ts'

const {PI,sin,cos,abs,min,max}=Math
const {smoothstep}=T.MathUtils
const silk=[0x214553,0x74283c,0x243450,0x4c3a36,0x3e4659,0x193a32,0x52243a,0x4a365d,0x224447,0x765034,0x302a2b,0x274960]
const skin=[0xdba378,0xd18c66,0x985e43,0xe7b593,0xb47c5e,0x754533]
const lapel=[0xf1ba4e,0x93d3cb,0xe8788a,0x8eacc8,0xf2daae,0xa3bd7d]
const bone=0xffeed3,burgundy=0x8a1633,ebony=0x27191a,white=0xffffff

function fauteuil(high:boolean){
 const b=new Plate()
 // Sweep the velvet in lateral sections. The rim rises over the shoulders
 // and returns into the padded sides. Profiles run clockwise in YZ.
 function cushion(back:boolean){
  const sections=high?6:4,points:number[]=[],triangles:number[]=[]
  const n=back?6:5
  for(let i=0;i<=sections;i++){
   const u=sin(PI*(i/sections-.5)),edge=u*u,roll=edge**6
   const x=(back?.267:.261)*u,h=1.062-.048*edge-.019*roll,z=.033*edge
   const contour=back?[
    [.414,-.115+z],[.719,-.139+z-.02*roll],[h-.034,-.2+z-.02*roll],
    [h,-.251+z],[h-.018,-.302+z+.019*roll],[.414,-.232+z]
   ]:[
    [.381,-.154],[.394,.196-.029*roll],[.44,.227-.021*edge-.032*roll],
    [.487-.02*roll,.16],[.492-.018*roll,-.15]
   ]
   for(const [j,[y,depth]] of contour.entries()){
    points.push(x,y,depth)
    if(!i)continue
    const a=(i-1)*n+j,k=(i-1)*n+(j+1)%n
    triangles.push(a,a+n,k,k,a+n,k+n)
   }
  }
  for(let j=1;j<n-1;j++){
   const end=sections*n
   triangles.push(0,j,j+1,end,end+j+1,end+j)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(triangles);g.computeVertexNormals()
  b.put(g,back?0x791128:burgundy)
 }
 b.box(0,.222,0,.224,.438,.235,ebony)
 cushion(false);cushion(true)
 for(const s of [-1,1]){
  b.box(s*.291,.346,.023,.042,.599,.081,0x57241e)
  const rail=new T.CylinderGeometry(.036,.042,.494,high?7:5,1,true)
  rail.scale(1,1,.76)
  b.put(rail,0x80472d,0,s*.291,.662,0,PI/2-.022)
  b.put(new T.CircleGeometry(.036,high?7:5).scale(1,.76,1),0xbc8457,0,s*.291,.667,.247)
  if(high)b.put(new T.CircleGeometry(.042,7).scale(1,.76,1),ebony,0,s*.291,.657,-.247,0,PI)
 }
 const chair=carved(b),pos=chair.getAttribute('position'),uv=new Float32Array(pos.count*2)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  uv[2*i]=.5+x*1.52
  uv[2*i+1]=y>.495||z<-.16?(y-.41)*1.5:.5-z*1.5
 }
 chair.setAttribute('uv',new T.BufferAttribute(uv,2))
 return chair
}

function seated(high:boolean){
 const b=new Plate(),n=high?7:5
 b.shell([[.458,.148,.106],[.556,.174,.127],[.81,.165,.11],[.962,.224,.122],[1.061,.069,.061]],white,0,n)
 for(const s of [-1,1]){
  b.put(new T.CylinderGeometry(.075,.064,.378,5,1,true),white,0,s*.197,.797,.066,-.444)
  b.put(new T.CylinderGeometry(.051,.068,.25,5,1,true),white,0,s*.151,.644,.241,1.622,-s*.386)
  b.put(new T.CylinderGeometry(.076,.073,.345,4,1,true),0x6a6370,0,s*.108,.503,.202,PI/2)
  b.put(new T.CylinderGeometry(.07,.058,.482,4,1,true),0x524952,0,s*.109,.256,.328)
  b.put(new T.PlaneGeometry(.035,.217),0x9a8992,0,s*.051,.924,.117,0,0,-s*.47)
 }
 return carved(b)
}

function profile(high:boolean,style:number){
 const b=new Plate(),hair=[0x201c21,0xc0ad9a,0x553025,0x221b1d][style]
 const n=high?8:6
 b.shell([[-.235,.055,.05],[-.126,.06,.074,.023],[-.042,.084,.093,.003],[.066,.084,.097],[.095,.055,.056]],white,0,n)
 coiffure(b,hair,style,high,false)
 // Narrow, angled eyelids replace solid blocks at the back of the house.
 if(high||style===0)b.put(new T.ConeGeometry(.016,.064,4),0xffdabb,0,0,-.018,.102,-.19)
 for(const s of [-1,1])b.put(new T.PlaneGeometry(.032,.009),0x281e21,0,s*.034,.003,.097,0,s*.39,s*.064)
 b.put(new T.PlaneGeometry(.036,.006),0x923b36,0,0,-.079,.096,.2)
 if(high&&style===3)b.oval(0,.039,-.126,.065,.067,.053,hair,0,6)
 return carved(b)
}

function programme(high:boolean){
 const b=new Plate()
 b.box(0,0,0,.119,.192,.005,bone)
 for(const s of [-1,1])b.box(s*.052,0,0,.003,.173,.006,0xc28b46)
 b.box(0,.062,0,.073,.012,.006,0x381a20)
 for(let i=0;i<5;i++)b.put(new T.PlaneGeometry(.061+i%2*.015,.003),0x5d493e,0,0,.033-i*.019,.003)
 if(high){
  b.box(0,.001,-.003,.12,.193,.002,0x761832)
  b.box(0,.001,-.0046,.111,.182,.001,0xb9925b)
  b.box(0,.001,-.0053,.107,.177,.001,0x5b1731)
  b.box(0,.001,-.006,.034,.034,.001,0xd8b983,0,PI/4)
  b.box(0,.001,-.0066,.028,.028,.001,0x761832,0,PI/4)
 }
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
 canvas.width=512;canvas.height=840;ctx.scale(2,2)
 ctx.fillStyle='#ffeed3';ctx.fillRect(0,0,256,420)
 const edge=ctx.createLinearGradient(0,0,256,0)
 edge.addColorStop(0,'#82522287');edge.addColorStop(.08,'#bc873418')
 edge.addColorStop(.48,'#fff8df55');edge.addColorStop(1,'#ae79331f')
 ctx.fillStyle=edge;ctx.fillRect(0,0,256,420)
 ctx.strokeStyle='#c28b46'
 for(const k of [6,10])ctx.strokeRect(k,k,256-2*k,420-2*k)
 for(const x of [18,238])for(const y of [18,402]){
  ctx.beginPath();ctx.arc(x,y,6,0,PI*2);ctx.stroke()
 }
 for(let r=0;r<12;r++){
  ctx.beginPath();ctx.ellipse(128,70,44,32,r*PI/12,0,PI*2);ctx.stroke()
 }
 for(const y of [117,328]){
  ctx.fillStyle='#936326';ctx.fillRect(37,y,182,1)
  for(let i=0;i<4;i++){
   ctx.beginPath();ctx.ellipse(107+14*i,y,4.7,3.8,-.4,0,PI*2);ctx.fill()
   ctx.fillRect(111+i*14,y-10-i%2*4,1.2,11+i%2*4)
  }
 }
 ctx.fillStyle='#6b132b';ctx.textAlign='center'
 ctx.font='bold 34px Georgia, serif';ctx.fillText('IX',128,82)
 ctx.font='bold 30px Georgia, serif'
 for(const [i,s] of ['ORA','FLAVIO HA','VENTITRÉ','ANNI'].entries())ctx.fillText(s,128,157+45*i)
 ctx.font='17px Georgia, serif';ctx.fillText('FGG · Bari · XII 2026',128,372)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mark=new T.Mesh(new T.PlaneGeometry(.116,.188),new T.MeshStandardMaterial({map}))
 mark.visible=false;mark.matrixAutoUpdate=false;row.add(mark)
 return mark
}

export function theatreAudience(scene:T.Scene,high:boolean,reduced=false){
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
 const chairs=batch(house,fauteuil(high),384,upholstery(scene,high,true))
 const shade=batch(house,new T.PlaneGeometry(1.09,1.22).rotateX(-PI/2),384,contact(scene))
 const headBob={value:0},reaction={value:0},motion=reduced?.26:1
 const faces=satin.clone()
 faces.onBeforeCompile=s=>{
  s.uniforms.breath=headBob;s.uniforms.startle=reaction
  s.vertexShader='uniform float breath,startle;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float offset=instanceMatrix[3].x*3.71+instanceMatrix[3].z*2.46;
   float yaw=.094*sin(breath*.765+offset)-startle*sign(instanceMatrix[3].x)*.48;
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
   put(shade,white,0,.009,.023)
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
 const portraits=skin.map((_,i)=>batch(row,head(i,high,i===2),2))
 const eyes=batch(row,gaze(),12)
 const joint=batch(row,new T.SphereGeometry(1,high?7:6,4),12*11,cloth)
 const sleeves=batch(row,new T.CylinderGeometry(.82,1,1,high?8:6),12*10,cloth)
 const hands=[-1,1].map(s=>batch(row,hand(s,high,true),12))
 const b=new Plate()
 b.shell([[-.064,.153,.102],[.038,.169,.132],[.2,.153,.103],[.403,.213,.115],[.464,.218,.092],[.523,.083,.061]],white,0,high?12:8)
 const coat=batch(row,carved(b),12)
 const paper=batch(row,programme(high),24)
 const mark=inscription(row)
 const stem=new T.Matrix4(),face=new T.Matrix4(),leaf=new T.Matrix4(),book=new T.Matrix4()
 const wrist=new T.Vector3(),hinge=new T.Matrix4()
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
  const spiral=cos(u*5+i)*(1-progress)*motion
  const y=.01+(1.93+.47*cos(i))*(1-progress)+drift*.199+lift*6
  const x=(i%2?1:-1)*(.232+.181*(i%6))+drift*.213
  const z=8.85-progress*(.282+.694*Math.floor(i/6)+.119*(i%3))
  ref.position.set(x,y,z);ref.rotation.set(PI/2+spiral*1.286-lift*2,i*1.612,drift*2*motion,'YXZ')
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
  const breath=.008*sin(1.48*age+i*3.1)*motion
  const look=i===11?(phase==='seat'?sin(min(2.3,age)*PI/2.3):resolve?smoothstep(age,5,6)*(1-smoothstep(age,8,9)):0):0
  const alarm=phase==='alarm'?smoothstep(age,13+i*.08,14+i*.08):incident?1-step:0
  const startle=phase==='alarm'?smoothstep(age,.13+r*.093,.51+r*.093)*(1-smoothstep(age,1.08+i*.039,2.42+i*.092)):0
  const recoil=motion*(startle+.49*alarm)
  const fingers=i===11?look:phase==='concert'?.5+.5*sin(age*.61+i):0
  base.makeRotationY(yaw).setPosition(x,0,z).scale(tmp.set(1-through,reveal,1-through))
  stem.copy(base)
  const lean=.075*rise-.042*recoil
  put(coat,silk[i],0,hip,.012,stature,stature,1,0,lean)
  const cravat=i%3===0,scarf=i%3===1
  put(joint,scarf?lapel[style]:bone,0,hip+.411*stature,.119+.42*lean,scarf?.121:.063,scarf?.069:.11,.017)
  put(joint,lapel[style],cravat?0:scarf?-.056:.085,hip+(scarf?.308:.438)*stature,.137+.41*lean,
   cravat?.054:scarf?.039:.014,scarf?.13:cravat?.02:.014,.014,0,lean,scarf?-.22:.13*sin(i))
  const fold=i!==11?min(1,.172+.14*sin(i)+.57*rise+.16*recoil):phase==='seat'?smoothstep(age,.17,1.719):resolve?1-smoothstep(age,5.1,8.238):
   ['arrival','ticket','foyer','prologue','won','tour'].includes(phase)?0:1
  const bookY=hip+.33+breath-.121*rise+.045*look-.046*recoil+.021*wave
  const bookZ=.282+.04*look+.117*fold-.038*rise
  // Place both wrists in leaf space, following the fold and the reader's
  // small roll. This also keeps fingers on the paper during the evacuation.
  const tilt=.28+.167*look+.081*rise
  book.makeRotationX(tilt).multiply(hinge.makeRotationZ(motion*(.055*sin(i+age*.86)+.108*wave)))
  book.setPosition(.022*wave,bookY,bookZ)
  for(const s of [-1,1]){
   const gait=s*wave,kneeX=s*.112,kneeZ=.34-.251*rise+gait*.117
   const kneeY=.48+.039*max(0,gait)
   const ankleZ=.296-.344*rise+gait*.255
   const ankleY=.074+.155*max(0,s*cos(run*4.003))*step
   limb(0x2e2632,.085,kneeX,hip,0,kneeX,kneeY,kneeZ)
   limb(0x2e2632,.068,kneeX,kneeY,kneeZ,kneeX,ankleY,ankleZ)
   put(joint,0x2e2632,kneeX,kneeY,kneeZ,.069,.069,.069)
   put(joint,0x1d1923,kneeX,ankleY-.018,ankleZ+.043,.068,.054,.126,0,.307*rise*gait)
   const elbowY=hip+.14+breath+.031*gait,elbowZ=.126-.044*gait
   hinge.makeRotationY(s*(.079+fold*1.41))
   leaf.multiplyMatrices(book,hinge)
   const fingerY=-.047+.017*motion*fingers*s
   wrist.set(s*.139,fingerY,.012).applyMatrix4(leaf)
   limb(silk[i],.069,s*.18,hip+.428*stature,.036+.41*lean,s*.205,elbowY,elbowZ)
   tmp.set(s*.205,elbowY,elbowZ).lerp(wrist,.87)
   const cx=tmp.x,cy=tmp.y,cz=tmp.z
   limb(silk[i],.061,s*.205,elbowY,elbowZ,cx,cy,cz)
   limb(i%3===2?lapel[style]:bone,.041,cx,cy,cz,wrist.x,wrist.y,wrist.z)
   put(joint,silk[i],s*.205,elbowY,elbowZ,.063,.065,.063)
   base.multiply(leaf)
   put(hands[s<0?0:1],skin[style],s*.139,fingerY,.012,.09,-s*PI/2,-.12*s,.78,.85,.82)
   base.copy(stem)
  }
  const notice=phase==='concert'?smoothstep(age,12.58+.04*i,13.41+.04*i):0
  const turn=motion*(.128*sin(age*.86+i*2.881)-side*.678*alarm+.22*notice)
  face.makeRotationY(turn)
  face.multiply(leaf.makeRotationX(-.087+.142*rise+.639*look+.053*sin(age+i)*motion-.147*recoil))
  face.setPosition(.013*wave,hip+.731*stature+breath,.019+rise*.046+.03*look-.023*recoil)
  base.multiply(face)
  put(portraits[style],white,0,0,0)
  const blink=.086+.914*smoothstep(abs(sin(age*1.116+i*2.881)),0,.098)
  put(eyes,white,.002*turn,-.009-.003*look,.093,1,blink,1)
  put(joint,0x6a2c28,0,-.083,.095,.019,.0028+.008*alarm+.004*recoil,.006)
  base.copy(stem).multiply(book)
  openBook(fold,i===11&&((resolve&&age>5)||phase==='won'||phase==='tour'))
 }

 return (phase:string,age:number,empty:boolean)=>{
  gate(phase,reduced?(phase==='incident'?min(age,1):1):age)
  crowd.visible=!empty
  row.visible=!empty&&!['montage','search','lost'].includes(phase)
  if(empty)return
  reaction.value=motion*(phase==='alarm'?smoothstep(age,14,17):phase==='incident'?1-smoothstep(age,28,34):0)
  headBob.value=reduced?0:phase==='incident'?min(age,33):phase==='search'||phase==='montage'?33:age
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
