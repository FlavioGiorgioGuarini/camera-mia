import{B as e,Ot as t,Pr as n,br as r,d as i,dr as a,en as o,h as s,l as c,tr as l,u,v as d,vr as f,w as p}from"./three.core.BdVQHfVD.js";import{t as m}from"./BufferGeometryUtils.Cfxe5GQ3.js";var h=1512487,g=5857404,_=0xffe6bd,v=0xeaa05e;function y(){return new l({uniforms:{silence:{value:0},beat:{value:0}},vertexShader:`
   attribute float finish;
   attribute vec3 pigment;
   varying vec3 base,N,V;
   varying float kind;
   void main(){
    vec4 p=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
     mat3 m=mat3(instanceMatrix);
     n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
     p=instanceMatrix*p;
    #endif
    vec4 v=modelViewMatrix*p;
    N=normalMatrix*n;V=-v.xyz;
    base=pigment;
    #ifdef USE_INSTANCING_COLOR
     if(finish>3.5)base*=instanceColor;
    #endif
    kind=finish;
    gl_Position=projectionMatrix*v;
   }`,fragmentShader:`
   varying vec3 base,N,V;
   varying float kind;
   uniform float silence,beat;
   void main(){
    vec3 normal=normalize(N),eye=normalize(V);
    vec3 key=normalize(vec3(-.72,.87,.53));
    vec3 hot=mix(vec3(.065,.82,.95),vec3(1.,.017,.043),silence);
    vec3 edge=mix(vec3(.97,.062,.28),vec3(1.,.33,.07),silence);
    float d=dot(key,normal);
    float tone=.19+.26*smoothstep(-.19,-.12,d)+.47*smoothstep(.35,.38,d)+.29*smoothstep(.8,.87,d);
    float r=clamp(dot(eye,normal),0.,1.);
    float ink=1.-smoothstep(.10,.24,r);
    vec3 reflected=reflect(-eye,normal);
    float strip=abs(reflected.y+.24*reflected.x);
    float sheen=smoothstep(.75,.92,strip)*.22 + .62*smoothstep(.94,.99,strip);
    float polish=kind>.5&&kind<1.5?1.:.28;
    float rim=pow(1.-r,2.);
    vec3 light=mix(hot,edge,smoothstep(-.6,.6,normal.x));
    float spec=pow(max(0.,dot(normal,normalize(eye+key))),28.);
    vec3 color=base*tone + (.044+.057*beat)*light;
    color+=polish*(.56*spec+.78*sheen*light);
    color+=rim*(.48+polish*.62)*light;
    // Screen-space print shadow only on shaded faces.
    vec2 grid=mat2(.866,.5,-.5,.866)*gl_FragCoord.xy/4.;
    float dotInk=1.-smoothstep(.1,.34,length(fract(grid)-.5));
    color*=1.-dotInk*.36*(1.-smoothstep(-.62,.31,d));
    color=mix(color,vec3(.011,.005,.023),ink*.8);
    float closeup=silence*(1.-smoothstep(1.7,4.,length(V)));
    vec3 split=mix(vec3(.135,.085,.13),vec3(.95,.83,.76),smoothstep(.08,.27,d));
    color*=mix(vec3(1.),split,closeup);
    if(kind>1.5&&kind<2.5)color=base*(1.12+.32*beat);
    if(kind>2.5&&kind<3.5)color=hot*(1.38+beat*.38)+base*.09;
    color=mix(color,vec3(.024,.01,.045),1.-exp(-.00135*dot(V,V)));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`})}var b=class{parts=[];c=new d;put(e,t,n=0,r=0,i=0,a=0,o=0,s=0,c=0){o&&e.rotateX(o),s&&e.rotateY(s),c&&e.rotateZ(c),e.translate(r,i,a),e.deleteAttribute(`uv`);let l=e.getAttribute(`position`).count,d=new Float32Array(l*3);this.c.setHex(t);for(let e=0;e<l;e++)this.c.toArray(d,3*e);return e.setAttribute(`pigment`,new u(d,3)),e.setAttribute(`finish`,new u(new Float32Array(l).fill(n),1)),this.parts.push(e),this}oval(e,t,n,r,i,o,s,c=0,l=10){return this.put(new a(1,l,Math.max(4,l>>1)).scale(r,i,o),s,c,e,t,n)}box(e,t,n,r,i,a,o,s=0,l=0){return this.put(new c(r,i,a),o,s,e,t,n,0,0,l)}tube(e,t,r,i,a=0,s=r,c=8){let l=new n().fromArray(e),u=new n().fromArray(t),d=u.clone().sub(l),f=l.lerp(u,.5),m=new p(s,r,d.length(),c);return m.applyQuaternion(new o().setFromUnitVectors(new n(0,1,0),d.normalize())),this.put(m,i,a,f.x,f.y,f.z)}cable(e,t,i,a=0,o=16,c=5){let l=new s(e.map(e=>new n().fromArray(e)));return this.put(new r(l,o,t,c,!1),i,a)}hoop(e,t,n,r,i,a,o=0,s=0,c=0,l=24){return this.put(new f(r,i,6,l),a,o,e,t,n,s,c)}shell(t,n,r=0,a=16){let o=[],s=[];t.forEach(([e,t,n,r=0],i)=>{for(let c=0;c<a;c++){let l=c*Math.PI*2/a;o.push(Math.sin(l)*t,e,Math.cos(l)*n+r);let u=(i-1)*a+c,d=(i-1)*a+(c+1)%a;i&&s.push(u,d,u+a,d,d+a,u+a)}});let c=new i;return c.setAttribute(`position`,new e(o,3)),c.setIndex(s),c.computeVertexNormals(),this.put(c,n,r)}bake(){let e=m(this.parts);return this.parts.forEach(e=>e.dispose()),this.parts.length=0,e}fix(e,n,r=0,i=0,a=0){let o=new t(this.bake(),n);return o.position.set(r,i,a),e.add(o),o}};export{h as a,y as i,_ as n,g as o,v as r,b as t};