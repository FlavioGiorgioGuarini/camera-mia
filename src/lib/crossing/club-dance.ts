import * as T from 'three'
import {Plate,soot,steel,bone,brass,foil,cloth,optic,lamp,inkMaterial} from './club-print'
import {witness} from './club-witness'
import type {World} from './api'
const {cos,sin,PI}=Math
const TAU=2*PI
const smooth=T.MathUtils.smoothstep

// Each shape is submitted once per frame. Rigid printed shells and pairs of
// two-link legs let the soles stay on the floor while the pelvis moves.
export function dance(parent:T.Group,high:boolean,w:World){
 const mat=inkMaterial()
 const singer=witness(parent,mat,high)
 const cols=high?8:6,rows=high?11:8,total=rows*cols
 const pose=new T.Object3D(),axis=new T.Vector3(),up=new T.Vector3(0,1,0)
 const floor=-3.537
 function many(part:Plate,count:number){
  const m=new T.InstancedMesh(part.bake(),mat,count)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;parent.add(m)
  return m
 }
 const jacket=new Plate().shell([
  [-.326,.115,.115],[-.289,.18,.155],[-.177,.176,.129],[.075,.268,.185],[.193,.241,.15],[.237,.085,.084]
 ],0xffffff,cloth,8)
 jacket.tube([0,.17,0],[0,.389,0],.083,steel,foil,.061,6)
 jacket.box(0,.026,.162,.192,.204,.044,soot)
 jacket.box(0,.018,.193,.111,.032,.018,brass,lamp)
 jacket.box(0,.04,-.178,.12,.241,.047,soot)
 jacket.box(0,.048,-.206,.026,.182,.015,bone,optic)
 const chest=many(jacket,total)
 const skull=new Plate().shell([[-.209,.09,.08,.063],[-.142,.189,.146,.02],[.036,.218,.2],[.145,.187,.178],[.188,.07,.07],[.196,.006,.006]],bone,foil,10)
 skull.box(0,.04,.173,.342,.101,.078,soot)
 skull.box(0,.002,-.161,.195,.214,.083,steel,foil)
 for(const s of [-1,1]){
  skull.box(s*.085,.039,.221,.067,.053,.025,bone,optic,-s*.2)
  skull.box(s*.197,.026,-.018,.06,.154,.118,soot)
  skull.box(s*.222,.032,-.018,.028,.091,.066,0xffffff,cloth)
  skull.box(s*.06,-.096,.18,.162,.071,.033,soot,0,-s*.53)
  skull.box(s*.054,-.092,.2,.137,.018,.019,bone,lamp,-s*.53)
 }
 const heads=many(skull,total)
 const limb=new Plate().tube([0,0,0],[0,1,0],1,soot,foil,.68,6)
 limb.tube([0,.087,0],[0,.55,0],1.11,0xffffff,cloth,.96,6)
 const limbs=many(limb,total*8)
 // Plate.tube runs from y=0 to 1. bar() places each shaft at its midpoint.
 limbs.geometry.translate(0,-.5,0)
 const feet=many(new Plate().box(0,0,.033,.158,.115,.286,soot).box(0,-.033,.044,.168,.034,.268,0xffffff,cloth),total*2)
 const hands=many(new Plate().oval(0,0,0,.076,.114,.065,steel,foil,6),total*2)
 const hips=many(new Plate().box(0,0,0,.355,.182,.225,steel,foil),total)
 const tint=[0x4fe9e8,0xeb344d,0xf0af42,0x9565f9,0xefe2c7,0x70b0ff,0xd95698]
 const print=new T.Color()
 const crowd=Array.from({length:total},(_,i)=>{
  const row=i%cols,col=Math.floor(i/cols)
  const x=-3.57-row*(high?1.236:1.75)-.143*sin(i)
  const z=1-col*(high?2.16:2.96)-.43*cos(i*2)
  const height=.939+.128*(.5+.5*cos(i*28.6))
  const style=i%4
  const rest=-1.52+.176*sin(2*i+1)
  print.setHex(tint[(i*5+col*3)%tint.length])
  for(const [m,n] of [[chest,1],[heads,1],[feet,2],[limbs,8]] as const){
   for(let j=0;j<n;j++)m.setColorAt(i*n+j,print)
  }
  return {x,z,height,style,rest,offset:.49*sin(i*7)+i%3*PI,delay:.025*row+.016*(col%4)}
 })
 const shadow=new T.InstancedMesh(new T.CircleGeometry(.5,14),new T.MeshBasicMaterial({color:0x050511,transparent:true,opacity:.76,depthWrite:false}),total)
 parent.add(shadow)
 crowd.forEach(({x,z},i)=>{
  pose.position.set(x,floor+.003,z);pose.rotation.set(-PI/2,0,0);pose.scale.set(1.33,.81,1)
  pose.updateMatrix();shadow.setMatrixAt(i,pose.matrix)
 })
 function put(m:T.InstancedMesh,i:number,x:number,y:number,z:number,angle:number,rx:number,rz:number,s:number){
  pose.position.set(x,y,z);pose.rotation.set(rx,angle,rz,'YXZ')
  pose.scale.setScalar(s);pose.updateMatrix();m.setMatrixAt(i,pose.matrix)
 }
 function bar(i:number,r:number,x:number,y:number,z:number,X:number,Y:number,Z:number){
  pose.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
  axis.set(X-x,Y-y,Z-z)
  pose.scale.set(r,axis.length()+.014,r)
  pose.quaternion.setFromUnitVectors(up,axis.normalize());pose.updateMatrix();limbs.setMatrixAt(i,pose.matrix)
 }
 function move(seconds:number,turn:number,shot:number){
  const quiet=w.reduced
  const t=quiet?0:seconds
  const beat=TAU*(quiet?0:(w.audio?.raveTime?.()??seconds)-.04)*2.5
  mat.uniforms.silence.value=turn
  mat.uniforms.beat.value=quiet?0:(.5+.5*cos(beat))*(1-turn)
  const eye=w.camera.position
  singer(t,shot,quiet,eye)
  for(let i=0;i<total;i++){
   const {x,z,height:h,style,rest,offset,delay}=crowd[i]
   const stop=smooth(turn,delay,.67+delay),watch=smooth(turn,.05+delay,.56+delay)
   const k=quiet?0:1-stop
   // Weight alternates on the half beat. A slower counterphrase passes
   // through the rows while the gaze still locks onto the viewer on cue.
   const counter=sin(beat*.0625+offset*.39)
   const pulse=beat*.5+offset+.16*counter,sw=sin(pulse),kick=cos(pulse*2)
   const angle=Math.atan2(eye.x-x,eye.z-z)
   const rise=Math.atan2(eye.y-floor-1.6,Math.hypot(eye.x-x,eye.z-z))
   // Pick a turn direction once for each row so a moving camera cannot
   // switch a dancer to the opposite arc half way through a pirouette.
   const arc=angle-rest-(z< -15.53?2*PI:0)
   const yaw=rest+arc*stop+.174*sin(t*.71+i)*k
   const C=cos(yaw),S=sin(yaw)
   const sway=(.112*sw+.032*counter)*k,hip=floor+h*(.822+(.073*kick-.056)*k)
   const X=x+sway*C,Z=z-sway*S,top=hip+.412*h
   put(hips,i,X,hip,Z,yaw,0,sw*.1*k,h)
   const tx=X+C*sway*.38+S*.054*k,tz=Z-S*sway*.38+C*.054*k
   const twist=yaw+.215*k*sin(pulse-.4)+.083*k*counter
   const cs=cos(twist),sn=sin(twist)
   put(chest,i,tx,top,tz,twist,.16*k-.18*rise*stop,-.14*k*sw,h)
   const pitch=.2*k*sin(pulse*2-.48)-rise*watch
   put(heads,i,tx+S*.038,top+.443*h,tz+C*.038,rest+arc*watch+.28*k*sw,pitch,.17*offset*watch/PI+.18*k*sw,h)
   for(let j=0;j<2;j++){
    const s=j*2-1,index=i*2+j
    // Two half steps. The other sole stays on the floor during each lift.
    const step=smooth(stop,.5*j,.5*(j+1))
    const toe=rest+arc*step
    const fx=x+cos(toe)*s*.211,fz=z-sin(toe)*s*.211,fy=floor+.064+.095*sin(step*PI)
    put(feet,index,fx,fy,fz,toe+s*.13,0,0,1)
    const hx=X+C*s*.126,hz=Z-S*s*.126
    const l2=(hx-fx)**2+(hip-fy)**2+(hz-fz)**2
    // Both shins have equal reach. Project the knee pole onto the plane
    // normal to the hip-to-sole vector before bending it on the turn.
    const dot=(S*(hx-fx)+C*(hz-fz))/l2
    const bent=Math.sqrt(Math.max(0,(h*.471)**2-l2*.25)/Math.max(.05,1-dot*dot*l2))
    const mx=(fx+hx)*.5+(S-dot*(hx-fx))*bent,mz=(fz+hz)*.5+(C-dot*(hz-fz))*bent
    const my=(hip+fy)*.5-dot*(hip-fy)*bent
    bar(index*4,.083,hx,hip,hz,mx,my,mz)
    bar(index*4+1,.069,mx,my,mz,fx,fy,fz)
    const wave=sin(pulse+s*.71-.24*counter)
    const highHand=style===0||(style===1&&s>0)
    const lift=k*(highHand?1.13+.28*wave:style===2?.55+.46*wave:.22+.31*wave)
    const ax=tx+cs*.223*h*s,ay=top+h*(.117-.036*sw*s*k),az=tz-sn*.223*h*s
    const spread=s*(.127+.102*lift),forward=.097+.098*lift,up=-.29+lift*.385
    const upper=h*.329/Math.sqrt(spread*spread+forward*forward+up*up)
    const ex=ax+(cs*spread+sn*forward)*upper,ez=az+(-sn*spread+cs*forward)*upper,ey=ay+up*upper
    const fold=lift+.128*k*sin(pulse-.62+s)
    const cross=-s*(.038+.128*fold),extend=.09+k*(highHand?.039:.155)
    const raise=-.267+.58*smooth(fold,.024,.923)
    const fore=h*.305/Math.sqrt(cross*cross+extend*extend+raise*raise)
    const px=ex+(sn*extend+cs*cross)*fore,pz=ez+(cs*extend-sn*cross)*fore
    const py=ey+raise*fore
    bar(index*4+2,.067,ax,ay,az,ex,ey,ez)
    bar(index*4+3,.063,ex,ey,ez,px,py,pz)
    put(hands,index,px,py,pz,twist,.28-.5*fold,s*.35*fold,h)
   }
  }
  for(const m of [chest,hips,heads,limbs,hands,feet])m.instanceMatrix.needsUpdate=true
 }
 return move
}
