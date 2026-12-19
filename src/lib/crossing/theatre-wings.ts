import * as T from 'three'
import {upholstery,type workshop} from './theatre-ornaments.ts'

const {PI,sin,cos,pow}=Math

// Heavy fabric tucked inside the 42 cm between the side passages and
// the walls. Model both drops together, shading the troughs of the pleats.
function returns(high:boolean){
 const position:number[]=[],colors:number[]=[],uv:number[]=[],index:number[]=[]
 const dye=new T.Color(0x891633),edge=new T.Color(0xe4ab5c),thread=new T.Color()
 const cols=high?208:104
 const rows=[0,.052,.086,.14,.15,.46,1.8,5.6,9.3,10.38]
 for(const sign of [-1,1]){
  const start=position.length/3
  for(let j=0;j<rows.length;j++){
   const h=rows[j],t=h/10.38
   for(let i=0;i<=cols;i++){
    const u=i/cols
    const a=2*PI*(13*u+.058*sin(21*u+sign*.8)+.128*(1-t)*(1-t)*sin(34*u))
    const fold=.8*cos(a)+.2*sin(2*a+.4)
    const x=10.856-fold*(.093+.017*(1-t))+.023*sin(11*u+sign)*sin(t*PI)
    // Stop below the overhang of the acoustic shell's cornice.
    const z=-12.95-(9.62-.45*T.MathUtils.smoothstep(h,9.3,10.38))*u
    const y=1.214+h+.014*(1-t)*(1+cos(a+.14))
    position.push(x*sign,y,z)
    const foot=T.MathUtils.smoothstep(h,0,1.8)
    const warm=pow(.5+.5*cos(u*PI*6+.68),2)
    const wash=(.41+.48*foot+.4*warm)*(.31+.69*T.MathUtils.smoothstep(fold,-1,.67))*(1-.63*t*t)
    thread.copy(j===1||j===2?edge:dye).multiplyScalar(wash)
    colors.push(thread.r,thread.g,thread.b)
    uv.push(u*5,h*.48)
    if(i&&j){
     const n=start+j*(cols+1)+i,b=n-cols-1
     if(sign===1)index.push(b-1,n-1,b,b,n-1,n)
     else index.push(b-1,b,n-1,b,n,n-1)
    }
   }
  }
 }
 const drop=new T.BufferGeometry()
 drop.setAttribute('position',new T.Float32BufferAttribute(position,3))
 drop.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 drop.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 drop.setIndex(index);drop.computeVertexNormals()
 return drop
}

export function wings(scene:T.Scene,set:ReturnType<typeof workshop>,high:boolean){
 const {hall,box,gilt,place,plane,lit}=set
 const fabric=new T.Mesh(returns(high),upholstery(scene,high,true))
 fabric.name='IX · Quinte di velluto'
 hall.add(fabric)
 for(const sign of [-1,1]){
  box(0x492024,sign*10.86,11.44,-17.79,.335,.39,9.72)
  for(const height of [11.252,11.51])box(0xb17a3c,sign*10.683,height,-17.79,.065,.044,9.72,gilt)
  for(let i=0;i<3;i++){
   const z=-14.12-i*3.18
   // The footlights use the existing shared halo atlas.
   box(0x28141a,sign*10.712,1.253,z,.137,.103,.621)
   place(plane,lit,0xe05026,sign*10.631,1.541,z,1.36,2.38,1,-sign*PI/2)
  }
 }
}

export function canopyLight(set:ReturnType<typeof workshop>,high:boolean){
 // A single instanced, open volume for the suspended downlights. Fade at
 // grazing angles and before the heads so it never veils a close-up.
 const cone=new T.CylinderGeometry(.169,1.12,1,high?18:10,1,true)
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{density:{value:1}},
  vertexShader:`
   varying vec2 falloff;
   void main(){
    mat4 pose=modelViewMatrix*instanceMatrix;
    vec4 p=pose*vec4(position,1.);
    vec3 n=normalize(mat3(pose)*vec3(normal.x,0.,normal.z));
    falloff=vec2(uv.y,max(0.,dot(n,normalize(-p.xyz))));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 falloff;
   uniform float density;
   void main(){
    float h=falloff.x,edge=falloff.y;
    float glow=h*h*(.13+.87*h*h*h);
    gl_FragColor=vec4(1.,.763,.467,density*.184*glow*edge*edge);
   }`
 })
 function aim(x:number,y:number,z:number){
  const length=6.75,pitch=-.296
  set.place(cone,material,0xffffff,x,y-.5*length*cos(pitch),z-.5*length*sin(pitch),1,length,1,0,0,pitch)
 }
 function update(daylight:number,opening:number){
  material.uniforms.density.value=(1-.7*daylight)*(1-.86*opening)
 }
 return {aim,update}
}
