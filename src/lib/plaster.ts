import * as T from 'three'

// Wall space in metres, origin at the workbench. A single-channel penumbra
// field keeps the wall lit on devices without screen-space ambient occlusion.
export function studioOcclusion(size:number){
 const rows=size*3/4,field=new Uint8Array(size*rows).fill(255)
 function block(x:number,y:number,w:number,h:number,penumbra:number,density:number){
  const px=(x+2)*size/4,py=(y+.8)*size/4,rx=w*size/8,ry=h*size/8
  const blur=penumbra*size/4
  const x0=Math.max(0,Math.floor(px-rx-blur)),x1=Math.min(size,Math.ceil(px+rx+blur))
  const y0=Math.max(0,Math.floor(py-ry-blur)),y1=Math.min(rows,Math.ceil(py+ry+blur))
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
   const u=Math.abs(i+.5-px)-rx,v=Math.abs(j+.5-py)-ry
   const d=Math.sqrt(Math.max(0,u)**2+Math.max(0,v)**2)+Math.min(0,Math.max(u,v))
   const t=Math.max(0,Math.min(1,.5-d/(2*blur)))
   field[j*size+i]=Math.round(field[j*size+i]*(1-density*t*t*(3-2*t)))
  }
 }
 // The window sits to the left of the loudspeakers. Their two lobes
 // represent the broad penumbra and the darker area just behind the cone.
 for(const x of [-.588,.588]){
  block(x+.048,.318,.24,.31,.145,.56)
  block(x+.016,.347,.225,.31,.047,.57)
  block(x,-.015,.082,.34,.1,.31)
 }
 block(.118,.397,.626,.36,.175,.42)
 block(.041,.44,.628,.337,.135,.58)
 block(.039,.24,.061,.17,.1,.53)
 block(.017,.132,1.52,.092,.121,.75)
 block(.006,.161,1.47,.026,.067,.6)
 block(.023,-.067,1.54,.195,.156,.74)
 block(.002,-.006,1.55,.078,.057,.68)
 for(const x of [-.694,.694])block(x+.033,-.348,.099,.695,.112,.77)
 block(.382,.332,.066,.329,.122,.16)
 const map=new T.DataTexture(field,size,rows,T.RedFormat)
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}

// Continuous world-space plaster. Using a single noise tile at three
// unrelated scales avoids the repeated vertical joints in the original map.
function stucco(){
 const size=256,pixels=new Uint8Array(size*size)
 let seed=375
 for(let i=0;i<pixels.length;i++)pixels[i]=(seed=Math.imul(seed,1664525)+1013904223)>>>24
 const map=new T.DataTexture(pixels,size,size,T.RedFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

export function paintRoom(lite:boolean,daylight:{value:number},sign:T.Object3D,mix=new T.Vector3(.84,.78,0)){
 const plaster=new T.MeshStandardMaterial({color:0xc9c0ae,roughness:.945})
 const grain=stucco(),shade=studioOcclusion(lite?256:512)
 plaster.addEventListener('dispose',()=>{grain.dispose();shade.dispose()})
 plaster.onBeforeCompile=shader=>{
  shader.uniforms.windowDay=daylight
  shader.uniforms.practicals={value:mix}
  shader.uniforms.mount={value:sign.position}
  shader.uniforms.plasterGrain={value:grain}
  shader.uniforms.deskOcclusion={value:shade}
  shader.vertexShader='varying vec3 plasterPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nplasterPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader=`
   varying vec3 plasterPoint;
   uniform sampler2D plasterGrain, deskOcclusion;
   uniform float windowDay;
   uniform vec3 mount,practicals;
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 q=plasterPoint;
   vec2 wall=q.zy;
   vec2 uv=vec2(q.x+q.z,q.y+.71*q.x-.42*q.z);
   float cloud=texture2D(plasterGrain,uv*.024).r-.5;
   float plaster=texture2D(plasterGrain,uv*.277).r-.5;
   float tooth=texture2D(plasterGrain,uv*1.76).r-.5;
   diffuseColor.rgb*=1.+cloud*.028+plaster*.052+tooth*.18;
   float reach=1.-smoothstep(-2.,-1.6,q.x);
   float hood=smoothstep(-.50,.17,wall.y);
   vec2 poolUV=(wall-vec2(-.45+.73*wall.y,.75))*vec2(.74,1.08);
   float spill=exp(-dot(poolUV,poolUV))*windowDay;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.83+.17*hood)+vec3(.34,.45,.6)*spill,reach);
  `).replace('#include <opaque_fragment>',`
   // The middle distance to the six planes vanishes only along their joins.
   vec3 bounds=min(q-vec3(-2.089,-.745,-1.9575),vec3(1.949,2.075,1.966)-q);
   float edge=max(min(bounds.x,bounds.y),min(bounds.z,max(bounds.x,bounds.y)));
   outgoingLight*=.73+.27*smoothstep(-.039,.245,edge);
   if(q.x>1.92 && wall.y<2.07){
    vec2 sampleAt=(wall+vec2(2.,.8))/vec2(4.,3.);
    float soft=texture2D(deskOcclusion,sampleAt).r;
    vec2 delta=wall-mount.zy;
    vec2 bevel=abs(delta-vec2(.025,-.03))-vec2(.362,.19);
    float under=1.-smoothstep(-.03,.095,length(max(bevel,0.)));
    float shelf=1.-smoothstep(-.05,.25,wall.y);
    float block=shelf*(1.-smoothstep(.64,.86,abs(wall.x)));
    vec2 loft=(wall-vec2(-.89,.576))*vec2(.99,1.22);
    vec3 gain=vec3(1.)+windowDay*exp(-dot(loft,loft))*vec3(.15,.43,.69);
    gain*=(1.-.86*block)*soft*(1.-.7*under);
    vec2 led=(wall-vec2(.062,-.426))*vec2(2.92,4.2);
    float blue=exp(-dot(led,led))*(1.-smoothstep(-.23,-.05,wall.y));
    // The rim cuts a fan of amber across the plaster. Rotate its cross
    // section around the point where it emerges from behind the shelf.
    float pan=practicals.z*radians(25.);
    vec2 dir=vec2(sin(pan),cos(pan));
    vec2 ray=wall-vec2(.245+.08*practicals.z,.163);
    vec2 bulb=vec2(dot(ray,vec2(dir.y,-dir.x)),dot(ray,dir));
    float height=max(bulb.y,0.);
    float spread=.014+.94*height;
    float edge=.004+height*.065;
    float fan=1.-smoothstep(spread-edge,spread+edge,abs(bulb.x)+tooth*.002);
    float footprint=fan*smoothstep(-.012,.025,bulb.y)*(1.-smoothstep(.085,.29,height));
    float cone=footprint*exp(-height*6.8);
    vec2 glow=(bulb-vec2(0.,.135))*vec2(4.19,3.8);
    float warm=practicals.x*(.58+.42*windowDay);
    vec3 bounce=vec3(1.,.061,.001)*(7.8*cone+.24*exp(-dot(glow,glow)))*warm;
    gain*=1.-min(.981,footprint*warm*1.46);
    bounce+=vec3(.0001,.008,2.38)*blue*practicals.y*(.64+.36*windowDay);
    outgoingLight=outgoingLight*gain+bounce;
   }
   #include <opaque_fragment>
  `)
 }
 return plaster
}
