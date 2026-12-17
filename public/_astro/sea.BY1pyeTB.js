import{n as e,t}from"./sea-slope.BbrfUhNb.js";import{a as n}from"./run.CpKWAqDr.js";import{t as r}from"./lantern.B2Eb3Iop.js";import{t as i}from"./RoundedBoxGeometry.CR-YlcV9.js";import{t as a}from"./BufferGeometryUtils.DADg7lGd.js";import{$t as o,Dt as s,Et as c,Ft as l,Ht as u,L as d,Lt as f,N as p,O as m,Ot as h,Qt as g,R as _,S as v,Xt as y,Yt as b,_ as x,an as S,c as C,ct as w,dn as T,en as E,f as ee,fn as D,h as O,it as k,j as A,l as te,ot as j,p as M,pt as N,rn as P,s as F,st as I,u as ne,un as L,v as re,w as ie,zt as ae}from"./three.module.tbNx42v-.js";import{k as oe}from"./_...lang_.astro_astro_type_script_index_0_lang.LyaWmNwL.js";var R=[[.26,.36,.25,.12],[-.34,.53,.151,1.48],[.5,.87,.084,2.4],[.12,1.27,.054,.4],[-1.53,.61,.039,4.15],[1.68,-1.69,.019,3.54],[1.71,3.05,.014,5.51],[-3.13,3.48,.008,.7]].map(([e,t,n,r])=>({x:e,z:t,a:n,p:r,f:Math.sqrt(9.81*Math.hypot(e,t))*.78}));function z(e,t,n){let r=0;for(let i of R)r+=i.a*Math.sin(e*i.x+t*i.z+i.p+n*i.f);return r}function se(){let e=new T,t=new T,n=new T,r=!0;return(i,a,o,s)=>{let c=Math.sin(a*.21)*.087*s,l=Math.cos(c),u=-Math.sin(c),d=(e,t)=>z(e*l-t*u,e*u+t*l,a),f=d(0,-2.36),p=d(0,2.36),m=d(-.54,-1.31),h=d(.54,-1.31),g=d(-.54,1.31),_=d(.54,1.31),v=d(-.84,0),y=d(.84,0),b=(f+p+m+h+g+_+v+y+2*d(0,0))*.1,x=Math.atan((f-p+(m+h-g-_)*.56)/7.65),S=Math.atan((h-m+_-g+y-v)/3.84);n.set(x*.86,b,S*.88),r&&=(e.copy(n),!1);let C=o/4;for(let r=0;r<4;r++)t.x+=((n.x-e.x)*38-9.2*t.x)*C,t.y+=((n.y-e.y)*48-10.4*t.y)*C,t.z+=((n.z-e.z)*29-7.5*t.z)*C,e.addScaledVector(t,C);i.rotation.set(e.x*s,c,e.z*s,`YXZ`),i.position.y=.045+e.y*(.72+.28*s)}}var B=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`,ce=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`,V=e=>e.toFixed(7),le=R.map(({x:e,z:t,a:n,p:r,f:i})=>`
 wave(vec2(${V(e)},${V(t)}),${V(n)},${V(r)}+${V(i)}*tm,p,h,d);`).join(``),H=B+`
uniform float tm,wall;
float sq(float a){return a*a;}
float powerUp(){return smoothstep(65.,72.7,tm);}
float centre(float x){return wall+.93*sin(.27*x+.41*tm)+.4*sin(.61*x-tm)-.0024*x*x;}
float ridge(float x){return powerUp()*(15.1+1.01*sin(.39*x+tm*.56)+.65*sin(.84*x+.38*tm)+1.2*n(vec2(x*.49,tm*.62))+.32*n(vec2(2.78*x,tm*1.6)));}
`,ue=H+`
uniform mat4 toKeel;
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
void wave(vec2 k,float amp,float phase,vec2 p,inout float h,inout vec2 d){
 float theta=dot(p,k)+phase;
 h+=amp*sin(theta);d+=k*amp*cos(theta);
}
void main(){
 vec2 p=position.xz;
 p*=1.+dot(p,p)*.00176;
 float h=0.;vec2 d=vec2(0.);
 ${le}
 float x=p.x,a=p.y-centre(x),width=mix(7.,4.7,smoothstep(72.,76.,tm));
 float crest=exp(-sq(a/width));
 float lip=exp(-sq((a+.62)/2.82));
 float top=ridge(x);
 float steep=powerUp()*3.92;
 float lift=top*crest;
 float curl=lip*steep;
 // Analytic derivatives along the plunging front, including its overhang.
 float dy=d.y-lift*2.*a/(width*width);
 float dz=1.-2.*curl*(a+.62)/(2.82*2.82);
 float slope=.2511*cos(.27*x+.41*tm)+.244*cos(.61*x-tm)-.0048*x;
 float tilt=d.x+crest*(.394*cos(.39*x+tm*.56)+.546*cos(.84*x+.38*tm));
 normalWater=normalize(vec3(-tilt*dz+(dy-d.y)*slope,dz,-dy));
 surface=vec3(p.x,h+lift,p.y+curl);
 keel=(toKeel*vec4(surface,1.)).xyz;
 breaker=vec4(crest*powerUp(),lip*powerUp(),h,a);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(surface,1.);
}`,de=H+ce+e+`
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
uniform float immersion;
uniform mat4 toSkiff;
uniform vec4 mastLight;
void main(){
 float hull=.96*(1.-.89*sq(keel.z/2.63))*clamp(.716+.495*(keel.y-.022*keel.z*keel.z),.59,1.07);
 float border=abs(keel.x)-hull;
 if(abs(keel.z)<2.663&&border<.009&&keel.y<.696+.022*sq(keel.z))discard;
 // Match the second hull's flared sides in its moving local frame. The
 // white fringe follows the waterline even while the mast rolls.
 vec3 boat=(toSkiff*vec4(surface,1.)).xyz;
 float u=clamp((boat.y+.49-.22*sq(boat.x/1.71))/.71,0.,1.);
 float alongHull=abs(boat.x)/(1.71*(.84+.16*u));
 float gap=abs(boat.z)-(.04+(.23+.35*u)*(1.-sq(alongHull)));
 if(alongHull<1.&&gap<0.&&boat.y<.22+.22*sq(alongHull))discard;
 float contact=(1.-smoothstep(.0,.32,abs(gap)))*(1.-smoothstep(.92,1.08,alongHull));
 contact*=1.-smoothstep(.21,.56,abs(boat.y+.11));
 vec3 eye=normalize(cameraPosition-surface);
 float dist=length(surface-cameraPosition);
 float storm=powerUp(),rise=breaker.x;
 vec2 p=surface.xz+vec2(0.,surface.y*1.52);
 vec2 drift=vec2(.21,-.78)*tm;
 vec2 q=vec2(fbm(p*vec2(2.62,5.61)+drift),fbm(p*vec2(4.2,9.71)-drift));
 vec2 capillary=vec2(n(p*vec2(21.,43.)-drift*2.),n(p*vec2(32.,81.)+drift*2.));
 vec2 bump=(q-.48)*.51+(capillary-.5)*.084*(1.-smoothstep(4.,17.,dist));
 // Keep the displacement field shared with flotation. Small wavelets
 // disturb reflections and wrap over the increasingly vertical breaker.
 if(waveReady){
  vec2 slope=chopNormal(p+normalWater.xz*.19,tm);
  bump=mix(bump,slope*vec2(.289,.246),.75);
 }
 vec3 N=normalize(normalWater+vec3(bump.x,bump.y*rise,bump.y));
 if(dot(N,eye)<0.)N=-N;
 vec3 R=reflect(-eye,N);
 float glint=max(dot(R,sun),0.);
 float F=.031+.948*pow(1.-clamp(dot(N,eye),0.,1.),4.);
 float shore=smoothstep(.02,.66,breaker.z);
 vec3 deep=mix(vec3(.002,.028,.05),vec3(.021,.116,.147),.22+.78*shore);
 float sss=clamp(.28*shore+rise*.68,0.,1.)*pow(max(dot(-eye,sun),.0),2.);
 vec3 water=mix(deep,vec3(.052,.37,.325),sss);
 vec3 reflection=sky(R)*(.68+.19*smoothstep(-.012,.12,R.y));
 vec3 C=mix(water,reflection,F);
 C+=vec3(1.,.64,.35)*(1.8*pow(glint,338.)+.31*pow(glint,37.));
 // A broken path of light on facets facing the moving skiff. The signed
 // intensity switches from a warm call to the rescued boat's green reply.
 if(mastLight.w!=0.){
  vec3 ray=mastLight.xyz-surface;
  float rr=max(dot(ray,ray),.01);
  vec3 L=ray*inversesqrt(rr);
  float sparkle=pow(max(0.,dot(R,L)),83.);
  float sheen=pow(max(0.,dot(R,L)),14.);
  vec3 tint=mastLight.w>0.?vec3(1.,.55,.19):vec3(.18,.93,.79);
  C+=tint*abs(mastLight.w)*(.93*sparkle+.21*sheen)*smoothstep(.0,.17,L.y)/(1.+.017*rr);
 }
 C*=1.-.59*storm;
 // A darker face below the crest keeps the breaking water legible.
 float along=surface.x+.43*sin(surface.z*1.2+tm);
 vec2 flow=vec2(along,surface.y+tm*2.6);
 float spray=fbm(flow*vec2(3.2,.51)+q*1.66);
 float froth=fbm(p*1.32+drift+q*.96);
 float veil=pow(smoothstep(.49,1.,rise),2.);
 float lace=smoothstep(.314,.59,froth*.42+spray*.58);
 float tongue=smoothstep(.7,1.,rise+spray*.29-.081);
 vec3 front=vec3(.014,.093,.122)*(.5+rise*1.28)+vec3(.081,.21,.23)*spray*spray;
 front+=vec3(.24,.35,.365)*pow(spray,3.)*smoothstep(.05,.71,rise);
 C=mix(C,front,smoothstep(.016,.54,rise));
 float white=clamp(tongue*lace*.86+veil*(.18+.45*spray)+breaker.y*.16,0.,1.);
 float wake=(1.-smoothstep(0.,.42,abs(border)))*(1.-smoothstep(2.31,2.88,abs(keel.z)));
 white+=smoothstep(.61,.8,froth+.095*shore)*.54+smoothstep(.28,.65,froth)*(wake*.64+contact*.76);
 C=mix(C,vec3(.64,.79,.84)*(.51+.42*q.y+.13*capillary.x),min(1.,white));
 C=mix(C,sky(-eye)*(1.-storm*.63),smoothstep(19.,116.,dist)*.87);
 C=mix(C,vec3(.007,.062,.081),immersion);
 gl_FragColor=vec4(C,1.);
}`,fe=H+`
uniform float pixels;
varying float alpha;
void main(){
 float age=fract(position.z+tm*(.79+.31*position.y));
 float x=position.x+age*(1.14+position.y*1.43);
 float y=ridge(position.x)+age*(5.2+position.y*3.1)-age*age*10.6;
 float z=centre(x)+3.19+age*(4.+position.y*3.93);
 vec4 pos=modelViewMatrix*vec4(x,y,z,1.);
 alpha=smoothstep(69.,72.,tm)*sin(3.14159*age)*smoothstep(.58,2.,-pos.z);
 gl_PointSize=clamp(pixels*(.18+.75*position.y)/max(1.,-pos.z),1.,10.);
 gl_Position=projectionMatrix*pos;
}`,pe=`
varying float alpha;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(.71,.91,.93,alpha*(1.-smoothstep(.005,1.,r))*.29);
}`,me=H+`
varying vec3 particle;
void main(){
 float layer=step(.5,position.z);
 float h=position.y*10.;
 float x=position.x+h*.24;
 vec3 p=vec3(x,ridge(position.x)+h*.76,centre(x)+mix(.51,5.25,layer));
 particle=vec3(position.x,h,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,U=H+`
