import * as T from 'three'

// One opaque surface for the reveals, fanlights and raised walnut panels.
// Each opening carries its own spring line, half-span and drop in metres.
// The eye ray is transformed with the house, including its rotated Bari pose.
function surface(day:{value:number}){
 const m=new T.MeshStandardMaterial({roughness:.36,metalness:.08})
 m.onBeforeCompile=s=>{
  s.uniforms.uFoyerDay=day
  const vary='varying vec4 vSash; varying vec3 vSight; varying float vBay;\n'
  s.vertexShader=vary+'attribute vec4 sash;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vSash=sash;
   vBay=sin(.427*(position.x-sash.x));
   vSight=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);`)
  s.fragmentShader=vary+'uniform float uFoyerDay;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec2 p=vSash.xy;
   float x=abs(p.x),r=abs(vSash.z),drop=vSash.w;
   float pixel=max(.0001,max(fwidth(p.x),fwidth(p.y)));
   if(vSash.z<0.){
    // Two coffered leaves. The bottom rail and the lock stile are wider.
    vec2 cell=vec2(abs(x-.705),abs(abs(p.y)-.59));
    float edge=min(.501-cell.x,.427-cell.y);
    float mould=1.-smoothstep(.028,.028+pixel,abs(edge));
    float lip=1.-smoothstep(.008,.008+pixel,abs(edge+.041));
    float fibre=p.x*190.+3.*sin(p.y*3.+p.x*26.);
    float grain=(1.-smoothstep(.004,.023,pixel))*(sin(fibre)+.42*sin(fibre*2.7));
    vec3 wood=vec3(.132,.043,.019)*(.94+.3*smoothstep(-.075,.035,edge)+.092*grain);
    wood*=1.-.56*(1.-smoothstep(.04,.04+pixel,abs(edge-.018)));
    wood*=.39+.61*smoothstep(.008,.109,min(min(x,1.41-x),1.33-abs(p.y)));
    diffuseColor.rgb=mix(wood,vec3(.38,.172,.051),.6*mould+.4*lip);
    roughnessFactor=.42;
   }else{
    // Fan tracery, muntins and stepped edge beads stay legible at a distance.
    float row=drop>5.?5.:drop>3.?4.:2.;
    float pitch=drop/row;
    float rim=min(r-length(vec2(p.x,max(p.y,0.))),p.y+drop);
    float spoke=min(x,min(abs(.8660254*x-.5*p.y),abs(.5*x-.8660254*p.y)));
    float horizontal=abs(fract(p.y/pitch+.5)-.5)*pitch;
    float upright=drop>5.?abs(x-.464):x;
    float bar=p.y>0.?min(spoke,abs(p.y)):min(upright,horizontal);
    float inset=min(rim-.069,bar-.024);
    float metal=1.-smoothstep(-.5*pixel,.5*pixel,inset);
    float bead=1.-smoothstep(.009,.009+pixel,abs(inset+.012));
    float occlusion=.26+.74*smoothstep(-.015,.145,inset);
    vec3 view=normalize(vSight);
    vec2 slant=view.xy/max(.33,view.z);
    // Reflected sky and the opposite cornice slide over a deeper, stationary
    // curtain. Clamp grazing angles so neither layer races across the glass.
    float pane=drop>5.?p.x/.928+.5:p.x/2.82;
    vec2 street=slant+.035*p+.009*floor(vec2(pane,p.y/pitch));
    float skyline=.17*sin(street.x*4.6)+.045*sin(street.x*11.)-.25;
    float sky=1.-smoothstep(skyline-.19,skyline+.19,street.y);
    float edge=pow(clamp(1.-view.z,0.,1.),3.);
    vec3 dusk=mix(vec3(.029,.031,.061),vec3(.10,.151,.251),sky);
    vec3 dawn=mix(vec3(.13,.129,.125),vec3(.286,.421,.552),sky);
    vec3 reflection=mix(dusk,dawn,uFoyerDay)*(.31+.86*edge);
    float drape=p.x-.33*slant.x;
    float fold=.69+.21*sin(14.*drape)+.1*sin(27.*drape);
    float reveal=1.-smoothstep(r*(.32+.14*vBay),r*.94,abs(drape));
    float light=drop<2.?1.:drop>5.?.78:r>1.?.27:.45;
    vec2 lamp=p-.78*slant-vec2(.24*vBay,-.36*drop);
    vec3 glow=vec3(1.,.452,.124)*light*mix(.36,.044,uFoyerDay);
    glow*=mix(.14*fold,1.,reveal)*(.79+.16*vBay+1.94/(1.+22.*dot(lamp,lamp)));
    float rail=1.-smoothstep(.017,.017+pixel,abs(rim-.106));
    vec3 brass=mix(vec3(.143,.064,.021),vec3(.646,.364,.134),bead);
    diffuseColor.rgb=mix(vec3(.012,.021,.029),brass,max(metal,rail));
    roughnessFactor=mix(.19,.37,metal);
    totalEmissiveRadiance+=(reflection+glow)*occlusion*(1.-max(metal,rail));
   }`)
 }
 return m
}

