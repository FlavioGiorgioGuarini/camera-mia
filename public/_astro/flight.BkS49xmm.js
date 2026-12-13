import{Bt as e,Jt as t,N as n,O as r,P as i,R as a,S as o,Tt as s,W as c,X as l,Xt as u,Zt as d,_ as f,at as p,c as m,cn as h,ft as g,h as _,j as v,kt as y,ln as b,ot as x,rt as S,st as C,tn as w,u as T,v as E,wt as D,y as O,yt as k}from"./look.DV1SnQuG.js";var A=(e=0,t=0,n=0)=>new b(e,t,n),j=Math.PI*2;function M(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function N(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function P(e,t=0,n=0,r=0){return N(e,new v,t,n,r)}function F(e,t,n,r=0,i=0,a=0){return N(e,new x(t,n),r,i,a)}function I(e){return new C({color:e})}function L(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new O(e,64,64);return t.magFilter=t.minFilter=l,t.needsUpdate=!0,t}function R(e,t,n,r,i,a,o,s){let c=new d({map:t,color:n,depthWrite:!1,transparent:!0,opacity:s,blending:2}),l=N(e,new u(c),r,i,a);return l.scale.setScalar(o),l}var z=`
float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1057,.096));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u*=u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),u.x),u.y);
}
float fBm(vec2 p){
  mat2 m=mat2(1.75,1.04,-1.04,1.75);
  float h=.517*noise(p);
  p=m*p;h+=.253*noise(p);
  p=m*p;h+=.129*noise(p);
  p=m*p;h+=.067*noise(p);
  p=m*p;return h+.034*noise(p);
}
`,B=`
uniform float clock, night, escape, lens, ending, aspect;
varying vec2 viewPlane;
${z}
vec3 sky(vec2 p){
  float daylight=1.-night*.78;
  float y=smoothstep(-.26,.68,p.y);
  vec3 dawn=mix(vec3(.81,.344,.165),vec3(.045,.126,.226),y);
  vec3 storms=mix(vec3(.236,.153,.208),vec3(.028,.03,.096),y);
  vec3 ray=normalize(vec3(p,1.));
  vec2 weather=ray.xy*vec2(3.1,7.8)+vec2(clock*.013,0.);
  float veil=fBm(weather);
  float layer=fBm(weather*1.72+veil*.91);
  float cloud=smoothstep(.35,.76,layer+.37*veil-.067);
  vec3 smoke=mix(vec3(.233,.218,.268),vec3(.013,.027,.054),smoothstep(.15,.83,layer)*smoothstep(-.26,.77,p.y));
  vec3 color=mix(mix(dawn,storms,night),smoke*daylight,cloud*.86);
  vec2 shift=p-vec2(-.39,.128);
  float sun=length(shift);
  color+=vec3(1.,.51,.19)*daylight*(exp(-3.2*sun)*.68+(1.-smoothstep(.076,.081,sun))*(1.3-cloud));
  color+=vec3(.74,.49,.32)*exp(-9.*abs(shift.y))*exp(-1.6*sun)*daylight;
  return color;
}
vec3 starField(vec2 p){
  vec2 u=p*398.;
  float point=pow(hash(floor(u)),98.)*(1.-smoothstep(.014,.54,length(fract(u)-.5)));
  float dust=pow(fBm(vec2(1.8*p.x+clock*.003,4.*p.y-p.x)),3.);
  return vec3(.003,.004,.012)+point*vec3(.76,.87,1.)+vec3(.154,.108,.218)*dust;
}
vec3 space(vec2 st){
  // A thin blue limb and a closing curve of city lights pin the viewer over the Atlantic.
  float zoom=.05+smoothstep(.12,1.,lens);
  vec2 p=st-vec2(.09,.18);
  float R=(.055+.16*zoom+.65*ending)*min(1.,aspect+.28);
  float d=length(p);
  vec2 radial=p/max(d,.0001);
  vec2 bent=st-radial*min(.75,R*R*1.86/max(.003,d))*smoothstep(.01,.5,lens);
  vec3 color=starField(bent);
  float limb=bent.y+.265+.13*dot(bent,bent)+.73*lens;
  color+=vec3(.046,.37,.93)*exp(-abs(limb)*44.);
  if(limb<0.){
    vec2 sea=vec2(bent.x,limb*1.4);
    float h=fBm(sea*8.+clock*.013);
    color=mix(vec3(.002,.011,.036),vec3(.053,.133,.146),smoothstep(.39,.66,h));
    color+=vec3(.29,.43,.55)*smoothstep(.542,.78,fBm(sea*19.+vec2(h,.06*clock)));
    color+=vec3(1.,.55,.16)*pow(hash(floor(527.*sea)),9.)*smoothstep(.58,.8,h);
    color+=vec3(.14,.41,.69)*exp(limb*19.);
  }
  // Bent paths above and below an inclined accretion disc.
  float r=d/R;
  vec2 q=mat2(.972,.235,-.235,.972)*p/R;
  float warped=q.y-.69*exp(-q.x*q.x*.31);
  float radialDistance=length(vec2(q.x,warped*7.));
  float disk=exp(-abs(warped)*11.)*(1.-smoothstep(2.5,6.2,radialDistance));
  float bend=exp(-10.*abs(length(vec2(q.x,q.y*1.16))-1.61));
  float swirl=fBm(vec2(24.*r+sin(7.*q.x),2.2*radial.y+clock*.34));
  float fire=(disk*.81+bend*.84+exp(-12.*abs(r-1.071)))*(.24+1.25*swirl);
  fire+=.48*exp(-1.9*abs(r-1.));
  vec3 accretion=mix(vec3(1.,.213,.045),vec3(.81,.78,.62),smoothstep(.4,1.25,fire));
  vec3 behind=(color+fire*accretion)*smoothstep(.962,1.021,r);
  behind+=vec3(.9,.69,.36)*exp(-88.*abs(r-1.02));
  return mix(color,behind,smoothstep(.012,.47,lens));
}
void main(){
  vec2 p=viewPlane*vec2(aspect,1.);
  vec3 color=escape>.999?space(p):sky(p);
  if(escape>.001&&escape<=.999)color=mix(color,space(p),escape);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`,V=`
varying vec3 world;
uniform float clock,night;
${z}
void main(){
  vec2 p=world.xz*.87;
  float wave=fBm(p*vec2(.51,4.)+vec2(clock*.44,clock*.82));
  float ridge=noise(p*vec2(1.35,25.)-clock*.41)*.46+wave*.54;
  float sun=exp(-.10*abs(world.x+max(0.,cameraPosition.z-world.z)*.46+(wave-.5)*18.));
  vec3 water=mix(vec3(.008,.028,.05),vec3(.052,.126,.147),wave);
  water+=vec3(.47,.185,.054)*sun*(.23+2.*smoothstep(.37,.84,ridge))*(1.-night*.64);
  water+=vec3(.08,.14,.21)*smoothstep(.68,.91,ridge);
  float fog=smoothstep(40.,295.,distance(world,cameraPosition));
  gl_FragColor=vec4(mix(water,mix(vec3(.38,.22,.17),vec3(.1,.085,.134),night),fog),.68+.21*ridge);
  #include <colorspace_fragment>
}`,H=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
void main(){
  vec4 p=instanceMatrix*vec4(position,1.);
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  pane=uv*vec2((abs(normal.x)>.5?size.z:size.x)*1.17,size.y*.97);
  world=(modelMatrix*p).xyz;
  norm=normal;
  id=float(gl_InstanceID);
  #ifdef MIRROR
    world.y*=-1.;
    world.x+=.52*sin(world.y*3.)+.09*cos(world.z*11.);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,U=`
varying vec3 world,norm;
varying vec2 pane;
varying float id;
uniform float night;
${z}
void main(){
  float individuality=hash(vec2(id,.56));
  float height=clamp(world.y/78.,0.,1.);
  vec3 wall=mix(vec3(.042,.039,.043),vec3(.056,.136,.181),individuality);
  wall*=.39+height*.42;
  vec2 cell=fract(pane);
  float light=hash(floor(pane)+vec2(id,3.54*id));
  float rib=step(.24,cell.x)*step(.26,cell.y)*step(cell.y,.87)*step(cell.x,.88);
  float power=step(.63+.14*individuality,light);
  vec3 v=normalize(cameraPosition-world);
  float sunset=pow(max(0.,dot(reflect(-v,norm),normalize(vec3(-.6,.24,-1.)))),12.);
  vec3 tint=mix(vec3(1.,.47,.1),vec3(.34,.62,.89),step(.8,individuality));
  vec3 windows=power*tint*(.16+.64*light)+wall*.39+vec3(.58,.25,.07)*sunset;
  vec3 color=mix(wall,windows,rib*.9);
  color+=float(norm.y>.5)*.084;
  float haze=smoothstep(54.,320.,distance(world,cameraPosition));
  color=mix(color,mix(vec3(.52,.26,.177),vec3(.126,.095,.15),night),haze);
  #ifdef MIRROR
    color*=.54;
  #endif
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}`,W=class{list=[];add(e,t,n,r,i,a,o=0){this.list.push(new p().compose(A(e,t,n),new y().setFromAxisAngle(A(0,1,0),o),A(r,i,a)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new p().compose(e.clone().lerp(t,.5),new y().setFromUnitVectors(A(0,1,0),r.normalize()),A(n,i,n)))}flush(e,t){let n=N(e,new a(new m,t,this.list.length));return this.list.forEach((e,t)=>n.setMatrixAt(t,e)),n.computeBoundingSphere(),n}};function G(r,i,a){let s={clock:{value:0},night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},c=F(r,new D(2,2),new e({uniforms:s,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:B}));c.frustumCulled=!1,c.renderOrder=-500;let l=P(r),u=new g({color:5657702,metalness:.25,roughness:.65}),d=new g({color:8548450}),p=F(l,new D(800,840),new e({uniforms:s,transparent:!0,depthWrite:!1,fragmentShader:V,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));p.rotation.x=-Math.PI*.5,p.renderOrder=-5;let h=N(r,new n(0xffebdb,3490917,1.53)),_=N(r,new o(0xffad63,2.77),-30,55,-50),v=M(9537),y=I(0xff994d),b=new W,x=new W,S=new W,C=new W;for(let e=70;e>-1480;e-=15)for(let t of[-1,1]){let n=38+(9*Math.sin(e*.038+t*2)+7*Math.cos(e*.051)),r=Math.sin(e*.058+t*.8)+.5*Math.sin(e*.12);if(r>-.36){x.add(t*(n+42),.59,e,94,1.29,15.2);for(let r=0;r<6;r++)C.add(t*(n-5.06),1.43,e+r*2.52-6.6,.16,.17,.24)}for(let a=0;a<(i?8:5);a++){if(a<3&&r<=-.36||a===0&&v()<.37)continue;let i=t*(n+16*a),o=7+v()*7,s=7+v()*6.7,c=7+v()**1.8*(a<2?63:101);b.add(i,c*.5+.15,e,o,c,s),c>30&&(b.add(i,c+1.64,e,o*.69,3.3,s*.69),C.add(i+o*.29,c+3.41,e+.2,.32,.19,.32)),v()<.38&&S.add(i,c+4.4,e,.15,9,.15)}}function w(e,t,n){let r=0,i=n?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[a,o]of i.entries()){let i=n?[24,19,15,12,9,7,4,2][a]:18-a*.88;b.add(e,r+o*.5,t,i,o,i*.85,n?0:a*.099),(n||a===7)&&C.add(e,r+o,t,i,.16,i*.85),r+=o}S.add(e,r+7.5,t,.46,15,.46),C.add(e,r+15,t,.52,.76,.52),R(l,a,0xff8844,e,r+15,t,4,.81)}w(-43,-153,!0),w(44,-487,!1),w(38,-803,!0);for(let e of[-126,-361,-595,-838,-1095]){S.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){x.add(n+t*3.1,25,e,2.53,50,5.1),C.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)S.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])x.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>A(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>A(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);S.connect(r,i,.32),S.connect(r,A(r.x,26,r.z),.094),t&&e%3!=0||C.add(i.x,i.y,i.z,.23,.21,.23)}}}}let T=new g({color:6136460,roughness:.82}),O=P(l,23,0,-46);F(O,new E(11,15,2,11),d,0,.9),F(O,new E(4,6,6,4),d,0,4),F(O,new E(1.57,3.36,12,15),T,0,13),F(O,new t(1.28,12,10),T,0,20);for(let e=-3;e<=3;e++)F(O,new f(.19,2.7,6),T,1.6*Math.sin(e*.47),20+.98*Math.cos(e*.47)).rotation.z=-e*.47;return F(O,new E(.63,1.09,7.6,12),T,-2.14,21).rotation.z=.34,F(O,new m(1.82,3.4,1.4),T,1.96,17,1.4).rotation.z=-.42,F(O,new t(.97,12,12),y,-3.45,25),R(O,a,0xff9f40,-3.45,25.3,0,7,.89),b.flush(l,new e({uniforms:s,vertexShader:H,fragmentShader:U})),i&&b.flush(l,new e({uniforms:s,defines:{MIRROR:1},side:1,vertexShader:H,fragmentShader:U})),S.flush(l,u),x.flush(l,d),C.flush(l,y),(e,t,n,r,i,a,o)=>{s.clock.value=t,s.aspect.value=n,s.night.value=r,s.escape.value=i,s.lens.value=a,s.ending.value=o,p.position.z=e,l.visible=i<1,h.intensity=1.53+i*.58,_.intensity=2.77-r*1.23}}function K(t,n=.5){return new e({uniforms:{tint:{value:new _(t)},finish:{value:n}},vertexShader:`
      varying vec3 normalView,eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        normalView=normalMatrix*normal;
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec3 normalView,eye;
      uniform vec3 tint;
      uniform float finish;
      void main(){
        vec3 n=normalize(normalView),v=normalize(eye),r=reflect(-v,n);
        float horizon=r.y+.14*r.x;
        vec3 env=mix(vec3(.009,.021,.043),vec3(.39,.66,.84),smoothstep(.0,.79,horizon));
        float tower=.075+.22*fract(sin(floor(r.x*19.+r.z*11.))*134.771);
        env*=mix(.19,1.,smoothstep(tower-.05,tower+.05,horizon));
        env+=vec3(.98,.695,.38)*exp(-14.*abs(horizon-.31));
        env+=vec3(.39,.52,.71)*exp(-10.*abs(horizon+.47));
        float gloss=pow(max(0.,dot(r,normalize(vec3(-.84,.49,.5)))),24.+finish*44.);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.9);
        vec3 c=tint*(env*(.76+finish*.41)+.016)+gloss*vec3(1.,.89,.63)+edge*vec3(.22,.31,.41);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`})}function ee(e,n){let i=P(e),a=K(0xb9c9d4),o=K(4540756),s=K(4282478,.9),c=I(0xff982e),l=I(0xb7f9ff),u=I(2480633),d=new m,p=new t(1,16,14),h=(e,t,n,r,a,o,s)=>{let c=F(i,d,s,e,t,n);return c.scale.set(r,a,o),c};function g(e,t,n){let a=[],o=[];for(let n of[0,-.077])for(let[r,i,o]of t)a.push(e*r,i+n,o);let s=t.length;for(let e=1;e<s-1;e++)o.push(0,e,e+1,s,s+e+1,s+e);for(let e=0;e<s;e++){let t=(e+1)%s;o.push(e,s+e,s+t,e,s+t,t)}let c=new T;c.setAttribute(`position`,new r(a,3)),c.setIndex(o),c.computeVertexNormals(),n.side=2,F(i,c,n)}let _=[];for(let e of[-1,1]){g(e,[[.15,.095,-2.16],[2.43,.04,1.14],[2.31,.04,1.37],[.33,.16,.9]],a),g(e,[[.58,.13,-1.15],[2.21,.09,1.02],[2.04,.11,1.11],[.65,.21,.76]],o),g(e,[[.71,.16,.49],[1.84,.115,1.07],[1.67,.124,1.1],[.8,.18,.84]],c),g(e,[[.56,.19,-.17],[.97,1.04,1.07],[1.11,.96,1.42],[.61,.12,1.04]],o),g(e,[[.95,.99,1.08],[1.09,.93,1.4],[1.05,.86,1.37],[.89,.87,.96]],c),h(2.26*e,.062,1.21,.21,.058,.081,e>0?u:c),F(i,p,o,.53*e,.07,.29).scale.set(.254,.245,1.1);for(let t=0;t<4;t++){let n=.23-.01*t;F(i,new E(n,n+.01,.116,14),t%2?a:o,.535*e,.052,.99+.083*t).rotation.x=Math.PI/2}F(i,p,l,.535*e,.05,1.32).scale.set(.155,.155,.16);let t=F(i,new f(.139,.87,13),u,.535*e,.05,1.82);t.rotation.x=Math.PI/2,_.push(t),R(i,n,5431295,.535*e,.056,1.61,1.39,.93)}return F(i,p,a,0,.1,-.38).scale.set(.46,.29,2.1),F(i,p,s,0,.29,-.73).scale.set(.314,.289,.91),h(0,.35,.72,.125,.061,.67,o),h(0,.382,.84,.061,.023,.34,u),{root:i,jet:(e,t)=>{for(let[n,r]of _.entries())r.scale.y=.8+.24*Math.cos(n+e*15)+.85*t,r.position.z=1.36+r.scale.y*.435}}}function te(e,n){let r=P(e),o=P(r,0,.295,.052),s=P(r),l=K(0xf4fcff,.86),u=K(4610404,.6),d=K(2237743,.28),p=I(0xff673a),_=I(0xffe6be),v=new t(1,26,18),y=new m,b=(e,t,n,r,i,a,o,s)=>{let c=F(e,v,s,t,n,r);return c.scale.set(i,a,o),c},x=(e,t,n,r,i)=>F(e,new w(n,r,8,56),i,0,0,t),S=(e,t,n,r,i,a,o,s)=>{let c=F(e,y,s,t,n,r);return c.scale.set(i,a,o),c},C=[[0,-.295],[.062,-.268],[.104,-.185],[.089,-.118],[.165,-.046],[.197,.084],[.176,.126],[.089,.179],[.052,.216],[.044,.269],[0,.292]];F(s,new c(C.map(([e,t])=>new h(e,t)),36),u).scale.z=.72;let T=P(s,0,.016,.119);x(T,0,.098,.017,l),x(T,.009,.074,.009,p),b(T,0,0,.01,.067,.067,.052,d),b(T,0,0,.064,.016,.047,.012,_);let E=R(T,n,0xff6532,0,0,.075,.53,.78),D=P(s,0,.202,-.113);x(D,0,.274,.009,l),x(D,.015,.25,.002,p);let O=P(D);for(let e=0;e<19;e++){let t=j*e/19;S(O,.27*Math.cos(t),.27*Math.sin(t),0,.017,.067,.023,e%5?l:_).rotation.z=t-Math.PI/2}b(o,0,0,-.01,.087,.127,.097,l),b(o,0,.001,.052,.079,.084,.063,d);let A=P(o,0,-.039,.094);for(let e=0;e<5;e++){let t=.03+e*.007;x(A,.011*e,t,.005,e===4?l:u)}b(A,0,0,.039,.037,.039,.009,p),b(A,0,0,.047,.02,.025,.009,d);let N=[],L=[],z=[];for(let e of[-1,1]){let t=P(o,.039*e,.044,.094);b(t,0,0,0,.043,.013,.028,_),b(t,0,0,.024,.004,.012,.008,d),t.rotation.z=e*.37,R(t,n,0xff6223,0,0,.04,.131,.73);let r=P(s,e*.154,.096,.029);b(r,0,0,0,.098,.094,.079,l);let i=P(r);N.push(i),b(i,0,-.136,0,.048,.161,.044,u),b(i,0,-.278,0,.056,.055,.061,l);let a=P(i,0,-.267,.012);L.push(a),b(a,0,-.122,.016,.046,.147,.069,l),b(a,0,-.254,.012,.065,.037,.045,d);for(let e=0;e<5;e++){let t=S(a,(e-2)*.031,-.331,.017,.016,.143-Math.abs(e-2)*.016,.018,l);t.rotation.z=.13*(e-2),t.rotation.x=.25*e-.61}let c=P(s,.078*e,-.218);c.rotation.z=e*.21,b(c,0,-.095,0,.055,.151,.064,l),b(c,0,-.247,-.033,.036,.087,.042,u);for(let t=0;t<5;t++){let n=b(s,.077*e,-.113+t*.035,.079,.089-t*.003,.019,.041,l);n.rotation.z=e*(.38+t*.1)}for(let t=0;t<8;t++){let n=P(s,e*.091,.103-t*.031,-.056);z.push(n);let r=.58-t*.022,i=F(n,new f(.031,r,6),t%2?l:u,e*r*.52,0,0);i.rotation.z=-e*Math.PI/2,b(n,e*r,0,0,.012,.012,.012,t%2?p:_)}}let B=M(124),V=new a(new i(1),new g({color:0x9cadbe,metalness:.43}),145);V.frustumCulled=!1,r.add(V);let H=Array.from({length:V.count},()=>[j*B(),B()-.5,.02+B()*.098,.52+B()*.58]),U=new k,W=-1;function G(e,t,n,r,i,a){let c=a?.42:1,l=Math.sin(e*1.52)*c;o.rotation.set(.16+.18*n,.21*l,.12*Math.sin(e*.83)+.39*n),A.scale.y=.69+.43*n+.21*l+.68*r,A.rotation.x=.16+.37*n,T.rotation.z=e*.46*c,E.material.opacity=.56+.12*l+.24*n,D.rotation.y=.35*l,O.rotation.z=e*.21*c,D.scale.setScalar(1+t*.28+r*.076),N.forEach((t,r)=>{let i=r?1:-1;t.rotation.z=i*(.63+.18*l+n*1.54),t.rotation.x=-.24-.38*Math.sin(e*.83+2*r),L[r].rotation.x=-1.24-.84*n,L[r].rotation.z=-i*(.65+.37*l)}),z.forEach((r,i)=>{let a=i%8,o=i<8?-1:1;r.scale.setScalar(.074+.23*t+.21*n),r.rotation.z=o*(1.15-a*.25+.16*Math.sin(e*.52+a*.35)),r.rotation.y=o*(.21+.46*Math.cos(a+e*.45))});for(let[n,[r,a,o,s]]of H.entries()){let l=e*(n%2==0?.61:-.34)*c+r,u=.48+.11*t+i*.73;U.position.set(Math.cos(l)*u*s,a*1.25,Math.sin(l)*u*s),U.scale.set(o*.31,o*.72,o*.18),U.rotation.set(l,a+l,e*.23),U.updateMatrix(),V.setMatrixAt(n,U.matrix)}if(V.instanceMatrix.needsUpdate=!0,i!==W){W=i;for(let e of[s,o])e.scale.set(Math.max(.004,1-i),1+i*.57,Math.max(.004,1-i))}}return{body:r,pose:G}}var q={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function ne(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(q,e)?q[e]:q[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:J,damp:Y,clamp:X}=S,re={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},ie=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],Z=[3.78,3.37,2.96],Q=8.72,ae=4.25,$=11.6;function oe(t){let n=P(t),r={time:{value:0},safe:{value:0},weight:{value:1}},o=new e({uniforms:r,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
    void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;
    uniform float time,safe,weight;
    void main(){
      float r=length(p),a=atan(p.y,p.x);
      float ripples=sin(a*14.+r*5.+time*2.)*cos(a*5.-r*17.);
      float fringe=exp(-19.*abs(1.-r+.028*ripples));
      float veins=pow(max(0.,cos(17.*r+2.6*ripples-time*3.)),6.);
      float tear=pow(max(0.,cos(a*21.+time*.5+r*.29)),26.);
      float outside=smoothstep(.991,1.061,r)*(1.-smoothstep(3.,7.,r));
      vec3 color=mix(vec3(.02,.39,.61),vec3(.08,.98,.85),safe)*fringe;
      color+=outside*vec3(.63,.08,.008)*(.24+.54*veins+.61*tear);
      gl_FragColor=vec4(color,weight*min(.98,fringe+.49*outside));
      #include <colorspace_fragment>
    }`}),s=F(n,new D(16,16),o);s.renderOrder=1;let c=I(4841983);F(n,new w(1,.018,6,64),c);let l=N(n,new a(new i(1),new g({color:4532777,emissive:5313033}),84));l.frustumCulled=!1;let u=M(881),d=new k,f=Array.from({length:l.count},()=>[u()*j,1.21+u()**1.68*3.91,.042+u()*.16]);function p(e,t,i,a,o,s,u,p){n.visible=!0,n.position.set(t,i,a),n.scale.set(o,s,1),r.time.value=e,r.safe.value=+!!u,r.weight.value=p,c.color.setHex(u?4718562:5555711);for(let[t,[n,r,i]]of f.entries()){let a=n+e*.12;d.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),d.scale.set(i*.35,i,i*4.8),d.rotation.set(e*.46,e*.14,a),d.updateMatrix(),l.setMatrixAt(t,d.matrix)}l.instanceMatrix.needsUpdate=!0}return{rig:n,draw:p}}var se=(e,t)=>{let n=ne(e.lang,e.it),r=L(),i=P(e.scene),a=ee(i,r),o=te(i,r),c=oe(i),l=G(e.scene,e.high,r),u=a.root,d=o.body,f=e.camera,p=Number.isInteger(t?.phase)?X(t.phase,0,3):0,m=p,h=0,g=0,_=0,v=p*407,y=0,b=0,x=0,S=0,C=0,w=!1,T=!1,E=!1,D=!1,O=!1,k=0,j=0,M=0,F=A();A();let I=f.fov,R=N(i,new s(0xff4b19,0,46),0,15,0);function z(t){m=t,h=g=k=0,O=w=T=!1,c.rig.visible=!1,e.cinematic=!0,e.driving=t<3,e.music(t===3?`horizon`:`flight`),t===3?e.sound(`rush`):((t===0||t===p)&&e.say(n.help,4.7),t&&e.sound(`growl`,t===1?-.7:.7)),t!==p&&e.checkpoint({phase:t})}z(p);function B(t,n,r,i,s){let c=f.aspect<.95,p=c?.78:1,h=+!e.reduced,v=15.76+b*.59+r*21.6,T=c?20.2:15.74,E=i*2.35;f.position.set(y*.77,v,n+T+E),f.lookAt(F.set(y*.44+r*4.8,v+1.26+.54*b+3*r,n-34)),f.rotateZ(-.055*x*h),u.position.set(y,$+b+r*21.64+s*4.55,n-s*41),u.scale.setScalar((c?.93:1.04)*(1-s*.97)),u.rotation.set(C*.21+r*.27,-S*.14,-x*(e.reduced?.14:.57)),a.jet(_,j+r);let D=m===3?2:Math.min(2,Math.max(0,m-1+J(k,0,3.66))),O=m===3?Math.max(0,1-r):J(g/Z[m],.13,.56)*(1-J(g/Z[m],.7,.98)),A=m===3?0:O*(D+1)*(e.reduced?3.5:10),N=(66*(1+D*.61)+17*O)*p*(1+r*.47),P=135+D*26-A+r*21;d.position.set(Math.sin(_*.41)*7+r*5.7,N*.29+r*20,n-P),d.rotation.set(.052+.04*O,.12*Math.sin(_*.43),.029*Math.sin(_*.25)),d.scale.setScalar(N*(1-.997*i)),d.visible=i<.992,o.pose(_,D,O,+!!w,i,e.reduced),R.position.set(y,$+b,n-4),R.intensity=M*34,M=Math.max(0,M-t*3),j=Math.max(0,j-t*1.73),l(n,_,f.aspect,Math.min(1,.16+D*.39+r*.14),r,i,s),e.pos.copy(u.position)}function V(t,r){let i=J(g,.76,5.63),a=J(g,5.49,11.69),o=J(g,11.16,14.52);_+=t*(e.reduced?.31:1),v+=t*14*(1-i),y=Y(y,0,2,t),b=Y(b,0,2,t),S=C=0,x=Y(x,0,5,t),e.hud(i<.92?n.orbit:n.horizon,``),!D&&g>.56&&(D=!0,e.line(`alone`,5)),g>6.04&&!O&&(O=!0,e.sound(`rush`,-.19)),B(t,-v,i,a,o),!E&&(g>14.55||r)&&(E=!0,e.done())}return{tick(t){if(E)return;let r=t.dt;if(g+=r,k+=r,m===3){V(r,t.skip);return}let i=ie[m],a=i[h],[o,s]=re[a],l=Z[m]+(e.mild?.42:0),u=X(g/l,0,1),d=o*Q,f=s*ae,p=e.mild?6.6:5.38,D=e.mild?3.74:2.96,A=e=>Math.abs(e)<.21?0:X(e*1.54,-1,1),N=y,P=b;y=Y(y,A(t.right)*Q,3.84,r),b=Y(b,A(t.forward)*ae,4.49,r),S=(y-N)/Math.max(.001,41*r),C=(b-P)/Math.max(.001,34*r),x=Y(x,X(.17*A(t.right)+S,-1,1),12,r);let F=Math.hypot((d-y)/p,(f-b)/D),I=F<1,L=m>0&&h%2==0,R=L&&u>=.19&&u<.44;w!==R&&(w=R,e.sound(R?`pulse`:`rush`,o*.49));let H=L?(u<.19?u:u<.44?.19:u-.25)/.75:u;R||(_+=r);let U=(h+H)/i.length;v=(m+U)*407;let W=-v,G=(1-H)*102;T||(T=!0,e.sound(`click`,o*.75)),!O&&u>.65&&(O=!0,e.sound(I?`chime`:`growl`,o*.61));let K=R?n.stopped:I?`✓`:n.incoming;if(j>.21&&(K=n.skim),e.hud(n.phase[m]+`   `+(h+1)+` / `+i.length,a+`   `+Math.max(.1,Math.ceil((l-g)*10)/10).toFixed(1)+` s   ·   `+K),c.draw(_,d,$+f,W-G,p,D,I,e.mild?.52:.83),B(r,W,0,0,0),u===1){if(I)F>.68?(j=1,e.sound(`rush`,o*.4)):e.sound(`click`,-o*.52);else if(e.hurt(e.mild?143:318+m*32),e.sound(`impact`,o*.57),M=1,e.hp<=0)return;T=O=!1,g=0,++h===i.length&&z(m+1)}},dispose(){e.driving=e.cinematic=!1,f.fov=I}}};export{se as create};