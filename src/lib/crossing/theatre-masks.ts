import * as T from 'three'
import {Plate} from './club-print.ts'
import {carved} from './theatre-instruments.ts'
import {limbs} from './theatre-costume.ts'
import {armour,armourGeometry,armourMaterial} from './theatre-armour.ts'

const {sin,cos,PI}=Math
const {smootherstep:settle}=T.MathUtils
const side=[-1,1]
const down=new T.Vector3(0,-1,0)
const fingers=[.078,.088,.083,.068],phalanges=[.44,.32,.24]

// Load the fixed foot before the other boot leaves the floor. A brief
// double support follows the landing. The return is a separate transfer,
// so the hem and the pendant can trail the body in the opposite direction.
function load(t:number){
 return settle(t,0,.54)*(1-settle(t,.64,1.21))+
  settle(t,3.94,4.52)*(1-settle(t,4.68,5.3))
}
function travel(t:number){
 return settle(t,.18,.99)*(1-settle(t,4.1,5.08))
}

// Keep the base of the hood seated in the collar. The speaker addresses
// the portrait lens, then both performers notice the portal downstage.
export function maskGaze(){
 const target=new T.Vector3(),inverse=new T.Quaternion(),nape=new T.Vector3(0,-.139,-.023)
 return (figure:T.Group,bust:T.Group,head:T.Group,s:number,time:number,phrase:number,voice:number,
         warning:number,address:number,prologue:boolean,reduced:boolean)=>{
  let yaw=reduced?s*.121+.045:s*(.057*cos(1.37*time+s)-.08+.21*phrase-.084*warning)
  let pitch=reduced?.075:(prologue?.187:.075)+.032*sin(.83*time+s)+voice*.009-.094*warning
  const attention=address*.81+warning*.78
  if(attention>0){
   if(warning>0)target.set(-figure.position.x,-.02,22.32)
   else target.set(.08,1.64,1.14)
   target.applyQuaternion(inverse.copy(figure.quaternion).invert()).sub(bust.position)
   target.applyQuaternion(inverse.copy(bust.quaternion).invert())
   target.y-=1.72
   yaw+=attention*(Math.atan2(target.x,target.z)-yaw)
   pitch+=attention*(Math.atan2(-target.y,Math.hypot(target.x,target.z))-pitch)
   // Nod with the two beats of the line, with a much smaller voice accent.
   pitch+=(.026*phrase+.005*voice)*address
  }
  // The neck compensates for part of the lateral shift while speaking.
  head.rotation.set(pitch,yaw,s*(.044*phrase-.084*warning)-.64*bust.rotation.z,'YXZ')
  head.position.copy(nape).applyQuaternion(head.quaternion).negate().add(nape)
  head.position.y+=1.72
 }
}

