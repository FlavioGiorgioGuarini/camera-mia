import * as T from 'three'
import {spreadSchool} from './abyss-school.ts'

// A periodic wave field with a cellular caustic mask. Kept in a single
// mipmapped sampler, shared by the water ceiling, bed and shafts of light.
function refraction(lite:boolean,random:()=>number){
 const n=lite?128:256,cells=6,bytes=new Uint8Array(n*n*4)
 const centers=Array.from({length:cells*cells},()=>[.12+.76*random(),.12+.76*random()])
 const {sin,cos,PI}=Math
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*PI*2,v=y/n*PI*2,i=(y*n+x)*4
  const a=sin(2*u+v+.7*sin(4*v)),b=cos(3*v-u+.9*cos(3*u))
  bytes[i]=128+64*a+36*sin(4*u-3*v+b)+25*cos(6*v+5*u)
  bytes[i+1]=128+66*b+37*cos(2*u+5*v+a)+22*sin(7*u-6*v)
  bytes[i+2]=128+47*sin(3*u+2*v+2*b)+32*cos(4*v-5*u+a)+18*sin(12*u+9*v)+28*(random()-.5)
  const px=x/n*cells,py=y/n*cells
  let near=8,next=8
  for(let j=Math.floor(py)-1;j<=Math.floor(py)+1;j++)for(let k=Math.floor(px)-1;k<=Math.floor(px)+1;k++){
   const [dx,dy]=centers[(j+cells)%cells*cells+(k+cells)%cells]
   const d=(px-k-dx)**2+(py-j-dy)**2
   if(d<near){next=near;near=d}
   else if(d<next)next=d
  }
  bytes[i+3]=255*Math.exp(-20*(Math.sqrt(next)-Math.sqrt(near)))
 }
 const texture=new T.DataTexture(bytes,n,n)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 return texture
}

