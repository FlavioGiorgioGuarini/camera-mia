import * as T from 'three'
import type {World} from './api'
import {panda} from './bari-panda.ts'
import {twingo} from './bari-twingo.ts'

// Distances along the actual OSM carriageways, independent of the foot route.
// Subdivide the turn into Corso Vittorio Emanuele II by sampling both axles.
function lane(roads:number[][],ids:number[],skip=0){
 const points:T.Vector2[]=[],metres:number[]=[]
 for(const id of ids){
  const row=roads[id]
  for(let i=1;i<row.length;i+=2){
   if(skip){skip--;continue}
   const p=new T.Vector2(row[i]/10,row[i+1]/10),q=points.at(-1),d=q?p.distanceTo(q):0
   if(q&&d<.01)continue
   points.push(p);metres.push((metres.at(-1)??0)+d)
  }
 }
 const length=metres.at(-1)!
 function point(at:number,out:T.Vector2){
  let j=1
  while(j<points.length-1&&metres[j]<at)j++
  return out.lerpVectors(points[j-1],points[j],(at-metres[j-1])/(metres[j]-metres[j-1]))
 }
 const p=new T.Vector2(),q=new T.Vector2()
 function place(car:T.Group,at:number,bias:number){
  point(at-1.6,p);point(at+1.6,q)
  const yaw=Math.atan2(q.x-p.x,q.y-p.y)
  car.position.set((p.x+q.x)/2+bias*Math.cos(yaw),0,(p.y+q.y)/2-bias*Math.sin(yaw))
  car.rotation.y=yaw
 }
 return {length,place}
}

// Soft contact plus four darker patches just under the tyres, one draw.
function contact(){
 const n=64,rgba=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=Math.abs(2*(x+.5)/n-1),v=Math.abs(2*(y+.5)/n-1)
  const floor=Math.exp(-7*(u**4+v**6))
  const tyres=Math.exp(-210*(u-.48)**2-280*(v-.466)**2)
  rgba[(x+n*y)*4+3]=Math.min(232,161*floor+132*tyres)
 }
 const map=new T.DataTexture(rgba,n,n)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return new T.Mesh(new T.PlaneGeometry(2.94,4.96).rotateX(-Math.PI/2),new T.MeshBasicMaterial({
  map,transparent:true,opacity:.87,depthWrite:false
 }))
}

function engine(audio:NonNullable<World['audio']>,pitch:number){
 const {ctx,noise,fx}=audio
 const gain=ctx.createGain(),pan=ctx.createStereoPanner()
 const motor=ctx.createOscillator(),exhaust=ctx.createBiquadFilter(),tyres=ctx.createBufferSource(),road=ctx.createBiquadFilter()
 gain.gain.value=0;gain.connect(pan).connect(fx)
 motor.type='triangle';exhaust.type='lowpass';exhaust.frequency.value=238
 motor.connect(exhaust).connect(gain)
 tyres.buffer=noise;tyres.loop=true;road.type='bandpass';road.Q.value=.72;road.frequency.value=810
 tyres.connect(road).connect(gain)
 motor.start();tyres.start(0,pitch/87)
 return {
  update(range:number,side:number,speed:number,closing:number){
   const t=ctx.currentTime
   motor.frequency.setTargetAtTime((pitch+speed*2.35)*(1+closing/342),t,.08)
   road.frequency.setTargetAtTime(460+speed*46,t,.08)
   pan.pan.setTargetAtTime(Math.max(-.91,Math.min(.91,side/Math.max(range,3))),t,.061)
   const level=.052*Math.max(0,1-range/36)**2/(1+range*.105)
   gain.gain.setTargetAtTime(level,t,.06)
  },
  stop(){
   gain.gain.setTargetAtTime(0,ctx.currentTime,.015)
   motor.onended=()=>{motor.disconnect();tyres.disconnect();exhaust.disconnect();road.disconnect();gain.disconnect();pan.disconnect()}
   motor.stop(ctx.currentTime+.09);tyres.stop(ctx.currentTime+.09)
  }
 }
}

