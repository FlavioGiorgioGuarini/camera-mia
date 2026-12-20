import * as T from 'three'
import {along,passage,pi,prng,rung,shards,shardOffset,yaw,type Art} from './rome-art'

// A single lining follows the actual joints of the descent. UVs are measured
// along the path and around the tunnel so mortar never flips at a corner.
function lining(a:Art,route:T.Group,high:boolean){
 const position:number[]=[],uv:number[]=[],indices:number[]=[]
 const half=2.61,spring=3.12,sides=high?16:10
 const profile=[
  [-half,spring,-half-spring],[-half,.018,-2.628], // left wall
  [-half,.018,-half],[half,.018,half],    // flagstones
  [half,.018,2.628],[half,spring,half+spring]
 ]
 // Keep the walls vertical up to the spring. Give the crown its own
 // normals and unwrap it from one haunch to the other.
 for(let i=0;i<=sides;i++){
  const t=pi*i/sides
  profile.push([half*Math.cos(t),spring+2.35*Math.sin(t),half+spring+2.46*t])
 }
 const n=profile.length
 const end=rung+8.8
 const stations=passage.lengths.filter(d=>d<end)
 stations.push(end)
 for(const [j,d] of stations.entries()){
  const p=passage.point(d),hd=passage.heading(d)
  for(const [i,[side,height,u]] of profile.entries()){
   const q=along(p,hd,0,side)
   position.push(q.x,q.y+height,q.z)
   uv.push(u,d)
   if(!j||!i||i===2||i===4||i===6)continue
   const k=(j-1)*n+i-1
   indices.push(k,k+1,k+n,k+1,k+1+n,k+n)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 const stone=new T.MeshStandardMaterial({map:a.stone,roughness:.88})
 stone.customProgramCacheKey=()=>high?'hypogeum-grain':'hypogeum'
 stone.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 pathUV=vMapUv;
   float ringDist=abs(pathUV.x);
   bool paving=ringDist<2.62;
   // The UV continues around the entire arch. Its second half descends
   // to the opposite spring instead of rising another 3.86 metres.
   float heightAbove=max(0.,ringDist-${half});
   if(heightAbove>${spring})heightAbove=${spring}+2.35*sin((heightAbove-${spring})/2.46);
   vec2 course=paving?pathUV:pathUV.yx;
   float chip=texture2D(map,course*vec2(.73,.61)).r;
   float wash=texture2D(map,course*vec2(.16,.103)+chip*.026).r;
   float runnel=texture2D(map,course*vec2(.54,.022)+chip*.013).r;
   vec2 pattern=course*(paving?vec2(1.13,1.63):vec2(2.87,8.4));
   pattern+=vec2(chip-.79,wash-.79)*(paving?.078:.128);
   // Measure the continuous course before staggering the next row.
   vec2 footprint=fwidth(pattern);
   pattern.x+=.51*mod(floor(pattern.y),2.);
   vec2 stoneID=floor(pattern);
   vec2 joint=abs(fract(pattern)-.5);
   vec2 aa=clamp(footprint*.62,.007,.21);
   vec2 margin=paving?vec2(.487,.481):vec2(.478,.445);
   vec2 seam=smoothstep(margin-aa,margin+aa,joint);
   float detail=1.-smoothstep(.06,.68,length(footprint));
   float grout=max(seam.x,seam.y)*detail;
   float vari=mix(.5,fract(sin(dot(mod(stoneID,73.),vec2(17.3,1.73)))*810.72),detail);
   float silt=1.-smoothstep(.62,.85,.39*wash+.61*runnel);
   float edgeFade=paving?smoothstep(1.36,2.71,ringDist):1.-smoothstep(.07,1.12,heightAbove);
   float wet=smoothstep(.72,.86,wash*.62+chip*.085+runnel*.295+.06*edgeFade);
   float fracture=abs(fract(course.x*.41+course.y*.221+.17*wash+.046*chip)-.5);
   float crack=(1.-smoothstep(.001,.009,fracture))*silt*detail;
   vec3 tint;
   if(paving){
    tint=mix(vec3(.139,.102,.081),vec3(.192,.161,.132),vari);
    tint*=1.-.72*grout-.26*wet;
    // The stone feet remain after pickup. Reconstruct the nearest footprint
    // in the same path coordinates as the twelve actual mounts.
    float pitch=${(shards[1]-shards[0]).toFixed(7)};
    float alongPath=pathUV.y-${shards[0].toFixed(1)};
    float station=clamp(floor(alongPath/pitch+.5),0.,${(shards.length-1).toFixed(1)});
    vec2 foot=vec2(pathUV.x-${shardOffset}*(1.-2.*mod(station,2.)),alongPath-pitch*station);
    float distance2=dot(foot,foot);
    float contact=1.-smoothstep(.231,.526,distance2);
    float wear=1.-smoothstep(.405,1.71,distance2);
    tint*=(1.-.71*contact)*(1.-.22*wear);
    wet*=1.-.72*contact;
    // At a shallow viewing angle the water between flags catches the
    // amber sconces and a pale trace of the daylight at the portal.
    float graz=1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
    float pool=wet*wet*(.21+graz*graz)*(.41+.59*chip);
    float lampX=pathUV.x-1.42+.42*(chip-.8);
    float lampZ=mod(pathUV.y+3.9,9.)-4.5;
    float ribbon=exp(-lampX*lampX*2.7-lampZ*lampZ*.31);
    totalEmissiveRadiance+=pool*(vec3(.048,.068,.094)+vec3(.205,.071,.019)*ribbon);
    totalEmissiveRadiance+=vec3(.037,.012,.003)*wear*(1.-contact)*(.43+.57*wet);
   }else{
    float salt=smoothstep(.74,.904,wash*.68+runnel*.32);
    tint=mix(vec3(.128,.047,.021),vec3(.213,.102,.052),vari);
    tint=mix(tint,vec3(.21,.156,.114),grout*.57+salt*.35);
    tint*=1.-.47*silt-.23*smoothstep(2.91,4.7,heightAbove);
   }
   diffuseColor.rgb*=tint*(.63+.45*chip+.16*wash)*(1.-.46*edgeFade-.68*crack);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(.91,paving?.176:.51,wet);
  `)
 }
 const tunnel=new T.Mesh(geo,stone)
 tunnel.name='Hypogeum · vault and paving'
 // Fill depth before shading stonework on the other side of the vault.
 tunnel.renderOrder=-2
 route.add(tunnel)
}

// The entrance sits behind the awakening figure. Further arches follow the
// existing tunnel supports exactly, including their irregular spacing.
export function hypogeum(a:Art,corridor:T.Group,high:boolean,section:(d:number)=>T.Group=()=>corridor){
 lining(a,corridor,high)
 const rand=prng(2057)
 const stone=[0xae8560,0x966d50,0x886550,0x73513f,0x89604c,0x937461]
 function arcade(route:T.Group,p:T.Vector3,angle:number,gate:boolean,hasLamp:boolean){
  if(gate)a.put(route,'arch',0x584034,p.x,p.y-.23,p.z,6.85,5.91,.54,angle,'wall')
  // Each band has a projecting keystone on either approach.
  const tone=gate?0xc0ad8e:stone[Math.floor(rand()*stone.length)]
  // The upstairs face extends over higher ground. Lift its crown by
  // nine centimetres so the lip stays clear of the commander's crest.
  const descent=p.x>58&&p.x<89.25&&Math.abs(p.z)<.1
  for(const sign of [-1,1]){
   const b=along(p,angle,sign*.275)
   a.put(route,'voussoirs',tone,b.x,b.y+3.113,b.z,6.81,descent&&sign<0?.527:.499,.48,angle+(sign<0?pi:0),'stone')
   const pillar=along(p,angle,0,sign*2.519)
   const brick=(h:number,width:number,dy:number,length:number,c:number)=>
    a.box(route,c,pillar.x,p.y+h,pillar.z,width,dy,length,angle,'stone')
   brick(3.022,.593,.157,.997,tone)
   brick(2.89,.497,.104,.843,0x5c4230)
   if(hasLamp&&sign>0)continue
   brick(.162,.568,.5,.92,0x604536)
   brick(.437,.435,.081,.838,tone)
   const rows=high||gate?6:3,step=(2.84-.48)/rows
   for(let j=0;j<rows;j++){
    const c=stone[Math.floor(rand()*stone.length)]
    brick(.48+(j+.5)*step,.365+rand()*.043,step-.013,.711+.051*rand(),c)
   }
   if((high&&rand()<.52)||gate){
    // Worn iron straps and square-headed nails set into the piers.
    for(const dy of [1.32,2.31]){
     brick(dy,.449,.083,.814,0x352922)
     if(high||gate)for(const edge of [-1,1]){
      const head=along(p,angle,.271*edge,sign*2.284)
      a.box(route,0xa37645,head.x,p.y+dy,head.z,.046,.054,.049,angle,'iron',.31)
     }
    }
   }
  }
 }
 arcade(section(5.47),passage.point(5.47),passage.heading(5.47),true,false)
 for(let d=0;d<rung+10;d+=1.38){
  if(d<=8||d%7>=1.38)continue
  const p=passage.point(d),q=passage.point(d+1.38)
  const angle=yaw(p,q)
  arcade(section(d),p.lerp(q,.5),angle,false,d%9<1.38)
 }
 // Grilles at the edge of the walk expose a dark channel between the ribs.
 for(let d=9.4;d<rung;d+=11.21){
  if(d>45&&d<58)continue
  const route=section(d)
  const side=rand()<.5?1:-1,hd=passage.heading(d)
  const p=passage.point(d),q=passage.point(d+.4)
  const slope=Math.atan2(q.y-p.y,Math.hypot(q.x-p.x,q.z-p.z))
  const centre=along(p,hd,0,side*2.15)
  a.box(route,0x100e0e,centre.x,centre.y+.021,centre.z,.31,.021,.879,hd,'iron',slope)
  for(let i=-3;i<=3;i++){
   const shift=i*.114,b=along(centre,hd,shift*Math.cos(slope))
   a.box(route,0x635140,b.x,b.y+.043+Math.sin(slope)*shift,b.z,.315,.031,.047,hd,'iron',slope)
  }
 }
}
