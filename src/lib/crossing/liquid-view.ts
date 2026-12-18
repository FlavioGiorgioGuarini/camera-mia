import * as T from 'three'

// Allocate the additional colour buffer only during a close-up or a vision.
export function liquidView(r:T.WebGLRenderer){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const size=new T.Vector2()
 let target:T.WebGLRenderTarget|undefined
 const material=new T.ShaderMaterial({
  uniforms:{
   lens:{value:new T.Vector3()},texel:{value:new T.Vector2()},depthMap:{value:null as T.Texture|null},
   tear:{value:0},image:{value:null as T.Texture|null},time:{value:0},gain:{value:0},warp:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D image;uniform float time,gain,warp,tear;
  uniform sampler2D depthMap;
  uniform vec3 lens;
  uniform vec2 texel;
  // The lens opens behind the speaker. Leave foreground fingers and the held item sharp.
  vec3 portrait(vec2 p,vec3 crisp){
   float z=texture2D(depthMap,p).x;
   float metres=lens.y*lens.z/(lens.z-z*(lens.z-lens.y));
   float farBlur=smoothstep(lens.x,lens.x+1.8,metres);
   if(farBlur<.01)return crisp;
   vec2 axis=vec2(1.,0.);
   vec3 sum=crisp;float weight=1.;
   for(int i=1;i<=12;i++){
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
    vec2 shift=axis*sqrt(float(i)/12.)*texel*farBlur;
    vec3 c=texture2D(image,p+shift).rgb;
    float w=1.+1.8*max(c.x,max(c.y,c.z));
    sum+=w*c;weight+=w;
   }
   return mix(crisp,sum/weight*.55,farBlur);
  }
  void main(){
   vec2 p=v+.023*warp*sin(v.yx*12.+time+2.6*cos(v.xy*8.+time*.56));
   vec2 e=.006*gain*vec2(sin(time),cos(time)*.41);
   if(tear>0.){
    float band=floor(v.y*57.)+floor(time*26.)*67.;
    float shear=fract(sin(band*9.472)*772.719)-.5;
    p.x+=tear*(.006*shear+.062*shear*step(.43,abs(shear)));
    e+=tear*vec2(.011+.031*shear,-.003);
   }
   vec3 c=vec3(texture2D(image,p+e).r,texture2D(image,p).g,texture2D(image,p-e).b);
   vec3 tint=.5+.5*cos(vec3(.1,2.1,4.2)+time+v.x*3.+v.y*4.);
   c=mix(c,c*(.83+tint)+.116*tint+.22*c.gbr,gain);
   if(tear>0.){
    float luma=dot(c,vec3(.2126,.7152,.0722));
    vec3 negative=vec3(.42,.52,.62)*exp(-6.*luma);
    float mask=1.-smoothstep(.10,.62,length((v-.5)*vec2(.99,.78)));
    c=mix(c,negative,.83*smoothstep(.71,.96,tear)*mask);
    c*=1.-tear*(.57*(1.-mask)+.073*cos(v.y*840.));
   }
   if(lens.x>0.)c=portrait(p,c);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`})
 const plane=new T.PlaneGeometry(2,2)
 const quad=new T.Mesh(plane,material);quad.frustumCulled=false;scene.add(quad)
 function clear(){target?.dispose();target=undefined;material.uniforms.image.value=null;material.uniforms.depthMap.value=null}
 return {
  render(s:T.Scene,c:T.PerspectiveCamera,k:number,time:number,reduced:boolean,focus=0,tear=0){
   if(reduced)tear=0
   if(k<=0&&focus<=0&&tear<=0){if(target)clear();r.render(s,c);return}
   r.getDrawingBufferSize(size)
   if(!target){
    target=new T.WebGLRenderTarget(size.x,size.y,{depthTexture:new T.DepthTexture(size.x,size.y)})
   }
   else target.setSize(size.x,size.y)
   const u=material.uniforms
   u.tear.value=tear
   u.time.value=reduced?.7:time*.75;u.warp.value=reduced?0:k;u.gain.value=k
   u.image.value=target.texture;u.depthMap.value=target.depthTexture
   u.lens.value.set(focus,c.near,c.far)
   u.texel.value.set(1/size.x,1/size.y).multiplyScalar(Math.min(9,size.y*.008))
   r.setRenderTarget(target);r.render(s,c);r.setRenderTarget(null);r.render(scene,camera)
  },
  dispose(){clear();material.dispose();plane.dispose()}
 }
}
