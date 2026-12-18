import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {rideLine,speedCap} from '../src/lib/crossing/rome-line.ts'

const {route}=JSON.parse(readFileSync('src/lib/crossing/rome-osm.json','utf8'))
const pts=[]
for(let i=0;i<route.length;i+=2)pts.push(new Vector3(route[i]/10,0,route[i+1]/10))
pts.push(new Vector3(122),new Vector3(97.5))
const lengths=[0]
for(let i=1;i<pts.length;i++)lengths[i]=lengths[i-1]+pts[i-1].distanceTo(pts[i])
const size=lengths.at(-1),line=rideLine({pts,lengths,size})
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`)
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const yaw=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
const deg=a=>a*180/Math.PI
const round=a=>Number(a.toFixed(5))
near(size,3164.966049271433)
near(line.point(-1).distanceTo(pts[0]),0)
near(line.point(size+1).distanceTo(pts.at(-1)),0)
near(line.limitAt(size),0)
near(line.limitAt(0),240)
assert(line.limitAt(3095.83)>104)

// Reproduce both pavement edges and mitres in rome-art.ts independently.
const road=pts.filter((p,i)=>!i||i===pts.length-1||p.distanceTo(pts[i-1])>2)
assert.equal(road.length,pts.length-1)
function kerb(side){
  return road.map((p,i)=>{
    const a=i?yaw(road[i-1],p):yaw(p,road[1]),b=i+1<road.length?yaw(p,road[i+1]):a
    const half=delta(b,a)/2,offset=side*4.64/Math.max(.5,Math.cos(half))
    return new Vector3(p.x+offset*Math.cos(a+half),0,p.z-offset*Math.sin(a+half))
  })
}
const left=kerb(-1),right=kerb(1)
function distance(p,poly){
  let best=Infinity
  for(let i=1;i<poly.length;i++){
    const a=poly[i-1],b=poly[i],dx=b.x-a.x,dz=b.z-a.z,x=p.x-a.x,z=p.z-a.z
    const u=clamp((x*dx+z*dz)/(dx*dx+dz*dz),0,1)
    best=Math.min(best,(x-dx*u)**2+(z-dz*u)**2)
  }
  return Math.sqrt(best)
}
const sides=[-1.81,0,1.81]
let centre=0,edge=0,clearance=Infinity,minSpeed=Infinity,maxSpeed=0,maxLateral=0
for(let i=1;i<size*10;i++){
  const s=i/10,h=.01,kph=line.limitAt(s)
  assert(kph>0&&kph<=240+1e-8)
  const p=line.point(s),heading=line.heading(s)
  for(const side of sides){
    const q=line.point(s,side),a=line.point(s-h,side),b=line.point(s+h,side)
    near(p.distanceTo(q),Math.abs(side))
    const v=a.distanceTo(b)/(2*h)
    const rate=Math.abs(delta(yaw(q,b),yaw(a,q)))/h
    maxLateral=Math.max(maxLateral,rate*v*(kph/3.6)**2)
    minSpeed=Math.min(minSpeed,v);maxSpeed=Math.max(maxSpeed,v)
    assert(Math.abs(delta(yaw(a,b),heading))<1e-5,`tangent at ${s} / ${side}`)
    const d=distance(q,road)
    if(side)edge=Math.max(edge,d)
    else centre=Math.max(centre,d)
    clearance=Math.min(clearance,distance(q,left)-.225,distance(q,right)-.225)
  }
}
console.log('Route samples', {size,centre,edge,clearance,minSpeed,maxSpeed,maxLateral})
assert(centre<1.9&&edge<3.4&&clearance>1.0)
assert(minSpeed>.40&&maxSpeed<1.1&&maxLateral<9.5)

function original(s){
  const i=lengths.findIndex(n=>n>=s)
  return pts[i-1].clone().lerp(pts[i],(s-lengths[i-1])/(lengths[i]-lengths[i-1]))
}

// In these S bends a car parallel to the raw tangent intersected the rider.
for(const s of [270,1770,2070,630]){
  const h=yaw(original(s-1),original(s+1))
  const car=original(s).add(new Vector3(-3.54*Math.cos(h),0,3.54*Math.sin(h)))
  assert.equal(line.parkingSpace(s,car,h),s===630)
}
function jump(point,s,side){
  const a=point(s-.01,side),b=point(s,side),c=point(s+.01,side)
  return deg(Math.abs(delta(yaw(a,b),yaw(b,c))))
}
for(const i of [22,24,63,64]){
  const s=lengths[i]
  const after=sides.map(side=>round(jump(line.point,s,side)))
  assert(Math.max(...after)<.11)
}

// Full throttle in rome-street.ts, with no lane changes or collision damage.
for(const fps of [20,30,60,120]){
  let s=0,kph=0,elapsed=0,peakLateral=0,peak=0,braking=0,crossed=[]
  const dt=1/fps
  while(s<size&&elapsed<120){
    const prev=s,old=kph
    const next=line.advance(s,kph,dt,1,0,false)
    kph=next.speed;s=next.metres
    peak=Math.max(peak,kph)
    elapsed+=dt
    braking=Math.max(braking,(old-kph)/(3.6*dt))
    for(const mark of [610,1344,1540,2320,3051,size])if(prev<mark&&s>=mark)crossed.push(mark)
    for(const side of [-1.81,1.81]){
      const speed=line.point(prev,side).distanceTo(line.point(s,side))/dt
      peakLateral=Math.max(peakLateral,speed*Math.abs(delta(line.heading(s),line.heading(prev)))/dt)
    }
  }
  assert.equal(peak,240)
  assert(elapsed>70&&elapsed<85)
  assert.deepEqual(crossed,[610,1344,1540,2320,3051,size])
  assert(peakLateral<10&&braking<14&&kph<4)
}
for(const mild of [false,true]){
 let kph=120,s=1110
 for(let i=0;i<120;i++){
  const next=line.advance(s,kph,1/60,0,1,mild)
  s=next.metres;kph=next.speed
 }
 assert.equal(kph,0)
 assert.equal(line.advance(s,0,.05,0,1,mild).metres,s)
 assert(line.advance(s,0,.05,0,0,mild).metres>s)
}

// Keep metre marks fixed across profiles. These include the bell / cutaway
// triggers and the tight sequence of encounters in the final kilometre.
const marks=[184,313,452,610,753,869,998,1122,1207,1344,1540,1634,1767,1889,2012,
  2114,2210,2320,2450,2566,2677,2791,2927,3051,size]
function clock(fps,cups,throttle,mild){
  const cap=[240,320,320,600][cups],dt=1/fps
  assert.equal(speedCap(cups),cap)
  let s=0,kph=0,frames=0,peak=0
  const crossed=[]
  while(s<size&&frames<fps*120){
    const prev=s,step=line.advance(s,kph,dt,throttle,0,mild,cups)
    if(!cups)assert.deepEqual(step,line.advance(s,kph,dt,throttle,0,mild))
    kph=step.speed;s=step.metres;frames++
    assert(s>prev&&s<=size&&s-prev<=dt*cap/3.6+1e-8)
    assert(kph>=0&&kph<=cap&&kph<=line.limitAt(s,cups)+3)
    peak=Math.max(peak,kph)
    for(const mark of marks)if(prev<mark&&s>=mark)crossed.push(mark)
  }
  assert.deepEqual(crossed,marks)
  assert(kph<4)
  if(throttle===1)assert.equal(peak,cap)
  return frames/fps
}
for(const fps of [20,30,60,120]){
  for(const [throttle,mild] of [[1,false],[0,false],[0,true]]){
    const seconds=[0,1,2,3].map(cups=>clock(fps,cups,throttle,mild))
    near(seconds[1],seconds[2])
    near(seconds[1]/seconds[0],.75,.005)
    near(seconds[3]/seconds[0],.50,.02)
    if(fps===60)console.log('Rome travel seconds by cups 0–3', {throttle,mild,seconds:seconds.map(round)})
  }
}
for(const cups of [1,2,3]){
  let s=0,kph=speedCap(cups)
  for(let i=0;i<60;i++)({metres:s,speed:kph}=line.advance(s,kph,.05,0,1,false,cups))
  assert.equal(kph,0)
  assert.equal(line.advance(s,0,.05,0,1,false,cups).metres,s)
}
console.log('PASS Roma · kerbs, bays, 240/320/600 km/h, stopping, 20–120 Hz')

for(const cap of [960,975,1020,3000]){
 let sample
 for(const fps of [20,30,60,120])for(const tune of [0,1,2]){
  let s=0,speed=0,peak=0,frames=0
  const crossed=[]
  const accel=line.garageStep(0,0,.05,1,0,false,cap,tune).speed
  if(tune>0)assert(accel>line.garageStep(0,0,.05,1,0,false,cap,tune-1).speed)
  while(s<size&&frames<fps*90){
   const prev=s
   ;({metres:s,speed}=line.garageStep(s,speed,1/fps,1,0,false,cap,tune))
   assert(s>prev&&s-prev<=230/fps+.00001&&speed<=cap)
   peak=Math.max(peak,speed)
   for(const at of marks)if(prev<at&&s>=at)crossed.push(at)
   frames++
  }
  assert.deepEqual(crossed,marks)
  assert.equal(peak,cap)
  assert.equal(speed,0)
  if(!tune){
   if(sample)near(sample,frames/fps,.14)
   sample=frames/fps
  }
  assert.equal(line.garageStep(0,0,.05,0,1,false,cap,tune).metres,0)
 }
 console.log('Garage · cap',cap,'km/h · all triggers · stock',sample,'s')
}
