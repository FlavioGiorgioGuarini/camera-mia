import * as T from 'three'
import type {Art} from './rome-art'

// A reflected view ray meets the outer ellipse. Approximate the three tiers
// and their pools of light there, without rendering a second city on mobile.
function basalt(tile:T.Texture){
 const m=new T.MeshStandardMaterial({color:0x393e47,map:tile,roughness:.65,metalness:.18})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 plaza;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   plaza=(modelMatrix*vec4(transformed,1.)).xyz;
  `)
  shader.fragmentShader='varying vec3 plaza;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=plaza.xz;
   vec2 uv=p*vec2(.147,.189);
   float stone=texture2D(map,uv).r;
   float chip=texture2D(map,uv*4.771).r;
   float wet=smoothstep(.72,.925,stone*.68+chip*.32);
   vec2 grid=p*vec2(4.32,5.75)+(chip-.81)*.124;
   grid.x+=mod(floor(grid.y),2.)*.5;
   vec2 edge=abs(fract(grid)-.5);
   float close=1.-smoothstep(.15,.83,length(fwidth(grid)));
   float key=fract(sin(dot(floor(grid),vec2(38.37,21.21)))*137.124);
   float joint=smoothstep(.39,.5,max(edge.x,edge.y))*close;
   diffuseColor.rgb*=(stone*.55+chip*.64)*(1.+close*(key-.5)*.49-joint*.64);
   vec3 look=normalize(plaza-cameraPosition);
   vec2 axes=vec2(94.,78.);
   vec2 ro=p/axes;
   vec2 rd=look.xz/axes;
   float b=dot(ro,rd);
   float a=max(dot(rd,rd),.0000001);
   float disc=b*b-a*(dot(ro,ro)-1.);
   float distanceX=(-b-sqrt(max(0.,disc)))/a;
   if(disc>0.&&distanceX>0.){
    vec2 hit=ro+rd*distanceX;
    float ripple=(chip-.83)*.71+(stone-.82)*.44;
    float bay=atan(hit.y,hit.x)*12.73239545;
    float off=abs(fract(bay+ripple)-.5);
    float h=max(0.,(-look.y+ripple*.14)*distanceX);
    float top=mix(46.,12.,smoothstep(4.,6.,bay));
    float layer=mod(h,12.);
    float edgeLight=exp(-off*off*29.)+.28*smoothstep(8.,11.5,layer);
    float fall=(1.-smoothstep(top-4.,top+3.,h))*exp(-.027*h-.009*distanceX);
    float broken=.09+.84*wet+.51*smoothstep(.87,.982,chip);
    float fresnel=pow(1.-abs(look.y),2.);
    totalEmissiveRadiance+=vec3(.84,.338,.093)*(.16+edgeLight)*fall*broken*fresnel*(1.-joint);
   }
   totalEmissiveRadiance+=vec3(.025,.046,.09)*wet*chip;
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=.73-.46*wet+.13*joint;
  `)
 }
 return m
}

export function forecourt(a:Art,root:T.Group,high:boolean){
 const m=basalt(a.stone)
 function pave(x:number,z:number,y:number,w:number,l:number,heading=0){
  const walk=new T.Mesh(new T.PlaneGeometry(w,l).rotateX(-Math.PI/2),m)
  walk.rotation.y=heading;walk.position.set(x,y,z);root.add(walk)
 }
 pave(145,0,-.013,100,201)
 for(const dir of [-1,1])pave(47.5,dir*54,-.013,95,93)
 pave(110.5,0,.026,26,8.85)
 const angle=Math.atan2(7.6,42.8)
 pave(140.5,18.5*Math.tan(angle),.027,41.52,8.85,-angle)
 const ring=new T.Group(); root.add(ring)
 // A double curb with wrought iron railings and lanterns encloses the walk.
 const bx=a.box.bind(a)
 for(const side of [-1,1]){
  for(let i=0;i<27;i++){
   const t=side*(.29+i*.043),x=111*Math.cos(t),z=94*Math.sin(t)
   const arc=Math.atan2(111*Math.sin(t),94*Math.cos(t))
   const tangent=new T.Vector3(-Math.sin(arc),0,Math.cos(arc))
   const tor=(step:number)=>new T.Vector3(x,0,z).addScaledVector(tangent,step)
   const lens=i%4===0
   bx(ring,0x645648,x,.24,z,.79,.51,4.96,-arc,'wall')
   bx(ring,0x9a8b73,x,.52,z,.89,.12,4.92,-arc,'wall')
   bx(ring,0x2d2726,x,1.31,z,.124,.084,4.93,-arc,'iron')
   for(let j=0;j<(high?10:4);j++){
    const q=tor(-2.2+4.4*j/(high?9:3))
    bx(ring,0x1f1b1b,q.x,.919,q.z,.042,.76,.045,0,'iron')
   }
   if(!lens)continue
   bx(ring,0x554435,x,.83,z,.98,1.67,.98,-arc,'wall')
   bx(ring,0xa18b69,x,1.75,z,1.11,.16,1.11,-arc,'wall')
   a.put(ring,'round',0x2c292b,x,3.8,z,.18,4,.18)
   a.put(ring,'round',0x544642,x,5.71,z,.82,.133,.82)
   a.put(ring,'round',0xffd697,x,6.27,z,.61,.981,.61,0,'light')
   a.put(ring,'cone',0x222020,x,6.956,z,1.174,.46,1.174)
   a.put(ring,'pool',0xff7c28,x,.032,z,8.1,1,16,0,'sheen')
   a.put(ring,'pool',0xff9556,x,.035,z,1.6,1,18,0,'sheen')
  }
 }
 // Tie the shadowed upper mouth of XII back into the arch, above the walk.
 bx(ring,0x674430,91.74,8.65,0,1.99,5.2,6.52,0,'wall')
 for(const side of [-1,1]){
  bx(ring,0x4c3730,93.93,6.91,side*2.7,5.4,2.7,1.13,0,'wall')
  bx(ring,0x251d1c,93.94,5.7,side*2.33,5.1,.24,.63,0,'iron')
 }
}