// Sample a complete pose from the scene clock. No integrated springs:
// scrubbing, resuming and skipping a cut all land on the same foot.
export function maskRig(cast:T.Group,high:boolean,cloth:T.Material){
 const parts=limbs(high),plates=armour(high),finish=armourMaterial(high),batches:T.InstancedMesh[]=[]
 function batch(p:Plate,label:string,material=cloth,count=4){
  const mesh=new T.InstancedMesh(material===finish?armourGeometry(p):carved(p),material,count)
  mesh.name='IX · '+label
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),4.6)
  cast.add(mesh);batches.push(mesh)
  return mesh
 }
 const jacket=batch(plates.top,'Spalle',finish),gloves=batch(plates.cuff,'Polsi',finish)
 const palms=batch(parts.palm,'Palmi'),digits=batch(parts.digit,'Falangi',cloth,56)
 const thighs=batch(plates.thigh,'Cosce',finish),shins=batch(plates.shin,'Gambali',finish),boots=batch(parts.boot,'Stivali')
 const shoulder=new T.Object3D(),elbow=new T.Object3D(),wrist=new T.Object3D(),joint=new T.Object3D()
 const opposition=new T.Quaternion(),axis=new T.Vector3()
 elbow.position.y=-.292;wrist.position.y=-.248
 const hip=new T.Vector3(),knee=new T.Vector3(),ankle=new T.Vector3(),bone=new T.Vector3()
 const upper=new T.Matrix4(),hand=new T.Matrix4(),base=new T.Matrix4(),part=new T.Matrix4()
 function leg(mesh:T.InstancedMesh,index:number,a:T.Vector3,b:T.Vector3){
  bone.subVectors(b,a)
  joint.position.copy(a);joint.scale.set(1,bone.length()/.432,1)
  joint.quaternion.setFromUnitVectors(down,bone.normalize())
  joint.updateMatrix()
  mesh.setMatrixAt(index,part.multiplyMatrices(base,joint.matrix))
 }
 function fingersAt(index:number,arm:number,spread:number,point:number){
  let at=index*14
  // Hold a deliberate line of accusation through the syllables. Curl
  // the other three fingers before the thumb crosses their pads.
  const aim=settle(point,.03,.62),tuck=settle(point,.105,.64)
  for(let i=0;i<5;i++){
   const thumb=i===4,dir=(i-1.5)*arm
   // The thumb opposes the curled fingers. The index leads an open hand
   // while the little finger remains slightly flexed.
   joint.position.set(thumb?-arm*.038:dir*.021,thumb?-.03:-.074+.002*Math.abs(dir),.001)
   const natural=thumb?.78-.37*spread:1.04-(.96-.064*i)*spread
   const bend=!thumb&&i?natural+(1.131+.01*i-natural)*aim:natural
   const fan=thumb?-arm*(.56+.48*spread):dir*(.016+.135*spread)*(1-aim)
   let pitch=bend
   for(let j=0;j<(thumb?2:3);j++){
    const length=thumb?.034:fingers[i]*phalanges[j]
    const radius=(thumb?.014:i===3?.009:.0104)*(1-.083*j)
    if(!i)joint.rotation.set(-pitch*(1-aim)+aim*(.274-.058*j),0,fan+.03*arm*aim,'ZXY')
    else joint.rotation.set(-pitch,0,fan,'ZXY')
    if(thumb&&tuck>0){
     axis.set(arm*(j?.516:.018),j?-.094:-.378,j?.852:.926).normalize()
     joint.quaternion.slerp(opposition.setFromUnitVectors(down,axis),tuck)
    }
    joint.scale.set(radius,length,radius)
    joint.updateMatrix()
    digits.setMatrixAt(at++,part.multiplyMatrices(hand,joint.matrix))
    joint.position.set(0,-1,0).applyMatrix4(joint.matrix)
    pitch+=bend*(j===0?1.26:.85)
   }
  }
 }
 return (figure:T.Group,bust:T.Group,tails:T.Mesh,lowered:T.Mesh,s:number,time:number,
  phrase:number,voice:number,warning:number,step:number,line=-1)=>{
  const lift=sin(PI*step),breath=sin(time*2.08+s),sway=.014*sin(time*1.41+s)
  const support=load(line),trail=load(line-.16)-support
  const lag=travel(line-.18)-travel(line)
  const plant=settle(line,.71,.99)*(1-settle(line,.99,1.39))+
   settle(line,4.78,5.08)*(1-settle(line,5.08,5.5))
  const weight=(.076+.28*sway)*support+(.041*lift-.017*step+sway)*(1-support)
  bust.position.set(s*weight,.004*breath-.018*lift-.011*plant,.104*step-.022*lag)
  bust.rotation.set(.019*phrase+.023*warning+.009*plant,-s*(.093*phrase+.042*step+.03*trail),
   s*((.016*lift+.011*phrase)*(1-support)-.006*support),'YXZ')
  tails.rotation.set(-.14*lift-.12*step-.017*breath-.19*lag,s*(.065*step+.074*lag),
   s*(.064*lift-.031*step+.13*trail),'YXZ')
  // A short second, opposing swing lets the pendant settle. Sample the
  // same trajectory on seek instead of integrating last frame's velocity.
  const recoil=load(line-.41)-load(line-.25)
  lowered.rotation.z+=s*(.19*trail-.067*recoil-.077*lift)
  lowered.rotation.x-=.21*lag
  figure.updateMatrix();bust.updateMatrix()
  base.copy(figure.matrix)
  upper.multiplyMatrices(base,bust.matrix)
  for(const arm of side){
   const index=(s<0?0:2)+(arm<0?0:1),inner=arm!==s
   const lead=inner?phrase*(.91+.09*cos(time*2.7)):warning*.72+phrase*.17
   // The shoulder follows the phrase. Give syllables to the glove and
   // collar instead of swinging the entire forearm at the vocal rate.
   const articulation=lead*((inner?.96:.88)+.007*voice)
   // Bring the free hand across the lapel and lift the forearm on the
   // second, quieter beat so both gestures read in the portrait crop.
   const present=inner?phrase*(1.55-.55*phrase):0
   // The pointing arm needs a higher elbow and wrist than the open
   // palm. Follow through on the shoulder to clear the visor in profile.
   const accuse=s<0?present:0
   const drift=.035*sin(time*1.41+arm+s)
   shoulder.position.set(arm*.222,1.395+.012*lead+.004*breath,0)
   shoulder.rotation.set(.086-.88*articulation+drift+(inner?.14:-.12)*lift-.22*accuse,
    arm*(.13+.47*lead-.89*present+.18*accuse),arm*(.29+.17*lead),'YZX')
   shoulder.updateMatrix()
   elbow.rotation.set(-.48-.94*articulation-drift*.5-(.34+.23*(1-lead))*present,0,-arm*(.27+.22*lead),'ZXY')
   elbow.updateMatrix()
   elbow.matrix.premultiply(shoulder.matrix)
   wrist.rotation.set(-.17*lead+.24*accuse,arm*(.35+.72*lead),arm*(.076+.28*lead),'YXZ')
   wrist.updateMatrix()
   wrist.matrix.premultiply(elbow.matrix)
   if(!inner){
    // The top of the pendant is 38 mm below its pivot. Compensate for
    // its swinging angle to keep the crown between the curled fingers.
    lowered.position.set(0,-.083,.042).applyMatrix4(wrist.matrix)
    lowered.position.add(bone.set(0,.038,0).applyQuaternion(lowered.quaternion))
   }
   jacket.setMatrixAt(index,part.multiplyMatrices(upper,shoulder.matrix))
   gloves.setMatrixAt(index,part.multiplyMatrices(upper,elbow.matrix))
   palms.setMatrixAt(index,hand.multiplyMatrices(upper,wrist.matrix))
   fingersAt(index,arm,inner?.12+.88*lead:0,inner&&s<0?lead*(.83+.07*voice):0)
   // Solve two equal segments in the sagittal plane, keeping the support
   // ankle fixed in stage space through the entire weight transfer.
   hip.set(arm*.096,.938,0).applyMatrix4(bust.matrix)
   ankle.set(arm*.135,.12+(inner?.07*lift:0),inner?.018+.232*step:-.076)
   bone.subVectors(hip,ankle)
   const reach=Math.sqrt(Math.max(0,.432**2-.25*bone.lengthSq()))
   knee.lerpVectors(hip,ankle,.5)
   bone.set(0,-bone.z,bone.y).normalize()
   knee.addScaledVector(bone,reach)
   leg(thighs,index,hip,knee);leg(shins,index,knee,ankle)
   joint.position.copy(ankle);joint.scale.setScalar(1)
   joint.rotation.set(inner?.16*sin(2*PI*step):0,arm*.11,0,'YXZ')
   joint.updateMatrix()
   boots.setMatrixAt(index,part.multiplyMatrices(base,joint.matrix))
  }
  if(s>0)for(const mesh of batches)mesh.instanceMatrix.needsUpdate=true
 }
}
