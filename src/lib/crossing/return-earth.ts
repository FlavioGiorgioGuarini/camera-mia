import * as T from 'three'

// A shared fault in unit-sphere coordinates. A latitude strip has exactly
// the same end points as the two hemispheres, including the low-detail LOD.
function fault(y:number){
 return (1-y*y)*(.026*Math.sin(y*9+.27)+.013*Math.sin(y*23-1.6)+.006*Math.sin(y*45+.7))
}
function shear(geo:T.SphereGeometry){
 const {radius,widthSegments:n,heightSegments:m}=geo.parameters
 const {position:p,uv,normal}=geo.attributes
 if(radius===50){
  // Save the distance before shearing so the thermal rim follows the
  // jagged meridian all the way to both poles.
  const distance=Float32Array.from({length:p.count},(_,i)=>Math.abs(p.getX(i))/radius)
  geo.setAttribute('cutDistance',new T.BufferAttribute(distance,1))
 }
 for(let j=1;j<m;j++){
  const f=fault(Math.cos(j*Math.PI/m))
  for(let i=0;i<=n;i++){
   const k=j*(n+1)+i,x=p.getX(k)/radius
   if(Math.abs(x)>=.34)continue
   const y=p.getY(k)/radius,z=p.getZ(k)/radius
   const a=x+f*(1-Math.abs(x)/.34)**2
   const b=Math.sqrt((1-a*a)/(1-x*x))
   p.setXYZ(k,a*radius,b*y*radius,b*z*radius)
   normal.setXYZ(k,a,b*y,b*z)
   // Keep the map fixed on the round, healed planet. The signed angular
   // difference avoids a wrap discontinuity at the international date line.
   const delta=Math.atan2(z*(a-x*b),x*a+z*z*b)
   uv.setXY(k,uv.getX(k)+delta/(2*Math.PI),uv.getY(k)+(Math.asin(T.MathUtils.clamp(b*y,-1,1))-Math.asin(y))/Math.PI)
  }
 }
}