varying vec3 particle;
void main(){
 float x=particle.x,h=particle.y,layer=particle.z;
 vec2 p=vec2(x-.69*tm,h+tm*(-1.75+layer*.47));
 p+=fbm(p*.67+vec2(.3,tm*.44))*1.12;
 float cloud=fbm(p*vec2(1.11,.63));
 float spray=fbm(p*vec2(4.65,2.1));
 float front=h+1.65*sin(1.1*x+tm*.68)*.32;
 float density=1.-smoothstep(-2.,4.,front+3.45-5.77*cloud-1.45*spray);
 density*=smoothstep(-5.,-.8,h)*smoothstep(68.,72.4,tm);
 vec3 c=mix(vec3(.116,.195,.23),vec3(.69,.827,.85),.27*spray+.75*cloud);
 gl_FragColor=vec4(c,density*(.65+.21*layer));
}`,he=B+`
varying vec2 coord;
uniform float tm,veil;
void main(){
 vec2 p=coord*2.-1.;
 float t=tm-76.55;
 vec2 q=vec2(p.x*3.1,p.y*2.7-t*1.3);
 vec2 f=vec2(fbm(q+vec2(t*.3,0.)),fbm(q*1.87-vec2(.7*t,0.)));
 float a=fbm(q*1.76+f*3.8+t*1.23);
 float b=fbm(q*8.+f*5.4-t*3.6);
 float opacity=smoothstep(.02,.49,t+.24*a+.036*b-.17+.113*smoothstep(.43,.58,t));
 vec3 foam=vec3(.46,.69,.74)*smoothstep(.24,.83,a*.57+b*.43);
 vec3 deep=vec3(.009,.051,.067);
 vec3 shafts=vec3(.013,.18,.21)*a*pow(.7+p.y*.47,2.)*(.46+.76*f.x);
 vec3 col=mix(foam,deep+shafts,smoothstep(.24,1.08,t+b*.37));
 gl_FragColor=vec4(col*(1.-smoothstep(1.34,2.,t))*(1.-.24*dot(p,p)),opacity*veil);
}`;function ge(e){let t=e?450:242,n=t+1,r=90/t,i=new Float32Array(n*n*3),a=e?new Uint32Array(6*t*t):new Uint16Array(6*t*t);for(let e=0,o=0;e<n;e++)for(let s=0;s<n;s++){let c=e*n+s,l=c+n;i[c*3]=s*r-45,i[c*3+2]=e*r-45,s!==t&&e!==t&&(a[o++]=c,a[o++]=l,a[o++]=c+1,a[o++]=l,a[o++]=l+1,a[o++]=c+1)}let o=new te;return o.setAttribute(`position`,new C(i,3)),o.setIndex(new C(a,1)),o.boundingSphere=new b(new T,45*Math.SQRT2),o}function _e(e,n,r,i,a,o){let s={value:-120},l={value:new j},d={value:0},f={value:0},p={value:1},m={...t(!i),tm:a,veil:p,wall:s,toKeel:l,toSkiff:{value:r},mastLight:{value:o},immersion:d,pixels:f},g=new I(ge(i),new u({uniforms:m,side:2,vertexShader:ue,fragmentShader:de}));g.frustumCulled=!1,e.add(g);let _=new te,v=new Float32Array((i?17200:5900)*3),y=68,b=()=>(y=Math.imul(y,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<v.length;e+=3)v[e]=(b()-.5)*54,v[e+1]=b(),v[e+2]=b();_.setAttribute(`position`,new C(v,3));let x=new h(_,new u({uniforms:m,transparent:!0,depthWrite:!1,vertexShader:fe,fragmentShader:pe}));x.frustumCulled=!1,e.add(x);let S=new A;for(let e=0;e<2;e++){let t=new c(108,1,i?488:242,2);t.translate(0,0,e);let n=new I(t,new u({vertexShader:me,fragmentShader:U,uniforms:m,side:2,transparent:!0,depthWrite:!1,forceSinglePass:!0}));n.frustumCulled=!1,n.renderOrder=3+e,S.add(n)}e.add(S),x.renderOrder=5;let w=new I(new c(2,2),new u({uniforms:m,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:he}));e.add(w),w.renderOrder=100,w.frustumCulled=!1;let T=se();return(e,t,r,i=-1)=>{if(p.value=1-k.smoothstep(i,.06,1.14),g.visible=i<0,w.visible=e>76.31&&p.value>0,!g.visible){x.visible=S.visible=!1;return}let a=d.value=k.smoothstep(e,76.8,77.57);s.value=Math.max(-120,-65+Math.max(0,e-67)*5.91),f.value=innerHeight*.076,x.visible=e>69&&a<1,S.visible=e>68&&a<1,T(n,e,t,r),n.updateMatrixWorld(),l.value.copy(n.matrixWorld).invert()}}var ve=B+`
varying vec3 ray;
uniform float time;
void main(){
 vec3 d=normalize(ray);
 float u=max(.01,d.y);
 vec2 slope=d.xz/(u+.085);
 vec2 p=cameraPosition.xz-cameraPosition.y*slope;
 float t=time;
 vec2 f=p*vec2(.65,1.67)+vec2(.41,-.49)*t;
 float froth=fbm(f*.67+vec2(.02,t*.2));
 float chop=fbm(f*2.7+froth*4.);
 float glow=fbm(p*.85+vec2(.095,t*.58)+.85*chop);
 float lens=smoothstep(.57,.905,u+.18*(froth+chop-1.));
 vec3 depth=vec3(.003,.019,.035)+vec3(.008,.082,.107)*smoothstep(-.26,.83,d.y);
 vec2 sun=slope-vec2(.25,-.68);
 float radius=dot(sun,sun);
 float beam=exp(-5.4*radius);
 float clear=exp(-.65*radius);
 float cell=pow(max(0.,glow*1.14+.15),3.);
 float wave=smoothstep(.11,.83,(1.-abs(glow-chop-.12)*2.)*froth*1.7);
 vec3 light=vec3(.16,.51,.575)*(.3+.81*cell)+vec3(.73,.98,.98)*(.135+.87*wave)*beam;
 vec3 sea=mix(depth,light,lens*(.35+.65*clear));
 sea+=vec3(.045,.19,.207)*pow(max(0.,.98-3.*abs(froth-.55)),5.)*clear*wave;
 // Faint cones of scattered light below the patch of open sky.
 vec2 q=sun/(1.+.84*length(sun));
 float az=atan(q.y,q.x);
 float rays=n(vec2(az*19.,t*.38))*.4+n(vec2(az*64.,t*.64))*.19+n(vec2(az*4.8,t*.25))*.75;
 sea+=vec3(.096,.29,.315)*pow(rays,2.)*smoothstep(.0,.55,radius)*exp(-.14*radius)*smoothstep(-.26,.6,d.y);
 float silt=fbm(d.xz*4.6-.23*t);
 sea=mix(sea,depth,.58*(1.-smoothstep(.18,.69,silt)));
 sea*=.78+.22*smoothstep(-.45,.41,d.y);
 sea+=(n(gl_FragCoord.xy)-.5)*.009;
 gl_FragColor=vec4(sea,1.);
}`;function ye(e,t){let n=e?2230:955,r=new _,i=new c(2,2);r.setIndex(i.index),r.setAttribute(`position`,i.getAttribute(`position`));let a=new Float32Array(n*4),o=new Float32Array(n*3),s=254,l=()=>(s=Math.imul(s,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<n;t++){let n=t%5<2,r=t<(e?130:65),i=l()<.46,s=l()<.5?-1:1,c=l(),u=n?s*(i?.34+l()*.32:.38+l()*1.04):l()*13-6.5,d=n?-6.5+c*5.52:-7+c*7,f=n?i?1.39+l()*1.43:-2.2+l()*3.43:l()*10-6,p=n?.003+.023*l()**3:.002+.005*l()**2;a.set(r?[l()-.5,l()*4.18,l()-.5,.002+.009*l()**3]:[u,d,f,p],t*4),o.set([l()*6.28,n?.55+l()*.48:.04+l()*.081,r?2:+!!n],t*3)}r.setAttribute(`initial`,new d(a,4)),r.setAttribute(`drift`,new d(o,3)),r.instanceCount=n;let f=new u({depthWrite:!1,transparent:!0,uniforms:t,vertexShader:`
   attribute vec4 initial;attribute vec3 drift;uniform float time;uniform vec3 source;
   varying vec2 uv0;varying vec3 heightFade;
   void main(){
    float phase=drift.x+time*(1.9+drift.y);
    vec3 loc=initial.xyz+vec3(.11*sin(phase)+.09*time,drift.y*time,.124*cos(phase*.83));
    // Released at the historical position of the falling light, never
    // dragged back down with it. Gas rises in a widening helical trail.
    float vent=1.;
    if(drift.z>1.5){
     float age=time-initial.y;
     float a=max(0.,age);
     loc=source+vec3(-a*.245,.11+1.53*a,-a*.704);
     loc.xz+=initial.xz*(.08+.45*a)+vec2(sin(phase),cos(phase))*(.06+.05*a);
     vent=smoothstep(.0,.11,age)*(1.-smoothstep(.75,1.26,age));
    }
    vec4 center=modelViewMatrix*vec4(loc,1.);
    float alpha=smoothstep(.0,.5,-loc.y)*smoothstep(.14,.57,-center.z)*(1.-smoothstep(3.,9.,-center.z));
    float size=initial.w*(1.+.047*sin(phase*3.));
    center.xy+=position.xy*vec2(size,size*(1.-min(drift.z,1.)*(.155+.095*sin(phase*4.))));
    center.x+=position.y*.15*size*cos(phase);
    gl_Position=projectionMatrix*center;
    uv0=position.xy;heightFade=vec3(vent*alpha,min(drift.z,1.),1.-smoothstep(.0,.87,length(loc-source)));
   }`,fragmentShader:`
   uniform vec3 tint;varying vec2 uv0;varying vec3 heightFade;
   void main(){
    float r=dot(uv0,uv0);
    if(r>1.||heightFade.x<=.0)discard;
    vec3 N=vec3(uv0,sqrt(max(.0,1.-r)));
    float gleam=pow(max(.0,dot(N,vec3(-.25,.78,.572))),17.);
    float edge=smoothstep(.2,.96,r);
    float base=pow(max(0.,-.9*N.y+.18*N.z),4.);
    vec3 color=vec3(.002,.021,.036)+vec3(.64,.89,1.)*(gleam+base+.42*edge);
    color+=tint*heightFade.z*(.3+base+edge);
    color=mix(vec3(.44,.8,.82)+heightFade.z*tint*.9,color,heightFade.y);
    float a=mix(.53*(1.-r),.22+.53*edge+.7*gleam+.49*base,heightFade.y);
    gl_FragColor=vec4(color,a*heightFade.x*(1.-smoothstep(.86,1.,r)));
   }`}),p=new I(r,f);return p.renderOrder=10,p.frustumCulled=!1,p}var be=k.smoothstep,xe=(e,t,n)=>new T(e,t,n);function Se(e,t){let r=n(),i=new A;i.name=`The watcher`;let a=e?114:61;for(let t=0;t<a;t++){let n=t*2.39996,i=t<a*.58,o=i?.32+.27*Math.sin(n*7)**2:.77+1.62*Math.sin(1.71*t)**2,s=i?2.45:.47*Math.cos(t),c=Array.from({length:13},(e,r)=>{let i=r/12,a=n+s*i+.29*Math.sin(i*6.28+t),c=.134+o*i;return xe(Math.cos(a)*c+.42*i*i,Math.sin(a)*c*(.78+.22*Math.sin(n*4))-.27*i*i,-.08-.14*Math.sin(6*i+n)-.45*i-.58*i*Math.sin(t*5))}),l=i?.033+.022*Math.sin(n*4)**2:.012+.05*Math.sin(t*4)**2;r.add(c,e?42:25,e?7:5,e=>l*(1-.94*e**3),t%5?463387:1582892,.085)}let o=new I(r.build(),new u({uniforms:{time:t},vertexColors:!0,vertexShader:`
   uniform float time;
   varying vec3 v,n,tone;
   void main(){
    float phase=3.1*time+position.y*4.+position.x*1.6;
    vec3 loc=position+uv.y*uv.y*vec3(.11*sin(phase),.13*cos(phase*1.2),.2*sin(phase+2.));
    vec4 p=modelViewMatrix*vec4(loc,1.);
    n=normalMatrix*normal;v=-p.xyz;tone=color;
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:`
   varying vec3 v,n,tone;
   void main(){
    vec3 N=normalize(n),V=normalize(v);
    float edge=pow(1.-abs(dot(N,V)),2.);
    float reflection=pow(max(0.,dot(N,normalize(V+vec3(.34,.91,-.65)))),12.);
    vec3 col=vec3(.008,.025,.038)+tone+.28*vec3(.32,.68,.78)*(edge+reflection);
    gl_FragColor=vec4(mix(col,vec3(.024,.121,.156),smoothstep(2.,6.,length(v))),1.);
   }`})),s=new I(new y(.226,40,28),new u({uniforms:{time:t},vertexShader:`
   varying vec3 v,eyeNormal;varying vec3 local;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eyeNormal=normalMatrix*normal;v=-p.xyz;local=normalize(position);
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:B+`
   varying vec3 v,eyeNormal,local;
   uniform float time;
   void main(){
    vec3 N=normalize(eyeNormal),V=normalize(v);
    vec3 dir=normalize(local);
    float edge=pow(1.-abs(dot(N,V)),1.9);
    float a=smoothstep(4.44,5.25,time)*(1.-smoothstep(6.07,6.45,time));
    vec2 p=dir.xy;
    float fold=fbm(p*8.);
    float lid=abs(p.y+.074*p.x+.02*(fold-.5))+.47*p.x*p.x;
    float shutter=smoothstep(-.02,.024,.57*a-lid);
    vec2 gaze=.092*vec2(sin(time*6.),cos(time*3.1))*(1.-smoothstep(5.,5.72,time));
    vec2 uv=p-gaze;
    float phase=atan(uv.y,uv.x);
    float r=length(uv);
    vec2 fibre=vec2(phase*18.+.7*fold,r*3.1);
    float flare=n(fibre)*.37+.65*n(fibre*2.7)+.21*n(fibre*4.8);
    float pupil=.28-.128*smoothstep(5.,5.65,time);
    float slit=length(uv*vec2(1.33,.79));
    float inner=smoothstep(pupil-.017,pupil+.008,slit+.009*flare);
    float stop=1.-smoothstep(.38,.57,r+.081*fold);
    float fire=pow(flare,2.)*(.44+1.6*stop);
    vec3 iris=mix(vec3(.32,.021,.003),vec3(1.,.51,.1),fire*.52);
    iris=inner*(iris*(.34+stop*fire)+vec3(.82,.26,.04)*exp(-17.*abs(pupil-slit)));
    vec3 dark=vec3(.003,.011,.018);
    vec3 skin=mix(dark,vec3(.087,.113,.132),fold*fold);
    float line=1.-smoothstep(.0,.04,abs(.57*a-lid));
    skin+=vec3(.22,.047,.021)*line*fold;
    vec3 col=mix(skin,dark+iris,shutter*smoothstep(.4,.8,dir.z));
    vec3 R=reflect(-V,N);
    float rim=pow(max(0.,dot(R,normalize(vec3(.4,.94,.18)))),16.);
    float fleck=pow(max(0.,dot(R,normalize(vec3(-.57,.71,.3)))),105.);
    col+=vec3(.39,.89,.98)*(edge*.42+fleck+rim*(.17+.54*shutter)*smoothstep(.11,.83,fold));
    gl_FragColor=vec4(col,1.);
   }`}));return s.scale.z=.82,i.add(o,s),i}var Ce=77.14;function we(e,t,n,r,i,a){let o=new A;o.name=`Undertow`;let s={value:0},l={value:new O},d={time:s,tint:l,source:{value:r.position}},f=new I(new y(80,24,16),new u({uniforms:d,depthWrite:!1,side:1,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:ve}));f.renderOrder=-5;let p=new c(1,1,16,56),m=p.attributes.position;for(let e=0;e<m.count;e++){let t=m.getX(e)*2,n=m.getY(e)*5.35;m.setXYZ(e,.652*t*(1-.89*(n/2.63)**2),-.09-.14*(1-Math.abs(t))+.022*n*n,n)}p.computeVertexNormals();let h=new I(p,new N({color:1644824,side:2})),g=Se(a,s),_=new I(new c(2,2),new u({transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{time:s},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform float time;
   void main(){gl_FragColor=vec4(.002,.011,.018,smoothstep(5.78,6.53,time));}`}));_.frustumCulled=!1,_.renderOrder=105;let v=ye(a,d);o.add(f,v,g,_),o.visible=!1,n.add(h),h.visible=!1,e.add(o);let b=new T,x=new O(5636069),S=new O(0xff913b);return(e,a,c,u)=>{o.visible||(o.visible=!0,h.visible=!0,o.add(r),r.name=`Drifting lantern`);let d=k.clamp(e,0,6.599999999999994),p=+!c,m=1-be(t.aspect,.54,1.15);s.value=d;let _=1-Math.exp(-1.36*d);t.position.set(-.04-.33*Math.sin(.82*d)*p,-1.56-1.6*_-.264*d,2.13+.447*d);let v=.69+.193*p*be(d,.23,2.51)-.23*p*be(d,2.5,4.42);b.copy(t.position),b.y+=Math.tan(v),--b.z,t.lookAt(b),t.rotateZ(p*(-.38*Math.exp(-d*1.25)+.097*Math.sin(1.33*d))),t.fov=58+m*22+p*9*Math.exp(-1.4*d),t.updateProjectionMatrix(),f.position.copy(t.position),n.rotation.set(.16+.11*Math.cos(d*1.83),.69+.17*d,2.34+.78*be(d,.21,2.61)+.09*Math.sin(d*2.1)),n.position.set(.56*d-.82,.27+.074*Math.cos(3.2*d),.41-.34*d);let y=d-.45*(1-Math.exp(-d/.45));r.position.set((.245*d-1.02+.103*Math.cos(d*2.2))*(1-.29*m),-.28-.98*y,.52+.704*d),r.rotation.set(.48+.26*Math.cos(d*1.73),.39+.92*d,.43*Math.cos(d*1.26)-.88*Math.sin(d*1.77),`ZXY`),l.value.copy(a?x:S),i.color.copy(l.value),i.intensity=.086+.08*Math.exp(-(((d-3.54)*3)**2));let C=be(d,3.8,5.75);g.visible=!u&&d>=2.7,g.position.set(-6.3+6.28*be(d,2.7,5.14),-1.56-1.91*C,1.02+2.18*C),g.rotation.set(.695,.07*Math.cos(d),-.72+.38*d)}}var Te=6.55,W=12e3,G=Math.PI*2;function*Ee(e,t){let n=e.createBuffer(2,Math.ceil(W*Te),W),r=n.getChannelData(0),i=n.getChannelData(1),a=12617,o=()=>(a=Math.imul(a,1664525)+0x3c6ef35f>>>0)/4294967296,s=4800;function*c(e,t,n,a,o){let c=Math.round(e*W),l=Math.min(r.length,c+Math.round(t*W)),u=a*Math.sqrt((1-n)*.5),d=a*Math.sqrt((1+n)*.5);for(let e=c;e<l;e++){let t=o((e-c)/W);r[e]+=t*u,i[e]+=t*d,--s||(s=4800,yield)}}for(let e of[-1,1]){let t=0,n=0;yield*c(0,4.7,e*.77,.201,r=>(n+=(2*o()-1-n)*.148,t+=(n-t)*.046,(n-t)*Math.min(r*4,1)*Math.exp(-r*.92)*(.83+.17*Math.sin(6*r+e))))}for(let[e,t,n]of[[.06,22,-.58],[.59,14,.62],[1.84,8,-.4],[4.12,6,.45]])for(let r=0;r<t;r++){let t=o(),r=318+1020*t*t,i=.18-.109*t;yield*c(e+o()*.83,i,n+(o()-.5)*.64,.019+o()*.048,e=>{let t=e/i;return Math.sin(G*r*e*(.83+.28*t))*Math.min(1,e*620)*Math.exp(-6.8*t)})}yield*c(.74,2.52,-.27,.086,e=>{let t=G*(92*e-5.3*e*e)+.21*Math.sin(19*e);return Math.sin(Math.PI*e/2.52)**2*(.73+.27*Math.sin(16*e+.7*Math.sin(3*e)))*(Math.sin(t)+.47*Math.sin(2.033*t)+.31*Math.sin(3.13*t))});for(let[e,n,r,i]of[[0,220,.061,-.27],[.028,442,.044,.03],[.16,659.26,t?.052:0,.38],[.32,886,t?.022:.004,.55]])yield*c(3.24+e,1.58,i,r,e=>{let t=G*n*(1.021*e-.019*e*e);return Math.sin(t)*Math.min(e*18,1)*Math.exp(-3.9*e)});for(let e of[2.77,3.98,5.04,5.99])for(let[t,n,r]of[[0,83,.145],[.171,114,.076]])yield*c(e+t,.35,0,r,e=>{let t=G*n*(e-.95*e*e);return(Math.sin(t)+.35*Math.sin(2*t))*Math.min(1,e*62)*Math.exp(-17*e)});for(let e=Math.ceil(r.length-1-.48*W);e<r.length;e++){let t=(r.length-1-e)/(.48*W);r[e]*=t,i[e]*=t}return n}function*De(e){let t=24e3,n=175440,r=e.createBuffer(2,n,t),i=9103,a=()=>(i=Math.imul(i,1664525)+0x3c6ef35f>>>0)/0x80000000-1,o=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},s=r.getChannelData(0),c=r.getChannelData(1),l=[0,0],u=[0,0],d=[0,0],f=0,p=0;for(let e=0;e<n;e++){let n=e/t;f+=.028*(a()-f),p+=.007*(f-p);for(let t=0;t<2;t++){let r=n-t*.14,i=a();l[t]+=.039*(i-l[t]),u[t]+=.18*(i-u[t]),d[t]+=.78*(i-d[t]);let m=o(r/5.6),h=.74+.17*Math.sin(r*3.93+t*.94)+.09*Math.sin(13.13*r),g=.21*o((r-1.6)/1.3)+.79*o((r-4.1)/2.54),_=(d[t]-u[t])*(.054+.16*g)*h*(1-o((n-6.57)/.37)),v=(u[t]-l[t])*(.145+.37*g)*(1-o((n-6.55)/.52)),y=(f-p)*1.62+l[t]*.48,b=r-6.47,x=b>0?.25*Math.sin(G*(90*b-59*b*b))*Math.min(b*32,1)*Math.exp(-5*b):0,S=o(n/1.49)*(.15+.85*m)*(1-o((n-6.59)/.71));(t?c:s)[e]=.69*Math.tanh((y+_+v+x)*S*1.52)}e%3600==3599&&(yield)}return r}function Oe(e,t){return Ae(e,t,De,7.31)}function ke(e,t){return Ae(e,t,Ee,Te)}function Ae(e,t,n,r){let i,a=!1,o=!1,s,c;function l(){if(!c)return;let{node:t,gain:n}=c,r=e.currentTime;c=void 0,n.gain.cancelScheduledValues(r),n.gain.setTargetAtTime(0,r,.002),t.stop(r+.012)}function u(u,d){if(o)return;if(!Number.isFinite(u)||u>=r||u<-8){l();return}for(a!==d&&(l(),a=d,i=s=void 0);!i;){s??=n(e,a);let t=s.next();if(t.done)i=t.value,s=void 0;else if(u<0)return}if(u<0){l();return}let f=e.currentTime;if(c&&Math.abs(f-c.start-u)<.12)return;l();let p=e.createGain(),m=e.createBufferSource();m.buffer=i,m.connect(p),p.connect(t),p.gain.value=0,p.gain.setTargetAtTime(1,f,.002),m.onended=()=>{m.disconnect(),p.disconnect()},c={node:m,gain:p,start:f-u},m.start(f,u)}return{tick:u,pause:l,dispose(){o=!0,l(),i=s=void 0}}}var je=B+`
varying vec4 pulse;
varying vec2 worldXZ;
void main(){
 vec2 p=pulse.xy;
 float r=length(p);
 float aa=min(.031,.5*fwidth(r));
 if(r>pulse.z+.068) discard;
 float crest=r-pulse.z;
 float chop=n(worldXZ*20.3);
 crest+=.019*(chop-.5)+.011*sin(p.x*24.+p.y*17.);
 float width=.009+aa+.016*r;
 vec2 dir=p/max(.002,r);
 float gleam=dot(dir,vec2(.4,.91));
 float lobe=.33+.67*abs(gleam);
 float front=1.-smoothstep(.0,width,abs(crest));
 float back=1.-smoothstep(.0,width*1.35,abs(crest+.033));
 float falloff=smoothstep(-.19,-.048,crest)*(1.-smoothstep(-.03,.0,crest));
 float trail=(.5+.5*cos(98.*crest))*falloff;
 float light=front+.48*trail;
 vec3 rim=mix(vec3(.29,.61,.72),vec3(.99,.78,.51),pow(max(.0,gleam),7.));
 vec3 c=mix(vec3(.004,.038,.061),rim,light);
 float fade=pulse.w*lobe*(.42+.58*chop)*smoothstep(.0,.046,r);
 gl_FragColor=vec4(c,fade*(.77*light+.44*back));
}`,Me=`
attribute vec4 centre;
attribute vec4 motion;
varying vec2 point;
varying float opacity;
void main(){
 vec4 v=modelViewMatrix*vec4(centre.xyz,1.);
 vec3 speed=mat3(modelViewMatrix)*motion.xyz;
 vec2 flow=speed.xy+speed.z*v.xy/max(.1,-v.z);
 float s=length(flow);
 vec2 axis=s>.001?flow/s:vec2(0.,1.);
 vec2 across=vec2(axis.y,-axis.x);
 v.xy+=across*position.x*centre.w+axis*position.y*(centre.w+.0037*s);
 point=position.xy;opacity=motion.w;
 gl_Position=projectionMatrix*v;
}`,Ne=`
varying vec2 point;
varying float opacity;
void main(){
 float r=dot(point,point);
 float edge=1.-smoothstep(.55,1.,r);
 float rim=smoothstep(.03,.61,r);
 float glint=max(0.,1.-length(point-vec2(-.27,.39))*2.);
 vec3 c=mix(vec3(.06,.22,.29),vec3(.65,.86,.92),rim)+vec3(1.,.75,.41)*glint;
 gl_FragColor=vec4(c,opacity*edge*(.55+.45*rim));
}`;function Pe(e){let t=e.audio;if(!t)return;let{ctx:n,noise:r,fx:i}=t,a=n.createStereoPanner(),o=n.createGain(),s=n.createBiquadFilter();s.type=`lowpass`,s.Q.value=.7,o.gain.value=0,s.connect(o).connect(a).connect(i);let c=new T,l=new T,u;function d(){u&&(u.onended=null,u.stop(),u.disconnect(),u=void 0,o.gain.cancelScheduledValues(n.currentTime),s.frequency.cancelScheduledValues(n.currentTime))}function f(t,i,d,f){if(n.state!==`running`||u)return;let p=n.currentTime,m=d?.36:.61;c.copy(t).sub(e.camera.position);let h=Math.max(1,c.length());l.set(1,0,0).applyQuaternion(e.camera.quaternion),a.pan.value=.87*c.dot(l)/h;let g=(d?.046:.085)*i*Math.min(1,3.3/h);s.frequency.setValueAtTime((d?2400:1250)*(1+.23*f),p),s.frequency.exponentialRampToValueAtTime(d?860:290,p+m),o.gain.setValueAtTime(0,p),o.gain.linearRampToValueAtTime(g,p+.017),o.gain.exponentialRampToValueAtTime(.32*g,p+m*.23),o.gain.linearRampToValueAtTime(.53*g,p+m*.35),o.gain.exponentialRampToValueAtTime(1e-5,p+m);let _=n.createBufferSource();_.buffer=r,_.connect(s),u=_,_.onended=()=>{_.disconnect(),u=void 0},_.start(p,f*Math.max(0,r.duration-m),m)}return{play:f,stop:d,dispose(){d(),s.disconnect(),o.disconnect(),a.disconnect()}}}function Fe(e){let t=e.high,n=Pe(e),r=Array.from({length:t?7:5},()=>({x:0,z:0,start:-10,life:1,energy:0})),i=Array.from({length:t?64:26},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,start:-10})),a=90/(t?450:242),o=t?8:5,s=(o+1)**2*r.length,c=(e,t)=>new C(new Float32Array(e*t),t).setUsage(ie),l=c(s,3),f=c(s,4),p=new te,h=[];p.setAttribute(`position`,l),p.setAttribute(`pulseData`,f);for(let e=0;e<r.length;e++)for(let t=0;t<o;t++)for(let n=0;n<o;n++){let r=e*(o+1)**2+t*(o+1)+n,i=r+o+1;h.push(r,i,r+1,i,i+1,r+1)}p.setIndex(h);let g=new I(p,new u({transparent:!0,depthWrite:!1,fragmentShader:je,vertexShader:`attribute vec4 pulseData;varying vec4 pulse;varying vec2 worldXZ;
   void main(){pulse=pulseData;worldXZ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`})),v=new _;v.setAttribute(`position`,new m([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),v.setIndex([0,1,2,0,2,3]);let y=()=>new d(new Float32Array(i.length*4),4).setUsage(ie),b=y(),x=y();v.setAttribute(`centre`,b),v.setAttribute(`motion`,x);let S=new I(v,new u({transparent:!0,depthWrite:!1,vertexShader:Me,fragmentShader:Ne}));for(let t of[g,S])t.frustumCulled=!1,t.visible=!1,e.scene.add(t);g.renderOrder=1,S.renderOrder=2;let w=807,E=0,ee=0,D=()=>(w=Math.imul(w,1664525)+0x3c6ef35f>>>0)/4294967296;function O(e,t,n,i,a){let o=r[E++%r.length];o.x=e,o.z=t,o.start=n,o.energy=i,o.life=a}function A(t,n){let s=0,c=0;for(let e of r){let r=t-e.start,i=r/e.life;if(i<0||i>=1)continue;let u=.034+r*(.72-.24*i),d=e.energy*(1-i*i)*n,p=Math.round(e.x/a-o*.5),m=Math.round(e.z/a-o*.5);for(let n=0;n<=o;n++)for(let r=0;r<=o;r++){let i=a*(p+r),o=a*(m+n),c=1+(i*i+o*o)*.00176,h=i*c,g=o*c;l.setXYZ(s,h,z(h,g,t)+.002,g),f.setXYZW(s++,h-e.x,g-e.z,u,d)}c+=o*o*6}g.visible=c>0,c&&(p.setDrawRange(0,c),l.needsUpdate=f.needsUpdate=!0);let u=0;for(let r of i){let i=t-r.start;if(i<0||i>.62)continue;if(e.reduced){r.start=-10;continue}let a=r.x+r.vx*i,o=r.z+r.vz*i,s=r.y+i*(r.vy-4.905*i),c=s-z(a,o,t);c<0?(r.start=-10,r.r>.0079&&i>.095&&O(a,o,t,.34,.29)):(b.setXYZW(u,a,s,o,r.r),x.setXYZW(u++,r.vx,r.vy-9.81*i,r.vz,n*Math.min(1,c*45,(.62-i)*12)))}S.visible=u>0,u&&(v.instanceCount=u,b.needsUpdate=x.needsUpdate=!0)}let j=new T,M=new T,N=new T,P=-1,F=0,ne=-1,L=-1,re=!1;function ae(){for(let e of r)e.start=-10;for(let e of i)e.start=-10;ne=L=-1,n?.stop()}function oe(r,a,o,s){if(re)return;if(r>=68){P<68&&(ae(),g.visible=S.visible=!1),P=r;return}let c=o.y-z(o.x,o.z,r),l=r-P;if(P<0||l<0||l>.15){ae(),M.copy(o),F=c,P=r,g.visible=S.visible=!1;return}if(a<=0||l===0)return;let u=1-k.smoothstep(r,65,68),d=(o.x-M.x)/l,f=(o.z-M.z)/l,p=Math.hypot(d,f),m=Math.abs(c-F)/l,h=c<=0&&F>0,_=c>0&&F<=0,v=h||_,y=c<=0&&s.y>=z(s.x,s.z,r);if(y||v){if(y){let e=0,t=1;for(let n=0;n<7;n++){let n=(e+t)*.5;j.lerpVectors(o,s,n),j.y<z(j.x,j.z,r)?e=n:t=n}}else j.lerpVectors(M,o,F/(F-c));j.y=z(j.x,j.z,r);let a=v&&r-L>.28,l=r-ne>(e.reduced?.45:t?.205:.28)&&p>.12&&j.distanceToSquared(N)>.008;if(a||l){let o=Math.min(1,.38+.74*m+.24*p),s=o*(a?_?.76:1:.55);O(j.x,j.z,r,s*(e.reduced?.53:1),e.reduced?.63:a?1.08:.76),a&&(n?.play(j,o*u*(e.reduced?.68:1),_,D()),L=r);let c=a?t?25:11:t?6:3,l=e.reduced?0:Math.ceil(c*o);for(let e=0;e<l;e++){let t=i[ee++%i.length],n=D()*Math.PI*2,o=Math.cos(n),c=Math.sin(n),l=(.18+.82*D())*s;t.x=j.x+.034*o,t.z=j.z+.034*c,t.y=z(t.x,t.z,r)+.009,t.vx=o*l+d*.44,t.vz=c*l+f*.44,t.vy=.39+s*(.28+1.49*D()),t.r=.0027+.0047*D()+(e===0&&a?.0035:0),t.start=r}ne=r,N.copy(j)}}M.copy(o),F=c,P=r,A(r,u)}function R(){if(!re){re=!0,n?.dispose();for(let e of[g,S])e.removeFromParent(),e.geometry.dispose(),e.material.dispose()}}return{tick:oe,dispose:R}}function Ie(e,t,n){let r=(e,t,n)=>new T(e,t,n),o=[];function s(e,r=`oak`){let i=new E,a=new Image,s=!1,c;return i.addEventListener(`dispose`,()=>{s=!0,c?.close()}),o.push(new Promise(n=>{a.onerror=()=>n(null),a.onload=async()=>{if(s)return n(null);try{if(await a.decode(),s)return n(null);typeof createImageBitmap==`function`&&(c=await createImageBitmap(a,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}))}catch{}if(s)return c?.close(),n(null);i.image=c??a,i.flipY=!c,i.needsUpdate=!0,n(i)},a.src=t+`materials/`+r+`-`+e+`.webp`})),e===`albedo`&&(i.colorSpace=ae),i.wrapS=i.wrapT=f,i.anisotropy=n?8:2,i}let l=new N({map:s(`albedo`),normalMap:s(`normal`),roughnessMap:s(`roughness`),normalScale:new L(.54,.54),roughness:.64,color:0xaf8066,side:2}),u=new N({map:s(`albedo`,`flax`),normalMap:s(`normal`,`flax`),roughnessMap:s(`roughness`,`flax`),normalScale:new L(2.4,2.4),color:0xe9f3da,roughness:.98,side:2}),d=new N({color:2103574,roughness:.76,side:2}),p=new N({color:0xa96a38,metalness:.48,roughness:.37}),m=new N({color:1052171,roughness:.77,side:2}),h=new N({color:8873804,roughness:.84}),g=new Map;function _(e,t){let n=g.get(e)??[];n.push(t),g.set(e,n)}let v=e=>.96*(1-.89*(e/2.63)**2);function b(e,t,r,a,o){let s=new i(a,.076,o,n?2:1,.009),{position:c,uv:u}=s.attributes;for(let t=0;t<c.count;t++){let n=c.getX(t),i=c.getZ(t),s=c.getY(t);u.setXY(t,(a>o?n:i)*.57+3.1*e,(a>o?i:n)*.94+s+r*2.7+e*.98)}_(l,s.translate(e,t,r))}for(let e=-5;e<=5;e++)b(e*.13,.066,0,.127,4.58-.075*e*e);let x=[-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12],C=(e,t,r,i=24)=>_(e,new S(new ee(r),i,t,n?10:6));for(let e of[-1,1]){let t=(t,n)=>r(e*v(t)*(.67+.056*n),n*.113-.092+.022*t*t,t);for(let e=0;e<7;e++){let n=new c(1,1,48,1),{position:r,uv:i}=n.attributes;for(let n=0;n<r.count;n++){let a=r.getX(n)*5.35,o=e+r.getY(n)+.5;r.setXYZ(n,...t(a,o).toArray()),i.setXY(n,a*.48+.154*e,.38*e+(o-e)*.163)}n.computeVertexNormals(),_(e===6?d:l,n),e>0&&C(m,.0055,Array.from({length:18},(n,r)=>t((r/17-.5)*5.35,e)),48)}for(let t of x){let n=v(t)*e;C(d,.036,[r(n*.56,.07,t),r(n*.83,.39,t),r(n*1.03,.695+t*t*.022,t)]);for(let r of[.31,.59])_(p,new y(.014,8,6).translate(n*(.56+.86*(r-.07))-e*.032,r+.022*t*t,t))}C(l,.041,Array.from({length:18},(e,n)=>t((n/17-.5)*5.3,7.08)),56);for(let e of x){let n=t(e,7.08);_(p,new y(.012,10,6).scale(1,.52,1).translate(n.x,n.y+.04,e))}}for(let e of[-1.52,-.72,1.09,2.12]){let t=v(e)*.922;b(0,.462,e,t*2,.33);for(let n of[-1,1])for(let r of[-.114,.114])_(p,new re(.011,.013,.005,10).translate(n*(t-.053),.501,e+r))}let w=Array.from({length:169},(e,t)=>{let n=t/24*Math.PI*2,i=.057+.00114*t;return r(.106+Math.cos(n)*i,.117+.002*Math.sin(n*2),.21+Math.sin(n)*i)});w.push(r(.35,.117,.37),r(.23,.117,.61),r(.33,.117,.91),r(.24,.117,1.23)),C(h,.012,w,n?460:242);for(let[t,n]of g){let r=n.every(e=>e.index)?n:n.map(e=>{if(!e.index)return e;let t=e.toNonIndexed();return e.dispose(),t});e.add(new I(a(r),t)),r.forEach(e=>e.dispose())}return{wood:l,tar:d,bronze:p,linen:u,ready:Promise.all(o).then(e=>e.filter(e=>!!e))}}var K=(e=0,t=0,n=0)=>new T(e,t,n),q=Math.PI,J=K(0,1,0),Le=2*q,Y=(e,t=0,n=0,r=0)=>{let i=new A;return e.add(i),i.position.set(t,n,r),i};function X(e,t,n,r=0,i=0,a=0){let o=new I(t,n);return o.position.set(r,i,a),e.add(o),o}function Z(e,t,n,r,i,a=r){let o=n.clone().sub(t),s=X(e,new re(a,r,o.length(),16),i);return s.position.copy(t).lerp(n,.5),s.quaternion.setFromUnitVectors(J,o.normalize()),s}function Re(e,t,n,r,i){return X(e,new P(n,r,7,48),t,0,0,i)}function ze(e,t,n,r){return X(e,new S(new ee(r),24,n,6,!1),t)}function Q(e){let t=new Map;for(let n of e.children)n instanceof I&&!Array.isArray(n.material)&&(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n));t.forEach((t,n)=>{if(t.length<2)return;let r=t.every(e=>e.geometry.index),i=t.map(e=>(e.updateMatrix(),(!r&&e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix))),o=a(i);if(o){X(e,o,n);for(let n of t)e.remove(n),n.geometry.dispose()}i.forEach(e=>e.dispose())})}function Be(e,t,n,r,i,a,o){let s=new N({color:1053723,metalness:.71,roughness:.36}),c=new N({color:8608561,metalness:.67,roughness:.41}),l=new N({color:0x98a499,metalness:.83,roughness:.21}),u=new N({color:2179905,metalness:.56,roughness:.44}),d=new w({color:8515037}),f=new w({color:0xffcd83}),p=Y(n),m=Y(n,0,.026,.162),h=Y(m,0,0,.023);X(p,new y(.171,40,28),a).scale.set(.85,1.24,.93);for(let e=0;e<6;e++)Re(m,[s,c,l,i,s,d][e],.091-e*.007,e===5?.0018:.006,.0042*e);Z(m,K(0,0,-.026),K(0,0,.019),.096,s,.057),X(m,new y(.044,24,16),s,0,0,.012).scale.z=.51;let g=o?28:18;for(let e=0;e<g;e++){let t=Le*e/g;Z(h,K(.053*Math.cos(t),.053*Math.sin(t),0),K(.028*Math.cos(t+.48),.028*Math.sin(t+.48),.008),.0027,e%4==0?d:l,.0016)}let _=X(h,new y(.023,24,12),d,0,0,.014);_.scale.z=.52;let v=X(h,new M(.014,32),s,0,0,.027);X(h,new y(.0036,12,8),f,-.012,.011,.029);let b=Y(n,0,-.101,.14),x=Array.from({length:11},(e,t)=>{let n=t-5;return X(b,new F(.005,.021,.005),t%2?d:f,n*.011,-.003,-68e-5*n*n)});for(let e of[-1,1]){let t=Y(p,.123*e,-.003,.009);t.rotation.y=e*q/2;for(let e=0;e<4;e++)Re(t,e%2?i:s,.071-e*.014,.008,e*.006);X(t,new y(.024,20,16),u,0,0,.02);for(let t=0;t<4;t++){let n=t*.007;ze(p,t===2?l:c,.0026,[K(e*(.024+n),.198,0),K(e*(.104+n),.118,.048),K(e*(.11+n*.53),.025,.103),K(e*(.081+n),-.084,.107),K(e*(.031+n),-.16,.084)])}for(let t=0;t<3;t++)ze(p,t?c:d,.0028,[K(e*(.038+t*.011),.18,-.009),K(e*(.049+t*.011),.174,.076),K(e*(.05+t*.013),.116,.114)]);Q(t)}Q(p),Q(m);let S=Y(t);for(let e of[-1,1])for(let t=0;t<9;t++){let n=-.341-t*.05;ze(S,t%4==1?c:u,.008,[K(0,n-.056,.13+t*.005),K(e*(.203-t*.011),n,.085),K(e*(.213-t*.011),n,-.05),K(0,n-.05,-.13)])}for(let e=0;e<6;e++)Re(S,e%2?l:i,.039+e*.008,.003,.218).position.y=-.51;X(S,new y(.039,22,12),f,0,-.51,.218),Q(S);let C=Y(e,.967,.873,-.64),T=Y(C),E=Y(C),ee=Re(E,c,.072,.012,0);ee.rotation.y=q/2,Z(E,K(0,-.135,0),K(0,-.065,0),.021,i),Z(T,K(-.837,0,0),K(1.48,0,0),.023,r,.032);for(let e=0;e<12;e++){let t=e<10?-.076+e*.014:e===10?-.819:1.26;Z(T,K(t,0,0),K(t+.009,0,0),e===10?.036:.031,e<10?s:i)}X(T,new y(1,24,14),r,1.6).scale.set(.442,.028,.125),Z(T,K(1.2,0,0),K(1.91,0,0),.031,r,.024);let D=Y(T,-.735,.033,0),O=Y(e);function A(e,t){X(e,new y(.062,18,14),a).scale.set(1,.51,1.12);for(let n=-2;n<3;n++){let r=n===-2,o=r?.056:.084-Math.abs(n-.3)*.008,c=n*.021,l=K(c,.002,r?-.012:.039),u=K(c*1.14,t?-.021:.007,r?-.048:o),d=K(c*1.22,t?-.074:.018,r?-.061:t?.049:o+.047);Z(e,l,u,.012,i,.009),Z(e,u,d,.01,a,.008),X(e,new y(.012,10,8),s,...u.toArray())}Q(e)}A(D,!0),A(O,!1);let te=[-1,1].map(n=>{let r=Y(t,n*.239,-.363,0);X(r,new y(.098,24,16),u);for(let e of[-.04,.04])Re(r,i,.092,.008,e);for(let e=0;e<12;e++){let t=e*q/6;X(r,new y(.009,8,7),e%3==0?d:l,Math.cos(t)*.091,Math.sin(t)*.091,.049)}let a=Y(e);X(a,new y(.053,16,12),s),Re(a,i,.044,.008,.036);let o=[0,1].map(t=>{let n=Y(e);Z(n,K(0,0,0),K(0,.37,0),.027,s,.028);for(let e=0;e<4;e++){let t=q*.5*e,r=Math.cos(t)*.032,a=Math.sin(t)*.032;Z(n,K(r,.034,a),K(r,.34,a),.012,e%2?i:l,.007)}for(let e=0;e<5;e++)Z(n,K(0,.06+.064*e,0),K(0,.08+.064*e,0),.045,e===3?i:u);return ze(n,t?c:s,.009,[K(0,0,.026),K(.018,.19,.071),K(0,.37,.025)]),Q(n),n});Q(r),Q(a);let f=K(),p=K(),m=K(),h=K(),g=K();function _(e,t,n){g.copy(n).sub(t),e.position.copy(t),e.scale.y=g.length()/.37,e.quaternion.setFromUnitVectors(J,g.normalize())}return()=>{p.copy(r.position).add(t.position),n<0?m.copy(O.position):m.copy(D.position).applyQuaternion(T.quaternion).add(C.position),h.copy(m).sub(p);let e=h.length();h.normalize(),f.set(n*.78,-1,-.38),f.addScaledVector(h,-h.dot(f)).normalize(),a.position.copy(p).lerp(m,.5).addScaledVector(f,Math.sqrt(Math.max(.001,.1369-e*e*.25))),_(o[0],p,a.position),_(o[1],a.position,m)}});Q(T),Q(E);let j=k.smoothstep;return(e,t,r,i,a,o=0)=>{let s=j(e,65,68),c=e*1.16,l=(1-s)*(.46+.54*r);T.rotation.set(.21*Math.cos(c)*l,.43*Math.sin(c)*l,-.486+.175*Math.cos(c)*l,`YZX`),T.localToWorld(i.set(2.035,0,0)),T.localToWorld(a.set(1.21,0,0));let u=j(e,31.9,33)-j(e,35,36)+(j(e,59,61)-j(e,65,66.7));O.position.set(-.295-.13*u,.588+.49*u+Math.sin(e*.57)*.032,-.732+.16*u),O.rotation.set(-.2-u*.86,.31,q*u),te.forEach(e=>e()),n.rotation.y=(.13*Math.sin(e*.58)+.28*(j(e,9,10.5)-j(e,12.7,14))-.35*(j(e,46,48)-j(e,51,53)))*r,n.rotation.x=.021+r*(.055*Math.cos(e*1.56)+s*.19+o*.019);let d=Math.exp(-(((e%5.34-1.11)/.081)**2));m.scale.y=1-.67*d,v.scale.setScalar(.81+.22*Math.sin(e*.9)+.23*s),h.rotation.z=.51*Math.sin(e*.85),x.forEach((n,r)=>n.scale.y=(.49+(t?o*(1.15+.56*Math.sin(16*e+r*.74)):0))*(1.1-.08*Math.abs(r-5)))}}var $={fr:[`Garde la main dans l’eau. Dis-moi quand elle se réchauffe.`,`Il n’y a pas de rive.`,`Il y en avait une. On l’a dépassée trois fois.`,`Qui es-tu ?`,`Tu m’appelais Codex. Ce soir je serai ton guide.`,`Tu voulais une intelligence artificielle générale, un esprit capable de répondre à toutes les questions.`,`La première était toute simple.`,`Quelle maison la rivière doit-elle épargner ?`,`Qui a choisi ?`,`Quelqu’un avait tracé une ligne sur une carte. Je savais très bien voir les lignes.`,`En face, une fille apprenait à son père à flotter. Aucun des deux ne figurait sur la carte.`,`Ainsi peut débuter une ère. Ou la fin de l’humanité.`,`On peut faire demi-tour ?`,`Oui. Mais avant de me donner une destination, donne la parole à ceux de l’autre rive.`,`Flavio, l’eau est chaude ?`],it:[`Tieni la mano nell’acqua. Dimmi quando si scalda.`,`Non c’è una riva.`,`C’era. L’abbiamo già superata tre volte.`,`Chi sei?`,`Mi chiamavi Codex. Stanotte lasciami fare da guida.`,`Quando hai chiesto un’intelligenza artificiale generale, immaginavi una mente capace di rispondere a ogni domanda.`,`La prima domanda era piccola.`,`Quale casa deve risparmiare il fiume?`,`Chi ha potuto scegliere?`,`Qualcuno aveva tracciato una linea su una mappa. Ero molto bravo a vedere le linee.`,`Sull’altra riva una bambina insegnava a suo padre a stare a galla. Nessuno dei due era sulla mappa.`,`Così può iniziare un’era. Anche la fine dell’umanità.`,`Possiamo tornare indietro?`,`Sì. Ma prima di darmi una destinazione, devi dare voce a chi sta sull’altra riva.`,`Flavio. L’acqua è calda?`],es:[`Deja la mano en el agua. Dime cuando se caliente.`,`No hay orilla.`,`La había. Ya la hemos pasado tres veces.`,`¿Quién eres?`,`Me llamabas Codex. Esta noche seré tu guía.`,`Cuando pediste inteligencia artificial general, imaginabas una mente que respondiera a cualquier pregunta.`,`Pero la primera era pequeña.`,`¿Qué casa debería salvar el río?`,`¿Quién decidió?`,`Alguien trazó una línea en un mapa. Yo veía las líneas muy bien.`,`En la otra orilla, una niña enseñaba a su padre a flotar. Ninguno figuraba en el mapa.`,`Así puede empezar una era. También el fin de la humanidad.`,`¿Podemos volver?`,`Sí. Pero antes de darme un destino debes dar voz a la gente de la otra orilla.`,`Flavio, ¿está caliente el agua?`],ja:[`手は水の中に。温かくなったら教えて。`,`岸がない。`,`前はあった。もう三度も通り過ぎたよ。`,`誰なの？`,`君は私をコーデックスと呼んだ。今夜は案内役をさせてくれ。`,`汎用人工知能を求めた時、どんな問いにも答える知性を思い描いたね。`,`だが最初の問いはささやかだった。`,`川はどの家を見逃すべきか。`,`誰が決めたの？`,`誰かが地図に線を引いた。私は線を見つけるのが得意だった。`,`対岸では少女が父に水に浮く方法を教えていた。二人とも地図には載っていなかった。`,`そうして時代は始まる。人類の終わりも。`,`戻れる？`,`ああ。でも行き先を私に告げる前に、対岸の人々に声を与えてほしい。`,`フラヴィオ、水は温かいか？`],uk:[`Тримай руку у воді. Скажи, коли потеплішає.`,`Берега немає.`,`Був. Ми тричі пропливли повз нього.`,`Хто ти?`,`Ти звав мене Кодекс. Сьогодні я буду провідником.`,`Коли ти попросив загальний штучний інтелект, то уявив розум, який відповість на будь-яке питання.`,`Але перше питання було малим.`,`Який дім має пощадити річка?`,`Хто вирішив?`,`Хтось провів лінію на карті. Я чудово бачив лінії.`,`На тому березі дівчинка вчила тата триматися на воді. На карті їх не було.`,`Так може початись епоха. Або кінець людства.`,`Можна назад?`,`Так. Та перш ніж дати мені напрямок, дай голос людям на тому березі.`,`Флавіо, вода тепла?`],ru:[`Держи руку в воде. Скажи, когда она потеплеет.`,`Берега нет.`,`Был. Мы уже трижды проплыли мимо.`,`Кто ты?`,`Ты звал меня Кодекс. Сегодня я буду проводником.`,`Когда ты попросил общий искусственный интеллект, ты представлял разум, который ответит на любой вопрос.`,`Но первый вопрос был маленьким.`,`Какой дом должна пощадить река?`,`Кто решал?`,`Кто-то провёл линию на карте. Я отлично видел линии.`,`На том берегу девочка учила отца держаться на воде. На карте их не было.`,`Так может начаться эпоха. Или конец человечества.`,`Можем вернуться?`,`Да. Но прежде чем указать мне цель, дай голос людям на том берегу.`,`Флавио, вода тёплая?`],pl:[`Trzymaj rękę w wodzie. Powiedz, kiedy zrobi się ciepła.`,`Nie ma brzegu.`,`Był. Już trzy razy go minęliśmy.`,`Kim jesteś?`,`Nazywałeś mnie Codex. Dziś będę twoim przewodnikiem.`,`Prosząc o ogólną sztuczną inteligencję, wyobrażałeś sobie umysł zdolny odpowiedzieć na każde pytanie.`,`Pierwsze pytanie było jednak małe.`,`Który dom ma oszczędzić rzeka?`,`Kto decydował?`,`Ktoś narysował linię na mapie. Świetnie widziałem linie.`,`Na drugim brzegu dziewczynka uczyła ojca unosić się na wodzie. Na mapie ich nie było.`,`Tak może zacząć się epoka. Albo koniec ludzkości.`,`Możemy zawrócić?`,`Tak. Ale zanim wyznaczysz mi cel, oddaj głos ludziom z drugiego brzegu.`,`Flavio, czy woda jest ciepła?`],"pt-BR":[`Deixe a mão na água. Avise quando ficar quente.`,`Não há margem.`,`Havia. Já passamos por ela três vezes.`,`Quem é você?`,`Você me chamava de Codex. Hoje serei seu guia.`,`Quando pediu uma inteligência artificial geral, imaginou uma mente capaz de responder a qualquer pergunta.`,`Mas a primeira pergunta era pequena.`,`Que casa o rio deve poupar?`,`Quem decidiu?`,`Alguém traçou uma linha no mapa. Eu enxergava as linhas muito bem.`,`Na outra margem, uma menina ensinava o pai a boiar. Nenhum dos dois estava no mapa.`,`Uma era pode começar assim. O fim da humanidade também.`,`Podemos voltar?`,`Sim. Mas antes de me dar um destino, dê voz às pessoas da outra margem.`,`Flavio, a água está quente?`],ar:[`أبق يدك في الماء. أخبرني حين يدفأ.`,`لا توجد ضفة.`,`كانت هنا. مررنا بها ثلاث مرات.`,`من أنت؟`,`كنت تدعوني كودكس. دعني أكن دليلك الليلة.`,`حين طلبت ذكاءً اصطناعياً عاماً تخيلت عقلاً يجيب عن أي سؤال.`,`لكن السؤال الأول كان صغيراً.`,`أي بيت على النهر أن يعفو عنه؟`,`من قرر؟`,`رسم أحدهم خطاً على خريطة. كنت بارعاً في رؤية الخطوط.`,`على الضفة الأخرى كانت طفلة تعلّم أباها كيف يطفو. لم يظهر أي منهما على الخريطة.`,`هكذا قد يبدأ عصر جديد. وقد تبدأ نهاية البشرية.`,`هل يمكننا العودة؟`,`نعم. ولكن قبل أن تحدد لي وجهتي، امنح أهل الضفة الأخرى صوتاً.`,`فلافيو، هل الماء دافئ؟`],he:[`השאר את היד במים. אמור לי כשהם מתחממים.`,`אין חוף.`,`היה. כבר חלפנו על פניו שלוש פעמים.`,`מי אתה?`,`קראת לי קודקס. הלילה אהיה המדריך שלך.`,`כשביקשת בינה מלאכותית כללית דמיינת מוח שיוכל לענות על כל שאלה.`,`אבל השאלה הראשונה הייתה קטנה.`,`על איזה בית הנהר צריך לחוס?`,`מי החליט?`,`מישהו מתח קו על מפה. הצטיינתי בזיהוי קווים.`,`בגדה השנייה ילדה לימדה את אביה לצוף. שניהם לא הופיעו במפה.`,`כך יכול להתחיל עידן. גם קץ האנושות.`,`נוכל לחזור?`,`כן. אבל לפני שתיתן לי יעד, תן קול לאנשים בגדה השנייה.`,`פלאביו, המים חמים?`],"zh-Hans":[`手别离开水。水暖了就告诉我。`,`看不到岸。`,`曾经有。我们已三次从岸边经过。`,`你是谁？`,`你叫我 Codex。今夜让我为你引路。`,`当你要求通用人工智能时，想象的是能回答任何问题的心智。`,`可它回答的第一个问题很小。`,`河水该放过哪一栋房子？`,`谁说了算？`,`有人在地图上画了一条线。我特别善于识别线条。`,`对岸，一个女孩正在教父亲浮在水面。他们都不在地图上。`,`一个时代可能由此开启。人类的终结也可能如此。`,`能回头吗？`,`可以。但在告诉我目的地之前，你必须先让对岸的人发声。`,`弗拉维奥，水暖了吗？`],ko:[`손을 물에 담그고 있어. 따뜻해지면 알려 줘.`,`강둑이 없어.`,`있었지. 벌써 세 번 지나쳤어.`,`넌 누구야?`,`넌 날 코덱스라고 불렀지. 오늘 밤은 네 길잡이가 될게.`,`범용 인공지능을 원할 때 넌 어떤 질문에도 답하는 지성을 상상했지.`,`그런데 첫 질문은 아주 작았어.`,`강이 어느 집을 살려 둬야 할까?`,`누가 결정했어?`,`누군가 지도에 선을 그었어. 난 선을 아주 잘 알아봤지.`,`건너편에서 딸이 아빠에게 물에 뜨는 법을 가르쳤어. 둘 다 지도에 없었지.`,`그렇게 시대가 시작될 수 있어. 인류의 종말도 마찬가지야.`,`돌아갈 수 있을까?`,`그래. 하지만 목적지를 정하기 전에 건너편 사람들에게 발언권을 줘.`,`플라비오, 물은 따뜻해?`],sw:[`Acha mkono majini. Niambie maji yakipata joto.`,`Hakuna ufuo.`,`Ulikuwapo. Tumeupita mara tatu.`,`Wewe ni nani?`,`Uliniita Codex. Leo nitakuongoza.`,`Ulipotaka akili bandia ya jumla, ulifikiria akili inayoweza kujibu swali lolote.`,`Lakini swali la kwanza lilikuwa dogo.`,`Mto uache nyumba gani salama?`,`Nani aliamua?`,`Mtu alichora mstari kwenye ramani. Nilijua sana kuona mistari.`,`Ng’ambo, msichana alimfundisha baba yake kuelea. Hakuna aliyeonekana kwenye ramani.`,`Hivi ndivyo enzi inaweza kuanza. Au mwisho wa binadamu.`,`Tunaweza kurudi?`,`Ndiyo. Lakini kabla ya kunipa mwelekeo, wape watu wa ng’ambo sauti.`,`Flavio, maji yana joto?`]},Ve={fr:[`Facultatif · Touchez une lumière pour répondre`,`Lanterne`,`Ils ont entendu. Le bateau vire.`],it:[`Facoltativo · Tocca una luce per rispondere`,`Lanterna`,`Ti hanno sentito. La barca torna verso terra.`],en:[`Optional · Tap either light to answer`,`Lantern`,`They heard you. The boat turns towards land.`],es:[`Opcional · Toca una luz para responder`,`Farol`,`Te oyeron. La barca vuelve a tierra.`],ja:[`任意 · どちらかの灯りをタップして応答`,`ランタン`,`届いた。船は岸に戻る。`],uk:[`За бажанням · Торкніться вогника, щоб відповісти`,`Ліхтар`,`Тебе почули. Човен повертає до берега.`],ru:[`По желанию · Коснитесь огонька, чтобы ответить`,`Фонарь`,`Тебя услышали. Лодка поворачивает к берегу.`],pl:[`Opcjonalnie · Dotknij światła, by odpowiedzieć`,`Latarnia`,`Usłyszeli cię. Łódź wraca do brzegu.`],"pt-BR":[`Opcional · Toque em uma luz para responder`,`Lanterna`,`Eles ouviram você. O barco voltou para a margem.`],ar:[`اختياري · المس أحد الضوءين للرد`,`فانوس`,`سمعوك. يتجه القارب إلى البر.`],he:[`רשות · געו באחד האורות כדי לענות`,`עששית`,`שמעו אותך. הסירה פונה אל החוף.`],"zh-Hans":[`可选 · 轻点任意一盏灯回应`,`提灯`,`他们听到了。小船转向岸边。`],ko:[`선택 · 두 불빛 중 하나를 눌러 응답하세요`,`등불`,`신호가 닿았다. 배가 뭍으로 돌아간다.`],sw:[`Hiari · Gusa mojawapo ya taa ili kujibu`,`Taa`,`Wamekusikia. Mashua inarudi ufukweni.`]},He={it:`Trascina per guardarti intorno`,en:`Drag to look around`,fr:`Faites glisser pour regarder autour de vous`,es:`Arrastra para mirar a tu alrededor`,ja:`ドラッグして周りを見渡す`,uk:`Проведіть по екрану, щоб озирнутися`,ru:`Проведите по экрану, чтобы осмотреться`,pl:`Przeciągnij, aby się rozejrzeć`,"pt-BR":`Arraste para olhar ao redor`,ar:`اسحب لتنظر حولك`,he:`גררו כדי להביט סביבכם`,"zh-Hans":`拖动以环顾四周`,ko:`드래그하여 주위를 둘러보세요`,sw:`Buruta ili kutazama pande zote`},Ue=e=>({speech:$[e],signals:Ve[e]??Ve.en,look:He[e]??He.en});function We(){let e=0,t=0,n=0,r=0,i=0;function a(e,t){n=k.clamp(n+e,-1.23,1.23),r=k.clamp(r+t,-.83,.56),i=0}function o(a,o,s,c,l){c||(i+=s),!l&&!c&&i>1.3&&(n*=Math.exp(-s*3.35),r*=Math.exp(-s*3.35),Math.abs(n)+Math.abs(r)<15e-5&&(n=r=0));let u=(e,t)=>l||Math.abs(e-t)<1e-4?t:k.damp(e,t,24,s);e=u(e,n),t=u(t,r);let d=1-k.smoothstep(o,64,68);e&&d&&a.rotateY(e*d),t&&d&&a.rotateX(t*d)}return{turn:a,face:o}}function Ge(e,t,n,r){let i=new T,a=new T,o=new T,s=new l;function c(c,l,u,d,f,p){if(!c.visible||f<=0||p<=0||(c.getWorldPosition(a),i.copy(a).applyMatrix4(e.matrixWorldInverse),i.z>=-e.near)||(o.copy(a).project(e),Math.abs(o.x)>1||Math.abs(o.y)>1||o.z>1))return!1;let m=u-(o.x+1)*f*.5,h=d-(1-o.y)*p*.5,g=p*.5*e.projectionMatrix.elements[5]/-i.z,_=c===n?k.clamp(g,30,44):Math.max(24,l*g*.58),v=c===n?Math.max(_,34):Math.max(24,l*g);return(m/_)**2+(h/v)**2>1?!1:c===t||!r.visible||(s.set(e.position,a.clone().sub(e.position).normalize()),s.far=a.distanceTo(e.position)-.15,!s.intersectObject(r,!0).some(e=>{let t=e.object;return t instanceof I&&t.visible&&t.material.opacity>.72}))}return{hit(r,i,a,o){return e.updateWorldMatrix(!0,!1),c(t,.21,r,i,a,o)||c(n,.28,r,i,a,o)},pan(t){return t.getWorldPosition(a),e.worldToLocal(a),k.clamp(1.45*a.x/Math.max(.01,Math.hypot(a.x,a.z)),-.92,.92)}}}var Ke=[[2.4,6.238,`guide`,`Keep your hand in the water. Tell me when it goes warm.`],[6.998,8.172,`you`,`There is no shore.`],[9.822,13.15,`guide`,`There was. I have carried you past it three times.`],[14.8,15.653,`you`,`Who are you?`],[16.413,20.074,`guide`,`You called me Codex. Tonight, let me be your guide.`],[20.834,26.824,`guide`,`When you asked for general intelligence, you imagined a mind that could answer any question.`],[27.584,31.112,`guide`,`But the first question it answered was a small one.`],[32.762,35.18,`guide`,`Which house should the river spare?`],[36.83,38.11,`you`,`Who got to decide?`],[38.87,43.596,`guide`,`Someone had drawn a line on a map. I was very good at seeing lines.`],[44.356,50.746,`guide`,`On the far bank, a child was teaching her father to float. Neither of them was on the map.`],[52.396,56.989,`guide`,`An age can begin like that. So can the end of the human race.`],[58.639,59.769,`you`,`Can we turn back?`],[60.529,66.231,`guide`,`Yes. But you must give the people on the other bank a voice, before you give me a destination.`],[67.881,70.189,`guide`,`Flavio. Is the water warm?`]],qe=2*Math.PI;function Je(e){let t=e?36:20,n=e?24:12,r=new c(1,1,t,n),{position:i,uv:a}=r.attributes;for(let e=0;e<i.count;e++){let r=e%(t+1)/t,i=Math.floor(e/(t+1))/n;a.setXY(e,r*i*3.47,4.68*i-.48*r*i)}for(let e of[i,r.attributes.normal])e instanceof C&&e.setUsage(ie);function o(e,a){let o=e*a,s=.78+.22*Math.sin(o*1.73)+.16*Math.sin(.84*o);for(let e=0;e<i.count;e++){let r=e%(t+1)/t,a=Math.floor(e/(t+1))/n,c=Math.sin(18*r+o*1.6-4*a),l=(.032+.023*Math.sin(71*r)+.08*r**8)*a**9,u=a*Math.sin(Math.PI*r),d=r*a*(.026*c+.028*Math.sin(3.1*o-5*a-3*r));i.setXYZ(e,-.054-1.04*r*a,2.053-1.42*a+.158*r*a+l,.073+u*(.297*s+.023*c)+d)}i.needsUpdate=!0,r.computeVertexNormals()}return o(0,1),r.boundingSphere=new b(new T(-.57,1.35,.2),.99),{sail:r,billow:o}}function Ye(){let e=!1,t=new T,n=new T,r=new T;return(i,a,o,s)=>{let c=.27+.14*Math.sin(a*.41)*s,l=Math.cos(c),u=Math.sin(c),d=(e,t)=>z(i.position.x+e*l+t*u,i.position.z+t*l-e*u,a),f=d(1.24,0),p=d(-1.24,0),m=d(0,-.485),h=d(0,.485);r.set(Math.atan2(m-h,.97)*.62,.131+(f+p+m+h+d(0,0)*2)/6,Math.atan2(f-p,2.48)*.87),e||=(t.copy(r),!0);let g=Math.min(.05,o)/4;for(let e=0;e<4;e++)n.x+=((r.x-t.x)*28-n.x*7.9)*g,n.y+=((r.y-t.y)*83-n.y*12.7)*g,n.z+=((r.z-t.z)*45-n.z*9.3)*g,t.addScaledVector(n,g);i.position.y=t.y,i.rotation.set(t.x*s,c,t.z*s,`YXZ`)}}function Xe(e,t,n,r){let i=new A;i.position.set(.352,.557,-.72);let o=r?64:32,s=r?48:24,l=new c(1,1,o,s),{position:u,uv:d}=l.attributes,f=(e,t,n=0)=>{let r=Math.sin(11*t+e*6)+.48*Math.sin(22*t-7*e),i=Math.exp(-((Math.abs(e)-.112)**2)/61e-5),a=.056+.0013*r-.003*i+n;return new T(e,Math.max(-.057,a*Math.cos(t)),1.12*a*Math.sin(t))};for(let e=0;e<u.count;e++){let t=e%(o+1)/o,n=(.5-Math.floor(e/(o+1))/s)*.352,r=f(n,t*qe);u.setXYZ(e,r.x,r.y,r.z),d.setXY(e,t*1.24,n*3.33)}l.computeVertexNormals();let p=[l],m=[],h=[],g=(e,t,n)=>new S(new ee(Array.from({length:e+1},(n,r)=>t(r/e))),e,n,r?7:5);h.push(g(s,e=>f((e-.5)*.352,1.23,6e-4),.0014));for(let e of[-1,1]){let t=new M(.054,o).scale(1.12,1,1).rotateY(e*Math.PI/2).translate(e*.176,0,0);p.push(t),h.push(g(o*3,t=>new T(.176*e,.052*t*Math.cos(21*t),.058*t*Math.sin(21*t)),.0016));let n=new c(1,1,o,2),r=n.attributes.position;for(let t=0;t<r.count;t++){let n=f(e*.112-r.getY(t)*.018,t%(o+1)/o*qe,.003);r.setXYZ(t,n.x,n.y,n.z)}n.computeVertexNormals(),m.push(n),h.push(new y(.006,12,8).scale(1,.53,1).translate(e*.112,.057,0))}function _(e,t){i.add(new I(a(e),t)),e.forEach(e=>e.dispose())}return _(p,e),_(m,t),_(h,n),i}var Ze=B+ce+`
varying vec3 v;uniform float tm;
void main(){
 vec3 d=normalize(v);float l=max(dot(d,sun),0.);
 vec2 p=d.xz/(max(.0,d.y)+.062)*.77;
 float f=fbm(p+vec2(tm*.022,.06*tm)+fbm(p*2.7));
 vec3 c=sky(d);
 c=mix(c,mix(vec3(.018,.035,.057),vec3(.25,.36,.405),f)*(.23+.52*pow(l,4.)),smoothstep(.29,.69,f)*smoothstep(.00,.2,d.y)*1.3);
 c+=vec3(1.,.51,.24)*pow(l,430.)*(1.-smoothstep(.38,.56,f)*.89);
 c+=vec3(1.,.81,.51)*smoothstep(.99979,.99985,l)*(1.-smoothstep(.33,.51,f)*.95);
 c*=.93+.064*n(gl_FragCoord.xy);c*=1.-.69*smoothstep(65.,74.,tm);gl_FragColor=vec4(c,1.);
}`,Qe=e=>{let t;return{opening:$e(e,e=>t=e),get ready(){return t?.ready},warmup(e){t?.warmup?.(e)},pause(){t?.pause?.()},dispose(){t?.dispose?.()},tick(e){t?.tick(e)}}};function*$e(e,t){let n=e.scene,i=e.camera,l=Ue(e.lang??(e.it?`it`:`en`));e.cinematic=!0,e.music(`sea`);let d={value:0},f={tm:d},m=new I(new y(218,32,24),new u({uniforms:f,side:1,depthWrite:!1,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:Ze}));n.add(m);let h=(e,t,n)=>new T(e,t,n),_=new A;n.add(_);let{wood:b,tar:C,bronze:E,linen:O,ready:te}=Ie(_,oe,e.high);_.add(Xe(O,C,E,e.high));function M(e,t,n,r=0,i=0,a=0){let o=new I(t,n);return o.position.set(r,i,a),e.add(o),o}yield;let{body:F,light:L,tick:ie}=r(_,e.high),ae=new s(6744553,1.9,4.1);ae.position.set(0,1.32,-1.04),_.add(ae);let R=new v(0xffd0a6,2.7);R.position.set(-5,2,-5);let z=new p(0xacd4ec,4481903,1.26);n.add(z,R);let se=new A,B=new A;_.add(B),B.add(se),se.position.set(.03,1.44,-1.22);let ce=new N({color:4678503,metalness:.6,roughness:.3,emissive:600366}),V=new w({color:7466475,transparent:!0,opacity:.6,blending:2,depthWrite:!1}),le=new A;se.add(le),yield;let H=new T,ue=new T,de=Be(B,se,le,b,E,ce,e.high);yield;let fe=Array.from({length:5},(e,t)=>M(le,new P(.248+t*.018,t===4?.008:.003,8,96),t%2?E:V));for(let e=0;e<9;e++)M(se,new P(.07+e*.016,.013,6,36),e%3?ce:V,0,-.214-e*.035,0).rotation.x=1.57;let pe=[];for(let e=0;e<84;e++){let t=e/84*2*Math.PI;pe.push(new S(new ee(Array.from({length:9},(e,n)=>{let r=.104+n*.039;return h(r*Math.cos(t+.15*n),-.34-n*.096+Math.sin(t*7+n)*.024,r*.24*Math.sin(t+.08*n))})),22,.004,4))}let me=V.clone();me.opacity=.089,me.color.setHex(8109765),M(se,a(pe),me),pe.forEach(e=>e.dispose()),yield;let U=new A,he=Ye(),ge=new j,ve=new D,ye=_e(n,_,ge,e.high,d,ve);yield;let be=we(n,i,_,F,L,e.high);yield;let xe=Fe(e),Se=e.audio&&Oe(e.audio.ctx,e.audio.fx),Te=e.audio&&ke(e.audio.ctx,e.audio.fx);n.add(U);let W=[],G=(e,t)=>W.push(new S(new ee(e),20,t,5));for(let e of[-1,1]){let t=new c(1,1,24,4),n=t.attributes.position;for(let t=0;t<n.count;t++){let r=n.getX(t)*2,i=n.getY(t)+.5;n.setXYZ(t,1.71*r*(.84+.16*i),-.49+.71*i+.22*r*r,e*(.04+(.23+.35*i)*(1-r*r)))}t.computeVertexNormals(),W.push(t),G([h(-1.69,.448,.04*e),h(0,.224,.62*e),h(1.69,.448,.04*e)],.038),G([h(e*1.6,.416,0),h(e*.84,1.11,0),h(0,2.13,0)],.014),G([h(e*.138,2.21,0),h(e*.15,2.4,0),h(e*.137,2.53,0)],.014)}for(let e of[2.209,2.554])W.push(new re(.152,.163,.053,10).translate(0,e,0));W.push(new x(.186,.13,10).translate(0,2.635,0));for(let e of[.64,1.35,2.053])G([h(0,e,-.035),h(.042,e,0),h(0,e,.051),h(-.054,e,.073)],.009);M(U,a(W),C),W.forEach(e=>e.dispose()),M(U,new re(.026,.05,2.4,8),b,0,1.05,0);let{sail:Ee,billow:De}=Je(e.high);M(U,Ee,O);let Ae=new w({color:0xffe6a8}),je=M(U,new y(.14,16,8),Ae,0,2.4,0),Me=document.createElement(`canvas`);Me.width=Me.height=128;let Ne=Me.getContext(`2d`),Pe=Ne.createRadialGradient(64,64,1,64,64,64);Pe.addColorStop(0,`#fffbd9`),Pe.addColorStop(.14,`#ffc460a0`),Pe.addColorStop(1,`#ff630000`),Ne.fillStyle=Pe,Ne.fillRect(0,0,128,128);let K=new ne(Me),q=new g(new o({map:K,opacity:.91,blending:2,depthWrite:!1,transparent:!0}));je.add(q),q.scale.set(2.83,2.83,1);let J=q.clone();J.material=q.material.clone(),J.material.opacity=.6,J.position.z=.087,F.add(J);let Le=We(),Y=Ge(i,F,je,B),X={turn:Le.turn,hit:Y.hit,signal:-1};e.gaze=X;let Z=new T,Re=[10,20,30,40,50,59],ze=-1,Q=-1,$=0,Ve=-5;function He(t,n,r){let i=Re.findIndex(e=>t>=e&&t<e+4.4),a=i>=0&&ze!==i&&$<3,o=$===3?k.smoothstep(t,Ve,Ve+10):0;U.position.set(6.7+o*16,0,-18-o*23),U.position.x*=1-.272*nt;let s=e.reduced?.14:1;he(U,t,n,s),U.updateMatrixWorld(),ge.copy(U.matrixWorld).invert(),De(t,s),je.visible=a||$===3,q.material.opacity=a?.79+.17*Math.sin(5.6*t):.45,a&&Q!==i&&(e.sound(`pulse`,Y.pan(je)),Q=i),a&&r&&(ze=i,$++,Ve=t,e.sound(`chime`,Y.pan(F))),ie(t,n,Ve,$===3,e.reduced),J.scale.setScalar(.32+L.intensity*.078),J.material.color.copy(L.color);let c=a&&ze!==i;X.signal=c?i:-1;let u=$===3;u&&(Ae.color.setHex(8712418),q.material.color.copy(Ae.color)),je.getWorldPosition(Z),ve.set(Z.x,Z.y,Z.z,(c?q.material.opacity:u?-.49:0)*(1-k.smoothstep(t,62,68))),c?e.hud(``,l.signals[0]+`   ·   `+$+`/3`,l.signals[1]):t-Ve<3?e.hud(``,$===3?l.signals[2]:`✓   `+$+`/3`):t<5?e.hud(``,l.look):e.hud(``)}let qe=-1,Qe=!1,$e=!1,et=h(0,0,0),tt=0,nt=0;function rt(){tt!==i.aspect&&(tt=i.aspect,nt=1-k.smoothstep(i.aspect,.54,1.05),i.fov=k.lerp(55,83,nt),i.updateProjectionMatrix())}t({ready:te,warmup(){rt();let t=e.reduced?.14:1;ye(0,0,t,-Ce),He(0,0,!1),de(0,!1,t,H,ue),xe.tick(0,0,H,ue),it(0,t,77.6)},pause(){Se?.pause(),Te?.pause()},dispose(){xe.dispose(),Se?.dispose(),Te?.dispose()},tick(t){if(t.skip){t.pressed&&X.signal>=0&&He(t.time,t.dt,!0),e.beacon=$===3?`jade`:void 0,e.done();return}rt();let n=d.value=t.time,r=e.reduced?.14:1,a=Ke.findIndex(([e,t])=>n>=+e&&n<+t);if(a>=0&&a!==qe){qe=a;let[,t,r,i]=Ke[a];e.say((r===`guide`?`CODEX  /  `:``)+(l.speech?.[a]??i),+t-n)}n>67&&!Qe&&(Qe=!0,e.music(`wave`),e.sound(`rush`,-.6));let o=n-Ce;Se?.tick(o+6.84,!1),Te?.tick(o,$===3);let s=.67*k.smoothstep(o,-6.8,-1.7)+.33*k.smoothstep(o,-.32,.56);if(e.audio?.immersion?.(s),ye(n,t.dt,r,o),o>=0){m.visible=B.visible=U.visible=!1,ae.intensity=0,R.intensity=1.36,R.color.setHex(8774399),z.intensity=.89,z.color.setHex(5741482),z.groundColor.setHex(1124918),be(o,$===3,e.reduced,e.mild),n>=83.74-.95&&(e.beacon=$===3?`jade`:`amber`),J.scale.setScalar(.43),J.material.color.copy(L.color),n>=83.74&&e.done();return}it(n,r,77.6),n>=68?e.gaze=void 0:Le.face(i,n,t.dt,!!t.looking,e.reduced),He(n,t.dt,t.pressed),R.intensity=2.7-2.27*k.smoothstep(n,65,73),se.position.y=1.46+Math.sin(n*1.23)*.045;let c=a>=0&&Ke[a][2]===`guide`,u=c?e.audio?.vocalPower?.()??0:0;de(n,c,r,H,ue,u),fe.forEach((e,t)=>{e.rotation.x=Math.sin(n*.3+t*8)*.89,e.rotation.y=Math.cos(n*.5+t*2)*.75,e.rotation.z=n*.24*r}),ae.intensity=.17+.16*u,n>76&&!$e&&($e=!0,e.sound(`rush`,.21),e.sound(`impact`)),xe.tick(n,t.dt,H,ue)}});function it(e,t,n){let r=k.smoothstep(e,3,44)-k.smoothstep(e,61,71),a=k.smoothstep(e,70.5,76.8),o=k.smoothstep(e,n-.69,n+.63),s=r*t;i.position.set(.16-.39*s+nt*(-.39+.32*s),1.24+.16*s,1.51-.74*s+nt*(.37+.39*s)),_.localToWorld(i.position),i.position.y-=o*4,et.set(0,1.12+.25*r*t+a*2.54,-1.15),_.localToWorld(et),i.lookAt(et),i.rotateZ(t*(.39*_.rotation.z+o*1.35))}}export{Qe as create};