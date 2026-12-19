import * as T from 'three'
import {workshop} from './theatre-ornaments.ts'
import {stairFlight} from './theatre-stair.ts'

const ivory=0xffefcf,clay=0xc39872,cream=0xeed6aa,brass=0xb68140,gold=0xf1c576
const burgundy=0x791b34,dark=0x45201f,white=0xffffff
const {PI,sin,cos,hypot}=Math

// Mirror the opposite wainscot, brass stiles and lanterns analytically.
// The delayed silhouette is a fictional reflection, not a second render pass.
function galleryGlass(){
 const ghost={value:new T.Vector3()}
 const material=new T.MeshStandardMaterial({roughness:.19,metalness:.67,color:0x96afa9})
 material.onBeforeCompile=s=>{
  s.uniforms.spectre=ghost
  s.vertexShader='varying vec3 vLobby;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vLobby=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>`)
  s.fragmentShader='varying vec3 vLobby; uniform vec3 spectre;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=normalize(vLobby-cameraPosition);
   ray.x=-ray.x;
   float t=1./max(abs(ray.x),.02);
   vec2 wall=vLobby.zy+ray.zy*t*19.7;
   vec2 panel=abs(fract(wall/vec2(2.5,3.))-.5);
   vec3 pewter=mix(vec3(.104,.054,.037),vec3(.39,.275,.164),smoothstep(.1,.45,panel.y));
   float rim=1.-smoothstep(.0,.03,abs(max(panel.x,panel.y)-.416));
   vec2 beam=vLobby.zy+ray.zy*t*9.85;
   vec2 bulb=(fract((beam-vec2(15.7,2.4))/vec2(2.75,3.)+.5)-.5)*vec2(2.75,3.);
   vec2 p=vLobby.zy+ray.zy*t*abs(spectre.x-vLobby.x)-spectre.zy;
   float face=1.-smoothstep(.1,.16,length(p*vec2(1.,.80)));
   float coat=1.-smoothstep(.21,.29,length((p+vec2(0.,.61))*vec2(1.,.57)));
   float off=1.-smoothstep(3.,7.,abs(beam.x-19.8));
   vec3 reflection=pewter+rim*vec3(.19,.13,.06)+off*vec3(.035,.024,.012)/(.024+dot(bulb,bulb));
   reflection*=1.-.81*max(face,coat);
   outgoingLight+=reflection*(.22+.56*abs(ray.x));
   #include <opaque_fragment>`)
 }
 return {material,ghost}
}

