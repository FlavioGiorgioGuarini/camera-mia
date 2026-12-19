import * as T from 'three'

// All measurements are local to the same facade in VIII and IX. The eight
// light centres also determine the wet-stone reflections in theatre-plaza.
const bronze=0x594032,gold=0xd4a15b,patina=0x283739
const height=5.63,reach=1.78

function metalwork(high:boolean){
 const position:number[]=[],color:number[]=[],index:number[]=[]
 const tint=new T.Color(),sides=high?10:6
 function point(x:number,y:number,z:number,c:number){
  position.push(x,y,z)
  tint.setHex(c).toArray(color,color.length)
  return position.length/3-1
 }
 function band(a:number,b:number,count:number){
  for(let i=0;i<count;i++){
   const j=(i+1)%count
   index.push(a+i,a+j,b+i,b+i,a+j,b+j)
  }
 }
 function profile(x:number,base:number,rings:number[][],top:number){
  let last=point(x,base,reach,bronze)
  for(const [y,r,c] of rings){
   const start=position.length/3
   for(let i=0;i<sides;i++){
    const a=2*Math.PI*i/sides
    point(x+r*Math.sin(a),y,reach+r*Math.cos(a),c)
   }
   if(start===last+1){
    for(let i=0;i<sides;i++)index.push(last,start+(i+1)%sides,start+i)
   }else band(last,start,sides)
   last=start
  }
  const cap=point(x,top,reach,bronze)
  for(let i=0;i<sides;i++)index.push(last+i,last+(i+1)%sides,cap)
 }
 function pendant(x:number,ax:number,wall:number){
  // The return of the cornice ends before the outer lamps. Ease the
  // bracket sideways as well as forward so its root still lands on stone.
  const path=[
   [ax,6.886,wall+.02,.076],
   [ax+(x-ax)*.47,6.875,wall+(reach-wall)*.47,.043],
   [ax+(x-ax)*.84,6.731,wall+(reach-wall)*.84,.036],
   [x,6.455,reach,.031],
   [x,6.024,reach,.054]
  ]
  let last=0
  for(let i=0;i<path.length;i++){
   const [px,y,z,r]=path[i]
   const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)]
   const a=Math.atan2(prev[1]-next[1],next[2]-prev[2])
   const dy=r*Math.cos(a),dz=r*Math.sin(a),start=position.length/3
   for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])
    point(px+s*r,y+t*dy,z+t*dz,i===0||i===4?gold:t>0?bronze:patina)
   if(i)band(last,start,4)
   last=start
  }
  // Folded hood and flared socket. Both lips overlap the opaline panels.
  const hood=[[5.861,.243,gold],[5.901,.242,patina],[6.049,.079,bronze]]
  const cup=[[5.402,.158,gold]]
  if(high){
   hood.splice(2,0,[5.958,.157,bronze],[6.013,.115,patina])
   hood.push([6.094,.083,gold])
   cup.unshift([5.304,.059,patina],[5.363,.154,bronze])
  }
  profile(x,5.861,hood,hood.at(-1)![0])
  profile(x,5.229,cup,5.402)
  // Narrow stiles between the panes, tucked into the two castings.
  for(let i=0;i<sides;i++){
   const a=2*Math.PI*i/sides,c=Math.cos(a),s=Math.sin(a)
   const k=position.length/3
   for(const [y,r,t] of [[5.39,.133,-1],[5.39,.133,1],[5.87,.209,-1],[5.87,.209,1]])
    point(x+r*s+t*.012*c,y,reach+r*c-t*.012*s,bronze)
   index.push(k,k+1,k+2,k+2,k+1,k+3)
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.36}))
 }
 return {sides,pendant,finish}
}

export function sconces(root:T.Group,local:T.Matrix4,high:boolean,daylight:{value:number},
 plate:(x:number,y:number,z:number)=>void){
 const cast=metalwork(high)
 const globe=new T.CylinderGeometry(.201,.128,.488,cast.sides,2,true)
 const shade=new T.MeshBasicMaterial({toneMapped:false})
 shade.onBeforeCompile=s=>{
  s.uniforms.uFoyerDay=daylight
  s.fragmentShader='uniform float uFoyerDay;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float centre=1.-abs(vUv.y-.46)*1.8;
   vec3 opal=mix(vec3(.82,.375,.094),vec3(1.,.839,.451),centre);
   diffuseColor.rgb=mix(opal,vec3(.503,.418,.308)*(.66+.27*centre),uFoyerDay);`)
 }
 shade.defines={USE_UV:''}
 const bulbs=new T.InstancedMesh(globe,shade,8)
 let id=0
 for(const sign of [-1,1])for(let i=0;i<4;i++){
  const x=sign*(1.63+i*2.983),ax=i===3?sign*10.24:x
  const wall=i===2?1.354:1.2035
  plate(ax,6.886,wall+.029)
  cast.pendant(x,ax,wall)
  bulbs.setMatrixAt(id++,new T.Matrix4().makeTranslation(x,height,reach))
 }
 const frame=cast.finish()
 frame.name='Teatro Petruzzelli · Applique'
 bulbs.name='Teatro Petruzzelli · Opaline'
 for(const mesh of [frame,bulbs]){
  mesh.applyMatrix4(local)
  root.add(mesh)
 }
}
