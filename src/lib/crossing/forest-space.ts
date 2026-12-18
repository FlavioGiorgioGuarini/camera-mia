// Shared footprints, in metres. The observer fits under a lintel. The grown
// organism must take a route around the outside instead.
type Solid={x:number;z:number;a:number;b:number;r:number;c:number;s:number;overhead:boolean;broken?:boolean}
type Point={x:number;z:number}
export const carAngle=.18,parkedX=.34
export const trunkRadius=(height:number)=>.143*height+.066
export const bodyGap=(height:number)=>trunkRadius(height)+.32

function inside(o:Solid,x:number,z:number,pad:number){
 if(o.broken)return false
 const u=x-o.x,v=z-o.z
 if(o.r)return u*u+v*v<(o.r+pad)**2
 return Math.abs(u*o.c-v*o.s)<o.a+pad&&Math.abs(u*o.s+v*o.c)<o.b+pad
}

// First entry along the segment. Transform into the parked car's frame
// before clipping, so both corners stay solid when the car has spun.
function entry(o:Solid,x:number,z:number,dx:number,dz:number,pad:number){
 if(o.broken)return 1
 const u=x-o.x,v=z-o.z
 if(o.r){
  const rr=o.r+pad,c=u*u+v*v-rr*rr
  if(c<0)return 0
  const b=u*dx+v*dz
  if(b>=0)return 1
  const a=dx*dx+dz*dz,disc=b*b-a*c
  return disc<=0?1:Math.min(1,c/(-b+Math.sqrt(disc)))
 }
 let lo=0,hi=1
 for(let k=0;k<2;k++){
  const w=(k?o.b:o.a)+pad,p=k?u*o.s+v*o.c:u*o.c-v*o.s,d=k?dx*o.s+dz*o.c:dx*o.c-dz*o.s
  if(Math.abs(d)<1e-8){if(Math.abs(p)>=w)return 1;continue}
  const a=(-w-p)/d,b=(w-p)/d
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
  if(hi<=lo)return 1
 }
 return lo
}

export class Ground {
 private buckets=new Map<number,Solid[]>()
 private shapes:Solid[]=[]
 readonly width:number
 readonly minZ:number
 readonly maxZ:number
 constructor(width=53,minZ=-57,maxZ=56){this.width=width;this.minZ=minZ;this.maxZ=maxZ}
 private key(x:number,z:number){return Math.floor(x/4)+128*Math.floor(z/4)}
 rect(x:number,z:number,w:number,d:number,r=0,angle=0,overhead=false){
  const a=Math.max(r,w*.5),b=Math.max(r,d*.5),c=Math.cos(angle),s=Math.sin(angle)
  const shape:Solid={x,z,a,b,r,c,s,overhead}
  const halfX=Math.abs(a*c)+Math.abs(b*s)+2.03,halfZ=Math.abs(b*c)+Math.abs(a*s)+2.03
  this.shapes.push(shape)
  for(let i=this.key(x-halfX,0);i<=this.key(x+halfX,0);i++)
   for(let j=this.key(0,z-halfZ);j<=this.key(0,z+halfZ);j+=128){
    if(!this.buckets.has(i+j))this.buckets.set(i+j,[])
    this.buckets.get(i+j)!.push(shape)
   }
  return shape
 }
 vehicle(x:number,z:number,angle=0){
  this.rect(x,z,2.01,4.52,0,angle)
  // Outer mirrors are wider than the wheel arches.
  this.rect(x-.45*Math.sin(angle),z-.45*Math.cos(angle),2.37,.34,0,angle)
 }
 open=(x:number,z:number,pad=.29,tall=false)=>{
  if(Math.abs(x)>this.width||z>this.maxZ||z<this.minZ)return false
  const list=this.buckets.get(this.key(x,z))
  if(list)for(const o of list)if((tall||!o.overhead)&&inside(o,x,z,pad))return false
  return true
 }
 clear(x:number,z:number,X:number,Z:number,pad=.29,tall=false){
  if(Math.abs(x)>this.width||Math.abs(X)>this.width||Math.min(z,Z)<this.minZ||Math.max(z,Z)>this.maxZ)return false
  const dx=X-x,dz=Z-z
  // Each bucket includes an apron for the largest body plus a short step.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.32))
  let last=Infinity
  for(let i=0;i<=steps;i++){
   const k=this.key(x+dx*i/steps,z+dz*i/steps)
   if(k===last)continue
   last=k
   const list=this.buckets.get(k)
   if(list)for(const o of list)if((tall||!o.overhead)&&entry(o,x,z,dx,dz,pad)<1)return false
  }
  return true
 }
 // Reuse a short list for the hundreds of articulated points each frame.
 // Retraction follows the line from the moving spine to each point.
 limbs(){
  const local:Solid[]=[]
  let x=Infinity,z=Infinity,height=0
  return (origin:Point,h:number)=>{
   if(h!==height||Math.abs(x-origin.x)>.8||Math.abs(z-origin.z)>.8){
    x=origin.x;z=origin.z;height=h
    local.length=0
    const radius=h*.83+1.6
    for(const o of this.shapes){
     if(Math.abs(x-o.x)<radius+o.a+o.b&&Math.abs(z-o.z)<radius+o.a+o.b)local.push(o)
    }
   }
   const a=origin.x,b=origin.z
   return (dx:number,dz:number,pad:number)=>{
    let scale=1
    for(const o of local)scale=Math.min(scale,entry(o,a,b,dx,dz,pad))
    return scale
   }
  }
 }
}
export type Reach=(dx:number,dz:number,pad:number)=>number

