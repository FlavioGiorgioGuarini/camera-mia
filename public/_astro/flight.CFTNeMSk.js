import{$t as e,Dt as t,Et as n,G as r,Ht as i,N as a,O as o,P as s,Qt as c,S as l,Xt as u,Z as d,_ as f,bt as p,ct as m,dn as h,h as g,it as _,j as v,jt as y,l as b,ot as x,pt as S,rn as C,s as w,st as T,un as E,v as D,y as O,z as k}from"./three.module.tbNx42v-.js";var A=(e=0,t=0,n=0)=>new h(e,t,n),j=Math.PI*2;function M(e){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function N(e,t,n=0,r=0,i=0){return e.add(t),t.position.set(n,r,i),t}function P(e,t=0,n=0,r=0){return N(e,new v,t,n,r)}function F(e,t,n,r=0,i=0,a=0){return N(e,new T(t,n),r,i,a)}function I(e){return new m({color:e})}function L(){let e=new Uint8Array(16384);for(let t=0;t<4096;t++){let n=Math.hypot(t%64-31.5,Math.floor(t/64)-31.5)/32;e[t*4]=e[t*4+1]=e[t*4+2]=255,e[t*4+3]=255*Math.max(0,1-n)**2.4}let t=new O(e,64,64);return t.magFilter=t.minFilter=d,t.needsUpdate=!0,t}function R(t,n,r,i,a,o,s,l){let u=new e({map:n,color:r,depthWrite:!1,transparent:!0,opacity:l,blending:2}),d=N(t,new c(u),i,a,o);return d.scale.setScalar(s),d}var z=`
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
}`,W=class{list=[];add(e,t,n,r,i,a,o=0){this.list.push(new x().compose(A(e,t,n),new y().setFromAxisAngle(A(0,1,0),o),A(r,i,a)))}connect(e,t,n){let r=t.clone().sub(e),i=r.length();this.list.push(new x().compose(e.clone().lerp(t,.5),new y().setFromUnitVectors(A(0,1,0),r.normalize()),A(n,i,n)))}flush(e,t){let n=N(e,new k(new w,t,this.list.length));return this.list.forEach((e,t)=>n.setMatrixAt(t,e)),n.computeBoundingSphere(),n}};function G(e,t,r){let o={clock:{value:0},night:{value:0},escape:{value:0},lens:{value:0},ending:{value:0},aspect:{value:1}},s=F(e,new n(2,2),new i({uniforms:o,depthWrite:!1,depthTest:!1,vertexShader:`varying vec2 viewPlane;void main(){viewPlane=position.xy;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:B}));s.frustumCulled=!1,s.renderOrder=-500;let c=P(e),d=new S({color:5657702,metalness:.25,roughness:.65}),p=new S({color:8548450}),m=F(c,new n(800,840),new i({uniforms:o,transparent:!0,depthWrite:!1,fragmentShader:V,vertexShader:`varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`}));m.rotation.x=-Math.PI*.5,m.renderOrder=-5;let h=N(e,new a(0xffebdb,3490917,1.53)),g=N(e,new l(0xffad63,2.77),-30,55,-50),_=M(9537),v=I(0xff994d),y=new W,b=new W,x=new W,C=new W;for(let e=70;e>-1480;e-=15)for(let n of[-1,1]){let r=38+(9*Math.sin(e*.038+n*2)+7*Math.cos(e*.051)),i=Math.sin(e*.058+n*.8)+.5*Math.sin(e*.12);if(i>-.36){b.add(n*(r+42),.59,e,94,1.29,15.2);for(let t=0;t<6;t++)C.add(n*(r-5.06),1.43,e+t*2.52-6.6,.16,.17,.24)}for(let a=0;a<(t?8:5);a++){if(a<3&&i<=-.36||a===0&&_()<.37)continue;let t=n*(r+16*a),o=7+_()*7,s=7+_()*6.7,c=7+_()**1.8*(a<2?63:101);y.add(t,c*.5+.15,e,o,c,s),c>30&&(y.add(t,c+1.64,e,o*.69,3.3,s*.69),C.add(t+o*.29,c+3.41,e+.2,.32,.19,.32)),_()<.38&&x.add(t,c+4.4,e,.15,9,.15)}}function T(e,t,n){let i=0,a=n?[18,16,34,11,8,7,5,4]:[10,12,12,12,12,12,12,12];for(let[r,o]of a.entries()){let a=n?[24,19,15,12,9,7,4,2][r]:18-r*.88;y.add(e,i+o*.5,t,a,o,a*.85,n?0:r*.099),(n||r===7)&&C.add(e,i+o,t,a,.16,a*.85),i+=o}x.add(e,i+7.5,t,.46,15,.46),C.add(e,i+15,t,.52,.76,.52),R(c,r,0xff8844,e,i+15,t,4,.81)}T(-43,-153,!0),T(44,-487,!1),T(38,-803,!0);for(let e of[-126,-361,-595,-838,-1095]){x.add(0,26,e,208,1.31,7.55);for(let t of[-1,1]){let n=t*22;for(let t of[-1,1]){b.add(n+t*3.1,25,e,2.53,50,5.1),C.add(n+t*3.1,50.2,e,.79,.43,.89);for(let r=0;r<20;r++)x.add(n+t*3.1,r*2.52,e,2.64,.18,5.3)}for(let t of[26,41,48])b.add(n,t,e,9,2,5.27);for(let r of[-1,1]){let i=i=>A(n+t*i*59,28+20*(i-1)**2,e+r*2.8),a=t=>A(Math.sign(n)*t*22,31+17*t*t,e+r*2.8);for(let e=0;e<26;e++)for(let[t,n]of[i,a].entries()){let r=n(e/26),i=n((e+1)/26);x.connect(r,i,.32),x.connect(r,A(r.x,26,r.z),.094),t&&e%3!=0||C.add(i.x,i.y,i.z,.23,.21,.23)}}}}let E=new S({color:6136460,roughness:.82}),O=P(c,23,0,-46);F(O,new D(11,15,2,11),p,0,.9),F(O,new D(4,6,6,4),p,0,4),F(O,new D(1.57,3.36,12,15),E,0,13),F(O,new u(1.28,12,10),E,0,20);for(let e=-3;e<=3;e++)F(O,new f(.19,2.7,6),E,1.6*Math.sin(e*.47),20+.98*Math.cos(e*.47)).rotation.z=-e*.47;return F(O,new D(.63,1.09,7.6,12),E,-2.14,21).rotation.z=.34,F(O,new w(1.82,3.4,1.4),E,1.96,17,1.4).rotation.z=-.42,F(O,new u(.97,12,12),v,-3.45,25),R(O,r,0xff9f40,-3.45,25.3,0,7,.89),y.flush(c,new i({uniforms:o,vertexShader:H,fragmentShader:U})),t&&y.flush(c,new i({uniforms:o,defines:{MIRROR:1},side:1,vertexShader:H,fragmentShader:U})),x.flush(c,d),b.flush(c,p),C.flush(c,v),(e,t,n,r,i,a,s)=>{o.clock.value=t,o.aspect.value=n,o.night.value=r,o.escape.value=i,o.lens.value=a,o.ending.value=s,m.position.z=e,c.visible=i<1,h.intensity=1.53+i*.58,g.intensity=2.77-r*1.23}}function K(e,t=.5){return new i({uniforms:{tint:{value:new g(e)},finish:{value:t}},vertexShader:`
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
      }`})}function ee(e,t){let n=P(e),r=K(0xb9c9d4),i=K(4540756),a=K(4282478,.9),s=I(4779420),c=I(0xb7f9ff),l=I(2480633),d=new w,p=new u(1,16,14),m=(e,t,r,i,a,o,s)=>{let c=F(n,d,s,e,t,r);return c.scale.set(i,a,o),c};function h(e,t,r){let i=[],a=[];for(let n of[0,-.077])for(let[r,a,o]of t)i.push(e*r,a+n,o);let s=t.length;for(let e=1;e<s-1;e++)a.push(0,e,e+1,s,s+e+1,s+e);for(let e=0;e<s;e++){let t=(e+1)%s;a.push(e,s+e,s+t,e,s+t,t)}let c=new b;c.setAttribute(`position`,new o(i,3)),c.setIndex(a),c.computeVertexNormals(),r.side=2,F(n,c,r)}let g=[];for(let e of[-1,1]){h(e,[[.15,.095,-2.16],[2.43,.04,1.14],[2.31,.04,1.37],[.33,.16,.9]],r),h(e,[[.58,.13,-1.15],[2.21,.09,1.02],[2.04,.11,1.11],[.65,.21,.76]],i),h(e,[[.71,.16,.49],[1.84,.115,1.07],[1.67,.124,1.1],[.8,.18,.84]],s),h(e,[[.56,.19,-.17],[.97,1.04,1.07],[1.11,.96,1.42],[.61,.12,1.04]],i),h(e,[[.95,.99,1.08],[1.09,.93,1.4],[1.05,.86,1.37],[.89,.87,.96]],s),m(2.26*e,.062,1.21,.21,.058,.081,e>0?l:s),F(n,p,i,.53*e,.07,.29).scale.set(.254,.245,1.1);for(let t=0;t<4;t++){let a=.23-.01*t;F(n,new D(a,a+.01,.116,14),t%2?r:i,.535*e,.052,.99+.083*t).rotation.x=Math.PI/2}F(n,p,c,.535*e,.05,1.32).scale.set(.155,.155,.16);let a=F(n,new f(.139,.87,13),l,.535*e,.05,1.82);a.rotation.x=Math.PI/2,g.push(a),R(n,t,5431295,.535*e,.056,1.61,1.39,.93)}return F(n,p,r,0,.1,-.38).scale.set(.46,.29,2.1),F(n,p,a,0,.29,-.73).scale.set(.314,.289,.91),m(0,.35,.72,.125,.061,.67,i),m(0,.382,.84,.061,.023,.34,l),{root:n,jet:(e,t)=>{for(let[n,r]of g.entries())r.scale.y=.8+.24*Math.cos(n+e*15)+.85*t,r.position.z=1.36+r.scale.y*.435}}}function te(e,t){let n=P(e),i=P(n,0,.295,.052),a=P(n),o=K(0xf4fcff,.86),c=K(4610404,.6),l=K(2237743,.28),d=I(0xff673a),m=I(0xffe6be),h=new u(1,26,18),g=new w,_=(e,t,n,r,i,a,o,s)=>{let c=F(e,h,s,t,n,r);return c.scale.set(i,a,o),c},v=(e,t,n,r,i)=>F(e,new C(n,r,8,56),i,0,0,t),y=(e,t,n,r,i,a,o,s)=>{let c=F(e,g,s,t,n,r);return c.scale.set(i,a,o),c},b=[[0,-.295],[.062,-.268],[.104,-.185],[.089,-.118],[.165,-.046],[.197,.084],[.176,.126],[.089,.179],[.052,.216],[.044,.269],[0,.292]];F(a,new r(b.map(([e,t])=>new E(e,t)),36),c).scale.z=.72;let x=P(a,0,.016,.119);v(x,0,.098,.017,o),v(x,.009,.074,.009,d),_(x,0,0,.01,.067,.067,.052,l),_(x,0,0,.064,.016,.047,.012,m);let T=R(x,t,0xff6532,0,0,.075,.53,.78),D=P(a,0,.202,-.113);v(D,0,.274,.009,o),v(D,.015,.25,.002,d);let O=P(D);for(let e=0;e<19;e++){let t=j*e/19;y(O,.27*Math.cos(t),.27*Math.sin(t),0,.017,.067,.023,e%5?o:m).rotation.z=t-Math.PI/2}_(i,0,0,-.01,.087,.127,.097,o),_(i,0,.001,.052,.079,.084,.063,l);let A=P(i,0,-.039,.094);for(let e=0;e<5;e++){let t=.03+e*.007;v(A,.011*e,t,.005,e===4?o:c)}_(A,0,0,.039,.037,.039,.009,d),_(A,0,0,.047,.02,.025,.009,l);let N=[],L=[],z=[];for(let e of[-1,1]){let n=P(i,.039*e,.044,.094);_(n,0,0,0,.043,.013,.028,m),_(n,0,0,.024,.004,.012,.008,l),n.rotation.z=e*.37,R(n,t,0xff6223,0,0,.04,.131,.73);let r=P(a,e*.154,.096,.029);_(r,0,0,0,.098,.094,.079,o);let s=P(r);N.push(s),_(s,0,-.136,0,.048,.161,.044,c),_(s,0,-.278,0,.056,.055,.061,o);let u=P(s,0,-.267,.012);L.push(u),_(u,0,-.122,.016,.046,.147,.069,o),_(u,0,-.254,.012,.065,.037,.045,l);for(let e=0;e<5;e++){let t=y(u,(e-2)*.031,-.331,.017,.016,.143-Math.abs(e-2)*.016,.018,o);t.rotation.z=.13*(e-2),t.rotation.x=.25*e-.61}let p=P(a,.078*e,-.218);p.rotation.z=e*.21,_(p,0,-.095,0,.055,.151,.064,o),_(p,0,-.247,-.033,.036,.087,.042,c);for(let t=0;t<5;t++){let n=_(a,.077*e,-.113+t*.035,.079,.089-t*.003,.019,.041,o);n.rotation.z=e*(.38+t*.1)}for(let t=0;t<8;t++){let n=P(a,e*.091,.103-t*.031,-.056);z.push(n);let r=.58-t*.022,i=F(n,new f(.031,r,6),t%2?o:c,e*r*.52,0,0);i.rotation.z=-e*Math.PI/2,_(n,e*r,0,0,.012,.012,.012,t%2?d:m)}}let B=M(124),V=new k(new s(1),new S({color:0x9cadbe,metalness:.43}),145);V.frustumCulled=!1,n.add(V);let H=Array.from({length:V.count},()=>[j*B(),B()-.5,.02+B()*.098,.52+B()*.58]),U=new p,W=-1;function G(e,t,n,r,o,s,c=0){let l=s?.42:1,u=Math.sin(e*1.52)*l;i.rotation.set(.16+.18*n,.21*u,.12*Math.sin(e*.83)+.39*n);let d=c*l;A.scale.y=.69+.43*n+.21*u+.68*r+.39*d,A.rotation.x=.16+.37*n+.15*d,i.rotation.x-=.056*d,x.rotation.z=e*.46*l,T.material.opacity=Math.min(1,.56+.12*u+.24*n+.16*d),D.rotation.y=.35*u,O.rotation.z=e*.21*l,D.scale.setScalar(1+t*.28+r*.076),N.forEach((t,r)=>{let i=r?1:-1;t.rotation.z=i*(.63+.18*u+n*1.54),t.rotation.x=-.24-.38*Math.sin(e*.83+2*r),L[r].rotation.x=-1.24-.84*n,L[r].rotation.z=-i*(.65+.37*u)}),z.forEach((r,i)=>{let a=i%8,o=i<8?-1:1;r.scale.setScalar(.074+.23*t+.21*n),r.rotation.z=o*(1.15-a*.25+.16*Math.sin(e*.52+a*.35)),r.rotation.y=o*(.21+.46*Math.cos(a+e*.45))});for(let[n,[r,i,a,s]]of H.entries()){let c=e*(n%2==0?.61:-.34)*l+r,u=.48+.11*t+o*.73;U.position.set(Math.cos(c)*u*s,i*1.25,Math.sin(c)*u*s),U.scale.set(a*.31,a*.72,a*.18),U.rotation.set(c,i+c,e*.23),U.updateMatrix(),V.setMatrixAt(n,U.matrix)}if(V.instanceMatrix.needsUpdate=!0,o!==W){W=o;for(let e of[a,i])e.scale.set(Math.max(.004,1-o),1+o*.57,Math.max(.004,1-o))}}return{body:n,pose:G}}var q={it:[`New York sommersa`,`L’ora immobile`,`Il lamento`,`Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.`,`Tempo fermo · puoi ancora virare`,`Onda in arrivo`,`Sfiorato`,`Oltre l’atmosfera`,`Orizzonte degli eventi`],en:[`Drowned New York`,`The still hour`,`The keening`,`Follow the arrow with the arrow keys or stick. Fly through the blue ring.`,`Time stopped · you can still turn`,`Wave incoming`,`Close call`,`Beyond the atmosphere`,`Event horizon`],fr:[`New York engloutie`,`L’heure immobile`,`La plainte`,`Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.`,`Temps figé · tu peux encore virer`,`Vague imminente`,`De justesse`,`Au-delà de l’atmosphère`,`Horizon des événements`],es:[`Nueva York sumergida`,`La hora inmóvil`,`El lamento`,`Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.`,`Tiempo detenido · aún puedes girar`,`Se acerca la onda`,`Por poco`,`Más allá de la atmósfera`,`Horizonte de sucesos`],ja:[`水没したニューヨーク`,`止まった時`,`慟哭`,`矢印キーかスティックで矢印に従い、青い輪をくぐれ。`,`時が止まった。まだ旋回できる`,`衝撃波接近`,`間一髪`,`大気圏の彼方`,`事象の地平面`],uk:[`Затоплений Нью-Йорк`,`Нерухома година`,`Голосіння`,`Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.`,`Час зупинився · ще можна повертати`,`Хвиля наближається`,`Ледь розминулися`,`За межами атмосфери`,`Горизонт подій`],ru:[`Затопленный Нью-Йорк`,`Застывший час`,`Плач`,`Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.`,`Время застыло · ещё можно свернуть`,`Волна приближается`,`Едва разминулись`,`За пределами атмосферы`,`Горизонт событий`],pl:[`Zatopiony Nowy Jork`,`Nieruchoma godzina`,`Lament`,`Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.`,`Czas stanął · wciąż możesz skręcać`,`Fala nadciąga`,`O włos`,`Poza atmosferą`,`Horyzont zdarzeń`],"pt-BR":[`Nova York submersa`,`A hora imóvel`,`O lamento`,`Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.`,`Tempo parado · você ainda pode virar`,`Onda se aproximando`,`Por pouco`,`Além da atmosfera`,`Horizonte de eventos`],ar:[`نيويورك الغارقة`,`الساعة الساكنة`,`النحيب`,`اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.`,`توقف الزمن · لا يزال بإمكانك الانعطاف`,`موجة تقترب`,`نجوت بصعوبة`,`خارج الغلاف الجوي`,`أفق الحدث`],he:[`ניו יורק השקועה`,`השעה שקפאה`,`הקינה`,`עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.`,`הזמן עצר · עדיין אפשר לפנות`,`הגל מתקרב`,`כמעט נפגעת`,`מעבר לאטמוספרה`,`אופק האירועים`],"zh-Hans":[`沉没的纽约`,`凝固的时刻`,`哀鸣`,`用方向键或摇杆跟随箭头，穿过蓝色圆环。`,`时间静止了，你仍能转向`,`冲击波来袭`,`擦身而过`,`飞出大气层`,`事件视界`],ko:[`물에 잠긴 뉴욕`,`멈춘 시간`,`통곡`,`방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.`,`시간이 멈췄지만 아직 방향을 바꿀 수 있어요`,`충격파 접근 중`,`아슬아슬한 회피`,`대기권 너머`,`사건의 지평선`],sw:[`New York iliyozama`,`Saa iliyoganda`,`Kilio`,`Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.`,`Muda umesimama · bado unaweza kugeuka`,`Wimbi linakaribia`,`Umenusurika`,`Nje ya angahewa`,`Upeo wa matukio`]};function ne(e,t){let[n,r,i,a,o,s,c,l,u]=e&&Object.hasOwn(q,e)?q[e]:q[t?`it`:`en`];return{phase:[n,r,i],help:a,stopped:o,incoming:s,skim:c,orbit:l,horizon:u}}var{smoothstep:J,damp:Y,clamp:X}=_,re={"←":[-1,0],"→":[1,0],"↖":[-1,1],"↗":[1,1],"↘":[1,-1],"↙":[-1,-1]},ie=[`→←↗↙→`,`↖↘↗←↙↘`,`←↗↖↘↙→↗`],Z=[3.78,3.37,2.96],Q=8.72,ae=4.25,$=11.6;function oe(e){let t=P(e),r={time:{value:0},safe:{value:0},weight:{value:1}},a=new i({uniforms:r,depthWrite:!1,transparent:!0,side:2,vertexShader:`varying vec2 p;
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
    }`}),o=F(t,new n(16,16),a);o.renderOrder=1;let c=I(4841983);F(t,new C(1,.018,6,64),c);let l=N(t,new k(new s(1),new S({color:4532777,emissive:5313033}),84));l.frustumCulled=!1;let u=M(881),d=new p,f=Array.from({length:l.count},()=>[u()*j,1.21+u()**1.68*3.91,.042+u()*.16]);function m(e,n,i,a,o,s,u,p){t.visible=!0,t.position.set(n,i,a),t.scale.set(o,s,1),r.time.value=e,r.safe.value=+!!u,r.weight.value=p,c.color.setHex(u?4718562:5555711);for(let[t,[n,r,i]]of f.entries()){let a=n+e*.12;d.position.set(Math.cos(a)*r,Math.sin(a)*r,1.26*Math.sin(a*4)),d.scale.set(i*.35,i,i*4.8),d.rotation.set(e*.46,e*.14,a),d.updateMatrix(),l.setMatrixAt(t,d.matrix)}l.instanceMatrix.needsUpdate=!0}return{rig:t,draw:m}}var se=(e,n)=>{let r=ne(e.lang,e.it),i=L(),a=P(e.scene),o=ee(a,i),s=te(a,i),c=oe(a),l=G(e.scene,e.high,i),u=o.root,d=s.body,f=e.camera,p=Number.isInteger(n?.phase)?X(n.phase,0,3):0,m=p,h=0,g=0,_=0,v=p*407,y=0,b=0,x=0,S=0,C=0,w=!1,T=!1,E=!1,D=!1,O=!1,k=0,j=0,M=0,F=A();A();let I=f.fov,R=N(a,new t(0xff4b19,0,46),0,15,0);function z(t){m=t,h=g=k=0,O=w=T=!1,c.rig.visible=!1,e.cinematic=!0,e.driving=t<3,e.music(t===3?`horizon`:`flight`),t===3?e.sound(`rush`):((t===0||t===p)&&e.say(r.help,4.7),t&&e.sound(`growl`,t===1?-.7:.7)),t!==p&&e.checkpoint({phase:t})}z(p);function B(t,n,r,i,a){let c=f.aspect<.95,p=c?.78:1,h=+!e.reduced,v=15.76+b*.59+r*21.6,T=c?20.2:15.74,E=i*2.35;f.position.set(y*.77,v,n+T+E),f.lookAt(F.set(y*.44+r*4.8,v+1.26+.54*b+3*r,n-34)),f.rotateZ(-.055*x*h),u.position.set(y,$+b+r*21.64+a*4.55,n-a*41),u.scale.setScalar((c?.93:1.04)*(1-a*.97)),u.rotation.set(C*.21+r*.27,-S*.14,-x*(e.reduced?.14:.57)),o.jet(_,j+r);let D=m===3?2:Math.min(2,Math.max(0,m-1+J(k,0,3.66))),O=m===3?Math.max(0,1-r):J(g/Z[m],.13,.56)*(1-J(g/Z[m],.7,.98)),A=m===3?0:O*(D+1)*(e.reduced?3.5:10),N=(66*(1+D*.61)+17*O)*p*(1+r*.47),P=135+D*26-A+r*21;d.position.set(Math.sin(_*.41)*7+r*5.7,N*.29+r*20,n-P),d.rotation.set(.052+.04*O,.12*Math.sin(_*.43),.029*Math.sin(_*.25)),d.scale.setScalar(N*(1-.997*i)),d.visible=i<.992,s.pose(_,D,O,+!!w,i,e.reduced,e.audio?.vocalPower?.()??0),R.position.set(y,$+b,n-4),R.intensity=M*34,M=Math.max(0,M-t*3),j=Math.max(0,j-t*1.73),l(n,_,f.aspect,Math.min(1,.16+D*.39+r*.14),r,i,a),e.pos.copy(u.position)}function V(t,n){let i=J(g,.76,5.63),a=J(g,5.49,11.69),o=J(g,11.16,14.52);_+=t*(e.reduced?.31:1),v+=t*14*(1-i),y=Y(y,0,2,t),b=Y(b,0,2,t),S=C=0,x=Y(x,0,5,t),e.hud(i<.92?r.orbit:r.horizon,``),!D&&g>.56&&(D=!0,e.line(`alone`,Math.max(3.2,e.audio?.takeLength?.()??5))),g>6.04&&!O&&(O=!0,e.sound(`rush`,-.19)),B(t,-v,i,a,o),!E&&(g>14.55||n)&&(E=!0,e.done())}return{tick(t){if(E)return;let n=t.dt;if(g+=n,k+=n,m===3){V(n,t.skip);return}let i=ie[m],a=i[h],[o,s]=re[a],l=Z[m]+(e.mild?.42:0),u=X(g/l,0,1),d=o*Q,f=s*ae,p=e.mild?6.6:5.38,D=e.mild?3.74:2.96,A=e=>Math.abs(e)<.21?0:X(e*1.54,-1,1),N=y,P=b;y=Y(y,A(t.right)*Q,3.84,n),b=Y(b,A(t.forward)*ae,4.49,n),S=(y-N)/Math.max(.001,41*n),C=(b-P)/Math.max(.001,34*n),x=Y(x,X(.17*A(t.right)+S,-1,1),12,n);let F=Math.hypot((d-y)/p,(f-b)/D),I=F<1,L=m>0&&h%2==0,R=L&&u>=.19&&u<.44;w!==R&&(w=R,e.sound(R?`pulse`:`rush`,o*.49));let H=L?(u<.19?u:u<.44?.19:u-.25)/.75:u;R||(_+=n);let U=(h+H)/i.length;v=(m+U)*407;let W=-v,G=(1-H)*102;T||(T=!0,e.sound(`click`,o*.75)),!O&&u>.65&&(O=!0,e.sound(I?`chime`:`growl`,o*.61));let K=R?r.stopped:I?`✓`:r.incoming;if(j>.21&&(K=r.skim),e.hud(r.phase[m]+`   `+(h+1)+` / `+i.length,a+`   `+Math.max(.1,Math.ceil((l-g)*10)/10).toFixed(1)+` s   ·   `+K),c.draw(_,d,$+f,W-G,p,D,I,e.mild?.52:.83),B(n,W,0,0,0),u===1){if(I)F>.68?(j=1,e.sound(`rush`,o*.4)):e.sound(`click`,-o*.52);else if(e.hurt(e.mild?143:318+m*32),e.sound(`impact`,o*.57),M=1,e.hp<=0)return;T=O=!1,g=0,++h===i.length&&z(m+1)}},dispose(){e.driving=e.cinematic=!1,f.fov=I}}};export{se as create};