function marbleFloor(high:boolean){
 const mat=new T.MeshStandardMaterial({roughness:.285,metalness:.1})
 // Only the four sconces on the entrance wall. Fold their reflected
 // positions about the two alcoves and keep a soft lobe on polished stone.
 const glints=high?`
    if(vMarble.z>25.4){
     vec2 candle=vMarble.xz+view.xz*2.08/-view.y;
     candle=vec2(abs(abs(candle.x)-5.9385)-1.2555,candle.y-30.726);
     outgoingLight+=smoothstep(25.4,26.,vMarble.z)*vec3(.034,.021,.009)/(.19+dot(candle,candle));
    }`:''
 mat.customProgramCacheKey=()=>high?'foyer-wax':'foyer-stone'
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vMarble;\n'+s.vertexShader.replace('#include <project_vertex>',`
   vMarble=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>`)
  s.fragmentShader='varying vec3 vMarble;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 p=vMarble.xz;
   vec2 tile=vec2(p.x-p.y,p.x+p.y)*.79;
   vec2 d=abs(fract(tile)-.5);
   vec2 grout=smoothstep(vec2(.493)-fwidth(tile),vec2(.495),d);
   float vein=p.x*3.2+p.y*1.6+sin(p.y*4.+sin(p.x*3.))*.53+.125*cos(p.y*11.3-p.x*9.);
   float grain=.14*pow(abs(sin(vein)),14.)+.075*cos(vein*1.45);
   diffuseColor.rgb*=1.-.17*mod(floor(tile.x)+floor(tile.y),2.)-.42*max(grout.x,grout.y)-grain;
   if(vMarble.y<.1&&p.y>25.4){
    vec2 delta=p-vec2(0.,28.14);
    vec2 medallion=fract(delta/.672)-.5;
    float width=clamp(length(fwidth(delta)),.005,.074);
    float angle=atan(medallion.y,medallion.x+1e-6);
    float radius=length(medallion);
    float outline=max(abs(delta.x)-8.064,abs(delta.y)-2.016);
    float flower=.197+.067*cos(8.*angle);
    float seam=min(abs(radius-.289),min(abs(radius-.417),abs(radius-flower)));
    vec3 inlay=mix(vec3(.228,.141,.09),vec3(.474,.318,.183),smoothstep(.279,.387,radius));
    inlay*=.9+.20*cos(8.*angle)+.06*sin(vein);
    inlay=mix(inlay,vec3(.759,.597,.419),1.-smoothstep(.01,.017+width,seam));
    inlay=mix(inlay,vec3(.656,.484,.266),1.-smoothstep(.043,.061+width,radius));
    inlay=mix(inlay,vec3(.119,.069,.056),smoothstep(-width,width,outline));
    float border=min(abs(outline-.038),abs(outline-.145));
    inlay+=vec3(.574,.433,.273)*(1.-smoothstep(.006,.015+width,border));
    diffuseColor.rgb=mix(inlay,diffuseColor.rgb,smoothstep(.18,.18+width,outline));
    // Ambient occlusion at the wall returns and the four marble piers.
    // The central cut-out follows the open threshold into the street.
    float wall=min(10.-abs(p.x),max(31.-p.y,1.708-abs(p.x)));
    vec2 foot=vec2(abs(p.x)-9.826,abs(p.y-28.408)-2.278);
    float joint=min(wall,length(foot)-.154);
    float recess=max(30.58-p.y,min(abs(p.x+3.172)-1.04,abs(abs(p.x)-5.874)-.64));
    float contact=mix(.54,1.,smoothstep(0.,.42,joint))*mix(.74,1.,smoothstep(0.,.51,recess));
    diffuseColor.rgb*=mix(1.,contact,smoothstep(25.4,25.8,p.y));
   }
   `).replace('#include <opaque_fragment>',`
   vec3 view=normalize(vMarble-cameraPosition);
   vec2 pMirror=vMarble.xz+view.xz*2.39/max(.06,-view.y);
   vec2 lamp=vec2(pMirror.x,(fract((pMirror.y-15.7)/2.75+.5)-.5)*2.75);
   float visible=(1.-smoothstep(3.,7.,abs(pMirror.y-19.8)))*smoothstep(.02,.26,-view.y);
   outgoingLight+=visible*vec3(.049,.036,.023)/(.17+dot(lamp,lamp));
   if(vMarble.y<.1&&view.y<-.02){
    vec2 central=vMarble.xz+view.xz*4.7/-view.y-vec2(0.,28.31);
    vec2 side=vMarble.xz+view.xz*3.34/-view.y;
    side=vec2(abs(side.x)-5.91,side.y-28.31);
    outgoingLight+=vec3(.114,.077,.037)*(.9/(.21+dot(side,side))+1./(.23+dot(central,central)));
    ${glints}
   }
   #include <opaque_fragment>`)
 }
 return mat
}

