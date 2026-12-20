import{Q as e}from"./shared.CYNRS3Dv.js";import{B as t,Pr as n,Tt as r,Ut as i,a,cr as o,en as s,et as c,sr as l,v as u,xr as d}from"./three.core.BdVQHfVD.js";import{t as f}from"./GLTFLoader.Bdf3x5vw.js";import{n as p}from"./scene-fetch.CaM5EsTv.js";import{a as m,f as h,l as g,m as _,p as v,r as y,s as b,u as x}from"./beyond.Bf3QuSAg.js";function S(e){e.onBeforeCompile=e=>{e.vertexShader=`varying vec3 rest;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
rest=position;`),e.fragmentShader=`
   varying vec3 rest;
   float seed3(vec3 p){
    p=fract(p*.1031);p+=dot(p,p.zyx+31.32);
    return fract((p.x+p.y)*p.z);
   }
   float tissue(vec3 p){
    vec3 u=fract(p),i=floor(p);
    u=u*u*(3.-2.*u);
    return mix(mix(mix(seed3(i),seed3(i+vec3(1,0,0)),u.x),
        mix(seed3(i+vec3(0,1,0)),seed3(i+vec3(1,1,0)),u.x),u.y),
      mix(mix(seed3(i+vec3(0,0,1)),seed3(i+vec3(1,0,1)),u.x),
        mix(seed3(i+vec3(0,1,1)),seed3(i+1.),u.x),u.y),u.z);
   }
  `+e.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
      float black=1.-smoothstep(.004,.036,dot(diffuseColor.rgb,vec3(.33333)));
      float broken=tissue(rest*28.);
      float pore=tissue(rest*344.);
      float spot=tissue(rest*93.);
      vec3 pulse=rest*vec3(27.,13.,23.)+broken*.64+spot*.14;
      float vessel=1.-smoothstep(.0,.046,abs(tissue(pulse)-.48));
      float skin=(1.-black);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.75+broken*.38+.31*(pore-.5)+.22*(spot-.5))*
         mix(vec3(1.),vec3(.64,.53,.58),vessel*smoothstep(.22,.6,spot)),skin);
    `).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
      roughnessFactor=mix(clamp(roughnessFactor*.84+.18*(pore-.5),.3,.86),.17,black);
    `).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
      vec2 relief=vec2(dFdx(pore),dFdy(pore));
      normal=normalize(normal+vec3(relief*.19*skin,0.));
    `).replace(`#include <opaque_fragment>`,`
      vec3 refl=reflect(normalize(vViewPosition),normal);
      float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=rim*vec3(.033,.021,.015)*(.3+broken);
      float sheen=pow(max(0.,dot(refl,normalize(vec3(.44,-.68,-1.)))),40.);
      outgoingLight+=black*(sheen*vec3(.39,.46,.54)+vec3(.045,.054,.058)*smoothstep(.42,.56,-refl.y));
      #include <opaque_fragment>`)}}async function C(n){let r=(await p(new f,e+`orbit/grey.glb`,n)).scene.children[0],s=r.geometry,C=s.attributes.position,w=new Uint16Array(C.count*4),T=new Float32Array(C.count*4);for(let e=0;e<C.count;e++){let t=C.getY(e),n=C.getX(e),r=C.getZ(e),i=Math.abs(n),a=y(t,.385,.493),o=a*(1-y(t,.479,.505))*y(r,.099,.192),s=(1-y(Math.abs(t-.488),.004,.022))*(1-y(i,.026,.057))*y(r,.213,.239),c=y(i,.097+Math.max(0,.1-t)*.09,.135+Math.max(0,.1-t)*.095)*(1-y(t,.3,.397))*y(t,-.61,-.54),l=c*(1-y(t,-.038,.106)),u=l*(1-y(t,-.304,-.212)),d=n<0?3:6;c>1e-5?(T.set([1-c,c-l,l-u,u],e*4),w.set([0,d,d+1,d+2],e*4)):(T.set([1-a,(a-o)*(1-s),o*(1-s),a*s],e*4),w.set([0,1,2,9],e*4))}s.setAttribute(`skinIndex`,new d(w,4)),s.setAttribute(`skinWeight`,new t(T,4));let E=r.material;E.metalness=.078,E.roughness=.91,E.normalScale.set(.9,.9),E.map&&(E.map.anisotropy=4);function D(e,t,n=!0,r=0){let i=m(e),c=m(i,0,1.449);c.scale.setScalar(1.53);let u=E.clone();u.color.setHex(t),S(u);let d=r?s.clone():s;if(r){let e=d.attributes.position;for(let t=0;t<e.count;t++){let n=C.getX(t),i=C.getY(t),a=C.getZ(t),o=y(i,.48,.74),s=y(i,.69,.92),c=y(i,-.11,.16)*(1-y(i,.27,.39))*(1-y(Math.abs(n),.086,.16));e.setXYZ(t,n*(1+.14*r*o+.19*r*c),i-.053*r*s,a+.027*r*c-.062*r*s)}d.computeVertexNormals()}let f=new o(d,u);f.frustumCulled=!1;let p=new a,v=h(p,new a,0,.428,0),w=h(v,new a,0,.091,.119),T=[p,v,w],D=[-1,1].map(e=>{let t=h(p,new a,e*.119,.33,-.03),n=h(t,new a,e*.066,-.298,-.021),r=h(n,new a,e*.076,-.294,.047);return T.push(t,n,r),{arm:t,elbow:n,hand:r,s:e}}),O=h(v,new a,0,.06,.239);T.push(O),f.add(p);let k=new l(T);f.bind(k),c.add(f);let A=m(v,0,.327,.254);A.visible=n,A.rotation.x=-.36;let j=x(1248266,.22,.13);_(A,j,0,0,.003,.035,.019,.012),_(A,g(0xbde5df),-.007,.003,.016,.002,.003,.0015);let M=x(3751475,.067,.41);for(let e of[-1,1])b(A,M,.0038,[[-.038,.003,0],[-.021,.014*e,.011],[0,.018*e,.014],[.02,.014*e,.007],[.038,.003,0]],10);function N(e,t,r,i=.115*Math.sin(e*.62)){let{open:a=0,round:o=0,stress:s=0}=r??{},c=Math.sin(e*1.65),l=Math.sin(5.62*e);p.rotation.x=.021*c+.036*t,p.scale.z=1+.025*c-.009*s,v.rotation.set(.132+.062*Math.sin(.94*e)-.114*t,i,-.091+.13*Math.cos(e*.56),`YXZ`),v.rotation.x-=.024*s,w.rotation.x=.005+.104*a,O.position.set(0,.06-.0041*a,.239+.0045*o),O.scale.set(1-.125*o,1+.32*a,1),A.rotation.y=.035*s,A.scale.y=.047+.97*t,A.visible=n&&t>.07;for(let{arm:n,elbow:r,hand:i,s:a}of D){let o=a<0?t:0;n.rotation.set(-.065+Math.sin(1.8*e+a)*.06-o*1.17,-a*(.141-.13*o),-a*(.074+.248*o),`XYZ`),r.rotation.set(-.189-.1*Math.sin(e+a)-o*.392,-a*(.142-.13*o),-a*.04),i.rotation.set(.099-o*.12,-a*.14,.12*a*l)}}return{g:i,animate:N,skull:v,limbs:D,iris:A}}function O(e,t){let n=E.clone(),r={value:0},a={value:1};n.onBeforeCompile=e=>{e.uniforms.danceAt=r,e.uniforms.danceGain=a,e.vertexShader=`uniform float danceAt,danceGain;
