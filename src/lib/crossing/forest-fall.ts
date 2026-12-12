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
// Hand sketched geographic silhouettes, not a cartographic source.
// Longitude/latitude vectors are only a mask for the procedural continental relief.
function coastline(){
  const c=document.createElement('canvas')
  c.width=2048;c.height=1024
  const p=c.getContext('2d')!
  p.fillStyle='#000';p.fillRect(0,0,c.width,c.height)
  function poly(a:number[],colour='#fff'){
    p.beginPath()
    for(let i=0;i<a.length;i+=2)p.lineTo((a[i]+180)/360*c.width,(90-a[i+1])/180*c.height)
    p.closePath();p.fillStyle=colour;p.fill()
  }
  poly([-17,15,-15,23,-6,36,9,37,11,34,11,31,20,30,22,32,31,31,35,28,41,12,51,12,48,5,43,0,39,-5,40,-14,35,-20,32,-27,28,-33,18,-35,12,-24,13,-13,9,-3,9,3,3,5,-10,5])
  poly([44,-25,43,-18,49,-12,50,-16,46,-25])
  poly([-9,36,-9,43,-2,43,-5,48,3,51,8,55,9,58,11,54,19,55,23,59,30,60,22,61,24,66,19,63,18,58,13,55,6,58,5,62,18,69,26,71,41,67,39,63,49,67,61,69,69,73,76,71,102,77,115,74,134,72,162,69,180,69,180,63,161,58,157,51,154,58,140,57,142,50,136,43,129,42,128,35,125,39,120,40,122,31,116,23,108,21,109,12,105,9,100,14,104,2,99,4,96,16,92,21,87,22,80,13,77,8,72,18,69,22,61,25,57,26,52,27,48,30,51,25,56,25,59,22,54,17,45,13,42,16,35,29,34,35,29,36,26,39,29,41,24,40,23,37,21,37,19,42,14,45,12,45,15,42,17,40,16,38,12,42,9,44,5,43,3,41,0,38,-5,36])
  poly([28,41,30,46,34,45,38,47,41,42,35,42],'#000')
  poly([47,47,50,47,54,45,53,38,49,37,50,42],'#000')
  poly([-8,50,-3,54,-6,58,0,58,-1,54,2,52,0,50])
  poly([-10,52,-9,55,-6,55,-6,52]);poly([-24,65,-18,67,-13,65,-20,63])
  poly([8,39,9,43,10,41,9,39]);poly([12,38,15,38,15,36])
  poly([130,32,141,42,144,45,146,43,139,36,132,33])
  poly([97,5,105,0,111,-6,105,-5]);poly([109,2,117,6,118,-4,111,-3])
  poly([113,-23,120,-18,131,-12,139,-17,143,-11,146,-18,154,-27,149,-37,139,-36,131,-31,116,-35])
  poly([-168,65,-145,71,-105,70,-88,74,-68,65,-54,51,-66,46,-73,41,-81,32,-80,25,-84,30,-93,29,-98,21,-90,18,-87,22,-83,9,-78,9,-82,8,-89,13,-103,19,-115,30,-124,43,-127,50,-137,58,-154,61,-167,59])
  poly([-55,60,-61,69,-72,78,-44,84,-20,82,-17,72,-44,60])
  poly([-80,8,-73,12,-63,10,-55,5,-45,-1,-34,-7,-39,-18,-47,-25,-57,-38,-66,-44,-68,-54,-74,-51,-72,-40,-71,-22,-80,-6])
  poly([-180,-71,-112,-75,-64,-64,-43,-78,10,-70,77,-67,155,-74,180,-72,180,-90,-180,-90])
  const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.anisotropy=4
  return t
}
const frag=`
varying vec3 point, norm, eye;
uniform float time;
uniform float fissure;
uniform sampler2D continents;
${turbulence}
void main(){
  vec3 n=normalize(norm),v=normalize(eye),p=normalize(point);
  float ca=cos(.66),sa=sin(.66);
  p.yz=mat2(ca,-sa,sa,ca)*p.yz;
  float spin=.216+time*.127;
  p.xz=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*p.xz;
  vec2 st=vec2(atan(p.x,p.z)*.15915494+.5,asin(clamp(p.y,-1.,1.))*.318309886+.5);
  float relief=fractal(p*20.);
  float dry=smoothstep(.01,.22,abs(p.y))*(1.-smoothstep(.48,.65,abs(p.y)))*(.4+.6*smoothstep(-.05,.13,p.y));
  st+=.0105*(vec2(relief,fractal(p.zxy*30.+23.))-.5);
  float land=texture2D(continents,st).r;
  float shelf=texture2D(continents,st,3.8).r;
  vec3 rock=mix(vec3(.019,.084,.048),vec3(.39,.248,.097),smoothstep(.26,.86,dry+relief*.54-.36));
  rock=mix(rock,vec3(.29,.26,.23),smoothstep(.58,.8,relief));
  vec3 sea=mix(vec3(.003,.024,.062),vec3(.017,.162,.188),shelf);
  vec3 surface=mix(sea,rock*(.52+relief),land);
  surface=mix(surface,vec3(.76,.87,.94),smoothstep(.87,.966,abs(p.y)+.23*(relief-.45)));
  vec3 wind=p+vec3(time*.008,.06*sin(p.y*14.),time*.012);
  float twist=fractal(wind*4.);
  vec3 layer=wind*10.+vec3(twist*2.,twist*.6,-twist*1.6);
  float cloud=smoothstep(.433,.715,fractal(layer)+abs(p.y)*.035);
  vec3 sun=normalize(vec3(-.77,.44,.28));
  float d=dot(sun,n),rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 color=surface*(.039+max(0.,d)*1.7);
  float shade=smoothstep(.48,.66,noise(layer+.09));
  color*=1.-.28*shade;
  color+=vec3(.65,.8,1.)*pow(max(0.,dot(reflect(-sun,n),v)),44.)*(1.-land);
  float lights=smoothstep(.643,.89,noise(p*97.))*smoothstep(.76,.99,hash(floor(p*556.)));
  color+=vec3(1.,.55,.2)*lights*land*(1.-shelf*.62)*(1.-smoothstep(-.12,.06,d))*(1.-smoothstep(.7,.87,abs(p.y)));
  color=mix(color,vec3(.91,.97,.99)*(.021+max(0.,d+.14)),cloud*.97);
  color+=rim*vec3(.09,.39,.86)*(.26+max(0.,d))+.058*vec3(.17,.48,.89)*max(d,.0);
  float seam=abs(point.x-.056*sin(point.y*14.+point.z*6.)-.022*sin(53.*point.z-point.y*34.));
  color+=vec3(1.,.28,.059)*exp(-seam*78.)*fissure;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`
