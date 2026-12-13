import {inks,type Ink,type Proof} from './foil'
import * as T from 'three'
import {edition} from './edition'
import {pressing3d} from './pressing3d'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Enamel lightbox and a kinetic stack of anodised hoops. The print never moves.
export function marquee(root:T.Group,t:Record<string,string>,lite:boolean,reduced:boolean){
 const enamel=(color:number)=>new T.MeshBasicMaterial({color,toneMapped:false})
 const casing=(width:number,height:number,depth:number,z:number,mat:T.Material)=>{
  const mesh=new T.Mesh(new RoundedBoxGeometry(width,height,depth,2,.014),mat)
  mesh.position.z=z
  root.add(mesh)
 }
 casing(.769,.413,.104,-.022,new T.MeshStandardMaterial({color:0x152220,roughness:.29,metalness:.64}))
 const rim=enamel(0x48ed9c)
 casing(.755,.399,.034,.027,rim)
 casing(.748,.392,.032,.035,enamel(0x081b14))
 const paper=document.createElement('canvas'),ctx=paper.getContext('2d')!
 paper.width=1536;paper.height=768
 const rtl=document.documentElement.dir==='rtl'
 function line(str:string,y:number,size:number,color:string,max:number){
  ctx.fillStyle=color;ctx.font='800 '+size+'px "Manrope Variable", Arial, sans-serif'
  const scale=Math.min(1,max/ctx.measureText(str).width)
  ctx.save();ctx.translate(rtl?80+max:80,y);ctx.scale(scale,Math.max(scale,.8))
  ctx.fillText(str,0,0);ctx.restore()
 }
 function paint(name:string,ink:Ink){
  const tone=inks[ink]
  rim.color.set(tone.edge)
  const wash=ctx.createRadialGradient(1275,388,10,1275,388,742)
  wash.addColorStop(0,name?tone.light:'#0bd976');wash.addColorStop(.24,name?tone.edge:'#028458')
  wash.addColorStop(.59,name?tone.wash:'#073727');wash.addColorStop(1,'#081b14')
  ctx.fillStyle=wash;ctx.fillRect(0,0,1536,768)
  ctx.direction=rtl?'rtl':'ltr';ctx.textAlign=rtl?'right':'left'
  if(name){
   line(t.badge.toUpperCase()+'   /   '+t.proof.toUpperCase(),78,47,tone.light,832)
   line(name,224,132,'#eefff2',832)
  }else{
   line(t.sponsor.toUpperCase(),91,70,tone.light,832)
   line(t.brand3d,243,125,'#eefff2',791)
  }
  ctx.direction='ltr';ctx.textAlign='left'
  ctx.fillStyle=tone.base;ctx.font='800 216px "Manrope Variable", Arial, sans-serif'
  ctx.fillText('€50K+',70,467,822)
  ctx.beginPath();ctx.roundRect(75,538,827,157,79);ctx.fillStyle=tone.base;ctx.fill()
  ctx.direction=rtl?'rtl':'ltr';ctx.textAlign=rtl?'right':'left'
  ctx.translate(48,0);line(t.pitch,648,94,'#092217',598);ctx.translate(-48,0)
  ctx.strokeStyle='#092217';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(781,650);ctx.lineTo(847,584)
  ctx.lineTo(779,584);ctx.moveTo(847,584);ctx.lineTo(847,651);ctx.stroke()
 }
 paint('','copper')
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:6
 // A glint follows the foil of the printed button only. No texture uploads per frame.
 const foil=new T.MeshBasicMaterial({map,toneMapped:false})
 const sweep={value:-1}
 if(!reduced)foil.onBeforeCompile=shader=>{
  shader.uniforms.sweep=sweep
  shader.fragmentShader='uniform float sweep;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 px=vMapUv*vec2(1536.,768.);
   vec2 rim=vec2(px.x-clamp(px.x,154.,823.),px.y-151.5);
   float band=1.-smoothstep(0.,95.,abs(px.x+.38*px.y-sweep));
   if(length(rim)<77.)diffuseColor.rgb*=1.+vec3(.69,.18,.51)*band;
  `)
 }
 const sign=new T.Mesh(new T.PlaneGeometry(.732,.366),foil)
 sign.position.z=.052;root.add(sign)
 // A small light inside the sculpture. The filaments catch a broad green key
 // and a narrow rim as they turn. No extra light or post-processing pass.
 const emerald=new T.ShaderMaterial({
  toneMapped:false,
  vertexShader:`
   varying vec3 axis;
   varying vec3 surface;
   varying vec3 tint;
   void main(){
    vec4 pos=vec4(position,1.);
    vec3 n=normal;
    tint=vec3(1.);
    #ifdef USE_INSTANCING
     pos=instanceMatrix*pos;
     n=mat3(instanceMatrix)*normal;
    #endif
    #ifdef USE_INSTANCING_COLOR
     tint=instanceColor;
    #endif
    axis=normalize(normalMatrix*n);
    vec4 eye=modelViewMatrix*pos;
    surface=-eye.xyz;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec3 axis;
   varying vec3 surface;
   varying vec3 tint;
   void main(){
    vec3 n=normalize(axis);
    vec3 v=normalize(surface);
    vec3 key=normalize(vec3(-.6,.81,.39));
    float diffuse=clamp(.5+.5*dot(key,n),0.,1.);
    float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
    float gleam=pow(max(0.,dot(n,normalize(key+v))),10.);
    #ifndef SOLAR_CORE
     vec3 metal=mix(vec3(.004,.34,.071),vec3(.31,1.,.57),diffuse)*tint;
     vec3 c=metal+vec3(.56,1.,.68)*(1.55*gleam+.62*edge);
    #else
     vec3 c=mix(vec3(.005,.64,.14),vec3(.33,1.,.53),diffuse*diffuse);
     c+=vec3(.52,1.,.69)*(edge+.5*gleam);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 const count=21,hoops=new T.InstancedMesh(new T.TorusGeometry(.098,.0049,lite?6:10,lite?48:80),emerald,count)
 const spool=new T.Object3D()
 // The emerald ribbon uncoils into a scalloped bezel around the record.
 // Keep one draw call. Reuse the same matrices during both resting poses.
 let lastOpening=-1
 function shape(open:number){
  if(open===lastOpening)return
  for(let i=0;i<count;i++){
   const u=i/(count-1)-.5
   const x=T.MathUtils.smoothstep(open,.23*(u+.5),.77+.23*(u+.5))
   const a=i*Math.PI*2/count
   const r=.052*x
   spool.position.set(Math.cos(a)*r,Math.sin(a)*r,.181*u*(1-x))
   spool.rotation.set(u*.95*(1-x),u*2.7*(1-x),u*3*(1-x)+a*x)
   spool.scale.setScalar(T.MathUtils.lerp(.91+.14*Math.cos(u*6.28),1.025,x))
   spool.updateMatrix()
   hoops.setMatrixAt(i,spool.matrix)
   if(lastOpening<0)hoops.setColorAt(i,new T.Color(i%4===0?0xf4fffa:0x63f9a7))
  }
  hoops.instanceMatrix.needsUpdate=true
  lastOpening=open
 }
 hoops.boundingSphere=new T.Sphere(new T.Vector3(),.235)
 hoops.position.set(.203,0,.159);root.add(hoops)
 const centre=emerald.clone();centre.defines={SOLAR_CORE:1}
 const sun=new T.Mesh(new T.SphereGeometry(.056,lite?20:36,lite?12:24),centre)
 hoops.add(sun)
 // Wall spill is a single transparent quad, excluded from pointer picking.
 const spill=document.createElement('canvas');spill.width=320;spill.height=220
 const s=spill.getContext('2d')!;s.shadowColor='#fff';s.shadowBlur=28;s.fillStyle='#fff'
 s.fillRect(57,55,206,110)
 const glow=new T.CanvasTexture(spill);glow.colorSpace=T.SRGBColorSpace
 const halo=new T.Mesh(new T.PlaneGeometry(1.19,.82),new T.MeshBasicMaterial({map:glow,color:0x0acf6b,transparent:true,opacity:.57,depthWrite:false,blending:T.AdditiveBlending}))
 halo.layers.set(1);halo.position.z=-.064;halo.raycast=()=>{};root.add(halo)
 const p=new T.Vector3()
 let pressing:ReturnType<typeof pressing3d>|undefined
 let clock=0,current:Proof|undefined
 function pose(){
  sweep.value=(clock%5.8)*780-150
  const {open,disc}=edition(clock,reduced,!!current?.name)
  if(hoops.visible){
   shape(open)
   const loose=1-open
   hoops.rotation.set((.35+.38*Math.sin(clock*.91))*loose,(.98+.43*Math.cos(clock*.8))*loose,-.62+clock*.34)
   hoops.position.y=.009*Math.sin(clock*1.1)*loose
   hoops.position.x=.203+.01*open
   hoops.position.z=.159-.072*open
   hoops.scale.setScalar(.655+.184*open)
   sun.visible=disc<.92
   sun.scale.setScalar(1-.99*disc)
  }
  if(disc>0&&!pressing){
   pressing=pressing3d(root,lite)
   pressing.print('CM','copper')
  }
  pressing?.pose(clock,disc,hoops.visible)
  halo.material.opacity=.56+.065*Math.sin(clock*1.42)+.08*open
 }
 pose()
 function animate(dt:number,c:T.Camera){
  if(reduced)return
  root.getWorldPosition(p).project(c)
  if(p.z<0||p.z>1||Math.abs(p.x)>1.65||Math.abs(p.y)>1.45)return
  clock+=dt;pose()
 }
 function print(proof?:Proof){
  if(proof?.name===current?.name&&proof?.ink===current?.ink&&proof?.cut===current?.cut)return
  current=proof
  const {name,ink}=proof??{name:'',ink:'copper'}
  paint(name,ink);map.needsUpdate=true
  halo.material.color.set(inks[ink].edge)
  hoops.visible=!name
  if(name)pressing??=pressing3d(root,lite)
  pressing?.print(name||'CM',ink,proof?.cut);pose()
 }
 return {animate,print,proof:()=>current}
}
