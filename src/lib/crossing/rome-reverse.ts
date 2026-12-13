import * as T from 'three'
import type {World} from './api'

// One wide rear camera for both convex mirrors. The crops overlap above
// the carriageway, while their outer edges show different pavements.
export function roadReverse(w:World,giant:T.Group,cockpit:T.Group){
 const width=w.high?512:288
 const plate=new T.WebGLRenderTarget(width,width*5/8,{generateMipmaps:false,minFilter:T.LinearFilter})
 const eye=new T.PerspectiveCamera(82,1.6,.24,1040)
 const hidden:T.Object3D[]=[]
 const clock={value:0},texture={value:plate.texture},ready={value:0}
 const bank={value:0},narrow={value:1}
 let valid=false,last=-1,delay=.045,previous=0
 function align(p:T.Vector3,angle:number,lean:number,t:number){
  eye.position.copy(p);eye.position.y=1.42
  eye.rotation.set(.395,angle+Math.PI,w.reduced?0:-lean*.16,'YXZ')
  eye.updateMatrixWorld()
  if(!w.reduced)clock.value=t
  bank.value=lean
  narrow.value=T.MathUtils.clamp(w.camera.aspect,.46,1)
  if(!cockpit.visible){valid=false;ready.value=0}
 }
 function draw(r:T.WebGLRenderer,t:number,delta:number){
  if(!w.driving||!cockpit.visible||!cockpit.parent?.visible){valid=false;return false}
  // Update immediately after a view switch or a sharp bend. Avoid a full
  // second urban render every frame, especially when thermally limited.
  const slow=delta>.028,hd=eye.rotation.y
  delay=T.MathUtils.lerp(delay,slow?.091:w.high?.039:.059,slow?.35:.072)
  if(valid&&t>=last&&t-last<delay&&Math.cos(hd-previous)>.99)return false
  const back=r.getRenderTarget(),visible=giant.visible
  for(const child of w.camera.children){
   if(child.visible&&!(child instanceof T.Light)){
    hidden.push(child);child.visible=false
   }
  }
  giant.visible=true
  try{
   r.setRenderTarget(plate);r.render(w.scene,eye)
   previous=hd;valid=true;last=t;ready.value=1
   return true
  }finally{
   giant.visible=visible
   for(const node of hidden)node.visible=true
   hidden.length=0
   r.setRenderTarget(back)
  }
 }
 function pane(root:T.Group,side:number){
  // Rounded trapezoid, with a folded rim. Local +X is the outer end of
  // either glass. Reverse the UV sampling, not the actual traffic.
  const outline=new T.Shape()
  outline.moveTo(-1,-.38)
  outline.quadraticCurveTo(-1,-.7,-.81,-.8)
  outline.bezierCurveTo(-.53,-.94,.39,-.97,.66,-.81)
  outline.quadraticCurveTo(.89,-.68,.98,.47)
  outline.quadraticCurveTo(1.02,.92,.78,.96)
  outline.bezierCurveTo(.29,1.02,-.58,.69,-.88,.18)
  outline.quadraticCurveTo(-1,0,-1,-.38)
  const pod=new T.Group()
  pod.position.set(side*.324,-.135,-.737)
  pod.scale.set(side*.119,.062,.032)
  root.add(pod)
  const frame=new T.ExtrudeGeometry(outline,{depth:.53,bevelThickness:.14,bevelSize:.069,bevelSegments:2,curveSegments:6})
  frame.translate(0,0,-.7)
  const paint=new T.MeshBasicMaterial({color:0x101521,fog:false})
  pod.add(new T.Mesh(frame,paint))
  const face=new T.ShapeGeometry(outline,10)
  const film=new T.ShaderMaterial({
   uniforms:{clock,plate:texture,ready,bank,narrow,side:{value:side}},toneMapped:false,
   vertexShader:`
    varying vec2 local;
    void main(){
     local=position.xy;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 local;
    uniform sampler2D plate;
    uniform float clock,bank,narrow,ready,side;
    float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    void main(){
      vec2 p=local;
      // The optical axis sits slightly towards the inner edge. Both
      // glasses keep the skyline and the moving rib cage within the bevel.
      vec2 axis=vec2(p.x*side,p.y);
      float r=dot(axis,axis);
      vec2 film=axis*vec2(.21+.125*narrow,.393)*(1.+.139*r);
      vec2 uv=vec2(.5-.067*side-bank*.045,.531)+vec2(-film.x,film.y);
      vec2 cell=p*vec2(12.,7.);
      float seed=hash(floor(cell));
      cell=fract(cell)-.5+.19*sin(vec2(31.,14.)*seed+clock*.79);
      float wet=(1.-smoothstep(.085,.17,length(cell)))*step(.81,seed);
      vec3 raw=texture2D(plate,clamp(uv+cell*wet*.124,.002,.998)).rgb;
      vec3 col=mix(vec3(.052,.085,.136),raw*vec3(1.09,1.25,1.47),ready);
      col=col/(.76+.18*col);
      col+=vec3(.019,.032,.054)*(.56+p.y*.46);
      col*=1.-.32*smoothstep(.55,1.33,r);
      col+=vec3(.4,.55,.69)*wet*smoothstep(-.01,.14,-cell.y);
      col+=vec3(.08,.091,.11)*smoothstep(.69,.95,p.y);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  })
  const glass=new T.Mesh(face,film)
  glass.position.z=.006;pod.add(glass)
  const points=outline.getPoints(8).map(pt=>new T.Vector3(pt.x,pt.y,.018))
  const rim=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),64,.024,5,true)
  const metal=new T.MeshBasicMaterial({color:0x8c939a,fog:false})
  pod.add(new T.Mesh(rim,metal))
  return pod
 }
 return {align,draw,pane,eye,plate,dispose:()=>plate.dispose()}
}
