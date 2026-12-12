import * as T from 'three'

// Allocate the additional colour buffer only during the optional prism encounter.
export function liquidView(r:T.WebGLRenderer){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const size=new T.Vector2()
 let target:T.WebGLRenderTarget|undefined
 const material=new T.ShaderMaterial({
  uniforms:{image:{value:null as T.Texture|null},time:{value:0},gain:{value:0},warp:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D image;uniform float time,gain,warp;
  void main(){
   vec2 p=v+.023*warp*sin(v.yx*12.+time+2.6*cos(v.xy*8.+time*.56));
   vec2 e=.006*gain*vec2(sin(time),cos(time)*.41);
   vec3 c=vec3(texture2D(image,p+e).r,texture2D(image,p).g,texture2D(image,p-e).b);
   vec3 tint=.5+.5*cos(vec3(.1,2.1,4.2)+time+v.x*3.+v.y*4.);
   c=mix(c,c*(.83+tint)+.116*tint+.22*c.gbr,gain);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`})
 const plane=new T.PlaneGeometry(2,2)
 const quad=new T.Mesh(plane,material);quad.frustumCulled=false;scene.add(quad)
 function clear(){target?.dispose();target=undefined;material.uniforms.image.value=null}
 return {
  render(s:T.Scene,c:T.Camera,k:number,time:number,reduced:boolean){
   if(k<=0){if(target)clear();r.render(s,c);return}
   r.getDrawingBufferSize(size)
   if(!target)target=new T.WebGLRenderTarget(size.x,size.y)
   else target.setSize(size.x,size.y)
   const u=material.uniforms
   u.time.value=reduced?.7:time*.75;u.warp.value=reduced?0:k;u.gain.value=k
   u.image.value=target.texture
   r.setRenderTarget(target);r.render(s,c);r.setRenderTarget(null);r.render(scene,camera)
  },
  dispose(){clear();material.dispose();plane.dispose()}
 }
}
