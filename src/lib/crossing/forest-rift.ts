import * as T from 'three'

// Cross sections of torn bitumen. Distances are in metres from the eighth
// marker. The inner faces are exposed in order as pressure travels outwards.
export function rift(root:T.Group,age:{value:number},random:()=>number,noise:string,high:boolean){
 const positions:number[]=[],triangles:number[]=[],uv:number[]=[]
 const rows=high?294:152
 for(const sign of [-1,1]){
  const offset=positions.length/3
  for(let i=0;i<=rows;i++){
   const z=36*(i/rows-.5)
   const fracture=.12*Math.sin(z*1.38)+.068*Math.cos(z*4.85)+.183*(random()-.5)
   const rise=.7+.3*Math.cos(z*2.7)+.21*random()
   const gap=(.55+random()*.31+fracture)
   // Each edge has a vertical inner cliff, a fractured lip and an outer
   // bevel that sinks back into the existing, wet asphalt.
   const cross=[[gap,.012],[gap+.041,rise*.52],[gap+.135,rise*.56],[gap+.36,rise*.38],[gap+.68,rise*.14],[gap+.88,-.08]]
   for(let j=0;j<cross.length;j++){
    positions.push(sign*cross[j][0],cross[j][1],z)
    uv.push(j/5,random())
    if(i===rows||j===5)continue
    const a=offset+i*6+j
    triangles.push(a,a+1,a+6,a+6,a+1,a+7)
   }
  }
 }
 const strip=new T.BufferGeometry()
 strip.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 strip.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 strip.setIndex(triangles)
 const fissure=`
   float centre(float z){
    return -.61*sin(z*.779)+.223*sin(z*2.3)+.089*sin(z*5.7);
   }
   float advance(float age,float z){return smoothstep(.0,.42,age*.51-abs(z)*.041);}
   float breadth(float age,float z){
    return (.06+smoothstep(.0,2.1,age)*1.76)*(1.-smoothstep(8.,18.,abs(z)));
   }`
 const crust=new T.Mesh(strip,new T.ShaderMaterial({
  uniforms:{age},side:T.DoubleSide,
  vertexShader:`
   varying vec3 local;
   varying vec2 rank;
   uniform float age;
   ${fissure}
   void main(){
    float z=position.z;
    float t=advance(age,z)*breadth(age,z);
    local=vec3(centre(z)+t*position.x,t*(position.y+.09*(uv.y-.5))-.014,z);
    rank=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
   }`,
  fragmentShader:`
   varying vec3 local;
   varying vec2 rank;
   uniform float age;
   ${noise}
   void main(){
    vec3 n=normalize(cross(dFdx(local),dFdy(local)));
    float grain=noise(local*68.)*.46+noise(local*14.)*.54;
    float bed=1.-smoothstep(.02,.4,rank.x);
    float lava=pow(1.-smoothstep(.0,.8,rank.x),3.)*(.13+.82*bed)*(.29+grain);
    float hot=abs(noise(local*4.1)+grain*.23-.56);
    float crack=exp(-116.*hot)*smoothstep(.22,.97,1.-rank.x);
    vec3 basalt=vec3(.014,.019,.027)*(.31+1.23*grain)*(.23+.81*abs(n.y));
    vec3 glow=vec3(1.,.139,.014)*lava*(.22+.39*rank.y);
    glow+=vec3(.77,.18,.035)*crack*(.17+.59*rank.y);
    float glint=pow(max(0.,dot(n,normalize(vec3(.48,.86,.12)))),17.);
    gl_FragColor=vec4(basalt+glow+vec3(.076,.124,.155)*grain*glint,1.);
    #include <colorspace_fragment>
   }`
 }))
 crust.frustumCulled=false
 root.add(crust)
 const sparks=new Float32Array((high?625:244)*3)
 for(let i=0;i<sparks.length;i+=3){
  sparks[i]=random()*2-1;sparks[i+1]=random();sparks[i+2]=(random()-.5)*27
 }
 const geometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(sparks,3))
 const flecks=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{age},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   uniform float age;
   varying float ember;
   ${fissure}
   void main(){
    float z=position.z;
    float u=fract(age*.76+position.y);
    float alive=advance(age,z);
    float h=(.3+2.55*position.y)*4.*u*(1.-u);
    vec3 p=vec3(centre(z)+position.x*(.52+1.12*u),h,z+.7*u);
    ember=sin(u*3.14159)*alive;
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(16.*position.y/max(1.,-v.z),1.,4.);
   }`,
  fragmentShader:`
   varying float ember;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(1.,.54,.12,ember*(1.-smoothstep(.03,.5,r)));
   }`
 }))
 flecks.frustumCulled=false
 root.add(flecks)
 return fissure
}