// Match the key above the trench (-5,9,4). Refraction shortens the
// horizontal run per metre of depth. Surface, shafts, motes and floor
// use the same path instead of drifting in opposite directions.
const drop=Math.sqrt(1.333**2*(5**2+9**2+4**2)-5**2-4**2)
const slope=new T.Vector2(5/drop,-4/drop)
const path=`
const vec2 slope=vec2(${slope.x.toFixed(7)},${slope.y.toFixed(7)});
vec2 entry(vec3 p){
 return p.xz-(13.-p.y)*slope;
}
`
// In-scattered light behind distant silhouettes. The patch is anchored
// above the trench, not to the crosshair when the diver turns or dodges.
const column=`
uniform float dive,alarm;
vec3 deepTint(vec3 direction){
 vec2 p=(direction.xy-vec2(-.14,.24))*vec2(1.37,1.56);
 float beam=max(0.,1.-dot(p,p))*max(0.,-direction.z);
 float pool=beam*beam*(1.-.52*alarm);
 return mix(vec3(1.),vec3(.49,.53,.61)+vec3(.36,1.02,.92)*pool,dive);
}
`
const fogEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 #ifdef USE_FOG
  gl_FragColor.rgb+=fogColor*fogFactor*(deepTint(normalize(waterRay))-1.);
 #endif
}`
const wave=`
uniform sampler2D field;
uniform float time;
float caustic(vec2 at){
 vec2 drift=vec2(.031,-.018)*time;
 vec2 bend=texture2D(field,at*.069+drift).rg-.5;
 vec2 uv=at*.128+.16*bend;
 float a=texture2D(field,uv+drift*.7).a;
 float b=texture2D(field,mat2(.8,.6,-.6,.8)*uv*1.27-drift).a;
 return (.46*a+.54*b)+a*b*1.14;
}
`

// Shared indexed buffers avoid a scene node or a draw call per stone,
// kelp blade, coral branch or individual animal.
function shape(){
 const xyz:number[]=[],tri:number[]=[],ink:number[]=[]
 function vertex(x:number,y:number,z:number,r:number,g:number,b:number){
  ink.push(r,g,b);xyz.push(x,y,z);return xyz.length/3-1
 }
 function quad(a:number,b:number,c:number,d:number){tri.push(a,b,c,c,b,d)}
 function finish<G extends T.BufferGeometry>(g:G){
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('tone',new T.Float32BufferAttribute(ink,3))
  g.setIndex(tri);g.computeVertexNormals()
  return g
 }
 return {vertex,quad,tri,finish}
}

export function abyssSea(scene:T.Scene,light:boolean,reduced=false){
 const root=new T.Group()
 root.name='Pelagic rift'
 scene.add(root)
 const {sin,cos,PI}=Math
 let seed=0x4519a
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const range=(a:number,b:number)=>a+(b-a)*random()
 const field=refraction(light,random)
 const time={value:0},animals={value:0},dive={value:0},alarm={value:0},mouth={value:new T.Vector3()}
 const flow={value:new T.Vector2()}
 const resources:(T.BufferGeometry|T.ShaderMaterial|T.Texture)[]=[field]
 function draw(name:string,geometry:T.BufferGeometry,vertexShader:string,fragmentShader:string,glow=false,dust=false){
  if(fragmentShader.includes('#include <fog_fragment>')){
   vertexShader='varying vec3 waterRay;\n'+vertexShader.replace('#include <fog_vertex>',
    '#include <fog_vertex>\n waterRay=mvPosition.xyz*mat3(viewMatrix);')
   fragmentShader=column+'varying vec3 waterRay;\n'+fragmentShader
  }
  const material=new T.ShaderMaterial({
   vertexShader,fragmentShader,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),
    time:geometry instanceof T.InstancedBufferGeometry?animals:time,dive,alarm,mouth,flow,field:{value:field}},
   fog:!glow,side:T.DoubleSide,transparent:glow,depthWrite:!glow,
   blending:glow?T.AdditiveBlending:T.NormalBlending
  })
  const object=dust?new T.Points(geometry,material):new T.Mesh(geometry,material)
  object.name=name;object.frustumCulled=false
  material.forceSinglePass=true
  root.add(object);resources.push(geometry,material)
  return object
 }

 // Project the wave field onto y=13 using the real view ray. The same
 // two triangles also cover the horizon where the old plane ended in
 // a solid clear colour. Draw after the opaque subjects for early Z.
 const surface=draw('Surface',new T.PlaneGeometry(2,2),`
 varying vec3 waterRay;
 void main(){
  vec2 focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
  waterRay=vec3((position.xy+projectionMatrix[2].xy)/focal,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.99999,1.);
 }`,`
 uniform vec3 fogColor;
 uniform float fogDensity;
 varying vec3 waterRay;
 ${column}
 ${wave}
 vec3 ceiling(vec2 p){
  vec2 a=texture2D(field,p*.039+vec2(.011,-.022)*time).rg-.5;
  vec2 b=texture2D(field,p*.092+vec2(.009,.027)*time+a*.14).rg-.5;
  vec2 n=a*.8+b*.59;
  float sun=length((p+vec2(8.,23.)+n*4.)*vec2(.086,.042));
  float pool=exp(-sun*sun*(1.5+2.6*dive));
  float glint=smoothstep(.22,.6,n.y+.3*n.x);
  float shimmer=.3+.65*max(0.,n.y+.6)+.19*caustic(p);
  vec3 c=vec3(.001,.019,.044)+vec3(.012,.148,.209)*shimmer;
  c+=pool*vec3(.26,.64,.76)*(.22+glint+shimmer*.4);
  return c*mix(1.12,.105,dive)*(1.-.65*alarm);
 }
 void main(){
  vec3 ray=normalize(waterRay);
  float d=(13.-cameraPosition.y)/max(.001,ray.y);
  float pathLength=d*fogDensity;
  float transmittance=exp(-pathLength*pathLength);
  vec3 c=vec3(0.);
  if(pathLength<2.85)c=ceiling(cameraPosition.xz+d*ray.xz);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=mix(fogColor*deepTint(ray),gl_FragColor.rgb,transmittance);
 }`)
 surface.renderOrder=90
 surface.material.depthWrite=false

 const reef=shape(),weeds=shape(),flex:number[]=[]
 const motes:number[]=[],sparks:number[]=[]
 function lightPoint(x:number,y:number,z:number){
  motes.push(x,y,z);sparks.push(random()*6.28,range(1.1,2.1),random())
 }
 const floor=(x:number,z:number)=>-10+.38*sin(x*.52+z*.13)+.18*cos(z*1.6)+.42*cos(x*.21-z*.34)
 // At 59 m even the clearest water here is over 99.8% opaque. End the
 // shelves there, keeping the foreground's original vertex spacing.
 const columns=light?30:62,rows=light?30:60
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
  const x=(i/columns-.5)*96,z=8-69*j/rows
  const p=reef.vertex(x,floor(x,z),z,.82,.16,0)
  if(i&&j)reef.quad(p-columns-2,p-columns-1,p-1,p)
 }
 // Irregular columns, broken ledges and silt-covered boulders.
 function stone(x:number,y:number,z:number,r:number,h:number,big=false){
  const steps=big?(light?9:14):7,levels=big?7:4,twist=random()*4
  const skew=range(-.36,.36)*r,tilt=range(-.18,.18),shade=range(.43,.88)
  let previous=0
  for(let j=0;j<=levels;j++){
   const t=j/levels,ring=j===levels?.016:Math.pow(1-t*t,.23)*(.98+.08*sin(t*19+twist))
   let start=0
   for(let i=0;i<steps;i++){
    const a=2*PI*i/steps+twist+.04*sin(t*11)
    const radius=ring*r*(1+.085*sin(3*a+twist)+.127*cos(4*a+t*3)+range(-.057,.057))
    const dx=radius*cos(a),dz=radius*sin(a)
    const n=reef.vertex(x+dx+t*skew,y+t*h+dx*tilt*t+range(-.034,.034)*h*ring,
      z+dz*.86,shade*(.31+.69*t),.52+.44*t,0)
    if(i===0)start=n
   }
   if(j)for(let i=0;i<steps;i++){
    const k=(i+1)%steps
    reef.quad(previous+i,start+i,previous+k,start+k)
   }
   previous=start
  }
  for(let i=1;i<steps-1;i++)reef.tri.push(previous,previous+i+1,previous+i)
 }
 function frond(x:number,y:number,z:number,h:number,coral:boolean){
  const angle=random()*6.28,lean=range(-.22,.22),w=coral?.053:range(.052,.15)
  const count=coral?4:9,hue=random()
  let prev=0
  for(let j=0;j<=count;j++){
   const f=j/count,arc=angle+f*3.4
   const px=x+h*(lean*f+.068*sin(f*6+angle)*f),pz=z+.063*h*cos(arc)*f
   const width=w*(.1+.9*sin(f*PI*.97)),dx=cos(arc)*width,dz=sin(arc)*width
   const a=weeds.vertex(px-dx,y+h*f,pz-dz,f,hue,coral?1:0)
   weeds.vertex(px+dx,y+h*f,pz+dz,f,hue,coral?1:0)
   flex.push(h*f*f,h*f*f)
   if(j)weeds.quad(prev,prev+1,a,a+1)
   prev=a
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<13;i++){
   const z=-8-i*4.25,x=side*(21.9+3.1*sin(i*.7+side*.8)+random()*2)
   const size=range(3.1,5.1),h=7.6+4.4*cos(i*.81+side)+range(0,4)
   stone(x,-12,z,size,h,true)
   stone(x+side*4,-12,z-2.5,size+1,h*1.27,true)
   for(let j=0;j<(light?4:8);j++){
    const px=x-side*range(1.1,5.3),pz=z+range(-2.9,2.9),r=range(.39,2.3)
    const b=floor(px,pz)-r*.48,l=r*range(.87,2.06)
    stone(px,b,pz,r,l)
    if(j%2===0)for(let k=0;k<(light?5:12);k++){
     const sx=px+range(-.58,.58),sz=pz+range(-.51,.51)
     const base=b+l*.76
     frond(sx,base,sz,range(.43,1.52),true)
     lightPoint(sx,base+range(.45,1.04),sz)
    }
   }
   // The foreground plants lean into the current around the edge of the lane.
   const bank=side*(i<3?range(9.8,12.7):range(15.8,18.3))
   for(let n=0;n<(light?9:22);n++){
    const sx=bank+range(-1.6,1.6),sz=z+range(-2.7,2.7)
    frond(sx,floor(sx,sz)-.27,sz,range(1.35,8.2),false)
   }
  }
 }
 for(let i=0;i<(light?85:245);i++){
  const x=range(-15,15),z=range(-55,2),r=.085+random()**3*.62
  stone(x,floor(x,z)-.66*r,z,r,r*range(.85,1.64))
 }
 draw('Basalt shelves',reef.finish(new T.BufferGeometry()),`
 #include <fog_pars_vertex>
 attribute vec3 tone;
 varying vec3 world,rock,n;
 void main(){
  world=position;rock=tone;n=normal;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,`
 #include <fog_pars_fragment>
 ${wave}
 ${path}
 uniform vec3 mouth;
 varying vec3 world,rock,n;
 void main(){
  vec2 uv=world.xz+world.y*vec2(.31,.65);
  vec3 grit=texture2D(field,uv*.29).rgb-.5;
  float strata=texture2D(field,uv*vec2(.077,.64)).b;
  float speck=texture2D(field,uv*1.27).b;
  vec3 face=normalize(n+grit*.31);
  float top=max(0.,dot(face,normalize(vec3(-slope.x,1.,-slope.y))));
  vec2 origin=entry(world);
  float caustics=caustic(origin);
  vec2 delta=(origin+vec2(8.,23.))*vec2(.068,.036);
  float pool=.18+.82*exp(-dot(delta,delta));
  float wash=.64+.54*speck+.37*strata+.18*grit.y;
  vec3 base=mix(vec3(.029,.098,.147),vec3(.008,.048,.077),rock.y);
  vec3 c=(.19+top*.84)*base*rock.x*wash;
  c+=vec3(.017,.187,.219)*top*pool*caustics;
  // An elongated shadow traverses the seabed before the jaw reaches it.
  vec2 under=(origin-entry(mouth)+vec2(0.,6.))*vec2(.17,.082);
  float shadow=1.-.89*(1.-smoothstep(.0,1.8,dot(under,under)));
  c*=mix(1.24,.185,dive)*(1.-.47*alarm)*shadow;
  gl_FragColor=vec4(c,1.);
  ${fogEnd}`)
 const kelp=weeds.finish(new T.BufferGeometry())
 kelp.setAttribute('flex',new T.Float32BufferAttribute(flex,1))
 draw('Laminaria and glass sponges',kelp,`
 #include <fog_pars_vertex>
 uniform float time;
 attribute float flex;
 attribute vec3 tone;
 varying vec3 tint;
 void main(){
  vec3 p=position;
  float k=p.z*.43+p.x*.2+time*.91;
  p.x+=flex*(.113*sin(k)+.067*cos(k*1.8+p.y*.44));
  p.z+=flex*.065*sin(k*.6+p.y*.61);
  tint=tone;
  vec4 mvPosition=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`,`
 #include <fog_pars_fragment>
 varying vec3 tint;
 uniform float time;
 void main(){
  vec3 c=mix(vec3(.001,.012,.014),vec3(.006,.091,.072),tint.y*tint.x);
  c+=tint.z*pow(tint.x,3.)*vec3(.029,.38,.52)*(.65+.25*sin(time*1.7+tint.y*7.));
  gl_FragColor=vec4(c*(1.-.73*dive)*(1.-.67*alarm),1.);
  ${fogEnd}`)

 // Tapered cross-sections, paired pectorals, swept dorsal and asymmetrical
 // caudal lobes. Only the posterior body travels with the tail stroke.
 function school(kind:'mackerel'|'bream'|'shark',count:number){
  const shark=kind==='shark',deep=kind==='bream',h=deep?.174:shark?.078:.087
  const body=shape(),sides=shark?12:6
  const rings=shark?
   [[.5,.04],[.46,.36],[.36,.71],[.21,.97],[.08,1],[-.13,.77],[-.26,.46],[-.37,.185],[-.44,.14]]:
   [[.5,.02],[.41,.57],[.21,.96],[-.06,.96],[-.31,.24],[-.39,.18]]
  let last=0
  for(const [x,r] of rings){
   let start=0
   for(let j=0;j<sides;j++){
    const a=2*PI*j/sides
    const index=body.vertex(x,sin(a)*r*h,cos(a)*r*(shark?.086:.056),.5-.5*sin(a),0,0)
    if(!j)start=index
   }
   if(x!==.5)for(let j=0;j<sides;j++){
    const k=(j+1)%sides
    body.quad(last+j,start+j,last+k,start+k)
   }
   last=start
  }
  type Pt=[number,number,number]
  function fin(a:Pt,b:Pt,c:Pt,shade=.34){
   body.tri.push(body.vertex(...a,shade,1,0),body.vertex(...b,shade,1,0),body.vertex(...c,shade,1,0))
  }
  fin([.104,h*.8,0],[-.044,h*(shark?2.45:1.43),0],[-.145,h*.58,0])
  if(shark)fin([-.24,.025,0],[-.312,.067,0],[-.331,.012,0])
  for(const s of [-1,1]){
   fin([.27,-.015,.043*s],[shark?-.012:.046,-h*.91,(shark?.269:.112)*s],[.095,-.031,.04*s],.61)
   if(shark){
    fin([-.11,-.028,.04*s],[-.228,-.066,.099*s],[-.19,-.028,.026*s])
    // Short gill slits and a dark lateral eye against the silver belly.
    for(let i=0;i<5;i++){
     const x=.305-i*.014,z=(.072+i*.0022)*s
     fin([x,.015,z],[x-.009,-.029,z],[x-.005,.014,z],-.7)
    }
    fin([.395,.008,.055*s],[.377,.003,.055*s],[.384,.016,.055*s],-.86)
   }
  }
  const joint:Pt=[-.41,0,0],fork:Pt=[-.506,.011,0]
  fin([-.354,h*.2,0],[shark?-.625:-.56,shark?.185:.111,0],joint)
  fin(joint,[shark?-.625:-.56,shark?.185:.111,0],fork)
  fin([-.354,-h*.2,0],[shark?-.544:-.56,-.11,0],joint)
  fin(joint,[shark?-.544:-.56,-.11,0],fork)
  const geo=body.finish(new T.InstancedBufferGeometry()),route:number[]=[],offset:number[]=[],size:number[]=[]
  geo.instanceCount=count
  for(let i=0;i<count;i++){
   const k=i%3,sign=k===1?-1:1
   // Keep the rear silhouettes inside the fog's useful depth. Beyond
   // 59 m less than 0.04% of their light reaches the submerged camera.
   const z=shark?[-22,-29.5,-37.5,-40,-46][i]:-(19+10*k+(deep?7:0))
   const y=shark?[7.7,-3,3.2,9,3.6][i]:(deep?[-5.46,7.8,-4.1]:[5,4.12,-6.1])[k]
   route.push((k-1)*(shark?3.5:6),y,z,shark?12:8.6)
   const f=random(),span=Math.sqrt(Math.max(.01,1-(2*f-1)**2))
   offset.push(shark?0:(f-.5)*8,shark?0:range(-1.28,1.28)*span,shark?0:range(-1.9,1.9)*span,random()*6.28)
   size.push(shark?range(3.75,5.25):range(.29,deep?.7:.55),shark?i*2.71+.28:k*2.7+(deep?1:0),
     sign*(shark?.126:.208),shark?1:range(.7,1.15))
  }
  if(!shark)spreadSchool(offset,size,route[3])
  for(const [attribute,data] of Object.entries({route,offset,size})){
   geo.setAttribute(attribute,new T.InstancedBufferAttribute(new Float32Array(data),4))
  }
  draw(kind,geo,`
  #include <fog_pars_vertex>
  uniform float time;
  uniform float alarm;
  uniform vec3 mouth;
  attribute vec4 route,offset,size;
  attribute vec3 tone;
  varying vec3 colour;
  void main(){
   // Along-track spacing is a phase delay, not a rigid offset swung
   // around the leader. Each lane follows its own analytic tangent.
   float clockTime=${reduced?'time*.32':'time'};
   float dir=sign(size.z);
   float a=clockTime*size.z+size.y+dir*offset.x/route.w;
   float sa=sin(a),ca=cos(a),heave=2.7*a+offset.w;
   float rx=route.w+dir*offset.z,rz=.39*route.w+dir*offset.z;
   vec3 path=route.xyz+vec3(rx*sa,offset.y+.75*cos(1.78*a)+.12*sin(heave),rz*ca);
   vec3 tangent=vec3(rx*ca,-1.335*sin(1.78*a)+.324*cos(heave),-rz*sa)*dir;
   vec3 away=path-mouth;
   float flee=(1.-smoothstep(6.,17.,length(away)))*alarm*${reduced?'.06':shark?'.16':'1.'};
   away.y*=.38;
   path+=away*(.24*flee);
   vec3 forward=normalize(tangent+away*(.082*flee));
   vec3 lateral=normalize(cross(forward,vec3(0.,1.,0.)));
   vec3 up=cross(lateral,forward);
   vec3 p=position;
   // Smaller bodies beat faster. Roll the fins and tail into the bend
   // without shearing the cross section or tilting the entire shoal.
   float stroke=clockTime*(${shark?'4.35-.21*size.x':'10.8-3.1*size.x'})+offset.w+sa*ca+.65*flee;
   p.z+=smoothstep(.0,.63,-p.x)*(.14+.035*flee)*sin(stroke+p.x*4.);
   float lean=dir*(.045+.21*sa*sa)+.06*sin(heave);
   vec2 roll=normalize(vec2(1.,lean));
   p.yz=vec2(dot(p.yz,roll),p.z*roll.x-p.y*roll.y);
   vec3 point=path+size.x*(forward*p.x+up*p.y+lateral*p.z);
   vec3 albedo=mix(${shark?'vec3(.001,.008,.017),vec3(.024,.068,.084)':
    deep?'vec3(.005,.046,.069),vec3(.06,.274,.197)':'vec3(.003,.051,.096),vec3(.17,.33,.41)'},tone.x);
   // Silver reads broadside through the murk. No strobing with tailbeats.
   float facing=dot(forward,normalize(cameraPosition-path));
   float flank=1.-facing*facing;
   float glint=flank*flank*(.12+.18*sin(heave)*sin(heave))*(1.-tone.y);
   colour=max(vec3(.0005),albedo*size.w+glint*vec3(.24,.48,.58)*${shark?'.021':'.75'});
   vec4 mvPosition=modelViewMatrix*vec4(point,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,`
  #include <fog_pars_fragment>
  varying vec3 colour;
  void main(){
   gl_FragColor=vec4(colour*.35,1.);
   ${fogEnd}`)
 }
 school('mackerel',light?62:141)
 school('bream',light?41:96)
 school('shark',light?3:5)

 // World-space sheets of forward-scattered light, occluded by solid meshes.
 const beams=shape()
 for(let i=0;i<(light?8:16);i++){
  const z=range(-44,-14),x=range(-14,2),w=i%4?range(.36,1.56):3.74
  const spread=w*range(1.61,2.14),dx=22.97*slope.x,dz=22.97*slope.y
  const a=beams.vertex(x-w,12.97,z,-1,1,i)
  beams.vertex(x+w,12.97,z,1,1,i)
  beams.vertex(x+dx-spread,-10,z+dz,-1,0,i)
  beams.vertex(x+dx+spread,-10,z+dz,1,0,i)
  beams.quad(a,a+1,a+2,a+3)
 }
 draw('Sun columns',beams.finish(new T.BufferGeometry()),`
 attribute vec3 tone;
 varying vec3 uvw;
 varying float transmission;
 uniform float time;
 ${path}
 void main(){
  vec3 p=position;
  p.x+=.49*sin(time*.27+tone.z)+.24*cos(.63*time);
  vec2 opening=(entry(p)+vec2(8.,23.))*vec2(.079,.042);
  float pool=exp(-dot(opening,opening));
  float reach=length(cameraPosition-p);
  transmission=(.23+1.31*pool)*exp(-.036*(13.-p.y)-.029*max(0.,reach-14.));
  uvw=tone;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,`
 uniform float time;
 uniform float dive;
 uniform float alarm;
 uniform sampler2D field;
 varying vec3 uvw;
 varying float transmission;
 void main(){
  vec2 u=vec2(uvw.x*.19+uvw.z*.214+.016*time,uvw.y*.061+.014*time);
  vec2 v=texture2D(field,u).rg;
  float halo=1.-abs(uvw.x);
  float veil=halo*halo*smoothstep(.0,.56,uvw.y)*(.24+.76*v.r*v.g);
  float strength=transmission*veil*mix(.37,.089,dive)*(1.-.69*alarm);
  gl_FragColor=vec4(.09+.16*uvw.y,.68+.11*uvw.y,1.,strength);
 }`,true)
 const particles=light?720:1850
 for(let i=0;i<particles;i++){
  motes.push(range(-27,27),range(-10,13),range(-55,1))
  sparks.push(random()*6.28,random()*.72,random())
 }
 // Entrained air in the first few metres. Reuse the snow pass and drop
 // its trailing vertices from the draw range once the air has surfaced.
 const snowCount=motes.length/3,airCount=reduced?0:light?72:168
 for(let i=0;i<airCount;i++){
  const a=random()*6.28,r=range(.43,2.4)
  motes.push(Math.sin(a)*r,range(1.7,6.8),-2.95+r*Math.cos(a))
  sparks.push(a,-range(.21,1),random())
 }
 const snow=new T.BufferGeometry()
 snow.setAttribute('position',new T.Float32BufferAttribute(motes,3))
 snow.setAttribute('spark',new T.Float32BufferAttribute(sparks,3))
 draw('Marine snow and bioluminescence',snow,`
 attribute vec3 spark;
 uniform vec2 flow;
 uniform float time;
 uniform float alarm;
 uniform vec3 mouth;
 varying vec4 tint;
 varying float bubble;
 ${path}
 void main(){
  vec3 p=position;
  bool reef=spark.y>1.;
  bubble=float(spark.y<0.);
  float phase=spark.x;
  if(bubble>0.){
   p.y+=time*(1.12+spark.z*1.39);
   p.x+=.115*sin(time*5.4+phase);
   p.z+=.08*cos(time*4.9+phase);
  }else if(!reef){
   p.y=mod(p.y+10.-time*(.065+.14*spark.z),23.)-10.;
   p.x+=.73*cos(time*.51+phase)+.42*sin(time*.19+position.z);
   p.z+=.52*sin(time*.37+phase);
   if(flow.x!=0.){
    float spin=flow.x*(1.-smoothstep(2.,21.,length(p-mouth)));
    p.xy=mouth.xy+mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(p.xy-mouth.xy);
    p.x+=1.65*flow.x;
   }
   // Flecks spiral into the advancing pressure front. Anchored coral stays put.
   vec3 toMouth=mouth-p;
   float pull=${reduced?'0.':'alarm*(1.-smoothstep(3.,16.,length(toMouth)))'};
   p+=pull*(toMouth*.46+vec3(-toMouth.y,toMouth.x,0.)*.29);
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float d=max(.3,-mv.z);
  float pulse=.68+.28*sin(time*1.7+phase);
  tint=reef?vec4(mix(vec3(.09,.58,1.),vec3(.11,1.,.68),spark.z),pulse):
   vec4(.58,.88,1.,.38*pulse*smoothstep(.4,3.,d));
  tint.w*=exp(-d*(reef?.057:.034))*(reef?.64-.54*alarm:1.+.36*alarm);
  if(reef&&flow.y>0.){
   float wake=1.-smoothstep(0.,2.8,abs(p.z-mouth.z));
   vec3 flash=flow.y>2.5?vec3(.69,1.,.34):flow.y>1.5?vec3(.84,.34,1.):vec3(.23,.94,1.);
   tint.rgb=mix(tint.rgb,flash,.54+.4*wake);
   tint.w+=.16*wake;
  }
  if(!reef&&bubble==0.){
   // The same ray that reaches the floor lights suspended particles.
   // Fade sinking flecks on both sides of their vertical wrap.
   vec2 opening=(entry(p)+vec2(8.,23.))*vec2(.079,.042);
   float lit=exp(-dot(opening,opening));
   tint.rgb*=mix(vec3(.39,.68,.84),vec3(.85,1.,1.),lit);
   tint.w*=(.52+1.28*lit)*smoothstep(-10.,-8.6,p.y)*(1.-smoothstep(11.6,13.,p.y));
  }
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp((reef?96.:32.)*spark.y/d,reef?3.:1.3,reef?15.:5.);
  if(bubble>0.){
   tint=vec4(.55,.91,1.,.52*(1.-smoothstep(.72,2.65,time))*smoothstep(.4,1.3,d));
   gl_PointSize=clamp(-62.*spark.y/d,3.,26.);
  }
 }`,`
 varying vec4 tint;
 varying float bubble;
 void main(){
  vec2 p=gl_PointCoord-.5;
  float k=max(0.,1.-4.*dot(p,p));
  float glow=k*k*k;
  if(bubble>0.){
   float rim=1.-smoothstep(.025,.146,abs(length(p)-.33));
   float glint=1.-smoothstep(.035,.124,length(p+vec2(.17,.21)));
   glow=rim*(.48-.83*p.y)+glint*.56;
  }
  gl_FragColor=vec4(tint.rgb,tint.a*glow);
 }`,true,true)

 return {
  tick(t:number,depth:number,danger:number,nose:T.Vector3,current=0,form=0){
   flow.value.set(reduced?0:current,form)
   time.value=reduced?0:t
   animals.value=t
   snow.setDrawRange(0,snowCount+(t<2.65?airCount:0))
   dive.value=T.MathUtils.clamp(depth,0,1)
   alarm.value=T.MathUtils.clamp(danger,0,1)
   mouth.value.copy(nose)
  },
  dispose(){
   root.removeFromParent()
   for(const resource of resources)resource.dispose()
   resources.length=0
   root.clear()
  }
 }
}
