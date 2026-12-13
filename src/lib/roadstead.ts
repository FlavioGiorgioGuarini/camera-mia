import * as T from 'three'

// A gaff-rigged cutter, modelled about its waterline. The boom and sail
// seams describe the same curved surface. No sprites or external textures.
const {sin,cos,PI}=Math
export function roadstead(p:T.Group,lite:boolean){
 const vertex:number[]=[],colour:number[]=[],weight:number[]=[],faces:number[]=[]
 const tint=new T.Color()
 function pt(x:number,y:number,z:number,rgb:number,k=1,cloth=0){
  vertex.push(x,y,z);tint.setHex(rgb).multiplyScalar(k)
  colour.push(tint.r+.009,tint.g+.018,tint.b+.028)
  weight.push(cloth)
  return weight.length-1
 }
 function quad(a:number,b:number,c:number,d:number){faces.push(a,b,d,b,c,d)}
 function spar(x:number,y:number,end:number,up:number,d:number,c:number){
  const u=Math.atan2(up-y,end-x),dx=sin(u)*d,dy=-cos(u)*d
  quad(pt(x-dx,y-dy,.04,c),pt(x+dx,y+dy,.04,c),pt(end+dx,up+dy,.04,c),pt(end-dx,up-dy,.04,c))
 }
 const night={value:0},t={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{time:t,dusk:night},side:T.DoubleSide,
  vertexShader:`
   uniform float time,dusk;
   attribute vec3 pigment;
   attribute float camber;
   varying vec3 rgb;
   void main(){
    vec3 v=position;
    v.z+=camber*.14*sin(time*2.7-position.x*1.6-position.y);
    v.y+=.018*camber*sin(5.*time+4.*v.x);
    rgb=mix(pigment,pigment*vec3(.029,.059,.11)+.004,dusk);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
   }`,
  fragmentShader:`
   varying vec3 rgb;
   void main(){
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 function mesh(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertex,3))
  g.setAttribute('pigment',new T.Float32BufferAttribute(colour,3))
  g.setAttribute('camber',new T.Float32BufferAttribute(weight,1));g.setIndex([...faces])
  vertex.length=colour.length=weight.length=faces.length=0
  const o=new T.Mesh(g,material);p.add(o);return o
 }
 const dark=0x302937,warm=0x89553a
 const sections=[[-.42,.61,0x243b51,.7],[.09,.84,0x18202d,.9],[.45,1,0x133453,1],[.54,1.005,0xa3492a,.7],[.64,1,0xf3ddad,.8]]
 for(let j=0;j<sections.length;j++){
  const [base,w,col,light]=sections[j]
  for(let i=0;i<=26;i++){
   const k=i/26,bow=Math.pow(k,3)
   const z=w*(.24*(1-k)+.76*Math.pow(sin(PI*k),.67))
   const x=6.9*k-3.45+.49*base*bow
   const y=base+.34*bow+.07*(1-k)
   const a=pt(x,y,z,col,light)
   pt(x,y,-z,col,light*.4)
   if(i&&j){quad(a,a-2,a-56,a-54);quad(a+1,a-1,a-55,a-53)}
   if(j===sections.length-1&&i)quad(a-2,a,a+1,a-1)
  }
 }
 spar(.53,.53,.53,7.23,.049,dark);spar(-3.16,1.01,.71,1.23,.036,warm)
 spar(-1.91,5.84,.61,6.85,.039,dark)
 spar(-3.32,.725,.53,7.18,.011,dark);spar(3.61,.97,.53,7.18,.011,dark)
 for(const side of [-1,1]){
  const rows=lite?12:24,cols=lite?6:9
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const a=i/cols,u=j/rows
   const width=side<0?3.5-1.30*u:2.79*(1-u)
   const x=.53+side*(.097+a*width)
   const y=1.27+u*5.42-a*(side<0?.21+.73*u:.09*(1-u))
   const billow=sin(PI*a)*sin(PI*u)**.43
   const z=.52*billow+a*width*.1
   const col=(side<0?(u<.21||u>.835):u<.17)?0xbd4926:0xffe6be
   const v=pt(x,y,z,col,(.83+.73*billow-.34*a)*(j%(rows/6)===0?.73:1),billow)
   if(i&&j)quad(v-1,v,v-cols-1,v-cols-2)
  }
 }
 const boat=mesh();boat.name='Ochre sails'
 // Five seabirds bank over the harbour in staggered flight. Each wing has
 // a shoulder, a leading edge, a flexible wrist and dark primary feathers.
 const wings:number[]=[],wingY:number[]=[],bend:number[]=[]
 for(const s of [-1,1]){
  const contour=[[0,.035,.157],[.18,.092,.146],[.36,.147,.106],[.485,.084,.085],[.6,.049,.043],[.724,.018,.002]]
  for(let i=0;i<contour.length;i++){
   const [distance,y,span]=contour[i],x=distance*s
   for(const z of [-1,1]){
    const a=pt(x,y,z*span+.38*distance,0x454451,i>3?.21:1)
    wings.push(a);wingY.push(y);bend.push(distance)
    if(i&&z===1)quad(a-3,a-2,a,a-1)
   }
  }
 }
 const gull=mesh();gull.name='Kittiwake'
 const flock=[gull]
 for(let i=1;i<(lite?3:5);i++){const o=gull.clone();o.geometry=gull.geometry.clone();p.add(o);flock.push(o)}
 return (time:number,dusk:number)=>{
  night.value=dusk;t.value=time
  const course=.185-time*.022
  boat.position.set(65*sin(course),-4.49+.043*sin(time*1.6),-71+7*cos(course))
  boat.rotation.set(.115+.035*cos(time*1.21),.22+.05*sin(course),.028*cos(time*1.48))
  for(let i=0;i<flock.length;i++){
   const o=flock[i],a=time*.192+i*.119-.21
   const height=3.08+sin(a*4+i)*.74+i*.23
   o.position.set(31*sin(a),height,-28-7*cos(a)+i*.8)
   o.rotation.set(.17,.95+.24*sin(a*2),.36*cos(a*3+1.5*i))
   const pos=o.geometry.attributes.position
   const power=T.MathUtils.smoothstep(sin(time*1.8+i),-.4,.66)
   for(let j=0;j<wings.length;j++){
    const flap=sin(time*10.4-1.62*bend[j]+i)
    pos.setY(wings[j],wingY[j]+bend[j]*(.145+power*flap*.53))
   }
   pos.needsUpdate=true
  }
 }
}
