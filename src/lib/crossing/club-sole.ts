import * as T from 'three'

// Biped has rigid soles, a separate hock and a short weight-shift clip.
// The knee angle alone cannot predict where the boot meets the stage.
// At load time retain extreme points for shallow and steep rolls in both
// axes. At runtime this costs at most 50 dot products per shared pose.
export function soles(root:T.Group,skeleton:T.Skeleton,count:number){
 const slopes=[-.55,-.06,0,.06,.55]
 const foot=(side:string)=>{
  const index=skeleton.bones.findIndex(b=>b.name==='Bip001_'+side+'_Foot')
  const samples=Array.from({length:slopes.length**2},()=>new T.Vector3())
  const minima=new Float32Array(samples.length).fill(Infinity)
  root.traverse(o=>{
   if(!(o instanceof T.SkinnedMesh))return
   const {position:p,skinIndex:ids,skinWeight:weights}=o.geometry.attributes
   for(let i=0;i<p.count;i++){
    if(ids.getX(i)!==index||weights.getX(i)<.999||p.getY(i)>.075)continue
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let k=0
    for(const a of slopes)for(const b of slopes){
     const d=y+x*a+z*b
     if(d<minima[k]){minima[k]=d;samples[k].set(x,y,z)}
     k++
    }
   }
  })
  if(!Number.isFinite(minima[0]))return
  const hull=samples.filter((v,i)=>samples.findIndex(w=>w.equals(v))===i)
  const positions=Array.from({length:count},()=>new T.Vector3())
  const mat=new T.Matrix4(),e=mat.elements
  function read(row:number){
   mat.fromArray(skeleton.boneMatrices!,16*index)
   // The centre of the tread stays stable as the support switches from
   // heel to toe. The lowest corner supplies the vertical contact.
   const v=positions[row].set(side==='R'?-.14:.14,.001,.1).applyMatrix4(mat)
   let y=Infinity
   for(const p of hull)y=Math.min(y,e[1]*p.x+e[5]*p.y+e[9]*p.z+e[13])
   v.y=y
   return y
  }
  return {positions,read}
 }
 const right=foot('R'),left=foot('L')
 if(!right||!left)return
 return {right:right.positions,left:left.positions,
  measure:(row:number)=>Math.min(right.read(row),left.read(row))}
}
