// The simulations are independent of the display refresh rate and DOM.
export type Point={x:number,y:number}
export type Direction='left'|'right'|'up'|'down'
export type Result='win'|'loss'|null
const vector:Record<Direction,Point>={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}}
const index=(n:number)=>Math.floor(Math.random()*n)
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
// Repeated fractions of a frame can end just below the next simulation tick.
const epsilon=1e-10

export class Wire {
 readonly width=21
 readonly height=15
 body=[{x:9,y:7},{x:8,y:7},{x:7,y:7},{x:6,y:7}]
 snack={x:15,y:7}
 direction:Direction='right'
 turns:Direction[]=[]
 result:Result=null
 elapsed=0
 get score(){return this.body.length-4}
 get interval(){return Math.max(.078,.202-this.score*.004)}
 steer(command:Direction){
  const before=vector[this.turns.at(-1)??this.direction],now=vector[command]
  if(this.turns.length<2&&before.x*now.x+before.y*now.y===0)this.turns.push(command)
 }
 step(seconds:number){
  this.elapsed+=seconds
  while(!this.result&&this.elapsed+epsilon>=this.interval){
   this.elapsed=Math.max(0,this.elapsed-this.interval)
   this.direction=this.turns.shift()??this.direction
   const v=vector[this.direction]
   const x=this.body[0].x+v.x,y=this.body[0].y+v.y
   const eat=this.snack.x===x&&this.snack.y===y
   if(x<0||x>=this.width||y<0||y>=this.height||
     this.body.some((p,i)=>(eat||i<this.body.length-1)&&p.x===x&&p.y===y)){
    this.result='loss';return
   }
   this.body.unshift({x,y})
   if(!eat){this.body.pop();continue}
   const used=new Set(this.body.map(p=>p.y*this.width+p.x))
   const available=this.width*this.height-used.size
   if(!available){this.result='win';return}
   let n=index(available)
   for(let i=0;i<this.width*this.height;i++){
    if(!used.has(i)&&n--===0){this.snack={x:i%this.width,y:Math.floor(i/this.width)};break}
   }
  }
 }
}

// Fixed time steps keep contacts reproducible on both 30 and 120 Hz displays.
export class Rally {
 readonly width=320
 readonly height=200
 readonly span=22
 readonly goal=7
 player=100
 cpu=100
 score=0
 rival=0
 x=160
 y=100
 vx=-157
 vy=56
 hits=0
 wait=.6
 elapsed=0
 result:Result=null
 target?:number
 step(seconds:number,move:number){
  const dt=1/120
  this.elapsed+=seconds
  while(!this.result&&this.elapsed+epsilon>=dt){
   this.elapsed=Math.max(0,this.elapsed-dt)
   const delta=move?move*235*dt:this.target===undefined?0:clamp(this.target-this.player,-3,3)
   this.player=clamp(this.player+delta,this.span,this.height-this.span)
   if(this.wait>epsilon){this.wait=Math.max(0,this.wait-dt);continue}
   const aim=this.vx>0?this.y+Math.sin(this.x*.05+this.hits)*10:100
   const limit=dt*(128+Math.min(35,this.hits*4))
   this.cpu=clamp(this.cpu+clamp(aim-this.cpu,-limit,limit),this.span,this.height-this.span)
   this.x+=this.vx*dt;this.y+=this.vy*dt
   if(this.y<4||this.y>196){this.y=clamp(this.y,4,196);this.vy*=-1}
   const left=this.vx<0,paddle=left?this.player:this.cpu
   const face=left?20:300
   const previous=this.x-this.vx*dt
   if((left?previous>=face&&this.x<face:previous<=face&&this.x>face)&&Math.abs(this.y-paddle)<=this.span+4){
    const speed=Math.min(353,177+10*++this.hits),angle=(this.y-paddle)*.041
    this.x=face;this.vx=(left?1:-1)*Math.cos(angle)*speed;this.vy=Math.sin(angle)*speed
   }
   if(this.x<0||this.x>320){
    if(left)this.rival++;else this.score++
    if(this.score===this.goal)this.result='win'
    if(this.rival===this.goal)this.result='loss'
    this.x=160;this.y=100;this.vx=left?-157:157
    this.vy=(this.rival+this.score)%2?-56:56;this.wait=.72;this.hits=0
   }
  }
 }
}