export function foyer(scene:T.Scene,high:boolean){
 const {ivoryPlaster,place,box,submit,local,cube,plane,ball,shaft,bevel,light,crystal,gilt,relief,velvet,damask,lit,sconce}=workshop(scene,high,'IX · Foyer')
 const marble=marbleFloor(high),mirror=galleryGlass()
 const tube=new T.CylinderGeometry(.5,.5,1,6,1,true)
 const shade=new T.CylinderGeometry(.34,.45,1,6,1,true)
 const ring=new T.TorusGeometry(.5,.038,5,high?26:14)
 const incised=new T.PlaneGeometry()
 const mark=incised.getAttribute('uv')
 for(let i=0;i<mark.count;i++)mark.setX(i,mark.getX(i)*3)
 function chandelier(x:number,y:number,z:number){
  place(shaft,gilt,brass,x,y+.276,z,.045,.243,.045)
  place(bevel,gilt,gold,x,y+.195,z,.382,.087,.382)
  place(shade,crystal,0xffddb5,x,y,z,.409,.312,.409)
  place(ball,light,white,x,y,z,.195,.275,.195)
  place(bevel,gilt,brass,x,y-.193,z,.325,.098,.325)
  place(ball,gilt,gold,x,y-.282,z,.108,.122,.108)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   place(tube,gilt,gold,x+.155*sin(a),y,z+.155*cos(a),.018,.397,.018,a,0,-.116)
  }
  if(high)place(plane,lit,0xffc787,x,y+.341,z,2.1,2.1,1,0,0,PI/2)
 }
 function slab(x:number,y:number,z:number,w:number,d:number){
  box(cream,x,y-.115,z,w,.229,d)
  place(plane,marble,0xf8ebd1,x,y,z,w,d,1,0,0,-PI/2)
 }
 // The first loggia has pierced ivory stonework, with a second, slender
 // brass handrail above the cap. The sill stays behind the walkable edge.
 const profile=[[.058,0],[.058,.061],[.039,.091],[.054,.116],[.052,.151],
  [.029,.218],[.027,.399],[.044,.451],[.057,.466],[.055,.497],
  [.032,.549],[.029,.619],[.052,.661],[.052,.7]]
 const baluster=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),high?12:6)
 function gallery(span:number){
  const count=Math.round(span/.194)
  box(cream,0,.043,0,span,.086,.2)
  box(ivory,0,.814,0,span,.078,.167)
  box(clay,0,.777,0,span,.028,.147)
  place(tube,gilt,brass,0,.97,0,.046,span,.046,0,PI/2)
  for(let i=0;i<count;i++){
   const x=span*((i+.5)/count-.5)
   place(baluster,ivoryPlaster,ivory,x,.084,0)
   if(i%8===3){
    place(shaft,gilt,brass,x,.912,0,.025,.13,.025)
    place(bevel,gilt,gold,x,.877,0,.067,.046,.067)
   }
  }
  place(incised,relief,white,0,-.116,.119,span,.235)
  box(gold,0,-.017,0,span,.036,.212,gilt)
 }
 function loggia(){
  local.makeTranslation(0,3,25.687)
  gallery(19.674)
  for(let i=-3;i<=2;i++){
   const x=i*3.282+1.641
   place(shaft,ivoryPlaster,ivory,x,1.38,0,.116,2.77,.116)
   for(const y of [.158,.826,2.586]){
    place(bevel,gilt,gold,x,y,0,.203,.09,.203)
    place(ball,ivoryPlaster,cream,x,y+.094,0,.211,.116,.211)
   }
  }
  // Shallow ornamental returns above the side niches, outside the upper path.
  for(const s of [-1,1]){
   // Reset before each slab. The preceding rail was built in local space.
   local.identity()
   box(cream,s*9.584,2.88,28.287,.82,.24,5.208)
   box(brass,s*9.183,2.75,28.287,.061,.042,5.208,gilt)
   for(const z of [26.77,28.287,29.804]){
    box(clay,s*9.94,2.43,z,.142,.69,.227)
    place(cube,ivoryPlaster,ivory,s*9.634,2.49,z,.156,.814,.19,0,s*.945)
    box(cream,s*9.584,2.727,z,.785,.088,.276)
   }
   local.makeRotationY(-s*PI/2).setPosition(9.296*s,3,28.305)
   gallery(5.017)
  }
  local.identity()
 }
 function niche(x:number){
  // Pale carved bust and gathered valance, set into the inner wall.
  box(dark,x,1.428,30.959,1.274,2.12,.071)
  box(0x935843,x,1.44,30.908,1.105,1.954,.054)
  for(const s of [-1,1]){
   place(shaft,ivoryPlaster,ivory,x+s*.598,1.393,30.836,.103,1.981,.103)
   place(bevel,gilt,gold,x+s*.598,2.32,30.835,.182,.123,.182)
  }
  box(cream,x,2.421,30.859,1.431,.079,.276)
  place(shaft,ivoryPlaster,cream,x,.821,30.819,.234,.673,.212)
  box(ivory,x,1.17,30.799,.494,.083,.324)
  place(bevel,ivoryPlaster,ivory,x,1.279,30.771,.346,.182,.221)
  place(ball,ivoryPlaster,cream,x,1.423,30.775,.594,.273,.221)
  place(shaft,ivoryPlaster,cream,x,1.566,30.762,.153,.168,.132)
  place(ball,ivoryPlaster,ivory,x,1.754,30.749,.226,.312,.206)
  place(ball,ivoryPlaster,cream,x,1.838,30.783,.259,.201,.232)
  place(bevel,ivoryPlaster,ivory,x,1.743,30.637,.043,.073,.053)
  for(const s of [-1,1])box(dark,x+s*.512,.223,30.794,.067,.446,.077)
  box(burgundy,x,.458,30.776,1.392,.127,.342,velvet)
  box(gold,x,.383,30.763,1.429,.043,.367,gilt)
 }
 const flight=stairFlight()
 function stair(side:number,y:number){
  const n=18,d=7/n,h=3/n,x=side*6
  place(flight.geometry,flight.material,white,x,y,19.5,1,1,1,side<0?PI:0)
  for(let i=0;i<n;i++){
   const z=19.5+side*((i+.5)*d-3.5),t=y+(i+.5)*h
   if(i%2===0)for(const edge of [-1,1]){
    const a=x+edge*1.369
    place(tube,gilt,brass,a,t+.414,z,.047,.916,.047)
    if(high)place(bevel,gilt,gold,a,t+.565,z,.082,.113,.082)
   }
  }
  for(const s of [-1,1]){
   const a=x+s*1.369
   for(const t of [0,.9]){
    place(cube,gilt,t?gold:brass,a,y+1.5+t,19.5,.087,t?.073:.195,hypot(3,7),0,0,-side*Math.atan2(3,7))
   }
   for(const e of [-1,1]){
    const yy=y+(e*side+1)*1.5,z=19.5+e*3.5
    place(shaft,gilt,brass,a,yy+.435,z,.129,.905,.129)
    place(ball,gilt,gold,a,yy+.945,z,.164,.164,.164)
   }
  }
 }
 // The central bridge and two outer galleries are separate slabs. The
 // opening around each flight remains clear up to the final landing.
 for(let level=0;level<8;level++){
  const y=3*level
  if(!level)slab(0,0,22.494,20,16.988)
  else{
   slab(0,y,15,20,2);slab(0,y,24.4,20,2.8)
   slab(0,y,19.5,9.12,7)
   for(const side of [-1,1])slab(8.72*side,y,19.5,2.56,7)
   if(level===1)loggia()
   else{
    box(burgundy,0,y+.406,25.701,20,.811,.181,velvet)
    box(gold,0,y+.856,25.701,20,.095,.212,gilt)
    for(let i=0;i<7;i++)place(plane,relief,white,(i-3)*20/7,y+.346,25.795,20/7,.883)
   }
  }
  box(brass,0,y-.103,13.865,4.6,.217,.27,gilt)
  for(const side of [-1,1]){
   if(level<7)stair(side,y)
   else{
    const z=19.5-side*3.5
    box(gold,side*6,y+.903,z,2.88,.079,.077,gilt)
    for(let i=0;i<9;i++)place(tube,gilt,brass,side*6+(i-4)*.344,y+.451,z,.052,.902,.052)
   }
   // Painted boiserie and gilt reveals along the side galleries.
   for(let b=0;b<6;b++){
    const z=14+(b+.5)*1.967
    local.makeRotationY(-side*PI/2).setPosition(10*side,y,z)
    box(ivory,0,1.5,-.091,1.972,3,.18)
    box(clay,0,1.552,.023,1.73,2.12,.052)
    if(b>=1&&b<=4){
     place(plane,mirror.material,white,0,1.538,.058,1.526,1.899)
    }else{
     box(cream,0,1.546,.056,1.566,1.945,.042)
     place(ring,gilt,brass,0,1.594,.082,.866,1.294,.734)
     place(plane,relief,white,0,.53,.093,1.654,.44)
    }
    for(const s of [-1,1]){
     box(gold,s*.795,1.555,.088,.051,2.028,.051,gilt)
     box(gold,0,1.555+s*.987,.089,1.625,.058,.053,gilt)
    }
    box(dark,0,.1,.047,1.97,.2,.095)
    box(cream,0,2.689,.06,1.97,.15,.152)
    box(brass,0,2.596,.058,1.97,.042,.156,gilt)
    local.identity()
   }
   const x=6.15*side
   box(ivory,x,y+1.5,13.949,7.7,3,.103)
   place(incised,relief,white,x,y+2.449,14.01,7.688,.539)
   for(let j=0;j<3;j++){
    const mid=x+side*(j-1)*2.5
    place(plane,damask,white,mid,y+1.214,14.012,2.296,1.953)
    place(shaft,gilt,brass,mid-side*1.21,y+1.115,14.068,.084,2.175,.084)
   }
   box(brass,2.376*side,y+1.37,14.057,.145,2.729,.121,gilt)
   for(const z of [16,23]){
    // Recessed pier beside the stair, clear of the capsule.
    box(cream,9.875*side,y+1.338,z,.19,2.677,.199)
    for(const t of [.139,2.503])box(gold,9.85*side,y+t,z,.237,.213,.292,gilt)
   }
  }
  for(let i=0;i<4;i++){
   const z=15.7+2.75*i
   chandelier(0,y+2.39,z)
   for(const s of [-1,1]){
    place(plane,relief,white,2.576*s,y+2.76,z,2.476,.787,0.999,0,0,PI/2)
    if(high)chandelier(s*8.677,y+2.39,z)
   }
   place(ring,gilt,gold,0,y+2.739,z,1.327,1.327,.398,0,0,PI/2)
  }
  for(const s of [-1,1]){
   box(0xe4c89e,4.324*s,y+2.693,19.9,.441,.14,11.8)
   box(gold,4.148*s,y+2.611,19.9,.075,.051,11.8,gilt)
  }
 }
 // Tall atrium above the vestibule. Its galleries are visible from the ticket counter.
 box(cream,0,23.914,22.5,20,.29,17)
 for(const s of [-1,1]){
  box(ivory,10.104*s,12,28.402,.208,24,5.208)
  box(ivory,5.9*s,12,31.056,8.2,24,.112)
  box(dark,1.874*s,1.413,30.945,.146,2.826,.11)
  for(let i=0;i<6;i++){
   const x=s*(1.818+i*.064)
   place(shaft,velvet,i%2?burgundy:0x55122a,x,1.392,30.806,.087,2.728,.113)
   place(shaft,gilt,gold,x,.91,30.783,.095,.058,.128)
  }
  for(const x of [s*4.683,s*7.194]){
   // Recessed escutcheon and cantilever meet the brass socket of the lamp.
   place(ball,gilt,brass,x,1.874,30.968,.205,.314,.133)
   place(shaft,gilt,gold,x,1.876,30.831,.043,.224,.043,0,0,PI/2)
   sconce(x,2.052,30.726)
   if(high)place(plane,lit,0xffbb79,x,2.081,30.956,1.44,1.79,1,PI)
  }
  for(const z of [26.13,30.686]){
   place(shaft,ivoryPlaster,cream,s*9.826,11.86,z,.308,23.72,.308)
   for(let i=0;i<8;i++)place(bevel,gilt,gold,s*9.826,i*3+2.793,z,.384,.268,.384)
  }
  for(let i=0;i<8;i++){
   const y=i*3
   place(plane,damask,white,s*9.981,y+1.267,28.4,3.98,2.205,1,-s*PI/2)
   place(plane,relief,white,s*9.966,y+2.642,28.4,4.35,.526,1,-s*PI/2)
   place(incised,relief,white,s*5.897,y+2.55,30.99,8.194,.671,1,PI)
   for(let j=0;j<3;j++){
    const x=s*(3.174+j*2.7)
    if(i===0&&s===-1&&j===0)continue
    if(i===0&&j===1){niche(x);continue}
    place(plane,damask,white,x,y+1.126,30.97,2.39,2.107,1,PI)
    place(ring,gilt,brass,x,y+1.279,30.94,1.427,1.428,1.04)
   }
  }
 }
 box(burgundy,0,13.405,31.058,3.6,21.19,.115,velvet)
 box(gold,0,2.823,30.943,3.87,.136,.114,gilt)
 // Continuous landing to the outdoor reveal. Leave both door swings clear.
 slab(0,0,31.544,3.6,1.112)
 box(cream,0,2.903,31.609,3.6,.186,1)
 for(const s of [-1,1])box(cream,s*1.754,1.406,31.609,.092,2.813,1)
 // A brass ticket grille, its shelf sunk into the front wall.
 box(dark,-3.172,1.315,30.958,2.159,1.89,.077)
 box(0x794635,-3.172,1.503,30.896,1.936,1.291,.058)
 if(high)place(plane,lit,0xffbc83,-3.172,1.738,30.862,1.936,1.018,1,PI)
 box(gold,-3.172,.921,30.851,2.227,.079,.208,gilt)
 box(brass,-3.172,2.134,30.86,2.051,.083,.113,gilt)
 box(brass,-3.172,.092,30.883,2.214,.184,.174,gilt)
 box(dark,-3.172,.531,30.953,2.137,.738,.115)
 for(const s of [-1,1]){
  box(brass,-3.172+s*.99,1.534,30.862,.074,1.213,.117,gilt)
  box(clay,-3.172+s*1.022,.523,30.879,.132,.746,.163)
 }
 // Seat each upright in a continuous arched wicket and upper rail.
 const arch=(i:number)=>.37*Math.sqrt(Math.max(0,1-((i-6)/3)**2))
 for(let i=0;i<13;i++){
  const x=-3.172+(i-6)*.152,throat=arch(i)
  place(shaft,gilt,gold,x,1.542+throat*.5,30.835,.037,1.179-throat,.037)
  if(i>=3&&i<9){
   const rise=arch(i+1)-throat
   place(cube,gilt,gold,x+.076,.9525+throat+.5*rise,30.835,.048,hypot(.152,rise)+.016,.054,0,-Math.atan2(.152,rise))
  }
 }
 place(plane,relief,white,-3.172,.53,30.887,1.92,.687,1,PI)
 for(let j=0;j<3;j++){
  const x=5.91*(j-1),y=j===1?4.7:3.34
  place(shaft,gilt,brass,x,(23.76+y)/2,28.31,.048,23.76-y,.048)
  local.makeScale(2,2,2).setPosition(x,y,28.31)
  chandelier(0,0,0);local.identity()
 }
 for(let i=0;i<10;i++)place(plane,relief,white,-9+i*2,23.756,28.31,1.995,.59,1,0,0,PI/2)
 submit()
 const camera=scene.children.find(o=>o instanceof T.PerspectiveCamera)
 let last=-1
 return (time:number)=>{
  if(!camera)return
  const p=mirror.ghost.value
  if(last<0||time<last||p.distanceToSquared(camera.position)>5)p.copy(camera.position)
  else p.lerp(camera.position,1-Math.exp((last-time)*5))
  last=time
 }
}
