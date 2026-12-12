import * as T from 'three'

const {PI,sin,cos}=Math
const TAU=2*PI
type Kind='slab'|'pillar'|'fin'|'keystone'|'brass'|'seal'|'light'|'crystal'|'orbit'
type Inst={pose:T.Matrix4,tint:number}

// A slab is cast in one piece. Parallel bevels catch the side light even on
// parts of the ruins too far away to resolve the inlaid detail.
function masonry(){
  const geo=new T.BoxGeometry(1,1,1,3,3,3)
  const p=geo.attributes.position,n=geo.attributes.normal,edge=new T.Vector3()
  for(let i=0;i<p.count;i++){
    edge.fromBufferAttribute(p,i)
    for(const k of ['x','y','z'] as const)edge[k]=Math.sign(edge[k])*(Math.abs(edge[k])>.45?.5:.437)
    const core=edge.clone().clampScalar(-.437,.437)
    edge.sub(core).normalize()
    n.setXYZ(i,edge.x,edge.y,edge.z)
    core.addScaledVector(edge,.063);p.setXYZ(i,core.x,core.y,core.z)
  }
  return geo
}

// Small, tileable pitted basalt. No image, logo, or remote request.
function basalt(high:boolean){
  const n=high?128:64,data=new Uint8Array(n*n*4)
  let seed=441
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<n*n;i++){
    const u=i%n/n*TAU,v=Math.floor(i/n)/n*TAU
    const seam=sin(u*6+v*3+1.6*sin(v*4-u)+.7*cos(2*u+v))
    const grain=176+noise()*45+13*sin(3*u+v)+10*sin(7*v-4*u)
    const a=grain-(seam>.975?41:0)-(noise()>.98?97:0)
    data.set([a,a*.95,a*.96,255],i*4)
  }
  const map=new T.DataTexture(data,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

// The processional floor is a continuous plane, including beneath the lifted
// stone ribs. Polar coordinates cut a tidal calendar into the tiled basalt.
function floor(root:T.Group,t:{value:number},pulse:{value:number}){
  const material=new T.ShaderMaterial({
    uniforms:{uT:t,uPulse:pulse},
    vertexShader:`
      varying vec2 plan; varying vec3 place;
      void main(){
        plan=vec2(position.x,-position.y);
        vec4 p=modelMatrix*vec4(position,1.);place=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 plan;varying vec3 place;
      uniform float uT,uPulse;
      float rnd(vec2 p){
        vec3 q=fract(p.xyx*vec3(.143,.113,.124));
        q+=dot(q,q.yzx+33.37);return fract((q.x+q.z)*q.y);
      }
      float grain(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);
      }
      float mark(float d,float w){
        float aa=max(.001,fwidth(d));return 1.-smoothstep(w,w+aa,abs(d));
      }
      void main(){
        vec2 p=plan,cell=p/vec2(1.63,1.18);cell.x+=.5*mod(floor(cell.y),2.);
        vec2 edge=.5-abs(fract(cell)-.5);
        float stone=smoothstep(.002,.016,min(edge.x,edge.y));
        float a=grain(p*4.9),b=grain(p*37.);
        float vein=abs(sin(p.x*.75-p.y*1.35+grain(p*.88)*3.+a*.36));
        vec3 color=mix(vec3(.012,.008,.013),vec3(.083,.042,.049),stone);
        color*=.44+.36*rnd(floor(cell))+.33*a+.22*b+.24*mark(vein,.018);
        vec2 d=p-vec2(0.,2.);
        float r=length(d),theta=atan(d.y,d.x);
        float tooth=abs(fract(theta*6.3662+.5)-.5);
        float dial=mark(r-7.5,.034)+mark(r-6.64,.027)+mark(r-2.37,.024);
        dial+=mark(tooth-.23,.036)*step(6.83,r)*step(r,7.36);
        float track=mark(abs(p.x)-11.1,.035)+mark(abs(p.x)-11.48,.018);
        float lace=mark(r-4.1-.86*sin(theta*5.),.029)+mark(r-4.1+.86*sin(theta*5.),.029);
        vec3 V=normalize(cameraPosition-place);
        float wet=pow(1.-abs(V.y),3.);
        vec3 gold=vec3(.65,.326,.086)*(.45+.35*a+.9*wet);
        color=mix(color,gold,clamp((track+dial+lace)*(.68+.32*stone),0.,1.));
        float glow=mark(r-6.43,.018)+mark(r-2.24,.018)+mark(abs(p.x)-11.29,.019);
        float radial=1.-smoothstep(.0,.68,abs(r-6.43));
        float ripples=sin(p.y*2.+uT*.42+.21*sin(p.x*3.));
        float reflection=exp(-abs(p.x+.67*(a-.5)+.07*ripples)*.63)*wet*(.21+.53*b);
        vec3 sea=vec3(.043,.63,.64)*(.8+.18*uPulse);
        color+=sea*(glow+radial*.14+reflection*1.52);
        color+=vec3(.33,.052,.025)*(.14+.8*wet)*(smoothstep(8.,16.,abs(p.x))+.23);
        color*=1.-.55*smoothstep(12.,16.,abs(p.x));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })
  const stone=new T.Mesh(new T.PlaneGeometry(32,42),material)
  stone.rotation.x=-PI/2;stone.name='Calendar of drowned tides';root.add(stone)
}

export function temple(root:T.Group,high:boolean){
  const time={value:0},beat={value:0}
  floor(root,time,beat)
  const parts:Record<Kind,Inst[]>={slab:[],pillar:[],fin:[],keystone:[],brass:[],seal:[],light:[],crystal:[],orbit:[]}
  const matrix=new T.Object3D()
  function set(k:Kind,c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,ry=0,rx=0){
    matrix.position.set(x,y,z);matrix.rotation.set(rx,ry,rz,'YXZ')
    matrix.scale.set(w,h,d);matrix.updateMatrix()
    parts[k].push({pose:matrix.matrix.clone(),tint:c})
  }
  const rock=0x603837,shale=0x3c2935,pale=0xac745c,blue=0x234956,green=0x1e727e
  const gold=0xf8b966,copper=0xc07342,sea=0x6bfbed,lapis=0x229fab,amber=0xff995d

  // The wings frame a clear aisle. Nothing stands inside x ±12, z −13…19.
  for(const s of [-1,1]){
    const x=s*14.19
    set('slab',shale,s*15.22,.13,0,1.31,.27,42)
    set('light',lapis,s*14.55,.231,0,.043,.07,41.9)
    for(let i=0;i<6;i++){
      const z=16.95-i*6.91
      const h=10.63+1.6*cos(i*.6)+.28*s
      const cracked=(i===1&&s===1)||(i===3&&s===-1)
      const cap=cracked?h*.53:h
      set('slab',shale,x,.3,z,3.54,.6,3.45)
      set('keystone',pale,x,.76,z,2.95,.35,2.84)
      set('brass',gold,x,.99,z,2.78,.11,2.79)
      set('pillar',rock,x,(cap+1)/2,z,1.29,cap-1,1.29)
      for(let j=0;j<8;j++){
        const a=TAU*(j+.5)/8
        set('slab',i%2?pale:shale,x+1.15*sin(a),(cap+1)/2,z+1.15*cos(a),.2,cap-1.11,.16,0,a,.008)
        if(j%2===0)set('light',lapis,x+1.272*sin(a),cap*.53,z+1.272*cos(a),.031,cap*.67,.049,0,a)
      }
      for(const lift of [1.32,1.65,cap-.46,cap-.12]){
        set('pillar',blue,x,lift,z,1.37,.24,1.37)
        set('brass',gold,x,lift+.13,z,2.51,.054,2.51,0,PI/4)
      }
      set('keystone',pale,x,cap+.2,z,3.16,.47,3.14)
      set('brass',gold,x,cap+.47,z,2.96,.14,3.04)
      set('fin',cracked?shale:blue,x,cap+1.41,z,1.38,1.83,1.39,cracked?s*.33:0,PI/4)
      // A sequence of carved lancets, each cut with a different constellation.
      const ax=x-s*1.37
      set('brass',copper,ax,3.43,z,.12,1.34,1.34,0,0,PI/4)
      set('crystal',sea,ax-s*.2,3.43,z,.24,.99,.47)
      if(high)for(let k=0;k<6;k++){
        set('light',k<=i?amber:lapis,ax-s*.013,2.3-.12*k,z,.05,.042,.46-.04*k)
      }
      if(i<5){
        const back=s*16.38
        set('slab',rock,back,1.86,z-3.45,1.26,3.72,6.1)
        set('keystone',blue,back,3.94,z-3.45,1.46,.4,6.48)
        set('light',lapis,back-s*.79,3.72,z-3.45,.077,.127,5.48)
        if(!cracked)set('keystone',rock,back,h-.9,z-2.35,1.23,.56,4.74,0,0,-.14)
      }
    }
    // Outer stepped necropolis and split obelisks beyond the courtyard.
    for(let j=0;j<(high?13:7);j++){
      const a=j*1.97+s,X=s*(21.31+10.7*(1+sin(a))),Z=-38+5.25*j
      const H=7.21+19.36*(.5+.5*cos(a*.7))
      set('slab',shale,X,H*.355,Z,5.67,H*.71,6.9)
      set('fin',rock,X,H*.79,Z,4.21,.52*H,4.63,.092*sin(a),PI/4)
      set('light',amber,X-s*2.85,H*.59,Z,.1,.11,6.24)
      if(high)for(let n=0;n<4;n++)set('slab',n%2?rock:shale,X,H*(.15+.16*n),Z,9-.53*n,1,8-.62*n)
    }
  }
  // Sacred precinct beyond the booth. The stepped threshold and the two
  // asymmetrical towers support a suspended orrery of nested tidal calendars.
  for(let i=0;i<8;i++){
    const z=-14.08-i*.63
    set('slab',i%2?rock:shale,0,.135*(i+1),z,25.9-i*.53,.27*(i+1),.68)
    set('brass',gold,0,.27*(i+1)-.047,z+.353,22.26-i*.6,.046,.069)
    for(const s of [-1,1])set('light',lapis,s*(8.92-.12*i),.27*(i+1),z+.35,2.1,.043,.071)
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(10.14+i*2.7),h=19.21-2.67*i+s*.32,z=-19.12+.66*i
      set('slab',rock,x,h*.5,z,2.51,h,2.59)
      set('keystone',shale,x,h*.53,z+1.26,1.63,h*.9,.58)
      set('fin',pale,x,h+1.84,z,1.77,3.8,1.81,0,PI/4)
      set('light',i===1?amber:lapis,x,h*.54,z+1.59,.082,h*.84,.054)
      set('crystal',sea,x,h*.75,z+1.61,.48,1.54,.35)
      for(let j=0;j<7;j++){
        const Y=.78+h*(j+1)/8
        set('brass',j%3?copper:gold,x,Y,z+1.32,2.57,.14,.35)
      }
    }
    for(let i=0;i<5;i++){
      // Ribs of a sunken hull rise from the plinth.
      const a=i*.175,x=s*(7.04-.62*i),h=7.49+i*.91,z=-17.12-.29*i
      set('keystone',i%2?green:blue,x,h*.52,z,.47,h,.94,s*a*.6)
      set('brass',gold,x-s*sin(a*.6)*h*.5,h*(.52+.5*cos(.6*a)),z,.51,.51,1.03,s*a*.6)
    }
  }
  const cy=9.14,cz=-16.09
  function disk(r:number,z:number,col:number){
    set('pillar',col,0,cy,z,r,.43,r,0,0,PI/2)
  }
  disk(7.87,cz-1.42,shale);disk(5.36,cz-.78,blue);disk(3.55,cz-.39,shale)
  const rings=[7.27,5.19,3.68,2.72,1.62]
  for(let k=0;k<rings.length;k++){
    const r=rings[k],z=cz-.34+k*.27
    const n=[42,36,32,24,16][k],len=r*TAU/n
    set('seal',k===3?sea:gold,0,cy,z+.28,r,r,.51)
    for(let j=0;j<n;j++){
      const a=j*TAU/n+.13*k,x=sin(a),y=cos(a),notch=j%3===0
      if(k<3){
        set('keystone',notch?pale:k===1?blue:rock,x*r,cy+y*r,z,len*.932,k===0?1.63:.76,.81,-a)
        set('brass',notch?gold:copper,x*r,cy+y*r,z+.436,len*.74,.08,.063,-a)
        if(k===0){
          set('fin',j%3?shale:blue,x*8.81,cy+y*8.81,z-.21,.64,2.36,.71,-a,PI/4)
          if(notch)set('crystal',lapis,x*r,cy+y*r,z+.48,.19,.52,.33,-a)
        }
      }
      const rr=r-(k===0?.97:k<=2?.52:0),depth=z+.55
      set('light',notch?sea:amber,x*rr,cy+y*rr,depth,k===3?.15:.057,notch?.41:.175,.067,-a)
      if(high&&k<=1){
        const q=notch?.22:-.23
        set('brass',gold,x*r+y*q,cy+y*r-x*q,z+.469,.046,k===0?.83:.44,.067,-a+.31)
      }
    }
  }
  // The brass spindle and its inner moving facets revolve about local Z.
  set('crystal',sea,0,cy,cz+1.12,.72,1.37,.64)
  for(let j=0;j<12;j++){
    const a=TAU*j/12,r=j%2?2.16:1.04
    set('orbit',j%2?gold:lapis,sin(a)*r,cos(a)*r,0,.11,j%2?.28:.36,.22,-a)
  }
  // Rear balustrade remains behind the spawn point.
  set('slab',shale,0,.37,20.44,31.12,.74,.72)
  set('brass',gold,0,.77,20.44,31.14,.085,.81)
  for(let i=-5;i<=5;i++){
    set('keystone',blue,2.72*i,.86,20.44,.88,1.76,.92)
    set('crystal',lapis,2.72*i,1.91,20.44,.31,.52,.31)
  }

  const map=basalt(high)
  const stone=new T.MeshStandardMaterial({map,roughness:.8,metalness:.12,bumpMap:high?map:null,bumpScale:.105})
  const alloy=new T.MeshStandardMaterial({roughness:.39,metalness:.48,emissive:0x381a09,emissiveIntensity:.52})
  const shine=new T.MeshBasicMaterial()
  const prism=new T.MeshStandardMaterial({roughness:.17,metalness:.29,emissive:0x20a39f,emissiveIntensity:.59})
  const slab=new T.BoxGeometry(),cut=high?masonry():slab
  const shard=new T.OctahedronGeometry()
  const style:Record<Kind,[T.BufferGeometry,T.Material]>={
    slab:[slab,stone],pillar:[new T.CylinderGeometry(1,1,1,high?24:12),stone],
    fin:[new T.ConeGeometry(1,1,4),stone],keystone:[cut,stone],brass:[slab,alloy],
    seal:[new T.TorusGeometry(1,.018,6,high?100:64),shine],light:[slab,shine],
    crystal:[shard,prism],orbit:[shard,shine]
  }
  const spindle=new T.Group();spindle.position.set(0,cy,cz+1.19);root.add(spindle)
  const color=new T.Color()
  for(const k of Object.keys(parts) as Kind[]){
    const [geo,material]=style[k],items=parts[k]
    const mesh=new T.InstancedMesh(geo,material,items.length)
    mesh.name='Atlantis / '+k
    items.forEach(({pose,tint},i)=>{mesh.setMatrixAt(i,pose);mesh.setColorAt(i,color.setHex(tint))})
    mesh.computeBoundingSphere()
    if(k==='orbit')spindle.add(mesh)
    else root.add(mesh)
  }
  return (elapsed:number,impulse:number)=>{
    time.value=elapsed
    beat.value=T.MathUtils.clamp(impulse,0,1)
    spindle.rotation.z=elapsed*.069
    shine.color.setScalar(.91+.074*beat.value)
    prism.emissiveIntensity=.57+.094*beat.value
  }
}
