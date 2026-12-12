import * as T from 'three'
import {vec,TAU,ceramic,seed,group,mesh,halo} from './forest-land'

// Original procedural model. Cloud turbulence, coast displacement, night lights and a scattering rim.
const vert=`
varying vec3 point, norm, eye;
void main(){
  point=normalize(position);
  norm=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  eye=-p.xyz;
  gl_Position=projectionMatrix*p;
}`
const turbulence=`
float hash(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
  vec3 c=floor(p),u=fract(p);u*=u*(3.-2.*u);
  return mix(mix(mix(hash(c),hash(c+vec3(1,0,0)),u.x),mix(hash(c+vec3(0,1,0)),hash(c+vec3(1,1,0)),u.x),u.y),
  mix(mix(hash(c+vec3(0,0,1)),hash(c+vec3(1,0,1)),u.x),mix(hash(c+vec3(0,1,1)),hash(c+vec3(1)),u.x),u.y),u.z);
}
float fractal(vec3 p){
  return .49*noise(p)+.25*noise(p*2.35)+.14*noise(p*4.82)+.08*noise(p*11.1)+.04*noise(p*31.7);
}
`
const magma=`
varying vec2 coord;
uniform float time;
${turbulence}
void main(){
  vec2 p=coord*2.-1.;
  float r=length(p);
  float ca=cos(r*.96+time*.17),sa=sin(r*.96+time*.17);
  p=mat2(ca,sa,-sa,ca)*p;
  vec3 v=vec3(p*3.1,time*.24);
  vec2 drift=vec2(fractal(v),fractal(v+vec3(3.2,9.,17.)));
  float heat=fractal(v*2.7+vec3(drift*4.,time*.33));
  float stratum=r+.12*heat+.13*drift.x;
  float turbulence2=noise(v*24.+vec3(drift*11.,.1));
  float seam=abs(.44-fractal(v*3.+vec3(heat*4.,drift)));
  float mantle=pow(max(0.,1.16-stratum),2.);
  float activeLine=exp(-19.*seam);
  vec3 color=mix(vec3(.045,.004,.002),vec3(.69,.049,.004),heat);
  color+=vec3(.98,.31,.05)*activeLine*heat;
  color+=vec3(1.,.51,.11)*mantle*1.7;
  color+=vec3(.35,.39,.43)*(1.-smoothstep(.26,.64,stratum));
  color*=mix(.48,1.3,turbulence2);
  color=mix(color,vec3(.039,.015,.009)*turbulence2,smoothstep(.88,1.14,stratum));
  color+=vec3(.7,.19,.014)*activeLine*smoothstep(.65,.94,stratum);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}
`
const frag=`
varying vec3 point, norm, eye;
uniform float time;
uniform float fissure;
${turbulence}
float plate(vec3 p,vec3 center,vec3 rad){
  return 1.-length((p-center)/rad);
}
void main(){
  vec3 n=normalize(norm),v=normalize(eye),p=normalize(point);
  float ca=cos(time*.28),sa=sin(time*.28);
  p.xz=mat2(ca,sa,-sa,ca)*p.xz;
  float noise1=fractal(p*11.),h=noise1-.48;
  float land=plate(p,vec3(-.2,.22,.91),vec3(.48,.43,.49));
  land=max(land,plate(p,vec3(-.02,-.16,.93),vec3(.26,.45,.34)));
  land=max(land,plate(p,vec3(.44,.67,.47),vec3(.85,.34,.8)));
  land=max(land,plate(p,vec3(.63,.39,.62),vec3(.47,.32,.55)));
  land=max(land,plate(p,vec3(.71,.2,.54),vec3(.14,.28,.26)));
  land=max(land,plate(p,vec3(-.83,.56,-.11),vec3(.37,.37,.45)));
  land=max(land,plate(p,vec3(-.88,-.14,.35),vec3(.26,.51,.22)));
  land=max(land,plate(p,vec3(.56,-.4,-.64),vec3(.35,.25,.35)));
  float edges=land+h*1.45;
  float ground=smoothstep(-.02,.022,edges);
  vec3 earth=mix(vec3(.026,.11,.067),vec3(.46,.29,.13),smoothstep(.2,.7,p.y+h)*(1.-smoothstep(.31,.85,p.y)));
  earth*=.67+noise1;
  vec3 surface=mix(vec3(.006,.041,.086)+vec3(.01,.08,.096)*exp(-abs(edges)*6.),earth,ground);
  surface=mix(surface,vec3(.78,.89,.92),smoothstep(.83,.94,abs(p.y)+.27*h));
  float cloud=smoothstep(.48,.75,fractal(p*6.+vec3(h*.71,time*.022,.06))* .93+abs(p.y)*.055);
  surface=mix(surface,vec3(.91,.97,.99),cloud*.91);
  vec3 sun=normalize(vec3(-.72,.44,.28));
  float d=dot(sun,n),rim=pow(1.-max(0.,dot(n,v)),4.);
  vec3 color=surface*(.058+max(0.,d)*1.6)+rim*vec3(.11,.41,.76)*(.39+max(0.,d));
  color+=vec3(.84,.65,.31)*smoothstep(.962,.999,hash(floor(p*251.)))*ground*(1.-cloud)*(1.-smoothstep(-.14,.1,d));
  color+=vec3(.63,.81,1.)*pow(max(0.,dot(reflect(-sun,n),v)),55.)*(1.-cloud)*(1.-ground);
  float fault=abs(point.x+.1*h);
  color+=vec3(1.,.112,.022)*exp(-fault*66.)*fissure;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
export function collapse(outer:T.Group,road:T.Group,glow:T.Texture){
  const rand=seed(783)
  const ground=group(road,0,.08,-145)
  const crack=new T.MeshBasicMaterial({color:0xff6327})
  const opening=mesh(ground,new T.PlaneGeometry(19,16),crack)
  opening.rotation.x=-Math.PI*.5
  const slabs:T.Mesh[]=[]
  const plate=new T.BoxGeometry(1,.23,2),grey=ceramic(0x545450)
  for(let i=-9;i<=9;i++)for(let j=0;j<8;j++){
    const obj=mesh(ground,plate,grey,i,.14,j*2-7)
    obj.userData={off:rand()*.32,x:i,dir:Math.sign(i)+(i===0?rand()-.5:0)}
    slabs.push(obj)
  }
  ground.visible=false
  const space=group(outer),globe=group(space)
  space.visible=false
  globe.rotation.z=.21
  const stars=new Float32Array(5300*3)
  for(let i=0;i<stars.length;i++)stars[i]=(rand()-.5)*318
  space.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(stars,3)),new T.PointsMaterial({color:0xb6cbd8,size:.19,fog:false})))
  const uniforms={time:{value:0},fissure:{value:0}}
  const crust=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms})
  const fire=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,fragmentShader:magma,
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  })
  const edge=new T.IcosahedronGeometry(1,0)
  const lava=new T.MeshStandardMaterial({color:0x43250f,emissive:0x351302,roughness:.72})
  const rimLight=new T.PointLight(0xff5d1b,0,50,1.8)
  space.add(rimLight)
  const rubble:T.InstancedMesh[]=[]
  const halves=[-1,1].map(s=>{
    const a=group(globe)
    mesh(a,new T.SphereGeometry(10,80,74,s*Math.PI/2,Math.PI),crust)
    mesh(a,new T.CircleGeometry(9.99,76),fire).rotation.y=Math.PI/2
    const debris=new T.InstancedMesh(edge,lava,192)
    debris.frustumCulled=false
    a.add(debris);rubble.push(debris)
    const v=new T.Object3D()
    for(let i=0;i<debris.count;i++){
      const u=TAU*i/debris.count,k=.07+.46*rand(),r=9.8-.48*rand()
      v.position.set(-s*k*.21,Math.cos(u)*r,Math.sin(u)*r)
      v.scale.set(k*1.91,k*.92,.17+k)
      v.rotation.set(u,rand(),rand())
      v.updateMatrix();debris.setMatrixAt(i,v.matrix)
    }
    return a
  })
  const halo1=halo(space,glow,0x538fff,0,0,-3,44,.64)
  const flare=halo(space,glow,0xff763e,0,0,0,33,.98)
  const pieces=new T.InstancedMesh(new T.IcosahedronGeometry(1),grey,380)
  pieces.frustumCulled=false
  space.add(pieces)
  const cloud=Array.from({length:pieces.count},()=>[rand()*TAU,rand()*TAU,.04+rand()**3*.69,10+rand()*19])
  const m=new T.Object3D()
  function split(t:number){
    ground.visible=true
    for(const a of slabs){
      const k=T.MathUtils.clamp((t-a.userData.off)/2.6,0,1)
      a.position.x=a.userData.x
      a.userData.prev=a.userData.dir*k*k*5.2
      a.position.x+=a.userData.prev
      a.rotation.z=-k*a.userData.dir*(.2+a.userData.off)
      a.position.y=.14+k*a.userData.off*2
    }
  }
  function orbit(t:number){
    space.visible=true
    const lens=T.MathUtils.smoothstep(t,0,2.2)
    const breakage=T.MathUtils.smoothstep(t,2.1,4.46)*(1-T.MathUtils.smoothstep(t,5.23,7.23))
    const e=breakage**2
    uniforms.time.value=t<=4.79?t:4.79-(t-4.79)*1.43
    uniforms.fissure.value=Math.min(1,breakage*8)
    halves.forEach((g,i)=>{
      const s=i?1:-1
      g.position.set(s*e*11,s*e*1.8,0)
      g.rotation.y=s*breakage*.57
      g.rotation.z=s*e*.41
    })
    rimLight.intensity=breakage*480
    for(const obj of rubble)obj.visible=breakage>.18
    halo1.material.opacity=.61*(1-e)
    flare.material.opacity=.93*breakage
    flare.scale.setScalar(44*breakage)
    pieces.visible=breakage>.01
    cloud.forEach(([a,b,r,d],i)=>{
      m.position.set(Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)).multiplyScalar(5+d*breakage)
      m.rotation.set(a+breakage*d,b+e*d*.27,a*2)
      m.scale.set(r*e,.52*r*e,r*e*1.32)
      m.updateMatrix()
      pieces.setMatrixAt(i,m.matrix)
    })
    pieces.instanceMatrix.needsUpdate=true
    return 11.6+21.4*lens+9*breakage-21*T.MathUtils.smoothstep(t,7.43,8.75)
  }
  return {split,orbit}
}
