import * as T from 'three'

// Both the rubber edges and the swept arcs use metres on the same curved pane.
// There is no full-screen pass or scene copy for the water.
const pivots=[-.626,.064]
const span=1.497,home=.054
const turn=2*Math.PI
const period=2.84
export function windscreen(body:T.Group,high:boolean){
 const rig=new T.Group()
 rig.name='Rain / twin sweep';body.add(rig)
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{clock:{value:0},swing:{value:home},motion:{value:1},glimmer:{value:0}},
  vertexShader:`
    varying vec2 pane;
    void main(){
      pane=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 pane;
    uniform float clock,swing,motion,glimmer;
    vec3 hash(vec2 p){
      vec3 h=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
      h+=dot(h,h.yzx+19.19);
      return fract((h.xxy+h.yzz)*h.zyx);
    }
    float track(vec2 p){
      float a=atan(p.y,p.x);
      float r=length(p);
      float activeArc=smoothstep(.058,.093,a)*(1.-smoothstep(1.54,1.56,a))
        *smoothstep(.085,.12,r)*(1.-smoothstep(.701,.717,r));
      float passing=step(a,swing);
      float wet=1.-smoothstep(.0,1.33,mod(clock,2.84)-1.4);
      wet*=smoothstep(.66,1.42,mod(clock,2.84));
      return activeArc*max(passing,wet)*motion;
    }
    vec2 drops(vec2 p,float scale,float density,float wipe){
      vec2 uv=p*scale;
      vec3 rnd=hash(floor(uv));
      vec2 q=fract(uv)-.5-(rnd.xy-.5)*.49;
      float life=fract(clock*(.26+.48*rnd.x)+rnd.y);
      q.y+=.21*(life*life-.43)*motion;
      q.y*=.67+.26*rnd.y;
      float rad=.044+.138*rnd.x*rnd.x;
      float d=length(q)/rad;
      float edge=clamp(fwidth(d),.1,1.4);
      float glow=1.-smoothstep(.03,.46+edge,length(q/rad-vec2(-.32,.35)));
      float dark=smoothstep(.32,.93,d)*(1.-smoothstep(1.-edge,1.+edge,d));
      float alive=smoothstep(.01,.16,life)*(1.-smoothstep(.83,1.,life));
      return vec2(glow,dark)*alive*step(rnd.z,density*(1.-wipe*.975));
    }
    void main(){
      vec2 p=pane-vec2(0.,.019);
      float wipe=max(track(p-vec2(-.626,0.)),track(p-vec2(.064,0.)));
      float rim=smoothstep(.39,.8,abs(p.x))+smoothstep(.65,.94,p.y);
      vec2 shine=drops(p,23.,.28+.28*rim,wipe);
      ${high?`shine+=drops(p+2.7,44.,.19+.23*rim,wipe)*.57;`:``}
      float a=shine.x*(.51+.27*glimmer)+shine.y*.23;
      float haze=(.017+.051*rim)*(1.-wipe);
      vec3 hue=mix(vec3(.013,.027,.039),vec3(.76,.87,.96),shine.x/(shine.x+shine.y*.46+.001));
      gl_FragColor=vec4(hue,clamp(a+haze,0.,.77));
      #include <colorspace_fragment>
    }`
 })
 const surface=(x:number,y:number,d:number,out:T.Vector3)=>{
  const t=y/.94,u=x/(.84-.164*t)
  return out.set(x,.905+.568*t+.017*(1-u*u)+d*.79,-1.159+.74*t-.055*(1-u*u)-d*.61)
 }
 const v=new T.Vector3()
 const pane=new T.PlaneGeometry(1,1,24,7),flat=pane.attributes.position
 for(let i=0;i<flat.count;i++){
  const t=.5+flat.getY(i),x=flat.getX(i)*(1.648-.332*t)
  surface(x,t*.94,.001,v)
  flat.setXYZ(i,v.x,v.y,v.z);pane.attributes.uv.setXY(i,x,t*.94)
 }
 const beads=new T.Mesh(pane,glass)
 beads.renderOrder=2;rig.add(beads)
 // Articulated arms with a flexible rubber strip and a narrow steel spine.
 const coords:number[]=[],colors:number[]=[],indices:number[]=[]
 function strip(origin:number,start:number,end:number,center:number,width:number,depth:number,hex:number){
  const rgb=new T.Color(hex)
  for(let i=0;i<=12;i++){
   const k=coords.length/4
   for(const side of [-1,1]){
    coords.push(origin,start+(end-start)*i/12,center+side*width*.5,depth)
    colors.push(rgb.r,rgb.g,rgb.b)
   }
   if(i)indices.push(k-2,k-1,k,k-1,k+1,k)
  }
 }
 for(const x of pivots){
  strip(x,.006,.42,.009,.012,.017,0x29343b)
  strip(x,.025,.415,.012,.003,.018,0xa8acad)
  strip(x,.08,.712,0,.014,.006,0x0b1216)
  strip(x,.091,.698,.005,.0028,.01,0x607382)
 }
 const geo=new T.BufferGeometry(),pts=new T.BufferAttribute(new Float32Array(coords.length/4*3),3)
 geo.setAttribute('position',pts);geo.setIndex(indices)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,1.14,-.94),1.1)
 rig.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 function update(time:number,z:number,reduced:boolean){
  const elapsed=reduced?0:time
  const p=Math.min(1,elapsed%period/1.4)
  const angle=home+span*(.5-.5*Math.cos(p*turn))
  const s=Math.sin(angle),c=Math.cos(angle)
  for(let i=0;i<pts.count;i++){
   const k=4*i,r=coords[k+1],h=coords[k+2]
   surface(coords[k]+r*c-h*s,.019+r*s+h*c,coords[k+3],v)
   pts.setXYZ(i,v.x,v.y,v.z)
  }
  pts.needsUpdate=true
  glass.uniforms.clock.value=reduced?.52:elapsed
  glass.uniforms.motion.value=Number(!reduced)
  glass.uniforms.swing.value=angle
  glass.uniforms.glimmer.value=reduced?.25:(.5+.5*Math.cos(z*Math.PI*.1))**3
 }
 update(0,0,false)
 return {rig,update}
}
