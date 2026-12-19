import * as T from 'three'

const {PI,sin,cos}=Math
const plaster=0xe6d7bd,limestone=0xd4b89d,iron=0x20232b,brass=0xc3985e,amber=0xffdc94
const noise=`
 float grain(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float mist(vec2 p){
  vec2 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(grain(c),grain(c+vec2(1.,0.)),f.x),mix(grain(c+vec2(0.,1.)),grain(c+1.),f.x),f.y);
 }`
const vertex=`
 varying vec3 point;
 void main(){
  point=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`

type Daylight={value:number}
const moonDirection=new T.Vector3(.86,.335,-.43).normalize()
// Keep the disc large enough to read in the wide arrival shot. The
// painted highlands, maria and ejecta suggest relief at about 30 pixels.
function lunarPlate(high:boolean){
 const n=high?64:32,bytes=new Uint8Array(n*n)
 const oval=(x:number,y:number)=>{
  const t=Math.max(0,Math.min(1,1.6-1.42*(x*x+y*y)))
  return t*t*(3-2*t)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1
  const limb=Math.sqrt(Math.max(0,1-x*x-y*y))
  const grit=.5*sin(83*x+56*y)+.34*sin(45*x-58*y)+.16*cos(149*x+137*y)
  const u=x+.046*sin(17*y+4*x)+.021*grit,v=y+.042*cos(18*x+7*y)+.026*grit
  const sea=Math.max(oval((u+.58)/.285,(v-.065)/.465),oval((u+.224)/.31,(v-.372)/.287),
   oval((u-.255)/.194,(v-.32)/.202),oval((u-.394)/.252,(v-.042)/.167),
   oval((u-.67)/.145,(v-.275)/.097),oval((u-.535)/.151,(v+.202)/.165),
   oval((u+.211)/.143,(v+.203)/.129))
  const dx=x+.165,dy=y+.586,r=Math.hypot(dx,dy)
  const ray=Math.max(0,cos(11*Math.atan2(dy,dx)+grit*.56))
  const ejecta=Math.max(0,1-r*1.9)*(.27+.73*ray**6)+.52*oval(dx*16,dy*16)
  const rock=.845-.377*sea+.077*grit+.053*cos(16*u+11*v)+.174*ejecta
  bytes[j*n+i]=Math.round(255*Math.min(1,rock*(.73+.27*limb)))
 }
 const map=new T.DataTexture(bytes,n,n,T.RedFormat)
 map.name='IX · Luna';map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

function dusk(high:boolean,daylight:Daylight){
 const sky=new T.Mesh(new T.SphereGeometry(195,28,14),new T.ShaderMaterial({
  uniforms:{daylight,lunar:{value:lunarPlate(high)},moon:{value:moonDirection},radius:{value:.0178}},
  vertexShader:vertex,side:T.BackSide,depthWrite:false,
  fragmentShader:`
  varying vec3 point;
  uniform sampler2D lunar;
  uniform vec3 moon;
  uniform float radius,daylight;
  ${noise}
  void main(){
   vec3 ray=normalize(point-cameraPosition);
   float height=max(0.,ray.y),d=length(ray-moon);
   float aa=clamp(.65*fwidth(d),.00031,.006);
   vec2 p=ray.xz/(height+.108)*vec2(2.6,6.8);
   float cloud=${high?'.54*mist(p)+.32*mist(p*2.35)+.14*mist(p*5.7)':'.64*mist(p)+.36*mist(p*2.35)'};
   float veil=smoothstep(.35,.8,cloud);
   float fringe=4.*veil*(1.-veil);
   float haze=1.-smoothstep(.0,.48,height);
   vec3 night=vec3(0.),dawn=vec3(0.);
   if(daylight<1.){
    night=mix(vec3(.146,.09,.133),vec3(.014,.028,.086),smoothstep(.012,.39,height));
    night=mix(night,vec3(.003,.008,.031),smoothstep(.26,1.,height));
    // The wider aureole scatters in the same cloud field as the disc.
    float halo=.126*exp(-5.3*d)+.38*exp(-31.*d);
    night+=vec3(.61,.74,1.)*halo;
    if(d<radius+aa){
     vec3 east=normalize(cross(moon,vec3(0.,1.,0.)));
     vec3 north=cross(east,moon);
     vec2 uv=vec2(dot(ray,east),dot(ray,north))*(.5/radius)+.5;
     float albedo=texture2D(lunar,uv).r;
     vec3 face=vec3(1.48,1.42,1.31)*albedo+vec3(.08,.09,.13);
     night=mix(night,face,1.-smoothstep(radius-aa,radius+aa,d));
    }
    vec3 vapour=vec3(.015,.021,.047)+vec3(.091,.046,.039)*haze;
    night=mix(night,vapour,.84*veil);
    night+=vec3(.41,.54,.79)*halo*(.48*veil+.74*fringe)+vec3(.022,.012,.021)*fringe;
   }
   if(daylight>0.){
    // Dawn in the tour shares the hall's existing progression.
    float eastGlow=smoothstep(-.16,1.,dot(ray.xz,vec2(-.651,.759)));
    dawn=mix(vec3(.921,.493,.26),vec3(.109,.251,.504),smoothstep(.018,.58,height));
    dawn+=vec3(.69,.425,.173)*haze*eastGlow;
    dawn=mix(dawn,vec3(.443,.34,.34)+vec3(.48,.348,.24)*haze,veil*.82);
    dawn+=vec3(.18,.106,.056)*fringe;
   }
   gl_FragColor=vec4(mix(night,dawn,daylight),1.);
   ${output}
  }`
 }))
 sky.name='IX · Notturno';sky.renderOrder=10
 return sky
}

// Flat walkable surface. The kerbs, grates and worn paint are shading, never
// steps. Align the apron and pools of amber with the lamps in theatreFront.
const apron=new T.Vector4(1.63,2.983,32.78,5.63)
function pavement(daylight:Daylight){
 const floor=new T.Mesh(new T.PlaneGeometry(190,190).rotateX(-PI/2),new T.ShaderMaterial({
  uniforms:{daylight,apron:{value:apron},moon:{value:moonDirection}},
  vertexShader:vertex,
  fragmentShader:`
  varying vec3 point;
  uniform vec4 apron;
  uniform vec3 moon;
  uniform float daylight;
  vec2 lampAt(float x){
   float bay=clamp(floor((abs(x)-apron.x)/apron.y+.5),0.,3.);
   return vec2((x<0.?-1.:1.)*(apron.x+apron.y*bay),apron.z);
  }
  ${noise}
  float spot(vec2 v){return 1./(1.+dot(v,v));}
  float edge(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(x));}
  void main(){
   vec2 p=point.xz;
   float x=abs(p.x),z=p.y;
   float aa=clamp(.65*length(fwidth(p)),.001,.3);
   float closeup=1.-smoothstep(.04,.31,aa);
   vec2 road=vec2(x-35.35,z>0.?z-42.55:z+50.95);
   bool horizontal=abs(road.y)<abs(road.x);
   float transverse=horizontal?road.y:road.x,along=horizontal?p.x:z;
   float dist=abs(transverse);
   float noiseFine=grain(floor(p*123.))-.5;
   float wet=mist(p*.62+mist(p*1.72));
   vec2 uv=p*vec2(1.25,2.52);
   uv.x+=.5*mod(floor(uv.y),2.);
   vec2 rim=abs(fract(uv)-.5);
   float grout=max(rim.x,rim.y);
   float cut=smoothstep(.486-aa,.499+aa,grout);
   vec3 stone=vec3(.312,.248,.225)*(.795+.22*grain(floor(uv))+.12*wet+closeup*(.166*noiseFine-.422*cut));
   stone*=1.-.19*edge(mod(x+.031,3.2)-.031,.029,aa);
   vec3 tar=vec3(.069,.067,.093)*(.58+.33*wet+.44*noiseFine*closeup);
   float lane=edge(transverse,.064,aa)*edge(mod(along,4.)-1.6,1.1,aa);
   float stripe=edge(mod(dist+.425,.85)-.425,.244,aa);
   float crossing=max(edge(along,2.,aa),edge(abs(along)-25.,1.62,aa));
   float paint=mix(lane,crossing*stripe,smoothstep(.01,.08,crossing));
   paint*=smoothstep(4.,4.46,max(abs(road.x),abs(road.y)));
   tar+=vec3(.356,.328,.29)*paint*(.64+.24*wet+.47*noiseFine);
   tar*=1.-.36*edge(dist-3.59,.195,aa);
   float roadMask=edge(dist,3.82,aa);
   vec3 ground=mix(stone,tar,roadMask);
   ground+=vec3(.19,.168,.135)*edge(dist-3.983,.136,aa);
   ground*=1.-.68*edge(dist-3.8,.062,aa);
   float facade=max(x-20.74,max(z-29.93,-38.26-z));
   facade=min(facade,max(x-28.38,abs(z+3.)-7.965));
   facade=min(facade,max(x-17.5,abs(z+28.6)-12.95));
   facade=min(facade,max(x-10.87,max(z-34.64,27.-z)));
   ground*=.34+.66*smoothstep(-.1,1.8,facade);
   ground*=.73+.27*smoothstep(0.,6.,facade);
   float night=1.-daylight;
   // Cool skylight on horizontal stone, warmer light after the concert.
   ground*=mix(vec3(.615,.704,.895),vec3(1.19,.989,.834),daylight);
   if(night>0.){
    float direct=spot((p-lampAt(p.x))*vec2(.59,.332));
    float nearStreet=spot(vec2(x-25.745,z>0.?z-30.:z+35.23)*.321);
    float sideStreet=spot(vec2(x-38.965,z-14.1*clamp(floor(z/14.1+.5),-2.,2.))*.318);
    float laneX=x<13.29?6.93:(x<24.475?19.65:29.3);
    float endStreet=spot(vec2(x-laneX,z>0.?z-54.285:z+54.475)*.304);
    float lampPool=nearStreet*nearStreet+sideStreet*sideStreet+endStreet*endStreet;
    ground+=vec3(.236,.118,.038)*night*(direct*direct+.94*lampPool)*(.7+.4*wet);

    // Intersect the eye-to-virtual-lamp ray with the pavement. Broaden
    // along the sightline to approximate reflection by damp rough stone.
    vec2 eye=cameraPosition.xz;
    float eyeY=max(.01,cameraPosition.y-point.y);
    float mirror=eyeY/(eyeY+apron.w-point.y);
    float dz=apron.z-eye.y;
    float t=(p.y-eye.y)*dz/(dz*dz+.01);
    float guessed=eye.x+(p.x-eye.x)/clamp(t,.04,1.);
    vec2 path=lampAt(guessed)-eye;
    vec2 axis=path*inversesqrt(dot(path,path)+.0001);
    vec2 offset=p-eye-path*mirror;
    float across=dot(offset,vec2(-axis.y,axis.x)),alongRay=dot(offset,axis);
    float blur=.023+aa*.39+.074*(1.-wet);
    float strip=spot(vec2((across+.098*noiseFine*closeup)/(.147+blur),alongRay*.258));
    float sheen=strip*strip*smoothstep(.0,.11,t)*(1.-smoothstep(.85,1.08,t));
    float rough=clamp(.19+.96*wet+.51*noiseFine*closeup,.06,1.1);
    ground+=vec3(.344,.175,.057)*night*sheen*rough*(.68+.54*roadMask);
    vec3 reflected=normalize(vec3(p.x-eye.x,eyeY,p.y-eye.y));
    float glint=smoothstep(.965,.999,dot(reflected,moon));
    ground+=vec3(.062,.092,.146)*glint*rough*night*roadMask;
   }
   float haze=smoothstep(33.,126.,distance(cameraPosition,point));
   vec3 horizon=mix(vec3(.144,.094,.141),vec3(.884,.51,.29),daylight);
   gl_FragColor=vec4(mix(ground,horizon,haze*.7),1.);
   ${output}
  }`
 }))
 floor.name='IX · Basole';floor.position.y=-.004
 return floor
}

// Repeating window bays are a single instanced plane per facade. Balcony slabs,
// cornices, awnings, parapets and rooftop aerials retain their own silhouettes.
function windows(daylight:Daylight){
 return new T.ShaderMaterial({
  uniforms:{daylight},
  vertexShader:`
  varying vec2 bay;
  varying float seed;
  varying vec3 paint;
  void main(){
   vec4 p=instanceMatrix*vec4(position,1.);
   bay=uv*floor(vec2(length(instanceMatrix[0].xyz)/3.64,length(instanceMatrix[1].xyz)/3.46)+.5);
   seed=instanceMatrix[3].x*.24+instanceMatrix[3].z*.56;
   paint=instanceColor;
   gl_Position=projectionMatrix*modelViewMatrix*p;
  }`,
  fragmentShader:`
  varying vec2 bay;
  uniform float daylight;
  varying float seed;
  varying vec3 paint;
  ${noise}
  void main(){
   vec2 uv=fract(bay);
   float x=abs(uv.x-.5),y=uv.y,id=grain(floor(bay)+seed);
   bool shop=bay.y<1.;
   float w=shop?.303:.182;
   vec3 colour=paint*(.813+.083*mist(bay*9.)+.113*grain(floor(bay*119.)));
   colour*=.81+.19*smoothstep(.0,.13,y);
   if(x<w+.042&&y>.075&&y<.866)colour=vec3(.495,.374,.261);
   if(x<w+.024&&y>.097&&y<.815)colour=vec3(.034,.026,.037);
   if(x<w&&y>.123&&y<.799){
    colour=vec3(.029,.033,.052);
    if(id>.656||shop&&id>.22)colour=vec3(.941,.48,.171)*(.58+.343*y+.183*sin(uv.x*38.));
    vec3 glass=mix(vec3(.171,.21,.26),vec3(.558,.384,.271),1.-y);
    colour=mix(colour,glass*(.75+.42*id),daylight);
    if(x<.012||abs(y-.584)<.018||shop&&abs(x-.162)<.011)colour*=.137;
   }
   if(!shop&&x>w+.041&&x<.376&&y>.087&&y<.837){
    colour=mix(vec3(.016,.047,.046),vec3(.123,.071,.058),step(.7,id));
    colour*=.812+.212*smoothstep(.0,.364,fract(y*24.));
   }
   if(x<w+.084&&y>.044&&y<.098)colour=vec3(.46,.382,.31);
   gl_FragColor=vec4(colour*mix(vec3(.79,.821,.895),vec3(1.11,1.,.876),daylight),1.);
   ${output}
  }`
 })
}


// A single fan mesh per tree. Pinnae taper and droop towards the tips.
function crown(high:boolean){
 const vertices:number[]=[],colors:number[]=[],indices:number[]=[],hue=new T.Color()
 const count=high?25:16,n=high?13:7
 for(let j=0;j<count;j++){
  const a=j*2.39996,u=j/count,radius=1.42+1.53*u
  for(let i=0;i<=n;i++){
   const k=vertices.length/3,t=i/n,r=radius*t
   const y=t*(3.25-1.6*u)-t*t*(1.71+1.54*u)
   for(const side of [-1,0,1]){
    const w=side*(.04+sin(t*PI)*.35)*(i%2?.63:1)
    vertices.push(r*sin(a)+w*cos(a),y-Math.abs(w)*.8,r*cos(a)-w*sin(a))
    hue.setHex(side?(j%3?0x22483b:0x42613a):0x758151)
    hue.multiplyScalar(.36+.72*t).toArray(colors,colors.length)
   }
   if(i<n)indices.push(k,k+1,k+3,k+3,k+1,k+4,k+1,k+2,k+4,k+4,k+2,k+5)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

function falloff(glow:boolean){
 const bytes=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const r=Math.hypot((i%64-31.5)/32,(Math.floor(i/64)-31.5)/32)
  bytes.set([255,255,255,Math.round(255*Math.max(0,1-r)**(glow?3.5:1.55))],i*4)
 }
 const map=new T.DataTexture(bytes,64,64)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const m=new T.MeshBasicMaterial({map,transparent:true,opacity:glow?.53:.84,depthWrite:false,
  blending:glow?T.AdditiveBlending:T.NormalBlending})
 if(glow)m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   mvPosition.xy+=position.xy*length(instanceMatrix[0].xyz);
   gl_Position=projectionMatrix*mvPosition;`)
 }
 return m
}

export function theatrePlaza(root:T.Group,high:boolean,daylight={value:0}){
 const scene=new T.Group();scene.name='IX · Piazza'
 root.add(scene);scene.add(dusk(high,daylight),pavement(daylight))
 const masonry=new T.MeshStandardMaterial({roughness:.83})
 const lamp=new T.MeshBasicMaterial({toneMapped:false})
 const plane=new T.PlaneGeometry()
 const local=new T.Matrix4(),euler=new T.Euler(),scale=new T.Vector3(),hue=new T.Color()
 const batches:Array<()=>void>=[]
 function batch(g:T.BufferGeometry,m:T.Material){
  const items:T.Matrix4[]=[],colors:number[]=[]
  batches.push(()=>{
   const mesh=new T.InstancedMesh(g,m,items.length)
   items.forEach((v,i)=>{mesh.setMatrixAt(i,v);mesh.setColorAt(i,hue.setHex(colors[i]))})
   scene.add(mesh)
  })
  return (c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,yaw=0,rx=0)=>{
   const pose=new T.Matrix4().makeRotationFromEuler(euler.set(rx,yaw,rz,'YXZ'))
   items.push(pose.scale(scale.set(w,h,d)).setPosition(x,y,z).premultiply(local))
   colors.push(c)
  }
 }
 const box=batch(new T.BoxGeometry(),masonry),panes=batch(plane,windows(daylight))
 const post=batch(new T.CylinderGeometry(.42,.5,1,high?10:7),masonry)
 const foliage=batch(crown(high),new T.MeshStandardMaterial({roughness:.9,vertexColors:true,side:T.DoubleSide}))
 const light=batch(new T.SphereGeometry(.5,8,6),lamp)
 const glow=falloff(true)
 const shadow=batch(new T.PlaneGeometry().rotateX(-PI/2),falloff(false)),aura=batch(plane,glow)
 for(const m of [lamp,glow]){
  const compile=m.onBeforeCompile
  m.onBeforeCompile=(s,r)=>{
   compile.call(m,s,r)
   s.uniforms.daylight=daylight
   s.fragmentShader='uniform float daylight;\n'+s.fragmentShader.replace('#include <color_fragment>',
    '#include <color_fragment>\n diffuseColor.rgb*=1.-daylight*'+(m===glow?'1.':'.58')+';')
  }
 }
 function place(x:number,z:number,yaw=0){local.makeRotationY(yaw).setPosition(x,0,z)}
 function palms(x:number,z:number,h:number){
  place(x,z)
  shadow(0x110e18,.2,.008,-.2,5.1,1,4.7)
  post(0xa58c75,0,.32,0,1.35,.64,1.35)
  post(limestone,0,.602,0,1.46,.146,1.46)
  post(0x37231c,0,.681,0,1.178,.054,1.178)
  post(0x584036,0,h*.5,0,.48,h,.48)
  for(let i=1;i<=8;i++)post(0x402c27,0,h-i*.306,0,.425,.106,.425)
  foliage(0xffffff,0,h-.065,0,1,1,1,0,x*z)
 }
 function standard(x:number,z:number,yaw:number){
  place(x,z,yaw)
  shadow(0x110e16,0,.009,0,2.1,1,2.1)
  post(iron,0,2.83,0,.135,5.66,.135)
  post(iron,0,.492,0,.28,.984,.28)
  for(const y of [.13,.87,4.19,5.55])post(brass,0,y,0,.29,.097,.29)
  box(iron,0,5.42,.482,.084,.085,1.134)
  box(iron,0,5.115,.36,.066,.062,.938,0,0,-.685)
  post(iron,0,5.288,.995,.42,.252,.42)
  light(amber,0,5.046,.995,.384,.488,.384)
  aura(0xffbf79,0,5.043,.995,3.98,3.98,1)
 }
 function row(x:number,z:number,angle:number,count:number){
  place(x,z,angle)
  const paints=[0x9a8277,0xa08c86,0x927c71,0xa89176,0x96857d,0xc0ad8e]
  for(let i=0;i<count;i++){
   const id=Math.abs(Math.round(z+x*2+i*11)),cx=(i-(count-1)/2)*14.56
   const levels=4+id%3,h=levels*3.46,d=.294*(id%4)
   const paint=paints[id%paints.length]
   box(paint,cx,h*.5,d-4.1,14.55,h,8.2)
   panes(paint,cx,h*.5,d+.012,14.55,h,1)
   box(limestone,cx,.153,d+.06,14.56,.306,.242)
   box(limestone,cx,3.444,d+.136,14.593,.222,.422)
   box(plaster,cx,h-.092,d+.104,14.668,.307,.649)
   box(paint,cx,h+.29,d-.118,14.551,.58,.301)
   box(iron,cx,h+.62,d-.103,14.64,.08,.374)
   box(paint,cx-3,h+.749,d-3.42,5,1.498,3.4)
   box(iron,cx+3.4,h+1.44,d-1.8,.046,2.88,.046)
   box(iron,cx+3.4,h+2.67,d-1.8,1.995,.046,.048)
   for(let j=1;j<levels;j++){
    const by=j*3.46+.128,bx=cx+((id+j)%3-1)*3.64
    box(limestone,bx,by,d+.397,6.192,.165,1.19)
    for(const dy of [.24,.931])box(iron,bx,by+dy,d+.966,6.163,.041,.046)
    for(let k=-8;k<=8;k+=high?1:2)box(iron,bx+k*.377,by+.51,d+.966,.038,.873,.042)
    for(const s of [-1,1])box(iron,bx+s*3.044,by+.933,d+.494,.043,.045,.984)
   }
   if(id%3!==1){
    const c=id%2?0x3c5143:0x6a2a3b
    box(c,cx+3.64,2.783,d+.719,6.32,.132,1.544)
    box(c,cx+3.64,2.661,d+1.438,6.333,.257,.081)
   }
  }
 }
 row(-42.12,0,PI/2,8);row(42.12,0,-PI/2,8)
 row(0,-59.2,0,6);row(0,60.9,PI,6)
 // Back of the fly tower. Recessed scenery doors and a clerestory.
 place(0,-41.55,PI)
 for(let i=-4;i<=4;i++)box(0x9e3029,i*3.93,13.245,.071,.326,26.49,.18)
 for(const y of [.23,6.968,19.5,26.535])box(limestone,0,y,.147,35.06,.312,.312)
 for(let i=-3;i<=3;i++){
  const x=i*3.93
  box(limestone,x,22.43,.04,1.796,3.126,.092)
  box(iron,x,22.43,.095,1.533,2.917,.073)
  box(brass,x,22.43,.141,.032,2.917,.043)
  for(const dy of [-.51,.51])box(brass,x,22.43+dy,.141,1.533,.039,.043)
  box(0x423e41,x,3.229,.042,3.481,6.43,.088)
  for(let k=0;k<19;k++)box(iron,x,.235+k*.335,.093,3.481,.059,.02)
  light(amber,x,6.841,.324,1.133,.118,.092)
  aura(0xffcc8e,x,6.855,.433,2.374,2.374,1)
 }
 for(const s of [-1,1]){
  // Details sit in the recesses of the shell. The public walk around the
  // theatre remains clear at |x| >= 29.05 and z >= 31.96 or z < -39.
  for(const [x,z,width] of [[20.75,17.355,24.73],[28.387,-3,15.88],[20.75,-24.606,27.23]]){
   place(x*s,z,s*PI/2)
   panes(0xb22f28,0,9.273,.024,width,18.55,1)
   for(const y of [.246,3.72,7.411,15.72,18.351])box(y<7.5?limestone:0x842820,0,y,.09,width,.219,.246)
   box(limestone,0,18.556,.096,width,.14,.293)
   const n=Math.round(width/3.64)
   for(let k=0;k<=n;k++)box(0x93251f,width*(k/n-.5),11.1,.051,.23,14.641,.13)
  }
  for(const [x,z,h] of [[23.62,29.977,8.47],[24.19,11,7.72],[24.5,-21.6,8.28],[24.36,-32,7.36],[39.96,34.07,9.03],[39.98,-38.27,8.34]])palms(s*x,z,h)
  standard(s*26.74,30,-s*PI/2)
  standard(s*26.74,-35.23,-s*PI/2)
  for(let i=-2;i<=2;i++)standard(s*39.96,14.1*i,-s*PI/2)
  for(const x of [6.93,19.65,29.3]){
   standard(s*x,55.28,PI)
   standard(s*x,-55.47,0)
  }
  place(0,0)
  for(let i=0;i<4;i++)aura(0xffca79,s*(apron.x+i*apron.y),apron.w,apron.z+.125,3.8,3.8,1)
 }
 for(const flush of batches)flush()
}
