import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {encounter,reveal} from '../src/lib/abyss-round.ts'
import {abyssWords} from '../src/lib/abyss-words.ts'
const expected={
 'reaper.glb':'9f375d202c2f20e110af0a1487adf9f3986a060508eb87d3d02437e026dd21ec',
 'rifle.glb':'d093b6958bd2fde93e119a9f1f736ef0652c115f388664a8ecb59a04f98892fb',
 'bullet.glb':'da76b7ae8c1ee98db56bc0cd79978c55f2909fe61f0444a3854cac47cdbaaa31',
 'horror-trailer-576252.mp3':'2ce0e37a8868e5409201389096491680747e0e56c9dcf29cfe55ee92de80009b'
}
for(const [file,hash] of Object.entries(expected)){
 const input=readFileSync('public/abyss/'+file)
 assert.equal(createHash('sha256').update(input).digest('hex'),hash,file)
}
for(const fps of [18,30,60,120]){
 const fight=encounter(),dt=1/fps
 assert(!fight.shoot()&&!fight.dodge(1)&&!fight.strike(true))
 for(let i=0;i<fps*(reveal-.5);i++)fight.step(dt)
 assert.equal(fight.status(),'intro')
 fight.skip()
 assert(fight.shoot()&&!fight.shoot())
 let landed=0
 for(let i=0;i<fps*50;i++)if(fight.step(dt)==='bite')landed++
 assert.equal(landed,4);assert.equal(fight.status(),'loss')
 assert(!fight.strike(true)&&!fight.shoot())
 const evade=encounter()
 evade.skip()
 let dodged=0,locked=false
 for(let i=0;i<fps*26;i++){
  const cue=evade.step(dt)
  if(evade.data.locked&&evade.data.phase>5.33&&!locked){
   locked=true;assert(evade.dodge(dodged%2?1:-1));assert(!evade.dodge(1))
  }
  if(cue==='clear'){locked=false;dodged++}
 }
 assert.equal(dodged,3);assert.equal(evade.data.hull,100)
 assert(evade.strike(false));assert.equal(evade.data.health,96)
 for(let i=0;i<12;i++)assert(evade.strike(true))
 assert.equal(evade.status(),'win')
 for(let i=0;i<fps*16;i++)evade.step(dt)
 assert.equal(evade.data.hull,100);assert(!evade.shoot())
}
for(const lang of ['it','en','fr','pt-BR','es','uk','ru','sw','ko','ja','ar','he','pl','zh-Hans']){
 const words=abyssWords(lang)
 assert.equal(Object.keys(words).length,16)
 assert(Object.values(words).every(s=>s.trim().length))
}
console.log('PASS · Abyss bundle, 14 locales, shot cooldown, dodges, defeat and victory at 18–120 fps')
