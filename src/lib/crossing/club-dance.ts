import type {ClubFrame} from './club-track'
import * as T from 'three'
import {Plate,soot,steel,bone,brass,foil,cloth,optic,lamp,inkMaterial} from './club-print'
import {witness} from './club-witness'
import type {World} from './api'
const {cos,sin,PI}=Math
const TAU=2*PI
const smooth=T.MathUtils.smoothstep

// A stable scatter keeps the central gantry, the soloist's lift and the
// speaker stacks clear. Scale tiers use the same seed. No frame-time RNG.
function cast(high:boolean){
 let seed=91337
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const occupied:{x:number,z:number}[]=[]
 const gap=high?1.43:1.78
 const allowed=(x:number,z:number)=>(x+2.36)**2+(z+15.86)**2>=3.86&&(z>=-18.3||x<=-4.69)
 const dancers=Array.from({length:high?88:48},()=>{
  let x=0,z=0,best=-1
  for(let n=0;n<47;n++){
   const u=-3.13-8.96*rng(),v=3.63-25.24*rng()
   if(!allowed(u,v))continue
   let near=Infinity
   for(const p of occupied)near=Math.min(near,(p.x-u)**2+(p.z-v)**2)
   if(near>best){x=u;z=v;best=near}
   if(best>=gap*gap)break
  }
  occupied.push({x,z})
  // Most follow the decks. Small pockets dance side-on or turn to a friend.
  const partner=occupied.length>1&&rng()<.22
  let pointX=-13.21,pointZ=-9
  if(partner){
   let near=Infinity
   for(const p of occupied){
    const d=(p.x-x)**2+(p.z-z)**2
    if(d>0&&d<near){near=d;pointX=p.x;pointZ=p.z}
   }
  }
  const rest=Math.atan2(pointX-x,pointZ-z)+.76*(rng()-.5)
  const target=Math.atan2(-1.25-x,-15.53-z)
  const arc=Math.atan2(sin(target-rest),cos(target-rest))
  const height=.889+.224*rng(),width=.829+.332*rng(),stance=.171+.084*rng()
  const style=Math.floor(6*rng()),coat=Math.floor(3*rng()),mask=Math.floor(3*rng())
  const palette=Math.floor(9*rng()),accent=Math.floor(5*rng())
  const delay=.017*Math.abs(x+6.6)+.008*Math.abs(z+10)+.041*rng()
  const offset=(rng()>.5?PI:0)+(rng()-.5)*.49
  return {x,z,height,width,stance,style,coat,mask,palette,accent,rest,target,arc,offset,delay,reach:1,
   handed:rng()>.5?1:-1,phase:TAU*rng(),energy:.58+.42*rng(),cadence:style===2||style===5?.25:.5}
 })
 // Resolve the late arrivals against neighbours once, without a dynamic
 // collision solver. Retain the exclusion zones at the walls and the lift.
 for(let pass=0;pass<9;pass++)for(let i=1;i<dancers.length;i++){
  const a=dancers[i]
  for(let j=0;j<i;j++){
   const b=dancers[j],dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz
   if(d2>=gap*gap||d2<.0001)continue
   const scale=(gap/Math.sqrt(d2)-1)*.52
   const x1=T.MathUtils.clamp(a.x-dx*scale,-12.09,-3.13),z1=T.MathUtils.clamp(a.z-dz*scale,-21.61,3.63)
   const x2=T.MathUtils.clamp(b.x+dx*scale,-12.09,-3.13),z2=T.MathUtils.clamp(b.z+dz*scale,-21.61,3.63)
   if(allowed(x1,z1)){a.x=x1;a.z=z1}
   if(allowed(x2,z2)){b.x=x2;b.z=z2}
  }
 }
 for(const a of dancers)for(const b of dancers){
  if(a===b)continue
  a.reach=Math.min(a.reach,.5*Math.hypot(a.x-b.x,a.z-b.z)-.125)
 }
 return dancers
}