export function traffic(w:World,roads:number[][]){
 const cross=lane(roads,[388,30,277,644]),avenue=lane(roads,[387,107,97],2)
 const offset=Math.hypot((roads[388][1]-roads[388][3])/10,(roads[388][2]-roads[388][4])/10)
  +Math.hypot((roads[388][3]-roads[388][5])/10,(roads[388][4]-roads[388][6])/10)
 const patch=contact(),east=new T.Vector3(),delta=new T.Vector3()
 const models=[panda(w.high),twingo(w.high)]
 const fleet=models.map(({body,wheels,radius},i)=>{
  const shade=patch.clone()
  shade.position.set(0,.026,i===0?-.098:0)
  body.add(shade);body.visible=false;w.scene.add(body)
  // Reuse the two cross-traffic cars once the junction is behind the camera.
  // The second pass shares every buffer and material with the first.
  const second=body.clone(),hubs=wheels.map(o=>second.children[body.children.indexOf(o)])
  w.scene.add(second)
  function vehicle(root:T.Group,rolling:T.Object3D[]){
   let voice:ReturnType<typeof engine>|undefined,range=Infinity
   function quiet(){voice?.stop();voice=undefined;range=Infinity}
   function hide(){root.visible=false;quiet()}
   function drive(path:ReturnType<typeof lane>,s:number,lateral:number,speed:number,dt:number){
    path.place(root,s,lateral)
    root.visible=true
    for(const hub of rolling)hub.rotation.x=s/radius
    delta.subVectors(root.position,w.camera.position)
    const d=delta.length()
    if(d<36&&w.audio){
     voice??=engine(w.audio,i===0?61:74)
     const approach=Number.isFinite(range)?T.MathUtils.clamp((range-d)/Math.max(dt,.001),-22,22):0
     voice.update(d,delta.dot(east),speed,approach)
     range=d
    }else if(voice)quiet()
   }
   return {drive,hide}
  }
  return {first:vehicle(body,wheels),second:vehicle(second,hubs)}
 })
 let intersection=-1,firstPass=-1,secondPass=-1
 // A checkpoint starts each wave at its expected progress. From then on the
 // cars keep moving even when the player stops, and pause with the game clock.
 function elapsed(time:number,dt:number,dist:number,start:number){
  if(time>=0)return time+dt
  return dist<start?-1:(dist-start)/8.45
 }
 function tick(dt:number,dist:number){
  if(dist<580)return
  intersection=elapsed(intersection,dt,dist,580)
  firstPass=elapsed(firstPass,dt,dist,703)
  secondPass=elapsed(secondPass,dt,dist,791)
  east.set(1,0,0).applyQuaternion(w.camera.quaternion)
  for(const [i,pair] of fleet.entries()){
   if(firstPass<0){
    const speed=i===0?10.4:10.15
    const s=offset+(i===0?19:1.2)+(intersection-13/8.45)*speed
    if(s<cross.length-2&&dist<690)pair.first.drive(cross,s,0,speed,dt)
    else pair.first.hide()
   }else{
    const laneOffset=i===0?2.65:-2.71,speed=i===0?12.2:11.6
    // The full city extract extends well beyond the final turn. Hold at the
    // distant end if the visitor waits indefinitely, rather than respawning.
    const lead=Math.min(avenue.length-4,(i===0?13:2)+firstPass*speed)
    pair.first.drive(avenue,lead,laneOffset,speed,dt)
    if(secondPass>=0){
     const follow=Math.min(avenue.length-18,(i===0?94:84)+secondPass*speed)
     pair.second.drive(avenue,follow,laneOffset,speed,dt)
    }
   }
  }
 }
 function dispose(){for(const pair of fleet){pair.first.hide();pair.second.hide()}}
 return {tick,dispose}
}
