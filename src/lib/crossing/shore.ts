import * as T from 'three'

// The effect lives on the forest camera. No scene capture or extra render
// target. Drive it from game time so pausing also freezes the water.
export function shore(camera:T.PerspectiveCamera){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,depthTest:false,
  uniforms:{time:{value:0},aspect:{value:1}},
  vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}`,
  fragmentShader:`varying vec2 p;
   uniform float time,aspect;
   float hash(float n){return fract(sin(n*16.72)*2939.29);}
   void main(){
    float fade=1.-smoothstep(.85,2.52,time);
    float open=smoothstep(.02,1.14,time);
    float height=1.62*open-.24*(smoothstep(.53,.71,time)-smoothstep(.71,.95,time));
    float lid=smoothstep(-.13,.14,abs(p.y+.06-.044*p.x)+.31*p.x*p.x+.16-height);
    vec2 uv=vec2(p.x*aspect,p.y);
    float id=floor(uv.x*6.);
    float seed=hash(id);
    vec2 d=vec2(fract(uv.x*6.)-.3-.4*seed,uv.y-.89+hash(id+3.)+time*time*(.1+.19*seed));
    d.x+=.085*sin(d.y*11.);
    d*=vec2(4.,9.)/(.35+.68*hash(id-4.));
    float edge=length(d);
    float wet=exp(-abs(edge-.72)*8.)*(.44-.28*d.y);
    vec3 cyan=vec3(.44,.67,.76);
    gl_FragColor=vec4(mix(cyan,vec3(.002,.011,.014),lid),clamp(lid+.15*fade+wet*.38,0.,1.)*fade);
    #include <colorspace_fragment>
   }`
 })
 const film=new T.Mesh(new T.PlaneGeometry(2,2),material)
 film.renderOrder=2000;film.frustumCulled=false;camera.add(film)
 let rise=0
 return (time:number,reduced:boolean,moving=false,dt=0)=>{
  // Hold a low sightline long enough to recognise the lamp. Early movement
  // shortens the rise but never steals control of yaw or walk speed.
  rise=Math.max(time,rise+(moving||rise>time?dt*4:0))
  if(rise>3.32||reduced){
   film.removeFromParent();film.geometry.dispose();material.dispose()
   return false
  }
  material.uniforms.time.value=time
  material.uniforms.aspect.value=camera.aspect
  const lift=1-T.MathUtils.smoothstep(rise,1.18,3.32)
  camera.position.y-=lift*1.14
  camera.rotateX(-lift*.22);camera.rotateZ(lift*.12)
  return true
 }
}
