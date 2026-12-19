import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {buildBari} from '../src/lib/crossing/bari-map.ts'

const city=JSON.parse(readFileSync(process.argv[2]??new URL('../public/bari/bari.json',import.meta.url)))
const matrix=new T.Matrix4(),span=new T.Vector3(),pigment=new T.Color()
const hex=(mesh,i)=>{
  mesh.getColorAt(i,pigment)
  return pigment.getHex()
}
const shaderOf=material=>{
  const shader={...T.ShaderLib.standard}
  material.onBeforeCompile(shader)
  return shader
}
for(const high of [false,true]){
  const group=new T.Group()
  buildBari(group,city,high,undefined,true)
  const stone=group.getObjectByName('San Nicola box stone')
  const paint=group.getObjectByName('San Nicola box paint')
  const surface=shaderOf(stone.material)
  assert(surface.vertexShader.includes('vTower=')&&surface.vertexShader.includes('vStreet='))
  assert(surface.fragmentShader.includes('texture2D(aoMap,atSun)'))
  assert(surface.fragmentShader.includes('vec2 pixel=max(fwidth(block)'))
  assert(surface.fragmentShader.includes('float mortar=max(gap.x,gap.y)'))
  const facade=group.children.find(m=>m.material.aoMap&&m.material.vertexColors)
  assert(shaderOf(facade.material).fragmentShader.includes('float recess='))
  // The tower treatment must never reach neighbouring houses or the theatre.
  const towers=[]
  let bytes=0,triangles=0
  for(const mesh of group.children){
    bytes+=(mesh.instanceColor?.array.byteLength??0)+(mesh.instanceMatrix?.array.byteLength??0)
    triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*(mesh.count??1)
    if(mesh.material!==stone.material)continue
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      span.setFromMatrixScale(matrix)
      if(matrix.elements[5]>20&&Math.min(span.x,span.z)>7.5&&Math.max(span.x,span.z)<10){
        assert.equal(mesh,stone)
        towers.push(new T.Vector3().setFromMatrixPosition(matrix))
      }
    }
  }
  assert.equal(towers.length,2)
  assert.equal(group.children.length,high?161:150)
  assert(bytes<=(high?1132400:785232)+5000)
  assert(triangles<=(high?383588:211678)+1100)
  for(const centre of towers){
    const side=Math.sign(centre.z-city.special['417998763'][19]/10)
    const eye=new T.Vector3(centre.x,11.1,centre.z+side*6)
    const ray=new T.Raycaster(eye,new T.Vector3(0,0,-side),0,3)
    const hits=ray.intersectObject(paint,false)
    assert.equal(hex(paint,hits[0].instanceId),0x645541)
    assert.equal(hex(paint,hits[1].instanceId),0x191c20)
  }
  // Shoot through each central mullion, then the pane and dark reveal.
  let panes=0,grilles=0
  for(let i=0;i<paint.count;i++){
    if(hex(paint,i)!==0x35444b)continue
    paint.getMatrixAt(i,matrix)
    const out=new T.Vector3(0,0,1).transformDirection(matrix)
    const from=new T.Vector3().setFromMatrixPosition(matrix).addScaledVector(out,1)
    const hits=new T.Raycaster(from,out.negate(),0,1.2).intersectObject(paint,false)
    const pane=hits.findIndex(h=>h.instanceId===i)
    assert(pane>=0)
    const back=hits.find(h=>hex(paint,h.instanceId)===0x191c20)
    assert(back&&Math.abs(back.distance-hits[pane].distance-.0155)<.00001)
    if(pane>0)grilles++
    panes++
  }
  assert.equal(panes,18)
  assert.equal(grilles,panes)
  console.log(high?'high':'mobile',{groups:group.children.length,triangles,instanceBytes:bytes,panes,grilles})
}
const air=new T.Group()
buildBari(air,city,false)
assert(!shaderOf(air.getObjectByName('San Nicola box stone').material).vertexShader.includes('vTower'))
console.log('PASS Bari · tower selection, side openings, grilles, glazing, street-only shading and instance budgets')
