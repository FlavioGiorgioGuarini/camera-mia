import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fanfare,motifs} from '../src/lib/award-sounds.ts'
import {catalog} from '../src/lib/awards-game.ts'
import {awardWords} from '../src/lib/awards-words.ts'

const hashes=new Set()
const locales='it en ja es fr pt-BR ru zh-Hans ko he ar uk pl sw'.split(' ')
assert.equal(new Set(motifs).size,motifs.length)
for(const {id,rarity,chapter} of catalog){
 const pcm=fanfare(id,rarity,chapter)
 let sum=0,peak=0
 for(const x of pcm){sum+=x*x;peak=Math.max(peak,Math.abs(x))}
 assert(peak<.93&&Math.sqrt(sum/pcm.length)>.016)
 assert(pcm.length>18000&&pcm.length<36000)
 hashes.add(createHash('sha256').update(pcm).digest('hex'))
 for(const locale of locales){
  const {names,rarity:labels,earned}=awardWords(locale)
  assert(names[id]&&labels[rarity]&&earned)
 }
}
assert.equal(hashes.size,catalog.length)
console.log('PASS ·',hashes.size,'distinct award sounds and',locales.length,'localized alert sets')
