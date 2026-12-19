import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {workshop} from './theatre-ornaments.ts'
import {annexes} from './theatre-annex.ts'
import {shellCurve,shellZ} from './theatre-map.ts'
import {galleryFinishes} from './theatre-loggia.ts'
import {wings,canopyLight} from './theatre-wings.ts'

const {PI,sin,cos,abs}=Math,tau=2*PI
const bone=0xf5dfba,ivory=0xffefcf,red=0x9b142f,wine=0x560d22,gold=0xe6b35a,brass=0xb68140,umber=0x6a3d26

// A bay is 3 m on the sides, π/11 radians on the semicircle.
function edge(bay:number,r:number){
 const theta=T.MathUtils.clamp((bay-9.5)*PI/11,-PI/2,PI/2)
 return {x:r*sin(theta),z:r*cos(theta)+3*Math.min(0,bay-4,15-bay),theta}
}
type Point=[number,number,number,number?,number?]
function surface(n:number,m:number,point:(u:number,v:number)=>Point){
 const pos:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const [x,y,z,s=i/n,t=j/m]=point(i/n,j/m)
  pos.push(x,y,z);uv.push(s,t)
  const k=j*(n+1)+i
  if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
function coloured(g:T.BufferGeometry,hex:number){
 const pigment=new T.Color(hex),n=g.getAttribute('position').count
 const rgb=new Float32Array(n*3)
 for(let i=0;i<n;i++)pigment.toArray(rgb,i*3)
 return g.setAttribute('color',new T.BufferAttribute(rgb,3))
}
// Scalloped acoustic ports under the fresco. Paint one full-size bay
// instead of modelling thirty-six sets of nested reliefs and louvers.
function lantern(high:boolean){
 const n=high?256:128,bytes=new Uint8ClampedArray(n*n*4)
 const {exp,hypot,sqrt,max,min}=Math
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const y=(j+.5)/n,x=(i+.5)/n-.5,a=abs(x),k=(j*n+i)*4
  const radius=hypot(x,(y-.248)*1.13),arch=y-.124-.486*sqrt(max(0,1-(a/.435)**2))
  const vein=.484-a-(1-y)*.34
  const inset=min(arch*-.81,.43-a)
  const rhombus=abs(y-.75)+a*1.72
  const ray=1.3*exp(-5.6*(x*x+y*y))
  const plaster=.58-.33*y+.18*cos(x*8)+.065*sin(y*76)*cos(x*29)
  const brass=abs(inset)<.026||abs(vein)<.03||abs(rhombus-.108)<.017||a>.481||y<.059
  const bright=.38+ray+plaster+.19*cos(180*inset)
  let r=brass?193*bright:156*plaster+132*ray
  let g=brass?137*bright:76*plaster+39*ray
  let b=brass?61*bright:43*plaster+27*ray
  if(radius<.205){
   const grate=.52+.32*sin(247*y)
   const lip=.68+.28*sin(191*radius)+.36*(.25-y)
   r=radius<.151?23*grate:212*lip
   g=radius<.151?21*grate:155*lip
   b=radius<.151?25*grate:89*lip
  }
  bytes[k]=r;bytes[k+1]=g;bytes[k+2]=b;bytes[k+3]=255
 }
 const map=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
 map.name='IX · Tamburo traforato';map.wrapS=T.RepeatWrapping
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
 map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

// Bake the amber cone, off-centre grazing falloff and moulding reveals once.
// One opaque plaster layer replaces the stack of additive light cards.
const veneer=new Map<boolean,Uint8Array>()
export function* paintShell(high:boolean):Generator<void,Uint8Array>{
 const prior=veneer.get(high)
 if(prior)return prior
 const w=high?128:64,h=w*4,pixels=new Uint8ClampedArray(4*w*h)
 const {exp,min,max,sqrt}=Math
 const smooth=T.MathUtils.smoothstep
 // One shared marquetry panel. Keep both inlays inside the column
 // footprints so the woodwork also reads from the stalls. Work in
 // fractions of a half-width, allowing for the 8.73 m vertical span.
 const grain=new Float32Array(w),groove=new Float32Array(w)
 for(let i=0;i<w;i++){
  const u=(i+.5)/w*2-1
  grain[i]=.032*sin(43*u)+.026*sin(77*u+.12)+.024*cos(26*u)
  groove[i]=.048*sin(PI*13*u)-.122*max(0,cos(PI*13*u))**8
 }
 let seed=1903
 for(let j=0;j<h;j++){
  const y=(j+.5)/h
  const drift=.016*sin(14*y)+.007*cos(23*y)
  const cut=max(y-.803,.146-y,0)*7.69
  const bead=.5+.5*cos(y*tau*55)
  const slope=.94+.15*smooth(y,.08,.23)-.16*smooth(y,.73,.96)
  for(let i=0;i<w;i++){
   const x=(i+.5)/w*2-1,u=abs(x),k=(j*w+i)*4
   const arch=.832+.115*sqrt(max(0,1-(u/.87)**2))
   const inset=min((.87-u)*.13,arch-y,y-.063)
   const penumbra=.6+.4*T.MathUtils.smoothstep(inset,-.016,.031)
   const relief=inset<-.008?.69:inset<-.004?1.27:inset<.002?.54:inset<.007?1.09:1
   const feather=.4+.6*T.MathUtils.smoothstep(y,.028,.14)
   const insetArc=cut?sqrt(x*x+cut*cut):u
   const d=.624-insetArc
   const bevel=smooth(d,-.053,-.03)*(1-smooth(d,-.03,-.01))
   const flute=groove[i]*smooth(d,.012,.09)
   const wood=grain[i]+.031*sin(71*(u+drift)+2*cos(16*u))
   const shade=penumbra*relief*feather*(1-.46*y)*slope*
    (.924+wood+flute-.29*bevel-.18*(1-smooth(d,-.14,-.046)))
   const beam=(x-.062*y)/(.19+1.23*y)
   const light=exp(-beam*beam-((y-.184)**2)*7.3)*shade
   const flame=exp(-x*x*18-((y-.121)**2)*76)
   const dust=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)*8
   // A narrow brass fillet with pins and a sunburst inside each arch.
   const rim=(1-smooth(abs(d),.009,.029))*(.61+.28*bead)
   const lip=.47*(1-smooth(abs(d-.064),0,.017))
   let gilt=max(rim,lip)
   if(cut>0&&insetArc<.56){
    const fan=cos(17*Math.atan2(x,cut))
    const ribs=smooth(fan,.24,.92)*(1-smooth(insetArc,.286,.55))
    gilt=max(gilt,.41*ribs,.71*(1-smooth(abs(insetArc-.13),0,.04)))
   }
   const trim=gilt*(.83+.35*light-.21*y)
   pixels[k]=(171*shade+179*light+44*flame)*(1-.66*gilt)+222*trim+dust
   pixels[k+1]=(58*shade+115*light+64*flame)*(1-.63*gilt)+158*trim+dust
   pixels[k+2]=(41*shade+59*light+47*flame)*(1-.56*gilt)+73*trim+dust
   pixels[k+3]=255
  }
  // Share the opening's time budget with the audience and the geometry.
  if((j+1)%32===0)yield
 }
 const baked=new Uint8Array(pixels.buffer)
 veneer.set(high,baked)
 return baked
}

