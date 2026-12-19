import * as T from 'three'

const {smoothstep,lerp}=T.MathUtils
const {PI,sin,min}=Math

// Pose targets are relative to the hip inside the reader's travelling frame.
// The first two stop just below the collar and alongside the cheek. The
// others brace an outstretched hand or reach in towards the threshold.
//                wrist x,y,z           elbow x,y,z        yaw, pitch, roll
const poses=[
 [.078,.354,.195, .248,.148,.106, -1.12,-.66,-1.19],
 [.145,.562,.202, .257,.268,.181, -.82,-1.19,-.46],
 [.315,.493,.438, .302,.301,.214,  .28,-.77, .35],
 [.214,.457,.521, .279,.277,.233, -.33,-.36, .51]
]
const responses=[0,1,2,0,1,0,2,1,0,2,3,2]

export function readerGesture(){
 const target=new T.Vector3(),euler=new T.Euler(0,0,0,'YXZ')
 const pose=new T.Quaternion(),hand=new T.Quaternion()
 const result={side:1,weight:0,turn:0,nod:0,elbow:new T.Vector3(),hand}
 let shape=poses[0]
 function cue(i:number,side:number,alarm:number,time:number,run:number,reduced:boolean){
  const kind=responses[i]
  shape=poses[kind]
  const lead=i>=10||i%3===0?-side:side
  // The hand clears the page before the pivot. Use the same distance
  // clock as the feet, so reversing a run also reverses the gesture.
  const brace=smoothstep(time,-.38,.244)*(1-smoothstep(time,.382,1.24))
  const reach=smoothstep(run,.32+i%3*.266,2.34+i%3*.366)
  const urgency=i>=10?.96:.77+.12*sin(run*1.6+i*.91)
  // Three readers, including the keeper of the signed programme, never
  // release it on the run. Their elbows continue to follow the gait.
  const running=i===3||i===7||i===9?0:brace*(.77+.18*sin(3.43*i))+reach*urgency
  const weight=reduced?0:min(1,alarm+running)
  result.side=lead
  result.weight=weight
  result.turn=weight*(kind===1?-.171:kind===0?.139:-.24)*lead
  result.nod=weight*(kind===0?.097:kind===1?-.153:-.084)
  return result
 }
 function grasp(side:number,hip:number,leaf:T.Matrix4,wrist:T.Vector3,ex:number,ey:number,ez:number){
  const w=result.side===side?result.weight:0
  pose.setFromEuler(euler.set(0,-side*PI/2,-side*PI/2,'YXZ'))
  hand.setFromRotationMatrix(leaf).multiply(pose)
  const elbow=result.elbow.set(ex,ey,ez)
  if(w>0){
   const arc=sin(w*PI)
   target.set(side*shape[0],hip+shape[1],shape[2])
   wrist.lerp(target,w)
   wrist.x+=side*.069*arc
   wrist.z+=.039*arc
   elbow.set(lerp(ex,shape[3],w)+.021*arc,lerp(ey,hip+shape[4],w),lerp(ez,shape[5],w))
   pose.setFromEuler(euler.set(shape[7],side*shape[6],side*shape[8],'YXZ'))
   hand.slerp(pose,w)
  }
  return result
 }
 return {cue,grasp}
}
