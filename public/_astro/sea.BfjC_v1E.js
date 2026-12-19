import{B as e,J as t,U as n}from"./_...lang_.astro_astro_type_script_index_0_lang.DgWjrThG.js";import{n as r,t as i}from"./sea-slope.G6Z5r6rN.js";import{n as a}from"./filaments.O5vDV9ce.js";import{t as o}from"./lantern.CG8Qo_zw.js";import{t as s}from"./RoundedBoxGeometry.CmGsRbxW.js";import{t as c}from"./BufferGeometryUtils.B8kpCU3W.js";import{$ as l,$n as u,B as d,Bn as f,D as p,Dt as m,Et as h,Ft as g,Gn as _,J as v,Jt as y,K as b,M as x,Mr as S,Nr as C,Ot as w,P as T,Q as E,Un as ee,Xn as te,Xt as D,Yt as ne,b as O,cr as k,d as A,dr as re,et as j,fr as M,g as N,gr as P,gt as ie,h as F,jr as I,l as ae,lr as L,mt as oe,p as se,pr as ce,u as R,v as le,vr as ue,w as de,wt as z}from"./three.core.B9IhHHjc.js";var fe=[[.26,.36,.25,.12],[-.34,.53,.151,1.48],[.5,.87,.084,2.4],[.12,1.27,.054,.4],[-1.53,.61,.039,4.15],[1.68,-1.69,.019,3.54],[1.71,3.05,.014,5.51],[-3.13,3.48,.008,.7]].map(([e,t,n,r])=>({x:e,z:t,a:n,p:r,f:Math.sqrt(9.81*Math.hypot(e,t))*.78}));function B(e,t,n){let r=0;for(let i of fe)r+=i.a*Math.sin(e*i.x+t*i.z+i.p+n*i.f);return r}function pe(){let e=new S,t=new S,n=new S,r=!0;return(i,a,o,s)=>{let c=Math.sin(a*.21)*.087*s,l=Math.cos(c),u=-Math.sin(c),d=(e,t)=>B(e*l-t*u,e*u+t*l,a),f=d(0,-2.36),p=d(0,2.36),m=d(-.54,-1.31),h=d(.54,-1.31),g=d(-.54,1.31),_=d(.54,1.31),v=d(-.84,0),y=d(.84,0),b=(f+p+m+h+g+_+v+y+2*d(0,0))*.1,x=Math.atan((f-p+(m+h-g-_)*.56)/7.65),S=Math.atan((h-m+_-g+y-v)/3.84);n.set(x*.86,b,S*.88),r&&=(e.copy(n),!1);let C=o/4;for(let r=0;r<4;r++)t.x+=((n.x-e.x)*38-9.2*t.x)*C,t.y+=((n.y-e.y)*48-10.4*t.y)*C,t.z+=((n.z-e.z)*29-7.5*t.z)*C,e.addScaledVector(t,C);i.rotation.set(e.x*s,c,e.z*s,`YXZ`),i.position.y=.045+e.y*(.72+.28*s)}}var me=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`,he=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`,ge=e=>e.toFixed(7),V=fe.map(({x:e,z:t,a:n,p:r,f:i})=>`
 wave(vec2(${ge(e)},${ge(t)}),${ge(n)},${ge(r)}+${ge(i)}*tm,p,h,d);`).join(``),_e=me+`
uniform float tm,wall;
float sq(float a){return a*a;}
float powerUp(){return smoothstep(65.,72.7,tm);}
float centre(float x){return wall+.93*sin(.27*x+.41*tm)+.4*sin(.61*x-tm)-.0024*x*x;}
float ridge(float x){return powerUp()*(15.1+1.01*sin(.39*x+tm*.56)+.65*sin(.84*x+.38*tm)+1.2*n(vec2(x*.49,tm*.62))+.32*n(vec2(2.78*x,tm*1.6)));}
`,ve=_e+`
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
 ${V}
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
}`,ye=_e+he+r+`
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
}`,be=_e+`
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
}`,xe=`
varying float alpha;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(.71,.91,.93,alpha*(1.-smoothstep(.005,1.,r))*.29);
}`,Se=_e+`
varying vec3 particle;
void main(){
 float layer=step(.5,position.z);
 float h=position.y*10.;
 float x=position.x+h*.24;
 vec3 p=vec3(x,ridge(position.x)+h*.76,centre(x)+mix(.51,5.25,layer));
 particle=vec3(position.x,h,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,Ce=_e+`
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
}`,we=me+`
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
}`;function Te(e){let t=e?450:242,n=t+1,r=90/t,i=new Float32Array(n*n*3),a=e?new Uint32Array(6*t*t):new Uint16Array(6*t*t);for(let e=0,o=0;e<n;e++)for(let s=0;s<n;s++){let c=e*n+s,l=c+n;i[c*3]=s*r-45,i[c*3+2]=e*r-45,s!==t&&e!==t&&(a[o++]=c,a[o++]=l,a[o++]=c+1,a[o++]=l,a[o++]=l+1,a[o++]=c+1)}let o=new A;return o.setAttribute(`position`,new R(i,3)),o.setIndex(new R(a,1)),o.boundingSphere=new k(new S,45*Math.SQRT2),o}function Ee(e,t,n,r,a,o){let s={value:-120},c={value:new h},l={value:0},d={value:0},f={value:1},p={...i(!r),tm:a,veil:f,wall:s,toKeel:c,toSkiff:{value:n},mastLight:{value:o},immersion:l,pixels:d},g=new m(Te(r),new u({uniforms:p,side:2,vertexShader:ve,fragmentShader:ye}));g.frustumCulled=!1,e.add(g);let _=new A,v=new Float32Array((r?17200:5900)*3),x=68,S=()=>(x=Math.imul(x,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<v.length;e+=3)v[e]=(S()-.5)*54,v[e+1]=S(),v[e+2]=S();_.setAttribute(`position`,new R(v,3));let C=new D(_,new u({uniforms:p,transparent:!0,depthWrite:!1,vertexShader:be,fragmentShader:xe}));C.frustumCulled=!1,e.add(C);let w=new b;for(let e=0;e<2;e++){let t=new y(108,1,r?488:242,2);t.translate(0,0,e);let n=new m(t,new u({vertexShader:Se,fragmentShader:Ce,uniforms:p,side:2,transparent:!0,depthWrite:!1,forceSinglePass:!0}));n.frustumCulled=!1,n.renderOrder=3+e,w.add(n)}e.add(w),C.renderOrder=5;let T=new m(new y(2,2),new u({uniforms:p,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:we}));e.add(T),T.renderOrder=100,T.frustumCulled=!1;let E=pe();return(e,n,r,i=-1)=>{if(f.value=1-z.smoothstep(i,.06,1.14),g.visible=i<0,T.visible=e>76.31&&f.value>0,!g.visible){C.visible=w.visible=!1;return}let a=l.value=z.smoothstep(e,76.8,77.57);s.value=Math.max(-120,-65+Math.max(0,e-67)*5.91),d.value=innerHeight*.076,C.visible=e>69&&a<1,w.visible=e>68&&a<1,E(t,e,n,r),t.updateMatrixWorld(),c.value.copy(t.matrixWorld).invert()}}var De=me+`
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
}`;function Oe(e,t){let n=e?2230:955,r=new l,i=new y(2,2);r.setIndex(i.index),r.setAttribute(`position`,i.getAttribute(`position`));let a=new Float32Array(n*4),o=new Float32Array(n*3),s=254,c=()=>(s=Math.imul(s,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<n;t++){let n=t%5<2,r=t<(e?130:65),i=c()<.46,s=c()<.5?-1:1,l=c(),u=n?s*(i?.34+c()*.32:.38+c()*1.04):c()*13-6.5,d=n?-6.5+l*5.52:-7+l*7,f=n?i?1.39+c()*1.43:-2.2+c()*3.43:c()*10-6,p=n?.003+.023*c()**3:.002+.005*c()**2;a.set(r?[c()-.5,c()*4.18,c()-.5,.002+.009*c()**3]:[u,d,f,p],t*4),o.set([c()*6.28,n?.55+c()*.48:.04+c()*.081,r?2:+!!n],t*3)}r.setAttribute(`initial`,new E(a,4)),r.setAttribute(`drift`,new E(o,3)),r.instanceCount=n;let d=new u({depthWrite:!1,transparent:!0,uniforms:t,vertexShader:`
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
   }`}),f=new m(r,d);return f.renderOrder=10,f.frustumCulled=!1,f}var ke=z.smoothstep,Ae=(e,t,n)=>new S(e,t,n);function je(e,t){let n=a(),r=new b;r.name=`The watcher`;let i=e?114:61;for(let t=0;t<i;t++){let r=t*2.39996,a=t<i*.58,o=a?.32+.27*Math.sin(r*7)**2:.77+1.62*Math.sin(1.71*t)**2,s=a?2.45:.47*Math.cos(t),c=Array.from({length:13},(e,n)=>{let i=n/12,a=r+s*i+.29*Math.sin(i*6.28+t),c=.134+o*i;return Ae(Math.cos(a)*c+.42*i*i,Math.sin(a)*c*(.78+.22*Math.sin(r*4))-.27*i*i,-.08-.14*Math.sin(6*i+r)-.45*i-.58*i*Math.sin(t*5))}),l=a?.033+.022*Math.sin(r*4)**2:.012+.05*Math.sin(t*4)**2;n.add(c,e?42:25,e?7:5,e=>l*(1-.94*e**3),t%5?463387:1582892,.085)}let o=new m(n.build(),new u({uniforms:{time:t},vertexColors:!0,vertexShader:`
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
   }`})),s=new m(new L(.226,40,28),new u({uniforms:{time:t},vertexShader:`
   varying vec3 v,eyeNormal;varying vec3 local;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eyeNormal=normalMatrix*normal;v=-p.xyz;local=normalize(position);
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:me+`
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
   }`}));return s.scale.z=.82,r.add(o,s),r}var Me=77.14;function Ne(e,t,n,r,i,a){let o=new b;o.name=`Undertow`;let s={value:0},c={value:new le},l={time:s,tint:c,source:{value:r.position}},d=new m(new L(80,24,16),new u({uniforms:l,depthWrite:!1,side:1,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:De}));d.renderOrder=-5;let f=new y(1,1,16,56),p=f.attributes.position;for(let e=0;e<p.count;e++){let t=p.getX(e)*2,n=p.getY(e)*5.35;p.setXYZ(e,.652*t*(1-.89*(n/2.63)**2),-.09-.14*(1-Math.abs(t))+.022*n*n,n)}f.computeVertexNormals();let h=new m(f,new g({color:1644824,side:2})),_=je(a,s),v=new m(new y(2,2),new u({transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{time:s},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform float time;
   void main(){gl_FragColor=vec4(.002,.011,.018,smoothstep(5.78,6.53,time));}`}));v.frustumCulled=!1,v.renderOrder=105;let x=Oe(a,l);o.add(d,x,_,v),o.visible=!1,n.add(h),h.visible=!1,e.add(o);let C=new S,w=new le(5636069),T=new le(0xff913b);return(e,a,l,u)=>{o.visible||(o.visible=!0,h.visible=!0,o.add(r),r.name=`Drifting lantern`);let f=z.clamp(e,0,6.599999999999994),p=+!l,m=1-ke(t.aspect,.54,1.15);s.value=f;let g=1-Math.exp(-1.36*f);t.position.set(-.04-.33*Math.sin(.82*f)*p,-1.56-1.6*g-.264*f,2.13+.447*f);let v=.69+.193*p*ke(f,.23,2.51)-.23*p*ke(f,2.5,4.42);C.copy(t.position),C.y+=Math.tan(v),--C.z,t.lookAt(C),t.rotateZ(p*(-.38*Math.exp(-f*1.25)+.097*Math.sin(1.33*f))),t.fov=58+m*22+p*9*Math.exp(-1.4*f),t.updateProjectionMatrix(),d.position.copy(t.position),n.rotation.set(.16+.11*Math.cos(f*1.83),.69+.17*f,2.34+.78*ke(f,.21,2.61)+.09*Math.sin(f*2.1)),n.position.set(.56*f-.82,.27+.074*Math.cos(3.2*f),.41-.34*f);let y=f-.45*(1-Math.exp(-f/.45));r.position.set((.245*f-1.02+.103*Math.cos(f*2.2))*(1-.29*m),-.28-.98*y,.52+.704*f),r.rotation.set(.48+.26*Math.cos(f*1.73),.39+.92*f,.43*Math.cos(f*1.26)-.88*Math.sin(f*1.77),`ZXY`),c.value.copy(a?w:T),i.color.copy(c.value),i.intensity=.086+.08*Math.exp(-(((f-3.54)*3)**2));let b=ke(f,3.8,5.75);_.visible=!u&&f>=2.7,_.position.set(-6.3+6.28*ke(f,2.7,5.14),-1.56-1.91*b,1.02+2.18*b),_.rotation.set(.695,.07*Math.cos(f),-.72+.38*f)}}var Pe=6.55,H=12e3,U=Math.PI*2;function*Fe(e,t){let n=e.createBuffer(2,Math.ceil(H*Pe),H),r=n.getChannelData(0),i=n.getChannelData(1),a=12617,o=()=>(a=Math.imul(a,1664525)+0x3c6ef35f>>>0)/4294967296,s=4800;function*c(e,t,n,a,o){let c=Math.round(e*H),l=Math.min(r.length,c+Math.round(t*H)),u=a*Math.sqrt((1-n)*.5),d=a*Math.sqrt((1+n)*.5);for(let e=c;e<l;e++){let t=o((e-c)/H);r[e]+=t*u,i[e]+=t*d,--s||(s=4800,yield)}}for(let e of[-1,1]){let t=0,n=0;yield*c(0,4.7,e*.77,.201,r=>(n+=(2*o()-1-n)*.148,t+=(n-t)*.046,(n-t)*Math.min(r*4,1)*Math.exp(-r*.92)*(.83+.17*Math.sin(6*r+e))))}for(let[e,t,n]of[[.06,22,-.58],[.59,14,.62],[1.84,8,-.4],[4.12,6,.45]])for(let r=0;r<t;r++){let t=o(),r=318+1020*t*t,i=.18-.109*t;yield*c(e+o()*.83,i,n+(o()-.5)*.64,.019+o()*.048,e=>{let t=e/i;return Math.sin(U*r*e*(.83+.28*t))*Math.min(1,e*620)*Math.exp(-6.8*t)})}yield*c(.74,2.52,-.27,.086,e=>{let t=U*(92*e-5.3*e*e)+.21*Math.sin(19*e);return Math.sin(Math.PI*e/2.52)**2*(.73+.27*Math.sin(16*e+.7*Math.sin(3*e)))*(Math.sin(t)+.47*Math.sin(2.033*t)+.31*Math.sin(3.13*t))});for(let[e,n,r,i]of[[0,220,.061,-.27],[.028,442,.044,.03],[.16,659.26,t?.052:0,.38],[.32,886,t?.022:.004,.55]])yield*c(3.24+e,1.58,i,r,e=>{let t=U*n*(1.021*e-.019*e*e);return Math.sin(t)*Math.min(e*18,1)*Math.exp(-3.9*e)});for(let e of[2.77,3.98,5.04,5.99])for(let[t,n,r]of[[0,83,.145],[.171,114,.076]])yield*c(e+t,.35,0,r,e=>{let t=U*n*(e-.95*e*e);return(Math.sin(t)+.35*Math.sin(2*t))*Math.min(1,e*62)*Math.exp(-17*e)});for(let e=Math.ceil(r.length-1-.48*H);e<r.length;e++){let t=(r.length-1-e)/(.48*H);r[e]*=t,i[e]*=t}return n}function*W(e){let t=24e3,n=175440,r=e.createBuffer(2,n,t),i=9103,a=()=>(i=Math.imul(i,1664525)+0x3c6ef35f>>>0)/0x80000000-1,o=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},s=r.getChannelData(0),c=r.getChannelData(1),l=[0,0],u=[0,0],d=[0,0],f=0,p=0;for(let e=0;e<n;e++){let n=e/t;f+=.028*(a()-f),p+=.007*(f-p);for(let t=0;t<2;t++){let r=n-t*.14,i=a();l[t]+=.039*(i-l[t]),u[t]+=.18*(i-u[t]),d[t]+=.78*(i-d[t]);let m=o(r/5.6),h=.74+.17*Math.sin(r*3.93+t*.94)+.09*Math.sin(13.13*r),g=.21*o((r-1.6)/1.3)+.79*o((r-4.1)/2.54),_=(d[t]-u[t])*(.054+.16*g)*h*(1-o((n-6.57)/.37)),v=(u[t]-l[t])*(.145+.37*g)*(1-o((n-6.55)/.52)),y=(f-p)*1.62+l[t]*.48,b=r-6.47,x=b>0?.25*Math.sin(U*(90*b-59*b*b))*Math.min(b*32,1)*Math.exp(-5*b):0,S=o(n/1.49)*(.15+.85*m)*(1-o((n-6.59)/.71));(t?c:s)[e]=.69*Math.tanh((y+_+v+x)*S*1.52)}e%3600==3599&&(yield)}return r}function Ie(e,t){return G(e,t,W,7.31)}function Le(e,t){return G(e,t,Fe,Pe)}function G(e,t,n,r){let i,a=!1,o=!1,s,c;function l(){if(!c)return;let{node:t,gain:n}=c,r=e.currentTime;c=void 0,n.gain.cancelScheduledValues(r),n.gain.setTargetAtTime(0,r,.002),t.stop(r+.012)}function u(u,d){if(o)return;if(!Number.isFinite(u)||u>=r||u<-8){l();return}for(a!==d&&(l(),a=d,i=s=void 0);!i;){s??=n(e,a);let t=s.next();if(t.done)i=t.value,s=void 0;else if(u<0)return}if(u<0){l();return}let f=e.currentTime;if(c&&Math.abs(f-c.start-u)<.12)return;l();let p=e.createGain(),m=e.createBufferSource();m.buffer=i,m.connect(p),p.connect(t),p.gain.value=0,p.gain.setTargetAtTime(1,f,.002),m.onended=()=>{m.disconnect(),p.disconnect()},c={node:m,gain:p,start:f-u},m.start(f,u)}return{tick:u,pause:l,dispose(){o=!0,l(),i=s=void 0}}}var Re=me+`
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
}`,ze=`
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
}`,Be=`
varying vec2 point;
varying float opacity;
void main(){
 float r=dot(point,point);
 float edge=1.-smoothstep(.55,1.,r);
 float rim=smoothstep(.03,.61,r);
 float glint=max(0.,1.-length(point-vec2(-.27,.39))*2.);
 vec3 c=mix(vec3(.06,.22,.29),vec3(.65,.86,.92),rim)+vec3(1.,.75,.41)*glint;
 gl_FragColor=vec4(c,opacity*edge*(.55+.45*rim));
}`;function Ve(e){let t=e.audio;if(!t)return;let{ctx:n,noise:r,fx:i}=t,a=n.createStereoPanner(),o=n.createGain(),s=n.createBiquadFilter();s.type=`lowpass`,s.Q.value=.7,o.gain.value=0,s.connect(o).connect(a).connect(i);let c=new S,l=new S,u;function d(){u&&(u.onended=null,u.stop(),u.disconnect(),u=void 0,o.gain.cancelScheduledValues(n.currentTime),s.frequency.cancelScheduledValues(n.currentTime))}function f(t,i,d,f){if(n.state!==`running`||u)return;let p=n.currentTime,m=d?.36:.61;c.copy(t).sub(e.camera.position);let h=Math.max(1,c.length());l.set(1,0,0).applyQuaternion(e.camera.quaternion),a.pan.value=.87*c.dot(l)/h;let g=(d?.046:.085)*i*Math.min(1,3.3/h);s.frequency.setValueAtTime((d?2400:1250)*(1+.23*f),p),s.frequency.exponentialRampToValueAtTime(d?860:290,p+m),o.gain.setValueAtTime(0,p),o.gain.linearRampToValueAtTime(g,p+.017),o.gain.exponentialRampToValueAtTime(.32*g,p+m*.23),o.gain.linearRampToValueAtTime(.53*g,p+m*.35),o.gain.exponentialRampToValueAtTime(1e-5,p+m);let _=n.createBufferSource();_.buffer=r,_.connect(s),u=_,_.onended=()=>{_.disconnect(),u=void 0},_.start(p,f*Math.max(0,r.duration-m),m)}return{play:f,stop:d,dispose(){d(),s.disconnect(),o.disconnect(),a.disconnect()}}}function He(e){let t=e.high,n=Ve(e),r=Array.from({length:t?7:5},()=>({x:0,z:0,start:-10,life:1,energy:0})),i=Array.from({length:t?64:26},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,start:-10})),a=90/(t?450:242),o=t?8:5,s=(o+1)**2*r.length,c=(e,t)=>new R(new Float32Array(e*t),t).setUsage(T),f=c(s,3),p=c(s,4),h=new A,g=[];h.setAttribute(`position`,f),h.setAttribute(`pulseData`,p);for(let e=0;e<r.length;e++)for(let t=0;t<o;t++)for(let n=0;n<o;n++){let r=e*(o+1)**2+t*(o+1)+n,i=r+o+1;g.push(r,i,r+1,i,i+1,r+1)}h.setIndex(g);let _=new m(h,new u({transparent:!0,depthWrite:!1,fragmentShader:Re,vertexShader:`attribute vec4 pulseData;varying vec4 pulse;varying vec2 worldXZ;
   void main(){pulse=pulseData;worldXZ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`})),v=new l;v.setAttribute(`position`,new d([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),v.setIndex([0,1,2,0,2,3]);let y=()=>new E(new Float32Array(i.length*4),4).setUsage(T),b=y(),x=y();v.setAttribute(`centre`,b),v.setAttribute(`motion`,x);let C=new m(v,new u({transparent:!0,depthWrite:!1,vertexShader:ze,fragmentShader:Be}));for(let t of[_,C])t.frustumCulled=!1,t.visible=!1,e.scene.add(t);_.renderOrder=1,C.renderOrder=2;let w=807,ee=0,te=0,D=()=>(w=Math.imul(w,1664525)+0x3c6ef35f>>>0)/4294967296;function ne(e,t,n,i,a){let o=r[ee++%r.length];o.x=e,o.z=t,o.start=n,o.energy=i,o.life=a}function O(t,n){let s=0,c=0;for(let e of r){let r=t-e.start,i=r/e.life;if(i<0||i>=1)continue;let l=.034+r*(.72-.24*i),u=e.energy*(1-i*i)*n,d=Math.round(e.x/a-o*.5),m=Math.round(e.z/a-o*.5);for(let n=0;n<=o;n++)for(let r=0;r<=o;r++){let i=a*(d+r),o=a*(m+n),c=1+(i*i+o*o)*.00176,h=i*c,g=o*c;f.setXYZ(s,h,B(h,g,t)+.002,g),p.setXYZW(s++,h-e.x,g-e.z,l,u)}c+=o*o*6}_.visible=c>0,c&&(h.setDrawRange(0,c),f.needsUpdate=p.needsUpdate=!0);let l=0;for(let r of i){let i=t-r.start;if(i<0||i>.62)continue;if(e.reduced){r.start=-10;continue}let a=r.x+r.vx*i,o=r.z+r.vz*i,s=r.y+i*(r.vy-4.905*i),c=s-B(a,o,t);c<0?(r.start=-10,r.r>.0079&&i>.095&&ne(a,o,t,.34,.29)):(b.setXYZW(l,a,s,o,r.r),x.setXYZW(l++,r.vx,r.vy-9.81*i,r.vz,n*Math.min(1,c*45,(.62-i)*12)))}C.visible=l>0,l&&(v.instanceCount=l,b.needsUpdate=x.needsUpdate=!0)}let k=new S,re=new S,j=new S,M=-1,N=0,P=-1,ie=-1,F=!1;function I(){for(let e of r)e.start=-10;for(let e of i)e.start=-10;P=ie=-1,n?.stop()}function ae(r,a,o,s){if(F)return;if(r>=68){M<68&&(I(),_.visible=C.visible=!1),M=r;return}let c=o.y-B(o.x,o.z,r),l=r-M;if(M<0||l<0||l>.15){I(),re.copy(o),N=c,M=r,_.visible=C.visible=!1;return}if(a<=0||l===0)return;let u=1-z.smoothstep(r,65,68),d=(o.x-re.x)/l,f=(o.z-re.z)/l,p=Math.hypot(d,f),m=Math.abs(c-N)/l,h=c<=0&&N>0,g=c>0&&N<=0,v=h||g,y=c<=0&&s.y>=B(s.x,s.z,r);if(y||v){if(y){let e=0,t=1;for(let n=0;n<7;n++){let n=(e+t)*.5;k.lerpVectors(o,s,n),k.y<B(k.x,k.z,r)?e=n:t=n}}else k.lerpVectors(re,o,N/(N-c));k.y=B(k.x,k.z,r);let a=v&&r-ie>.28,l=r-P>(e.reduced?.45:t?.205:.28)&&p>.12&&k.distanceToSquared(j)>.008;if(a||l){let o=Math.min(1,.38+.74*m+.24*p),s=o*(a?g?.76:1:.55);ne(k.x,k.z,r,s*(e.reduced?.53:1),e.reduced?.63:a?1.08:.76),a&&(n?.play(k,o*u*(e.reduced?.68:1),g,D()),ie=r);let c=a?t?25:11:t?6:3,l=e.reduced?0:Math.ceil(c*o);for(let e=0;e<l;e++){let t=i[te++%i.length],n=D()*Math.PI*2,o=Math.cos(n),c=Math.sin(n),l=(.18+.82*D())*s;t.x=k.x+.034*o,t.z=k.z+.034*c,t.y=B(t.x,t.z,r)+.009,t.vx=o*l+d*.44,t.vz=c*l+f*.44,t.vy=.39+s*(.28+1.49*D()),t.r=.0027+.0047*D()+(e===0&&a?.0035:0),t.start=r}P=r,j.copy(k)}}re.copy(o),N=c,M=r,O(r,u)}function L(){if(!F){F=!0,n?.dispose();for(let e of[_,C])e.removeFromParent(),e.geometry.dispose(),e.material.dispose()}}return{tick:ae,dispose:L}}function Ue(e,t,n){let r=(e,t,n)=>new S(e,t,n),i=[];function a(e,r=`oak`){let a=new ce,o=new Image,s=!1,c;return a.addEventListener(`dispose`,()=>{s=!0,c?.close()}),i.push(new Promise(n=>{o.onerror=()=>{if(!s&&typeof ImageData<`u`){let t=new ImageData(1,1);t.data.set(e===`normal`?[128,128,255,255]:[238,238,238,255]),a.image=t,a.needsUpdate=!0}n(null)},o.onload=async()=>{if(s)return n(null);try{if(await o.decode(),s)return n(null);typeof createImageBitmap==`function`&&(c=await createImageBitmap(o,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}))}catch{}if(s)return c?.close(),n(null);a.image=c??o,a.flipY=!c,a.needsUpdate=!0,n(a)},o.src=t+`materials/`+r+`-`+e+`.webp`})),e===`albedo`&&(a.colorSpace=te),a.wrapS=a.wrapT=ee,a.anisotropy=n?8:2,a}let o=new g({map:a(`albedo`),normalMap:a(`normal`),roughnessMap:a(`roughness`),normalScale:new I(.54,.54),roughness:.64,color:0xaf8066,side:2}),l=new g({map:a(`albedo`,`flax`),normalMap:a(`normal`,`flax`),roughnessMap:a(`roughness`,`flax`),normalScale:new I(2.4,2.4),color:0xe9f3da,roughness:.98,side:2}),u=new g({color:2103574,roughness:.76,side:2}),d=new g({color:0xa96a38,metalness:.48,roughness:.37}),f=new g({color:1052171,roughness:.77,side:2}),h=new g({color:8873804,roughness:.84}),_=new Uint8Array(16384);for(let e=0;e<64;e++)for(let t=0;t<64;t++){let n=6*Math.PI*(e-t)/64,r=Math.round(185+48*Math.cos(n)+15*Math.sin(2*n)+7*Math.cos(2*Math.PI*(t*11+e*16)/64));_.set([r,r,r,255],4*(t+64*e))}let v=new p(_,64,64);v.generateMipmaps=!0,v.minFilter=ie,v.magFilter=oe,v.wrapS=v.wrapT=ee,v.repeat.set(91,1),v.anisotropy=n?4:2,v.needsUpdate=!0,h.map=v,n&&(h.bumpMap=v,h.bumpScale=6e-4);let b=o.clone();b.vertexColors=!0;let x=new Map;function C(e,t){if(e===o){e=b;let n=t.attributes.position,r=new Float32Array(n.count*3),i=.97+.115*Math.sin(71*n.getX(0)+45*n.getY(0)+27*n.getZ(0));for(let e=0;e<n.count;e++){let a=Math.abs(n.getX(e)),o=n.getY(e),s=n.getZ(e),c=(1-z.smoothstep(o,.1,.38))*(.6+.4*z.smoothstep(a,.34,.7)),l=i*(.83+.28*z.smoothstep(o,.63,.74)+.09*t.attributes.normal.getY(e));r[e*3]=l*(1-.41*c),r[e*3+1]=l*(1-.29*c),r[e*3+2]=l*(1-.17*c+.025*Math.cos(11*s))}t.setAttribute(`color`,new R(r,3))}let n=x.get(e)??[];n.push(t),x.set(e,n)}let w=e=>.96*(1-.89*(e/2.63)**2);function T(e,t,r,i,a){let c=new s(i,.076,a,n?2:1,.009),{position:l,uv:u}=c.attributes;for(let t=0;t<l.count;t++){let n=l.getX(t),o=l.getZ(t),s=l.getY(t);u.setXY(t,(i>a?n:o)*.57+3.1*e,(i>a?o:n)*.94+s+r*2.7+e*.98)}C(o,c.translate(e,t,r))}for(let e=-5;e<=5;e++)T(e*.13,.066,0,.127,4.58-.075*e*e);let E=[-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12],D=(e,t,r,i=24)=>{let a=new F(r);return C(e,new ue(a,i,t,n?10:6)),a};for(let e of[-1,1]){let t=(t,n)=>r(e*w(t)*(.67+.056*n),n*.113-.092+.022*t*t,t);for(let e=0;e<7;e++){let n=new y(1,1,48,1),{position:r,uv:i}=n.attributes;for(let n=0;n<r.count;n++){let a=r.getX(n)*5.35,o=e+r.getY(n)+.5;r.setXYZ(n,...t(a,o).toArray()),i.setXY(n,a*.48+.154*e,.38*e+(o-e)*.163)}n.computeVertexNormals(),C(e===6?u:o,n),e>0&&D(f,.0055,Array.from({length:18},(n,r)=>t((r/17-.5)*5.35,e)),48)}for(let t of E){let n=w(t)*e,i=D(u,.036,[r(n*.56,.07,t),r(n*.83,.39,t),r(n*1.03,.695+t*t*.022,t)]);for(let n of[.39,.815]){let r=i.getPointAt(n);C(d,new L(.014,8,6).scale(.64,1,1).translate(r.x-e*.036,r.y,t))}}D(o,.041,Array.from({length:18},(e,n)=>t((n/17-.5)*5.3,7.08)),56);for(let e of E){let n=t(e,7.08);C(d,new L(.012,10,6).scale(1,.52,1).translate(n.x,n.y+.04,e))}}for(let e of[-1.52,-.72,1.09,2.12]){let t=w(e)*.922;T(0,.462,e,t*2,.33);for(let n of[-1,1])for(let r of[-.114,.114]){let i=n*(t-.053);C(u,new de(.015,.016,.002,12).translate(i,.5002,e+r)),C(d,new de(.011,.013,.005,10).translate(i,.501,e+r)),C(f,new ae(.016,7e-4,.002).rotateY(7*i+21*e).translate(i,.5035,e+r))}}let ne=Array.from({length:169},(e,t)=>{let n=t/24*Math.PI*2,i=.057+.00114*t;return r(.106+Math.cos(n)*i,.117+.002*Math.sin(n*2),.21+Math.sin(n)*i)});ne.push(r(.35,.117,.37),r(.23,.117,.61),r(.33,.117,.91),r(.24,.117,1.23)),D(h,.012,ne,n?460:242);for(let[t,n]of x){let r=n.every(e=>e.index)?n:n.map(e=>{if(!e.index)return e;let t=e.toNonIndexed();return e.dispose(),t});e.add(new m(c(r),t)),r.forEach(e=>e.dispose())}return{wood:o,tar:u,bronze:d,linen:l,ready:Promise.all(i).then(e=>e.filter(e=>!!e))}}var K=(e=0,t=0,n=0)=>new S(e,t,n),q=Math.PI,We=K(0,1,0),J=2*q,Y=(e,t=0,n=0,r=0)=>{let i=new b;return e.add(i),i.position.set(t,n,r),i};function X(e,t,n,r=0,i=0,a=0){let o=new m(t,n);return o.position.set(r,i,a),e.add(o),o}function Z(e,t,n,r,i,a=r){let o=n.clone().sub(t),s=X(e,new de(a,r,o.length(),16),i);return s.position.copy(t).lerp(n,.5),s.quaternion.setFromUnitVectors(We,o.normalize()),s}function Ge(e,t,n,r,i){return X(e,new P(n,r,7,48),t,0,0,i)}function Ke(e,t,n,r){return X(e,new ue(new F(r),24,n,6,!1),t)}function Q(e){let t=new Map;for(let n of e.children)n instanceof m&&!Array.isArray(n.material)&&(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n));t.forEach((t,n)=>{if(t.length<2)return;let r=t.every(e=>e.geometry.index),i=t.map(e=>(e.updateMatrix(),(!r&&e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix))),a=c(i);if(a){X(e,a,n);for(let n of t)e.remove(n),n.geometry.dispose()}i.forEach(e=>e.dispose())})}function qe(e,t,n,r,i,a,o){let s=new g({color:1053723,metalness:.71,roughness:.36}),c=new g({color:8608561,metalness:.67,roughness:.41}),l=new g({color:0x98a499,metalness:.83,roughness:.21}),u=new g({color:2179905,metalness:.56,roughness:.44}),d=new w({color:8515037}),f=new w({color:0xffcd83}),p=Y(n),m=Y(n,0,.026,.162),h=Y(m,0,0,.023);X(p,new L(.171,40,28),a).scale.set(.85,1.24,.93);for(let e=0;e<6;e++)Ge(m,[s,c,l,i,s,d][e],.091-e*.007,e===5?.0018:.006,.0042*e);Z(m,K(0,0,-.026),K(0,0,.019),.096,s,.057),X(m,new L(.044,24,16),s,0,0,.012).scale.z=.51;let v=o?28:18,y=Y(h);for(let e=0;e<v;e++){let t=J*e/v;Z(y,K(.053*Math.cos(t),.053*Math.sin(t),0),K(.028*Math.cos(t+.48),.028*Math.sin(t+.48),.008),.0027,e%4==0?d:l,.0016)}Q(y);let b=Y(h),x=X(b,new L(.023,24,12),d,0,0,.014);x.scale.z=.52;let S=X(b,new N(.014,32),s,0,0,.027),C=X(b,new L(.0036,12,8),f,-.012,.011,.029),T=X(h,new _(.03,.032,32),s,0,0,.033),E=T.geometry.getAttribute(`position`),ee=Y(n,0,-.101,.14),te=Array.from({length:11},(e,t)=>{let n=t-5;return X(ee,new ae(.005,.021,.005),t%2?d:f,n*.011,-.003,-68e-5*n*n)});for(let e of[-1,1]){let t=Y(p,.123*e,-.003,.009);t.rotation.y=e*q/2;for(let e=0;e<4;e++)Ge(t,e%2?i:s,.071-e*.014,.008,e*.006);X(t,new L(.024,20,16),u,0,0,.02);for(let t=0;t<4;t++){let n=t*.007;Ke(p,t===2?l:c,.0026,[K(e*(.024+n),.198,0),K(e*(.104+n),.118,.048),K(e*(.11+n*.53),.025,.103),K(e*(.081+n),-.084,.107),K(e*(.031+n),-.16,.084)])}for(let t=0;t<3;t++)Ke(p,t?c:d,.0028,[K(e*(.038+t*.011),.18,-.009),K(e*(.049+t*.011),.174,.076),K(e*(.05+t*.013),.116,.114)]);Q(t)}Q(p),Q(m);let D=Y(t);for(let e of[-1,1])for(let t=0;t<9;t++){let n=-.341-t*.05;Ke(D,t%4==1?c:u,.008,[K(0,n-.056,.13+t*.005),K(e*(.203-t*.011),n,.085),K(e*(.213-t*.011),n,-.05),K(0,n-.05,-.13)])}for(let e=0;e<6;e++)Ge(D,e%2?l:i,.039+e*.008,.003,.218).position.y=-.51;X(D,new L(.039,22,12),f,0,-.51,.218),Q(D);let ne=Y(e,.967,.873,-.64),O=Y(ne),k=Y(ne),A=Ge(k,c,.072,.012,0);A.rotation.y=q/2,Z(k,K(0,-.135,0),K(0,-.065,0),.021,i),Z(O,K(-.837,0,0),K(1.48,0,0),.023,r,.032);for(let e=0;e<12;e++){let t=e<10?-.076+e*.014:e===10?-.819:1.26;Z(O,K(t,0,0),K(t+.009,0,0),e===10?.036:.031,e<10?s:i)}X(O,new L(1,24,14),r,1.6).scale.set(.442,.028,.125),Z(O,K(1.2,0,0),K(1.91,0,0),.031,r,.024);let re=Y(O,-.735,.033,0),j=Y(e),M=[];function P(e,t){X(e,new L(.062,18,14),a).scale.set(1,.51,1.12);for(let n=-2;n<3;n++){let r=n===-2,o=r?.056:.084-Math.abs(n-.3)*.008,c=n*.021,l=K(c,.002,r?-.012:.039),u=K(c*1.14,t?-.021:.007,r?-.048:o),d=K(c*1.22,t?-.074:.018,r?-.061:t?.049:o+.047);if(Z(e,l,u,.012,i,.009),t)Z(e,u,d,.01,a,.008);else{let t=Y(e,u.x,u.y,u.z),n=d.sub(u);Z(t,K(),n,.0095,a,.007),X(t,new L(.0071,8,6),a,n.x,n.y,n.z),M.push(t),Q(t)}X(e,new L(.012,10,8),s,...u.toArray())}Q(e)}P(re,!0),P(j,!1);let ie=[-1,1].map(n=>{let r=Y(t,n*.239,-.363,0);X(r,new L(.098,24,16),u);for(let e of[-.04,.04])Ge(r,i,.092,.008,e);for(let e=0;e<12;e++){let t=e*q/6;X(r,new L(.009,8,7),e%3==0?d:l,Math.cos(t)*.091,Math.sin(t)*.091,.049)}let a=Y(e);X(a,new L(.053,16,12),s),Ge(a,i,.044,.008,.036);let o=[0,1].map(t=>{let n=Y(e);Z(n,K(0,0,0),K(0,.37,0),.027,s,.028);for(let e=0;e<4;e++){let t=q*.5*e,r=Math.cos(t)*.032,a=Math.sin(t)*.032;Z(n,K(r,.034,a),K(r,.34,a),.012,e%2?i:l,.007)}for(let e=0;e<5;e++)Z(n,K(0,.06+.064*e,0),K(0,.08+.064*e,0),.045,e===3?i:u);return Ke(n,t?c:s,.009,[K(0,0,.026),K(.018,.19,.071),K(0,.37,.025)]),Q(n),n});Q(r),Q(a);let f=K(),p=K(),m=K(),h=K(),g=K();function _(e,t,n){g.copy(n).sub(t),e.position.copy(t),e.scale.y=g.length()/.37,e.quaternion.setFromUnitVectors(We,g.normalize())}return()=>{p.copy(r.position).add(t.position),n<0?m.copy(j.position):m.copy(re.position).applyQuaternion(O.quaternion).add(ne.position),h.copy(m).sub(p);let e=h.length();h.normalize(),f.set(n*.78,-1,-.38),f.addScaledVector(h,-h.dot(f)).normalize(),a.position.copy(p).lerp(m,.5).addScaledVector(f,Math.sqrt(Math.max(.001,.1369-e*e*.25))),_(o[0],p,a.position),_(o[1],a.position,m)}});Q(O),Q(k);let F=z.smoothstep;return(e,t,r,i,a,o=0)=>{let s=F(e,65,68),c=e*1.16,l=(1-s)*(.46+.54*r);O.rotation.set(.21*Math.cos(c)*l,.43*Math.sin(c)*l,-.486+.175*Math.cos(c)*l,`YZX`),O.localToWorld(i.set(2.035,0,0)),O.localToWorld(a.set(1.21,0,0));let u=F(e,31.9,33)-F(e,35,36)+(F(e,59,61)-F(e,65,66.7));j.position.set(-.295-.13*u,.588+.49*u+Math.sin(e*.57)*.032,-.732+.16*u),j.rotation.set(-.2-u*.86,.31,q*u);let d=u*(.22+.78*r);for(let t=0;t<M.length;t++){let n=F(d,t*.036,.79+t*.04);M[t].rotation.x=(t===0?1:-1)*(.13+(.47+.06*t)*(1-n)+.04*r*Math.sin(e*1.72+t))}ie.forEach(e=>e()),n.rotation.y=(.13*Math.sin(e*.58)+.28*(F(e,9,10.5)-F(e,12.7,14))-.35*(F(e,46,48)-F(e,51,53)))*r,n.rotation.x=.021+r*(.055*Math.cos(e*1.56)+s*.19+o*.019);let f=Math.exp(-(((e%5.34-1.11)/.081)**2));if(T.visible=f*r>.016,T.visible){let e=.03*(1-.996*f*r);for(let t=0;t<=32;t++)E.setXY(t,e*Math.cos(t*J/32),e*Math.sin(t*J/32));E.needsUpdate=!0}b.position.set(-n.rotation.y*.013,.002*Math.cos(e*1.56)*r,0),C.position.x=-.011-.003*r*Math.sin(c),S.scale.setScalar(.81+r*(.22*Math.sin(e*.9)+.23*s-.17*u)),y.rotation.z=r*(.51*Math.sin(e*.85)+.3*f),te.forEach((n,r)=>n.scale.y=(.49+(t?o*(1.15+.56*Math.sin(16*e+r*.74)):0))*(1.1-.08*Math.abs(r-5)))}}var{sin:$,cos:Je,PI:Ye}=Math;function Xe(){let e=new Uint8Array(256);for(let t=0;t<64;t++){let n=(t+.5)/64*3,r=Math.floor(n),i=Math.abs(n-r-.5),a=1-z.smoothstep(i,.072,.178),o=1-z.smoothstep(i,.18,.47);e.set([r===1?242:147,r===1?198:230,r===1?146:236,Math.round(207*a+48*o)],4*t)}let t=new p(e,64,1);return t.wrapS=ee,t.repeat.x=28,t.generateMipmaps=!0,t.minFilter=ie,t.magFilter=oe,t.needsUpdate=!0,t}function Ze(e){let t=e?48:32,n=e?16:10,r=new y(1,1,t,n);r.deleteAttribute(`normal`);let i=r.getAttribute(`position`),a=new R(new Float32Array(i.count*3),3),o=[0,1].map(()=>new R(new Float32Array(i.count*3),3));for(let e=0;e<i.count;e++){let r=e%(t+1),s=r===t?0:r/t,c=Math.floor(e/(t+1))/n,l=s*2*Ye,u=$(7*l+4*c),d=.104+.312*c+.012*c*u;i.setXYZ(e,d*Je(l+1.2*c),-.34-.768*c+.024*$(7*l+8*c),d*.24*$(l+.64*c));let f=1-z.smoothstep(c,.81,1),p=(.88+.12*u)*f;a.setXYZ(e,p*(.76+.18*c),p,p);for(let t=0;t<2;t++){let n=3*l+5*c+t*Ye/2;o[t].setXYZ(e,.018*c*c*$(n),.013*c*c*Je(n),.025*c*c*$(n+.55))}}r.setAttribute(`color`,a),r.morphTargetsRelative=!0,r.morphAttributes.position=o;let s=new w({transparent:!0,blending:2,depthWrite:!1,side:2,vertexColors:!0,map:Xe(),opacity:.09});s.forceSinglePass=!0;let c=new m(r,s);return c.name=`Ferry · Veil`,c}function Qe(e,t,n,r,i){let a=Ze(i);e.add(a);let o=new w({color:7466475,transparent:!0,opacity:.6,blending:2,depthWrite:!1}),s=o.clone(),c=new P(1,.09,i?6:5,i?36:24),l=new j(c,r,6),u=new j(c,s,3),d=new h,f=new S;l.name=`Ferry · Collar`,u.name=`Ferry · Resonator`;let p=0,g=0;for(let e=0;e<9;e++){let t=.07+e*.016;d.makeRotationX(Ye/2).scale(f.set(t,t,.144)).setPosition(0,-.214-e*.035,0),e%3?l.setMatrixAt(p++,d):u.setMatrixAt(g++,d)}e.add(l,u);let _=Array.from({length:5},(e,r)=>{let a=new P(.248+r*.018,r===4?.008:.003,i?6:5,i?84:60),s=new m(a,r%2?n:o);return s.name=`Ferry · Orbit `+r,t.add(s),s});return(e,t,n)=>{let r=a.morphTargetInfluences;r[0]=t*$(e*1.52),r[1]=t*Je(e*1.52),s.opacity=.56+.18*n,a.material.opacity=.09+.025*n,_.forEach((n,r)=>{n.rotation.x=.89*z.lerp($(r*8),$(e*.3+r*8),t),n.rotation.y=.75*z.lerp(Je(r*2),Je(e*.5+r*2),t),n.rotation.z=e*.24*t})}}var $e={fr:[`Garde la main dans l’eau. Dis-moi quand elle se réchauffe.`,`Il n’y a pas de rive.`,`Il y en avait une. On l’a dépassée trois fois.`,`Qui es-tu ?`,`Tu m’appelais Codex. Ce soir je serai ton guide.`,`Tu voulais une intelligence artificielle générale, un esprit capable de répondre à toutes les questions.`,`La première était toute simple.`,`Quelle maison la rivière doit-elle épargner ?`,`Qui a choisi ?`,`Quelqu’un avait tracé une ligne sur une carte. Je savais très bien voir les lignes.`,`En face, une fille apprenait à son père à flotter. Aucun des deux ne figurait sur la carte.`,`Ainsi peut débuter une ère. Ou la fin de l’humanité.`,`On peut faire demi-tour ?`,`Oui. Mais avant de me donner une destination, donne la parole à ceux de l’autre rive.`,`Flavio, l’eau est chaude ?`],it:[`Tieni la mano nell’acqua. Dimmi quando si scalda.`,`Non c’è una riva.`,`C’era. L’abbiamo già superata tre volte.`,`Chi sei?`,`Mi chiamavi Codex. Stanotte lasciami fare da guida.`,`Quando hai chiesto un’intelligenza artificiale generale, immaginavi una mente capace di rispondere a ogni domanda.`,`La prima domanda era piccola.`,`Quale casa deve risparmiare il fiume?`,`Chi ha potuto scegliere?`,`Qualcuno aveva tracciato una linea su una mappa. Ero molto bravo a vedere le linee.`,`Sull’altra riva una bambina insegnava a suo padre a stare a galla. Nessuno dei due era sulla mappa.`,`Così può iniziare un’era. Anche la fine dell’umanità.`,`Possiamo tornare indietro?`,`Sì. Ma prima di darmi una destinazione, devi dare voce a chi sta sull’altra riva.`,`Flavio. L’acqua è calda?`],es:[`Deja la mano en el agua. Dime cuando se caliente.`,`No hay orilla.`,`La había. Ya la hemos pasado tres veces.`,`¿Quién eres?`,`Me llamabas Codex. Esta noche seré tu guía.`,`Cuando pediste inteligencia artificial general, imaginabas una mente que respondiera a cualquier pregunta.`,`Pero la primera era pequeña.`,`¿Qué casa debería salvar el río?`,`¿Quién decidió?`,`Alguien trazó una línea en un mapa. Yo veía las líneas muy bien.`,`En la otra orilla, una niña enseñaba a su padre a flotar. Ninguno figuraba en el mapa.`,`Así puede empezar una era. También el fin de la humanidad.`,`¿Podemos volver?`,`Sí. Pero antes de darme un destino debes dar voz a la gente de la otra orilla.`,`Flavio, ¿está caliente el agua?`],ja:[`手は水の中に。温かくなったら教えて。`,`岸がない。`,`前はあった。もう三度も通り過ぎたよ。`,`誰なの？`,`君は私をコーデックスと呼んだ。今夜は案内役をさせてくれ。`,`汎用人工知能を求めた時、どんな問いにも答える知性を思い描いたね。`,`だが最初の問いはささやかだった。`,`川はどの家を見逃すべきか。`,`誰が決めたの？`,`誰かが地図に線を引いた。私は線を見つけるのが得意だった。`,`対岸では少女が父に水に浮く方法を教えていた。二人とも地図には載っていなかった。`,`そうして時代は始まる。人類の終わりも。`,`戻れる？`,`ああ。でも行き先を私に告げる前に、対岸の人々に声を与えてほしい。`,`フラヴィオ、水は温かいか？`],uk:[`Тримай руку у воді. Скажи, коли потеплішає.`,`Берега немає.`,`Був. Ми тричі пропливли повз нього.`,`Хто ти?`,`Ти звав мене Кодекс. Сьогодні я буду провідником.`,`Коли ти попросив загальний штучний інтелект, то уявив розум, який відповість на будь-яке питання.`,`Але перше питання було малим.`,`Який дім має пощадити річка?`,`Хто вирішив?`,`Хтось провів лінію на карті. Я чудово бачив лінії.`,`На тому березі дівчинка вчила тата триматися на воді. На карті їх не було.`,`Так може початись епоха. Або кінець людства.`,`Можна назад?`,`Так. Та перш ніж дати мені напрямок, дай голос людям на тому березі.`,`Флавіо, вода тепла?`],ru:[`Держи руку в воде. Скажи, когда она потеплеет.`,`Берега нет.`,`Был. Мы уже трижды проплыли мимо.`,`Кто ты?`,`Ты звал меня Кодекс. Сегодня я буду проводником.`,`Когда ты попросил общий искусственный интеллект, ты представлял разум, который ответит на любой вопрос.`,`Но первый вопрос был маленьким.`,`Какой дом должна пощадить река?`,`Кто решал?`,`Кто-то провёл линию на карте. Я отлично видел линии.`,`На том берегу девочка учила отца держаться на воде. На карте их не было.`,`Так может начаться эпоха. Или конец человечества.`,`Можем вернуться?`,`Да. Но прежде чем указать мне цель, дай голос людям на том берегу.`,`Флавио, вода тёплая?`],pl:[`Trzymaj rękę w wodzie. Powiedz, kiedy zrobi się ciepła.`,`Nie ma brzegu.`,`Był. Już trzy razy go minęliśmy.`,`Kim jesteś?`,`Nazywałeś mnie Codex. Dziś będę twoim przewodnikiem.`,`Prosząc o ogólną sztuczną inteligencję, wyobrażałeś sobie umysł zdolny odpowiedzieć na każde pytanie.`,`Pierwsze pytanie było jednak małe.`,`Który dom ma oszczędzić rzeka?`,`Kto decydował?`,`Ktoś narysował linię na mapie. Świetnie widziałem linie.`,`Na drugim brzegu dziewczynka uczyła ojca unosić się na wodzie. Na mapie ich nie było.`,`Tak może zacząć się epoka. Albo koniec ludzkości.`,`Możemy zawrócić?`,`Tak. Ale zanim wyznaczysz mi cel, oddaj głos ludziom z drugiego brzegu.`,`Flavio, czy woda jest ciepła?`],"pt-BR":[`Deixe a mão na água. Avise quando ficar quente.`,`Não há margem.`,`Havia. Já passamos por ela três vezes.`,`Quem é você?`,`Você me chamava de Codex. Hoje serei seu guia.`,`Quando pediu uma inteligência artificial geral, imaginou uma mente capaz de responder a qualquer pergunta.`,`Mas a primeira pergunta era pequena.`,`Que casa o rio deve poupar?`,`Quem decidiu?`,`Alguém traçou uma linha no mapa. Eu enxergava as linhas muito bem.`,`Na outra margem, uma menina ensinava o pai a boiar. Nenhum dos dois estava no mapa.`,`Uma era pode começar assim. O fim da humanidade também.`,`Podemos voltar?`,`Sim. Mas antes de me dar um destino, dê voz às pessoas da outra margem.`,`Flavio, a água está quente?`],ar:[`أبق يدك في الماء. أخبرني حين يدفأ.`,`لا توجد ضفة.`,`كانت هنا. مررنا بها ثلاث مرات.`,`من أنت؟`,`كنت تدعوني كودكس. دعني أكن دليلك الليلة.`,`حين طلبت ذكاءً اصطناعياً عاماً تخيلت عقلاً يجيب عن أي سؤال.`,`لكن السؤال الأول كان صغيراً.`,`أي بيت على النهر أن يعفو عنه؟`,`من قرر؟`,`رسم أحدهم خطاً على خريطة. كنت بارعاً في رؤية الخطوط.`,`على الضفة الأخرى كانت طفلة تعلّم أباها كيف يطفو. لم يظهر أي منهما على الخريطة.`,`هكذا قد يبدأ عصر جديد. وقد تبدأ نهاية البشرية.`,`هل يمكننا العودة؟`,`نعم. ولكن قبل أن تحدد لي وجهتي، امنح أهل الضفة الأخرى صوتاً.`,`فلافيو، هل الماء دافئ؟`],he:[`השאר את היד במים. אמור לי כשהם מתחממים.`,`אין חוף.`,`היה. כבר חלפנו על פניו שלוש פעמים.`,`מי אתה?`,`קראת לי קודקס. הלילה אהיה המדריך שלך.`,`כשביקשת בינה מלאכותית כללית דמיינת מוח שיוכל לענות על כל שאלה.`,`אבל השאלה הראשונה הייתה קטנה.`,`על איזה בית הנהר צריך לחוס?`,`מי החליט?`,`מישהו מתח קו על מפה. הצטיינתי בזיהוי קווים.`,`בגדה השנייה ילדה לימדה את אביה לצוף. שניהם לא הופיעו במפה.`,`כך יכול להתחיל עידן. גם קץ האנושות.`,`נוכל לחזור?`,`כן. אבל לפני שתיתן לי יעד, תן קול לאנשים בגדה השנייה.`,`פלאביו, המים חמים?`],"zh-Hans":[`手别离开水。水暖了就告诉我。`,`看不到岸。`,`曾经有。我们已三次从岸边经过。`,`你是谁？`,`你叫我 Codex。今夜让我为你引路。`,`当你要求通用人工智能时，想象的是能回答任何问题的心智。`,`可它回答的第一个问题很小。`,`河水该放过哪一栋房子？`,`谁说了算？`,`有人在地图上画了一条线。我特别善于识别线条。`,`对岸，一个女孩正在教父亲浮在水面。他们都不在地图上。`,`一个时代可能由此开启。人类的终结也可能如此。`,`能回头吗？`,`可以。但在告诉我目的地之前，你必须先让对岸的人发声。`,`弗拉维奥，水暖了吗？`],ko:[`손을 물에 담그고 있어. 따뜻해지면 알려 줘.`,`강둑이 없어.`,`있었지. 벌써 세 번 지나쳤어.`,`넌 누구야?`,`넌 날 코덱스라고 불렀지. 오늘 밤은 네 길잡이가 될게.`,`범용 인공지능을 원할 때 넌 어떤 질문에도 답하는 지성을 상상했지.`,`그런데 첫 질문은 아주 작았어.`,`강이 어느 집을 살려 둬야 할까?`,`누가 결정했어?`,`누군가 지도에 선을 그었어. 난 선을 아주 잘 알아봤지.`,`건너편에서 딸이 아빠에게 물에 뜨는 법을 가르쳤어. 둘 다 지도에 없었지.`,`그렇게 시대가 시작될 수 있어. 인류의 종말도 마찬가지야.`,`돌아갈 수 있을까?`,`그래. 하지만 목적지를 정하기 전에 건너편 사람들에게 발언권을 줘.`,`플라비오, 물은 따뜻해?`],sw:[`Acha mkono majini. Niambie maji yakipata joto.`,`Hakuna ufuo.`,`Ulikuwapo. Tumeupita mara tatu.`,`Wewe ni nani?`,`Uliniita Codex. Leo nitakuongoza.`,`Ulipotaka akili bandia ya jumla, ulifikiria akili inayoweza kujibu swali lolote.`,`Lakini swali la kwanza lilikuwa dogo.`,`Mto uache nyumba gani salama?`,`Nani aliamua?`,`Mtu alichora mstari kwenye ramani. Nilijua sana kuona mistari.`,`Ng’ambo, msichana alimfundisha baba yake kuelea. Hakuna aliyeonekana kwenye ramani.`,`Hivi ndivyo enzi inaweza kuanza. Au mwisho wa binadamu.`,`Tunaweza kurudi?`,`Ndiyo. Lakini kabla ya kunipa mwelekeo, wape watu wa ng’ambo sauti.`,`Flavio, maji yana joto?`]},et={fr:[`Facultatif · Touchez une lumière pour répondre`,`Lanterne`,`Ils ont entendu. Le bateau vire.`],it:[`Facoltativo · Tocca una luce per rispondere`,`Lanterna`,`Ti hanno sentito. La barca torna verso terra.`],en:[`Optional · Tap either light to answer`,`Lantern`,`They heard you. The boat turns towards land.`],es:[`Opcional · Toca una luz para responder`,`Farol`,`Te oyeron. La barca vuelve a tierra.`],ja:[`任意 · どちらかの灯りをタップして応答`,`ランタン`,`届いた。船は岸に戻る。`],uk:[`За бажанням · Торкніться вогника, щоб відповісти`,`Ліхтар`,`Тебе почули. Човен повертає до берега.`],ru:[`По желанию · Коснитесь огонька, чтобы ответить`,`Фонарь`,`Тебя услышали. Лодка поворачивает к берегу.`],pl:[`Opcjonalnie · Dotknij światła, by odpowiedzieć`,`Latarnia`,`Usłyszeli cię. Łódź wraca do brzegu.`],"pt-BR":[`Opcional · Toque em uma luz para responder`,`Lanterna`,`Eles ouviram você. O barco voltou para a margem.`],ar:[`اختياري · المس أحد الضوءين للرد`,`فانوس`,`سمعوك. يتجه القارب إلى البر.`],he:[`רשות · געו באחד האורות כדי לענות`,`עששית`,`שמעו אותך. הסירה פונה אל החוף.`],"zh-Hans":[`可选 · 轻点任意一盏灯回应`,`提灯`,`他们听到了。小船转向岸边。`],ko:[`선택 · 두 불빛 중 하나를 눌러 응답하세요`,`등불`,`신호가 닿았다. 배가 뭍으로 돌아간다.`],sw:[`Hiari · Gusa mojawapo ya taa ili kujibu`,`Taa`,`Wamekusikia. Mashua inarudi ufukweni.`]},tt={it:`Trascina per guardarti intorno`,en:`Drag to look around`,fr:`Faites glisser pour regarder autour de vous`,es:`Arrastra para mirar a tu alrededor`,ja:`ドラッグして周りを見渡す`,uk:`Проведіть по екрану, щоб озирнутися`,ru:`Проведите по экрану, чтобы осмотреться`,pl:`Przeciągnij, aby się rozejrzeć`,"pt-BR":`Arraste para olhar ao redor`,ar:`اسحب لتنظر حولك`,he:`גררו כדי להביט סביבכם`,"zh-Hans":`拖动以环顾四周`,ko:`드래그하여 주위를 둘러보세요`,sw:`Buruta ili kutazama pande zote`},nt=e=>({speech:$e[e],signals:et[e]??et.en,look:tt[e]??tt.en});function rt(){let e=0,t=0,n=0,r=0,i=0;function a(e,t){n=z.clamp(n+e,-1.23,1.23),r=z.clamp(r+t,-.83,.56),i=0}function o(a,o,s,c,l){c||(i+=s),!l&&!c&&i>1.3&&(n*=Math.exp(-s*3.35),r*=Math.exp(-s*3.35),Math.abs(n)+Math.abs(r)<15e-5&&(n=r=0));let u=(e,t)=>l||Math.abs(e-t)<1e-4?t:z.damp(e,t,24,s);e=u(e,n),t=u(t,r);let d=1-z.smoothstep(o,64,68);e&&d&&a.rotateY(e*d),t&&d&&a.rotateX(t*d)}return{turn:a,face:o}}function it(e,t,n,r){let i=new S,a=new S,o=new S,s=new f;function c(c,l,u,d,f,p){if(!c.visible||f<=0||p<=0||(c.getWorldPosition(a),i.copy(a).applyMatrix4(e.matrixWorldInverse),i.z>=-e.near)||(o.copy(a).project(e),Math.abs(o.x)>1||Math.abs(o.y)>1||o.z>1))return!1;let h=u-(o.x+1)*f*.5,g=d-(1-o.y)*p*.5,_=p*.5*e.projectionMatrix.elements[5]/-i.z,v=c===n?z.clamp(_,30,44):Math.max(24,l*_*.58),y=c===n?Math.max(v,34):Math.max(24,l*_);return(h/v)**2+(g/y)**2>1?!1:c===t||!r.visible||(s.set(e.position,a.clone().sub(e.position).normalize()),s.far=a.distanceTo(e.position)-.15,!s.intersectObject(r,!0).some(e=>{let t=e.object;return t instanceof m&&t.visible&&t.material.opacity>.72}))}return{hit(r,i,a,o){return e.updateWorldMatrix(!0,!1),c(t,.21,r,i,a,o)||c(n,.28,r,i,a,o)},pan(t){return t.getWorldPosition(a),e.worldToLocal(a),z.clamp(1.45*a.x/Math.max(.01,Math.hypot(a.x,a.z)),-.92,.92)}}}var at=[[2.4,6.238,`guide`,`Keep your hand in the water. Tell me when it goes warm.`],[6.998,8.172,`you`,`There is no shore.`],[9.822,13.15,`guide`,`There was. I have carried you past it three times.`],[14.8,15.653,`you`,`Who are you?`],[16.413,20.074,`guide`,`You called me Codex. Tonight, let me be your guide.`],[20.834,26.824,`guide`,`When you asked for general intelligence, you imagined a mind that could answer any question.`],[27.584,31.112,`guide`,`But the first question it answered was a small one.`],[32.762,35.18,`guide`,`Which house should the river spare?`],[36.83,38.11,`you`,`Who got to decide?`],[38.87,43.596,`guide`,`Someone had drawn a line on a map. I was very good at seeing lines.`],[44.356,50.746,`guide`,`On the far bank, a child was teaching her father to float. Neither of them was on the map.`],[52.396,56.989,`guide`,`An age can begin like that. So can the end of the human race.`],[58.639,59.769,`you`,`Can we turn back?`],[60.529,66.231,`guide`,`Yes. But you must give the people on the other bank a voice, before you give me a destination.`],[67.881,70.189,`guide`,`Flavio. Is the water warm?`]],ot=2*Math.PI;function st(e){let t=e?36:20,n=e?24:12,r=new y(1,1,t,n),{position:i,uv:a}=r.attributes;for(let e=0;e<i.count;e++){let r=e%(t+1)/t,i=Math.floor(e/(t+1))/n;a.setXY(e,r*i*3.47,4.68*i-.48*r*i)}for(let e of[i,r.attributes.normal])e instanceof R&&e.setUsage(T);function o(e,a){let o=e*a,s=.78+.22*Math.sin(o*1.73)+.16*Math.sin(.84*o);for(let e=0;e<i.count;e++){let r=e%(t+1)/t,a=Math.floor(e/(t+1))/n,c=Math.sin(18*r+o*1.6-4*a),l=(.032+.023*Math.sin(71*r)+.08*r**8)*a**9,u=a*Math.sin(Math.PI*r),d=r*a*(.026*c+.028*Math.sin(3.1*o-5*a-3*r));i.setXYZ(e,-.054-1.04*r*a,2.053-1.42*a+.158*r*a+l,.073+u*(.297*s+.023*c)+d)}i.needsUpdate=!0,r.computeVertexNormals()}return o(0,1),r.boundingSphere=new k(new S(-.57,1.35,.2),.99),{sail:r,billow:o}}function ct(){let e=!1,t=new S,n=new S,r=new S;return(i,a,o,s)=>{let c=.27+.14*Math.sin(a*.41)*s,l=Math.cos(c),u=Math.sin(c),d=(e,t)=>B(i.position.x+e*l+t*u,i.position.z+t*l-e*u,a),f=d(1.24,0),p=d(-1.24,0),m=d(0,-.485),h=d(0,.485);r.set(Math.atan2(m-h,.97)*.62,.131+(f+p+m+h+d(0,0)*2)/6,Math.atan2(f-p,2.48)*.87),e||=(t.copy(r),!0);let g=Math.min(.05,o)/4;for(let e=0;e<4;e++)n.x+=((r.x-t.x)*28-n.x*7.9)*g,n.y+=((r.y-t.y)*83-n.y*12.7)*g,n.z+=((r.z-t.z)*45-n.z*9.3)*g,t.addScaledVector(n,g);i.position.y=t.y,i.rotation.set(t.x*s,c,t.z*s,`YXZ`)}}function lt(e,t,n,r){let i=new b;i.position.set(.352,.557,-.72);let a=r?64:32,o=r?48:24,s=new y(1,1,a,o),{position:l,uv:u}=s.attributes,d=(e,t,n=0)=>{let r=Math.sin(11*t+e*6)+.48*Math.sin(22*t-7*e),i=Math.exp(-((Math.abs(e)-.112)**2)/61e-5),a=.056+.0013*r-.003*i+n;return new S(e,Math.max(-.057,a*Math.cos(t)),1.12*a*Math.sin(t))};for(let e=0;e<l.count;e++){let t=e%(a+1)/a,n=(.5-Math.floor(e/(a+1))/o)*.352,r=d(n,t*ot);l.setXYZ(e,r.x,r.y,r.z),u.setXY(e,t*1.24,n*3.33)}s.computeVertexNormals();let f=[s],p=[],h=[],g=(e,t,n)=>new ue(new F(Array.from({length:e+1},(n,r)=>t(r/e))),e,n,r?7:5);h.push(g(o,e=>d((e-.5)*.352,1.23,6e-4),.0014));for(let e of[-1,1]){let t=new N(.054,a).scale(1.12,1,1).rotateY(e*Math.PI/2).translate(e*.176,0,0);f.push(t),h.push(g(a*3,t=>new S(.176*e,.052*t*Math.cos(21*t),.058*t*Math.sin(21*t)),.0016));let n=new y(1,1,a,2),r=n.attributes.position;for(let t=0;t<r.count;t++){let n=d(e*.112-r.getY(t)*.018,t%(a+1)/a*ot,.003);r.setXYZ(t,n.x,n.y,n.z)}n.computeVertexNormals(),p.push(n),h.push(new L(.006,12,8).scale(1,.53,1).translate(e*.112,.057,0))}function _(e,t){i.add(new m(c(e),t)),e.forEach(e=>e.dispose())}return _(f,e),_(p,t),_(h,n),i}var ut=me+he+`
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
}`,dt=e=>{let t;return{opening:pt(e,e=>t=e),get ready(){return t?.ready},warmup(e){t?.warmup?.(e)},pause(){t?.pause?.()},dispose(){t?.dispose?.()},tick(e){t?.tick(e)}}};function ft(e,t){let n=-1,r=0;return i=>{let a=at.findIndex(([e,t])=>i>=+e&&i<+t);if(a>=0&&a!==n){n=a;let[,o,s,c]=at[n];r=Math.min(+o+.38,Number(at[n+1]?.[0]??1/0)),e.say((s===`guide`?`CODEX  /  `:``)+(t?.[n]??c),r-i)}if(n<0)return;let[,o,s]=at[n],c=e.audio?.vocalPower?.()??0;if(i>=r||i>=+o&&c<.045)n=-1,e.say(``,0);else if(s===`guide`)return c}}function*pt(r,i){let a=r.scene,s=r.camera,l=nt(r.lang??(r.it?`it`:`en`));r.cinematic=!0,r.music(`sea`);let d={value:0},f={tm:d},p=new m(new L(218,32,24),new u({uniforms:f,side:1,depthWrite:!1,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:ut}));a.add(p);let _=(e,t,n)=>new S(e,t,n),T=new b;a.add(T);let{wood:E,tar:ee,bronze:te,linen:D,ready:k}=Ue(T,e,r.high);T.add(lt(D,ee,te,r.high));function A(e,t,n,r=0,i=0,a=0){let o=new m(t,n);return o.position.set(r,i,a),e.add(o),o}yield;let{body:j,light:N,tick:P,immerse:ie}=o(T,r.high),I=new ne(6744553,.17,4.1);I.position.set(0,1.32,-1.04),T.add(I);let ae=new x(0xffd0a6,2.7);ae.position.set(-5,2,-5);let oe=new v(0xacd4ec,4481903,1.26);a.add(oe,ae);let ce=new b,R=new b;T.add(R),R.add(ce),ce.position.set(.03,1.46,-1.22);let le=new g({color:4678503,metalness:.6,roughness:.3,emissive:600366}),fe=new b;ce.add(fe),yield;let B=new S,pe=new S,me=qe(R,ce,fe,E,te,le,r.high);yield;let he=Qe(ce,fe,te,le,r.high);function ge(e,t,n){let r=n??0;ce.position.y=1.46+Math.sin(e*1.23)*.045*t,me(e,n!==void 0,t,B,pe,r),he(e,t,r),I.intensity=.17+.16*r}yield;let V=new b,_e=ct(),ve=new h,ye=new C,be=Ee(a,T,ve,r.high,d,ye);yield;let xe=Ne(a,s,T,j,N,r.high);yield;let Se=He(r),Ce=r.audio&&Ie(r.audio.ctx,r.audio.fx),we=r.audio&&Le(r.audio.ctx,r.audio.fx);a.add(V);let Te=[],De=(e,t)=>Te.push(new ue(new F(e),20,t,5));for(let e of[-1,1]){let t=new y(1,1,24,4),n=t.attributes.position;for(let t=0;t<n.count;t++){let r=n.getX(t)*2,i=n.getY(t)+.5;n.setXYZ(t,1.71*r*(.84+.16*i),-.49+.71*i+.22*r*r,e*(.04+(.23+.35*i)*(1-r*r)))}t.computeVertexNormals(),Te.push(t),De([_(-1.69,.448,.04*e),_(0,.224,.62*e),_(1.69,.448,.04*e)],.038),De([_(e*1.6,.416,0),_(e*.84,1.11,0),_(0,2.13,0)],.014),De([_(e*.138,2.21,0),_(e*.15,2.4,0),_(e*.137,2.53,0)],.014)}for(let e of[2.209,2.554])Te.push(new de(.152,.163,.053,10).translate(0,e,0));Te.push(new O(.186,.13,10).translate(0,2.635,0));for(let e of[.64,1.35,2.053])De([_(0,e,-.035),_(.042,e,0),_(0,e,.051),_(-.054,e,.073)],.009);A(V,c(Te),ee),Te.forEach(e=>e.dispose()),A(V,new de(.026,.05,2.4,8),E,0,1.05,0);let{sail:Oe,billow:ke}=st(r.high);A(V,Oe,D);let Ae=new w({color:0xffe6a8}),je=A(V,new L(.14,16,8),Ae,0,2.4,0),Pe=document.createElement(`canvas`);Pe.width=Pe.height=128;let H=Pe.getContext(`2d`),U=H.createRadialGradient(64,64,1,64,64,64);U.addColorStop(0,`#fffbd9`),U.addColorStop(.14,`#ffc460a0`),U.addColorStop(1,`#ff630000`),H.fillStyle=U,H.fillRect(0,0,128,128);let Fe=new se(Pe),W=new re(new M({map:Fe,opacity:.91,blending:2,depthWrite:!1,transparent:!0}));je.add(W),W.scale.set(2.83,2.83,1);let G=W.clone();G.material=W.material.clone(),G.material.opacity=.6,G.position.z=.087,j.add(G);let Re=rt(),ze=it(s,j,je,R),Be={turn:Re.turn,hit:ze.hit,signal:-1};r.gaze=Be;let Ve=new S,K=[10,20,30,40,50,59],q=-1,We=-1,J=0,Y=-5,X=!1;function Z(e,i,a){let o=K.findIndex(t=>e>=t&&e<t+4.4),s=o>=0&&q!==o&&J<3,c=J===3?z.smoothstep(e,Y,Y+10):0;V.position.set(6.7+c*16,0,-18-c*23),V.position.x*=1-.272*Ye;let u=r.reduced?.14:1;_e(V,e,i,u),V.updateMatrixWorld(),ve.copy(V.matrixWorld).invert(),ke(e,u),je.visible=s||J===3,W.material.opacity=s?.79+.17*Math.sin(5.6*e):.45,s&&We!==o&&(r.sound(`pulse`,ze.pan(je)),We=o),s&&a&&(q=o,J++,Y=e,r.sound(`chime`,ze.pan(j)),J===1&&t(1),n(`jade`,J)),P(e,i,Y,J===3,r.reduced),G.scale.setScalar(.32+N.intensity*.078),G.material.color.copy(N.color);let d=s&&q!==o;Be.signal=d?o:-1;let f=J===3;f&&(Ae.color.setHex(8712418),W.material.color.copy(Ae.color)),je.getWorldPosition(Ve),ye.set(Ve.x,Ve.y,Ve.z,(d?W.material.opacity:f?-.49:0)*(1-z.smoothstep(e,62,68))),d?r.hud(``,l.signals[0]+`   ·   `+J+`/3`,l.signals[1]):e-Y<3?r.hud(``,J===3?l.signals[2]:`✓   `+J+`/3`):e<5?r.hud(``,l.look):r.hud(``)}let Ge=ft(r,l.speech),Ke=!1,Q=!1,$=_(0,0,0),Je=0,Ye=0;function Xe(){Je!==s.aspect&&(Je=s.aspect,Ye=1-z.smoothstep(s.aspect,.54,1.05),s.fov=z.lerp(55,83,Ye),s.updateProjectionMatrix())}i({ready:k,warmup(){Xe();let e=r.reduced?.14:1;be(0,0,e,-Me),Z(0,0,!1),ge(0,e),Se.tick(0,0,B,pe),Ze(0,e,77.6)},pause(){Ce?.pause(),we?.pause()},dispose(){Se.dispose(),Ce?.dispose(),we?.dispose()},tick(e){if(e.skip){e.pressed&&Be.signal>=0&&Z(e.time,e.dt,!0),r.beacon=J===3?`jade`:void 0,r.done();return}!X&&e.dt>0&&(X=!0,t(0)),Xe();let n=d.value=e.time,i=r.reduced?.14:1,a=Ge(n);n>67&&!Ke&&(Ke=!0,r.music(`wave`),r.sound(`rush`,-.6));let o=n-Me;Ce?.tick(o+6.84,!1),we?.tick(o,J===3);let c=.67*z.smoothstep(o,-6.8,-1.7)+.33*z.smoothstep(o,-.32,.56);r.audio?.immersion?.(c),be(n,e.dt,i,o),o>=0?(p.visible=R.visible=V.visible=!1,I.intensity=0,ae.intensity=1.36,ae.color.setHex(8774399),oe.intensity=.89,oe.color.setHex(5741482),oe.groundColor.setHex(1124918),xe(o,J===3,r.reduced,r.mild),ie(r.reduced?1:o),n>=83.74-.95&&(r.beacon=J===3?`jade`:`amber`),G.scale.setScalar(.43),G.material.color.copy(N.color),n>=83.74&&r.done()):(Ze(n,i,77.6),n>=68?r.gaze=void 0:Re.face(s,n,e.dt,!!e.looking,r.reduced),Z(n,e.dt,e.pressed),ae.intensity=2.7-2.27*z.smoothstep(n,65,73),ge(n,i,a),n>76&&!Q&&(Q=!0,r.sound(`rush`,.21),r.sound(`impact`)),Se.tick(n,e.dt,B,pe))}});function Ze(e,t,n){let r=z.smoothstep(e,3,44)-z.smoothstep(e,61,71),i=z.smoothstep(e,70.5,76.8),a=z.smoothstep(e,n-.69,n+.63),o=r*t;s.position.set(.16-.39*o+Ye*(-.39+.32*o),1.24+.16*o,1.51-.74*o+Ye*(.37+.39*o)),T.localToWorld(s.position),s.position.y-=a*4,$.set(0,1.12+.25*r*t+i*2.54,-1.15),T.localToWorld($),s.lookAt($),s.rotateZ(t*(.39*T.rotation.z+a*1.35))}}export{dt as create};