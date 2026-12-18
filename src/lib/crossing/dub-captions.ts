import {tideCaption,tideText} from './tide-copy.ts'
import {phrases} from './echo-copy.ts'
import {libretto} from './filo-copy.ts'
import text from './theatre-text.json' with {type:'json'}

// Keep the stage directions and speaker labels in the original theatre script.
// The voice bank contains just the spoken words, without the speaker labels.
const keys=["satnav","fault","legion","bass","stare","ticket","margin","erasure","name","hours","here"]
const captions:Record<string,string[]>={
 "it":["Il navigatore ripete la mia voce. «Non voltarti.»","La terra si è aperta. Il tempo no.","Chi ha svegliato la legione?","Dall’altra parte sento un basso.","Aspetta… guardano tutti me?","Il biglietto eri tu.","È la mia stanza… Ma quale di queste?","Porto su Marte la pagina che volevano cancellare.","Avevamo un nome.","Hanno venduto il nostro tempo.","Siamo ancora qui."],
 "en":["The satnav plays my own voice. “Do not look back.”","The ground split open. Time did not.","Who woke the legion?","There’s a bass line on the other side.","Wait… are they all looking at me?","You were the ticket.","That’s my room… But which one?","I’ll take that page to Mars. The one they tried to erase.","We had names.","They sold our time.","We are still here."],
 "es":["El GPS reproduce mi voz. «No mires atrás».","La tierra se abrió. El tiempo siguió intacto.","¿Quién despertó a la legión?","Oigo un bajo al otro lado.","Un momento… ¿me miran todos a mí?","Tú eras la entrada.","Es mi cuarto… ¿Pero cuál de todos?","Me llevo a Marte la página que intentaron borrar.","Teníamos nombre.","Vendieron nuestro tiempo.","Seguimos aquí."],
 "fr":["Le GPS parle avec ma voix. « Ne te retourne pas. »","La terre s’est fendue. Le temps a tenu bon.","Qui a réveillé la légion ?","J’entends une ligne de basse de l’autre côté.","Attends… c’est moi qu’ils regardent tous ?","Le billet, c’était toi.","C’est ma chambre… Mais laquelle ?","J’emporte sur Mars la page qu’ils voulaient effacer.","On avait des noms.","Ils ont vendu notre temps.","On est toujours là."],
 "ja":["カーナビから僕の声がする。「振り向くな」","大地は裂けた。時はまだ続いている。","軍団を目覚めさせたのは誰だ？","向こうから低音が響く。","待って…みんな、僕を見てる？","切符は君自身だった。","僕の部屋だ…でも、どれが本物？","消されかけたページを、火星に持っていく。","私たちには名前があった。","私たちの時間は売られた。","私たちはまだここにいる。"],
 "uk":["З навігатора лунає мій голос. «Не озирайся».","Земля розкололася. Час уцілів.","Хто розбудив легіон?","З іншого боку чути баси.","Стривай… вони всі на мене дивляться?","Ти і є квиток.","Це моя кімната… Але котра з них?","На Марс я візьму сторінку, яку хотіли стерти.","У нас були імена.","Вони продали наш час.","Ми досі тут."],
 "ru":["Из навигатора звучит мой голос. «Не оглядывайся».","Земля раскололась. Время уцелело.","Кто разбудил легион?","По ту сторону слышны басы.","Постой… они все на меня смотрят?","Билетом был ты.","Это моя комната… Но которая из них?","На Марс я возьму страницу, которую пытались стереть.","У нас были имена.","Они продали наше время.","Мы всё ещё здесь."],
 "pl":["Z nawigacji słyszę własny głos. „Nie oglądaj się”.","Ziemia pękła. Czas ocalał.","Kto zbudził legion?","Po drugiej stronie słychać bas.","Chwila… wszyscy patrzą na mnie?","To ty jesteś biletem.","To mój pokój… Tylko który?","Na Marsa zabiorę stronę, którą chcieli wymazać.","Mieliśmy imiona.","Sprzedali nasz czas.","Nadal tu jesteśmy."],
 "pt-BR":["O GPS toca a minha voz. “Não olhe para trás.”","O chão se abriu. O tempo ficou intacto.","Quem acordou a legião?","Ouço o baixo do outro lado.","Espera… estão todos olhando pra mim?","O ingresso era você.","É o meu quarto… Mas qual deles?","Vou levar pra Marte a página que tentaram apagar.","Tínhamos nomes.","Venderam nosso tempo.","Ainda estamos aqui."],
 "ar":["أسمع صوتي من جهاز الملاحة. «لا تلتفت».","انشقت الأرض. وبقي الزمن سليمًا.","من أيقظ الفيلق؟","أسمع نغمات عميقة في الجانب الآخر.","لحظة… هل ينظرون جميعًا إليّ؟","كنتَ أنت التذكرة.","هذه غرفتي… لكن أيّ واحدة منها؟","سآخذ إلى المريخ الصفحة التي أرادوا محوها.","كانت لنا أسماء.","باعوا وقتنا.","ما زلنا هنا."],
 "he":["הקול שלי בוקע ממכשיר הניווט. ״אל תביט לאחור״.","האדמה נבקעה. הזמן נותר שלם.","מי העיר את הלגיון?","מעבר לדלת נשמע קו בס.","רגע… כולם מסתכלים עליי?","אתה היית הכרטיס.","זה החדר שלי… אבל איזה מהם?","אקח למאדים את העמוד שניסו למחוק.","היו לנו שמות.","מכרו את הזמן שלנו.","אנחנו עדיין כאן."],
 "zh-Hans":["导航里传来我自己的声音。“别回头。”","大地裂开了，时间却完好无损。","谁唤醒了军团？","另一边传来低沉的贝斯声。","等等……他们都在看我吗？","原来你就是那张票。","这是我的房间……可到底是哪一间？","我要把他们想抹去的那一页带到火星。","我们曾有名字。","他们卖掉了我们的时间。","我们还在这里。"],
 "ko":["내비게이션에서 내 목소리가 나온다. “뒤돌아보지 마.”","땅은 갈라졌지만 시간은 멀쩡했다.","누가 군단을 깨웠나?","저 너머로 베이스 소리가 들린다.","잠깐… 다들 날 보고 있잖아?","표는 바로 너였다.","내 방이야… 그런데 어느 쪽이지?","그들이 지우려던 그 페이지를 화성에 가져갈 거야.","우리에게도 이름이 있었다.","그들이 우리 시간을 팔았다.","우린 아직 여기 있다."],
 "sw":["Nasikia sauti yangu kwenye kifaa cha kuongoza gari. “Usigeuke.”","Ardhi ilipasuka. Wakati ukabaki mzima.","Ni nani aliyewaamsha wanajeshi?","Nasikia mdundo wa besi upande wa pili.","Subiri… wote wananitazama mimi?","Wewe ndiye uliyekuwa tiketi.","Hiki ni chumba changu… Lakini ni kipi kati ya hivi?","Nitapeleka Mirihi ukurasa waliotaka kuufuta.","Tulikuwa na majina.","Waliuza muda wetu.","Bado tuko hapa."]
}
export function newCaption(lang:string,key:string):string|undefined{
 // Finale cues share the exact text already displayed in each chapter.
 switch(key){
  case 'tide.roof':return tideText(lang).water[4]
  case 'tide.dawn':return tideText(lang).press[5]
  case 'echo.current':return phrases(lang)[4]
  case 'echo.hour':return phrases(lang)[13]
  case 'echo.masks':return phrases(lang)[19]
  case 'filo.portal':return libretto(lang).portal
  case 'filo.alone':return libretto(lang).alone
  case 'filo.together':return libretto(lang).together
 }
 if(key.startsWith('ada.'))return tideCaption(lang,key)
 if(/^theatre\.(0[1-9]|10)$/.test(key))
  return Object.hasOwn(text,lang)?text[lang as keyof typeof text].lines[Number(key.slice(8))-1]:undefined
 const i=keys.indexOf(key)
 return i>=0&&Object.hasOwn(captions,lang)?captions[lang][i]:undefined
}
