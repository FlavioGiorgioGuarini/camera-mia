import{$n as e,$t as t,Ar as n,B as r,Dt as i,_r as a,cr as o,d as s,h as c,hr as l,l as u,u as d,v as f,w as p}from"./three.core.Bo9JGEH8.js";import{t as m}from"./BufferGeometryUtils.BZIio1AR.js";var h=1512487,g=5857404,_=0xffe6bd,v=0xeaa05e;function y(){return new e({uniforms:{silence:{value:0},beat:{value:0}},vertexShader:`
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
   }`})}var b=class{parts=[];c=new f;put(e,t,n=0,r=0,i=0,a=0,o=0,s=0,c=0){o&&e.rotateX(o),s&&e.rotateY(s),c&&e.rotateZ(c),e.translate(r,i,a),e.deleteAttribute(`uv`);let l=e.getAttribute(`position`).count,u=new Float32Array(l*3);this.c.setHex(t);for(let e=0;e<l;e++)this.c.toArray(u,3*e);return e.setAttribute(`pigment`,new d(u,3)),e.setAttribute(`finish`,new d(new Float32Array(l).fill(n),1)),this.parts.push(e),this}oval(e,t,n,r,i,a,s,c=0,l=10){return this.put(new o(1,l,Math.max(4,l>>1)).scale(r,i,a),s,c,e,t,n)}box(e,t,n,r,i,a,o,s=0,c=0){return this.put(new u(r,i,a),o,s,e,t,n,0,0,c)}tube(e,r,i,a,o=0,s=i,c=8){let l=new n().fromArray(e),u=new n().fromArray(r),d=u.clone().sub(l),f=l.lerp(u,.5),m=new p(s,i,d.length(),c);return m.applyQuaternion(new t().setFromUnitVectors(new n(0,1,0),d.normalize())),this.put(m,a,o,f.x,f.y,f.z)}cable(e,t,r,i=0,o=16,s=5){let l=new c(e.map(e=>new n().fromArray(e)));return this.put(new a(l,o,t,s,!1),r,i)}hoop(e,t,n,r,i,a,o=0,s=0,c=0,u=24){return this.put(new l(r,i,6,u),a,o,e,t,n,s,c)}shell(e,t,n=0,i=16){let a=[],o=[];e.forEach(([e,t,n,r=0],s)=>{for(let c=0;c<i;c++){let l=c*Math.PI*2/i;a.push(Math.sin(l)*t,e,Math.cos(l)*n+r);let u=(s-1)*i+c,d=(s-1)*i+(c+1)%i;s&&o.push(u,d,u+i,d,d+i,u+i)}});let c=new s;return c.setAttribute(`position`,new r(a,3)),c.setIndex(o),c.computeVertexNormals(),this.put(c,t,n)}bake(){let e=m(this.parts);return this.parts.forEach(e=>e.dispose()),this.parts.length=0,e}fix(e,t,n=0,r=0,a=0){let o=new i(this.bake(),t);return o.position.set(n,r,a),e.add(o),o}};export{h as a,y as i,_ as n,g as o,v as r,b as t};