// Pairs of independent notes settle into columns. Adjoining groups of four
// play a chord, release their neighbours and can start a chain reaction.
export const toneCols=9,toneRows=12
const spin=[vector.right,vector.down,vector.left,vector.up]
const notes=()=>[1+index(4),1+index(4)]
export function resolveChords(board:number[]){
 let chain=0,score=0
 for(;;){
  const seen=new Set<number>(),removed:number[]=[]
  for(let i=0;i<board.length;i++){
   if(!board[i]||seen.has(i))continue
   const component=[i]
   seen.add(i)
   for(const p of component){
    for(const v of spin){
     const x=p%toneCols+v.x,y=Math.floor(p/toneCols)+v.y,n=y*toneCols+x
     if(x>=0&&x<toneCols&&!seen.has(n)&&board[n]===board[i]){
      seen.add(n);component.push(n)
     }
    }
   }
   if(component.length>=4)removed.push(...component)
  }
  if(!removed.length)return {score,chain}
  for(const p of removed)board[p]=0
  score+=removed.length*10*++chain
  for(let x=0;x<toneCols;x++){
   let end=(toneRows-1)*toneCols+x
   for(let n=end;n>=0;n-=toneCols)if(board[n]){board[end]=board[n];end-=toneCols}
   for(let n=end;n>=0;n-=toneCols)board[n]=0
  }
 }
}
export class Chords {
 board=Array<number>(toneRows*toneCols).fill(0)
 x=3;y=0;turn=0
 pair=notes()
 next=notes()
 score=0
 chain=0
 elapsed=0
 drops=0
 result:Result=null
 get interval(){return Math.max(.24,.81-this.drops*.008)}
 spots(x=this.x,y=this.y,turn=this.turn){
  const v=spin[turn]
  return [{x,y},{x:x+v.x,y:y+v.y}]
 }
 fits(x:number,y:number,turn:number){
  return this.spots(x,y,turn).every(p=>p.x>=0&&p.x<toneCols&&p.y>=0&&p.y<toneRows&&!this.board[p.y*toneCols+p.x])
 }
 steer(command:Direction){
  if(this.result)return
  if(command==='down'){while(this.fits(this.x,this.y+1,this.turn))this.y++;this.elapsed=0;this.deposit()}
  else if(command==='up'){
   const turn=(this.turn+1)%4
   for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
    if(this.fits(this.x+dx,this.y+dy,turn)){this.x+=dx;this.y+=dy;this.turn=turn;break}
   }
  }else if(this.fits(this.x+vector[command].x,this.y,this.turn))this.x+=vector[command].x
 }
 deposit(){
  // Allow each half to fall even when its partner hits a taller column.
  const cells=this.spots().map((p,i)=>({...p,note:this.pair[i]})).sort((a,b)=>b.y-a.y)
  for(const p of cells){
   let i=p.y*toneCols+p.x
   while(this.board[i+toneCols]===0)i+=toneCols
   this.board[i]=p.note
  }
  const result=resolveChords(this.board)
  this.chain=result.chain;this.score+=result.score;this.drops++
  this.x=3;this.y=0;this.turn=0;this.pair=this.next;this.next=notes()
  if(!this.fits(this.x,this.y,this.turn))this.result='loss'
 }
 step(seconds:number){
  if(this.result)return
  this.elapsed+=seconds
  // Keep the rest of the frame on automatic landings. The new pair can
  // have a shorter interval. Only an explicit drop starts a fresh timer.
  while(!this.result&&this.elapsed+epsilon>=this.interval){
   this.elapsed=Math.max(0,this.elapsed-this.interval)
   if(this.fits(this.x,this.y+1,this.turn))this.y++
   else this.deposit()
  }
 }
}

// Seven tableau piles, four foundations, stock and waste. Suits alternate
// dark/light. The draw pile turns over only after the last waste card.
export const stock=11,waste=12
export const rank=(card:number)=>card%13
export const suit=(card:number)=>Math.floor(card/13)
type Choice={pile:number,at:number}
type Position={piles:number[][],hidden:number[],moves:number}
export class Patience {
 piles=Array.from({length:13},()=>[] as number[])
 hidden:number[]=[]
 history:Position[]=[]
 moves=0
 from?:Choice
 constructor(){
  const deck=Array.from({length:52},(_,i)=>i)
  for(let i=51;i>0;i--){
   const j=index(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  for(let i=0;i<7;i++){
   this.piles[i]=deck.splice(0,i+1)
   this.hidden.push(i)
  }
  this.piles[stock]=deck
 }
 get score(){return this.piles.slice(7,11).reduce((sum,p)=>sum+p.length,0)}
 get result():Result{return this.score===52?'win':null}
 remember(){
  this.history.push({piles:this.piles.map(p=>p.slice()),hidden:this.hidden.slice(),moves:this.moves})
  if(this.history.length>150)this.history.shift()
  this.moves++
 }
 undo(){
  this.from=undefined
  const previous=this.history.pop()
  if(previous){this.piles=previous.piles;this.hidden=previous.hidden;this.moves=previous.moves}
 }
 accepts(dest:number){
  if(!this.from||dest===this.from.pile||dest>=stock||dest<0)return false
  const source=this.piles[this.from.pile],card=source[this.from.at]
  const top=this.piles[dest].at(-1)
  if(dest<7)return top===undefined?rank(card)===12:
   rank(card)+1===rank(top)&&suit(card)%2!==suit(top)%2
  return this.from.at===source.length-1&&suit(card)===dest-7&&rank(card)===this.piles[dest].length
 }
 tap(pile:number,at=this.piles[pile].length-1){
  if(this.result)return
  const cards=this.piles[pile]
  if(pile===stock){
   this.from=undefined
   if(!cards.length&&!this.piles[waste].length)return
   this.remember()
   if(cards.length)this.piles[waste].push(cards.pop()!)
   else this.piles[stock]=this.piles[waste].splice(0).reverse()
  }else if(this.from&&this.accepts(pile)){
   this.remember()
   const source=this.from.pile
   cards.push(...this.piles[source].splice(this.from.at))
   if(source<7&&this.hidden[source]===this.piles[source].length&&this.hidden[source]>0)this.hidden[source]--
   this.from=undefined
  }else if(at<(this.hidden[pile]??0)||at>=cards.length||pile>=7&&at!==cards.length-1||
   this.from?.pile===pile&&this.from.at===at)this.from=undefined
  else this.from={pile,at}
 }
}
