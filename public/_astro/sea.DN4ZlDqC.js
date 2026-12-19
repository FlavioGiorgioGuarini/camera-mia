import{Q as e,Y as t,ot as n}from"./shared.DKTIx1_k.js";import{n as r,t as i}from"./sea-slope.40EYKu1Q.js";import{n as a}from"./filaments.DN63Fjzo.js";import{t as o}from"./lantern.DkMyRjU8.js";import{t as s}from"./RoundedBoxGeometry.whZYw088.js";import{t as c}from"./BufferGeometryUtils.G0ZY29qZ.js";import{$ as l,B as u,D as d,Dt as f,It as p,J as m,K as h,Kn as g,M as _,Mr as v,Nr as y,Ot as b,P as x,Pr as S,Q as C,Tt as w,Vn as T,Wn as E,Xt as ee,Yt as D,Zn as O,Zt as k,_r as A,_t as j,b as te,d as M,er as N,et as ne,fr as P,g as F,h as I,ht as re,kt as L,l as R,lr as z,mr as B,p as ie,pr as ae,tt as oe,u as V,ur as H,v as se,w as ce,yr as le}from"./three.core.BP33ekZj.js";var ue=[[.26,.36,.25,.12],[-.34,.53,.151,1.48],[.5,.87,.084,2.4],[.12,1.27,.054,.4],[-1.53,.61,.039,4.15],[1.68,-1.69,.019,3.54],[1.71,3.05,.014,5.51],[-3.13,3.48,.008,.7]].map(([e,t,n,r])=>({x:e,z:t,a:n,p:r,f:Math.sqrt(9.81*Math.hypot(e,t))*.78}));function de(e,t,n){let r=0;for(let i of ue)r+=i.a*Math.sin(e*i.x+t*i.z+i.p+n*i.f);return r}function fe(){let e=new y,t=new y,n=new y,r=!0;return(i,a,o,s)=>{let c=Math.sin(a*.21)*.087*s,l=Math.cos(c),u=-Math.sin(c),d=(e,t)=>de(e*l-t*u,e*u+t*l,a),f=d(0,-2.36),p=d(0,2.36),m=d(-.54,-1.31),h=d(.54,-1.31),g=d(-.54,1.31),_=d(.54,1.31),v=d(-.84,0),y=d(.84,0),b=(f+p+m+h+g+_+v+y+2*d(0,0))*.1,x=Math.atan((f-p+(m+h-g-_)*.56)/7.65),S=Math.atan((h-m+_-g+y-v)/3.84);n.set(x*.86,b,S*.88),r&&=(e.copy(n),!1);let C=o/4;for(let r=0;r<4;r++)t.x+=((n.x-e.x)*38-9.2*t.x)*C,t.y+=((n.y-e.y)*48-10.4*t.y)*C,t.z+=((n.z-e.z)*29-7.5*t.z)*C,e.addScaledVector(t,C);i.rotation.set(e.x*s,c,e.z*s,`YXZ`),i.position.y=.045+e.y*(.72+.28*s)}}var pe=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`,me=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`,U=e=>e.toFixed(7),he=ue.map(({x:e,z:t,a:n,p:r,f:i})=>`
 wave(vec2(${U(e)},${U(t)}),${U(n)},${U(r)}+${U(i)}*tm,p,h,d);`).join(``),ge=pe+`
uniform float tm,wall;
float sq(float a){return a*a;}
float powerUp(){return smoothstep(65.,72.7,tm);}
float centre(float x){return wall+.93*sin(.27*x+.41*tm)+.4*sin(.61*x-tm)-.0024*x*x;}
float ridge(float x){return powerUp()*(15.1+1.01*sin(.39*x+tm*.56)+.65*sin(.84*x+.38*tm)+1.2*n(vec2(x*.49,tm*.62))+.32*n(vec2(2.78*x,tm*1.6)));}
`,_e=ge+`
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
 ${he}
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
}`,ve=ge+me+r+`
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
}`,ye=ge+`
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
}`,be=`
varying float alpha;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(.71,.91,.93,alpha*(1.-smoothstep(.005,1.,r))*.29);
}`,xe=ge+`
varying vec3 particle;
void main(){
 float layer=step(.5,position.z);
 float h=position.y*10.;
 float x=position.x+h*.24;
 vec3 p=vec3(x,ridge(position.x)+h*.76,centre(x)+mix(.51,5.25,layer));
 particle=vec3(position.x,h,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,Se=ge+`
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
}`,Ce=pe+`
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
}`;function we(e){let t=e?450:242,n=t+1,r=90/t,i=new Float32Array(n*n*3),a=e?new Uint32Array(6*t*t):new Uint16Array(6*t*t);for(let e=0,o=0;e<n;e++)for(let s=0;s<n;s++){let c=e*n+s,l=c+n;i[c*3]=s*r-45,i[c*3+2]=e*r-45,s!==t&&e!==t&&(a[o++]=c,a[o++]=l,a[o++]=c+1,a[o++]=l,a[o++]=l+1,a[o++]=c+1)}let o=new M;return o.setAttribute(`position`,new V(i,3)),o.setIndex(new V(a,1)),o.boundingSphere=new z(new y,45*Math.SQRT2),o}function Te(e,t,n,r,a,o){let s={value:-120},c={value:new f},l={value:0},u={value:0},d={value:1},p={...i(!r),tm:a,veil:d,wall:s,toKeel:c,toSkiff:{value:n},mastLight:{value:o},immersion:l,pixels:u},m=new b(we(r),new N({uniforms:p,side:2,vertexShader:_e,fragmentShader:ve}));m.frustumCulled=!1,e.add(m);let g=new M,_=new Float32Array((r?17200:5900)*3),v=68,y=()=>(v=Math.imul(v,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<_.length;e+=3)_[e]=(y()-.5)*54,_[e+1]=y(),_[e+2]=y();g.setAttribute(`position`,new V(_,3));let x=new k(g,new N({uniforms:p,transparent:!0,depthWrite:!1,vertexShader:ye,fragmentShader:be}));x.frustumCulled=!1,e.add(x);let S=new h;for(let e=0;e<2;e++){let t=new D(108,1,r?488:242,2);t.translate(0,0,e);let n=new b(t,new N({vertexShader:xe,fragmentShader:Se,uniforms:p,side:2,transparent:!0,depthWrite:!1,forceSinglePass:!0}));n.frustumCulled=!1,n.renderOrder=3+e,S.add(n)}e.add(S),x.renderOrder=5;let C=new b(new D(2,2),new N({uniforms:p,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:Ce}));e.add(C),C.renderOrder=100,C.frustumCulled=!1;let T=fe();return(e,n,r,i=-1)=>{if(d.value=1-w.smoothstep(i,.06,1.14),m.visible=i<0,C.visible=e>76.31&&d.value>0,!m.visible){x.visible=S.visible=!1;return}let a=l.value=w.smoothstep(e,76.8,77.57);s.value=Math.max(-120,-65+Math.max(0,e-67)*5.91),u.value=innerHeight*.076,x.visible=e>69&&a<1,S.visible=e>68&&a<1,T(t,e,n,r),t.updateMatrixWorld(),c.value.copy(t.matrixWorld).invert()}}var Ee=pe+`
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
}`;function De(e,t){let n=e?2230:955,r=new l,i=new D(2,2);r.setIndex(i.index),r.setAttribute(`position`,i.getAttribute(`position`));let a=new Float32Array(n*4),o=new Float32Array(n*3),s=254,c=()=>(s=Math.imul(s,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<n;t++){let n=t%5<2,r=t<(e?130:65),i=c()<.46,s=c()<.5?-1:1,l=c(),u=n?s*(i?.34+c()*.32:.38+c()*1.04):c()*13-6.5,d=n?-6.5+l*5.52:-7+l*7,f=n?i?1.39+c()*1.43:-2.2+c()*3.43:c()*10-6,p=n?.003+.023*c()**3:.002+.005*c()**2;a.set(r?[c()-.5,c()*4.18,c()-.5,.002+.009*c()**3]:[u,d,f,p],t*4),o.set([c()*6.28,n?.55+c()*.48:.04+c()*.081,r?2:+!!n],t*3)}r.setAttribute(`initial`,new C(a,4)),r.setAttribute(`drift`,new C(o,3)),r.instanceCount=n;let u=new N({depthWrite:!1,transparent:!0,uniforms:t,vertexShader:`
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
   }`}),d=new b(r,u);return d.renderOrder=10,d.frustumCulled=!1,d}var W=w.smoothstep,Oe=(e,t,n)=>new y(e,t,n);function ke(e,t){let n=a(),r=new h;r.name=`The watcher`;let i=e?114:61;for(let t=0;t<i;t++){let r=t*2.39996,a=t<i*.58,o=a?.32+.27*Math.sin(r*7)**2:.77+1.62*Math.sin(1.71*t)**2,s=a?2.45:.47*Math.cos(t),c=Array.from({length:13},(e,n)=>{let i=n/12,a=r+s*i+.29*Math.sin(i*6.28+t),c=.134+o*i;return Oe(Math.cos(a)*c+.42*i*i,Math.sin(a)*c*(.78+.22*Math.sin(r*4))-.27*i*i,-.08-.14*Math.sin(6*i+r)-.45*i-.58*i*Math.sin(t*5))}),l=a?.033+.022*Math.sin(r*4)**2:.012+.05*Math.sin(t*4)**2;n.add(c,e?42:25,e?7:5,e=>l*(1-.94*e**3),t%5?463387:1582892,.085)}let o=new b(n.build(),new N({uniforms:{time:t},vertexColors:!0,vertexShader:`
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
   }`})),s=new b(new H(.226,40,28),new N({uniforms:{time:t},vertexShader:`
   varying vec3 v,eyeNormal;varying vec3 local;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    eyeNormal=normalMatrix*normal;v=-p.xyz;local=normalize(position);
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:pe+`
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
   }`}));return s.scale.z=.82,r.add(o,s),r}var Ae=77.14;function je(e,t,n,r,i,a){let o=new h;o.name=`Undertow`;let s={value:0},c={value:new se},l={time:s,tint:c,source:{value:r.position}},u=new b(new H(80,24,16),new N({uniforms:l,depthWrite:!1,side:1,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:Ee}));u.renderOrder=-5;let d=new D(1,1,16,56),f=d.attributes.position;for(let e=0;e<f.count;e++){let t=f.getX(e)*2,n=f.getY(e)*5.35;f.setXYZ(e,.652*t*(1-.89*(n/2.63)**2),-.09-.14*(1-Math.abs(t))+.022*n*n,n)}d.computeVertexNormals();let m=new b(d,new p({color:1644824,side:2})),g=ke(a,s),_=new b(new D(2,2),new N({transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{time:s},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform float time;
   void main(){gl_FragColor=vec4(.002,.011,.018,smoothstep(5.78,6.53,time));}`}));_.frustumCulled=!1,_.renderOrder=105;let v=De(a,l);o.add(u,v,g,_),o.visible=!1,n.add(m),m.visible=!1,e.add(o);let x=new y,S=new se(5636069),C=new se(0xff913b);return(e,a,l,d)=>{o.visible||(o.visible=!0,m.visible=!0,o.add(r),r.name=`Drifting lantern`);let f=w.clamp(e,0,6.599999999999994),p=+!l,h=1-W(t.aspect,.54,1.15);s.value=f;let _=1-Math.exp(-1.36*f);t.position.set(-.04-.33*Math.sin(.82*f)*p,-1.56-1.6*_-.264*f,2.13+.447*f);let v=.69+.193*p*W(f,.23,2.51)-.23*p*W(f,2.5,4.42);x.copy(t.position),x.y+=Math.tan(v),--x.z,t.lookAt(x),t.rotateZ(p*(-.38*Math.exp(-f*1.25)+.097*Math.sin(1.33*f))),t.fov=58+h*22+p*9*Math.exp(-1.4*f),t.updateProjectionMatrix(),u.position.copy(t.position),n.rotation.set(.16+.11*Math.cos(f*1.83),.69+.17*f,2.34+.78*W(f,.21,2.61)+.09*Math.sin(f*2.1)),n.position.set(.56*f-.82,.27+.074*Math.cos(3.2*f),.41-.34*f);let y=f-.45*(1-Math.exp(-f/.45));r.position.set((.245*f-1.02+.103*Math.cos(f*2.2))*(1-.29*h),-.28-.98*y,.52+.704*f),r.rotation.set(.48+.26*Math.cos(f*1.73),.39+.92*f,.43*Math.cos(f*1.26)-.88*Math.sin(f*1.77),`ZXY`),c.value.copy(a?S:C),i.color.copy(c.value),i.intensity=.086+.08*Math.exp(-(((f-3.54)*3)**2));let b=W(f,3.8,5.75);g.visible=!d&&f>=2.7,g.position.set(-6.3+6.28*W(f,2.7,5.14),-1.56-1.91*b,1.02+2.18*b),g.rotation.set(.695,.07*Math.cos(f),-.72+.38*f)}}var Me=6.55,G=12e3,Ne=Math.PI*2;function*K(e,t){let n=e.createBuffer(2,Math.ceil(G*Me),G),r=n.getChannelData(0),i=n.getChannelData(1),a=12617,o=()=>(a=Math.imul(a,1664525)+0x3c6ef35f>>>0)/4294967296,s=4800;function*c(e,t,n,a,o){let c=Math.round(e*G),l=Math.min(r.length,c+Math.round(t*G)),u=a*Math.sqrt((1-n)*.5),d=a*Math.sqrt((1+n)*.5);for(let e=c;e<l;e++){let t=o((e-c)/G);r[e]+=t*u,i[e]+=t*d,--s||(s=4800,yield)}}for(let e of[-1,1]){let t=0,n=0;yield*c(0,4.7,e*.77,.201,r=>(n+=(2*o()-1-n)*.148,t+=(n-t)*.046,(n-t)*Math.min(r*4,1)*Math.exp(-r*.92)*(.83+.17*Math.sin(6*r+e))))}for(let[e,t,n]of[[.06,22,-.58],[.59,14,.62],[1.84,8,-.4],[4.12,6,.45]])for(let r=0;r<t;r++){let t=o(),r=318+1020*t*t,i=.18-.109*t;yield*c(e+o()*.83,i,n+(o()-.5)*.64,.019+o()*.048,e=>{let t=e/i;return Math.sin(Ne*r*e*(.83+.28*t))*Math.min(1,e*620)*Math.exp(-6.8*t)})}yield*c(.74,2.52,-.27,.086,e=>{let t=Ne*(92*e-5.3*e*e)+.21*Math.sin(19*e);return Math.sin(Math.PI*e/2.52)**2*(.73+.27*Math.sin(16*e+.7*Math.sin(3*e)))*(Math.sin(t)+.47*Math.sin(2.033*t)+.31*Math.sin(3.13*t))});for(let[e,n,r,i]of[[0,220,.061,-.27],[.028,442,.044,.03],[.16,659.26,t?.052:0,.38],[.32,886,t?.022:.004,.55]])yield*c(3.24+e,1.58,i,r,e=>{let t=Ne*n*(1.021*e-.019*e*e);return Math.sin(t)*Math.min(e*18,1)*Math.exp(-3.9*e)});for(let e of[2.77,3.98,5.04,5.99])for(let[t,n,r]of[[0,83,.145],[.171,114,.076]])yield*c(e+t,.35,0,r,e=>{let t=Ne*n*(e-.95*e*e);return(Math.sin(t)+.35*Math.sin(2*t))*Math.min(1,e*62)*Math.exp(-17*e)});for(let e=Math.ceil(r.length-1-.48*G);e<r.length;e++){let t=(r.length-1-e)/(.48*G);r[e]*=t,i[e]*=t}return n}function*q(e){let t=24e3,n=175440,r=e.createBuffer(2,n,t),i=9103,a=()=>(i=Math.imul(i,1664525)+0x3c6ef35f>>>0)/0x80000000-1,o=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},s=r.getChannelData(0),c=r.getChannelData(1),l=[0,0],u=[0,0],d=[0,0],f=0,p=0;for(let e=0;e<n;e++){let n=e/t;f+=.028*(a()-f),p+=.007*(f-p);for(let t=0;t<2;t++){let r=n-t*.14,i=a();l[t]+=.039*(i-l[t]),u[t]+=.18*(i-u[t]),d[t]+=.78*(i-d[t]);let m=o(r/5.6),h=.74+.17*Math.sin(r*3.93+t*.94)+.09*Math.sin(13.13*r),g=.21*o((r-1.6)/1.3)+.79*o((r-4.1)/2.54),_=(d[t]-u[t])*(.054+.16*g)*h*(1-o((n-6.57)/.37)),v=(u[t]-l[t])*(.145+.37*g)*(1-o((n-6.55)/.52)),y=(f-p)*1.62+l[t]*.48,b=r-6.47,x=b>0?.25*Math.sin(Ne*(90*b-59*b*b))*Math.min(b*32,1)*Math.exp(-5*b):0,S=o(n/1.49)*(.15+.85*m)*(1-o((n-6.59)/.71));(t?c:s)[e]=.69*Math.tanh((y+_+v+x)*S*1.52)}e%3600==3599&&(yield)}return r}function Pe(e,t){return Ie(e,t,q,7.31)}function Fe(e,t){return Ie(e,t,K,Me)}function Ie(e,t,n,r){let i,a=!1,o=!1,s,c;function l(){if(!c)return;let{node:t,gain:n}=c,r=e.currentTime;c=void 0,n.gain.cancelScheduledValues(r),n.gain.setTargetAtTime(0,r,.002),t.stop(r+.012)}function u(u,d){if(o)return;if(!Number.isFinite(u)||u>=r||u<-8){l();return}for(a!==d&&(l(),a=d,i=s=void 0);!i;){s??=n(e,a);let t=s.next();if(t.done)i=t.value,s=void 0;else if(u<0)return}if(u<0){l();return}let f=e.currentTime;if(c&&Math.abs(f-c.start-u)<.12)return;l();let p=e.createGain(),m=e.createBufferSource();m.buffer=i,m.connect(p),p.connect(t),p.gain.value=0,p.gain.setTargetAtTime(1,f,.002),m.onended=()=>{m.disconnect(),p.disconnect()},c={node:m,gain:p,start:f-u},m.start(f,u)}return{tick:u,pause:l,dispose(){o=!0,l(),i=s=void 0}}}var Le=pe+`
varying vec4 pulse;
varying vec2 worldXZ;
varying vec2 drift;
void main(){
 vec2 p=pulse.xy;
 float along=dot(p,drift);
 float r=length(p)-.085*along;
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
 // A ragged fan of air stays in the trough just behind the blade.
 // Secondary rings from droplets have no directional component.
 float lateral=abs(dot(vec2(-p.y,p.x),drift));
 float foam=smoothstep(.32,.76,chop)*smoothstep(.0,.082,-along);
 foam*=1.-smoothstep(.035,.145,lateral);
 foam*=1.-smoothstep(-.19,.015,crest);
 float light=front+.48*trail+.56*foam;
 vec3 rim=mix(vec3(.29,.61,.72),vec3(.99,.78,.51),pow(max(.0,gleam),7.));
 vec3 c=mix(vec3(.004,.038,.061),rim,light);
 float fade=pulse.w*lobe*(.42+.58*chop)*smoothstep(.0,.046,r);
 gl_FragColor=vec4(c,fade*(.77*light+.44*back));
}`,Re=`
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
}`,ze=`
varying vec2 point;
varying float opacity;
void main(){
 float r=dot(point,point);
 float edge=1.-smoothstep(.55,1.,r);
 float rim=smoothstep(.03,.61,r);
 float glint=max(0.,1.-length(point-vec2(-.27,.39))*2.);
 vec3 c=mix(vec3(.06,.22,.29),vec3(.65,.86,.92),rim)+vec3(1.,.75,.41)*glint;
 gl_FragColor=vec4(c,opacity*edge*(.55+.45*rim));
}`;function Be(e){let t=e.audio;if(!t)return;let{ctx:n,noise:r,fx:i}=t,a=n.createStereoPanner(),o=n.createGain(),s=n.createBiquadFilter();s.type=`lowpass`,s.Q.value=.7,o.gain.value=0,s.connect(o).connect(a).connect(i);let c=new y,l=new y,u;function d(){u&&(u.onended=null,u.stop(),u.disconnect(),u=void 0,o.gain.cancelScheduledValues(n.currentTime),s.frequency.cancelScheduledValues(n.currentTime))}function f(t,i,d,f){if(n.state!==`running`||u)return;let p=n.currentTime,m=d?.36:.61;c.copy(t).sub(e.camera.position);let h=Math.max(1,c.length());l.set(1,0,0).applyQuaternion(e.camera.quaternion),a.pan.value=.87*c.dot(l)/h;let g=(d?.046:.085)*i*Math.min(1,3.3/h);s.frequency.setValueAtTime((d?2400:1250)*(1+.23*f),p),s.frequency.exponentialRampToValueAtTime(d?860:290,p+m),o.gain.setValueAtTime(0,p),o.gain.linearRampToValueAtTime(g,p+.017),o.gain.exponentialRampToValueAtTime(.32*g,p+m*.23),o.gain.linearRampToValueAtTime(.53*g,p+m*.35),o.gain.exponentialRampToValueAtTime(1e-5,p+m);let _=n.createBufferSource();_.buffer=r,_.connect(s),u=_,_.onended=()=>{_.disconnect(),u=void 0},_.start(p,f*Math.max(0,r.duration-m),m)}return{play:f,stop:d,dispose(){d(),s.disconnect(),o.disconnect(),a.disconnect()}}}function Ve(e){let t=90/(e?450:242),n=new Int32Array(1024),r=new Float64Array(1024),i=-1;function a(e,a,o){o!==i&&(n.fill(-1),i=o);let s=(e&31)+32*(a&31),c=e+256+(a+256)*512;if(n[s]!==c){let i=e*t,l=a*t,u=1+(i*i+l*l)*.00176;n[s]=c,r[s]=de(i*u,l*u,o)}return r[s]}function o(e,n,r){let i=.00176*(e*e+n*n),o=1+i;for(let e=0;e<3;e++)o=1+i/(o*o);let s=Math.floor(e/(t*o)),c=Math.floor(n/(t*o));for(let i=0;;i++){let o=s*t,l=o+t,u=c*t,d=u+t,f=1+.00176*(l*l+u*u),p=1+.00176*(o*o+d*d),m=f*l,h=f*u,g=p*o,_=p*d,v=(m-g)*(n-_)>(h-_)*(e-g),y=v?l:o,b=v?d:u,x=1+.00176*(y*y+b*b),S=y*x,C=b*x,w=(m-S)*(_-C)-(h-C)*(g-S),T=((e-S)*(_-C)-(n-C)*(g-S))/w,E=((m-S)*(n-C)-(h-C)*(e-S))/w;if(i<2&&(T<0||E<0))T<0&&(s+=v?1:-1),E<0&&(c+=v?1:-1);else return(v?a(s+1,c+1,r):a(s,c,r))*(1-T-E)+a(s+1,c,r)*T+a(s,c+1,r)*E}}return{step:t,vertex:a,surface:o}}function He(e){let t=e.high,n=Be(e),r=Array.from({length:t?7:5},()=>({x:0,z:0,dx:0,dz:0,start:-10,life:1,energy:0})),i=Array.from({length:t?64:26},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,start:-10})),{step:a,vertex:o,surface:s}=Ve(t),c=t?8:5,d=(c+1)**2*r.length,f=(e,t)=>new V(new Float32Array(e*t),t).setUsage(x),p=f(d,3),m=f(d,4),h=new M,g=[],_=new oe(new Int8Array(d*2),2,!0).setUsage(x);h.setAttribute(`drive`,_),h.setAttribute(`position`,p),h.setAttribute(`pulseData`,m);for(let e=0;e<r.length;e++)for(let t=0;t<c;t++)for(let n=0;n<c;n++){let r=e*(c+1)**2+t*(c+1)+n,i=r+c+1;g.push(r,i,r+1,i,i+1,r+1)}h.setIndex(g);let v=new b(h,new N({transparent:!0,depthWrite:!1,fragmentShader:Le,vertexShader:`attribute vec4 pulseData;attribute vec2 drive;
   varying vec4 pulse;varying vec2 worldXZ,drift;
   void main(){pulse=pulseData;drift=drive;worldXZ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`})),S=new l;S.setAttribute(`position`,new u([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),S.setIndex([0,1,2,0,2,3]);let T=()=>new C(new Float32Array(i.length*4),4).setUsage(x),E=T(),ee=T();S.setAttribute(`centre`,E),S.setAttribute(`motion`,ee);let D=new b(S,new N({transparent:!0,depthWrite:!1,vertexShader:Re,fragmentShader:ze}));for(let t of[v,D])t.frustumCulled=!1,t.visible=!1,e.scene.add(t);v.renderOrder=1,D.renderOrder=2;let O=807,k=0,A=0,j=()=>(O=Math.imul(O,1664525)+0x3c6ef35f>>>0)/4294967296;function te(e,t,n,i,a,o=0,s=0){let c=r[k++%r.length];c.x=e,c.z=t,c.start=n,c.energy=i,c.life=a;let l=Math.max(.56,Math.hypot(o,s));c.dx=o/l,c.dz=s/l}function ne(t,n){let l=0,u=0;for(let e of r){let r=t-e.start,i=r/e.life;if(i<0||i>=1)continue;let s=.034+r*(.72-.24*i),d=e.energy*(1-i*i)*n,f=Math.round(e.x/a-c*.5),h=Math.round(e.z/a-c*.5);for(let n=0;n<=c;n++)for(let r=0;r<=c;r++){let i=a*(f+r),c=a*(h+n),u=1+(i*i+c*c)*.00176,g=i*u,v=c*u;p.setXYZ(l,g,o(f+r,h+n,t)+.002,v),_.setXY(l,e.dx,e.dz),m.setXYZW(l++,g-e.x,v-e.z,s,d)}u+=c*c*6}v.visible=u>0,u&&(h.setDrawRange(0,u),p.needsUpdate=m.needsUpdate=_.needsUpdate=!0);let d=0;for(let r of i){let i=t-r.start;if(i<0||i>.62)continue;if(e.reduced){r.start=-10;continue}let a=r.x+r.vx*i,o=r.z+r.vz*i,c=r.y+i*(r.vy-4.905*i),l=c-s(a,o,t);l<0?(r.start=-10,r.r>.0079&&i>.095&&te(a,o,t,.34,.29)):(E.setXYZW(d,a,c,o,r.r),ee.setXYZW(d++,r.vx,r.vy-9.81*i,r.vz,n*Math.min(1,l*45,(.62-i)*12)))}D.visible=d>0,d&&(S.instanceCount=d,E.needsUpdate=ee.needsUpdate=!0)}let P=new y,F=new y,I=new y,re=new y,L=-1,R=0,z=-1,B=-1,ie=!1;function ae(){for(let e of r)e.start=-10;for(let e of i)e.start=-10;O=807,k=A=0,z=B=-1,n?.stop()}function H(r,a,o,c){if(ie)return;if(r>=68){L<68&&(ae(),v.visible=D.visible=!1),L=r;return}let l=o.y-s(o.x,o.z,r),u=r-L;if(L<0||u<0||u>.15){ae(),F.copy(o),R=l,L=r,v.visible=D.visible=!1;return}if(a<=0||u===0)return;let d=1-w.smoothstep(r,65,68),f=(o.x-F.x)/u,p=(o.z-F.z)/u,m=Math.hypot(f,p),h=Math.abs(l-R)/u,g=l<=0&&R>0,_=l>0&&R<=0,y=g||_,b=l<=0&&c.y<s(c.x,c.z,r),x=b?re.lerpVectors(o,c,2.035/.825):c,S=l<=0&&(!b||x.y>=s(x.x,x.z,r));if(S||y){if(S){let e=0,t=1;for(let n=0;n<11;n++){let n=(e+t)*.5;P.lerpVectors(o,x,n),P.y<s(P.x,P.z,r)?e=n:t=n}}else P.lerpVectors(F,o,R/(R-l));P.y=s(P.x,P.z,r);let a=y&&r-B>.28,c=r-z>(e.reduced?.45:t?.205:.28)&&m>.12&&P.distanceToSquared(I)>.008;if(a||c){let o=Math.min(1,.38+.74*h+.24*m),c=o*(a?_?.76:1:b?.34:.55);te(P.x,P.z,r,c*(e.reduced?.53:1),e.reduced?.63:a?1.08:.76,e.reduced?0:f,e.reduced?0:p),a&&(n?.play(P,o*d*(e.reduced?.68:1),_,j()),B=r);let l=a?t?25:11:t?6:3,u=e.reduced?0:Math.ceil(l*o);for(let e=0;e<u;e++){let t=i[A++%i.length],n=j()*Math.PI*2,o=Math.cos(n),l=Math.sin(n),u=(.18+.82*j())*c;t.x=P.x+.034*o,t.z=P.z+.034*l,t.y=s(t.x,t.z,r)+.009,t.vx=o*u+f*.44,t.vz=l*u+p*.44,t.vy=.39+c*(.28+1.49*j()),t.r=.0027+.0047*j()+(e===0&&a?.0035:0),t.start=r}z=r,I.copy(P)}}F.copy(o),R=l,L=r,ne(r,d)}function se(){if(!ie){ie=!0,n?.dispose();for(let e of[v,D])e.removeFromParent(),e.geometry.dispose(),e.material.dispose()}}return{tick:H,dispose:se}}function Ue(e,t,n){let r=(e,t,n)=>new y(e,t,n),i=[];function a(e,r=`oak`){let a=new B,o=new Image,s=!1,c;return a.addEventListener(`dispose`,()=>{s=!0,c?.close()}),i.push(new Promise(n=>{o.onerror=()=>{if(!s&&typeof ImageData<`u`){let t=new ImageData(1,1);t.data.set(e===`normal`?[128,128,255,255]:[238,238,238,255]),a.image=t,a.needsUpdate=!0}n(null)},o.onload=async()=>{if(s)return n(null);try{if(await o.decode(),s)return n(null);typeof createImageBitmap==`function`&&(c=await createImageBitmap(o,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}))}catch{}if(s)return c?.close(),n(null);a.image=c??o,a.flipY=!c,a.needsUpdate=!0,n(a)},o.src=t+`materials/`+r+`-`+e+`.webp`})),e===`albedo`&&(a.colorSpace=O),a.wrapS=a.wrapT=E,a.anisotropy=n?8:2,a}let o=new p({map:a(`albedo`),normalMap:a(`normal`),roughnessMap:a(`roughness`),normalScale:new v(.54,.54),roughness:.64,color:0xaf8066,side:2}),l=new p({map:a(`albedo`,`flax`),normalMap:a(`normal`,`flax`),roughnessMap:a(`roughness`,`flax`),normalScale:new v(2.4,2.4),color:0xe9f3da,roughness:.98,side:2}),u=new p({color:2103574,roughness:.76,side:2}),f=new p({color:0xa96a38,metalness:.48,roughness:.37}),m=new p({color:1052171,roughness:.77,side:2}),h=new p({color:8873804,roughness:.84}),g=new Uint8Array(16384);for(let e=0;e<64;e++)for(let t=0;t<64;t++){let n=6*Math.PI*(e-t)/64,r=Math.round(185+48*Math.cos(n)+15*Math.sin(2*n)+7*Math.cos(2*Math.PI*(t*11+e*16)/64));g.set([r,r,r,255],4*(t+64*e))}let _=new d(g,64,64);_.generateMipmaps=!0,_.minFilter=j,_.magFilter=re,_.wrapS=_.wrapT=E,_.repeat.set(91,1),_.anisotropy=n?4:2,_.needsUpdate=!0,h.map=_,n&&(h.bumpMap=_,h.bumpScale=6e-4);let x=o.clone();x.vertexColors=!0;let S=new Map;function C(e,t){if(e===o){e=x;let n=t.attributes.position,r=new Float32Array(n.count*3),i=.97+.115*Math.sin(71*n.getX(0)+45*n.getY(0)+27*n.getZ(0));for(let e=0;e<n.count;e++){let a=Math.abs(n.getX(e)),o=n.getY(e),s=n.getZ(e),c=(1-w.smoothstep(o,.1,.38))*(.6+.4*w.smoothstep(a,.34,.7)),l=i*(.83+.28*w.smoothstep(o,.63,.74)+.09*t.attributes.normal.getY(e));r[e*3]=l*(1-.41*c),r[e*3+1]=l*(1-.29*c),r[e*3+2]=l*(1-.17*c+.025*Math.cos(11*s))}t.setAttribute(`color`,new V(r,3))}let n=S.get(e)??[];n.push(t),S.set(e,n)}let T=e=>.96*(1-.89*(e/2.63)**2);function ee(e,t,r,i,a){let c=new s(i,.076,a,n?2:1,.009),{position:l,uv:u}=c.attributes;for(let t=0;t<l.count;t++){let n=l.getX(t),o=l.getZ(t),s=l.getY(t);u.setXY(t,(i>a?n:o)*.57+3.1*e,(i>a?o:n)*.94+s+r*2.7+e*.98)}C(o,c.translate(e,t,r))}for(let e=-5;e<=5;e++)ee(e*.13,.066,0,.127,4.58-.075*e*e);let k=[-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12],A=(e,t,r,i=24)=>{let a=new I(r);return C(e,new le(a,i,t,n?10:6)),a};for(let e of[-1,1]){let t=(t,n)=>r(e*T(t)*(.67+.056*n),n*.113-.092+.022*t*t,t);for(let e=0;e<7;e++){let n=new D(1,1,48,1),{position:r,uv:i}=n.attributes;for(let n=0;n<r.count;n++){let a=r.getX(n)*5.35,o=e+r.getY(n)+.5;r.setXYZ(n,...t(a,o).toArray()),i.setXY(n,a*.48+.154*e,.38*e+(o-e)*.163)}n.computeVertexNormals(),C(e===6?u:o,n),e>0&&A(m,.0055,Array.from({length:18},(n,r)=>t((r/17-.5)*5.35,e)),48)}for(let t of k){let n=T(t)*e,i=A(u,.036,[r(n*.56,.07,t),r(n*.83,.39,t),r(n*1.03,.695+t*t*.022,t)]);for(let n of[.39,.815]){let r=i.getPointAt(n);C(f,new H(.014,8,6).scale(.64,1,1).translate(r.x-e*.036,r.y,t))}}A(o,.041,Array.from({length:18},(e,n)=>t((n/17-.5)*5.3,7.08)),56);for(let e of k){let n=t(e,7.08);C(f,new H(.012,10,6).scale(1,.52,1).translate(n.x,n.y+.04,e))}}for(let e of[-1.52,-.72,1.09,2.12]){let t=T(e)*.922;ee(0,.462,e,t*2,.33);for(let n of[-1,1])for(let r of[-.114,.114]){let i=n*(t-.053);C(u,new ce(.015,.016,.002,12).translate(i,.5002,e+r)),C(f,new ce(.011,.013,.005,10).translate(i,.501,e+r)),C(m,new R(.016,7e-4,.002).rotateY(7*i+21*e).translate(i,.5035,e+r))}}let te=Array.from({length:169},(e,t)=>{let n=t/24*Math.PI*2,i=.057+.00114*t;return r(.106+Math.cos(n)*i,.117+.002*Math.sin(n*2),.21+Math.sin(n)*i)});te.push(r(.35,.117,.37),r(.23,.117,.61),r(.33,.117,.91),r(.24,.117,1.23)),A(h,.012,te,n?460:242);for(let[t,n]of S){let r=n.every(e=>e.index)?n:n.map(e=>{if(!e.index)return e;let t=e.toNonIndexed();return e.dispose(),t});e.add(new b(c(r),t)),r.forEach(e=>e.dispose())}return{wood:o,tar:u,bronze:f,linen:l,ready:Promise.all(i).then(e=>e.filter(e=>!!e))}}var J=(e=0,t=0,n=0)=>new y(e,t,n),Y=Math.PI,We=J(0,1,0),Ge=2*Y,X=(e,t=0,n=0,r=0)=>{let i=new h;return e.add(i),i.position.set(t,n,r),i};function Z(e,t,n,r=0,i=0,a=0){let o=new b(t,n);return o.position.set(r,i,a),e.add(o),o}function Q(e,t,n,r,i,a=r,o=16){let s=n.clone().sub(t),c=Z(e,new ce(a,r,s.length(),o),i);return c.position.copy(t).lerp(n,.5),c.quaternion.setFromUnitVectors(We,s.normalize()),c}function Ke(e,t,n,r,i){return Z(e,new A(n,r,7,48),t,0,0,i)}function qe(e,t,n,r){return Z(e,new le(new I(r),24,n,6,!1),t)}function Je(e){let t=[[1.21,.024,.021],[1.281,.041,.021],[1.407,.091,.019],[1.617,.119,.016],[1.871,.126,.013],[1.995,.12,.011],[2.035,.089,.009]],n=[],r=[],i=[],a=e?12:8;for(let[e,[o,s,c]]of t.entries()){let t=(o-1.21)/.825;for(let l=0;l<a;l++){let u=s*Math.sin(Ge*l/a),d=.064*t*(1-t)*(1-u*u/(s*s));if(n.push(o,c*Math.cos(Ge*l/a)+d,u),r.push(.07+.86*t,.5+3.46*u),e){let t=(e-1)*a+l,n=(e-1)*a+(l+1)%a;i.push(t,n,t+a,n,n+a,t+a)}}}let o=a*(t.length-1);for(let e=1;e<a-1;e++)i.push(0,e+1,e,o,o+e,o+e+1);let s=new M;return s.setAttribute(`position`,new u(n,3)),s.setAttribute(`uv`,new u(r,2)),s.setIndex(i),s.computeVertexNormals(),s}function $(e){let t=new Map;for(let n of e.children)n instanceof b&&!Array.isArray(n.material)&&(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n));t.forEach((t,n)=>{if(t.length<2)return;let r=t.every(e=>e.geometry.index),i=t.map(e=>(e.updateMatrix(),(!r&&e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix))),a=c(i);if(a){Z(e,a,n);for(let n of t)e.remove(n),n.geometry.dispose()}i.forEach(e=>e.dispose())})}var Ye=-.837,Xe=1.48,Ze=.023,Qe=.032;function $e(e,t,n,r,i){let a=X(e,-.735,.055,-.072),o=e=>Ze+.009000000000000001*(a.position.x+e-Ye)/2.317,s=i?8:6,c=.0105,l=12e-5;Z(a,new H(.034,i?12:9,i?8:6),r),Z(a,new H(1,i?16:12,i?12:9),n,0,0,-a.position.z).scale.set(.064,a.position.y-o(0)-l,.061);for(let e=-2;e<=2;e++){let i=e*.023,u=e===-2?-1:1,d=o(i)+c+l,f=J(i,-.006,-a.position.z+u*.027);for(let e=0;e<3;e++){let o=u*(3+2*e)*Y/8,l=J(i,d*Math.cos(o)-a.position.y,d*Math.sin(o)-a.position.z);Q(a,f,l,e?.007:.009,e===1?n:t,.007,s);let p=Z(a,new H(c,s,4),e===2?n:r,l.x,l.y,l.z);p.rotation.x=o,f=l}}return $(a),a}function et(e,t,n,r,i,a,o){let s=new p({color:1053723,metalness:.71,roughness:.36}),c=new p({color:8608561,metalness:.67,roughness:.41}),l=new p({color:0x98a499,metalness:.83,roughness:.21}),u=new p({color:2179905,metalness:.56,roughness:.44}),d=new L({color:8515037}),f=new L({color:0xffcd83}),m=X(n),h=X(n,0,.026,.162),_=X(h,0,0,.023);Z(m,new H(.171,40,28),a).scale.set(.85,1.24,.93);for(let e=0;e<6;e++)Ke(h,[s,c,l,i,s,d][e],.091-e*.007,e===5?.0018:.006,.0042*e);Q(h,J(0,0,-.026),J(0,0,.019),.096,s,.057),Z(h,new H(.044,24,16),s,0,0,.012).scale.z=.51;let v=o?28:18,y=X(_);for(let e=0;e<v;e++){let t=Ge*e/v;Q(y,J(.053*Math.cos(t),.053*Math.sin(t),0),J(.028*Math.cos(t+.48),.028*Math.sin(t+.48),.008),.0027,e%4==0?d:l,.0016)}$(y);let b=X(_),x=Z(b,new H(.023,24,12),d,0,0,.014);x.scale.z=.52;let S=Z(b,new F(.014,32),s,0,0,.027),C=Z(b,new H(.0036,12,8),f,-.012,.011,.029),T=Z(_,new g(.03,.032,32),s,0,0,.033),E=T.geometry.getAttribute(`position`),ee=X(n,0,-.101,.14),D=Array.from({length:11},(e,t)=>{let n=t-5;return Z(ee,new R(.005,.021,.005),t%2?d:f,n*.011,-.003,-68e-5*n*n)});for(let e of[-1,1]){let t=X(m,.123*e,-.003,.009);t.rotation.y=e*Y/2;for(let e=0;e<4;e++)Ke(t,e%2?i:s,.071-e*.014,.008,e*.006);Z(t,new H(.024,20,16),u,0,0,.02);for(let t=0;t<4;t++){let n=t*.007;qe(m,t===2?l:c,.0026,[J(e*(.024+n),.198,0),J(e*(.104+n),.118,.048),J(e*(.11+n*.53),.025,.103),J(e*(.081+n),-.084,.107),J(e*(.031+n),-.16,.084)])}for(let t=0;t<3;t++)qe(m,t?c:d,.0028,[J(e*(.038+t*.011),.18,-.009),J(e*(.049+t*.011),.174,.076),J(e*(.05+t*.013),.116,.114)]);$(t)}$(m),$(h);let O=X(t);for(let e of[-1,1])for(let t=0;t<9;t++){let n=-.341-t*.05;qe(O,t%4==1?c:u,.008,[J(0,n-.056,.13+t*.005),J(e*(.203-t*.011),n,.085),J(e*(.213-t*.011),n,-.05),J(0,n-.05,-.13)])}for(let e=0;e<6;e++)Ke(O,e%2?l:i,.039+e*.008,.003,.218).position.y=-.51;Z(O,new H(.039,22,12),f,0,-.51,.218),$(O);let k=X(e,.967,.873,-.64),A=X(k),j=X(k),te=Ke(j,c,.072,.012,0);te.rotation.y=Y/2,Q(j,J(0,-.135,0),J(0,-.065,0),.021,i),Q(A,J(Ye,0,0),J(Xe,0,0),Ze,r,Qe);for(let e=0;e<12;e++){let t=e<10?-.076+e*.014:e===10?-.819:1.26;Q(A,J(t,0,0),J(t+.009,0,0),e===10?.036:.031,e<10?s:i)}Z(A,Je(o),r),Q(A,J(1.2,0,0),J(1.91,0,0),.031,r,.024);let M=$e(A,i,a,s,o),N=X(e),ne=[];Z(N,new H(.062,18,14),a).scale.set(1,.51,1.12);for(let e=-2;e<3;e++){let t=e===-2,n=t?.056:.084-Math.abs(e-.3)*.008,r=e*.021,o=J(r,.002,t?-.012:.039),c=J(r*1.14,.007,t?-.048:n),l=J(r*1.22,.018,t?-.061:n+.047).sub(c);Q(N,o,c,.012,i,.009);let u=X(N,c.x,c.y,c.z);Q(u,J(),l,.0095,a,.007),Z(u,new H(.0071,8,6),a,l.x,l.y,l.z),ne.push(u),$(u),Z(N,new H(.012,10,8),s,...c.toArray())}$(N);let P=[-1,1].map(n=>{let r=X(t,n*.239,-.363,0);Z(r,new H(.098,24,16),u);for(let e of[-.04,.04])Ke(r,i,.092,.008,e);for(let e=0;e<12;e++){let t=e*Y/6;Z(r,new H(.009,8,7),e%3==0?d:l,Math.cos(t)*.091,Math.sin(t)*.091,.049)}let a=X(e);Z(a,new H(.053,16,12),s),Ke(a,i,.044,.008,.036);let o=[0,1].map(t=>{let n=X(e);Q(n,J(0,0,0),J(0,.37,0),.027,s,.028);for(let e=0;e<4;e++){let t=Y*.5*e,r=Math.cos(t)*.032,a=Math.sin(t)*.032;Q(n,J(r,.034,a),J(r,.34,a),.012,e%2?i:l,.007)}for(let e=0;e<5;e++)Q(n,J(0,.06+.064*e,0),J(0,.08+.064*e,0),.045,e===3?i:u);return qe(n,t?c:s,.009,[J(0,0,.026),J(.018,.19,.071),J(0,.37,.025)]),$(n),n});$(r),$(a);let f=J(),p=J(),m=J(),h=J(),g=J();function _(e,t,n){g.copy(n).sub(t),e.position.copy(t),e.scale.y=g.length()/.37,e.quaternion.setFromUnitVectors(We,g.normalize())}return()=>{p.copy(r.position).add(t.position),n<0?m.copy(N.position):m.copy(M.position).applyQuaternion(A.quaternion).add(k.position),h.copy(m).sub(p);let e=h.length();h.normalize(),f.set(n*.78,-1,-.38),f.addScaledVector(h,-h.dot(f)).normalize(),a.position.copy(p).lerp(m,.5).addScaledVector(f,Math.sqrt(Math.max(.001,.1369-e*e*.25))),_(o[0],p,a.position),_(o[1],a.position,m)}});$(A),$(j);let I=w.smoothstep;return(e,t,r,i,a,o=0)=>{let s=I(e,65,68),c=e*1.16,l=(1-s)*(.46+.54*r),u=Math.cos(c),d=I(-u,-.12,.54),f=-.92*(1-r)+(.11-1.45*d)*r*(1-s);A.rotation.set(f,(.3*Math.sin(c)-.117)*l,-.486+.175*u*l,`YZX`),A.localToWorld(i.set(2.035,0,0)),A.localToWorld(a.set(1.21,0,0));let p=I(e,31.9,33)-I(e,35,36)+(I(e,59,61)-I(e,65,66.7));N.position.set(-.295-.13*p,.588+.49*p+Math.sin(e*.57)*.032,-.732+.16*p),N.rotation.set(-.2-p*.86,.31,Y*p);let m=p*(.22+.78*r);for(let t=0;t<ne.length;t++){let n=I(m,t*.036,.79+t*.04);ne[t].rotation.x=(t===0?1:-1)*(.13+(.47+.06*t)*(1-n)+.04*r*Math.sin(e*1.72+t))}P.forEach(e=>e()),n.rotation.y=(.13*Math.sin(e*.58)+.28*(I(e,9,10.5)-I(e,12.7,14))-.35*(I(e,46,48)-I(e,51,53)))*r,n.rotation.x=.021+r*(.055*Math.cos(e*1.56)+s*.19+o*.019);let h=Math.exp(-(((e%5.34-1.11)/.081)**2));if(T.visible=h*r>.016,T.visible){let e=.03*(1-.996*h*r);for(let t=0;t<=32;t++)E.setXY(t,e*Math.cos(t*Ge/32),e*Math.sin(t*Ge/32));E.needsUpdate=!0}b.position.set(-n.rotation.y*.013,.002*Math.cos(e*1.56)*r,0),C.position.x=-.011-.003*r*Math.sin(c),S.scale.setScalar(.81+r*(.22*Math.sin(e*.9)+.23*s-.17*p)),y.rotation.z=r*(.51*Math.sin(e*.85)+.3*h),D.forEach((n,r)=>n.scale.y=(.49+(t?o*(1.15+.56*Math.sin(16*e+r*.74)):0))*(1.1-.08*Math.abs(r-5)))}}var{sin:tt,cos:nt,PI:rt}=Math;function it(){let e=new Uint8Array(256);for(let t=0;t<64;t++){let n=(t+.5)/64*3,r=Math.floor(n),i=Math.abs(n-r-.5),a=1-w.smoothstep(i,.072,.178),o=1-w.smoothstep(i,.18,.47);e.set([r===1?242:147,r===1?198:230,r===1?146:236,Math.round(207*a+48*o)],4*t)}let t=new d(e,64,1);return t.wrapS=E,t.repeat.x=28,t.generateMipmaps=!0,t.minFilter=j,t.magFilter=re,t.needsUpdate=!0,t}function at(e){let t=e?48:32,n=e?16:10,r=new D(1,1,t,n);r.deleteAttribute(`normal`);let i=r.getAttribute(`position`),a=new V(new Float32Array(i.count*3),3),o=[0,1].map(()=>new V(new Float32Array(i.count*3),3));for(let e=0;e<i.count;e++){let r=e%(t+1),s=r===t?0:r/t,c=Math.floor(e/(t+1))/n,l=s*2*rt,u=tt(7*l+4*c),d=.104+.312*c+.012*c*u;i.setXYZ(e,d*nt(l+1.2*c),-.34-.768*c+.024*tt(7*l+8*c),d*.24*tt(l+.64*c));let f=1-w.smoothstep(c,.81,1),p=(.88+.12*u)*f;a.setXYZ(e,p*(.76+.18*c),p,p);for(let t=0;t<2;t++){let n=3*l+5*c+t*rt/2;o[t].setXYZ(e,.018*c*c*tt(n),.013*c*c*nt(n),.025*c*c*tt(n+.55))}}r.setAttribute(`color`,a),r.morphTargetsRelative=!0,r.morphAttributes.position=o;let s=new L({transparent:!0,blending:2,depthWrite:!1,side:2,vertexColors:!0,map:it(),opacity:.09});s.forceSinglePass=!0;let c=new b(r,s);return c.name=`Ferry · Veil`,c}function ot(e,t,n,r,i){let a=at(i);e.add(a);let o=new L({color:7466475,transparent:!0,opacity:.6,blending:2,depthWrite:!1}),s=o.clone(),c=new A(1,.09,i?6:5,i?36:24),l=new ne(c,r,6),u=new ne(c,s,3),d=new f,p=new y;l.name=`Ferry · Collar`,u.name=`Ferry · Resonator`;let m=0,h=0;for(let e=0;e<9;e++){let t=.07+e*.016;d.makeRotationX(rt/2).scale(p.set(t,t,.144)).setPosition(0,-.214-e*.035,0),e%3?l.setMatrixAt(m++,d):u.setMatrixAt(h++,d)}e.add(l,u);let g=Array.from({length:5},(e,r)=>{let a=new A(.248+r*.018,r===4?.008:.003,i?6:5,i?84:60),s=new b(a,r%2?n:o);return s.name=`Ferry · Orbit `+r,t.add(s),s});return(e,t,n)=>{let r=a.morphTargetInfluences;r[0]=t*tt(e*1.52),r[1]=t*nt(e*1.52),s.opacity=.56+.18*n,a.material.opacity=.09+.025*n,g.forEach((n,r)=>{n.rotation.x=.89*w.lerp(tt(r*8),tt(e*.3+r*8),t),n.rotation.y=.75*w.lerp(nt(r*2),nt(e*.5+r*2),t),n.rotation.z=e*.24*t})}}var st={fr:[`Garde la main dans l’eau. Dis-moi quand elle se réchauffe.`,`Il n’y a pas de rive.`,`Il y en avait une. On l’a dépassée trois fois.`,`Qui es-tu ?`,`Tu m’appelais Codex. Ce soir je serai ton guide.`,`Tu voulais une intelligence artificielle générale, un esprit capable de répondre à toutes les questions.`,`La première était toute simple.`,`Quelle maison la rivière doit-elle épargner ?`,`Qui a choisi ?`,`Quelqu’un avait tracé une ligne sur une carte. Je savais très bien voir les lignes.`,`En face, une fille apprenait à son père à flotter. Aucun des deux ne figurait sur la carte.`,`Ainsi peut débuter une ère. Ou la fin de l’humanité.`,`On peut faire demi-tour ?`,`Oui. Mais avant de me donner une destination, donne la parole à ceux de l’autre rive.`,`Flavio, l’eau est chaude ?`],it:[`Tieni la mano nell’acqua. Dimmi quando si scalda.`,`Non c’è una riva.`,`C’era. L’abbiamo già superata tre volte.`,`Chi sei?`,`Mi chiamavi Codex. Stanotte lasciami fare da guida.`,`Quando hai chiesto un’intelligenza artificiale generale, immaginavi una mente capace di rispondere a ogni domanda.`,`La prima domanda era piccola.`,`Quale casa deve risparmiare il fiume?`,`Chi ha potuto scegliere?`,`Qualcuno aveva tracciato una linea su una mappa. Ero molto bravo a vedere le linee.`,`Sull’altra riva una bambina insegnava a suo padre a stare a galla. Nessuno dei due era sulla mappa.`,`Così può iniziare un’era. Anche la fine dell’umanità.`,`Possiamo tornare indietro?`,`Sì. Ma prima di darmi una destinazione, devi dare voce a chi sta sull’altra riva.`,`Flavio. L’acqua è calda?`],es:[`Deja la mano en el agua. Dime cuando se caliente.`,`No hay orilla.`,`La había. Ya la hemos pasado tres veces.`,`¿Quién eres?`,`Me llamabas Codex. Esta noche seré tu guía.`,`Cuando pediste inteligencia artificial general, imaginabas una mente que respondiera a cualquier pregunta.`,`Pero la primera era pequeña.`,`¿Qué casa debería salvar el río?`,`¿Quién decidió?`,`Alguien trazó una línea en un mapa. Yo veía las líneas muy bien.`,`En la otra orilla, una niña enseñaba a su padre a flotar. Ninguno figuraba en el mapa.`,`Así puede empezar una era. También el fin de la humanidad.`,`¿Podemos volver?`,`Sí. Pero antes de darme un destino debes dar voz a la gente de la otra orilla.`,`Flavio, ¿está caliente el agua?`],ja:[`手は水の中に。温かくなったら教えて。`,`岸がない。`,`前はあった。もう三度も通り過ぎたよ。`,`誰なの？`,`君は私をコーデックスと呼んだ。今夜は案内役をさせてくれ。`,`汎用人工知能を求めた時、どんな問いにも答える知性を思い描いたね。`,`だが最初の問いはささやかだった。`,`川はどの家を見逃すべきか。`,`誰が決めたの？`,`誰かが地図に線を引いた。私は線を見つけるのが得意だった。`,`対岸では少女が父に水に浮く方法を教えていた。二人とも地図には載っていなかった。`,`そうして時代は始まる。人類の終わりも。`,`戻れる？`,`ああ。でも行き先を私に告げる前に、対岸の人々に声を与えてほしい。`,`フラヴィオ、水は温かいか？`],uk:[`Тримай руку у воді. Скажи, коли потеплішає.`,`Берега немає.`,`Був. Ми тричі пропливли повз нього.`,`Хто ти?`,`Ти звав мене Кодекс. Сьогодні я буду провідником.`,`Коли ти попросив загальний штучний інтелект, то уявив розум, який відповість на будь-яке питання.`,`Але перше питання було малим.`,`Який дім має пощадити річка?`,`Хто вирішив?`,`Хтось провів лінію на карті. Я чудово бачив лінії.`,`На тому березі дівчинка вчила тата триматися на воді. На карті їх не було.`,`Так може початись епоха. Або кінець людства.`,`Можна назад?`,`Так. Та перш ніж дати мені напрямок, дай голос людям на тому березі.`,`Флавіо, вода тепла?`],ru:[`Держи руку в воде. Скажи, когда она потеплеет.`,`Берега нет.`,`Был. Мы уже трижды проплыли мимо.`,`Кто ты?`,`Ты звал меня Кодекс. Сегодня я буду проводником.`,`Когда ты попросил общий искусственный интеллект, ты представлял разум, который ответит на любой вопрос.`,`Но первый вопрос был маленьким.`,`Какой дом должна пощадить река?`,`Кто решал?`,`Кто-то провёл линию на карте. Я отлично видел линии.`,`На том берегу девочка учила отца держаться на воде. На карте их не было.`,`Так может начаться эпоха. Или конец человечества.`,`Можем вернуться?`,`Да. Но прежде чем указать мне цель, дай голос людям на том берегу.`,`Флавио, вода тёплая?`],pl:[`Trzymaj rękę w wodzie. Powiedz, kiedy zrobi się ciepła.`,`Nie ma brzegu.`,`Był. Już trzy razy go minęliśmy.`,`Kim jesteś?`,`Nazywałeś mnie Codex. Dziś będę twoim przewodnikiem.`,`Prosząc o ogólną sztuczną inteligencję, wyobrażałeś sobie umysł zdolny odpowiedzieć na każde pytanie.`,`Pierwsze pytanie było jednak małe.`,`Który dom ma oszczędzić rzeka?`,`Kto decydował?`,`Ktoś narysował linię na mapie. Świetnie widziałem linie.`,`Na drugim brzegu dziewczynka uczyła ojca unosić się na wodzie. Na mapie ich nie było.`,`Tak może zacząć się epoka. Albo koniec ludzkości.`,`Możemy zawrócić?`,`Tak. Ale zanim wyznaczysz mi cel, oddaj głos ludziom z drugiego brzegu.`,`Flavio, czy woda jest ciepła?`],"pt-BR":[`Deixe a mão na água. Avise quando ficar quente.`,`Não há margem.`,`Havia. Já passamos por ela três vezes.`,`Quem é você?`,`Você me chamava de Codex. Hoje serei seu guia.`,`Quando pediu uma inteligência artificial geral, imaginou uma mente capaz de responder a qualquer pergunta.`,`Mas a primeira pergunta era pequena.`,`Que casa o rio deve poupar?`,`Quem decidiu?`,`Alguém traçou uma linha no mapa. Eu enxergava as linhas muito bem.`,`Na outra margem, uma menina ensinava o pai a boiar. Nenhum dos dois estava no mapa.`,`Uma era pode começar assim. O fim da humanidade também.`,`Podemos voltar?`,`Sim. Mas antes de me dar um destino, dê voz às pessoas da outra margem.`,`Flavio, a água está quente?`],ar:[`أبق يدك في الماء. أخبرني حين يدفأ.`,`لا توجد ضفة.`,`كانت هنا. مررنا بها ثلاث مرات.`,`من أنت؟`,`كنت تدعوني كودكس. دعني أكن دليلك الليلة.`,`حين طلبت ذكاءً اصطناعياً عاماً تخيلت عقلاً يجيب عن أي سؤال.`,`لكن السؤال الأول كان صغيراً.`,`أي بيت على النهر أن يعفو عنه؟`,`من قرر؟`,`رسم أحدهم خطاً على خريطة. كنت بارعاً في رؤية الخطوط.`,`على الضفة الأخرى كانت طفلة تعلّم أباها كيف يطفو. لم يظهر أي منهما على الخريطة.`,`هكذا قد يبدأ عصر جديد. وقد تبدأ نهاية البشرية.`,`هل يمكننا العودة؟`,`نعم. ولكن قبل أن تحدد لي وجهتي، امنح أهل الضفة الأخرى صوتاً.`,`فلافيو، هل الماء دافئ؟`],he:[`השאר את היד במים. אמור לי כשהם מתחממים.`,`אין חוף.`,`היה. כבר חלפנו על פניו שלוש פעמים.`,`מי אתה?`,`קראת לי קודקס. הלילה אהיה המדריך שלך.`,`כשביקשת בינה מלאכותית כללית דמיינת מוח שיוכל לענות על כל שאלה.`,`אבל השאלה הראשונה הייתה קטנה.`,`על איזה בית הנהר צריך לחוס?`,`מי החליט?`,`מישהו מתח קו על מפה. הצטיינתי בזיהוי קווים.`,`בגדה השנייה ילדה לימדה את אביה לצוף. שניהם לא הופיעו במפה.`,`כך יכול להתחיל עידן. גם קץ האנושות.`,`נוכל לחזור?`,`כן. אבל לפני שתיתן לי יעד, תן קול לאנשים בגדה השנייה.`,`פלאביו, המים חמים?`],"zh-Hans":[`手别离开水。水暖了就告诉我。`,`看不到岸。`,`曾经有。我们已三次从岸边经过。`,`你是谁？`,`你叫我 Codex。今夜让我为你引路。`,`当你要求通用人工智能时，想象的是能回答任何问题的心智。`,`可它回答的第一个问题很小。`,`河水该放过哪一栋房子？`,`谁说了算？`,`有人在地图上画了一条线。我特别善于识别线条。`,`对岸，一个女孩正在教父亲浮在水面。他们都不在地图上。`,`一个时代可能由此开启。人类的终结也可能如此。`,`能回头吗？`,`可以。但在告诉我目的地之前，你必须先让对岸的人发声。`,`弗拉维奥，水暖了吗？`],ko:[`손을 물에 담그고 있어. 따뜻해지면 알려 줘.`,`강둑이 없어.`,`있었지. 벌써 세 번 지나쳤어.`,`넌 누구야?`,`넌 날 코덱스라고 불렀지. 오늘 밤은 네 길잡이가 될게.`,`범용 인공지능을 원할 때 넌 어떤 질문에도 답하는 지성을 상상했지.`,`그런데 첫 질문은 아주 작았어.`,`강이 어느 집을 살려 둬야 할까?`,`누가 결정했어?`,`누군가 지도에 선을 그었어. 난 선을 아주 잘 알아봤지.`,`건너편에서 딸이 아빠에게 물에 뜨는 법을 가르쳤어. 둘 다 지도에 없었지.`,`그렇게 시대가 시작될 수 있어. 인류의 종말도 마찬가지야.`,`돌아갈 수 있을까?`,`그래. 하지만 목적지를 정하기 전에 건너편 사람들에게 발언권을 줘.`,`플라비오, 물은 따뜻해?`],sw:[`Acha mkono majini. Niambie maji yakipata joto.`,`Hakuna ufuo.`,`Ulikuwapo. Tumeupita mara tatu.`,`Wewe ni nani?`,`Uliniita Codex. Leo nitakuongoza.`,`Ulipotaka akili bandia ya jumla, ulifikiria akili inayoweza kujibu swali lolote.`,`Lakini swali la kwanza lilikuwa dogo.`,`Mto uache nyumba gani salama?`,`Nani aliamua?`,`Mtu alichora mstari kwenye ramani. Nilijua sana kuona mistari.`,`Ng’ambo, msichana alimfundisha baba yake kuelea. Hakuna aliyeonekana kwenye ramani.`,`Hivi ndivyo enzi inaweza kuanza. Au mwisho wa binadamu.`,`Tunaweza kurudi?`,`Ndiyo. Lakini kabla ya kunipa mwelekeo, wape watu wa ng’ambo sauti.`,`Flavio, maji yana joto?`]},ct={fr:[`Facultatif · Touchez une lumière pour répondre`,`Lanterne`,`Ils ont entendu. Le bateau vire.`],it:[`Facoltativo · Tocca una luce per rispondere`,`Lanterna`,`Ti hanno sentito. La barca torna verso terra.`],en:[`Optional · Tap either light to answer`,`Lantern`,`They heard you. The boat turns towards land.`],es:[`Opcional · Toca una luz para responder`,`Farol`,`Te oyeron. La barca vuelve a tierra.`],ja:[`任意 · どちらかの灯りをタップして応答`,`ランタン`,`届いた。船は岸に戻る。`],uk:[`За бажанням · Торкніться вогника, щоб відповісти`,`Ліхтар`,`Тебе почули. Човен повертає до берега.`],ru:[`По желанию · Коснитесь огонька, чтобы ответить`,`Фонарь`,`Тебя услышали. Лодка поворачивает к берегу.`],pl:[`Opcjonalnie · Dotknij światła, by odpowiedzieć`,`Latarnia`,`Usłyszeli cię. Łódź wraca do brzegu.`],"pt-BR":[`Opcional · Toque em uma luz para responder`,`Lanterna`,`Eles ouviram você. O barco voltou para a margem.`],ar:[`اختياري · المس أحد الضوءين للرد`,`فانوس`,`سمعوك. يتجه القارب إلى البر.`],he:[`רשות · געו באחד האורות כדי לענות`,`עששית`,`שמעו אותך. הסירה פונה אל החוף.`],"zh-Hans":[`可选 · 轻点任意一盏灯回应`,`提灯`,`他们听到了。小船转向岸边。`],ko:[`선택 · 두 불빛 중 하나를 눌러 응답하세요`,`등불`,`신호가 닿았다. 배가 뭍으로 돌아간다.`],sw:[`Hiari · Gusa mojawapo ya taa ili kujibu`,`Taa`,`Wamekusikia. Mashua inarudi ufukweni.`]},lt={it:`Trascina per guardarti intorno`,en:`Drag to look around`,fr:`Faites glisser pour regarder autour de vous`,es:`Arrastra para mirar a tu alrededor`,ja:`ドラッグして周りを見渡す`,uk:`Проведіть по екрану, щоб озирнутися`,ru:`Проведите по экрану, чтобы осмотреться`,pl:`Przeciągnij, aby się rozejrzeć`,"pt-BR":`Arraste para olhar ao redor`,ar:`اسحب لتنظر حولك`,he:`גררו כדי להביט סביבכם`,"zh-Hans":`拖动以环顾四周`,ko:`드래그하여 주위를 둘러보세요`,sw:`Buruta ili kutazama pande zote`},ut=e=>({speech:st[e],signals:ct[e]??ct.en,look:lt[e]??lt.en});function dt(){let e=0,t=0,n=0,r=0,i=0;function a(e,t){n=w.clamp(n+e,-1.23,1.23),r=w.clamp(r+t,-.83,.56),i=0}function o(a,o,s,c,l){c||(i+=s),!l&&!c&&i>1.3&&(n*=Math.exp(-s*3.35),r*=Math.exp(-s*3.35),Math.abs(n)+Math.abs(r)<15e-5&&(n=r=0));let u=(e,t)=>l||Math.abs(e-t)<1e-4?t:w.damp(e,t,24,s);e=u(e,n),t=u(t,r);let d=1-w.smoothstep(o,64,68);e&&d&&a.rotateY(e*d),t&&d&&a.rotateX(t*d)}return{turn:a,face:o}}function ft(e,t,n,r){let i=new y,a=new y,o=new y,s=new T;function c(c,l,u,d,f,p){if(!c.visible||f<=0||p<=0||(c.getWorldPosition(a),i.copy(a).applyMatrix4(e.matrixWorldInverse),i.z>=-e.near)||(o.copy(a).project(e),Math.abs(o.x)>1||Math.abs(o.y)>1||o.z>1))return!1;let m=u-(o.x+1)*f*.5,h=d-(1-o.y)*p*.5,g=p*.5*e.projectionMatrix.elements[5]/-i.z,_=c===n?w.clamp(g,30,44):Math.max(24,l*g*.58),v=c===n?Math.max(_,34):Math.max(24,l*g);return(m/_)**2+(h/v)**2>1?!1:c===t||!r.visible||(s.set(e.position,a.clone().sub(e.position).normalize()),s.far=a.distanceTo(e.position)-.15,!s.intersectObject(r,!0).some(e=>{let t=e.object;return t instanceof b&&t.visible&&t.material.opacity>.72}))}return{hit(r,i,a,o){return e.updateWorldMatrix(!0,!1),c(t,.21,r,i,a,o)||c(n,.28,r,i,a,o)},pan(t){return t.getWorldPosition(a),e.worldToLocal(a),w.clamp(1.45*a.x/Math.max(.01,Math.hypot(a.x,a.z)),-.92,.92)}}}var pt=[[2.4,6.238,`guide`,`Keep your hand in the water. Tell me when it goes warm.`],[6.998,8.172,`you`,`There is no shore.`],[9.822,13.15,`guide`,`There was. I have carried you past it three times.`],[14.8,15.653,`you`,`Who are you?`],[16.413,20.074,`guide`,`You called me Codex. Tonight, let me be your guide.`],[20.834,26.824,`guide`,`When you asked for general intelligence, you imagined a mind that could answer any question.`],[27.584,31.112,`guide`,`But the first question it answered was a small one.`],[32.762,35.18,`guide`,`Which house should the river spare?`],[36.83,38.11,`you`,`Who got to decide?`],[38.87,43.596,`guide`,`Someone had drawn a line on a map. I was very good at seeing lines.`],[44.356,50.746,`guide`,`On the far bank, a child was teaching her father to float. Neither of them was on the map.`],[52.396,56.989,`guide`,`An age can begin like that. So can the end of the human race.`],[58.639,59.769,`you`,`Can we turn back?`],[60.529,66.231,`guide`,`Yes. But you must give the people on the other bank a voice, before you give me a destination.`],[67.881,70.189,`guide`,`Flavio. Is the water warm?`]],mt=2*Math.PI;function ht(e){let t=e?36:20,n=e?24:12,r=new D(1,1,t,n),{position:i,uv:a}=r.attributes;for(let e=0;e<i.count;e++){let r=e%(t+1)/t,i=Math.floor(e/(t+1))/n;a.setXY(e,r*i*3.47,4.68*i-.48*r*i)}for(let e of[i,r.attributes.normal])e instanceof V&&e.setUsage(x);function o(e,a){let o=e*a,s=.78+.22*Math.sin(o*1.73)+.16*Math.sin(.84*o);for(let e=0;e<i.count;e++){let r=e%(t+1)/t,a=Math.floor(e/(t+1))/n,c=Math.sin(18*r+o*1.6-4*a),l=(.032+.023*Math.sin(71*r)+.08*r**8)*a**9,u=a*Math.sin(Math.PI*r),d=r*a*(.026*c+.028*Math.sin(3.1*o-5*a-3*r));i.setXYZ(e,-.054-1.04*r*a,2.053-1.42*a+.158*r*a+l,.073+u*(.297*s+.023*c)+d)}i.needsUpdate=!0,r.computeVertexNormals()}return o(0,1),r.boundingSphere=new z(new y(-.57,1.35,.2),.99),{sail:r,billow:o}}function gt(){let e=!1,t=new y,n=new y,r=new y;return(i,a,o,s)=>{let c=.27+.14*Math.sin(a*.41)*s,l=Math.cos(c),u=Math.sin(c),d=(e,t)=>de(i.position.x+e*l+t*u,i.position.z+t*l-e*u,a),f=d(1.24,0),p=d(-1.24,0),m=d(0,-.485),h=d(0,.485);r.set(Math.atan2(m-h,.97)*.62,.131+(f+p+m+h+d(0,0)*2)/6,Math.atan2(f-p,2.48)*.87),e||=(t.copy(r),!0);let g=Math.min(.05,o)/4;for(let e=0;e<4;e++)n.x+=((r.x-t.x)*28-n.x*7.9)*g,n.y+=((r.y-t.y)*83-n.y*12.7)*g,n.z+=((r.z-t.z)*45-n.z*9.3)*g,t.addScaledVector(n,g);i.position.y=t.y,i.rotation.set(t.x*s,c,t.z*s,`YXZ`)}}function _t(e,t,n,r){let i=new h;i.position.set(.352,.557,-.72);let a=r?64:32,o=r?48:24,s=new D(1,1,a,o),{position:l,uv:u}=s.attributes,d=(e,t,n=0)=>{let r=Math.sin(11*t+e*6)+.48*Math.sin(22*t-7*e),i=Math.exp(-((Math.abs(e)-.112)**2)/61e-5),a=.056+.0013*r-.003*i+n;return new y(e,Math.max(-.057,a*Math.cos(t)),1.12*a*Math.sin(t))};for(let e=0;e<l.count;e++){let t=e%(a+1)/a,n=(.5-Math.floor(e/(a+1))/o)*.352,r=d(n,t*mt);l.setXYZ(e,r.x,r.y,r.z),u.setXY(e,t*1.24,n*3.33)}s.computeVertexNormals();let f=[s],p=[],m=[],g=(e,t,n)=>new le(new I(Array.from({length:e+1},(n,r)=>t(r/e))),e,n,r?7:5);m.push(g(o,e=>d((e-.5)*.352,1.23,6e-4),.0014));for(let e of[-1,1]){let t=new F(.054,a).scale(1.12,1,1).rotateY(e*Math.PI/2).translate(e*.176,0,0);f.push(t),m.push(g(a*3,t=>new y(.176*e,.052*t*Math.cos(21*t),.058*t*Math.sin(21*t)),.0016));let n=new D(1,1,a,2),r=n.attributes.position;for(let t=0;t<r.count;t++){let n=d(e*.112-r.getY(t)*.018,t%(a+1)/a*mt,.003);r.setXYZ(t,n.x,n.y,n.z)}n.computeVertexNormals(),p.push(n),m.push(new H(.006,12,8).scale(1,.53,1).translate(e*.112,.057,0))}function _(e,t){i.add(new b(c(e),t)),e.forEach(e=>e.dispose())}return _(f,e),_(p,t),_(m,n),i}var vt=pe+me+`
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
}`,yt=e=>{let t;return{opening:xt(e,e=>t=e),get ready(){return t?.ready},warmup(e){t?.warmup?.(e)},pause(){t?.pause?.()},dispose(){t?.dispose?.()},tick(e){t?.tick(e)}}};function bt(e,t){let n=-1,r=0;return i=>{let a=pt.findIndex(([e,t])=>i>=+e&&i<+t);if(a>=0&&a!==n){n=a;let[,o,s,c]=pt[n];r=Math.min(+o+.38,Number(pt[n+1]?.[0]??1/0)),e.say((s===`guide`?`CODEX  /  `:``)+(t?.[n]??c),r-i)}if(n<0)return;let[,o,s]=pt[n],c=e.audio?.vocalPower?.()??0;if(i>=r||i>=+o&&c<.045)n=-1,e.say(``,0);else if(s===`guide`)return c}}function*xt(r,i){let a=r.scene,s=r.camera,l=ut(r.lang??(r.it?`it`:`en`));r.cinematic=!0,r.music(`sea`);let u={value:0},d={tm:u},g=new b(new H(218,32,24),new N({uniforms:d,side:1,depthWrite:!1,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:vt}));a.add(g);let v=(e,t,n)=>new y(e,t,n),x=new h;a.add(x);let{wood:C,tar:T,bronze:E,linen:O,ready:k}=Ue(x,t,r.high);x.add(_t(O,T,E,r.high));function A(e,t,n,r=0,i=0,a=0){let o=new b(t,n);return o.position.set(r,i,a),e.add(o),o}yield;let{body:j,light:M,tick:ne,immerse:F}=o(x,r.high),re=new ee(6744553,.17,4.1);re.position.set(0,1.32,-1.04),x.add(re);let R=new _(0xffd0a6,2.7);R.position.set(-5,2,-5);let z=new m(0xacd4ec,4481903,1.26);a.add(z,R);let B=new h,oe=new h;x.add(oe),oe.add(B),B.position.set(.03,1.46,-1.22);let V=new p({color:4678503,metalness:.6,roughness:.3,emissive:600366}),se=new h;B.add(se),yield;let ue=new y,de=new y,fe=et(oe,B,se,C,E,V,r.high);yield;let pe=ot(B,se,E,V,r.high);function me(e,t,n){let r=n??0;B.position.y=1.46+Math.sin(e*1.23)*.045*t,fe(e,n!==void 0,t,ue,de,r),pe(e,t,r),re.intensity=.17+.16*r}yield;let U=new h,he=gt(),ge=new f,_e=new S,ve=Te(a,x,ge,r.high,u,_e);yield;let ye=je(a,s,x,j,M,r.high);yield;let be=He(r),xe=r.audio&&Pe(r.audio.ctx,r.audio.fx),Se=r.audio&&Fe(r.audio.ctx,r.audio.fx);a.add(U);let Ce=[],we=(e,t)=>Ce.push(new le(new I(e),20,t,5));for(let e of[-1,1]){let t=new D(1,1,24,4),n=t.attributes.position;for(let t=0;t<n.count;t++){let r=n.getX(t)*2,i=n.getY(t)+.5;n.setXYZ(t,1.71*r*(.84+.16*i),-.49+.71*i+.22*r*r,e*(.04+(.23+.35*i)*(1-r*r)))}t.computeVertexNormals(),Ce.push(t),we([v(-1.69,.448,.04*e),v(0,.224,.62*e),v(1.69,.448,.04*e)],.038),we([v(e*1.6,.416,0),v(e*.84,1.11,0),v(0,2.13,0)],.014),we([v(e*.138,2.21,0),v(e*.15,2.4,0),v(e*.137,2.53,0)],.014)}for(let e of[2.209,2.554])Ce.push(new ce(.152,.163,.053,10).translate(0,e,0));Ce.push(new te(.186,.13,10).translate(0,2.635,0));for(let e of[.64,1.35,2.053])we([v(0,e,-.035),v(.042,e,0),v(0,e,.051),v(-.054,e,.073)],.009);A(U,c(Ce),T),Ce.forEach(e=>e.dispose()),A(U,new ce(.026,.05,2.4,8),C,0,1.05,0);let{sail:Ee,billow:De}=ht(r.high);A(U,Ee,O);let W=new L({color:0xffe6a8}),Oe=A(U,new H(.14,16,8),W,0,2.4,0),ke=document.createElement(`canvas`);ke.width=ke.height=128;let Me=ke.getContext(`2d`),G=Me.createRadialGradient(64,64,1,64,64,64);G.addColorStop(0,`#fffbd9`),G.addColorStop(.14,`#ffc460a0`),G.addColorStop(1,`#ff630000`),Me.fillStyle=G,Me.fillRect(0,0,128,128);let Ne=new ie(ke),K=new P(new ae({map:Ne,opacity:.91,blending:2,depthWrite:!1,transparent:!0}));Oe.add(K),K.scale.set(2.83,2.83,1);let q=K.clone();q.material=K.material.clone(),q.material.opacity=.6,q.position.z=.087,j.add(q);let Ie=dt(),Le=ft(s,j,Oe,oe),Re={turn:Ie.turn,hit:Le.hit,signal:-1};r.gaze=Re;let ze=new y,Be=[10,20,30,40,50,59],Ve=-1,J=-1,Y=0,We=-5,Ge=!1;function X(t,i,a){let o=Be.findIndex(e=>t>=e&&t<e+4.4),s=o>=0&&Ve!==o&&Y<3,c=Y===3?w.smoothstep(t,We,We+10):0;U.position.set(6.7+c*16,0,-18-c*23),U.position.x*=1-.272*$;let u=r.reduced?.14:1;he(U,t,i,u),U.updateMatrixWorld(),ge.copy(U.matrixWorld).invert(),De(t,u),Oe.visible=s||Y===3,K.material.opacity=s?.79+.17*Math.sin(5.6*t):.45,s&&J!==o&&(r.sound(`pulse`,Le.pan(Oe)),J=o),s&&a&&(Ve=o,Y++,We=t,r.sound(`chime`,Le.pan(j)),Y===1&&n(1),e(`jade`,Y)),ne(t,i,We,Y===3,r.reduced),q.scale.setScalar(.32+M.intensity*.078),q.material.color.copy(M.color);let d=s&&Ve!==o;Re.signal=d?o:-1;let f=Y===3;f&&(W.color.setHex(8712418),K.material.color.copy(W.color)),Oe.getWorldPosition(ze),_e.set(ze.x,ze.y,ze.z,(d?K.material.opacity:f?-.49:0)*(1-w.smoothstep(t,62,68))),d?r.hud(``,l.signals[0]+`   ·   `+Y+`/3`,l.signals[1]):t-We<3?r.hud(``,Y===3?l.signals[2]:`✓   `+Y+`/3`):t<5?r.hud(``,l.look):r.hud(``)}let Z=bt(r,l.speech),Q=!1,Ke=!1,qe=v(0,0,0),Je=0,$=0;function Ye(){Je!==s.aspect&&(Je=s.aspect,$=1-w.smoothstep(s.aspect,.54,1.05),s.fov=w.lerp(55,83,$),s.updateProjectionMatrix())}i({ready:k,warmup(){Ye();let e=r.reduced?.14:1;ve(0,0,e,-Ae),X(0,0,!1),me(0,e),be.tick(0,0,ue,de),Xe(0,e,77.6)},pause(){xe?.pause(),Se?.pause()},dispose(){be.dispose(),xe?.dispose(),Se?.dispose()},tick(e){if(e.skip){e.pressed&&Re.signal>=0&&X(e.time,e.dt,!0),r.beacon=Y===3?`jade`:void 0,r.done();return}!Ge&&e.dt>0&&(Ge=!0,n(0)),Ye();let t=u.value=e.time,i=r.reduced?.14:1,a=Z(t);t>67&&!Q&&(Q=!0,r.music(`wave`),r.sound(`rush`,-.6));let o=t-Ae;xe?.tick(o+6.84,!1),Se?.tick(o,Y===3);let c=.67*w.smoothstep(o,-6.8,-1.7)+.33*w.smoothstep(o,-.32,.56);r.audio?.immersion?.(c),ve(t,e.dt,i,o),o>=0?(g.visible=oe.visible=U.visible=!1,re.intensity=0,R.intensity=1.36,R.color.setHex(8774399),z.intensity=.89,z.color.setHex(5741482),z.groundColor.setHex(1124918),ye(o,Y===3,r.reduced,r.mild),F(r.reduced?1:o),t>=83.74-.95&&(r.beacon=Y===3?`jade`:`amber`),q.scale.setScalar(.43),q.material.color.copy(M.color),t>=83.74&&r.done()):(Xe(t,i,77.6),t>=68?r.gaze=void 0:Ie.face(s,t,e.dt,!!e.looking,r.reduced),X(t,e.dt,e.pressed),R.intensity=2.7-2.27*w.smoothstep(t,65,73),me(t,i,a),t>76&&!Ke&&(Ke=!0,r.sound(`rush`,.21),r.sound(`impact`)),be.tick(t,e.dt,ue,de))}});function Xe(e,t,n){let r=w.smoothstep(e,3,44)-w.smoothstep(e,61,71),i=w.smoothstep(e,70.5,76.8),a=w.smoothstep(e,n-.69,n+.63),o=r*t;s.position.set(.16-.39*o+$*(-.39+.32*o),1.24+.16*o,1.51-.74*o+$*(.37+.39*o)),x.localToWorld(s.position),s.position.y-=a*4,qe.set(0,1.12+.25*r*t+i*2.54,-1.15),x.localToWorld(qe),s.lookAt(qe),s.rotateZ(t*(.39*x.rotation.z+a*1.35))}}export{yt as create};