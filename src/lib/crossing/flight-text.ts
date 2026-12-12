// Three airspace names, steering cue, stopped time, impact warning, close pass, orbital titles.
type Pack=[string,string,string,string,string,string,string,string,string]
const language:Record<string,Pack>={
  it:['New York sommersa','L’ora immobile','Il lamento','Segui la freccia con i tasti direzionali o lo stick. Passa nell’anello azzurro.','Tempo fermo · puoi ancora virare','Onda in arrivo','Sfiorato','Oltre l’atmosfera','Orizzonte degli eventi'],
  en:['Drowned New York','The still hour','The keening','Follow the arrow with the arrow keys or stick. Fly through the blue ring.','Time stopped · you can still turn','Wave incoming','Close call','Beyond the atmosphere','Event horizon'],
  fr:['New York engloutie','L’heure immobile','La plainte','Suis la flèche avec les touches de direction ou le stick. Traverse l’anneau bleu.','Temps figé · tu peux encore virer','Vague imminente','De justesse','Au-delà de l’atmosphère','Horizon des événements'],
  es:['Nueva York sumergida','La hora inmóvil','El lamento','Sigue la flecha con las teclas de dirección o la palanca. Cruza el aro azul.','Tiempo detenido · aún puedes girar','Se acerca la onda','Por poco','Más allá de la atmósfera','Horizonte de sucesos'],
  ja:['水没したニューヨーク','止まった時','慟哭','矢印キーかスティックで矢印に従い、青い輪をくぐれ。','時が止まった。まだ旋回できる','衝撃波接近','間一髪','大気圏の彼方','事象の地平面'],
  uk:['Затоплений Нью-Йорк','Нерухома година','Голосіння','Рухайся за стрілкою за допомогою клавіш зі стрілками або стіка. Пролети крізь синє кільце.','Час зупинився · ще можна повертати','Хвиля наближається','Ледь розминулися','За межами атмосфери','Горизонт подій'],
  ru:['Затопленный Нью-Йорк','Застывший час','Плач','Следуй за стрелкой с помощью клавиш со стрелками или стика. Пролети сквозь синее кольцо.','Время застыло · ещё можно свернуть','Волна приближается','Едва разминулись','За пределами атмосферы','Горизонт событий'],
  pl:['Zatopiony Nowy Jork','Nieruchoma godzina','Lament','Podążaj za strzałką klawiszami kierunku lub drążkiem. Przeleć przez błękitną obręcz.','Czas stanął · wciąż możesz skręcać','Fala nadciąga','O włos','Poza atmosferą','Horyzont zdarzeń'],
  'pt-BR':['Nova York submersa','A hora imóvel','O lamento','Siga a seta com as teclas de direção ou o analógico. Atravesse o anel azul.','Tempo parado · você ainda pode virar','Onda se aproximando','Por pouco','Além da atmosfera','Horizonte de eventos'],
  ar:['نيويورك الغارقة','الساعة الساكنة','النحيب','اتبع السهم بمفاتيح الاتجاه أو عصا التحكم. حلّق عبر الحلقة الزرقاء.','توقف الزمن · لا يزال بإمكانك الانعطاف','موجة تقترب','نجوت بصعوبة','خارج الغلاف الجوي','أفق الحدث'],
  he:['ניו יורק השקועה','השעה שקפאה','הקינה','עקוב אחרי החץ בעזרת מקשי החצים או המוט. טוס דרך הטבעת הכחולה.','הזמן עצר · עדיין אפשר לפנות','הגל מתקרב','כמעט נפגעת','מעבר לאטמוספרה','אופק האירועים'],
  'zh-Hans':['沉没的纽约','凝固的时刻','哀鸣','用方向键或摇杆跟随箭头，穿过蓝色圆环。','时间静止了，你仍能转向','冲击波来袭','擦身而过','飞出大气层','事件视界'],
  ko:['물에 잠긴 뉴욕','멈춘 시간','통곡','방향키나 스틱으로 화살표를 따라 파란 고리를 통과하세요.','시간이 멈췄지만 아직 방향을 바꿀 수 있어요','충격파 접근 중','아슬아슬한 회피','대기권 너머','사건의 지평선'],
  sw:['New York iliyozama','Saa iliyoganda','Kilio','Fuata mshale kwa vitufe vya mwelekeo au kijiti. Pita ndani ya pete ya buluu.','Muda umesimama · bado unaweza kugeuka','Wimbi linakaribia','Umenusurika','Nje ya angahewa','Upeo wa matukio']
}
export function phrases(lang:string|undefined,it:boolean){
  const words=lang&&Object.hasOwn(language,lang)?language[lang]:language[it?'it':'en']
  const [a,b,c,help,stopped,incoming,skim,orbit,horizon]=words
  return {phase:[a,b,c],help,stopped,incoming,skim,orbit,horizon}
}
