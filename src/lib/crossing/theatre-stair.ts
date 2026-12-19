import * as T from 'three'

// One closed section reused at all fourteen flights. Local +Z points uphill.
// The walking plane crosses each tread at its midpoint, just as on the landings.
export function stairFlight(){
 const count=18,d=7/count,h=3/count,w=1.44
 const xyz:number[]=[],indices:number[]=[],uv:number[]=[]
 function quad(x:number[],y:number[],z:number[],a:number,b:number,back=false){
  const k=xyz.length/3
  for(let i=0;i<4;i++){xyz.push(x[i],y[i],z[i]);uv.push(x[i],i===0||i===3?a:b)}
  if(back)indices.push(k,k+2,k+1,k,k+3,k+2)
  else indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 // Constant-depth stringer below the steps. There is no open slot between
 // risers when looking up from the next flight.
 const base=(z:number)=>(z+3.5)*3/7-.235
 function segment(z:number,y:number,Z:number,Y:number,run:number,end:number){
  quad([-w,-w,w,w],[y,Y,Y,y],[z,Z,Z,z],run,end)
  if(Z>z){
   for(const x of [-w,w])quad([x,x,x,x],[y,Y,base(Z),base(z)],[z,Z,Z,z],0,0,x<0)
  }
 }
 for(let i=0;i<count;i++){
  const z=i*d-3.5,y=(i+.5)*h,s=i*(d+h)
  segment(z,i?y-h:base(z),z,y-.014,s-h,s-.014)
  segment(z,y-.014,z+.005,y-.004,s-.014,s-.004)
  segment(z+.005,y-.004,z+.017,y,s-.004,s+.017)
  segment(z+.017,y,z+d,y,s+.017,s+d)
 }
 segment(3.5,3-h/2,3.5,base(3.5),0,0)
 segment(3.5,base(3.5),-3.5,base(-3.5),0,0)
 const geometry=new T.BufferGeometry()
 geometry.name='IX · Scalone'
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 const material=new T.MeshStandardMaterial({roughness:.48})
 material.onBeforeCompile=s=>{
  const fabric='varying vec4 vStep; varying vec2 vLoom;\n'
  s.vertexShader=fabric+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vStep=vec4(position,normal.y);vLoom=uv;
  `)
  s.fragmentShader=fabric+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float xStep=abs(vStep.x);
   float stWidth=max(.0006,fwidth(xStep));
   float rise=fract((vStep.z+3.5)*18./7.+.0001);
   float top=step(-.094,vStep.y-(vStep.z+3.5)*3./7.);
   float rug=(1.-smoothstep(.968-stWidth,.968+stWidth,xStep))*top;
   vec2 atlas=vLoom*vec2(12.,9.);
   // Short and long silk fibres alternate across the turned edge.
   float pile=sin(91.*atlas.x)*sin(67.*atlas.y)*(1.-smoothstep(.002,.009,fwidth(vLoom.x)));
   float nap=.74+.17*abs(vStep.w)+.07*pile+.05*sin(atlas.y*2.52);
   float spool=abs(xStep-.827);
   vec2 diamond=vec2(spool,abs(fract(vLoom.y*4.5+.25)-.5)*.181);
   float fillet=min(abs(spool-.074),abs(spool-.101));
   float motif=min(abs(diamond.x+diamond.y-.055),abs(length(diamond)-.019));
   float aa=clamp(stWidth,.001,.025);
   float silk=max(1.-smoothstep(.002,.005+aa,fillet),1.-smoothstep(.001,.0035+aa,motif));
   silk*=1.-smoothstep(.009,.047,stWidth);
   vec3 cloth=mix(vec3(.24,.009,.031),vec3(.132,.004,.014),smoothstep(.688,.78,xStep))*nap;
   cloth=mix(cloth,vec3(.74,.414,.135)*nap,silk);
   float stone=vStep.x*7.+vStep.z*4.7+vStep.y*1.6;
   float vein=abs(sin(stone+1.6*sin(stone*.6+vStep.z*4.)+.24*sin(stone*4.7)));
   vec3 travertine=vec3(.86,.694,.452)*(.94+.05*sin(stone*1.7)-.16*(1.-smoothstep(.0,.11,vein)));
   float rodDist=abs(fract(vLoom.y*1.8+.846)-.5);
   float rod=(1.-smoothstep(.012,.018+min(.009,fwidth(vLoom.y)),rodDist))*rug;
   vec3 brass=vec3(.63,.306,.064)*(.74+.86*exp(-15500.*pow(abs(rodDist-.006),2.)));
   vec3 cover=mix(mix(travertine,cloth,rug),brass,rod);
   float joint=.58+.42*(1.-smoothstep(.70,1.,rise));
   float post=length(vec2(xStep-1.369,(fract((vStep.z+3.5)*9./7.+.25)-.5)*7./9.));
   float stain=mix(.44,1.,smoothstep(.0,.16,post))*(1.-.33*smoothstep(1.11,1.42,xStep));
   float lightWell=.88+.12*cos(3.55*vStep.z-2.1);
   diffuseColor.rgb*=cover*lightWell*stain*mix(.47,joint,top);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(mix(.36,.88,rug),.28,rod);
  `)
 }
 return {geometry,material}
}