// The solid cross sections and the vapour bridge reuse the same local axes.
// Narrow strips avoid a singular spoke fan or a separate mesh for each layer.
function strip(rows:number,steps:number,gas:boolean){
 const g=new T.BufferGeometry(),pos:number[]=[],field:number[]=[],idx:number[]=[]
 for(let j=0;j<=rows;j++){
  const a=j*Math.PI/rows,y=Math.cos(a),x=fault(y),k=Math.sqrt(1-x*x)
  for(let i=0;i<=steps;i++){
   const t=i*2/steps-1,z=Math.sin(a)*t
   pos.push(50*x,50*y*k,gas?0:50*z*k)
   field.push(gas?t:z,y)
   if(i&&j){
    const c=j*(steps+1)+i,b=c-steps-2
    // The arc faces the pilot along +Z. Its rows run north to south,
    // unlike the cross sections that span the front and back of the cut.
    if(gas)idx.push(b,c,b+1,b,c-1,c)
    else idx.push(b,b+1,c,b,c,c-1)
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(field,2));g.setIndex(idx)
 g.boundingSphere=new T.Sphere(new T.Vector3(),55)
 return g
}

// Mip-filter the mineral grain along the foreshortened axis of the cut.
// One deterministic 16 KiB tile for both plates and the gas between them.
function grain(){
 const a=new Uint8Array(64*64*4)
 let value=47869
 for(let i=0;i<a.length;i++){
  value=(Math.imul(value,1664525)+1013904223)>>>0
  a[i]=value>>>24
 }
 const t=new T.DataTexture(a,64,64)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.needsUpdate=true
 return t
}

const surface=`
 uniform float hand,opening,flow,energy;
 uniform sampler2D rock;
 varying vec2 field;
 void main(){
  vec2 p=field;
  float r=length(p);
  // A common large contour and different extrusion, flow and inclusions
  // on either face. Keep the two boundaries in register when they cool.
  vec2 drift=vec2(hand*.057,-.033)*flow;
  vec2 plates=texture2D(rock,(p*5.+drift)/64.).rg-.5;
  vec2 folded=p+plates*.124;
  vec4 vein=texture2D(rock,(folded*14.+hand*12.+drift*2.)/64.);
  vec3 ore=texture2D(rock,(folded*35.+vein.rg*1.27+hand*7.)/64.).rgb;
  float seam=r+.033*plates.r+.014*(vein.g-.5);
  float aa=clamp(.65*fwidth(r),.005,.046);
  float strata=sin(28.*seam+3.1*vein.r+1.6*plates.g);
  float crust=smoothstep(.949-aa,.974+aa,seam);
  float iron=1.-smoothstep(.172-aa,.204+aa,seam);
  float metal=1.-smoothstep(.518-aa,.563+aa,seam);
  float cells=vein.b*.68+ore.r*.32;
  float split=1.-smoothstep(.009,.058+aa,abs(vein.r-.53+.15*plates.g));
  float lava=smoothstep(.32,.89,cells+.13*strata+.17*plates.g);
  vec3 ember=mix(vec3(.026,.010,.009),vec3(.59,.064,.012),lava);
  vec3 basalt=vec3(.009,.017,.031)*(.46+ore.b*1.04)+vec3(.017,.011,.008)*vein.a;
  vec3 mantle=mix(ember,basalt,crust)+split*vec3(.69,.17,.036)*(.16+.8*lava)*(1.-.91*crust);
  vec3 liquid=mix(vec3(.42,.047,.008),vec3(1.,.53,.125),clamp(.17+cells*.81+.18*strata,0.,1.));
  vec3 seed=vec3(1.,.87,.55)*(.84+.16*ore.g);
  // The starboard key reveals the cool minerals in the crust. The
  // opposing face stays in shadow except for the incandescent veins.
  mantle*=mix(vec3(.86,.61,.58),vec3(1.,1.16,1.3),.5+.5*hand);
  mantle+=vec3(.014,.028,.054)*max(0.,hand)*crust;
  vec3 color=mix(mantle,mix(liquid,seed,iron),metal);
  float boundary=1.-smoothstep(.005,.030+aa,abs(seam-.54));
  color+=vec3(.39,.17,.065)*boundary;
  // A thin ice-blue welding front cools from the surface towards the iron.
  float weld=1.-smoothstep(.009,.039+aa,abs(seam-opening));
  color*=mix(.48,1.,smoothstep(.01,.50,opening))*(.78+.22*energy);
  color+=vec3(.14,.55,.72)*energy*weld*4.*opening*(1.-opening);
  color+=vec3(.044,.094,.15)*smoothstep(.969,1.,r)*(.42+.74*ore.g);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`

const gasShader=`
 uniform float opening,flow,energy;
 uniform sampler2D rock;
 varying vec2 field;
 void main(){
  vec2 p=field;
  float u=abs(p.x),v=abs(p.y);
  vec2 wind=texture2D(rock,(p*vec2(2.4,8.)-vec2(0.,flow*.24))/64.).rg-.5;
  float t=p.y+.093*wind.x+.035*p.x*wind.y;
  float filaments=texture2D(rock,vec2(p.x*3.+wind.x,t*24.-flow*.11)/64.).g;
  float arc=1.-smoothstep(.004,.023+fwidth(t),abs(t-.052*sin(5.*p.x+flow*.29)));
  float dust=exp(-6.*v)*(.36+.92*filaments);
  float reflection=(.19+.57*smoothstep(.43,1.,u))*(.36+filaments);
  vec3 heat=vec3(1.,.28,.062)*dust+reflection*vec3(.39,.051,.009);
  vec3 plasma=mix(vec3(1.,.72,.38),vec3(.28,.82,1.),1.-opening);
  heat+=plasma*arc*(.43+.4*filaments);
  float a=energy*(1.-smoothstep(.51,.95,v))*smoothstep(.0,.13,opening);
  gl_FragColor=vec4(heat,.70*a);
  #include <colorspace_fragment>
 }`

export function earthSeam(high:boolean){
 const rows=high?92:46
 const shared={rock:{value:grain()},flow:{value:0},energy:{value:1},opening:{value:1}}
 const plate=strip(rows,high?6:4,false)
 const faces:T.Mesh[]=[]
 function expose(g:T.Group,s:number){
  const m=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{...shared,hand:{value:s}},fragmentShader:surface,
   vertexShader:`
    varying vec2 field;
    uniform float opening,hand;
    void main(){
     field=uv;
     vec3 p=position;
     float inset=max(0.,1.-length(uv));
     // The hot centre bows into the opening. The outer rim never moves
     // away from the shell and all displacement vanishes at closure.
     p.x-=opening*hand*inset*(.74+.13*inset+.05*hand);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`
  })
  const section=new T.Mesh(plate,m)
  section.name=s<0?'Western mantle':'Eastern mantle'
  g.add(section);faces.push(section)
 }
 const vapour=new T.Mesh(strip(rows,1,true),new T.ShaderMaterial({
  uniforms:shared,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fragmentShader:gasShader,
  vertexShader:`
   varying vec2 field;
   uniform float opening;
   void main(){
    field=uv;
    float a=opening*.15;
    vec3 p=position;
    // Rotate each endpoint around the same axis as its hemisphere.
    p.xy=vec2(p.x*cos(a)+uv.x*(opening*10.+p.y*sin(a)),p.y*cos(a)-uv.x*p.x*sin(a));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`
 }))
 vapour.name='Recombination arc'
 function open(v:number){
  shared.opening.value=v
  vapour.visible=v>0
  for(const face of faces)face.visible=v>0
 }
 function advance(dt:number,reduced:boolean,mild:boolean){
  if(!reduced)shared.flow.value+=dt*(mild?.5:1)
  shared.energy.value=mild?.54:reduced?.72:1
 }
 return {shear,expose,vapour,open,advance,air:{flow:shared.flow,opening:shared.opening,energy:shared.energy}}
}