export function verge(end:number){
 const field=new Ground(4.35,end-24,end+17)
 field.vehicle(parkedX,end,carAngle)
 for(const side of [-1,1])field.rect(side*4.63,end-4,.21,45)
 return field
}

// Cache edge clearance by body size. An open pair of endpoints does not
// guarantee that the segment between them misses a corner or a thin trunk.
export function navigator(field:Ground,pad=.29,tall=false){
 const half=Math.ceil(field.width)+1,n=half*2+1,top=Math.floor(field.minZ)-1,total=n*(Math.ceil(field.maxZ)-top+2)
 const xOf=(i:number)=>i%n-half,zOf=(i:number)=>Math.floor(i/n)+top
 const queue=new Int32Array(total),prev=new Int32Array(total),edges=new Uint8Array(total)
 const offsets=[1,-1,n,-n]
 const clear=(x:number,z:number,X:number,Z:number)=>field.clear(x,z,X,Z,pad,tall)
 return (x:number,z:number,X:number,Z:number)=>{
  if(clear(x,z,X,Z))return [X,Z]
  let start=-1,near=8
  const cx=Math.round(x),cz=Math.round(z)
  for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
   const d=(i-x)**2+(j-z)**2
   if(d<near&&field.open(i,j,pad,tall)&&clear(x,z,i,j)){start=i+half+(j-top)*n;near=d}
  }
  if(start<0)return [x,z]
  prev.fill(-1);prev[start]=start;queue[0]=start
  let end=1,best=start,dist=Infinity
  const goal=Math.round(X)+half+(Math.round(Z)-top)*n
  for(let k=0;k<end;k++){
   const u=queue[k],a=xOf(u),b=zOf(u),d=(a-X)**2+(b-Z)**2
   if(d<dist){best=u;dist=d}
   if(u===goal)break
   if(!edges[u]){
    edges[u]=16
    for(let i=0;i<4;i++){
     const v=u+offsets[i]
     if(field.open(xOf(v),zOf(v),pad,tall)&&clear(a,b,xOf(v),zOf(v)))edges[u]|=1<<i
    }
   }
   for(let i=0;i<4;i++){
    const v=u+offsets[i]
    if(!(edges[u]&(1<<i))||prev[v]!==-1)continue
    prev[v]=u;queue[end++]=v
   }
  }
  // An inaccessible target (e.g. behind a low door) leaves the hunter outside.
  for(let u=best;u!==start;u=prev[u])if(clear(x,z,xOf(u),zOf(u)))return [xOf(u),zOf(u)]
  return [xOf(start),zOf(start)]
 }
}

// Only needed on spawn and while the creature grows into its new envelope.
export function settle(field:Ground,p:Point,pad:number){
 if(field.open(p.x,p.z,pad,true))return
 for(let r=.035;r<10;r*=1.43)for(let i=0;i<32;i++){
  const a=i*Math.PI/16,x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a)
  if(field.open(x,z,pad,true)){p.x=x;p.z=z;return}
 }
}

export function follow(field:Ground){
 const reach=field.limbs()
 let route:ReturnType<typeof navigator>|undefined,radius=0,target=[0,0],refresh=0
 function step(p:Point,h:number,X:number,Z:number,travel:number,time:number,changed:boolean){
  const pad=trunkRadius(h)
  settle(field,p,pad)
  if(travel<=0)return false
  // Leave the doorway usable when the target is taking shelter.
  if(Math.abs(X-30)<5.4&&Z>11.8&&Z<24.18){X=34.5;Z=27}
  if(Math.abs(X+34)<7.46&&Z> -10.2&&Z<2.1){X=-37.9;Z=5}
  if(field.clear(p.x,p.z,X,Z,pad,true)){target=[X,Z];refresh=0}
  else if(changed||time>=refresh||Math.hypot(target[0]-p.x,target[1]-p.z)<.1||!field.clear(p.x,p.z,target[0],target[1],pad,true)){
   const size=trunkRadius(Math.ceil(h))
   if(!route||radius!==size){route=navigator(field,size,true);radius=size}
   if(!field.open(p.x,p.z,size,true))settle(field,p,size)
   target=route(p.x,p.z,X,Z);refresh=time+.27
  }
  const dx=target[0]-p.x,dz=target[1]-p.z,len=Math.hypot(dx,dz)
  if(len<.001)return false
  const scale=Math.min(1,travel/len),x=p.x+dx*scale,z=p.z+dz*scale
  if(!field.open(x,z,pad,true)||!field.clear(p.x,p.z,x,z,pad,true))return false
  p.x=x;p.z=z
  return true
 }
 return {step,reach}
}
