import * as T from 'three'

type Point=[number,number,number]
type Growth={phase:number,side:number,start:number,end:number,count:number,pivot:T.Vector3}

// Extend the two existing fibre buffers, in bone space. Rows of barbs share
// the pivot of the parent tine so they cannot detach during the unfurl.
export function mutations(scalp:boolean,high:boolean,vertices:number[],colors:number[],indices:number[]){
 const base=indices.length,parts:Growth[]=[],sides=high?6:4
 function tine(phase:number,side:number,points:Point[],width:number,sections:number,teeth:Point[]=[]){
  const start=vertices.length/3
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3((scalp?-.02:0)+side*x,y,z)))
  const pivot=curve.points[0]
  function sweep(path:T.CatmullRomCurve3,radius:number,steps:number,barb:boolean){
   path.arcLengthDivisions=steps*3
   const {normals,binormals}=path.computeFrenetFrames(steps,false)
   const p=new T.Vector3()
   for(let i=0;i<=steps;i++){
    const t=i/steps,centre=path.getPointAt(t),offset=vertices.length/3
    const r=radius*(1-.985*t)**.77*(i%2?.91:1)
    for(let j=0;j<sides;j++){
     const a=j*2*Math.PI/sides+.47*t,keel=j===0||j===sides/2
     p.copy(centre).addScaledVector(normals[i],r*Math.cos(a)*(keel?1.18:1))
      .addScaledVector(binormals[i],r*Math.sin(a)*.78)
     vertices.push(p.x,p.y,p.z)
     // Coal at the root, translucent amber on the ridges, bone at the tip.
     const bone=T.MathUtils.smoothstep(t,barb?.06:.38,1),vein=keel?.14*(1-bone):0
     colors.push(.038+.49*bone+vein,.023+.35*bone+.26*vein,.021+.228*bone+.04*vein)
     if(i){
      const u=offset+j,v=offset+(j+1)%sides
      indices.push(u-sides,v-sides,u,u,v-sides,v)
     }
    }
   }
  }
  sweep(curve,width,high?sections:7,false)
  for(const [t,x,y] of teeth){
   const root=curve.getPointAt(t)
   sweep(new T.CatmullRomCurve3([root,root.clone().add(new T.Vector3(.6*side*x,.4*y,.01)),
    root.clone().add(new T.Vector3(side*x,y,.032))]),width*.41,high?4:3,true)
  }
  parts.push({phase,side,start,end:vertices.length/3,count:indices.length,pivot})
 }
 // Append in unlock order so one indexed draw range suffices per bone.
 if(scalp){
  for(const s of [-1,1]){
   const h=s>0?.015:-.056
   tine(1,s,[[.076,.224,-.012],[.173,.32,-.05],[.218,.427,-.076],[.197,.526+h,-.051],
    [.226,.622+h,.045]],.042,12,[[.32,.132,.066],[.62,.077,.137]])
  }
  for(const s of [-1,1]){
   tine(3,s,[[.085,.102,.056],[.16,.093,.132],[.16,.008,.23],[.084,-.057,.271]],.031,9,
    [[.48,-.048,-.008],[.68,-.042,.002]])
   tine(3,s,[[.065,.024,.046],[.102,-.049,.135],[.079,-.109,.206],[.033,-.061,.253]],.025,9,
    [[.45,-.03,.026],[.72,-.028,.028]])
  }
  for(const s of [-1,1]){
   tine(4,s,[[.095,.187,.041],[.203,.215,.084],[.247,.167,.171],[.191,.098,.254],
    [.103,.07,.29]],.041,11,[[.53,-.043,-.043],[.74,-.034,-.042]])
   tine(4,s,[[.079,.07,.01],[.184,-.023,.073],[.201,-.129,.149],[.137,-.181,.244],
    [.064,-.127,.28]],.036,10,[[.55,-.048,.038],[.73,-.026,.041]])
  }
 }else{
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const y=.28-i*.116
   tine(2,s,[[.105,y,-.021],[.325,y+.134,-.156],[.52+i*.056,y+.349-i*.111,-.205],
    [.635+i*.056,y+.48-i*.216,-.136],[.624+i*.082,y+.62-i*.35,.117]],
    .061-i*.005,11,[[.63,.127,.072]])
  }
 }
 return (g:T.BufferGeometry,pos:T.BufferAttribute,form:number,time:number,drift:number,gape:number)=>{
  let count=base
  for(const p of parts){
   const size=T.MathUtils.smoothstep(form,p.phase-1,p.phase)
   if(size===0)break
   count=p.count
   const jaw=p.phase>=3,spread=jaw?-.074+.27*gape:0
   const angle=p.side*(spread+(size-1)*.52+drift*(jaw?.025:.063)*Math.sin(2.4*time+2*p.phase+p.side))
   const sin=size*Math.sin(angle),cos=size*Math.cos(angle)
   const {x,y,z}=p.pivot
   for(let i=p.start;i<p.end;i++){
    const dx=vertices[3*i]-x,dy=vertices[3*i+1]-y,dz=vertices[3*i+2]-z
    pos.setXYZ(i,x+dx*cos+dz*sin,y+dy*size,z+dz*cos-dx*sin)
   }
  }
  g.setDrawRange(0,count)
 }
}
