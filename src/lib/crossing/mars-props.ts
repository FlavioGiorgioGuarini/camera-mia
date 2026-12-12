import * as T from 'three'

const tau=2*Math.PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
type Controls={clock:{value:number};passage:{value:number}}
const surfaceVertex=`
 varying vec3 localP,viewP,viewN;
 varying vec2 mark;
 void main(){
  localP=position;
  mark=uv;
  viewN=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  viewP=-p.xyz;
  gl_Position=projectionMatrix*p;
 }`
const common=`
 uniform float clock,passage;
 varying vec3 localP,viewP,viewN;
 varying vec2 mark;
 float hash21(vec2 a){
  vec3 p=fract(vec3(a.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float grain(vec2 q){
  vec2 i=floor(q),f=fract(q);
  f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),
             mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),f.x),f.y);
 }`
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`

// Offset each triangular face along its normal, join neighbouring faces with
// cylindrical fillets and close the twelve corners with small spherical fans.
function cutStone(high:boolean){
 const seed=new T.IcosahedronGeometry(1,0),attr=seed.getAttribute('position')
 const points:T.Vector3[]=[],normals:T.Vector3[][]=[],vs:number[]=[],ns:number[]=[],uv:number[]=[]
 const edges=new Map<number,{a:number;b:number;n:T.Vector3}>()
 const turn=(a:T.Vector3,b:T.Vector3,u:number)=>a.clone().lerp(b,u).normalize()
 function vertex(i:number,n:T.Vector3,u=0,v=0){
  const p=points[i].clone().multiplyScalar(.0209).addScaledVector(n,.0016)
  vs.push(p.x,p.y,p.z);ns.push(n.x,n.y,n.z);uv.push(u,v)
 }
 function index(k:number){
  const p=V().fromBufferAttribute(attr,k)
  let i=points.findIndex(q=>q.distanceToSquared(p)<1e-10)
  if(i<0){i=points.length;points.push(p);normals.push([])}
  return i
 }
 const steps=high?5:3
 for(let k=0;k<attr.count;k+=3){
  const ids=[index(k),index(k+1),index(k+2)]
  const n=V().add(points[ids[0]]).add(points[ids[1]]).add(points[ids[2]]).normalize()
  vertex(ids[0],n,1,0);vertex(ids[1],n,0,1);vertex(ids[2],n,0,0)
  for(let j=0;j<3;j++){
   const a=ids[j],b=ids[(j+1)%3],key=Math.min(a,b)*32+Math.max(a,b)
   normals[a].push(n)
   const prev=edges.get(key)
   if(!prev){edges.set(key,{a,b,n});continue}
   for(let l=0;l<steps;l++){
    const u=turn(n,prev.n,l/steps),v=turn(n,prev.n,(l+1)/steps)
    vertex(b,u);vertex(a,u);vertex(a,v)
    vertex(b,u);vertex(a,v);vertex(b,v)
   }
  }
 }
 points.forEach((axis,i)=>{
  const x=V().crossVectors(axis,normals[i][0]).normalize(),y=V().crossVectors(axis,x)
  const angle=(a:T.Vector3)=>Math.atan2(y.dot(a),x.dot(a))
  const ring=normals[i].sort((a,b)=>angle(a)-angle(b))
  ring.forEach((a,j)=>{
   const b=ring[(j+1)%ring.length]
   for(let l=0;l<steps;l++){
    vertex(i,axis)
    vertex(i,turn(a,b,l/steps));vertex(i,turn(a,b,(l+1)/steps))
   }
  })
 })
 seed.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}

function opal(g:T.Group,high:boolean,uniforms:Controls){
 const body=new T.Mesh(cutStone(high),new T.ShaderMaterial({
  uniforms,vertexShader:surfaceVertex,
  fragmentShader:common+`
  void main(){
   vec3 N=normalize(viewN),V=normalize(viewP),P=localP/.0225;
   vec3 R=reflect(-V,N);
   float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
   float t=clock*.56+passage*.66;
   // Optical depth and three interference layers shift independently of the hand.
   vec3 q=P+refract(-V,N,.69)*.46;
   float clouds=grain(q.xy*3.1+q.z*2.7+vec2(.17*t,.28*cos(t)));
   float strata=grain(vec2(q.x-q.y,q.y+q.z)*7.4+clouds*2.+t*.08);
   float vein=sin(dot(q,vec3(-7.,6.,2.))+4.*clouds+2.*strata+t);
   float fire=sin(9.*strata+3.*clouds+q.z*6.-t*.74);
   vec3 oil=.5+.5*cos(vec3(.4,2.25,4.55)+vein*1.9+fire*1.1+rim*3.5+t*.34);
   vec3 rock=mix(vec3(.014,.019,.082),vec3(.196,.42,.55),clouds);
   rock+=pow(oil,vec3(2.4))*(.2+.67*strata);
   float flash=smoothstep(.86,.99,fire)*smoothstep(.15,.64,clouds);
   rock+=vec3(.95,.49,.136)*flash;
   // Veins and a thin nested triangular inscription under the polished surface.
   vec3 bary=vec3(mark,1.-mark.x-mark.y);
   float e=min(min(bary.x,bary.y),bary.z);
   float fw=max(.002,fwidth(e));
   float line=1.-smoothstep(.003,.003+fw,abs(e-.116));
   float edge=1.-smoothstep(.006,.025+fw,e);
   float heart=pow(max(0.,1.-length(P.xy+.2*R.xy)),2.);
   rock+=vec3(.19,.89,.82)*(.09+.33*passage)*line;
   rock+=vec3(.36,.86,1.)*heart*(.86+.25*sin(2.1*t));
   rock=mix(rock,vec3(.89,.97,1.),rim*.54+.084*edge);
   float glint=pow(max(0.,dot(R,normalize(vec3(-.72,.87,.56)))),46.);
   float band=1.-smoothstep(.014,.067,abs(R.y-.46*R.x-.34));
   float spark=grain(q.xz*86.+q.y*42.);
   rock+=vec3(.89,.99,1.)*(glint*1.28+band*.37+smoothstep(.91,.995,spark)*.33);
   gl_FragColor=vec4(rock,1.);
   `+output+`}`
 }))
 body.rotation.set(.26,.41,.13);g.add(body)
}

// Profile in millimetres. The return through the centre makes a real recessed
// mouth at the grip. The opposite end is folded and broken into irregular flakes.
function paperGeometry(high:boolean){
 const vs:number[]=[],uv:number[]=[],idx:number[]=[]
 const sides=high?54:32,rows:number[][]=[[1.27,.005],[1.27,2.44],[.21,2.48],[0,2.65],[.14,2.94],[.56,3.01],[13.84,3.01],[14.12,3.045],[14.4,3.16],[14.79,3.13]]
 const steps=high?75:38
 for(let j=1;j<=steps;j++){
  const t=j/steps
  rows.push([14.8+t*64.5,3.13+1.93*t+.18*Math.sin(t*8)])
 }
 rows.push([80.2,5.08],[81.3,4.91],[82.1,4.75],[83.4,4.66],[84,4.7],[84.56,4.42],[85,4.57],[85.79,4.16],[86.53,4.21],[87.34,4.04],[88.81,3.17],[89.32,1.94],[89.6,.02])
 for(let j=0;j<rows.length;j++){
  const [x,r]=rows[j],t=x/90
  for(let i=0;i<=sides;i++){
   const a=i*tau/sides
   const c=Math.cos(a),s=Math.sin(a)
   const rag=T.MathUtils.smoothstep(x,79,86)
   const wrinkle=Math.sin(6*a+x*.32)+.64*Math.cos(a*11-x*.68)+.44*Math.cos(a*4+x*2.1)
   const seam=Math.pow(.5+.5*Math.cos(a+.045*x-1.42),70)
   const radius=r*(1+(.007+.009*t+rag*.062)*wrinkle)+.048*seam
   const tip=rag*(.45*Math.sin(5*a)+.24*Math.cos(9*a))*Math.min(1,r*.4)
   vs.push((x+tip)*.001,(radius*c+.44*Math.sin(t*3.3))*.001,(radius*s+.32*t*t)*.001)
   uv.push(x,a)
   if(i<sides&&j){
    const l=(j-1)*(sides+1)+i,k=l+sides+1
    idx.push(l,l+1,k,k,l+1,k+1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}

function rolled(g:T.Group,high:boolean,uniforms:Controls){
 const skin=new T.ShaderMaterial({
  uniforms,vertexShader:surfaceVertex,side:T.DoubleSide,
  fragmentShader:common+`
  void main(){
   vec3 N=normalize(viewN),V=normalize(viewP);
   float x=mark.x,a=mark.y;
   vec2 p=vec2(x,5.*a);
   float flake=grain(p*vec2(1.7,2.5));
   float tooth=grain(p*vec2(4.,8.));
   float threads=grain(p*vec2(.76,23.));
   float seam=pow(.5+.5*cos(a+.045*x-1.42),92.);
   float key=clamp(dot(N,normalize(vec3(-.34,.83,.57))),0.,1.);
   vec3 shade=vec3(.32,.33,.41)+vec3(.84,.72,.57)*key;
   vec3 fibre=mix(vec3(.58,.46,.32),vec3(1.,.945,.84),.43*flake+.38*tooth+.19*threads);
   fibre*=.91+.1*threads+.13*seam;
   if(x<14.26){
    fibre=mix(vec3(.53,.288,.098),vec3(.88,.64,.34),tooth);
    if(x>12.2&&x<12.54)fibre=vec3(.26,.12,.038);
    if(x<1.6&&length(localP.yz)<.0025)fibre*=.12;
   }
   float d=x+1.83*(flake-.5)+.57*sin(a*8.);
   vec3 coal=mix(vec3(.016,.006,.003),vec3(.204,.091,.026),tooth*.6);
   vec3 cooled=mix(vec3(.08,.063,.055),vec3(.82,.743,.616),smoothstep(.15,.94,flake*tooth+.28*threads));
   fibre=mix(fibre,coal,smoothstep(78.8,81.29,d));
   fibre=mix(fibre,cooled,smoothstep(84.45,86.84,d));
   vec3 rgb=fibre*shade;
   float heat=exp(-.38*(d-83.24)*(d-83.24));
   float pulse=.77+.085*sin(clock*2.5)+.19*passage;
   float fleck=smoothstep(.27,.79,flake+.21*threads+.06*sin(clock*3.));
   rgb+=vec3(1.55,.164,.018)*pulse*(.13+.87*fleck)*heat;
   rgb+=vec3(.91,.49,.097)*heat*smoothstep(.64,.91,tooth);
   rgb+=vec3(.042,.056,.075)*pow(1.-clamp(abs(dot(N,V)),0.,1.),3.);
   gl_FragColor=vec4(rgb,1.);
   `+output+`}`
 })
 g.add(new T.Mesh(paperGeometry(high),skin))
 vapour(g,high,uniforms)
}

// A single draw for the drifting layers. Each strip twists in local 3D while
// keeping a projected width in view space, including during the hand-off.
function vapour(g:T.Group,high:boolean,uniforms:Controls){
 const strips=high?4:2,steps=high?62:36,vs:number[]=[],coords:number[]=[],idx:number[]=[]
 for(let j=0;j<strips;j++)for(let i=0;i<=steps;i++){
  const k=vs.length/3,h=i/steps
  const y=.0035+h*(.158-.011*j)
  vs.push(.085-.024*h,y,0,.085+.024*h,y,0)
  coords.push(-1,h,j,1,h,j)
  if(i)idx.push(k-2,k-1,k,k,k-1,k+1)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vs,3));shape.setIndex(idx)
 shape.setAttribute('ribbon',new T.Float32BufferAttribute(coords,3))
 shape.boundingSphere=new T.Sphere(V(.085,.069,0),.146)
 const veil=new T.ShaderMaterial({
  uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   uniform float clock;
   attribute vec3 ribbon;
   varying vec3 at;
   void main(){
    float h=ribbon.y,j=ribbon.z;
    float phase=h*10.-clock*1.14+j*.76;
    float radius=h*(.007+h*.021);
    float coil=sin(phase*1.2+h*sin(phase*.56));
    vec3 hub=vec3(.085+.013*h*h+radius*coil,.0035+h*(.158-.011*j),.0004+radius*.67*cos(phase));
    vec4 center=modelViewMatrix*vec4(hub,1.);
    float w=(.0019+.014*h+.011*h*h)*(.77+.21*cos(.8*phase))+.00069;
    center.x+=ribbon.x*w*length(modelViewMatrix[0].xyz);
    at=ribbon;
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   uniform float clock,passage;
   varying vec3 at;
   void main(){
    float u=at.x,h=at.y,k=at.z;
    float t=h*23.-clock*2.9+k*1.67;
    float flow=u+.164*sin(t+.72*sin(.62*t))+.074*sin(t*2.6);
    float fold=exp(-19.*flow*flow)+.26*exp(-4.1*u*u);
    float edge=(1.-smoothstep(.59,1.,abs(u)))*(1.-smoothstep(.48,1.,h))*smoothstep(0.,.068,h);
    float alpha=(.148+.034*sin(t*1.34)+.046*passage)*fold*edge;
    vec3 tint=mix(vec3(.86,.64,.48),vec3(.54,.65,.76),smoothstep(.01,.16,h));
    gl_FragColor=vec4(tint,alpha);
    `+output+`}`
 })
 g.add(new T.Mesh(shape,veil))
}

/** Metres. The caller owns the hand grip and orientation throughout the shot. */
export function offering(smoke:boolean,high:boolean){
 const g=new T.Group(),uniforms={clock:{value:0},passage:{value:0}}
 g.name=smoke?'Ash and paper':'Prismatic heart'
 if(smoke)rolled(g,high,uniforms)
 else opal(g,high,uniforms)
 function tick(timeSeconds:number,progress:number,reduced:boolean){
  uniforms.clock.value=reduced?0:timeSeconds
  uniforms.passage.value=T.MathUtils.smoothstep(progress,0,1)
 }
 return {g,tick}
}