function acousticShell(high:boolean){
 const steps=paintShell(high)
 let result=steps.next()
 while(!result.done)result=steps.next()
 const w=high?128:64
 const map=new T.DataTexture(result.value,w,w*4)
 map.name='IX · Conchiglia acustica';map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

export function theatreHall(scene:T.Scene,high:boolean){
 const set=workshop(scene,high,'IX · Sala')
 const {hall,maps,finish,ivoryPlaster,gilt,timber,relief,velvet,light,crystal,lit,cube,plane,ball,shaft,bevel,local,place,box,sconce,submit}=set
 const gallery=galleryFinishes(set,high)
 annexes(set,high)
 function at(bay:number,r:number,y:number){
  const p=edge(bay,r)
  local.makeRotationY(p.theta).setPosition(p.x,y,p.z)
 }
 const white=0xffffff,divisions=high?5:3
 // Tessellate only the semicircle. The side walls are straight, so one
 // quad can carry the full UV span of all four bays on either side.
 function ribbon(r:number,y:number,R:number,Y:number,from=0,to=19,repeat=1){
  const bays=[from]
  for(let i=4*divisions;i<=15*divisions;i++){
   const a=i/divisions
   if(a>from&&a<to)bays.push(a)
  }
  bays.push(to)
  return surface(bays.length-1,1,(u,v)=>{
   const a=bays[Math.round(u*(bays.length-1))],{x,z}=edge(a,v?R:r)
   return [x,v?Y:y,z,repeat*a,v]
  })
 }
 function tier(g:T.BufferGeometry,mat:T.Material,c:number,first=1,last=7){
  for(let j=first;j<=last;j++)place(g,mat,c,0,3*j,0)
 }
 // Each gilded profile keeps its sharp normals. Bake their colours once
 // and instance a single combined section up the full seven storeys.
 const metal=finish(.34,.48);metal.vertexColors=true
 const cast:T.BufferGeometry[]=[],rimFabric:T.BufferGeometry[]=[]
 function rail(r:number,y:number,R:number,Y:number,c:number,mat:T.Material=gilt){
  const strip=ribbon(r,y,R,Y)
  if(mat===gilt)cast.push(coloured(strip,c))
  else if(mat===velvet&&c===red)rimFabric.push(strip)
  else tier(strip,mat,c)
 }
 // Shape the pleats and their gold piping together. The wings share the
 // existing two batches, even on the first tier and in the double canopy.
 const hem=(u:number)=>2.55-.27*Math.pow(abs(cos(u*PI)),4)-.083*(1-cos(u*4*PI))
 const flute=(u:number)=>.5+.5*cos(tau*(high?7:4)*u)
 // On the light tier, reuse the triangles from nearly straight hem
 // segments for the ties. Keep all crests, troughs and silhouette turns.
 const knots=Array.from({length:high?29:17},(_,i)=>i/(high?28:16))
  .filter((u,i)=>high||i%2===0||abs(hem(u)-.5*(hem(u-1/16)+hem(u+1/16)))>.007)
 const folds=knots.length-1,knot=(u:number)=>knots[Math.round(u*folds)]
 const cloth=(n:number,m:number,shape:(u:number,v:number)=>Point,shade:(u:number,v:number)=>number)=>{
  const g=surface(n,m,shape),tints=new Float32Array((n+1)*(m+1)*3)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const k=3*((n+1)*j+i),a=shade(i/n,j/m)
   tints[k]=a;tints[k+1]=a;tints[k+2]=a
  }
  return g.setAttribute('color',new T.BufferAttribute(tints,3))
 }
 const panels=[cloth(folds,1,(t,v)=>{
  const u=knot(t)
  return [u-.5,v?2.77:hem(u),-.057*flute(u)*(1-.32*v),u*2,v*.42]
 },(t,v)=>(.73+.62*flute(knot(t)))*(1-.46*v))]
 const trim=[surface(folds,1,(t,v)=>{
  const u=knot(t)
  return [u-.5,hem(u)-.023+.043*v,-.057*flute(u)]
 })]
 for(const side of [-1,1]){
  const wing=(u:number,v:number):Point=>[
   side*(.478-u*(.038+.064*v*v)),.968+1.516*v,
   .078-.038*v+.021*cos(u*4*PI),u*.28,v
  ]
  const rows=high?2:1
  panels.push(cloth(high?8:4,rows,wing,(u,v)=>(.73-.26*cos(u*4*PI))*(1-.29*v)))
  // Follow each fold at the cut of the actual cloth. A straight tie
  // disappears into both valleys on the lower tessellation.
  trim.push(surface(4,1,(u,v)=>{
   const h=(.376+.035*v-.016*sin(PI*u))*rows
   const [x,y,z]=wing(u,0),[a,b,c]=wing(u,1/rows)
   return [x+(a-x)*h,y+(b-y)*h,z+(c-z)*h-.011]
  }))
 }
 const arch=mergeGeometries(panels),piping=mergeGeometries(trim)
 // Stall floor, stage and balcony galleries. The passage behind each box
 // spans r=12.3..14 and the rear opening spans x=-2.3..2.3 on every floor.
 const stalls=new T.Shape()
 stalls.moveTo(-14,-12);stalls.lineTo(14,-12);stalls.absarc(0,0,14,0,PI,false);stalls.closePath()
 const floor=new T.ShapeGeometry(stalls,high?70:38).rotateX(PI/2)
 const vertex=floor.getAttribute('position'),uv=floor.getAttribute('uv')
 for(let i=0;i<vertex.count;i++)uv.setXY(i,vertex.getX(i)/3.3,vertex.getZ(i)/1.4)
 // Warm pools along the wall are baked into the parquet illumination.
 // The centre runner and its two brass edges stay flush with the ground,
 // including the fallen programmes at the far end of the aisle.
 const parquet=timber.clone()
 const threshold={value:new T.Vector2()}
 parquet.onBeforeCompile=shader=>{
  shader.uniforms.thresholdLight=threshold
  shader.vertexShader='varying vec2 stall;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n stall=position.xz;')
  shader.fragmentShader='varying vec2 stall;\nuniform vec2 thresholdLight;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float aisle=abs(stall.x);
   float falloff=abs(length(vec2(aisle,max(0.,stall.y)))-10.85);
   float bay=stall.y>0.?atan(aisle,stall.y)*7.:stall.y*2.0943951;
   float pool=(.72+.28*cos(bay))/(1.+1.28*falloff*falloff);
   float shade=1.-.53*smoothstep(8.13,13.8,length(vec2(aisle,max(0.,stall.y))));
   float stage=.86/(1.+.23*pow(abs(stall.y+11.64),2.)+.026*aisle*aisle);
   float runner=max(aisle,abs(stall.y-1.6)*.095);
   float trim=abs(runner-.897);
   float edge=max(.002,fwidth(runner));
   vec3 cloth=vec3(.197,.009,.021)*(.82+.6*diffuseColor.r);
   diffuseColor.rgb=mix(cloth,diffuseColor.rgb,smoothstep(.964-edge,.964+edge,runner));
   diffuseColor.rgb+=vec3(.58,.289,.069)*(1.-smoothstep(.012,.012+edge,trim));
   diffuseColor.rgb*=shade+vec3(1.,.658,.337)*(pool*1.72+stage);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   // Grazing light catches the brass more strongly than the pile of the runner.
   vec2 q=stall-vec2(0.,9.);
   if(thresholdLight.x>0. && abs(q.x)<2.2 && abs(q.y)<2.5){
    float clock=thresholdLight.y;
    float blur=dot(q,q*vec2(.24,.18));
    float halo=1.-smoothstep(.0,1.,blur);
    float foot=q.y+.026*sin(10.*q.x+clock*1.6);
    float sheen=1./(1.+6.*q.x*q.x+36.*foot*foot);
    float strand=cos(17.*foot+4.8*q.x+clock*1.73);
    float metal=1.-smoothstep(.014,.028,trim);
    vec3 spill=mix(vec3(.035,.65,.95),vec3(1.,.46,.082),
                   .5+.5*sin(clock*.17+1.57+3.46*q.x));
    totalEmissiveRadiance+=spill*thresholdLight.x*halo*
      (.063+(.36+.09*strand)*sheen+.23*metal);
   }
  `)
 }
 place(floor,parquet,0xd7beba,0,0,0)
 tier(ribbon(11,-.23,14.07,-.23),gallery.ceilingPanel,white,1,8)
 tier(ribbon(11,0,14.07,0),gallery.boards,white)
 // The coffered ceiling already closes the underside to r=11. Avoid
 // laying a second, coplanar strip of metal over its front edge.
 rail(11.13,0,11.13,.91,wine,velvet)
 rail(11,-.23,11,-.12,umber)
 rail(11,-.12,10.93,-.068,gold)
 rail(10.93,-.068,10.93,.032,ivory)
 rail(10.93,.032,11,.06,brass)
 rail(11,.06,11,.76,white,gallery.carving)
 rail(11,.76,10.94,.788,gold)
 rail(10.94,.788,10.94,.841,brass)
 rail(10.94,.841,10.95,.894,red,velvet)
 rail(10.95,.894,11.02,.933,red,velvet)
 rail(11.02,.933,11.13,.91,red,velvet)
 const opening=2.3,backGap=Math.asin(opening/14)*11/PI,sideGap=Math.asin(1.6/14)*11/PI
 const left=9.5-backGap,right=9.5+backGap
 const damaskPanels:T.BufferGeometry[]=[],ground:T.BufferGeometry[]=[],skirt:T.BufferGeometry[]=[]
 for(const [a,b] of [[0,left],[right,19]]){
  damaskPanels.push(ribbon(14,0,14,2.77,a,b))
  cast.push(coloured(ribbon(13.965,0,13.965,.11,a,b),brass))
 }
 tier(mergeGeometries(cast),metal,white)
 tier(mergeGeometries(damaskPanels),gallery.lining,white)
 tier(mergeGeometries(rimFabric),velvet,red)
 for(const [a,b] of [[0,4-1.6/3],[4+sideGap,left],[right,15-sideGap],[15+1.6/3,19]]){
  ground.push(ribbon(14,0,14,2.77,a,b))
  skirt.push(ribbon(13.95,0,13.95,.7,a,b))
 }
 place(mergeGeometries(ground),gallery.lining,white,0,0,0)
 place(mergeGeometries(skirt),relief,white,0,0,0)
 const labelPos:number[]=[],labelUV:number[]=[],labelIndices:number[]=[]
 for(let j=1;j<=7;j++){
  const y=3*j
  for(let i=0;i<19;i++){
   const royal=j===2&&i===9
   at(i+.5,11,y)
   const width=i<4||i>=15?3:2*11.11*Math.tan(PI/22)
   const depth=i<4||i>=15?.15:.027
   // The top boxes recede into darker velvet. Leave the royal bay clear
   // of the rear passage and carry its gilt canopy around the two piers.
   const hang=j<=2?0x8c1430:j<=4?0x721229:0x531127
   place(arch,gallery.valance,royal?0xc62144:hang,0,0,depth,width,1,1)
   place(piping,gilt,gold,0,0,depth-.008,width,1,1)
   if(royal){
    place(arch,gallery.valance,red,0,-.106,depth+.07,width,1,1)
    place(piping,gilt,gold,0,-.106,depth+.061,width,1,1)
    for(const s of [-1,1]){
     box(gold,1.346*s,1.594,-.043,.12,1.4,.15,gilt)
     place(shaft,ivoryPlaster,bone,1.346*s,1.594,-.137,.115,1.227,.115)
     for(const y of [.987,2.184])place(bevel,gilt,gold,1.346*s,y,-.137,.191,.167,.191)
     for(let k=0;k<8;k++){
      const a=k*PI/8
      place(ball,gilt,k%2?gold:brass,s*(.689+.649*cos(a)),2.335-.164*sin(a),-.025,.082,.107,.079)
     }
    }
   }else if(i!==9&&j<7){
    // Glazed frames on the rear walls stay beyond the balcony walkway.
    // They pick up alternating amber and blue from adjoining galleries.
    const recess=(i<4||i>=15)?2.947:2.923
    box(0xb9864a,0,1.452,recess,1.107,1.259,.066,gilt)
    place(plane,gallery.pane,(j+i)%2?0xffe6ce:0xd9e6ff,0,1.452,recess-.037,1.093,1.246,1,PI)
   }
   const first=labelPos.length/3
   for(const v of [0,1])for(const u of [0,1]){
    const p=new T.Vector3((u-.5)*.315,.574+.198*v,.137).applyMatrix4(local)
    labelPos.push(p.x,p.y,p.z);labelUV.push((i+u)/19,1-(j-v)/7)
   }
   labelIndices.push(first,first+1,first+2,first+1,first+3,first+2)
  }
  for(let i=0;i<=19;i++){
   at(i,11,y)
   if(i>0&&i<19){
    box(i%2?wine:0x711527,0,1.385,.7,.14,2.77,1.1,velvet)
    box(brass,0,1.385,1.26,.152,2.77,.035,gilt)
    place(shaft,gallery.shaft,white,0,1.76,.069,.154,1.78,.154)
    // A flared capital carries the gilded abacus up to the soffit.
    // Cover the open cylinder at both ends, including the curved bays.
    place(bevel,gilt,gold,0,1.01,.069,.237,.17,.237)
    place(bevel,gilt,brass,0,2.496,.069,.337,.235,.337,0,0,PI)
    box(gold,0,2.687,.069,.386,.166,.349,gilt)
    box(brass,0,.936,.069,.235,.093,.239,gilt)
   }
   place(ball,gilt,brass,0,.394,-.082,.275,.355,.193)
   box(gold,0,.367,-.197,.084,.093,.422,gilt)
   sconce(0,.633,-.348)
   if(high||j<=2)for(const dir of [-1,1]){
    place(cube,gilt,gold,dir*.137,.405,-.28,.315,.043,.045,0,dir*.394)
    sconce(dir*.273,.67,-.28)
   }
  }
 }
 local.identity()
 const plaques=new T.BufferGeometry()
 plaques.setAttribute('position',new T.Float32BufferAttribute(labelPos,3))
 plaques.setAttribute('uv',new T.Float32BufferAttribute(labelUV,2))
 plaques.setIndex(labelIndices);plaques.computeVertexNormals()
 place(plaques,finish(.45,.2,maps.labels),white,0,0,0)
 // The stage deck ends flush with the two approach ramps at z=-12.
 box(0x301317,0,.597,-18,22,1.19,12)
 // Falloff towards the wings and the back of the orchestra. Leave both
 // approach ramps readable, without a shadow pass or more lights.
 const deck=new T.PlaneGeometry(22,12,high?26:14,high?14:8).rotateX(-PI/2)
 const st=deck.getAttribute('uv')
 const wash=new Float32Array(st.count*3)
 for(let i=0;i<st.count;i++){
  const u=st.getX(i),v=st.getY(i),x=u*22-11,z=v*12
  const front=1-.6*T.MathUtils.smoothstep(z,2,9)
  const pool=Math.exp(-.067*x*x-.163*(z-2.67)**2)
  const light=front*(.76-.42*T.MathUtils.smoothstep(abs(x),5,10))+.37*pool
  wash[i*3]=light;wash[i*3+1]=light*.94;wash[i*3+2]=light*.92+.066
  st.setXY(i,u*6,v*8)
 }
 deck.setAttribute('color',new T.BufferAttribute(wash,3))
 const stageBoards=timber.clone();stageBoards.vertexColors=true
 place(deck,stageBoards,0xf3dec9,0,1.2,-18)
 box(0x462118,0,.59,-11.99,15.95,1.173,.096)
 const apron=new T.PlaneGeometry(15.94,.85),apronUV=apron.getAttribute('uv')
 for(let i=0;i<apronUV.count;i++)apronUV.setX(i,apronUV.getX(i)*5)
 place(apron,relief,white,0,.63,-11.934)
 for(const h of [.153,1.097])box(brass,0,h,-11.94,15.95,.064,.094,gilt)
 const ramp=new T.Shape()
 ramp.moveTo(0,0);ramp.lineTo(0,1.2);ramp.lineTo(-5,0);ramp.closePath()
 const rise=new T.ExtrudeGeometry(ramp,{depth:2.55,bevelEnabled:false}).rotateY(PI/2)
 for(const side of [-1,1]){
  place(rise,velvet,wine,side*8.975-1.275,0,-12)
  for(const edge of [7.75,10.2]){
   place(cube,gilt,gold,side*edge,.6,-9.5,.061,.012,Math.hypot(5,1.2),0,0,Math.atan2(1.2,5))
  }
 }
 // The fluted shell stands against the upstage wall, behind the wings.
 box(0x35131b,0,12,-24.18,22.07,24,.36)
 box(0x18111b,0,23.91,-18,22,.26,12)
 for(const s of [-1,1]){
  box(0x301423,s*11.11,12,-18.092,.22,24,12.26)
  box(0x70182b,s*12.51,12,-12.1,3.02,24,.2)
  for(let i=0;i<=7;i++){
   box(0xbe965e,s*12.52,i*3+1.4,-11.975,2.52,2.3,.061,gilt)
   box(0x4f1220,s*12.52,i*3+1.4,-11.935,2.43,2.224,.035,velvet)
  }
 }
 const shell=finish(.79,0,acousticShell(high))
 shell.emissiveMap=shell.map;shell.emissive.setHex(0xfb6627)
 // Nine facets turn the reflected sound towards the house. Each panel
 // meets its neighbour on the tangent halfway between their centres.
 for(let i=-4;i<=4;i++){
  const x=i*2.39,yaw=-Math.atan(2*shellCurve*x),width=2.39/cos(yaw)
  local.makeRotationY(yaw).setPosition(x,0,shellZ(x))
  box(0x652639,0,6.1,-.068,width+.018,9.8,.134)
  place(plane,shell,[0xffefdc,0xf0f0f8,0xffdac7,0xeccbbb,0xb0a1a1][abs(i)],0,6.08,.014,width-.12,8.73)
  box(0x663121,0,1.61,.043,width,.81,.21)
  box(brass,0,2.035,.119,width,.059,.19,gilt)
  for(const s of [-1,1]){
   const a=s*(width*.5-.211)
   place(shaft,ivoryPlaster,0xc39c7c,a,6.2,.108,.225,8.43,.225)
   for(const y of [2.148,10.182]){
    place(bevel,gilt,brass,a,y,.108,.364,.326,.364,0,0,y>6?PI:0)
    if(high)box(gold,a,y+(y>6?.18:-.18),.108,.407,.072,.414,gilt)
   }
  }
  box(0xb78a63,0,10.71,.095,width+.04,.65,.557)
  box(brass,0,10.407,.121,width+.04,.106,.64,gilt)
  box(gold,0,11.081,.129,width+.04,.117,.827,gilt)
  if(high)for(let k=-2;k<=2;k++)box(0xddb585,k*width/5,10.944,.412,.153,.213,.186)
 }
 local.identity()
 // Stepped acoustic canopy over the orchestra. A dark joint separates the
 // timber panels and the downlights sit inside their gilded front rails.
 wings(scene,set,high)
 const beams=canopyLight(set,high)
 for(let row=0;row<3;row++){
  const y=11.834-row*.407,z=-15.048-row*3.186
  for(let i=-2;i<=2;i++){
   const x=i*4.282
   place(cube,timber,(row+i)%2?0xd89c73:0xe9b58a,x,y,z,4.228,.154,3.124,0,0,-.116)
   box(brass,x,y+.066,z+1.528,4.237,.113,.083,gilt)
   if(high||row===0)for(const d of [-1,1]){
    place(bevel,gilt,0x36212b,x+d*1.41,y-.198,z+.459,.474,.354,.474,0,0,-.296)
    place(ball,light,0xffd5a5,x+d*1.41,y-.366,z+.515,.394,.094,.394,0,0,-.296)
    if(row===0||row===2&&d===1)beams.aim(x+d*1.41,y-.394,z+.515)
   }
  }
 }
 // Pleats curve in depth and spread towards each weighted hem.
 const fabric:T.BufferGeometry[]=[],sides:T.BufferGeometry[]=[],lip:T.BufferGeometry[]=[]
 const wave=(u:number)=>sin(tau*u)*.73+sin(tau*2*u+.4)*.23+cos(tau*3*u)*.07
 const curtain=(u:number,v:number):Point=>[
  (u-.5)*21.95,
  10.77+.225*cos(tau*7*u)+.076*sin(tau*29*u)+v*3.99,
  -12.798+wave(u*30)*.147+.076*cos(tau*7*u),u*9,v*1.7
 ]
 fabric.push(surface(high?296:132,1,curtain))
 for(const h of [.041,.291]){
  lip.push(coloured(surface(high?296:132,1,(u,v)=>{
   const [x,y,z]=curtain(u,0)
   return [x,y+h+v*(h<.1?.159:.035),z+.023]
  }),h<.1?brass:gold))
 }
 for(const s of [-1,1]){
  const drape=(u:number,v:number):Point=>{
   const pull=sin(v*PI),spread=Math.max(0,v-.49)**2*4
   // The weighted edge comes inwards only above the head of a player
   // walking along the wing from either ramp.
   const x=10.993-u*(.241+2.42*spread+.56*pull*v+.879*T.MathUtils.smoothstep(v,.155,.35))
   return [s*x,1.2+v*12.32,-12.71+wave(u*7)*(.07+.14*v)+.376*pull,u,v*5]
  }
  sides.push(surface(high?74:32,high?26:14,drape))
  lip.push(coloured(surface(high?74:32,1,(u,v)=>{
   const [x,y,z]=drape(u,.354+.013*v)
   return [x,y-.122*sin(u*PI),z+.054]
  }),gold))
  const [knotX,knotY,knotZ]=drape(1,.359)
  place(ball,gilt,gold,knotX,knotY,knotZ+.088,.224,.198,.177)
  for(const d of [-1,1]){
   const tie=knotX+.071*d,end=knotY-.496-.061*d
   place(shaft,gilt,brass,tie,knotY-.191,knotZ+.09,.035,.43,.035)
   place(bevel,gilt,gold,tie,end,knotZ+.09,.126,.343,.126)
  }
  // Monumental gilt jambs stop outside the walkable portions of the ramps.
  const x=s*10.584
  box(bone,s*10.875,1.682,-11.8,.25,3.364,.581)
  box(bone,x,8.376,-11.8,.767,10.028,.581)
  box(gold,x,8.264,-11.457,.581,9.576,.11,gilt)
  box(0x9f4b39,x,8.246,-11.377,.401,9.425,.061)
  for(let k=-1;k<=1;k++)place(shaft,ivoryPlaster,ivory,x+k*.166,8.232,-11.293,.106,9.277,.106)
  for(let i=0;i<5;i++){
   const w=1.09+i*.28
   box(i%2?bone:gold,s*(11-w/2),11.03+i*.396,-11.775,w,.42,.711,i%2?ivoryPlaster:gilt)
  }
  place(ball,ivoryPlaster,bone,s*9.556,12.158,-11.41,1.655,1.942,.668)
  place(ball,gilt,brass,s*9.556,12.158,-11.176,1.428,1.736,.527)
  place(ball,ivoryPlaster,ivory,s*9.556,12.158,-11.052,1.23,1.53,.357)
  for(let i=0;i<6;i++)sconce(s*(7.58+i*.449),12.063,-11.239)
 }
 // Above the opening the vertical face is closed all the way to the plaster ceiling.
 box(0xb27952,0,18.897,-12.277,22,10.136,.551)
 box(bone,0,12.973,-11.93,22,1.854,1.03)
 const header=new T.PlaneGeometry(20.3,1.05),huv=header.getAttribute('uv')
 for(let i=0;i<huv.count;i++)huv.setX(i,huv.getX(i)*5)
 place(header,relief,white,0,12.992,-11.399)
 for(const [y,d,h,c] of [[11.983,.72,.15,gold],[12.175,.595,.229,ivory],[12.351,.633,.1,brass],[13.615,.672,.12,gold],[13.804,.771,.281,bone],[14.062,.896,.239,brass],[14.232,.975,.128,gold]]){
  box(c,0,y,-11.962,22,h,d*1.83,c===bone||c===ivory?ivoryPlaster:gilt)
 }
 for(let i=-19;i<=19;i++){
  box(ivory,i*.526,13.691,-11.202,.244,.25,.325)
  if(high)box(gold,i*.526,13.627,-11.146,.26,.061,.356,gilt)
 }
 // The cove curves in elevation and in section. A shadowed soffit and
 // three gilt returns break the straight silhouette above the valance.
 const cove=(u:number,v:number):Point=>{
  const a=u*2-1,bend=Math.sqrt(Math.max(0,1-a*a))
  const spring=8.973+2.795*bend
  return [a*10.283,spring+(12.096-spring)*v,-11.682+.087*bend,7*u,v]
 }
 const steps=high?104:54
 place(surface(steps,1,cove),relief,white,0,0,0)
 // Five gathered swags hang from the same ellipse as the moulding. The
 // changing depth across each fold gives the velvet a grazing highlight.
 for(let i=-2;i<=2;i++){
  const gathers=high?28:16
  const swag=(u:number,v:number):Point=>{
   const x=(i+u-.5)*3.486
   const [,y,z]=cove(.5+x/20.566,0)
   const sag=4*u*(1-u),fall=.16+sag*(1.498-.112*abs(i))
   return [x,y-.124-fall*v,z-.411+.202*sag+.055*wave(v*3.23+.46*sag),u*1.63,v]
  }
  fabric.push(surface(gathers,high?22:14,swag))
  for(const h of [0,.11]){
   lip.push(coloured(surface(gathers,1,(u,v)=>{
    const [x,y,z]=swag(u,1-h-v*(h?.02:.048))
    return [x,y,z+.031]
   }),h?gold:brass))
  }
  for(const end of i===2?[0,1]:[0]){
   const [x,y,z]=swag(end,1)
   place(ball,gilt,gold,x,y+.073,z+.105,.213,.237,.192)
   place(shaft,gilt,brass,x,y-.123,z+.108,.044,.289,.044)
   place(bevel,gilt,gold,x,y-.328,z+.106,.148,.246,.148)
  }
 }
 place(mergeGeometries(fabric),velvet,red,0,0,0)
 place(mergeGeometries(sides),velvet,0x82142e,0,0,0)
 for(const [dy,dz,h,colour] of [[-.147,.052,.125,gold],[-.053,.091,.058,brass],[.024,.058,.044,gold]]){
  lip.push(coloured(surface(steps,1,(u,v)=>{
   const [x,y,z]=cove(u,0)
   return [x,y+dy+h*v,z+dz]
  }),colour))
 }
 lip.push(coloured(surface(steps,1,(u,v)=>{
  const [x,y,z]=cove(u,0)
  return [x,y-.148+.02*v,z+.046-v*1.051]
 }),bone))
 place(mergeGeometries(lip),metal,white,0,0,0)
 for(const s of [-1,1]){
  for(let k=0;k<8;k++){
   const u=.5+s*(.46-.032*k),[x,y]=cove(u,0)
   const tangent=-.27*(2*u-1)/Math.sqrt(4*u*(1-u))
   place(cube,gilt,brass,x,y-.119,-11.994,.086,.091,.916,0,Math.atan(tangent))
  }
  // Reflectors sit above the jambs, all on the same lamp and metal batches.
  for(let k=0;k<4;k++){
   const x=s*(9.981-k*.289),y=8.726+.186*k
   place(cube,gilt,0x36212b,x,y,-11.934,.259,.297,.432,-s*.44,s*.118,.487)
   place(ball,light,0xffdbc1,x-s*.083,y-.097,-11.749,.18,.184,.131)
  }
 }
 for(let i=0;i<18;i++){
  const angle=i*tau/18
  place(ball,gilt,i%2?gold:brass,.464*sin(angle),12.138+.297*cos(angle),-11.24,.146,.242,.141,0,-angle)
 }
 place(ball,gilt,gold,0,12.142,-11.254,.739,.527,.273)
 for(let i=-6;i<=6;i++){
  const x=i*1.723
  box(i%2?0xca9566:0xd19c6e,x,18.916,-11.98,1.705,9.48,.088)
  box(brass,x+.84,19.01,-11.81,.086,9.47,.275,gilt)
  place(ball,gilt,brass,x,21.687,-11.819,1.231,2.004,.429)
  place(ball,ivoryPlaster,0x543234,x,21.687,-11.726,.99,1.735,.41)
 }
 // A radial sunburst, gilt bezel and two independent hands for the clock.
 const clockY=15.756
 for(let i=0;i<48;i++){
  const t=tau*i/48,r=i%2?1.652:1.946
  place(cube,gilt,i%2?gold:brass,r*sin(t),clockY+r*cos(t),-11.765,.077+i%2*.039,r*.763,.244,0,-t)
 }
 const rim=new T.TorusGeometry(1.176,.092,8,high?68:40)
 place(rim,gilt,gold,0,clockY,-11.332)
 place(rim,gilt,brass,0,clockY,-11.51,1.21,1.21,1.9)
 const dial=finish(.54,.12,maps.clock);dial.emissiveMap=maps.clock;dial.emissive.setHex(0x96855c)
 place(new T.CircleGeometry(1.151,high?68:40),dial,white,0,clockY,-11.32)
 const hand=(length:number,w:number,z:number)=>{
  const hand=new T.Mesh(new T.BoxGeometry(w,length,.032).translate(0,length*.338,0),new T.MeshStandardMaterial({color:0x302023}))
  hand.position.set(0,clockY,z);hall.add(hand);return hand
 }
 const minute=hand(1.033,.054,-11.244),hour=hand(.765,.091,-11.19)
 place(ball,gilt,brass,0,clockY,-11.133,.203,.203,.133)
 // The dome springs from an annular ceiling. The painted vault, its
 // projected light, and the ribbed glass oculus have independent finishes.
 const roof=stalls.clone(),round=new T.Path()
 round.absarc(0,-.409,10.681,0,tau,true)
 roof.holes.push(round)
 place(new T.ShapeGeometry(roof,high?90:52).rotateX(PI/2),ivoryPlaster,bone,0,23.747,0)
 const r=10.724,oculus=2.073,height=6.56,spring=25.86
 const fretwork=finish(.54,.18,lantern(high))
 fretwork.emissiveMap=fretwork.map;fretwork.emissive.setHex(0xf64927)
 const drum=surface(high?216:108,4,(u,v)=>{
  const a=u*tau,rho=r-.085*sin(PI*v)
  return [rho*sin(a),23.67+v*(spring-23.67),rho*cos(a)-.409,36*u,v]
 })
 place(drum,fretwork,white,0,0,0)
 for(let j=0;j<36;j++){
  const t=j*tau/36
  local.makeRotationY(t).setPosition(10.592*sin(t),23.72,10.592*cos(t)-.409)
  for(const s of [-1,1]){
   place(cube,gilt,gold,s*.371,1.052,-.015,.083,2.184,.113,0,-s*.344)
  }
  place(bevel,gilt,brass,0,.172,-.095,.208,.359,.206)
  place(ball,light,0xff8844,0,.29,-.169,.138,.152,.162)
 }
 local.identity()
 const vault=(u:number,v:number):Point=>{
  const a=u*tau,t=v*Math.acos(oculus/r),x=cos(t)*sin(a),z=cos(t)*cos(a)
  return [r*x,spring+height*sin(t),r*z-.409,.5+x*.494,.5+z*.494]
 }
 const fresco=finish(.92,0,maps.sky)
 fresco.emissiveMap=maps.sky;fresco.emissive.setHex(0x958699)
 const span=high?120:72
 place(surface(span,high?26:15,vault),fresco,white,0,0,0)
 const filigree:T.BufferGeometry[]=[]
 for(let i=0;i<4;i++){
  const g=surface(2,high?28:15,(u,v)=>{
   const [x,y,z]=vault(i*.25+(.002+.005*v)*(u-.5),v)
   return [x,y-.061-.074*sin(u*PI),z]
  })
  filigree.push(coloured(g,brass))
 }
 const zenith=vault(0,1)[1]
 const ring=(radius:number,y:number,d:number,c:number)=>{
  const g=new T.TorusGeometry(radius,d,high?8:5,span)
  filigree.push(coloured(g.rotateX(PI/2).translate(0,y,-.409),c))
 }
 ring(10.731,23.603,.203,brass);ring(10.551,23.548,.081,gold)
 ring(10.691,spring-.03,.132,gold)
 ring(oculus,zenith-.108,.158,umber);ring(oculus+.173,zenith-.18,.071,gold)
 place(mergeGeometries(filigree),metal,white,0,0,0)
 const glass=finish(.181,.285)
 glass.emissive.setHex(0x36bce7)
 place(new T.CircleGeometry(oculus,span),glass,0x68bbd0,0,zenith,-.409,1,1,1,0,0,PI/2)
 for(let i=0;i<24;i++){
  const a=tau*i/24
  place(cube,gilt,brass,sin(a),zenith-.05,cos(a)-.409,.048,.065,2.064,a)
  const t=a+PI/24
  place(ball,light,0xffdb9e,10.405*sin(t),23.593,10.405*cos(t)-.409,.165,.214,.165)
 }
 const projection=lit.clone()
 projection.color.setHex(0x68c9ff);projection.opacity=.247
 place(plane,projection,white,0,zenith-.291,-.409,13,13,1,0,0,PI/2)
 submit()
 const night=new T.Color(0x36bce7),noon=new T.Color(0xfff3c8)
 const crimson=new T.Color(0xf64927),amber=new T.Color(0xffbf72)
 return (time:number,daylight:number,opening=0,portalTime=0)=>{
  threshold.value.set(opening,portalTime)
  beams.update(daylight,opening)
  minute.rotation.z=-tau*(23+time/60)/60
  hour.rotation.z=-tau*(10+(23+time/60)/60)/12
  glass.emissive.lerpColors(night,noon,daylight)
  projection.color.copy(glass.emissive)
  projection.opacity=.32+.054*sin(time*.516)+daylight*.32
  fresco.emissiveIntensity=.59+.71*daylight
  shell.emissiveIntensity=.37-.18*daylight
  fretwork.emissive.lerpColors(crimson,amber,daylight)
  fretwork.emissiveIntensity=.63-.28*daylight
  crystal.emissiveIntensity=.74-.42*daylight
 }
}
