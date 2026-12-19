import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Chords,Patience,Rally,Wire,resolveChords,toneCols,toneRows,stock,waste} from '../src/lib/arcade-rules.ts'
import {arcadeCopy,cardCopy} from '../src/lib/arcade-copy.ts'

const langs=['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']
assert.deepEqual(Object.keys(arcadeCopy).sort(),langs.sort())
assert.deepEqual(Object.keys(cardCopy).sort(),langs)
for(const labels of Object.values(cardCopy)){
 assert.equal(labels.length,15)
 assert(labels.every(t=>t.trim().length))
 assert.equal(new Set(labels.slice(0,4)).size,4)
}
for(const labels of Object.values(arcadeCopy)){
 assert.equal(labels.length,19)
 assert(labels.every(t=>t.trim().length))
}
assert.match(readFileSync(new URL('../src/lib/classic-desk.ts',import.meta.url),'utf8'),/await import\('\.\/arcade-mac'\)/)
const wire=new Wire()
wire.steer('left')
wire.step(wire.interval*6+.001)
assert.equal(wire.score,1)
assert(!wire.body.some(p=>p.x===wire.snack.x&&p.y===wire.snack.y))
wire.steer('down');wire.steer('left');wire.steer('up')
wire.step(wire.interval*2+.001)
assert.deepEqual(wire.body[0],{x:14,y:8})
wire.steer('up');wire.step(.21)
assert.equal(wire.result,'loss')
const wall=new Wire()
wall.steer('up');wall.step(4)
assert.equal(wall.result,'loss')

for(const hz of [30,60,120]){
 const r=new Rally()
 for(let n=0;n<hz;n++)r.step(1/hz,1)
 assert.equal(r.player,r.height-r.span)
 assert(Math.abs(r.x-97.2)<1.4,hz+' Hz, x='+r.x)
 r.y=r.player;r.x=21;r.vy=0
 r.step(1/30,0)
 assert(r.vx>0&&r.hits===1)
 for(let i=0;i<r.goal;i++){
  r.wait=0;r.x=319;r.vx=240;r.step(.02,0)
 }
 assert.equal(r.result,'win')
 assert.equal(r.score,7)
 const defeat=new Rally()
 defeat.rival=6;defeat.wait=0;defeat.x=1;defeat.step(.1,0)
 assert.equal(defeat.result,'loss')
}

// Constant note pairs make the same landings and clears deterministic.
// Check the fractional remainder as well as the visible board.
const originalRandom=Math.random
try{
 Math.random=()=>.75
 const reference=new Chords()
 reference.step(40)
 assert.equal(reference.drops,4)
 assert.equal(reference.y,4)
 assert(Math.abs(reference.elapsed-.172)<1e-8)
 for(const hz of [1,5,8,10,24,30,60,90,120,144,240]){
  const c=new Chords(),r=new Rally(),w=new Wire()
  for(let n=0;n<40*hz;n++)c.step(1/hz)
  assert.deepEqual(c.board,reference.board)
  assert.equal(c.drops,reference.drops)
  assert.equal(c.y,reference.y)
  assert.equal(c.score,reference.score)
  assert(Math.abs(c.elapsed-reference.elapsed)<1e-8)
  for(let n=0;n<hz;n++){r.step(1/hz,0);w.step(1.01/hz)}
  assert(Math.abs(r.x-97.2)<1e-8,hz+' Hz: missed rally step')
  assert.equal(w.body[0].x,14)
  c.steer('down')
  assert.equal(c.elapsed,0)
 }
}finally{Math.random=originalRandom}

const board=Array(toneCols*toneRows).fill(0)
const last=board.length-toneCols
// A vertical chord frees a floating note, completing a second chord.
for(let j=0;j<4;j++)board[last-j*toneCols]=1
board[last-4*toneCols]=2
board.fill(2,last+1,last+4)
assert.deepEqual(resolveChords(board),{score:120,chain:2})
assert(board.every(n=>n===0))
const pair=new Chords()
pair.pair=[1,3]
pair.steer('up')
for(let i=0;i<10;i++)pair.steer('left')
pair.steer('down')
assert.equal(pair.board[last],3)
assert.equal(pair.board[last-toneCols],1)
for(let i=0;i<12;i++){
 pair.pair=i%2?[1,2]:[3,4];pair.steer('down')
}
assert.equal(pair.result,'loss')
const deck=new Patience()
const start=deck.piles.map(p=>p.slice())
assert.equal(new Set(deck.piles.flat()).size,52)
assert.equal(deck.piles[stock].length,24)
for(let i=0;i<24;i++)deck.tap(stock)
assert.equal(deck.piles[waste].length,24)
deck.tap(stock)
assert.deepEqual(deck.piles,start)
deck.undo();assert.equal(deck.piles[waste].length,24)
deck.piles[0]=[11,23,9]
deck.piles[1]=[24,38]
deck.hidden[0]=0;deck.hidden[1]=1
deck.tap(0,0)
assert(!deck.accepts(1),'two black cards cannot stack')
deck.piles[1][1]=25
assert(deck.accepts(1))
deck.tap(1)
assert.deepEqual(deck.piles[1],[24,25,11,23,9])
deck.piles[2]=[12];deck.hidden[2]=0
deck.tap(2);deck.tap(0)
assert.deepEqual(deck.piles[0],[12])
deck.piles[3]=[41,0];deck.hidden[3]=1
deck.tap(3);assert(!deck.accepts(8));deck.tap(7)
assert.equal(deck.score,1)
assert.equal(deck.hidden[3],0)
deck.undo()
assert.equal(deck.hidden[3],1)
assert.equal(deck.score,0)
const win=new Patience()
win.piles=Array.from({length:13},()=>[])
win.hidden.fill(0)
for(let i=51;i>=0;i--)win.piles[stock].push(i)
for(let i=0;i<52;i++){win.tap(stock);win.tap(waste);win.tap(7+Math.floor(i/13))}
assert.equal(win.result,'win')
assert.equal(win.score,52)
win.tap(10)
assert.equal(win.from,undefined)
win.undo()
assert.equal(win.result,null)
assert.equal(win.score,51)
assert.deepEqual(win.piles[waste],[51])
win.tap(waste);win.tap(10)
assert.equal(win.result,'win')
assert.equal(new Set(win.piles.flat()).size,52)
console.log('PASS · Four Macintosh games, 14 languages, stock and undo through 52-card win, snake turns, 11 refresh rates from 1 to 240 Hz, chord chains and collisions')
