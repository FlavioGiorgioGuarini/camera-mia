import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {BariLight} from '../src/lib/crossing/bari-light.ts'
import {buildBari} from '../src/lib/crossing/bari-map.ts'

const city=JSON.parse(readFileSync(process.argv[2]??new URL('../public/bari/bari.json',import.meta.url)))
function at(texture,x,z){
  const {data,width,height}=texture.image
  const i=Math.floor((x+144)*width/448),j=Math.floor((z-x*36/64+144)*height/864)
  assert(i>=0&&i<width&&j>=0&&j<height)
  return data[j*width+i]/4
}
for(const high of [false,true]){
  const block=new BariLight(high)
  const wall=[[-4,-2],[4,-2],[4,2],[-4,2]].map(([x,t])=>new T.Vector2(x,t+x*36/64))
  block.block(wall,8)
  block.block(wall,3)
  const test=block.bake()
  assert.equal(at(test,-4,-4*36/64),0)
  assert(Math.abs(at(test,6,6*36/64)-(8-2*45/64))<1)
  assert.equal(at(test,6,6*36/64+3),0)
  assert.equal(at(test,19,19*36/64),0)
  const group=new T.Group()
  const {route,roads}=buildBari(group,city,high,undefined,true)
  assert.deepEqual(route.map(({x,z,name})=>[x,z,name]),city.route)
  assert.equal(roads,city.roads)
  const surfaces=new Set(group.children.map(m=>m.material).filter(m=>m.aoMap))
  const maps=new Set([...surfaces].map(m=>m.aoMap))
  assert.equal(surfaces.size,4)
  assert.equal(maps.size,1)
  const [map]=maps
  assert.equal(map.format,T.RedFormat)
  assert(map.image.width<=1024&&map.image.height<=2048)
  assert.equal(map.image.data.length,high?1548288:387072)
  const cover=route.filter(p=>at(map,p.x,p.z)>1).length
  assert(cover>0&&cover<route.length)
  for(const material of surfaces){
    const shader={...T.ShaderLib.standard}
    material.onBeforeCompile(shader)
    assert(shader.vertexShader.includes('vStreet='))
    assert(shader.fragmentShader.includes('texture2D(aoMap,atSun)'))
    assert(!shader.fragmentShader.includes('#include <aomap_fragment>'))
    if(material.vertexColors)assert(shader.fragmentShader.includes('roughnessFactor=surfaceRoughness'))
  }
  let markings=0,asphalt=0
  for(const m of group.children.filter(m=>m.name.startsWith('Bari · '))){
    const uv=m.geometry.attributes.uv
    for(let i=0;i<uv.count;i++){
      if(uv.getY(i)===-6144)markings++
      if(uv.getY(i)===-4096){assert.equal(Math.abs(uv.getX(i)),1);asphalt++}
    }
  }
  assert(markings>0&&asphalt>0)
  console.log(high?'high':'mobile',map.image.data.length,'R8 bytes,',cover+'/'+route.length,'shaded waypoints,',
    group.children.length,'mesh groups,',asphalt/6,'asphalt spans,',markings/6,'markings')
}
const flight=new T.Group()
buildBari(flight,city,false)
assert(!flight.children.some(m=>m.material.aoMap))
console.log('PASS Bari · sun direction, route, shared static texture, materials and flight')
