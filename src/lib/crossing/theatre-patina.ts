import * as T from 'three'
import {engravings} from './theatre-paper.ts'
import {annex} from './theatre-map.ts'

export const finish={walnut:0,metal:1,leather:2,glass:3,bulb:4,stone:5,score:6,print:7,book:8,floor:9,enamel:10,plaster:11,lining:12,runner:13,leaves:14}
export const bay=(annex.landing-annex.door)/4,firstLamp=annex.door+.53*bay

// Two fixed light sources belong only to these small rooms. Their masks,
// contact shadows and reflections stay in the local coordinates of the set.
// This avoids extra shadow maps and lights on the auditorium's materials.
export function patina(high:boolean){
 const paper=engravings(high)
 const size=128,rgb=new Uint8Array(size*size*4)
 let seed=187
 for(let i=0;i<rgb.length;i++)rgb[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
 const grain=new T.DataTexture(rgb,size,size)
 grain.name='IX · Patina';grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter;grain.generateMipmaps=true
 grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true
 const mat=new T.ShaderMaterial({
  uniforms:{grain:{value:grain},paper:{value:paper}},side:T.DoubleSide,
  vertexShader:`
   attribute vec4 pigment;
   varying vec4 paint;
   varying vec3 p,n,eye;
   varying vec2 st;
   varying float office;
   void main(){
    paint=pigment;
    p=position;n=normal;st=uv;
    office=step(-.5,modelMatrix[3].y);
    eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform sampler2D grain,paper;
   varying vec4 paint;
   varying vec3 p,n,eye;
   varying vec2 st;
   varying float office;
   float sat(float x){return clamp(x,0.,1.);}
   float sq(float x){return x*x;}
   float stamp(vec2 a,vec2 span,float edge){
    return smoothstep(-.012,edge,length(max(abs(a)-span,vec2(0.))));
   }
   void main(){
    vec3 N=normalize(n),V=normalize(eye);
    if(dot(V,N)<0.)N=-N;
    vec3 base=paint.rgb;
    float kind=paint.a;
    bool warm=office>.5;
    bool metal=abs(kind-1.)<.1;
    bool glass=abs(kind-3.)<.1;
    float foil=0.;
    bool tile=abs(kind-9.)<.1;
    bool wood=kind<.5||(warm&&tile);
    vec2 g=vec2(p.x*.62+p.z*.72,p.y*.84+p.z*.38);
    vec3 rough=texture2D(grain,g*.79).rgb-.5;
    vec3 fleck=texture2D(grain,g*4.14).rgb-.5;
    if(kind>11.5&&kind<13.5){
     // Work in metres on the pitched floor. Each pool stays attached to
     // its sconce, including the vertical offset between the two stations.
     float slope=warm?0.:${annex.depth/(4*bay)};
     float level=p.y-(${annex.landing}-p.z)*slope;
     float side=abs(p.x);
     float dz=${firstLamp}-p.z;
     vec3 a=vec3(1.38-side,1.64-level-slope*dz,dz);
     vec3 b=a+vec3(0.,-slope,1.)*${2*bay};
     float pool=.69/(.246+dot(a,a))+.69/(.246+dot(b,b));
     vec3 lamps=warm?vec3(1.,.51,.19):vec3(.39,.78,.96);
     vec3 ambient=warm?vec3(.38,.31,.29):vec3(.21,.33,.51);
     float crossbar=abs(fract((p.z-${firstLamp})/${bay}+.5)-.5);
     float fade=min(.042,fwidth(p.z));
     float seam=0.,shadow=1.;
     if(kind>12.5){
      // Narrow inlaid border, protected against aliasing down the ramp.
      float line=abs(abs(side-.816)-.042);
      seam=1.-smoothstep(.004,.012+fade,line);
      shadow=.73+.27*smoothstep(.0,.11,.986-side);
      base*=.87+.28*rough.b+.17*fleck.g;
     }else{
      // Recessed textile panels above the rail, coffers on the soffit.
      float inset=abs(N.y)>.5?min(1.338-side,(.432-crossbar)*${bay})
                 :min(.519-abs(level-1.558),(.421-crossbar)*${bay});
      float edge=abs(inset);
      float recess=smoothstep(.0,.045,inset);
      seam=1.-smoothstep(.004,.012+fade,abs(inset+.019));
      shadow=.41+.59*smoothstep(.0,.148,min(level,2.733-level));
      shadow*=.61+.39*smoothstep(.0,.077,edge);
      shadow*=.73+.27*smoothstep(.0,.094,abs(level-.958));
      base*=.57+.47*recess+.18*rough.r+.16*fleck.b;
     }
     vec3 thread=warm?vec3(.72,.343,.103):vec3(.113,.392,.464);
     vec3 c=mix(base,thread,seam*.79)*(ambient+lamps*pool)*shadow;
     c+=lamps*(.018+.056*seam)*pool;
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     return;
    }
    float variation=texture2D(grain,g*.042).r-.5;
    if(wood){
     vec2 uv=vec2(p.x+.34*p.z,p.z*.69+1.17*p.y);
     float curl=texture2D(grain,uv*vec2(.011,.059)).r;
     float oak=texture2D(grain,uv*vec2(.037,1.58)+vec2(0.,curl*.07)).r;
     base*=.69+.41*oak+.25*curl+.18*variation+.1*fleck.g;
     N=normalize(N+.023*rough);
     if(tile){
      vec2 panel=fract(vec2((p.x+.54*floor(p.z*4.))* .772,p.z*4.));
      vec2 joint=min(panel,1.-panel);
      vec2 span=max(fwidth(p.xz),vec2(.002));
      vec2 seams=(1.-smoothstep(vec2(0.),span,joint*vec2(1.295,.25)))*min(vec2(1.),.003/span);
      base*=1.-.57*max(seams.x,seams.y);
     }
    }else if(kind>5.5&&kind<7.5){
     vec2 uv=vec2(.006+.988*st.x,.004+.492*st.y+step(kind,6.5)*.5);
     base*=texture2D(paper,uv).rgb;
    }else if(kind>13.5){
     float fine=1.-smoothstep(.001,.004,fwidth(p.y));
     base*=(.73+.26*st.y)*(.96+.09*rough.g+.12*fine*sin(p.y*2600.+rough.b));
    }else if(abs(kind-8.)<.1){
     float x=fract(st.x)-.5,y=st.y;
     float footprint=max(fwidth(y),fwidth(st.x)*.36);
     float aa=clamp(footprint*.43,.002,.038);
     if(st.x<1.5){
      // Rolled leather catches the banker's lamp. Dull the gilt along
      // the shoulders and fade hairlines before they shimmer at distance.
      vec3 across=vec3(N.z,0.,-N.x);
      float band=min(abs(y-.795),abs(y-.167));
      float rib=min(band,abs(band-.043));
      float plate=max((abs(x)-.334)*.36,abs(y-.614)-.095);
      float crest=abs(abs(x)*.28+abs(y-.371)-.054);
      float tooling=min(min(abs(plate),rib),crest);
      float boss=1.-smoothstep(.006,.026,abs(rib-.021));
      base*=.39+.61*smoothstep(-.008,.009,plate);
      base*=.69+.38*cos(x*3.14)+.13*boss+.18*rough.b;
      float worn=.86+.19*rough.g+.24*fleck.r-.26*abs(x);
      foil=worn*(1.-smoothstep(.008-aa,.008+aa,tooling))*(1.-smoothstep(.026,.11,footprint));
      base=mix(base,vec3(.78,.45,.144),foil);
      N=normalize(N+across*x*(.91+3.1*x*x)+.043*rough);
     }else if(st.x<3.5){
      base*=.54+.18*rough.b+.24*smoothstep(.04,.18,abs(x));
     }else{
      vec3 stock=vec3(.64,.485,.281)*(.88+.21*rough.r+.13*fleck.g);
      base=mix(base,stock,1.-smoothstep(.416,.465,abs(x)));
     }
    }else if(abs(kind-5.)<.1||tile){
     base*=1.+.38*variation+.19*rough.r+.15*fleck.r;
     N=normalize(N+.097*rough+.044*fleck);
     if(tile){
      vec2 joint=.5-abs(fract(p.xz*1.42+.5)-.5);
      base*=.38+.62*smoothstep(0.,.015,min(joint.x,joint.y));
     }
    }else{
     base*=1.+.095*rough.r+.081*fleck.b;
     if(metal)N=normalize(N+.021*rough+.007*fleck);
    }
    vec3 R=reflect(-V,N);
    float fresnel=pow(1.-sat(dot(V,N)),4.);
    float side=abs(p.x);
    vec3 key=warm?vec3(1.,.616,.289):vec3(.062,.812,1.);
    vec3 ambient=warm?vec3(.37,.32,.294):vec3(.199,.27,.39);
    vec3 lit=ambient*(.84+.23*N.y);
    vec3 glint=vec3(0.);
    float ao=.39+.61*smoothstep(0.,.29,min(2.8-p.y,p.y));
    ao*=.53+.47*smoothstep(-.12,.34,min(3.233-side,20.86-p.z));
    if(tile||p.y<.03){
     ao=warm?.39+.61*stamp(vec2(side-.864,p.z-20.438),vec2(.317,.384),.257)
            :.15+.85*smoothstep(.372,.612,length(p.xz-vec2(0.,20.307)));
     ao*=.59+.41*smoothstep(-.03,.453,min(2.81-side,20.74-p.z));
    }
    if(p.z<18.85){
     float entrance=p.z-${annex.landing};
     float jamb=length(vec2(max(1.437-side,0.),entrance));
     if(tile)ao*=.37+.63*smoothstep(.0,.45,jamb);
     float spill=1.-smoothstep(.12,1.41,length(vec2(entrance,max(0.,side-1.06))));
     lit+=key*spill*(.19+.23*sat(-N.z));
    }
    float rad=length(p.xy-vec2(0.,1.406));
    vec3 target=warm?vec3(-.801,1.406,20.349):vec3((p.xy-vec2(0.,1.406))*.834/max(rad,.001)+vec2(0.,1.406),20.472);
    vec3 ray=target-p;
    float d2=max(dot(ray,ray),.00001);
    vec3 L=ray*inversesqrt(d2);
    float cone=warm?.137+1.38*smoothstep(.014,.56,L.y):.88;
    float falloff=(warm?.721:.299)*cone/((warm?.154:.054)+d2);
    lit+=key*falloff*(.196+.93*sat(dot(N,L)));
    glint+=key*falloff*pow(sat(dot(N,normalize(L+V))),metal?72.:39.);
    // The pair of wall lamps flank the engraving or the outer pipe banks.
    vec3 s=vec3((p.x<0.?-1.:1.)*(warm?1.086:1.425),1.69,20.412)-p;
    float wallD=max(dot(s,s),.00001);
    vec3 W=s*inversesqrt(wallD);
    vec3 bounce=warm?vec3(1.,.484,.185):vec3(.139,.626,.921);
    lit+=bounce*(.35+.81*sat(dot(N,W)))*.358/(.093+wallD);
    glint+=bounce*pow(sat(dot(N,normalize(W+V))),48.)*.44/(.176+wallD);
    if(warm){
     if(p.y>.853&&p.y<.9){
      ao*=.43+.57*stamp(p.xz-vec2(.877,20.36),vec2(.209,.24),.135);
      ao*=.52+.48*stamp(p.xz-vec2(-.801,20.48),vec2(.124,.114),.178);
      if(kind<.5)ao*=.47+.53*stamp(p.xz-vec2(0.,20.30),vec2(.61,.32),.072);
      if(abs(kind-2.)<.1)ao*=.26+.74*stamp(p.xz-vec2(0.,20.30),vec2(.37,.252),.052);
     }
     if(p.y<.818&&p.z>19.54&&side<1.51){
      // The desktop projects a soft shadow. The pedestals retain the
      // sharper contact supplied by their individual footprints above.
      float cover=smoothstep(19.54,20.16,p.z)*(1.-smoothstep(1.235,1.51,side));
      cover*=1.-smoothstep(.795,.818,p.y);
      float under=.24+.76*smoothstep(.013,.233,.82-p.y);
      ao*=mix(1.,under*(.35+.65*smoothstep(.42,.587,side)),cover);
     }
     if(p.z>20.59&&p.y<1.29)ao*=.5+.5*smoothstep(.73,1.29,p.y);
     if(abs(kind-8.)<.1)ao*=.42+.58*smoothstep(.02,.29,1.-st.y);
    }else{
     lit+=vec3(.028,.256,.454)/(.42+sq(rad-.84)+sq(p.z-20.38));
     if(p.z>20.62)ao*=.45+.55*smoothstep(.02,.167,abs(rad-.86));
     if(side>2.51&&p.z<20.12){
      lit+=vec3(.023,.16,.241)/(.29+sq(side-2.82)+sq(2.46-p.y));
      ao*=.38+.62*smoothstep(.0,.239,abs(side-2.935)+max(.0,p.y-.16));
     }
    }
    vec3 c=base*lit*ao;
    if(warm&&glass){
     // Opal lining transmits more light near the open edge. Keep the
     // strip reflection narrow so the centre still reads as green glass.
     float rim=1.-smoothstep(.0,.148,p.y-1.394);
     float rolled=1.-smoothstep(.021,.128,abs(R.y-.46));
     float socket=smoothstep(.197,.245,abs(p.x+.801));
     c=base*(.57+.39*lit)+vec3(.008,.256,.126)*(.29+.94*rim)*(1.-.49*socket);
     c+=vec3(.54,.739,.661)*(.29*rolled+.45*fresnel)+.145*glint;
    }else if(metal||glass){
     // Longitudinal reflections of the ceiling strips, with a warmer edge
     // around the brass. They travel over the curved pieces with the eye.
     float strip=pow(sat(1.-abs(R.x+.53*R.z-.16)),15.)
               +.61*pow(sat(1.-abs(R.y-.55)),22.);
     float panel=.63*pow(sat(1.-abs(R.x-.37*R.z)),5.)+.27*sat(R.y);
     c+=mix(base,vec3(1.),glass?.68:.096)*(strip*1.19+panel+.069)*mix(key,vec3(1.),.47);
     c+=glint*(metal?.86:.22)+(.39+.61*base)*key*fresnel*.53;
     if(glass)c+=vec3(.004,.189,.086)*(.45+2.21*exp(-19.*abs(p.y-1.397)));
    }else{
     c+=glint*(wood?.116:tile?.193:.021+.66*foil);
     c+=vec3(.43,.244,.092)*foil*(.19+fresnel);
    }
    if(abs(kind-4.)<.1)c=base*(1.74+.44*sat(N.y));
    // Mirror the light source in the slate, broadening towards the camera.
    if(tile&&R.z>.001){
     vec2 q=p.xy+R.xy*((20.414-p.z)/R.z);
     float blur=.08+.103*abs(p.z-20.414);
     float delta=warm?length(q-vec2(-.801,1.406)):abs(length(q-vec2(.0,1.406))-.834);
     c+=key*ao*(warm?.182:.474)*exp(-sq(delta/blur));
    }
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 mat.name='IX · Ufficio e cripta'
 mat.addEventListener('dispose',()=>{grain.dispose();paper?.dispose()})
 return mat
}
