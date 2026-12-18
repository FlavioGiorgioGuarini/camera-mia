import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {classicKeys} from './classic-keys'

// Millimetres. The CRT and all edges of its recessed surround share a centre.
export const screenY=228,screenW=188,screenH=139
type Ring=[width:number,height:number,radius:number,centre:number,z:number,shade:number]
function shell(rows:Ring[]){
 const pos:number[]=[],rgb:number[]=[],uv:number[]=[],indices:number[]=[]
 const per=40
 rows.forEach(([w,h,r,cy,z,light],i)=>{
  for(let n=0;n<per;n++){
   const k=Math.floor(n/10),a=(k+n%10/9)*Math.PI/2
   const x=(k===0||k===3?1:-1)*(w/2-r)+r*Math.cos(a)
   const y=(k<2?1:-1)*(h/2-r)+r*Math.sin(a)
   // Approximate a broad, high left key and cool fill. Share the same
   // falloff across the lip and flat fascia, even where ring centres shift.
   const elevation=(cy+y-192)/298
   const l=light*(.96+.34*elevation-.17*x/248)
   pos.push(x,y+cy,z);rgb.push(l*(1+.045*elevation),l,l*(1-.09*elevation))
   uv.push(x/screenW+.5,(cy+y-screenY)/screenH+.5)
   if(i){
    const j=(i-1)*per+n,p=(i-1)*per+(n+1)%per
    indices.push(j,p,p+per,j,p+per,j+per)
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
// Two radii of curvature. Extend the face under the light trap so its
// rounded aperture trims the glass.
function faceplate(){
 const g=new T.PlaneGeometry(screenW+4,screenH+4,32,24)
 const {position,normal,uv}=g.attributes
 const rx=screenW/2,ry=screenH/2,sagX=5.28,sagY=4.95
 for(let i=0;i<position.count;i++){
  const x=position.getX(i)/rx,y=position.getY(i)/ry
  position.setZ(i,-6.8-sagX*x*x-sagY*y*y)
  normal.setXYZ(i,2*sagX*x/rx,2*sagY*y/ry,1)
  uv.setXY(i,.5+.5*x,.5+.5*y)
 }
 g.normalizeNormals()
 return g.translate(0,screenY,0)
}
function escutcheon(){
 const plate=document.createElement('canvas');plate.width=1024;plate.height=144
 const c=plate.getContext('2d')!
 c.fillStyle='#41403c';c.font='500 92px Helvetica, Arial, sans-serif'
 c.fillText('Macintosh',143,105,414)
 c.font='400 84px Helvetica, Arial, sans-serif';c.fillText('Classic',586,105,423)
 // A six-band signal meter, referencing the portfolio's own mark.
 for(let i=0;i<6;i++){
  const h=[48,78,111,85,62,38][i]
  c.fillStyle=['#38946e','#366d64','#396384','#4b5795','#805d99','#984d6c'][i]
  c.fillRect(6+18*i,72-h/2,14,h)
 }
 const map=new T.CanvasTexture(plate);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.71})
}

export function classicModel(crt:T.ShaderMaterial){
 const scene=new T.Scene(),group=new T.Group();scene.add(group)
 const ivory=0xded6bf,putty=0xc4bda9
 const plastic=new T.MeshStandardMaterial({color:ivory,roughness:.53,vertexColors:true})
 // Fine stipple in the moulded plastic, independent of screen pixels.
 plastic.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 casing;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n casing=position;')
  shader.fragmentShader='varying vec3 casing;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 point=casing.xy+vec2(.73,.41)*casing.z;
   vec2 g=point*1.72;
   vec3 chord=fract(vec3(floor(g).xyx)*vec3(.1031,.1029,.1099));
   chord+=dot(chord,chord.yzx+33.33);
   float grain=fract((chord.x+chord.y)*chord.z)-.5;
   float resin=grain*(1.-smoothstep(.52,1.67,length(fwidth(g))));
   vec2 rim=abs(casing.xy-vec2(0.,228.))-vec2(94.,69.5);
   float rimDistance=length(max(rim,0.));
   float rolloff=smoothstep(-3.,12.,rimDistance);
   float lip=1.-smoothstep(0.,5.,rimDistance);
   float edge=1.-smoothstep(.1,2.3,abs(rimDistance-8.1));
   float foot=1.-smoothstep(43.,56.,casing.y);
   vec2 bay=abs(casing.xy-vec2(46.,96.))-vec2(50.,4.);
   float shadow=1.-smoothstep(.35,2.4,length(max(bay,0.)));
   diffuseColor.rgb*=vec3(1.,.992,.972)+resin*.155;
   diffuseColor.rgb*=1.-lip*.135+edge*.047-foot*.12-shadow*.32;
   totalEmissiveRadiance+=vec3(.001,.049,.021)*(1.-rolloff);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.12*resin-.052*edge,.32,.71);
  `)
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,r:number,color:number)=>{
  const mesh=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,r<1?1:3,r):new T.BoxGeometry(w,h,d),
   new T.MeshStandardMaterial({color,roughness:.58}))
  mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 // Front bezel, rolled outside edge, chamfer, light trap, then the tube.
 const rim:Ring[]=[
  [244,294,8,192,-57,.65],[248,298,9,192,-54,1],[248,298,9,192,-6,1],
  [247.5,297.5,8.75,192,-3.3,1],[246,296,8.1,192,-1.7,1],
  [243.8,293.8,7.4,192,-.52,1],[240,290,6.6,192,0,1],[237,287,6,192,0,1],
  [210,162,9,228,0,1],[205,157,8.3,228,0,1],[203,155,8,228,-.28,.97],
  [201.6,153.6,8,228,-1.05,.95],[191,143,7.4,228,-9.6,.59],
  [189,141,7,228,-10.7,.32],[188,140,7,228,-11.2,.06],[186,138,7,228,-13.5,.015],
  [181,132,7,228,-15,.009]
 ]
 group.add(new T.Mesh(shell(rim),plastic))
 box(0,191,-163,242,294,211,12,putty)
 box(0,191,-57,239,288,3,1,0x645d4c)
 box(0,22,-136,241,43,246,4,0xb7af9c)
 box(0,40,-129,236,4,238,1,0x49453b)
 box(0,3,-126,233,6,218,2,0x302e29)
 // The moulded vents share a draw, including on the first frame.
 const grille=new T.InstancedMesh(new RoundedBoxGeometry(1,53,3.8,1,.47),
  new T.MeshStandardMaterial({color:0x554f44,roughness:.7}),24)
 const vent=new T.Matrix4()
 for(let n=0;n<24;n++)grille.setMatrixAt(n,vent.makeTranslation(n<12?-121:121,279,-93-(n%12)*8))
 group.add(grille)
 // The bezel carries its own recessed disk mouth and eject pin.
 box(0,101,-.12,242,.85,.58,.21,0x5c584c)
 box(0,100,-.19,242,.72,.54,.19,0xe5e0cf)
 box(46,96,-.3,100.5,8.8,1.3,.58,0xbeb39b)
 box(46,96,.2,98.1,6.8,1,.48,0x19191b)
 box(46,97.8,.71,96.9,2.7,.09,0,0x080908)
 box(46,93.1,.71,96.5,.66,.095,0,0x484742)
 const pin=new T.Mesh(new T.CircleGeometry(1.02,20),new T.MeshBasicMaterial({color:0x262524}))
 pin.position.set(101.6,96,.59);group.add(pin)
 const label=new T.Mesh(new T.PlaneGeometry(90,12.65),escutcheon())
 label.position.set(-59,69,.65);group.add(label)
 scene.add(new T.Mesh(faceplate(),crt))
 const keyboard=classicKeys(scene)

 const sky=new T.HemisphereLight(0xfff8ea,0x777779,1.07)
 const light=(x:number,y:number,z:number,color:number,intensity:number)=>{
  const source=new T.DirectionalLight(color,intensity)
  source.position.set(x,y,z);scene.add(source)
 }
 scene.add(sky)
 light(-4,7,5,0xfff7e9,2.29)
 light(4,1,3,0xd1e8ff,.79)
 light(1,2,-3,0x9de8e5,2.27)
 scene.background=new T.Color(0x020406)
 const ground=new T.Mesh(new T.PlaneGeometry(18000,18000).rotateX(-Math.PI/2),new T.ShaderMaterial({
  vertexShader:`varying vec2 world;
   void main(){world=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 world;
   float ao(vec2 p,vec2 size,float softness){
     vec2 q=max(abs(p)-size,0.)/softness;
     return 1.-.94*exp(-dot(q,q));
   }
   void main(){
    vec2 p=world;
    float bounce=exp(-dot(p/vec2(334.,406.),p/vec2(334.,406.)));
    float contact=ao(p-vec2(0.,-147.),vec2(118.,115.),22.)*ao(p-vec2(-6.,238.),vec2(179.,71.),18.);
    contact*=ao(p-vec2(231.,255.),vec2(24.,38.),16.);
    // The coiled lead and mouse cord cast narrow, soft-edged contact shadows.
    float lead=-231.-9.2*sin(clamp((177.-p.y)/147.,0.,1.)*3.14159);
    contact*=ao(p-vec2(lead,103.),vec2(4.,66.),8.);
    float mouse=242.-.00146*pow(max(124.-p.y,0.),2.);
    contact*=ao(p-vec2(mouse,102.),vec2(1.6,60.),5.6);
    float falloff=1.-smoothstep(220.,365.,abs(p.x)*1260./max(100.,1260.-p.y));
    falloff*=1.-smoothstep(323.,349.,p.y);
    vec3 surface=vec3(.008,.0157,.0235)+vec3(.196,.213,.206)*bounce*contact*falloff;
    gl_FragColor=vec4(surface,1.);
   }`
 }))
 ground.position.y=-1;scene.add(ground)
 return {scene,casework:group,keyboard}
}