// Two surfaces meet along the same nonlinear fault. The inside has real depth,
// including a separate tessellation from the coastlines on the spherical exterior.
function plateGeometry(s:number,inside:boolean){
  const g=inside?new T.RingGeometry(0,10,192,42).rotateY(Math.PI/2):new T.SphereGeometry(10,96,96,s*Math.PI/2,Math.PI)
  const p=g.getAttribute('position')
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)/10,y=p.getY(i)/10,z=p.getZ(i)/10
    const f=.056*Math.sin(14*y+6*z)+.022*Math.sin(53*z-34*y)
    const split=x+f*(1-x*x)
    const k=Math.sqrt(Math.max(0,1-2*x*f-f*f*(1-x*x)))
    const r=Math.hypot(y,z)
    const mantle=inside?(1-r)*(.29*Math.sin(y*17+z*28)*Math.sin(z*16-y*8)+.11*Math.sin(44*z+y*76)):0
    p.setXYZ(i,10*(split+mantle),10*y*k,10*z*k)
  }
  g.computeVertexNormals()
  return g
}
export function collapse(outer:T.Group,road:T.Group,glow:T.Texture){
  const rand=seed(783)
  // Extruded fragments lift around a vein in the asphalt rather than revealing the scene edge.
  const ground=group(road,0,.064,-145)
  const grey=ceramic(0x484145,.06,.94)
  const fault={age:{value:0}}
  const opening=mesh(ground,new T.PlaneGeometry(13,47),new T.ShaderMaterial({
    uniforms:fault,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 st;uniform float age;
      ${turbulence}
      void main(){
        vec2 p=st*2.-1.;
        float strength=smoothstep(.03,2.52,age);
        float tip=smoothstep(.0,.32,age*.51-abs(p.y));
        vec3 a=vec3(p.x*3.,p.y*17.,age*.34);
        float v=fractal(a);
        float cut=p.x+.09*sin(p.y*18.)+.31*(fractal(vec3(p.y*18.,.2,1.))-.5);
        float d=abs(cut)+.15*(v-.5);
        float width=.018+.32*strength*(1.-abs(p.y));
        float hot=1.-smoothstep(.0,width+.05,d);
        float fork=exp(-abs(cut+.18*sin(17.*p.y+v*5.)+.18)*95.);
        float detail=fractal(a*3.+vec3(v));
        float heat=hot*(.8+detail*.37)+.61*fork;
        vec3 c=mix(vec3(.096,.017,.007),vec3(1.,.112,.012),smoothstep(.0,.52,heat));
        c+=vec3(.67,.54,.117)*pow(max(.0,heat),4.)*detail;
        gl_FragColor=vec4(c,tip*min(1.,heat*4.)*(1.-smoothstep(.68,1.,abs(p.y))));
        #include <colorspace_fragment>
      }`
  }))
  opening.rotation.x=-Math.PI*.5
  const slabs=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),grey,180)
  slabs.frustumCulled=false;ground.add(slabs)
  const chunks=Array.from({length:slabs.count},(_,i)=>{
    const z=(rand()-.5)*36,s=i%2?1:-1
    return {s,z,x:-.58*Math.sin(z*.77)+s*rand()*.57,r:.18+rand()**2*.96,off:Math.abs(z)*.083+rand()*.5,rise:rand()*1.76,tilt:rand()*3}
  })
  const smoke=Array.from({length:15},(_,j)=>{
    const s=halo(ground,glow,0xea481e,0,.21,(j-7)*2,4,0)
    s.scale.set(6,4,1)
    return s
  })
  const veilUniforms={amount:{value:0},at:{value:0}}
  // A finite cloud crossing bridges the metre scale of the road and the orbital model.
  const veil=mesh(outer,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,uniforms:veilUniforms,
    vertexShader:`varying vec2 p;void main(){p=position.xy; p.x*=projectionMatrix[1][1]/projectionMatrix[0][0];gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;uniform float amount,at;
      ${turbulence}
      void main(){
        vec3 ray=vec3(p*mix(2.4,.74,amount),at*.37);
        float plume=fractal(ray)+.19*fractal(4.*ray);
        vec3 c=mix(vec3(.075,.118,.165),vec3(.53,.623,.67),smoothstep(.32,.85,plume));
        float a=smoothstep(.0,.94,amount+(plume-.59)*1.32*amount*(1.-amount));
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`
  }))
  veil.frustumCulled=false;veil.renderOrder=5000;veil.visible=false
  function mist(t:number){
    const rising=T.MathUtils.smoothstep(t,2.08,3.54)*(1-T.MathUtils.smoothstep(t,4.23,5.48))
    const descending=T.MathUtils.smoothstep(t,12.28,12.97)
    veilUniforms.amount.value=rising+.85*descending
    veilUniforms.at.value=t<9?t:18-t
    veil.visible=veilUniforms.amount.value>.001
  }
  ground.visible=false
  const space=group(outer),globe=group(space)
  space.visible=false
  globe.rotation.z=.21
  const stars=new Float32Array(5300*3)
  for(let i=0;i<stars.length;i++)stars[i]=(rand()-.5)*318
  space.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(stars,3)),new T.PointsMaterial({color:0xb6cbd8,size:.114,fog:false})))
  const uniforms={time:{value:0},fissure:{value:0},continents:{value:coastline()}}
  const crust=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms})
  const fire=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,fragmentShader:magma,
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  })
  const edge=new T.IcosahedronGeometry(1,0)
  // The fragments are lit from the exposed core. Keeping this local to
  // the debris avoids a second light rig when the forest leaves the frame.
  const lava=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 face,world;
      void main(){
        mat4 pose=modelMatrix*instanceMatrix;
        mat3 basis=mat3(pose);
        vec3 squared=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        face=normalize(basis*(normal/max(squared,vec3(.000001))));
        world=(pose*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 face,world;
      uniform float fissure;
      void main(){
        float core=max(0.,dot(normalize(face),-normalize(world)));
        float light=sin(world.z*5.+world.y*7.)*.14+.83;
        vec3 basalt=vec3(.029,.021,.022)*(.6+.4*face.y);
        vec3 glowing=vec3(1.,.162,.026)*light*fissure*(.012+core*core*160./max(18.,dot(world,world)));
        gl_FragColor=vec4(basalt+glowing,1.);
        #include <colorspace_fragment>
      }`
  })
  const rubble:T.InstancedMesh[]=[]
  const halves=[-1,1].map(s=>{
    const a=group(globe)
    mesh(a,plateGeometry(s,false),crust)
    mesh(a,plateGeometry(s,true),fire)
    const debris=new T.InstancedMesh(edge,lava,192)
    debris.frustumCulled=false
    a.add(debris);rubble.push(debris)
    const v=new T.Object3D()
    for(let i=0;i<debris.count;i++){
      const u=TAU*i/debris.count,k=.07+.46*rand(),r=9.8-.48*rand()
      const y=Math.cos(u)*r,z=Math.sin(u)*r
      const faultX=.56*Math.sin(1.4*y+.6*z)+.22*Math.sin(5.3*z-3.4*y)
      v.position.set(faultX-s*k*.21,y,z)
      v.scale.set(k*1.91,k*.92,.17+k)
      v.rotation.set(u,rand(),rand())
      v.updateMatrix();debris.setMatrixAt(i,v.matrix)
    }
    return a
  })
  const halo1=halo(space,glow,0x538fff,0,0,-3,44,.64)
  const air=mesh(globe,new T.SphereGeometry(10.49,88,68),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:vert,fragmentShader:`varying vec3 norm,eye;uniform float fissure;
      void main(){
        vec3 n=normalize(norm);
        float grazing=abs(dot(n,normalize(eye)));
        float haze=pow(smoothstep(0.,.32,grazing),3.);
        vec3 c=vec3(.12,.48,.92)*haze*(.23+max(0.,dot(n,normalize(vec3(-.72,.46,.04)))));
        gl_FragColor=vec4(c,.74*(1.-fissure));
        #include <colorspace_fragment>
      }`
  }))
  const flare=halo(space,glow,0xff763e,0,0,0,33,.98)
  const pieces=new T.InstancedMesh(new T.IcosahedronGeometry(1),lava,380)
  pieces.frustumCulled=false
  space.add(pieces)
  const cloud=Array.from({length:pieces.count},()=>[rand()*TAU,rand()*TAU,.04+rand()**3*.69,10+rand()*19])
  const m=new T.Object3D()
  function split(t:number){
    ground.visible=true
    fault.age.value=t
    mist(t)
    chunks.forEach(({x,z,s,r,rise,off,tilt},i)=>{
      const k=T.MathUtils.smoothstep(t,off,off+2.01)
      m.position.set(x+s*k*(2+r*2),k*(rise+.21),z+(tilt-1.5)*k)
      m.rotation.set(tilt*k,tilt,s*k*1.6)
      const size=r*k
      m.scale.set(size,.39*size,size*1.41)
      m.updateMatrix();slabs.setMatrixAt(i,m.matrix)
    })
    slabs.instanceMatrix.needsUpdate=true
    smoke.forEach((v,i)=>v.material.opacity=T.MathUtils.smoothstep(t,.12*Math.abs(i-7),2.01)*.64)
  }
  function orbit(t:number){
    space.visible=true
    mist(t+4.2)
    const lens=T.MathUtils.smoothstep(t,0,2.2)
    const breakage=T.MathUtils.smoothstep(t,2.1,4.46)*(1-T.MathUtils.smoothstep(t,5.23,7.23))
    const e=breakage**2
    uniforms.time.value=t<=4.79?t:4.79-(t-4.79)*1.21
    uniforms.fissure.value=Math.min(1,breakage*8)
    air.visible=uniforms.fissure.value<1
    halves.forEach((g,i)=>{
      const s=i?1:-1
      g.position.set(s*e*11,s*e*1.8,0)
      g.rotation.y=s*breakage*.57
      g.rotation.z=s*e*.41
    })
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
    return 10.37+22.63*lens*lens+13*breakage-22.48*T.MathUtils.smoothstep(t,7.43,8.75)
  }
  return {split,orbit}
}
