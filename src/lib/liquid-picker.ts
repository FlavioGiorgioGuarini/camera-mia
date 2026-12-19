import * as T from 'three'

// Height only, in metres. The browser test compares these intersections
// against the UVs rasterised by waveVertex, including active wakes.
function height(x:number,y:number,time:number,frontRadius:number,low:boolean,wake:T.Vector3[]){
 const free=T.MathUtils.smoothstep(1-Math.abs(x),0,.18)*T.MathUtils.smoothstep(1-Math.abs(y),0,.18)
 if(!free)return 0
 y*=1.83
 const u=x+.125*Math.sin(4.8*y+.84*time),v=y+.125*Math.cos(4.35*x-time)
 let h=.0061*Math.sin(u*6.4+v*3.1+1.23*time)+.0039*Math.cos(v*8.9-u*3.7-time)
   +.0023*Math.cos(15.7*Math.hypot(u+.24,v-.08)-.93*time)
 const f=Math.hypot(x,.817*y)-frontRadius+.033*Math.sin(6.7*x+time+Math.cos(6*y+time))+.021*Math.cos(9*y-time)
 h+=.024*Math.exp(-49*f*f)+.0037*Math.exp(-9*f*f)*Math.cos((low?22:31)*f-time*1.6)
 for(const p of wake){
  if(p.z>=2.6)continue
  const d=Math.hypot(x-p.x,y-p.y)-1.12*p.z
  h+=.0097*Math.exp(-44*d*d-1.6*p.z)*Math.cos(d*(low?23:32))
 }
 return free*(.008+.031*Math.tanh((h-.008)/.031))
}

// Clip to the full excursion of the film, then visit only grid cells
// crossed by this ray, starting with the closest. PlaneGeometry joins
// bottom left to top right. There can be several hits at grazing angles.
export function liquidPicker(film:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>){
 const inv=new T.Matrix4(),local=new T.Ray()
 const start=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3()
 const hit=new T.Vector3(),world=new T.Vector3()
 const {time,approach,dive,wake}=film.material.uniforms
 film.raycast=(caster,hits)=>{
  const geometry=film.geometry,box=geometry.boundingBox!
  local.copy(caster.ray).applyMatrix4(inv.copy(film.matrixWorld).invert())
  if(box.containsPoint(local.origin))start.copy(local.origin)
  else if(!local.intersectBox(box,start))return
  const {width:w,height:h,widthSegments:nx,heightSegments:ny}=geometry.parameters
  const vx=local.direction.x,vy=local.direction.y,vz=local.direction.z
  const sx=Math.sign(vx),sy=Math.sign(vy)
  const dx=vx?w/nx/Math.abs(vx):Infinity,dy=vy?h/ny/Math.abs(vy):Infinity
  const gx=(start.x/w+.5)*nx,gy=(start.y/h+.5)*ny
  let i=T.MathUtils.clamp(Math.floor(gx),0,nx-1),j=T.MathUtils.clamp(Math.floor(gy),0,ny-1)
  let tx=vx?Math.abs(i+(sx>0?1:0)-gx)*dx:Infinity
  let ty=vy?Math.abs(j+(sy>0?1:0)-gy)*dy:Infinity
  const end=vz?((vz>0?box.max.z:box.min.z)-start.z)/vz:Infinity
  const t=.79*time.value+2*dive.value,low=nx===48
  const radius=(.165+.42*approach.value)*(1-T.MathUtils.smoothstep(dive.value,.27,.91))
  function vertex(out:T.Vector3,ix:number,iy:number){
   const x=ix*2/nx-1,y=iy*2/ny-1
   out.set(x*w*.5,y*h*.5,height(x,y,t,radius,low,wake.value))
  }
  let best=Infinity
  const triangle=(p:T.Vector3,q:T.Vector3,r:T.Vector3)=>{
   if(!local.intersectTriangle(p,q,r,false,hit))return
   world.copy(hit).applyMatrix4(film.matrixWorld)
   const distance=world.distanceTo(caster.ray.origin)
   if(distance<caster.near||distance>caster.far||distance>=best)return
   if(best<Infinity)hits.pop()
   best=distance
   hits.push({distance,point:world.clone(),object:film,uv:new T.Vector2(hit.x/w+.5,hit.y/h+.5)})
  }
  for(let step=0;step<nx+ny&&i>=0&&i<nx&&j>=0&&j<ny;step++){
   vertex(a,i,j+1);vertex(b,i,j);vertex(c,i+1,j);vertex(d,i+1,j+1)
   triangle(a,b,d);triangle(b,c,d)
   if(best<Infinity||Math.min(tx,ty)>=end)break
   if(tx<ty){i+=sx;tx+=dx}
   else{j+=sy;ty+=dy}
  }
 }
}
