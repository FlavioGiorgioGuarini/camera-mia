import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './catalog'
import * as T from 'three'
import {classicModel,screenH,screenW,screenY} from './classic-model'

declare global {
 interface Window {cmClassic?:Map<string,Promise<ArrayBuffer|null>>}
}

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
 const material=tube(),{scene,casework,keyboard}=classicModel(material),cam=new T.PerspectiveCamera(20,1,1,12000)
 const projected=new T.Vector3(),start=performance.now()
 const welcome=visit.querySelector<HTMLElement>('#macWelcome')!
 let frame=0,ended=false,modelsSettled=false,firstPaint:number|undefined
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
  delete visit.dataset.classicPending
  glass.removeAttribute('style')
  welcome.removeAttribute('style')
  free(scene)
  release()
 }
 function free(root:T.Object3D){
  const resources=new Set<{dispose:()=>void}>()
  root.traverse(node=>{
   if(!(node instanceof T.Mesh))return
   if(node instanceof T.InstancedMesh)resources.add(node)
   resources.add(node.geometry)
   for(const m of [node.material].flat()){
    for(const tex of Object.values(m))if(tex instanceof T.Texture)resources.add(tex)
    resources.add(m)
   }
  })
  for(const item of resources){
   if(item instanceof T.Texture)item.image?.close?.()
   item.dispose()
  }
 }
 // The curved tube and boot overlay stay live even if either GLB fails.
 const loader=new GLTFLoader()
 async function upgrade(name:string,original:T.Group){
   const initial=window.cmClassic?.get(name)
   window.cmClassic?.delete(name)
   const bytes=await initial
   if(ended||!original.parent)return
   // A failed early transfer leaves just this part in its procedural form.
   if(initial&&!bytes)return
   const path=base+'entry/'
   const {scene:model}=await (bytes?loader.parseAsync(bytes,path):loader.loadAsync(path+name+'.glb'))
   if(ended||!original.parent){free(model);return}
   model.traverse(part=>{
    if(!(part instanceof T.Mesh))return
    const m=part.material as T.MeshStandardMaterial
    if(m.map)m.map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
    if(name!=='classic')return
    // Keep the photographic paint and the fine wear intact. Shade the
    // overhang, side roll and foot in local millimetres, independent of UVs.
    m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 casing;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n casing=position;')
     shader.fragmentShader='varying vec3 casing;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float y=casing.y;
      float plinth=1.-smoothstep(48.,52.,y);
      float shade=.56+.34*smoothstep(0.,13.,y)-.54*smoothstep(23.,49.,y);
      float seam=1.-smoothstep(.15,.95,abs(y-6.));
      float side=smoothstep(119.,124.,abs(casing.x));
      float key=.97+.22*(y/340.-.5)-.14*casing.x/124.;
      diffuseColor.rgb*=key*(1.-side*.23)*mix(1.,shade-.32*seam,plinth);
      vec2 uv=abs(casing.xy-vec2(0.,228.))-vec2(94.,69.);
      totalEmissiveRadiance+=vec3(.001,.036,.012)*exp(-length(max(uv,0.))*.19);
     `)
    }
   })
   original.parent.add(model)
   original.removeFromParent()
   free(original)
   invalidate()
 }
 // Failed requests leave their independently generated parts mounted.
 visit.dataset.classicPending=''
 void Promise.allSettled([upgrade('classic',casework),upgrade('keyboard',keyboard)]).then(()=>{
  if(ended)return
  modelsSettled=true
  invalidate()
 })
 function paint(now:number,live:boolean){
  if(ended)return
  const w=innerWidth,h=innerHeight,unit=Math.min(w,1.16*h)/740
  const dive=visit.dataset.dive
  // Keep the still of the imported pair while the decoder finishes. A
  // stalled download can delay the live view only briefly.
  if(!modelsSettled&&!dive&&now-start<2000)return
  firstPaint??=now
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
  const approach=reduced?0:smooth((now-firstPaint)/1600)
  settled=reduced||approach===1
  const focus=smooth(flight/.83),pull=smooth(flight*1.14)
  const z0=1260/(1+approach*.028)
  const finish=unit*1260*Math.min(screenW/w,screenH/h)*.816-11
  const z=T.MathUtils.lerp(z0,finish,pull)
  const cy=T.MathUtils.lerp(354,screenY,focus+(1-focus)*approach*.045)
  const centre=T.MathUtils.lerp(114,screenY,focus+(1-focus)*approach*.08)
  const cx=(reduced?0:128-112*approach)*(1-focus)
  const focal=1260*unit
  cam.position.set(cx,cy,z)
  cam.fov=2*Math.atan(h/(2*focal))*180/Math.PI;cam.aspect=w/h
  cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=-2*cx*focal/(w*z)
  cam.projectionMatrix.elements[9]=2*(centre-cy)*focal/(h*z)
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  cam.updateMatrixWorld()
  // The live stage covers the canvas. Project the tube into that same
  // viewport, independently of the framing of the initial photograph.
  projected.set(0,screenY,-9).project(cam)
  const scale=focal/(z+9)
  glass.style.left=(1+projected.x)*50+'%'
  glass.style.top=(1-projected.y)*50+'%'
  glass.style.width=100*screenW*unit/w+'%'
  glass.style.height=100*screenH*unit/h+'%'
  glass.style.transform='translate(-50%,-50%) scale('+scale/unit+')'
  glass.style.opacity=String(1-smooth((flight-.33)/.14))
  if(dive){
   // The welcome pane and its desktop pattern grow inside the same tube.
   const fit=Math.min(1,.93*scale*Math.min(screenW/w,screenH/h))
   welcome.style.transform=fit<1?'translate('+projected.x*50+'%,'+(-projected.y*50)+'%) scale('+fit+')':'none'
  }
  r.render(scene,cam)
  if(!visit.hasAttribute('data-classic'))visit.dataset.classic=''
  if(modelsSettled&&visit.hasAttribute('data-classic-pending')){
   delete visit.dataset.classicPending
   visit.dispatchEvent(new Event('classic-painted'))
  }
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