// Vary the entire contour seen from the overhead walkway. Each cut of
// clothes and each mask becomes one batch, independent of the population.
function wardrobe(shape:number){
 const lapel=shape===0,hood=shape===1
 const panel=new Plate().shell(lapel?[
  [-.381,.211,.176],[-.335,.221,.172],[-.152,.152,.117],[.07,.241,.15],[.156,.309,.173],[.234,.091,.092]
 ]:hood?[
  [-.337,.171,.144],[-.297,.213,.165],[-.102,.255,.181],[.125,.291,.186],[.2,.226,.173],[.222,.117,.11]
 ]:[
  [-.314,.111,.094],[-.247,.137,.116],[-.156,.124,.092],[.047,.204,.147],[.171,.218,.14],[.235,.098,.107]
 ],0xffffff,cloth,8)
 panel.tube([0,.164,0],[0,.366,0],.076,steel,foil,.061,6)
 if(lapel){
  for(const s of [-1,1]){
   panel.box(.1*s,.08,.157,.065,.247,.037,soot,0,-s*.59)
   panel.box(.091*s,.04,-.144,.212,.031,.034,bone,lamp,-s*.44)
  }
  panel.box(0,-.139,.126,.019,.267,.015,brass,foil)
 }else if(hood){
  panel.shell([[.025,.071,.048,-.142],[.138,.256,.14,-.143],[.308,.178,.127,-.101],[.328,.147,.117,-.092]],soot,0,8)
  panel.box(0,.134,-.276,.091,.084,.016,steel,foil)
  panel.box(0,.133,-.287,.033,.052,.011,bone,optic)
  panel.box(0,-.144,.161,.21,.122,.025,soot)
 }else{
  panel.box(0,-.066,0,.148,.49,.219,soot)
  panel.box(0,.008,-.138,.114,.312,.046,steel,foil)
  panel.box(0,.015,-.165,.026,.228,.013,bone,optic)
  for(const s of [-1,1])panel.box(.1*s,.087,.132,.066,.213,.026,soot,0,-s*.44)
 }
 return panel
}

function helmet(shape:number){
 const skull=new Plate()
 const hood=shape===1
 skull.shell(shape===0?[
  [-.207,.083,.073,.043],[-.141,.163,.136,.022],[.043,.219,.184],[.135,.19,.175],[.195,.089,.092],[.202,.003,.003]
 ]:hood?[
  [-.201,.122,.095,.023],[-.151,.185,.153],[.084,.222,.21],[.183,.206,.187],[.196,.003,.003]
 ]:[
  [-.206,.062,.059,.074],[-.102,.169,.125,.043],[.04,.181,.192],[.184,.134,.137,-.047],[.246,.004,.004,-.074]
 ],shape===0?bone:hood?soot:0xffffff,shape===2?cloth:foil,hood?8:10)
 skull.box(0,.04,.173,.331,.09,.078,soot)
 if(hood){
  skull.box(0,.099,-.168,.352,.069,.061,0xffffff,cloth)
  skull.box(0,.128,.145,.372,.03,.212,0xffffff,cloth)
 }else if(shape===0){
  skull.box(0,.003,-.162,.184,.198,.077,steel,foil)
  skull.box(0,.012,-.203,.053,.085,.012,bone,optic)
 }else{
  skull.box(0,.154,-.035,.051,.23,.245,soot)
  skull.box(0,.264,-.035,.028,.021,.244,brass,lamp)
 }
 for(const s of [-1,1]){
  skull.box(s*.085,.039,.221,hood?.091:.056,shape===2?.067:.031,.025,bone,optic,-s*.2)
  skull.box(s*.186,.026,-.018,.06,hood?.193:.14,.118,soot)
  skull.box(s*.214,.032,-.018,.026,.088,.066,0xffffff,cloth)
  // Every face retains the same upside-down smile on the stop.
  skull.box(s*.056,-.096,.18,.148,.065,.035,soot,0,-s*.53)
  skull.box(s*.054,-.092,.2,.137,.018,.019,bone,lamp,-s*.53)
 }
 return skull
}

