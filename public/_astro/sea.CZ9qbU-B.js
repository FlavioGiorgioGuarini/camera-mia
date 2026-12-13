import{n as e,t}from"./sea-slope.5AunJWyR.js";import{$t as n,Dt as r,Et as i,I as a,It as o,Jt as s,L as c,N as l,O as u,Qt as d,Rt as f,S as p,Tt as m,Vt as h,Yt as g,Zt as _,_ as v,at as y,c as b,f as x,ft as S,h as C,in as w,j as T,l as E,ln as ee,nn as D,ot as O,p as te,rt as k,s as A,st as j,u as M,un as N,v as P,w as ne}from"./three.module.DTF4SPtf.js";import{a as F}from"./run.DDU-DXHv.js";import{t as I}from"./lantern.BLuiB5Y-.js";import{t as re}from"./RoundedBoxGeometry.C_xUUunj.js";import{t as L}from"./BufferGeometryUtils.CVh1svvi.js";import{k as ie}from"./_...lang_.astro_astro_type_script_index_0_lang.nSj1r52i.js";var R=[[.26,.36,.25,.12],[-.34,.53,.151,1.48],[.5,.87,.084,2.4],[.12,1.27,.054,.4],[-1.53,.61,.039,4.15],[1.68,-1.69,.019,3.54],[1.71,3.05,.014,5.51],[-3.13,3.48,.008,.7]].map(([e,t,n,r])=>({x:e,z:t,a:n,p:r,f:Math.sqrt(9.81*Math.hypot(e,t))*.78}));function z(e,t,n){let r=0;for(let i of R)r+=i.a*Math.sin(e*i.x+t*i.z+i.p+n*i.f);return r}function ae(){let e=new N,t=new N,n=new N,r=!0;return(i,a,o,s)=>{let c=Math.sin(a*.21)*.087*s,l=Math.cos(c),u=-Math.sin(c),d=(e,t)=>z(e*l-t*u,e*u+t*l,a),f=d(0,-2.36),p=d(0,2.36),m=d(-.54,-1.31),h=d(.54,-1.31),g=d(-.54,1.31),_=d(.54,1.31),v=d(-.84,0),y=d(.84,0),b=(f+p+m+h+g+_+v+y+2*d(0,0))*.1,x=Math.atan((f-p+(m+h-g-_)*.56)/7.65),S=Math.atan((h-m+_-g+y-v)/3.84);n.set(x*.86,b,S*.88),r&&=(e.copy(n),!1);let C=o/4;for(let r=0;r<4;r++)t.x+=((n.x-e.x)*38-9.2*t.x)*C,t.y+=((n.y-e.y)*48-10.4*t.y)*C,t.z+=((n.z-e.z)*29-7.5*t.z)*C,e.addScaledVector(t,C);i.rotation.set(e.x*s,c,e.z*s,`YXZ`),i.position.y=.045+e.y*(.72+.28*s)}}var B=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`,oe=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`,V=e=>e.toFixed(7),se=R.map(({x:e,z:t,a:n,p:r,f:i})=>`
 wave(vec2(${V(e)},${V(t)}),${V(n)},${V(r)}+${V(i)}*tm,p,h,d);`).join(``),H=B+`
uniform float tm,wall;
float sq(float a){return a*a;}
float powerUp(){return smoothstep(65.,72.7,tm);}
float centre(float x){return wall+.93*sin(.27*x+.41*tm)+.4*sin(.61*x-tm)-.0024*x*x;}
float ridge(float x){return powerUp()*(15.1+1.01*sin(.39*x+tm*.56)+.65*sin(.84*x+.38*tm)+1.2*n(vec2(x*.49,tm*.62))+.32*n(vec2(2.78*x,tm*1.6)));}
`,ce=H+`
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
 ${se}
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
}`,le=H+oe+e+`
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
uniform float immersion;
uniform mat4 toSkiff;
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
}`,ue=H+`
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
}`,de=`
varying float alpha;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(.71,.91,.93,alpha*(1.-smoothstep(.005,1.,r))*.29);
}`,fe=H+`
varying vec3 particle;
void main(){
 float layer=step(.5,position.z);
 float h=position.y*10.;
 float x=position.x+h*.24;
 vec3 p=vec3(x,ridge(position.x)+h*.76,centre(x)+mix(.51,5.25,layer));
 particle=vec3(position.x,h,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,pe=H+`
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
}`,U=B+`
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
}`;function me(e){let t=e?450:242,n=t+1,r=90/t,i=new Float32Array(n*n*3),a=e?new Uint32Array(6*t*t):new Uint16Array(6*t*t);for(let e=0,o=0;e<n;e++)for(let s=0;s<n;s++){let c=e*n+s,l=c+n;i[c*3]=s*r-45,i[c*3+2]=e*r-45,s!==t&&e!==t&&(a[o++]=c,a[o++]=l,a[o++]=c+1,a[o++]=l,a[o++]=l+1,a[o++]=c+1)}let o=new E;return o.setAttribute(`position`,new b(i,3)),o.setIndex(new b(a,1)),o.boundingSphere=new s(new N,45*Math.SQRT2),o}function he(e,n,i,a,o){let s={value:-120},c={value:new y},l={value:0},u={value:0},d={value:1},f={...t(!a),tm:o,veil:d,wall:s,toKeel:c,toSkiff:{value:i},immersion:l,pixels:u},p=new O(me(a),new h({uniforms:f,side:2,vertexShader:ce,fragmentShader:le}));p.frustumCulled=!1,e.add(p);let g=new E,_=new Float32Array((a?17200:5900)*3),v=68,x=()=>(v=Math.imul(v,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<_.length;e+=3)_[e]=(x()-.5)*54,_[e+1]=x(),_[e+2]=x();g.setAttribute(`position`,new b(_,3));let S=new r(g,new h({uniforms:f,transparent:!0,depthWrite:!1,vertexShader:ue,fragmentShader:de}));S.frustumCulled=!1,e.add(S);let C=new T;for(let e=0;e<2;e++){let t=new m(108,1,a?488:242,2);t.translate(0,0,e);let n=new O(t,new h({vertexShader:fe,fragmentShader:pe,uniforms:f,side:2,transparent:!0,depthWrite:!1,forceSinglePass:!0}));n.frustumCulled=!1,n.renderOrder=3+e,C.add(n)}e.add(C),S.renderOrder=5;let w=new O(new m(2,2),new h({uniforms:f,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:U}));e.add(w),w.renderOrder=100,w.frustumCulled=!1;let ee=ae();return(e,t,r,i=-1)=>{if(d.value=1-k.smoothstep(i,.06,1.14),p.visible=i<0,w.visible=e>76.31&&d.value>0,!p.visible){S.visible=C.visible=!1;return}let a=l.value=k.smoothstep(e,76.8,77.57);s.value=Math.max(-120,-65+Math.max(0,e-67)*5.91),u.value=innerHeight*.076,S.visible=e>69&&a<1,C.visible=e>68&&a<1,ee(n,e,t,r),n.updateMatrixWorld(),c.value.copy(n.matrixWorld).invert()}}var ge=B+`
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
}`;function _e(e,t){let n=e?2230:955,r=new c,i=new m(2,2);r.setIndex(i.index),r.setAttribute(`position`,i.getAttribute(`position`));let o=new Float32Array(n*4),s=new Float32Array(n*3),l=254,u=()=>(l=Math.imul(l,1664525)+0x3c6ef35f>>>0)/4294967296;for(let t=0;t<n;t++){let n=t%5<2,r=t<(e?130:65),i=u()<.46,a=u()<.5?-1:1,c=u(),l=n?a*(i?.34+u()*.32:.38+u()*1.04):u()*13-6.5,d=n?-6.5+c*5.52:-7+c*7,f=n?i?1.39+u()*1.43:-2.2+u()*3.43:u()*10-6,p=n?.003+.023*u()**3:.002+.005*u()**2;o.set(r?[u()-.5,u()*4.18,u()-.5,.002+.009*u()**3]:[l,d,f,p],t*4),s.set([u()*6.28,n?.55+u()*.48:.04+u()*.081,r?2:+!!n],t*3)}r.setAttribute(`initial`,new a(o,4)),r.setAttribute(`drift`,new a(s,3)),r.instanceCount=n;let d=new h({depthWrite:!1,transparent:!0,uniforms:t,vertexShader:`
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
   }`}),f=new O(r,d);return f.renderOrder=10,f.frustumCulled=!1,f}var ve=k.smoothstep,ye=(e,t,n)=>new N(e,t,n);function be(e,t){let n=F(),r=new T;r.name=`The watcher`;let i=e?114:61;for(let t=0;t<i;t++){let r=t*2.39996,a=t<i*.58,o=a?.32+.27*Math.sin(r*7)**2:.77+1.62*Math.sin(1.71*t)**2,s=a?2.45:.47*Math.cos(t),c=Array.from({length:13},(e,n)=>{let i=n/12,a=r+s*i+.29*Math.sin(i*6.28+t),c=.134+o*i;return ye(Math.cos(a)*c+.42*i*i,Math.sin(a)*c*(.78+.22*Math.sin(r*4))-.27*i*i,-.08-.14*Math.sin(6*i+r)-.45*i-.58*i*Math.sin(t*5))}),l=a?.033+.022*Math.sin(r*4)**2:.012+.05*Math.sin(t*4)**2;n.add(c,e?42:25,e?7:5,e=>l*(1-.94*e**3),t%5?463387:1582892,.085)}let a=new O(n.build(),new h({uniforms:{time:t},vertexColors:!0,vertexShader:`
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
   }`})),o=new O(new g(.226,40,28),new h({uniforms:{time:t},vertexShader:`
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
   }`}));return o.scale.z=.82,r.add(a,o),r}var xe=77.14;function Se(e,t,n,r,i,a){let o=new T;o.name=`Undertow`;let s={value:0},c={value:new C},l={time:s,tint:c,source:{value:r.position}},u=new O(new g(80,24,16),new h({uniforms:l,depthWrite:!1,side:1,vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:ge}));u.renderOrder=-5;let d=new m(1,1,16,56),f=d.attributes.position;for(let e=0;e<f.count;e++){let t=f.getX(e)*2,n=f.getY(e)*5.35;f.setXYZ(e,.652*t*(1-.89*(n/2.63)**2),-.09-.14*(1-Math.abs(t))+.022*n*n,n)}d.computeVertexNormals();let p=new O(d,new S({color:1644824,side:2})),_=be(a,s),v=new O(new m(2,2),new h({transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{time:s},vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform float time;
   void main(){gl_FragColor=vec4(.002,.011,.018,smoothstep(5.78,6.53,time));}`}));v.frustumCulled=!1,v.renderOrder=105;let y=_e(a,l);o.add(u,y,_,v),o.visible=!1,n.add(p),p.visible=!1,e.add(o);let b=new N,x=new C(5636069),w=new C(0xff913b);return(e,a,l,d)=>{o.visible||(o.visible=!0,p.visible=!0,o.add(r),r.name=`Drifting lantern`);let f=k.clamp(e,0,6.599999999999994),m=+!l,h=1-ve(t.aspect,.54,1.15);s.value=f;let g=1-Math.exp(-1.36*f);t.position.set(-.04-.33*Math.sin(.82*f)*m,-1.56-1.6*g-.264*f,2.13+.447*f);let v=.69+.193*m*ve(f,.23,2.51)-.23*m*ve(f,2.5,4.42);b.copy(t.position),b.y+=Math.tan(v),--b.z,t.lookAt(b),t.rotateZ(m*(-.38*Math.exp(-f*1.25)+.097*Math.sin(1.33*f))),t.fov=58+h*22+m*9*Math.exp(-1.4*f),t.updateProjectionMatrix(),u.position.copy(t.position),n.rotation.set(.16+.11*Math.cos(f*1.83),.69+.17*f,2.34+.78*ve(f,.21,2.61)+.09*Math.sin(f*2.1)),n.position.set(.56*f-.82,.27+.074*Math.cos(3.2*f),.41-.34*f);let y=f-.45*(1-Math.exp(-f/.45));r.position.set((.245*f-1.02+.103*Math.cos(f*2.2))*(1-.29*h),-.28-.98*y,.52+.704*f),r.rotation.set(.48+.26*Math.cos(f*1.73),.39+.92*f,.43*Math.cos(f*1.26)-.88*Math.sin(f*1.77),`ZXY`),c.value.copy(a?x:w),i.color.copy(c.value),i.intensity=.086+.08*Math.exp(-(((f-3.54)*3)**2));let S=ve(f,3.8,5.75);_.visible=!d&&f>=2.7,_.position.set(-6.3+6.28*ve(f,2.7,5.14),-1.56-1.91*S,1.02+2.18*S),_.rotation.set(.695,.07*Math.cos(f),-.72+.38*f)}}var Ce=6.55,W=12e3,G=Math.PI*2;function*we(e,t){let n=e.createBuffer(2,Math.ceil(W*Ce),W),r=n.getChannelData(0),i=n.getChannelData(1),a=12617,o=()=>(a=Math.imul(a,1664525)+0x3c6ef35f>>>0)/4294967296,s=4800;function*c(e,t,n,a,o){let c=Math.round(e*W),l=Math.min(r.length,c+Math.round(t*W)),u=a*Math.sqrt((1-n)*.5),d=a*Math.sqrt((1+n)*.5);for(let e=c;e<l;e++){let t=o((e-c)/W);r[e]+=t*u,i[e]+=t*d,--s||(s=4800,yield)}}for(let e of[-1,1]){let t=0,n=0;yield*c(0,4.7,e*.77,.201,r=>(n+=(2*o()-1-n)*.148,t+=(n-t)*.046,(n-t)*Math.min(r*4,1)*Math.exp(-r*.92)*(.83+.17*Math.sin(6*r+e))))}for(let[e,t,n]of[[.06,22,-.58],[.59,14,.62],[1.84,8,-.4],[4.12,6,.45]])for(let r=0;r<t;r++){let t=o(),r=318+1020*t*t,i=.18-.109*t;yield*c(e+o()*.83,i,n+(o()-.5)*.64,.019+o()*.048,e=>{let t=e/i;return Math.sin(G*r*e*(.83+.28*t))*Math.min(1,e*620)*Math.exp(-6.8*t)})}yield*c(.74,2.52,-.27,.086,e=>{let t=G*(92*e-5.3*e*e)+.21*Math.sin(19*e);return Math.sin(Math.PI*e/2.52)**2*(.73+.27*Math.sin(16*e+.7*Math.sin(3*e)))*(Math.sin(t)+.47*Math.sin(2.033*t)+.31*Math.sin(3.13*t))});for(let[e,n,r,i]of[[0,220,.061,-.27],[.028,442,.044,.03],[.16,659.26,t?.052:0,.38],[.32,886,t?.022:.004,.55]])yield*c(3.24+e,1.58,i,r,e=>{let t=G*n*(1.021*e-.019*e*e);return Math.sin(t)*Math.min(e*18,1)*Math.exp(-3.9*e)});for(let e of[2.77,3.98,5.04,5.99])for(let[t,n,r]of[[0,83,.145],[.171,114,.076]])yield*c(e+t,.35,0,r,e=>{let t=G*n*(e-.95*e*e);return(Math.sin(t)+.35*Math.sin(2*t))*Math.min(1,e*62)*Math.exp(-17*e)});for(let e=Math.ceil(r.length-1-.48*W);e<r.length;e++){let t=(r.length-1-e)/(.48*W);r[e]*=t,i[e]*=t}return n}function*Te(e){let t=24e3,n=175440,r=e.createBuffer(2,n,t),i=9103,a=()=>(i=Math.imul(i,1664525)+0x3c6ef35f>>>0)/0x80000000-1,o=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},s=r.getChannelData(0),c=r.getChannelData(1),l=[0,0],u=[0,0],d=[0,0],f=0,p=0;for(let e=0;e<n;e++){let n=e/t;f+=.028*(a()-f),p+=.007*(f-p);for(let t=0;t<2;t++){let r=n-t*.14,i=a();l[t]+=.039*(i-l[t]),u[t]+=.18*(i-u[t]),d[t]+=.78*(i-d[t]);let m=o(r/5.6),h=.74+.17*Math.sin(r*3.93+t*.94)+.09*Math.sin(13.13*r),g=.21*o((r-1.6)/1.3)+.79*o((r-4.1)/2.54),_=(d[t]-u[t])*(.054+.16*g)*h*(1-o((n-6.57)/.37)),v=(u[t]-l[t])*(.145+.37*g)*(1-o((n-6.55)/.52)),y=(f-p)*1.62+l[t]*.48,b=r-6.47,x=b>0?.25*Math.sin(G*(90*b-59*b*b))*Math.min(b*32,1)*Math.exp(-5*b):0,S=o(n/1.49)*(.15+.85*m)*(1-o((n-6.59)/.71));(t?c:s)[e]=.69*Math.tanh((y+_+v+x)*S*1.52)}e%3600==3599&&(yield)}return r}function Ee(e,t){return Oe(e,t,Te,7.31)}function De(e,t){return Oe(e,t,we,Ce)}function Oe(e,t,n,r){let i,a=!1,o=!1,s,c;function l(){if(!c)return;let{node:t,gain:n}=c,r=e.currentTime;c=void 0,n.gain.cancelScheduledValues(r),n.gain.setTargetAtTime(0,r,.002),t.stop(r+.012)}function u(u,d){if(o)return;if(!Number.isFinite(u)||u>=r||u<-8){l();return}for(a!==d&&(l(),a=d,i=s=void 0);!i;){s??=n(e,a);let t=s.next();if(t.done)i=t.value,s=void 0;else if(u<0)return}if(u<0){l();return}let f=e.currentTime;if(c&&Math.abs(f-c.start-u)<.12)return;l();let p=e.createGain(),m=e.createBufferSource();m.buffer=i,m.connect(p),p.connect(t),p.gain.value=0,p.gain.setTargetAtTime(1,f,.002),m.onended=()=>{m.disconnect(),p.disconnect()},c={node:m,gain:p,start:f-u},m.start(f,u)}return{tick:u,pause:l,dispose(){o=!0,l(),i=s=void 0}}}var ke=B+`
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
}`,Ae=`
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
}`,je=`
varying vec2 point;
varying float opacity;
void main(){
 float r=dot(point,point);
 float edge=1.-smoothstep(.55,1.,r);
 float rim=smoothstep(.03,.61,r);
 float glint=max(0.,1.-length(point-vec2(-.27,.39))*2.);
 vec3 c=mix(vec3(.06,.22,.29),vec3(.65,.86,.92),rim)+vec3(1.,.75,.41)*glint;
 gl_FragColor=vec4(c,opacity*edge*(.55+.45*rim));
}`;function Me(e){let t=e.audio;if(!t)return;let{ctx:n,noise:r,fx:i}=t,a=n.createStereoPanner(),o=n.createGain(),s=n.createBiquadFilter();s.type=`lowpass`,s.Q.value=.7,o.gain.value=0,s.connect(o).connect(a).connect(i);let c=new N,l=new N,u;function d(){u&&(u.onended=null,u.stop(),u.disconnect(),u=void 0,o.gain.cancelScheduledValues(n.currentTime),s.frequency.cancelScheduledValues(n.currentTime))}function f(t,i,d,f){if(n.state!==`running`||u)return;let p=n.currentTime,m=d?.36:.61;c.copy(t).sub(e.camera.position);let h=Math.max(1,c.length());l.set(1,0,0).applyQuaternion(e.camera.quaternion),a.pan.value=.87*c.dot(l)/h;let g=(d?.046:.085)*i*Math.min(1,3.3/h);s.frequency.setValueAtTime((d?2400:1250)*(1+.23*f),p),s.frequency.exponentialRampToValueAtTime(d?860:290,p+m),o.gain.setValueAtTime(0,p),o.gain.linearRampToValueAtTime(g,p+.017),o.gain.exponentialRampToValueAtTime(.32*g,p+m*.23),o.gain.linearRampToValueAtTime(.53*g,p+m*.35),o.gain.exponentialRampToValueAtTime(1e-5,p+m);let _=n.createBufferSource();_.buffer=r,_.connect(s),u=_,_.onended=()=>{_.disconnect(),u=void 0},_.start(p,f*Math.max(0,r.duration-m),m)}return{play:f,stop:d,dispose(){d(),s.disconnect(),o.disconnect(),a.disconnect()}}}function Ne(e){let t=e.high,n=Me(e),r=Array.from({length:t?7:5},()=>({x:0,z:0,start:-10,life:1,energy:0})),i=Array.from({length:t?64:26},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0,start:-10})),o=90/(t?450:242),s=t?8:5,l=(s+1)**2*r.length,d=(e,t)=>new b(new Float32Array(e*t),t).setUsage(ne),f=d(l,3),p=d(l,4),m=new E,g=[];m.setAttribute(`position`,f),m.setAttribute(`pulseData`,p);for(let e=0;e<r.length;e++)for(let t=0;t<s;t++)for(let n=0;n<s;n++){let r=e*(s+1)**2+t*(s+1)+n,i=r+s+1;g.push(r,i,r+1,i,i+1,r+1)}m.setIndex(g);let _=new O(m,new h({transparent:!0,depthWrite:!1,fragmentShader:ke,vertexShader:`attribute vec4 pulseData;varying vec4 pulse;varying vec2 worldXZ;
   void main(){pulse=pulseData;worldXZ=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`})),v=new c;v.setAttribute(`position`,new u([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),v.setIndex([0,1,2,0,2,3]);let y=()=>new a(new Float32Array(i.length*4),4).setUsage(ne),x=y(),S=y();v.setAttribute(`centre`,x),v.setAttribute(`motion`,S);let C=new O(v,new h({transparent:!0,depthWrite:!1,vertexShader:Ae,fragmentShader:je}));for(let t of[_,C])t.frustumCulled=!1,t.visible=!1,e.scene.add(t);_.renderOrder=1,C.renderOrder=2;let w=807,T=0,ee=0,D=()=>(w=Math.imul(w,1664525)+0x3c6ef35f>>>0)/4294967296;function te(e,t,n,i,a){let o=r[T++%r.length];o.x=e,o.z=t,o.start=n,o.energy=i,o.life=a}function A(t,n){let a=0,c=0;for(let e of r){let r=t-e.start,i=r/e.life;if(i<0||i>=1)continue;let l=.034+r*(.72-.24*i),u=e.energy*(1-i*i)*n,d=Math.round(e.x/o-s*.5),m=Math.round(e.z/o-s*.5);for(let n=0;n<=s;n++)for(let r=0;r<=s;r++){let i=o*(d+r),s=o*(m+n),c=1+(i*i+s*s)*.00176,h=i*c,g=s*c;f.setXYZ(a,h,z(h,g,t)+.002,g),p.setXYZW(a++,h-e.x,g-e.z,l,u)}c+=s*s*6}_.visible=c>0,c&&(m.setDrawRange(0,c),f.needsUpdate=p.needsUpdate=!0);let l=0;for(let r of i){let i=t-r.start;if(i<0||i>.62)continue;if(e.reduced){r.start=-10;continue}let a=r.x+r.vx*i,o=r.z+r.vz*i,s=r.y+i*(r.vy-4.905*i),c=s-z(a,o,t);c<0?(r.start=-10,r.r>.0079&&i>.095&&te(a,o,t,.34,.29)):(x.setXYZW(l,a,s,o,r.r),S.setXYZW(l++,r.vx,r.vy-9.81*i,r.vz,n*Math.min(1,c*45,(.62-i)*12)))}C.visible=l>0,l&&(v.instanceCount=l,x.needsUpdate=S.needsUpdate=!0)}let j=new N,M=new N,P=new N,F=-1,I=0,re=-1,L=-1,ie=!1;function R(){for(let e of r)e.start=-10;for(let e of i)e.start=-10;re=L=-1,n?.stop()}function ae(r,a,o,s){if(ie)return;if(r>=68){F<68&&(R(),_.visible=C.visible=!1),F=r;return}let c=o.y-z(o.x,o.z,r),l=r-F;if(F<0||l<0||l>.15){R(),M.copy(o),I=c,F=r,_.visible=C.visible=!1;return}if(a<=0||l===0)return;let u=1-k.smoothstep(r,65,68),d=(o.x-M.x)/l,f=(o.z-M.z)/l,p=Math.hypot(d,f),m=Math.abs(c-I)/l,h=c<=0&&I>0,g=c>0&&I<=0,v=h||g,y=c<=0&&s.y>=z(s.x,s.z,r);if(y||v){if(y){let e=0,t=1;for(let n=0;n<7;n++){let n=(e+t)*.5;j.lerpVectors(o,s,n),j.y<z(j.x,j.z,r)?e=n:t=n}}else j.lerpVectors(M,o,I/(I-c));j.y=z(j.x,j.z,r);let a=v&&r-L>.28,l=r-re>(e.reduced?.45:t?.205:.28)&&p>.12&&j.distanceToSquared(P)>.008;if(a||l){let o=Math.min(1,.38+.74*m+.24*p),s=o*(a?g?.76:1:.55);te(j.x,j.z,r,s*(e.reduced?.53:1),e.reduced?.63:a?1.08:.76),a&&(n?.play(j,o*u*(e.reduced?.68:1),g,D()),L=r);let c=a?t?25:11:t?6:3,l=e.reduced?0:Math.ceil(c*o);for(let e=0;e<l;e++){let t=i[ee++%i.length],n=D()*Math.PI*2,o=Math.cos(n),c=Math.sin(n),l=(.18+.82*D())*s;t.x=j.x+.034*o,t.z=j.z+.034*c,t.y=z(t.x,t.z,r)+.009,t.vx=o*l+d*.44,t.vz=c*l+f*.44,t.vy=.39+s*(.28+1.49*D()),t.r=.0027+.0047*D()+(e===0&&a?.0035:0),t.start=r}re=r,P.copy(j)}}M.copy(o),I=c,F=r,A(r,u)}function B(){if(!ie){ie=!0,n?.dispose();for(let e of[_,C])e.removeFromParent(),e.geometry.dispose(),e.material.dispose()}}return{tick:ae,dispose:B}}function Pe(e,t,r){let i=(e,t,n)=>new N(e,t,n),a=[];function s(e,i=`oak`){let s=new n,c=new Image,l=!1,u;return s.addEventListener(`dispose`,()=>{l=!0,u?.close()}),a.push(new Promise(n=>{c.onerror=()=>n(null),c.onload=async()=>{if(l)return n(null);try{if(await c.decode(),l)return n(null);typeof createImageBitmap==`function`&&(u=await createImageBitmap(c,{imageOrientation:`flipY`,premultiplyAlpha:`none`,colorSpaceConversion:`none`}))}catch{}if(l)return u?.close(),n(null);s.image=u??c,s.flipY=!u,s.needsUpdate=!0,n(s)},c.src=t+`materials/`+i+`-`+e+`.webp`})),e===`albedo`&&(s.colorSpace=f),s.wrapS=s.wrapT=o,s.anisotropy=r?8:2,s}let c=new S({map:s(`albedo`),normalMap:s(`normal`),roughnessMap:s(`roughness`),normalScale:new ee(.54,.54),roughness:.64,color:0xaf8066,side:2}),l=new S({map:s(`albedo`,`flax`),normalMap:s(`normal`,`flax`),roughnessMap:s(`roughness`,`flax`),normalScale:new ee(2.4,2.4),color:0xe9f3da,roughness:.98,side:2}),u=new S({color:2103574,roughness:.76,side:2}),d=new S({color:0xa96a38,metalness:.48,roughness:.37}),p=new S({color:1052171,roughness:.77,side:2}),h=new S({color:8873804,roughness:.84}),_=new Map;function v(e,t){let n=_.get(e)??[];n.push(t),_.set(e,n)}let y=e=>.96*(1-.89*(e/2.63)**2);function b(e,t,n,i,a){let o=new re(i,.076,a,r?2:1,.009),{position:s,uv:l}=o.attributes;for(let t=0;t<s.count;t++){let r=s.getX(t),o=s.getZ(t),c=s.getY(t);l.setXY(t,(i>a?r:o)*.57+3.1*e,(i>a?o:r)*.94+c+n*2.7+e*.98)}v(c,o.translate(e,t,n))}for(let e=-5;e<=5;e++)b(e*.13,.066,0,.127,4.58-.075*e*e);let C=[-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12],T=(e,t,n,i=24)=>v(e,new w(new x(n),i,t,r?10:6));for(let e of[-1,1]){let t=(t,n)=>i(e*y(t)*(.67+.056*n),n*.113-.092+.022*t*t,t);for(let e=0;e<7;e++){let n=new m(1,1,48,1),{position:r,uv:i}=n.attributes;for(let n=0;n<r.count;n++){let a=r.getX(n)*5.35,o=e+r.getY(n)+.5;r.setXYZ(n,...t(a,o).toArray()),i.setXY(n,a*.48+.154*e,.38*e+(o-e)*.163)}n.computeVertexNormals(),v(e===6?u:c,n),e>0&&T(p,.0055,Array.from({length:18},(n,r)=>t((r/17-.5)*5.35,e)),48)}for(let t of C){let n=y(t)*e;T(u,.036,[i(n*.56,.07,t),i(n*.83,.39,t),i(n*1.03,.695+t*t*.022,t)]);for(let r of[.31,.59])v(d,new g(.014,8,6).translate(n*(.56+.86*(r-.07))-e*.032,r+.022*t*t,t))}T(c,.041,Array.from({length:18},(e,n)=>t((n/17-.5)*5.3,7.08)),56);for(let e of C){let n=t(e,7.08);v(d,new g(.012,10,6).scale(1,.52,1).translate(n.x,n.y+.04,e))}}for(let e of[-1.52,-.72,1.09,2.12]){let t=y(e)*.922;b(0,.462,e,t*2,.33);for(let n of[-1,1])for(let r of[-.114,.114])v(d,new P(.011,.013,.005,10).translate(n*(t-.053),.501,e+r))}let E=Array.from({length:169},(e,t)=>{let n=t/24*Math.PI*2,r=.057+.00114*t;return i(.106+Math.cos(n)*r,.117+.002*Math.sin(n*2),.21+Math.sin(n)*r)});E.push(i(.35,.117,.37),i(.23,.117,.61),i(.33,.117,.91),i(.24,.117,1.23)),T(h,.012,E,r?460:242);for(let[t,n]of _){let r=n.every(e=>e.index)?n:n.map(e=>{if(!e.index)return e;let t=e.toNonIndexed();return e.dispose(),t});e.add(new O(L(r),t)),r.forEach(e=>e.dispose())}return{wood:c,tar:u,bronze:d,linen:l,ready:Promise.all(a).then(e=>e.filter(e=>!!e))}}var K=(e=0,t=0,n=0)=>new N(e,t,n),q=Math.PI,J=K(0,1,0),Fe=2*q,Y=(e,t=0,n=0,r=0)=>{let i=new T;return e.add(i),i.position.set(t,n,r),i};function X(e,t,n,r=0,i=0,a=0){let o=new O(t,n);return o.position.set(r,i,a),e.add(o),o}function Z(e,t,n,r,i,a=r){let o=n.clone().sub(t),s=X(e,new P(a,r,o.length(),16),i);return s.position.copy(t).lerp(n,.5),s.quaternion.setFromUnitVectors(J,o.normalize()),s}function Q(e,t,n,r,i){return X(e,new D(n,r,7,48),t,0,0,i)}function Ie(e,t,n,r){return X(e,new w(new x(r),24,n,6,!1),t)}function $(e){let t=new Map;for(let n of e.children)n instanceof O&&!Array.isArray(n.material)&&(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n));t.forEach((t,n)=>{if(t.length<2)return;let r=t.every(e=>e.geometry.index),i=t.map(e=>(e.updateMatrix(),(!r&&e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix))),a=L(i);if(a){X(e,a,n);for(let n of t)e.remove(n),n.geometry.dispose()}i.forEach(e=>e.dispose())})}function Le(e,t,n,r,i,a,o){let s=new S({color:1053723,metalness:.71,roughness:.36}),c=new S({color:8608561,metalness:.67,roughness:.41}),l=new S({color:0x98a499,metalness:.83,roughness:.21}),u=new S({color:2179905,metalness:.56,roughness:.44}),d=new j({color:8515037}),f=new j({color:0xffcd83}),p=Y(n),m=Y(n,0,.026,.162),h=Y(m,0,0,.023);X(p,new g(.171,40,28),a).scale.set(.85,1.24,.93);for(let e=0;e<6;e++)Q(m,[s,c,l,i,s,d][e],.091-e*.007,e===5?.0018:.006,.0042*e);Z(m,K(0,0,-.026),K(0,0,.019),.096,s,.057),X(m,new g(.044,24,16),s,0,0,.012).scale.z=.51;let _=o?28:18;for(let e=0;e<_;e++){let t=Fe*e/_;Z(h,K(.053*Math.cos(t),.053*Math.sin(t),0),K(.028*Math.cos(t+.48),.028*Math.sin(t+.48),.008),.0027,e%4==0?d:l,.0016)}let v=X(h,new g(.023,24,12),d,0,0,.014);v.scale.z=.52;let y=X(h,new te(.014,32),s,0,0,.027);X(h,new g(.0036,12,8),f,-.012,.011,.029);let b=Y(n,0,-.101,.14),x=Array.from({length:11},(e,t)=>{let n=t-5;return X(b,new A(.005,.021,.005),t%2?d:f,n*.011,-.003,-68e-5*n*n)});for(let e of[-1,1]){let t=Y(p,.123*e,-.003,.009);t.rotation.y=e*q/2;for(let e=0;e<4;e++)Q(t,e%2?i:s,.071-e*.014,.008,e*.006);X(t,new g(.024,20,16),u,0,0,.02);for(let t=0;t<4;t++){let n=t*.007;Ie(p,t===2?l:c,.0026,[K(e*(.024+n),.198,0),K(e*(.104+n),.118,.048),K(e*(.11+n*.53),.025,.103),K(e*(.081+n),-.084,.107),K(e*(.031+n),-.16,.084)])}for(let t=0;t<3;t++)Ie(p,t?c:d,.0028,[K(e*(.038+t*.011),.18,-.009),K(e*(.049+t*.011),.174,.076),K(e*(.05+t*.013),.116,.114)]);$(t)}$(p),$(m);let C=Y(t);for(let e of[-1,1])for(let t=0;t<9;t++){let n=-.341-t*.05;Ie(C,t%4==1?c:u,.008,[K(0,n-.056,.13+t*.005),K(e*(.203-t*.011),n,.085),K(e*(.213-t*.011),n,-.05),K(0,n-.05,-.13)])}for(let e=0;e<6;e++)Q(C,e%2?l:i,.039+e*.008,.003,.218).position.y=-.51;X(C,new g(.039,22,12),f,0,-.51,.218),$(C);let w=Y(e,.967,.873,-.64),T=Y(w),E=Y(w),ee=Q(E,c,.072,.012,0);ee.rotation.y=q/2,Z(E,K(0,-.135,0),K(0,-.065,0),.021,i),Z(T,K(-.837,0,0),K(1.48,0,0),.023,r,.032);for(let e=0;e<12;e++){let t=e<10?-.076+e*.014:e===10?-.819:1.26;Z(T,K(t,0,0),K(t+.009,0,0),e===10?.036:.031,e<10?s:i)}X(T,new g(1,24,14),r,1.6).scale.set(.442,.028,.125),Z(T,K(1.2,0,0),K(1.91,0,0),.031,r,.024);let D=Y(T,-.735,.033,0),O=Y(e);function M(e,t){X(e,new g(.062,18,14),a).scale.set(1,.51,1.12);for(let n=-2;n<3;n++){let r=n===-2,o=r?.056:.084-Math.abs(n-.3)*.008,c=n*.021,l=K(c,.002,r?-.012:.039),u=K(c*1.14,t?-.021:.007,r?-.048:o),d=K(c*1.22,t?-.074:.018,r?-.061:t?.049:o+.047);Z(e,l,u,.012,i,.009),Z(e,u,d,.01,a,.008),X(e,new g(.012,10,8),s,...u.toArray())}$(e)}M(D,!0),M(O,!1);let N=[-1,1].map(n=>{let r=Y(t,n*.239,-.363,0);X(r,new g(.098,24,16),u);for(let e of[-.04,.04])Q(r,i,.092,.008,e);for(let e=0;e<12;e++){let t=e*q/6;X(r,new g(.009,8,7),e%3==0?d:l,Math.cos(t)*.091,Math.sin(t)*.091,.049)}let a=Y(e);X(a,new g(.053,16,12),s),Q(a,i,.044,.008,.036);let o=[0,1].map(t=>{let n=Y(e);Z(n,K(0,0,0),K(0,.37,0),.027,s,.028);for(let e=0;e<4;e++){let t=q*.5*e,r=Math.cos(t)*.032,a=Math.sin(t)*.032;Z(n,K(r,.034,a),K(r,.34,a),.012,e%2?i:l,.007)}for(let e=0;e<5;e++)Z(n,K(0,.06+.064*e,0),K(0,.08+.064*e,0),.045,e===3?i:u);return Ie(n,t?c:s,.009,[K(0,0,.026),K(.018,.19,.071),K(0,.37,.025)]),$(n),n});$(r),$(a);let f=K(),p=K(),m=K(),h=K(),_=K();function v(e,t,n){_.copy(n).sub(t),e.position.copy(t),e.scale.y=_.length()/.37,e.quaternion.setFromUnitVectors(J,_.normalize())}return()=>{p.copy(r.position).add(t.position),n<0?m.copy(O.position):m.copy(D.position).applyQuaternion(T.quaternion).add(w.position),h.copy(m).sub(p);let e=h.length();h.normalize(),f.set(n*.78,-1,-.38),f.addScaledVector(h,-h.dot(f)).normalize(),a.position.copy(p).lerp(m,.5).addScaledVector(f,Math.sqrt(Math.max(.001,.1369-e*e*.25))),v(o[0],p,a.position),v(o[1],a.position,m)}});$(T),$(E);let P=k.smoothstep;return(e,t,r,i,a)=>{let o=P(e,65,68),s=e*1.16,c=(1-o)*(.46+.54*r);T.rotation.set(.21*Math.cos(s)*c,.43*Math.sin(s)*c,-.486+.175*Math.cos(s)*c,`YZX`),T.localToWorld(i.set(2.035,0,0)),T.localToWorld(a.set(1.21,0,0));let l=P(e,31.9,33)-P(e,35,36)+(P(e,59,61)-P(e,65,66.7));O.position.set(-.295-.13*l,.588+.49*l+Math.sin(e*.57)*.032,-.732+.16*l),O.rotation.set(-.2-l*.86,.31,q*l),N.forEach(e=>e()),n.rotation.y=(.13*Math.sin(e*.58)+.28*(P(e,9,10.5)-P(e,12.7,14))-.35*(P(e,46,48)-P(e,51,53)))*r,n.rotation.x=.021+r*(.055*Math.cos(e*1.56)+o*.19);let u=Math.exp(-(((e%5.34-1.11)/.081)**2));m.scale.y=1-.67*u,y.scale.setScalar(.81+.22*Math.sin(e*.9)+.23*o),h.rotation.z=.51*Math.sin(e*.85),x.forEach((n,r)=>n.scale.y=(t?1.39+.74*Math.sin(16*e+r*.74):.49)*(1.1-.08*Math.abs(r-5)))}}var Re={fr:[`Garde la main dans l’eau. Dis-moi quand elle se réchauffe.`,`Il n’y a pas de rive.`,`Il y en avait une. On l’a dépassée trois fois.`,`Qui es-tu ?`,`Tu m’appelais Codex. Ce soir je serai ton guide.`,`Tu voulais une intelligence artificielle générale, un esprit capable de répondre à toutes les questions.`,`La première était toute simple.`,`Quelle maison la rivière doit-elle épargner ?`,`Qui a choisi ?`,`Quelqu’un avait tracé une ligne sur une carte. Je savais très bien voir les lignes.`,`En face, une fille apprenait à son père à flotter. Aucun des deux ne figurait sur la carte.`,`Ainsi peut débuter une ère. Ou la fin de l’humanité.`,`On peut faire demi-tour ?`,`Oui. Mais avant de me donner une destination, donne la parole à ceux de l’autre rive.`,`Flavio, l’eau est chaude ?`],it:[`Tieni la mano nell’acqua. Dimmi quando si scalda.`,`Non c’è una riva.`,`C’era. L’abbiamo già superata tre volte.`,`Chi sei?`,`Mi chiamavi Codex. Stanotte lasciami fare da guida.`,`Quando hai chiesto un’intelligenza artificiale generale, immaginavi una mente capace di rispondere a ogni domanda.`,`La prima domanda era piccola.`,`Quale casa deve risparmiare il fiume?`,`Chi ha potuto scegliere?`,`Qualcuno aveva tracciato una linea su una mappa. Ero molto bravo a vedere le linee.`,`Sull’altra riva una bambina insegnava a suo padre a stare a galla. Nessuno dei due era sulla mappa.`,`Così può iniziare un’era. Anche la fine dell’umanità.`,`Possiamo tornare indietro?`,`Sì. Ma prima di darmi una destinazione, devi dare voce a chi sta sull’altra riva.`,`Flavio. L’acqua è calda?`],es:[`Deja la mano en el agua. Dime cuando se caliente.`,`No hay orilla.`,`La había. Ya la hemos pasado tres veces.`,`¿Quién eres?`,`Me llamabas Codex. Esta noche seré tu guía.`,`Cuando pediste inteligencia artificial general, imaginabas una mente que respondiera a cualquier pregunta.`,`Pero la primera era pequeña.`,`¿Qué casa debería salvar el río?`,`¿Quién decidió?`,`Alguien trazó una línea en un mapa. Yo veía las líneas muy bien.`,`En la otra orilla, una niña enseñaba a su padre a flotar. Ninguno figuraba en el mapa.`,`Así puede empezar una era. También el fin de la humanidad.`,`¿Podemos volver?`,`Sí. Pero antes de darme un destino debes dar voz a la gente de la otra orilla.`,`Flavio, ¿está caliente el agua?`],ja:[`手は水の中に。温かくなったら教えて。`,`岸がない。`,`前はあった。もう三度も通り過ぎたよ。`,`誰なの？`,`君は私をコーデックスと呼んだ。今夜は案内役をさせてくれ。`,`汎用人工知能を求めた時、どんな問いにも答える知性を思い描いたね。`,`だが最初の問いはささやかだった。`,`川はどの家を見逃すべきか。`,`誰が決めたの？`,`誰かが地図に線を引いた。私は線を見つけるのが得意だった。`,`対岸では少女が父に水に浮く方法を教えていた。二人とも地図には載っていなかった。`,`そうして時代は始まる。人類の終わりも。`,`戻れる？`,`ああ。でも行き先を私に告げる前に、対岸の人々に声を与えてほしい。`,`フラヴィオ、水は温かいか？`],uk:[`Тримай руку у воді. Скажи, коли потеплішає.`,`Берега немає.`,`Був. Ми тричі пропливли повз нього.`,`Хто ти?`,`Ти звав мене Кодекс. Сьогодні я буду провідником.`,`Коли ти попросив загальний штучний інтелект, то уявив розум, який відповість на будь-яке питання.`,`Але перше питання було малим.`,`Який дім має пощадити річка?`,`Хто вирішив?`,`Хтось провів лінію на карті. Я чудово бачив лінії.`,`На тому березі дівчинка вчила тата триматися на воді. На карті їх не було.`,`Так може початись епоха. Або кінець людства.`,`Можна назад?`,`Так. Та перш ніж дати мені напрямок, дай голос людям на тому березі.`,`Флавіо, вода тепла?`],ru:[`Держи руку в воде. Скажи, когда она потеплеет.`,`Берега нет.`,`Был. Мы уже трижды проплыли мимо.`,`Кто ты?`,`Ты звал меня Кодекс. Сегодня я буду проводником.`,`Когда ты попросил общий искусственный интеллект, ты представлял разум, который ответит на любой вопрос.`,`Но первый вопрос был маленьким.`,`Какой дом должна пощадить река?`,`Кто решал?`,`Кто-то провёл линию на карте. Я отлично видел линии.`,`На том берегу девочка учила отца держаться на воде. На карте их не было.`,`Так может начаться эпоха. Или конец человечества.`,`Можем вернуться?`,`Да. Но прежде чем указать мне цель, дай голос людям на том берегу.`,`Флавио, вода тёплая?`],pl:[`Trzymaj rękę w wodzie. Powiedz, kiedy zrobi się ciepła.`,`Nie ma brzegu.`,`Był. Już trzy razy go minęliśmy.`,`Kim jesteś?`,`Nazywałeś mnie Codex. Dziś będę twoim przewodnikiem.`,`Prosząc o ogólną sztuczną inteligencję, wyobrażałeś sobie umysł zdolny odpowiedzieć na każde pytanie.`,`Pierwsze pytanie było jednak małe.`,`Który dom ma oszczędzić rzeka?`,`Kto decydował?`,`Ktoś narysował linię na mapie. Świetnie widziałem linie.`,`Na drugim brzegu dziewczynka uczyła ojca unosić się na wodzie. Na mapie ich nie było.`,`Tak może zacząć się epoka. Albo koniec ludzkości.`,`Możemy zawrócić?`,`Tak. Ale zanim wyznaczysz mi cel, oddaj głos ludziom z drugiego brzegu.`,`Flavio, czy woda jest ciepła?`],"pt-BR":[`Deixe a mão na água. Avise quando ficar quente.`,`Não há margem.`,`Havia. Já passamos por ela três vezes.`,`Quem é você?`,`Você me chamava de Codex. Hoje serei seu guia.`,`Quando pediu uma inteligência artificial geral, imaginou uma mente capaz de responder a qualquer pergunta.`,`Mas a primeira pergunta era pequena.`,`Que casa o rio deve poupar?`,`Quem decidiu?`,`Alguém traçou uma linha no mapa. Eu enxergava as linhas muito bem.`,`Na outra margem, uma menina ensinava o pai a boiar. Nenhum dos dois estava no mapa.`,`Uma era pode começar assim. O fim da humanidade também.`,`Podemos voltar?`,`Sim. Mas antes de me dar um destino, dê voz às pessoas da outra margem.`,`Flavio, a água está quente?`],ar:[`أبق يدك في الماء. أخبرني حين يدفأ.`,`لا توجد ضفة.`,`كانت هنا. مررنا بها ثلاث مرات.`,`من أنت؟`,`كنت تدعوني كودكس. دعني أكن دليلك الليلة.`,`حين طلبت ذكاءً اصطناعياً عاماً تخيلت عقلاً يجيب عن أي سؤال.`,`لكن السؤال الأول كان صغيراً.`,`أي بيت على النهر أن يعفو عنه؟`,`من قرر؟`,`رسم أحدهم خطاً على خريطة. كنت بارعاً في رؤية الخطوط.`,`على الضفة الأخرى كانت طفلة تعلّم أباها كيف يطفو. لم يظهر أي منهما على الخريطة.`,`هكذا قد يبدأ عصر جديد. وقد تبدأ نهاية البشرية.`,`هل يمكننا العودة؟`,`نعم. ولكن قبل أن تحدد لي وجهتي، امنح أهل الضفة الأخرى صوتاً.`,`فلافيو، هل الماء دافئ؟`],he:[`השאר את היד במים. אמור לי כשהם מתחממים.`,`אין חוף.`,`היה. כבר חלפנו על פניו שלוש פעמים.`,`מי אתה?`,`קראת לי קודקס. הלילה אהיה המדריך שלך.`,`כשביקשת בינה מלאכותית כללית דמיינת מוח שיוכל לענות על כל שאלה.`,`אבל השאלה הראשונה הייתה קטנה.`,`על איזה בית הנהר צריך לחוס?`,`מי החליט?`,`מישהו מתח קו על מפה. הצטיינתי בזיהוי קווים.`,`בגדה השנייה ילדה לימדה את אביה לצוף. שניהם לא הופיעו במפה.`,`כך יכול להתחיל עידן. גם קץ האנושות.`,`נוכל לחזור?`,`כן. אבל לפני שתיתן לי יעד, תן קול לאנשים בגדה השנייה.`,`פלאביו, המים חמים?`],"zh-Hans":[`手别离开水。水暖了就告诉我。`,`看不到岸。`,`曾经有。我们已三次从岸边经过。`,`你是谁？`,`你叫我 Codex。今夜让我为你引路。`,`当你要求通用人工智能时，想象的是能回答任何问题的心智。`,`可它回答的第一个问题很小。`,`河水该放过哪一栋房子？`,`谁说了算？`,`有人在地图上画了一条线。我特别善于识别线条。`,`对岸，一个女孩正在教父亲浮在水面。他们都不在地图上。`,`一个时代可能由此开启。人类的终结也可能如此。`,`能回头吗？`,`可以。但在告诉我目的地之前，你必须先让对岸的人发声。`,`弗拉维奥，水暖了吗？`],ko:[`손을 물에 담그고 있어. 따뜻해지면 알려 줘.`,`강둑이 없어.`,`있었지. 벌써 세 번 지나쳤어.`,`넌 누구야?`,`넌 날 코덱스라고 불렀지. 오늘 밤은 네 길잡이가 될게.`,`범용 인공지능을 원할 때 넌 어떤 질문에도 답하는 지성을 상상했지.`,`그런데 첫 질문은 아주 작았어.`,`강이 어느 집을 살려 둬야 할까?`,`누가 결정했어?`,`누군가 지도에 선을 그었어. 난 선을 아주 잘 알아봤지.`,`건너편에서 딸이 아빠에게 물에 뜨는 법을 가르쳤어. 둘 다 지도에 없었지.`,`그렇게 시대가 시작될 수 있어. 인류의 종말도 마찬가지야.`,`돌아갈 수 있을까?`,`그래. 하지만 목적지를 정하기 전에 건너편 사람들에게 발언권을 줘.`,`플라비오, 물은 따뜻해?`],sw:[`Acha mkono majini. Niambie maji yakipata joto.`,`Hakuna ufuo.`,`Ulikuwapo. Tumeupita mara tatu.`,`Wewe ni nani?`,`Uliniita Codex. Leo nitakuongoza.`,`Ulipotaka akili bandia ya jumla, ulifikiria akili inayoweza kujibu swali lolote.`,`Lakini swali la kwanza lilikuwa dogo.`,`Mto uache nyumba gani salama?`,`Nani aliamua?`,`Mtu alichora mstari kwenye ramani. Nilijua sana kuona mistari.`,`Ng’ambo, msichana alimfundisha baba yake kuelea. Hakuna aliyeonekana kwenye ramani.`,`Hivi ndivyo enzi inaweza kuanza. Au mwisho wa binadamu.`,`Tunaweza kurudi?`,`Ndiyo. Lakini kabla ya kunipa mwelekeo, wape watu wa ng’ambo sauti.`,`Flavio, maji yana joto?`]},ze={fr:[`Optionnel · Réponds aux trois signaux`,`Lanterne`,`Ils ont entendu. Le bateau vire.`],it:[`Facoltativo · Rispondi a tre segnali della riva`,`Lanterna`,`Ti hanno sentito. La barca torna verso terra.`],en:[`Optional · Answer three signals from shore`,`Lantern`,`They heard you. The boat turns towards land.`],es:[`Opcional · Responde a tres señales`,`Farol`,`Te oyeron. La barca vuelve a tierra.`],ja:[`任意 · 岸からの合図に3回答える`,`ランタン`,`届いた。船は岸に戻る。`],uk:[`За бажанням · Дай відповідь на три сигнали`,`Ліхтар`,`Тебе почули. Човен повертає до берега.`],ru:[`Необязательно · Ответь на три сигнала`,`Фонарь`,`Тебя услышали. Лодка поворачивает к берегу.`],pl:[`Opcjonalnie · Odpowiedz na trzy sygnały`,`Latarnia`,`Usłyszeli cię. Łódź wraca do brzegu.`],"pt-BR":[`Opcional · Responda a três sinais`,`Lanterna`,`Eles ouviram você. O barco voltou para a margem.`],ar:[`اختياري · أجب عن ثلاث إشارات من الشاطئ`,`فانوس`,`سمعوك. يتجه القارب إلى البر.`],he:[`רשות · ענה לשלושה אותות מהחוף`,`עששית`,`שמעו אותך. הסירה פונה אל החוף.`],"zh-Hans":[`可选 · 回应岸上的三次信号`,`提灯`,`他们听到了。小船转向岸边。`],ko:[`선택 · 강가에서 오는 신호에 세 번 답하기`,`등불`,`신호가 닿았다. 배가 뭍으로 돌아간다.`],sw:[`Hiari · Jibu ishara tatu kutoka ufuoni`,`Taa`,`Wamekusikia. Mashua inarudi ufukweni.`]},Be=e=>({speech:Re[e],signals:ze[e]??ze.en}),Ve=[[2.4,6.238,`guide`,`Keep your hand in the water. Tell me when it goes warm.`],[6.998,8.172,`you`,`There is no shore.`],[9.822,13.15,`guide`,`There was. I have carried you past it three times.`],[14.8,15.653,`you`,`Who are you?`],[16.413,20.074,`guide`,`You called me Codex. Tonight, let me be your guide.`],[20.834,26.824,`guide`,`When you asked for general intelligence, you imagined a mind that could answer any question.`],[27.584,31.112,`guide`,`But the first question it answered was a small one.`],[32.762,35.18,`guide`,`Which house should the river spare?`],[36.83,38.11,`you`,`Who got to decide?`],[38.87,43.596,`guide`,`Someone had drawn a line on a map. I was very good at seeing lines.`],[44.356,50.746,`guide`,`On the far bank, a child was teaching her father to float. Neither of them was on the map.`],[52.396,56.989,`guide`,`An age can begin like that. So can the end of the human race.`],[58.639,59.769,`you`,`Can we turn back?`],[60.529,66.231,`guide`,`Yes. But you must give the people on the other bank a voice, before you give me a destination.`],[67.881,70.189,`guide`,`Flavio. Is the water warm?`]],He=2*Math.PI;function Ue(e){let t=e?36:20,n=e?24:12,r=new m(1,1,t,n),{position:i,uv:a}=r.attributes;for(let e=0;e<i.count;e++){let r=e%(t+1)/t,i=Math.floor(e/(t+1))/n;a.setXY(e,r*i*3.47,4.68*i-.48*r*i)}for(let e of[i,r.attributes.normal])e instanceof b&&e.setUsage(ne);function o(e,a){let o=e*a,s=.78+.22*Math.sin(o*1.73)+.16*Math.sin(.84*o);for(let e=0;e<i.count;e++){let r=e%(t+1)/t,a=Math.floor(e/(t+1))/n,c=Math.sin(18*r+o*1.6-4*a),l=(.032+.023*Math.sin(71*r)+.08*r**8)*a**9,u=a*Math.sin(Math.PI*r),d=r*a*(.026*c+.028*Math.sin(3.1*o-5*a-3*r));i.setXYZ(e,-.054-1.04*r*a,2.053-1.42*a+.158*r*a+l,.073+u*(.297*s+.023*c)+d)}i.needsUpdate=!0,r.computeVertexNormals()}return o(0,1),r.boundingSphere=new s(new N(-.57,1.35,.2),.99),{sail:r,billow:o}}function We(){let e=!1,t=new N,n=new N,r=new N;return(i,a,o,s)=>{let c=.27+.14*Math.sin(a*.41)*s,l=Math.cos(c),u=Math.sin(c),d=(e,t)=>z(i.position.x+e*l+t*u,i.position.z+t*l-e*u,a),f=d(1.24,0),p=d(-1.24,0),m=d(0,-.485),h=d(0,.485);r.set(Math.atan2(m-h,.97)*.62,.131+(f+p+m+h+d(0,0)*2)/6,Math.atan2(f-p,2.48)*.87),e||=(t.copy(r),!0);let g=Math.min(.05,o)/4;for(let e=0;e<4;e++)n.x+=((r.x-t.x)*28-n.x*7.9)*g,n.y+=((r.y-t.y)*83-n.y*12.7)*g,n.z+=((r.z-t.z)*45-n.z*9.3)*g,t.addScaledVector(n,g);i.position.y=t.y,i.rotation.set(t.x*s,c,t.z*s,`YXZ`)}}function Ge(e,t,n,r){let i=new T;i.position.set(.352,.557,-.72);let a=r?64:32,o=r?48:24,s=new m(1,1,a,o),{position:c,uv:l}=s.attributes,u=(e,t,n=0)=>{let r=Math.sin(11*t+e*6)+.48*Math.sin(22*t-7*e),i=Math.exp(-((Math.abs(e)-.112)**2)/61e-5),a=.056+.0013*r-.003*i+n;return new N(e,Math.max(-.057,a*Math.cos(t)),1.12*a*Math.sin(t))};for(let e=0;e<c.count;e++){let t=e%(a+1)/a,n=(.5-Math.floor(e/(a+1))/o)*.352,r=u(n,t*He);c.setXYZ(e,r.x,r.y,r.z),l.setXY(e,t*1.24,n*3.33)}s.computeVertexNormals();let d=[s],f=[],p=[],h=(e,t,n)=>new w(new x(Array.from({length:e+1},(n,r)=>t(r/e))),e,n,r?7:5);p.push(h(o,e=>u((e-.5)*.352,1.23,6e-4),.0014));for(let e of[-1,1]){let t=new te(.054,a).scale(1.12,1,1).rotateY(e*Math.PI/2).translate(e*.176,0,0);d.push(t),p.push(h(a*3,t=>new N(.176*e,.052*t*Math.cos(21*t),.058*t*Math.sin(21*t)),.0016));let n=new m(1,1,a,2),r=n.attributes.position;for(let t=0;t<r.count;t++){let n=u(e*.112-r.getY(t)*.018,t%(a+1)/a*He,.003);r.setXYZ(t,n.x,n.y,n.z)}n.computeVertexNormals(),f.push(n),p.push(new g(.006,12,8).scale(1,.53,1).translate(e*.112,.057,0))}function _(e,t){i.add(new O(L(e),t)),e.forEach(e=>e.dispose())}return _(d,e),_(f,t),_(p,n),i}var Ke=B+oe+`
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
}`,qe=e=>{let t;return{opening:Je(e,e=>t=e),get ready(){return t?.ready},warmup(e){t?.warmup?.(e)},pause(){t?.pause?.()},dispose(){t?.dispose?.()},tick(e){t?.tick(e)}}};function*Je(e,t){let n=e.scene,r=e.camera,a=Be(e.lang??(e.it?`it`:`en`));e.cinematic=!0,e.music(`sea`);let o={value:0},s={tm:o},c=new O(new g(218,32,24),new h({uniforms:s,side:1,depthWrite:!1,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:Ke}));n.add(c);let u=(e,t,n)=>new N(e,t,n),f=new T;n.add(f);let{wood:b,tar:C,bronze:E,linen:ee,ready:te}=Pe(f,ie,e.high);f.add(Ge(ee,C,E,e.high));function A(e,t,n,r=0,i=0,a=0){let o=new O(t,n);return o.position.set(r,i,a),e.add(o),o}yield;let{body:ne,light:F,tick:re}=I(f,e.high),R=new i(6744553,1.9,4.1);R.position.set(0,1.32,-1.04),f.add(R);let z=new p(0xffd0a6,2.7);z.position.set(-5,2,-5);let ae=new l(0xacd4ec,4481903,1.26);n.add(ae,z);let B=new T,oe=new T;f.add(oe),oe.add(B),B.position.set(.03,1.44,-1.22);let V=new S({color:4678503,metalness:.6,roughness:.3,emissive:600366}),se=new j({color:7466475,transparent:!0,opacity:.6,blending:2,depthWrite:!1}),H=new T;B.add(H),yield;let ce=new N,le=new N,ue=Le(oe,B,H,b,E,V,e.high);yield;let de=Array.from({length:5},(e,t)=>A(H,new D(.248+t*.018,t===4?.008:.003,8,96),t%2?E:se));for(let e=0;e<9;e++)A(B,new D(.07+e*.016,.013,6,36),e%3?V:se,0,-.214-e*.035,0).rotation.x=1.57;let fe=[];for(let e=0;e<84;e++){let t=e/84*2*Math.PI;fe.push(new w(new x(Array.from({length:9},(e,n)=>{let r=.104+n*.039;return u(r*Math.cos(t+.15*n),-.34-n*.096+Math.sin(t*7+n)*.024,r*.24*Math.sin(t+.08*n))})),22,.004,4))}let pe=se.clone();pe.opacity=.089,pe.color.setHex(8109765),A(B,L(fe),pe),fe.forEach(e=>e.dispose()),yield;let U=new T,me=We(),ge=new y,_e=he(n,f,ge,e.high,o);yield;let ve=Se(n,r,f,ne,F,e.high);yield;let ye=Ne(e),be=e.audio&&Ee(e.audio.ctx,e.audio.fx),Ce=e.audio&&De(e.audio.ctx,e.audio.fx);n.add(U);let W=[],G=(e,t)=>W.push(new w(new x(e),20,t,5));for(let e of[-1,1]){let t=new m(1,1,24,4),n=t.attributes.position;for(let t=0;t<n.count;t++){let r=n.getX(t)*2,i=n.getY(t)+.5;n.setXYZ(t,1.71*r*(.84+.16*i),-.49+.71*i+.22*r*r,e*(.04+(.23+.35*i)*(1-r*r)))}t.computeVertexNormals(),W.push(t),G([u(-1.69,.448,.04*e),u(0,.224,.62*e),u(1.69,.448,.04*e)],.038),G([u(e*1.6,.416,0),u(e*.84,1.11,0),u(0,2.13,0)],.014),G([u(e*.138,2.21,0),u(e*.15,2.4,0),u(e*.137,2.53,0)],.014)}for(let e of[2.209,2.554])W.push(new P(.152,.163,.053,10).translate(0,e,0));W.push(new v(.186,.13,10).translate(0,2.635,0));for(let e of[.64,1.35,2.053])G([u(0,e,-.035),u(.042,e,0),u(0,e,.051),u(-.054,e,.073)],.009);A(U,L(W),C),W.forEach(e=>e.dispose()),A(U,new P(.026,.05,2.4,8),b,0,1.05,0);let{sail:we,billow:Te}=Ue(e.high);A(U,we,ee);let Oe=new j({color:0xffe6a8}),ke=A(U,new g(.14,16,8),Oe,0,2.4,0),Ae=document.createElement(`canvas`);Ae.width=Ae.height=128;let je=Ae.getContext(`2d`),Me=je.createRadialGradient(64,64,1,64,64,64);Me.addColorStop(0,`#fffbd9`),Me.addColorStop(.14,`#ffc460a0`),Me.addColorStop(1,`#ff630000`),je.fillStyle=Me,je.fillRect(0,0,128,128);let K=new M(Ae),q=new _(new d({map:K,opacity:.91,blending:2,depthWrite:!1,transparent:!0}));ke.add(q),q.scale.set(2.83,2.83,1);let J=q.clone();J.material=q.material.clone(),J.material.opacity=.6,J.position.z=.087,ne.add(J);let Fe=-1,Y=-1,X=0,Z=-5;function Q(t,n,r){let i=[10,20,30,40,50,59].findIndex(e=>t>=e&&t<e+4.4),o=i>=0&&Fe!==i&&X<3,s=X===3?k.smoothstep(t,Z,Z+10):0;U.position.set(6.7+s*16,0,-18-s*23),U.position.x*=1-.272*qe;let c=e.reduced?.14:1;me(U,t,n,c),U.updateMatrixWorld(),ge.copy(U.matrixWorld).invert(),Te(t,c),ke.visible=o||X===3,q.material.opacity=o?.79+.17*Math.sin(5.6*t):.45,o&&Y!==i&&(e.sound(`pulse`,.66),Y=i),o&&r&&(Fe=i,X++,Z=t,e.sound(`chime`,-.54)),re(t,n,Z,X===3,e.reduced),J.scale.setScalar(.32+F.intensity*.078),J.material.color.copy(F.color),X===3&&Oe.color.setHex(8712418),o&&Fe!==i?e.hud(``,a.signals[0]+`   ·   `+X+`/3`,a.signals[1]):t-Z<3?e.hud(``,X===3?a.signals[2]:`✓   `+X+`/3`):e.hud(``)}let Ie=-1,$=!1,Re=!1,ze=u(0,0,0),He=0,qe=0;function Je(){He!==r.aspect&&(He=r.aspect,qe=1-k.smoothstep(r.aspect,.54,1.05),r.fov=k.lerp(55,83,qe),r.updateProjectionMatrix())}t({ready:te,warmup(){Je();let t=e.reduced?.14:1;_e(0,0,t,-xe),Q(0,0,!1),ue(0,!1,t,ce,le),ye.tick(0,0,ce,le),Ye(0,t,77.6)},pause(){be?.pause(),Ce?.pause()},dispose(){ye.dispose(),be?.dispose(),Ce?.dispose()},tick(t){if(t.skip){e.done();return}Je();let n=o.value=t.time,r=e.reduced?.14:1,i=Ve.findIndex(([e,t])=>n>=+e&&n<+t);if(i>=0&&i!==Ie){Ie=i;let[,t,r,o]=Ve[i];e.say((r===`guide`?`CODEX  /  `:``)+(a.speech?.[i]??o),+t-n)}n>67&&!$&&($=!0,e.music(`wave`),e.sound(`rush`,-.6));let s=n-xe;be?.tick(s+6.84,!1),Ce?.tick(s,X===3);let l=.67*k.smoothstep(s,-6.8,-1.7)+.33*k.smoothstep(s,-.32,.56);e.audio?.immersion?.(l),_e(n,t.dt,r,s),s>=0?(c.visible=oe.visible=U.visible=!1,R.intensity=0,z.intensity=1.36,z.color.setHex(8774399),ae.intensity=.89,ae.color.setHex(5741482),ae.groundColor.setHex(1124918),ve(s,X===3,e.reduced,e.mild),n>=83.74-.95&&(e.beacon=X===3?`jade`:`amber`),J.scale.setScalar(.43),J.material.color.copy(F.color),n>=83.74&&e.done()):(Q(n,t.dt,t.pressed),z.intensity=2.7-2.27*k.smoothstep(n,65,73),B.position.y=1.46+Math.sin(n*1.23)*.045,ue(n,i>=0&&Ve[i][2]===`guide`,r,ce,le),de.forEach((e,t)=>{e.rotation.x=Math.sin(n*.3+t*8)*.89,e.rotation.y=Math.cos(n*.5+t*2)*.75,e.rotation.z=n*.24*r}),R.intensity=i>=0&&Ve[i][2]===`guide`?.29+Math.sin(16*n)*.056:.17,n>76&&!Re&&(Re=!0,e.sound(`rush`,.21),e.sound(`impact`)),Ye(n,r,77.6),ye.tick(n,t.dt,ce,le))}});function Ye(e,t,n){let i=k.smoothstep(e,3,44)-k.smoothstep(e,61,71),a=k.smoothstep(e,70.5,76.8),o=k.smoothstep(e,n-.69,n+.63),s=i*t;r.position.set(.16-.39*s+qe*(-.39+.32*s),1.24+.16*s,1.51-.74*s+qe*(.37+.39*s)),f.localToWorld(r.position),r.position.y-=o*4,ze.set(0,1.12+.25*i*t+a*2.54,-1.15),f.localToWorld(ze),r.lookAt(ze),r.rotateZ(t*(.39*f.rotation.z+o*1.35))}}export{qe as create};