`+e.vertexShader.replace(`#include <begin_vertex>`,`
    vec3 transformed=position;
    float f=instanceMatrix[3].x*1.64+instanceMatrix[3].z*.14;
    float t=danceAt+sin(f)*.61;
    float k=smoothstep(-.8,.4,position.y);
    float arm=smoothstep(.117,.182,abs(position.x))*(1.-smoothstep(.15,.43,position.y))*smoothstep(-.65,-.5,position.y);
    transformed.x*=1.+.147*sin(f*3.1)*smoothstep(.42,.79,position.y);
    transformed.x+=.12*k*sin(t*.5+f)*danceGain;
    transformed.y+=.078*k*sin(t)*danceGain;
    transformed.z+=.14*k*cos(t+f)*danceGain;
    float lift=(.41+.36*sin(t*.5+f))*arm*danceGain;
    transformed.x+=sign(position.x)*lift*.33;
    transformed.y+=lift;transformed.z+=lift*.41;
   `)};let o=t?28:13,l=new c(s,n,o);l.frustumCulled=!1,e.add(l);let d=v(169),f=new i;for(let e=0;e<o;e++){let t=.74+.48*d(),n=(e%2?1:-1)*(5.55+d()*6.15),r=-4.5+d()*18.7;f.scale.set(t*(.88+.264*d()),t,t),f.position.set(n,.94*t,r),f.rotation.y=Math.atan2(-n,-9-r),f.updateMatrix(),l.setMatrixAt(e,f.matrix),l.setColorAt(e,new u().setHSL(.04+d()*.63,.21,.56+d()*.29))}return(e,t)=>{r.value=e*2*Math.PI*170/60,a.value=t?.085:1}}return{actor:D,dancers:O}}function w({arm:e,elbow:t,hand:i,s:a},o){let c=t.position.clone().normalize(),l=i.position.clone().normalize(),u=t.position.length(),d=i.position.length(),f=new s,p=new s,m=new n,h=new n,g=new n,_=new n,v=new n;return(n,i,s,y)=>{if(y<=0)return;o.localToWorld(_.set(n,i,s)),e.parent.worldToLocal(_).sub(e.position);let b=r.clamp(_.length(),Math.abs(u-d)+.02,u+d-.004);if(_.lengthSq()<1e-8)return;m.copy(_).normalize();let x=(u*u-d*d+b*b)/(2*b);h.set(a*.79,-.67,-.41),h.addScaledVector(m,-h.dot(m)),h.lengthSq()<1e-4&&h.set(0,0,1).cross(m),g.copy(m).multiplyScalar(x).addScaledVector(h.normalize(),Math.sqrt(Math.max(0,u*u-x*x))),v.copy(m).multiplyScalar(b).sub(g).normalize(),f.setFromUnitVectors(c,g.normalize()),p.setFromUnitVectors(l,v),e.quaternion.slerp(f,y),t.quaternion.slerp(p.premultiply(f.invert()),y)}}export{C as n,w as t};