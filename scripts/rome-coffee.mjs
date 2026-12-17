import assert from 'node:assert/strict'
import {coffeeCycle,nearCoffee,coffeeLabels} from '../src/lib/crossing/rome-coffee-cycle.ts'
import {canShop,counter,kiosk} from '../src/lib/crossing/rome-basket.ts'

const langs='it en es fr uk ru pl pt-BR ar he ja ko zh-Hans sw'.split(' ')
assert.equal(new Set(langs.map(code=>coffeeLabels(code).join(' '))).size,14)
for(const lang of langs)assert(coffeeLabels(lang).every(label=>label.trim()))
const x=-1.64,z=-3.9
assert(canShop(x,z)&&nearCoffee(x,z))
for(let food=0;food<8;food++){
 assert.equal(counter(x,z,food).item,-1)
 assert.equal(counter(kiosk.x,z,food).pay,food>0)
 assert.equal(nearCoffee(kiosk.x,z),false)
 assert.equal(nearCoffee(0,z),false)
}
for(const dt of [1/120,1/60,.05]){
 const cycle=coffeeCycle()
 let cups=0
 function frame(press=false,held=false,skip=false,near=true){
  const next=cycle.step(dt,press,press||held,skip,near,cups)
  if(next.drank)cups++
  return next.phase
 }
 function run(seconds,held=false){
  let phase
  for(let t=0;t<seconds;t+=dt)phase=frame(false,held)
  return phase
 }
 assert.equal(frame(true,false,false,false),'idle')
 frame()
 assert.equal(frame(true),'brew')
 assert.equal(run(5,true),'ready')
 // Long press, touch auto-repeat and a premature skip never grant a cup.
 assert.equal(frame(true,true),'ready')
 frame()
 assert.equal(frame(true),'lift')
 assert.equal(frame(false,false,true),'idle')
 run(.45)
 frame(true);run(5);frame(true);run(1.3);frame(true);run(.54)
 assert.equal(frame(false,false,true),'idle')
 assert.equal(cups,0)
 for(let n=1;n<=3;n++){
  run(.5)
  assert.equal(frame(true),'brew')
  assert.equal(run(5),'ready')
  assert.equal(frame(true),'lift')
  assert.equal(run(1.25),'hold')
  assert.equal(frame(true),'sip')
  assert.equal(frame(true,true),'sip')
  assert.equal(run(1.17,true),'sip')
  assert.equal(cups,n)
  assert.equal(run(1.6,true),'idle')
  assert.equal(cups,n)
 }
 run(.52)
 assert.equal(frame(true),'idle')
 assert.equal(cups,3)
}
console.log('Espresso — 14 locales, 8 baskets, pause-independent clocks, edges, cancellation and three-cup cap')
