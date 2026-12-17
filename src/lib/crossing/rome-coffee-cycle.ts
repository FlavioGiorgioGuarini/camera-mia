// The front of the left service counter. Keep the cross aisle and the
// central payment approach free. This never changes the basket bit mask.
export const machine={x:-1.64,y:.9765,z:-4.76}
export function nearCoffee(x:number,z:number){
 return z>=-4.19&&z< -3.015&&x< -1.08&&Math.hypot(x-machine.x,z+4.19)<1.17
}

type Labels=[string,string,string,string,string,string,string]
const copy:Record<string,Labels>={
 it:['Espresso','Prepara il caffè','Macinatura','Erogazione','Prendi il bicchiere','Bevi','Caffè esaurito'],
 en:['Espresso','Brew coffee','Grinding beans','Brewing','Pick up the cup','Drink','Out of coffee'],
 es:['Café expreso','Preparar café','Moliendo','Preparando café','Recoger el vaso','Beber','Café agotado'],
 fr:['Expresso','Préparer un café','Mouture','Extraction','Prendre le gobelet','Boire','Plus de café'],
 uk:['Еспресо','Приготувати каву','Помел зерен','Приготування','Взяти стаканчик','Випити','Кава закінчилася'],
 ru:['Эспрессо','Приготовить кофе','Помол зёрен','Приготовление','Взять стаканчик','Выпить','Кофе закончился'],
 pl:['Espresso','Zaparz kawę','Mielenie ziaren','Parzenie','Weź kubek','Wypij','Brak kawy'],
 'pt-BR':['Café expresso','Preparar café','Moendo os grãos','Preparando café','Pegar o copo','Beber','Café esgotado'],
 ar:['إسبريسو','حضّر القهوة','طحن الحبوب','تحضير القهوة','خذ الكوب','اشرب','نفدت القهوة'],
 he:['אספרסו','הכנת קפה','טחינת פולים','חליטה','לקחת את הכוס','לשתות','הקפה אזל'],
 ja:['エスプレッソ','コーヒーをいれる','豆を挽いています','抽出中','カップを取る','飲む','コーヒーは品切れです'],
 ko:['에스프레소','커피 내리기','원두 분쇄 중','추출 중','컵 집기','마시기','커피 품절'],
 'zh-Hans':['意式浓缩咖啡','冲煮咖啡','正在研磨咖啡豆','正在萃取','拿起杯子','喝咖啡','咖啡已售罄'],
 sw:['Espresso','Tengeneza kahawa','Kusaga kahawa','Kutengeneza kahawa','Chukua kikombe','Kunywa','Kahawa imekwisha']
}
export const coffeeLabels=(lang:string)=>copy[lang]??copy.en

export const timing={press:.91,grind:1.04,pour:2.24,cut:4.19,ready:4.57,lift:1.14,swallow:.99,lower:1.56,back:2.18}
type Phase='idle'|'brew'|'ready'|'lift'|'hold'|'sip'
export function coffeeCycle(){
 let phase:Phase='idle',age=0,armed=true,cooldown=0
 function enter(next:Phase){phase=next;age=0}
 function reset(){
  enter('idle');armed=false;cooldown=.34
 }
 function step(dt:number,pressed:boolean,held:boolean,skip:boolean,near:boolean,cups:number){
  const was=phase,previous=age
  age+=dt;cooldown=Math.max(0,cooldown-dt)
  const hit=pressed&&armed&&cooldown===0
  if(pressed||held)armed=false
  else armed=true
  if(skip&&phase!=='idle')reset()
  else if(phase==='idle'){
   if(near&&hit&&cups<3)enter('brew')
  }else if(phase==='brew'){
   if(age>=timing.ready)enter('ready')
  }else if(phase==='ready'){
   if(hit)enter('lift')
  }else if(phase==='lift'){
   if(age>=timing.lift)enter('hold')
  }else if(phase==='hold'){
   if(hit)enter('sip')
  }else if(age>=timing.back)reset()
  const drank=phase==='sip'&&previous<timing.swallow&&age>=timing.swallow
  return {phase,age,previous:was===phase?previous:-1,active:phase!=='idle',captured:phase!=='idle'||was!=='idle',drank}
 }
 return {step,active:()=>phase!=='idle'}
}
export type CoffeeFrame=ReturnType<ReturnType<typeof coffeeCycle>['step']>
