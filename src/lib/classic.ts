import * as T from 'three'
import {classicModel,screenH,screenW,screenY} from './classic-model'

// A single curved phosphor surface shares the studio renderer. It wakes
// from deep green to the pale graphite of the desktop.
function tube(){
 return new T.ShaderMaterial({
  uniforms:{reveal:{value:0}},
  vertexShader:`varying vec2 coord;
   varying vec3 eyeRay,glassNormal;
   void main(){
    coord=uv;
    vec4 point=modelViewMatrix*vec4(position,1.);
    eyeRay=-point.xyz;
    glassNormal=normalMatrix*normal;
    gl_Position=projectionMatrix*point;
   }`,
  fragmentShader:`varying vec2 coord;
   varying vec3 eyeRay,glassNormal;
   uniform float reveal;
   void main(){
    vec2 p=coord*2.-1.;
    float edge=dot(p*p,p*p);
    // Two studio lights reflected in the curved glass. The highlights
    // follow the viewing ray as the camera moves, with no animated noise.
    vec3 bounce=reflect(-normalize(eyeRay),normalize(glassNormal));
    float arc=bounce.y-.42*bounce.x*bounce.x;
    float panel=1.-smoothstep(.04,.275,abs(bounce.x+.043));
    float wash=smoothstep(.058,.222,arc);
    float line=1.-smoothstep(.003,.022,abs(arc-.197));
    float side=1.-smoothstep(.006,.057,abs(bounce.x+.275+.31*bounce.y*bounce.y));
    float rim=smoothstep(.84,1.,max(abs(p.x),abs(p.y)));
    vec3 glass=vec3(.008,.021,.029)+vec3(.011,.078,.048)*exp(-dot(p,p));
    glass+=vec3(.116,.155,.196)*panel*wash;
    glass+=vec3(.139,.159,.178)*panel*line*smoothstep(.80,.89,p.y);
    glass+=vec3(.064,.091,.101)*side*smoothstep(-.395,.12,bounce.y);
    glass+=vec3(.012,.026,.031)*smoothstep(.85,1.05,edge);
    glass*=1.-.52*rim;
    float grain=step(.5,fract((floor(gl_FragCoord.x/2.)+floor(gl_FragCoord.y/2.))*.5));
    vec3 image=mix(vec3(.38,.41,.38),vec3(.76,.78,.74),grain);
    // Wires are bonded to the display. Fade raster lines below Nyquist.
    float raster=coord.y*342.;
    float lines=sin(raster*6.283185)*.062*(1.-smoothstep(.24,.52,fwidth(raster)));
    vec3 light=mix(glass,image,smoothstep(.42,.64,reveal));
    float power=1.-smoothstep(.45,.94,reveal);
    gl_FragColor=vec4(light*(1.+(lines-.155*min(edge,1.))*power),1.);
   }`
 })
}
export function classic(r:T.WebGLRenderer,visit:HTMLDialogElement,reduced:boolean,release:()=>void){
 const glass=visit.querySelector<HTMLElement>('.bootGlass')!
 const material=tube(),scene=classicModel(material),cam=new T.PerspectiveCamera(20,1,1,12000)
 const projected=new T.Vector3(),start=performance.now()
 const welcome=visit.querySelector<HTMLElement>('#macWelcome')!
 let frame=0,ended=false
 let lastWidth=0,lastHeight=0,settled=false
 const invalidate=()=>{settled=false}
 r.domElement.addEventListener('webglcontextrestored',invalidate)
 window.addEventListener('resize',invalidate)
 document.addEventListener('visibilitychange',invalidate)
 const smooth=(x:number)=>T.MathUtils.smootherstep(x,0,1)
 function dispose(){
  if(ended)return
  ended=true
  cancelAnimationFrame(frame)
  r.domElement.removeEventListener('webglcontextrestored',invalidate)
  window.removeEventListener('resize',invalidate)
  document.removeEventListener('visibilitychange',invalidate)
  visit.removeEventListener('classic-release',dispose)
  delete visit.dataset.classic
  glass.removeAttribute('style')
  welcome.removeAttribute('style')
  const resources=new Set<{dispose:()=>void}>()
  scene.traverse(node=>{
   if(!(node instanceof T.Mesh))return
   if(node instanceof T.InstancedMesh)resources.add(node)
   resources.add(node.geometry)
   for(const m of [node.material].flat()){if(m.map)resources.add(m.map);resources.add(m)}
  })
  for(const item of resources)item.dispose()
  release()
 }
 function paint(now:number,live:boolean){
  if(ended)return
  const w=innerWidth,h=innerHeight,unit=Math.min(w,1.16*h)/740
  const dive=visit.dataset.dive
  if(!dive&&settled&&w===lastWidth&&h===lastHeight&&(!live||visit.hasAttribute('data-ready')))return
  lastWidth=w;lastHeight=h
  const flight=dive?Math.max(0,(now-Number(dive))/1720):0
  if(flight>=1){
   visit.dispatchEvent(new Event('classic-end'))
   return
  }
  if(!live){
   const ratio=Math.min(devicePixelRatio,2,Math.max(1,Math.sqrt(2200000/(w*h))))
   if(r.getPixelRatio()!==ratio||r.domElement.width!==Math.floor(w*ratio)||r.domElement.height!==Math.floor(h*ratio)){
    r.setPixelRatio(ratio);r.setSize(w,h,false)
   }
  }
  r.setRenderTarget(null)
  welcome.style.opacity=String(smooth((flight-.57)/.19))
  material.uniforms.reveal.value=flight
  // Off-axis lens shift keeps the verticals straight. A portrait display
  // travels farther to get the same full-bleed final field of view.
  const approach=reduced?0:smooth((now-start)/1600)
  settled=reduced||approach===1
  const focus=smooth(flight/.83),pull=smooth(flight*1.14)
  const z0=1260/(1+approach*.028)
  const finish=unit*1260*Math.min(screenW/w,screenH/h)*.816-11
  const z=T.MathUtils.lerp(z0,finish,pull)
  const cy=T.MathUtils.lerp(354,screenY,focus+(1-focus)*approach*.045)
  const centre=T.MathUtils.lerp(114,screenY,focus+(1-focus)*approach*.08)
  const cx=16*approach*(1-focus)
  const focal=1260*unit
  cam.position.set(cx,cy,z)
  cam.fov=2*Math.atan(h/(2*focal))*180/Math.PI;cam.aspect=w/h
  cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=-2*cx*focal/(w*z)
  cam.projectionMatrix.elements[9]=2*(centre-cy)*focal/(h*z)
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  cam.updateMatrixWorld()
  projected.set(0,screenY,-9).project(cam)
  glass.style.left=50+projected.x*w/(2*unit*740)*100+'%'
  glass.style.top=50-projected.y*h/(2*unit*516)*100+'%'
  glass.style.transform='translate(-50%,-50%) scale('+1269/(z+9)+')'
  glass.style.opacity=String(1-smooth((flight-.33)/.14))
  r.render(scene,cam)
  if(!visit.hasAttribute('data-classic'))visit.dataset.classic=''
 }
 function waiting(now:number){
  try{paint(now,false)}catch{dispose();return}
  if(!ended)frame=requestAnimationFrame(waiting)
 }
 visit.addEventListener('classic-release',dispose,{once:true})
 waiting(start)
 if(ended)return
 return (now:number)=>{
  cancelAnimationFrame(frame)
  try{paint(now,true)}catch{
   dispose()
   if(visit.dataset.dive)visit.dispatchEvent(new Event('classic-end'))
  }
 }
}
