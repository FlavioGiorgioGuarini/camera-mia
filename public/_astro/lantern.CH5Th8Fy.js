import{$n as e,Ar as t,Dt as n,Ft as r,K as i,Yt as a,gr as o,h as s,jr as c,st as l,v as u,vr as d,w as f,wt as p}from"./three.core.BRLmwZql.js";import{t as m}from"./BufferGeometryUtils.CoOK5bLV.js";function h(h,g,_=!1){let v=(e,t,n)=>new c(e,t,n),y=new r({color:0xac6c31,metalness:.71,roughness:.31}),b=new r({color:3748917,metalness:.61,roughness:.39}),x=new r({color:9003078,roughness:.38,metalness:.55}),S=new i,C=new i,w=new i;h.add(S,C),C.position.set(-.56,1.052,.14),C.add(w),w.position.y=-.292;let T=new Map;function E(e,t,n){T.has(e)||T.set(e,new Map);let r=T.get(e);r.has(n)||r.set(n,[]),r.get(n).push(t)}function D(e,t,n,...r){E(e,new d(new s(r),g?28:16,n,g?9:6),t)}let O=(e,t,n=y,r=.003)=>E(w,new o(e,r,6,g?44:24).rotateX(Math.PI/2).translate(0,t,0),n);function k(e,...n){E(w,new l(n.map(([e,n])=>new t(e,n)),g?48:24),e)}if(!_){D(S,b,.016,v(-.999,.654,.14),v(-1.014,.96,.14),v(-.932,1.109,.14),v(-.657,1.127,.14),v(-.56,1.084,.14)),D(S,x,.009,v(-1.012,.847,.14),v(-.973,1.037,.14),v(-.884,1.09,.14),v(-.698,1.127,.14));for(let e=0;e<5;e++)E(S,new o(.051,.006,6,20).translate(-1.012,.712,.11+e*.015),e%2?b:y);E(S,new o(.021,.005,7,24).translate(-.56,1.067,.14),y)}E(w,new o(.015,.004,7,20).rotateY(1.57).translate(0,.281,0),y),D(w,b,.0045,v(-.089,.117,0),v(-.091,.192,0),v(-.06,.241,0),v(0,.268,0),v(.06,.241,0),v(.091,.192,0),v(.089,.117,0)),k(b,[.001,.187],[.035,.187],[.041,.175],[.046,.164],[.048,.147],[.097,.12],[.098,.114],[.077,.109],[.001,.109]),k(b,[.001,-.105],[.087,-.105],[.092,-.114],[.099,-.139],[.098,-.158],[.088,-.165],[.001,-.165]),k(y,[.001,-.06],[.023,-.06],[.024,-.078],[.05,-.092],[.051,-.108]);for(let[e,t]of[[.035,.189],[.047,.157],[.098,.116],[.076,.105],[.09,-.105],[.096,-.131],[.1,-.156]])O(e,t);for(let e=0;e<16;e++){let t=e*Math.PI/8;E(w,new f(.004,.004,.004,6).rotateX(1.57).translate(0,.166,.046).rotateY(t),b),e%2==0&&D(w,x,.0028,...[-.108,-.052,.043,.115].map(e=>{let n=.092-.01*e/.17;return v(Math.sin(t)*n,e,Math.cos(t)*n)}))}for(let e of[-1,1])D(w,y,.007,v(.09*e,-.133,0),v(.113*e,-.098,0),v(.109*e,.11,0),v(.087*e,.128,0));let A={value:new u(0xff9947)},j={value:1},M={value:new c},N=new e({uniforms:{glow:A,burn:j,lean:M},vertexShader:`
   uniform vec3 lean;
   varying float height,edge;
   void main(){
    vec3 pos=position;
    float h=clamp((pos.y+.06)/.141,0.,1.);
    pos+=lean*(h*h);
    vec4 p=modelViewMatrix*vec4(pos,1.);
    height=h;
    edge=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:`
   uniform vec3 glow;
   uniform float burn;
   varying float height,edge;
   void main(){
    float core=smoothstep(.04,.37,height)*(1.-smoothstep(.41,.9,height))*edge;
    vec3 col=mix(vec3(.026,.11,.44),glow,smoothstep(.03,.24,height));
    col=mix(col,vec3(1.,.98,.82),core*.91)*(.62+1.6*edge)*burn;
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});N.name=`Wick`,k(N,[.003,-.06],[.014,-.052],[.023,-.026],[.021,-.006],[.013,.018],[.006,.052],[0,.081]);let P=new e({uniforms:{tint:A,burn:j},transparent:!0,depthWrite:!1,vertexShader:`
    varying vec3 eye,n;varying vec2 v;
    void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     eye=cameraPosition-p.xyz;n=mat3(modelMatrix)*normal;v=uv;
     gl_Position=projectionMatrix*viewMatrix*p;
    }
  `,fragmentShader:`
    varying vec3 eye,n;varying vec2 v;uniform vec3 tint;uniform float burn;
    void main(){
     float edge=pow(1.-clamp(dot(normalize(n),normalize(eye)),0.,1.),2.);
     float phase=v.y*81.6814;
     float relief=1.-smoothstep(1.3,4.,fwidth(phase));
     float rib=.5+.5*cos(phase)*relief;
     float hot=exp(-6.*abs(v.y-.39));
     vec3 ray=reflect(-normalize(eye),normalize(n+vec3(0.,.042*sin(phase)*relief,0.)));
     float horizon=1.-smoothstep(.0,.13,abs(ray.y-.025));
     float glint=pow(max(0.,dot(ray,normalize(vec3(-.69,.06,-.72)))),24.);
     vec3 sky=mix(vec3(.009,.039,.056),vec3(.27,.43,.57),smoothstep(-.06,.22,ray.y));
     vec3 col=tint*burn*(.21+hot)*(.54+.56*rib)+sky*(.25+.81*edge);
     col+=vec3(.97,.68,.38)*(.19*horizon+.74*glint)*(.5+rib);
     gl_FragColor=vec4(col,clamp(.36+.51*edge+.09*rib,.0,.96));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }
  `});k(P,[.076,-.104],[.081,-.074],[.078,-.01],[.073,.07],[.065,.111]);let F=new a(0xff9641,1.37,3.8);w.add(F);for(let[e,t]of T)for(let[r,i]of t){r!==P&&(r.side=2);let t=m(i);e.add(new n(t,r)),i.forEach(e=>e.dispose())}let I=new t,L=new t,R=new t;return{body:w,light:F,hinge:C,immerse(e){A.value.copy(F.color),j.value=.21+.79*Math.exp(-6*e),M.value.set(0,-.071*p.smoothstep(e,0,.62),0)},tick(e,t,n,r,i){let a=Math.exp(-Math.max(e-n,0)*2.65),o=i?0:.036*Math.sin(e*23)+.029*Math.sin(e*17.28)+.025*Math.cos(e*7.1),s=i?0:p.smoothstep(e,67,76);R.set(-h.rotation.x+s*.31,-h.rotation.z+s*.045*Math.sin(e*3));let c=Math.min(.05,Math.max(0,t))/3;for(let e=0;e<3;e++)L.x+=(33.6*(R.x-I.x)-2.34*L.x)*c,L.y+=(33.6*(R.y-I.y)-2.34*L.y)*c,I.addScaledVector(L,c);C.rotation.set(i?0:I.x,0,i?0:I.y),F.intensity=1.42+o+a*3.1,F.color.setHex(r?6482654:0xff9947),A.value.copy(F.color),j.value=1+o+a*1.1,i?M.value.set(0,0,0):M.value.set(.006*Math.sin(e*7.2)-.026*I.y,.09*o-.016*s,.004*Math.cos(e*9.12)+.026*I.x+.014*s)}}}export{h as t};