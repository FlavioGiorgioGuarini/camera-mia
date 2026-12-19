import * as T from 'three'

// Both the surface rings and the spray use seconds since the start of the cast.
export const contact=1.12, extraction=1.96
export function spray(parent:T.Group){
 const count=64
 const vertices=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 const geometry=new T.BufferGeometry().setAttribute('position',vertices)
 const material=new T.ShaderMaterial({
  depthWrite:false,transparent:true,
  vertexShader:`
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(27.*projectionMatrix[1][1]/max(.5,-p.z),1.6,7.);
   }`,
  fragmentShader:`
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=dot(p,p);
    float shine=1.-smoothstep(.05,.42,length(p+vec2(.26,.26)));
    gl_FragColor=vec4(vec3(.43,.88,.95)+shine*.52,(1.-smoothstep(.45,1.,r))*(.62+shine*.31));
   }`
 })
 const drops=new T.Points(geometry,material)
 drops.name='Float spray';drops.layers.set(1);drops.raycast=()=>{}
 drops.visible=false;drops.frustumCulled=false;parent.add(drops)
 const jets=Array.from({length:count},(_,i)=>{
  const a=i*2.39996323,r=.33+(i*29%61)/64
  return {x:r*Math.cos(a),z:r*Math.sin(a),v:.68+1.6*((i*17)%63)/63,delay:.009*(i%9)}
 })
 return (time:number,point:T.Vector3,height:number)=>{
  const haul=time>=extraction
  const elapsed=time-(haul?extraction:contact)
  drops.visible=false
  if(elapsed<0||elapsed>.75)return
  const scale=haul?1.36:1
  let n=0
  for(const jet of jets){
   const t=elapsed-jet.delay,y=t*(jet.v*scale-4.905*t)
   if(t<=0||y<=0)continue
   const radial=(t+.036)*scale
   vertices.setXYZ(n++,jet.x*radial+.16*t,y,jet.z*radial)
  }
  if(!n)return
  drops.position.copy(point);drops.position.y+=height
  geometry.setDrawRange(0,n);vertices.needsUpdate=true;drops.visible=true
 }
}

// A short water impact and a lower, wider burst as the line leaves the water.
// Seeded to keep the attack, decay and pitch independent of the display clock.
export function splashSamples(haul:boolean,rate:number){
 const data=new Float32Array(Math.round(rate*(haul?.52:.37)))
 let seed=haul?349:137,low=0,body=0
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const t=i/rate,noise=seed/2147483648-1
  low+=.35*(noise-low);body+=.11*(low-body)
  const attack=Math.min(1,370*t)*Math.exp(-(haul?10:17)*t)
  let sum=(.56*body+.39*low+.14*noise)*attack
  for(let n=0;n<4;n++){
   const s=t-.026-n*(haul?.059:.042)
   if(s<0)break
   const hz=(haul?305:517)*(1+.19*(n*7%5))
   sum+=Math.sin(Math.PI*2*hz*s*(1+1.91*s))*.077*Math.min(1,s*230)*Math.exp(-34*s)
  }
  data[i]=sum*Math.min(1,(data.length-1-i)/120)
 }
 return data
}