export function casements(high:boolean,day:{value:number}){
 const pos:number[]=[],sash:number[]=[],indices:number[]=[]
 function light(cx:number,sill:number,z:number,width:number,height:number){
  const r=width/2,drop=height-r,origin=sill+drop,steps=high?22:14
  const point=(x:number,y:number,d=0)=>{
   pos.push(cx+x,origin+y,z+d)
   sash.push(x,y,r,drop)
   return pos.length/3-1
  }
  // The pane sits behind the bevel, which beds into the masonry return.
  const centre=point(0,0),first=point(r,-drop,.104)
  point(r-.068,-drop+.068)
  for(let i=0;i<=steps;i++){
   const a=Math.PI*i/steps,c=Math.cos(a),s=Math.sin(a)
   point(r*c,r*s,.104)
   point((r-.068)*c,(r-.068)*s)
  }
  const last=point(-r,-drop,.104)
  point(-r+.068,-drop+.068)
  for(let i=first;i<=last;i+=2){
   const j=i===last?first:i+2
   indices.push(i,j,i+1,i+1,j,j+1)
   // Upper fan triangles only. Share the centre with the lower panes.
   if(i>first&&j<last&&j!==first)indices.push(centre,i+1,j+1)
  }
  indices.push(first+1,first+3,centre,first+1,centre,last+1,last+1,centre,last-1)
 }
 function doors(cx:number){
  for(const sign of [-1,1]){
   const k=pos.length/3
   for(const [x,y] of [[.013,.028],[1.397,.028],[1.397,2.786],[.013,2.786]]){
    pos.push(cx+sign*x,y,.521)
    sash.push(sign*x,y-1.47,-1.41,0)
   }
   if(sign===1)indices.push(k,k+1,k+2,k,k+2,k+3)
   else indices.push(k,k+2,k+1,k,k+3,k+2)
  }
 }
 function finish(parent:T.Group,local:T.Matrix4){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('sash',new T.Float32BufferAttribute(sash,4))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  // Preserve a flat reflection across the pane up to the sloping bead.
  for(let i=0;i<pos.length/3;i++){
   const x=sash[4*i],y=sash[4*i+1],r=sash[4*i+2],h=sash[4*i+3]
   if(r>0&&Math.hypot(x,Math.max(0,y))<r-.01&&y+h>.01)
    geometry.attributes.normal.setXYZ(i,0,0,1)
  }
  const mesh=new T.Mesh(geometry,surface(day))
  mesh.name='Teatro Petruzzelli · Serramenti'
  mesh.applyMatrix4(local)
  parent.add(mesh)
 }
 return {light,doors,finish}
}
