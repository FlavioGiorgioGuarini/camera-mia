import data from './raid-patterns.json' with {type:'json'}

export const {core,radius,hz,guard,recharge}=data
const clamp=(v:number)=>Math.max(0,Math.min(1,v))

// Flat, reusable list of XZ segments and their radii, in metres.
// Both the floor projection and the collision test use these coordinates.
export function sample(index:number,u:number,out:number[],lockX=0,lockZ=0){
 const {frames,aim}=data.waves[index],t=clamp(u)*(frames.length-1)
 const i=Math.floor(t),a=frames[i],b=frames[Math.ceil(t)]
 out.length=a.length
 for(let j=0;j<a.length;j++)out[j]=(a[j]+(b[j]-a[j])*(t-i))*.001
 if(aim){out[0]=out[2]=lockX;out[1]=out[3]=lockZ}
 return out
}
export function clearance(x:number,z:number,segments:number[]){
 let d=Infinity
 for(let i=0;i<segments.length;i+=5){
  const px=x-segments[i],pz=z-segments[i+1],ux=segments[i+2]-segments[i],uz=segments[i+3]-segments[i+1]
  const u=clamp((px*ux+pz*uz)/(ux*ux+uz*uz||1))
  d=Math.min(d,Math.hypot(px-u*ux,pz-u*uz)-segments[i+4]-core)
 }
 return d
}

export class Raid {
 readonly segments:number[]=[]
 readonly warn:number
 readonly fire:number
 readonly span:number
 round=0;tick=0;x=0;z=0;vx=0;vz=0
 shield=0;cooldown=0;hits=0;parries=0
 impact=0
 private bank=0
 private lockX=0
 private lockZ=0
 private request=false
 constructor(mild=false){
  const factor=mild?1.24:1
  this.warn=Math.round(data.warn*factor)
  this.fire=Math.round(data.fire*factor)
  this.span=this.warn+this.fire+data.settle
  this.project()
 }
 get done(){return this.round===data.waves.length}
 get phase(){return this.tick/this.span}
 get live(){return this.tick>=this.warn&&this.tick<this.warn+this.fire&&!this.impact}
 private project(){
  sample(this.round,(this.tick-this.warn)/(this.fire-1),this.segments,this.lockX,this.lockZ)
  // The tracking pulse is fixed at the start of the warning. It never follows a dodge.
  if(!data.waves[this.round].aim&&this.tick<this.warn+Math.round(.38*hz))
   this.segments.push(this.lockX,this.lockZ,this.lockX,this.lockZ,.95)
 }
 advance(dt:number,right:number,forward:number,pressed:boolean){
  if(pressed&&!this.cooldown)this.request=true
  this.bank+=Math.max(0,Math.min(.1,dt))*hz
  const speed=5.9/Math.max(1,Math.hypot(right,forward)),drag=1-Math.exp(-19/hz)
  while(!this.done&&this.bank>=1-1e-8){
   this.bank--
   if(this.shield)this.shield--
   if(this.cooldown)this.cooldown--
   if(this.request){this.shield=guard;this.cooldown=recharge;this.request=false}
   this.vx+=(right*speed-this.vx)*drag;this.vz+=(-forward*speed-this.vz)*drag
   this.x+=this.vx/hz;this.z+=this.vz/hz
   const scale=(radius-core)/(Math.hypot(this.x,this.z)||1)
   if(scale<1){this.x*=scale;this.z*=scale}
   if(++this.tick===this.span){
    this.tick=this.impact=0;this.lockX=this.x;this.lockZ=this.z
    if(++this.round===data.waves.length)break
   }
   this.project()
   if(this.live&&clearance(this.x,this.z,this.segments)<=0){
    this.impact=this.shield?1:-1
    if(this.shield)this.parries++
    else this.hits++
   }
  }
 }
}