// Each shape is submitted once per frame. Rigid printed shells and pairs of
// two-link legs let the soles stay on the floor while the pelvis moves.
export function dance(parent:T.Group,high:boolean,w:World){
 const mat=inkMaterial()
 const singer=witness(parent,mat,high)
 const crowd=cast(high),total=crowd.length
 const pose=new T.Object3D(),axis=new T.Vector3(),up=new T.Vector3(0,1,0)
 const floor=-3.522
 function many(part:Plate,count:number){
  const m=new T.InstancedMesh(part.bake(),mat,count)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;parent.add(m)
  return m
 }
 const outfit=[0,1,2].map(n=>many(wardrobe(n),crowd.filter(p=>p.coat===n).length))
 const masks=[0,1,2].map(n=>many(helmet(n),crowd.filter(p=>p.mask===n).length))
 const limb=new Plate().shell([
  [-.5,.57,.57],[-.393,1.05,1.05],[.287,.63,.63],[.5,.8,.8]
 ],soot,foil,5)
 limb.shell([[-.424,.92,.92],[-.325,1.145,1.145],[.149,.899,.899]],0xffffff,cloth,5)
 const limbs=many(limb,total*8)
 const feet=many(new Plate().box(0,0,.033,.158,.115,.286,soot)
  .box(0,-.04,.044,.168,.034,.268,0xffffff,cloth)
  .box(0,.038,.113,.123,.039,.039,steel,foil),total*2)
 const hands=many(new Plate().oval(0,0,0,.076,.101,.064,steel,foil,6)
  .box(.048,.019,.04,.058,.084,.068,0xffffff,cloth),total*2)
 const hips=many(new Plate().box(0,0,0,.345,.183,.225,steel,foil)
  .box(0,.036,0,.354,.056,.235,soot).box(0,.034,.122,.087,.044,.014,brass,foil),total)
 const tint=[0x4fe9e8,0xeb344d,0xbd913a,0x9565f9,0xefe2c7,0x70b0ff,0xd95698,0x30345a,0x286d76]
 const print=new T.Color(),bodySlot=[0,0,0],headSlot=[0,0,0]
 const wardrobeIndex=crowd.map(({coat,mask,palette,accent},i)=>{
  const body=bodySlot[coat]++,head=headSlot[mask]++
  print.setHex(tint[palette])
  outfit[coat].setColorAt(body,print)
  for(let j=0;j<2;j++)limbs.setColorAt(i*8+j*4+2,print)
  print.setHex(tint[(palette+accent)%tint.length])
  masks[mask].setColorAt(head,print)
  for(let j=0;j<2;j++){
   hands.setColorAt(i*2+j,print)
   feet.setColorAt(i*2+j,print)
   limbs.setColorAt(i*8+j*4+3,print)
  }
  print.setHex(tint[accent===0?palette:accent===1?8:7]).multiplyScalar(coat===2?.63:.9)
  for(let j=0;j<2;j++){
   limbs.setColorAt(i*8+j*4,print)
   limbs.setColorAt(i*8+j*4+1,print)
  }
  return {body,head}
 })
 // A single instanced pass, fading to zero at the edges. Each heel follows
 // its own shadow, with a larger, softer oval below the centre of mass.
 const disk=new T.CircleGeometry(.5,10)
 const shade=new T.BufferAttribute(new Float32Array(disk.attributes.position.count*4),4)
 for(let j=0;j<shade.count;j++)shade.setXYZW(j,1,1,1,j===0?1:0)
 disk.setAttribute('color',shade);disk.rotateX(-PI/2)
 const shadow=new T.InstancedMesh(disk,new T.MeshBasicMaterial({color:0x03010b,vertexColors:true,transparent:true,opacity:.9,depthWrite:false}),total*3)
 shadow.frustumCulled=false;shadow.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(shadow)
 function ground(i:number,x:number,z:number,yaw:number,width:number,depth:number){
  pose.position.set(x,floor+.001,z);pose.rotation.set(0,yaw,0)
  pose.scale.set(width,1,depth);pose.updateMatrix();shadow.setMatrixAt(i,pose.matrix)
 }
 function put(m:T.InstancedMesh,i:number,x:number,y:number,z:number,angle:number,rx:number,rz:number,s:number,width=s){
  pose.position.set(x,y,z);pose.rotation.set(rx,angle,rz,'YXZ')
  pose.scale.set(width,s,s);pose.updateMatrix();m.setMatrixAt(i,pose.matrix)
 }
 function bar(i:number,r:number,x:number,y:number,z:number,X:number,Y:number,Z:number){
  pose.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
  axis.set(X-x,Y-y,Z-z)
  pose.scale.set(r,axis.length()+.014,r)
  pose.quaternion.setFromUnitVectors(up,axis.normalize());pose.updateMatrix();limbs.setMatrixAt(i,pose.matrix)
 }
 const moving=[...outfit,...masks,hips,limbs,hands,feet,shadow]
 let staticPose=false
 function move(seconds:number,turn:number,shot:number,music:ClubFrame){
  const quiet=w.reduced
  const t=quiet?0:seconds
  const beat=quiet?0:TAU*music.beat
  mat.uniforms.silence.value=turn
  mat.uniforms.beat.value=quiet?0:music.hit*(1-turn)*(w.mild?.25:1)
  const eye=w.camera.position
  singer(t,shot,quiet,eye)
  // At rest the pre-turn cast has no camera dependence. The soloist
  // continues to receive all its cues even with reduced motion.
  if(staticPose&&quiet&&turn===0)return
  staticPose=quiet&&turn===0
  for(let i=0;i<total;i++){
   const {x,z,height:h,width,reach,style,rest,offset,delay,target,arc,phase,energy,stance,cadence,handed,coat,mask}=crowd[i]
   const {body,head}=wardrobeIndex[i]
   const stop=smooth(turn,delay,.67+delay),watch=smooth(turn,.05+delay,.56+delay)
   const k=quiet?0:(1-stop)*music.drive
   // Lock the bounce to the kick. Half- and quarter-time steps, anticipations
   // and delayed shoulders break the unison until the mechanical stop.
   const counter=sin(beat*.0625+phase)
   const pulse=beat*cadence+offset+.22*counter,sw=sin(pulse),kick=cos(beat+.18*counter)*(.28+.72*music.low)+.26*music.hit
   const rock=sin(pulse+.9*handed)
   const stepHeight=k*energy
   const angle=Math.atan2(eye.x-x,eye.z-z)
   const rise=Math.atan2(eye.y-floor-1.677*h,Math.hypot(eye.x-x,eye.z-z))
   const follow=arc+angle-target
   const yaw=rest+follow*stop+(.16*sin(t*.71+phase)+.12*counter)*k
   const C=cos(yaw),S=sin(yaw)
   const sway=(.109*sw+.032*counter)*stepHeight
   const bow=(style===2||style===3?.117:.056)*stepHeight
   const hip=floor+h*(.822-(.066+.062*kick)*stepHeight-bow*.32*(1-rock))
   const X=x+sway*C,Z=z-sway*S,top=hip+.412*h
   put(hips,i,X,hip,Z,yaw,0,sw*.1*k,h,width)
   ground(i*3,X,Z,yaw,width*1.52,1.14*h)
   const lean=bow*(1+.43*rock)
   const tx=X+C*sway*.38+S*lean,tz=Z-S*sway*.38+C*lean
   const twist=yaw+.25*k*sin(pulse-.4)+.097*k*counter
   const cs=cos(twist),sn=sin(twist)
   const roll=-.149*stepHeight*sw
   put(outfit[coat],body,tx,top,tz,twist,lean*1.86-.18*rise*stop,roll,h,width)
   const pitch=.196*stepHeight*sin(pulse*2-.48)-rise*watch
   const headShift=.026+lean*.73-.047*rise*stop
   const headX=tx+sn*headShift-cs*roll*.37*h,headZ=tz+cs*headShift+sn*roll*.37*h
   put(masks[mask],head,headX,top+.443*h,headZ,rest+follow*watch+.26*k*sw,pitch,
    .08*handed*watch+.148*stepHeight*sw,.49+.51*h)
   for(let j=0;j<2;j++){
    const s=j*2-1,index=i*2+j
    // Pick up one sole at a time. Settle both onto the floor before a
    // planted two-step pivot aims the knees and chest at the camera.
    const step=smooth(stop,.142+.429*j,.571+.429*j)
    const toe=rest+follow*step
    const liftFoot=Math.max(0,sw*s)
    const stride=liftFoot*liftFoot*stepHeight*(1-smooth(stop,0,.142))
    const side=s*(stance+.025*stride),forwardFoot=.066*s*handed+(style===4?.173:.103)*stride
    const fx=x+cos(toe)*side+sin(toe)*forwardFoot,fz=z-sin(toe)*side+cos(toe)*forwardFoot
    const shoe=.43+.57*h
    const air=.096*sin(step*PI)+.086*stride
    const fy=floor+.0575*shoe+air
    put(feet,index,fx,fy,fz,toe+s*.13,0,0,shoe)
    ground(i*3+j+1,fx+.038*sin(toe),fz+.038*cos(toe),toe,.395-.73*air,.643-.7*air)
    const hx=X+C*s*.126*width,hz=Z-S*s*.126*width
    const l2=(hx-fx)**2+(hip-fy)**2+(hz-fz)**2
    // Both shins have equal reach. Project the knee pole onto the plane
    // normal to the hip-to-sole vector before bending it on the turn.
    const dot=(S*(hx-fx)+C*(hz-fz))/l2
    const bent=Math.sqrt(Math.max(0,(h*.471)**2-l2*.25)/Math.max(.05,1-dot*dot*l2))
    const mx=(fx+hx)*.5+(S-dot*(hx-fx))*bent,mz=(fz+hz)*.5+(C-dot*(hz-fz))*bent
    const my=(hip+fy)*.5-dot*(hip-fy)*bent
    bar(index*4,.081*width,hx,hip,hz,mx,my,mz)
    bar(index*4+1,.067*width,mx,my,mz,fx,fy,fz)
    const wave=sin(pulse+s*.71-.24*counter)
    const lead=s===handed
    // Double reach, one-arm salute, slow guard, boxing, sway and a low
    // shoulder shuffle all close to hanging hands on the same downbeat.
    const gesture=style===0?1.19+.23*wave:style===1?lead?1.18+.19*wave:.18+.25*wave
     :style===2?.62+.22*rock:style===3?.55+.46*s*sw
     :style===4?.48+.33*wave:lead?.31+.31*rock:.12+.18*wave
    const lift=k*gesture*(.74+.34*music.air)+k*.08*music.hit
    const ax=tx+cs*.223*width*s,ay=top+h*(.117+roll*.216*s),az=tz-sn*.223*width*s
    const spread=s*(.103+.105*lift+(style===4?.073*stepHeight:0))
    const forward=.076+.105*lift+(style===3?.086*k:0),up=-.29+lift*.385
    const upper=h*.329/Math.sqrt(spread*spread+forward*forward+up*up)
    let ex=ax+(cs*spread+sn*forward)*upper,ez=az+(-sn*spread+cs*forward)*upper,ey=ay+up*upper
    const fold=lift+.128*k*sin(pulse-.62+s)
    const cross=-s*(.038+.114*fold+(style===2?.072*k:0))
    const extend=.082+k*(gesture>1?.045:style===2?.078:.153)
    const raise=-.267+.58*smooth(fold,.024,.923)
    const fore=h*.305/Math.sqrt(cross*cross+extend*extend+raise*raise)
    let px=ex+(sn*extend+cs*cross)*fore,pz=ez+(cs*extend-sn*cross)*fore
    const py=ey+raise*fore
    // Close partners keep a hand's breadth between them. If a gesture
    // exceeds its space, fold at the elbow with the original bone lengths.
    const d2=(px-x)**2+(pz-z)**2
    if(d2>reach*reach){
     const bound=reach/Math.sqrt(d2)
     px=x+(px-x)*bound;pz=z+(pz-z)*bound
     const dx=px-ax,dy=py-ay,dz=pz-az
     const chord=dx*dx+dy*dy+dz*dz
     const upper2=(.329*h)**2,lower2=(.305*h)**2
     const along=(chord+upper2-lower2)/Math.max(.0001,2*chord)
     const projection=((ex-ax)*dx+(ey-ay)*dy+(ez-az)*dz)/Math.max(.0001,chord)
     const bx=ex-ax-dx*projection,by=ey-ay-dy*projection,bz=ez-az-dz*projection
     const radius=Math.sqrt(Math.max(0,upper2-along*along*chord)/Math.max(.000001,bx*bx+by*by+bz*bz))
     ex=ax+dx*along+bx*radius;ey=ay+dy*along+by*radius;ez=az+dz*along+bz*radius
    }
    bar(index*4+2,.067*width,ax,ay,az,ex,ey,ez)
    bar(index*4+3,.061*width,ex,ey,ez,px,py,pz)
    put(hands,index,px,py,pz,twist,.28-.5*fold,s*.35*fold,h)
   }
  }
  for(const m of moving)m.instanceMatrix.needsUpdate=true
 }
 return move
}
