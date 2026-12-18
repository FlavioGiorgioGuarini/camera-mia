const words:Record<string,string[]>={
  it:[
    'La corrente comune','Ruota gli specchi verso due quartieri','Invia luce','Servono due raggi diversi','La città conserva la tua luce.',
    'L’ora blu','Registra','Raggiungi un cerchio','Fissa l’eco','Vai all’altro cerchio','Sincronizza','Attendi la tua eco','Riprova il percorso','Due partenze. Una sola memoria.',
    'Il contrario del silenzio','Scegli una sezione del coro','Ascolta fino al cerchio pieno','Cedi il gesto','Segui il respiro','Ora le maschere riflettono chi ascolta.'
  ],
  en:[
    'The Common Current','Turn the mirrors toward two districts','Send light','Two different beams needed','The city keeps your light.',
    'The Blue Hour','Record','Reach either circle','Set echo','Go to the other circle','Sync','Wait for your echo','Try the route again','Two departures. One memory.',
    'The Opposite of Silence','Choose a choir section','Listen until the circle fills','Yield the cue','Follow the breath','The masks now reflect the listeners.'
  ],
  fr:[
    'Le courant commun','Oriente les miroirs vers deux quartiers','Éclairer','Deux rayons distincts requis','La ville garde ta lumière.',
    'L’heure bleue','Enregistrer','Rejoins un cercle','Fixer l’écho','Rejoins l’autre cercle','Synchroniser','Attends ton écho','Refais le trajet','Deux départs. Un seul souvenir.',
    'Le contraire du silence','Choisis un pupitre du chœur','Écoute jusqu’au cercle plein','Céder le geste','Suis le souffle','Les masques reflètent enfin le public.'
  ],
  es:[
    'La corriente común','Gira los espejos hacia dos barrios','Enviar luz','Se necesitan dos rayos distintos','La ciudad conserva tu luz.',
    'La hora azul','Grabar','Llega a un círculo','Fijar eco','Ve al otro círculo','Sincronizar','Espera a tu eco','Repite el recorrido','Dos salidas. Un solo recuerdo.',
    'Lo contrario del silencio','Elige una sección del coro','Escucha hasta llenar el círculo','Ceder el gesto','Sigue la respiración','Las máscaras ya reflejan al público.'
  ],
  'pt-BR':[
    'A corrente comum','Gire os espelhos para dois bairros','Enviar luz','É preciso ter dois feixes distintos','A cidade guarda a sua luz.',
    'A hora azul','Gravar','Chegue a um círculo','Fixar eco','Vá ao outro círculo','Sincronizar','Espere seu eco','Refaça o caminho','Duas partidas. Uma lembrança.',
    'O oposto do silêncio','Escolha uma seção do coro','Ouça até o círculo encher','Ceder o gesto','Siga a respiração','As máscaras agora refletem a plateia.'
  ],
  ru:[
    'Общий ток','Направьте зеркала на два района','Дать свет','Нужны два разных луча','Город хранит ваш свет.',
    'Синий час','Запись','Встаньте в любой круг','Запомнить эхо','Идите к другому кругу','Синхронизация','Дождитесь своего эха','Повторите путь','Два отправления. Одна память.',
    'Противоположность тишины','Выберите группу хора','Слушайте до заполнения круга','Передать жест','Следуйте за дыханием','Теперь маски отражают лица зрителей.'
  ],
  uk:[
    'Спільний струм','Спрямуйте дзеркала на два райони','Дати світло','Потрібні два різні промені','Місто зберігає ваше світло.',
    'Синя година','Запис','Станьте в будь-яке коло','Закріпити луну','Ідіть до іншого кола','Синхронізація','Дочекайтеся своєї луни','Повторіть шлях','Два відправлення. Один спогад.',
    'Протилежність тиші','Виберіть групу хору','Слухайте до заповнення кола','Передати жест','Стежте за подихом','Тепер маски відбивають обличчя слухачів.'
  ],
  ar:[
    'التيار المشترك','وجّه المرايا نحو حيّين','أرسل الضوء','تحتاج إلى شعاعين مختلفين','تحتفظ المدينة بنورك.',
    'الساعة الزرقاء','تسجيل','قف داخل إحدى الدائرتين','ثبّت الصدى','اذهب إلى الدائرة الأخرى','مزامنة','انتظر صداك','أعد المحاولة','رحلتان وذكرى واحدة.',
    'نقيض الصمت','اختر مجموعة من الجوقة','استمع حتى تمتلئ الدائرة','سلّم الإشارة','اتبع إيقاع التنفّس','تعكس الأقنعة الآن وجوه المستمعين.'
  ],
  he:[
    'הזרם המשותף','כוונו את המראות לשתי שכונות','שלחו אור','דרושות שתי קרניים שונות','העיר שומרת את האור שלכם.',
    'השעה הכחולה','הקלטה','היכנסו לאחד המעגלים','קיבוע ההד','עברו למעגל השני','סנכרון','המתינו להד שלכם','נסו שוב את המסלול','שתי יציאות. זיכרון אחד.',
    'ההפך משתיקה','בחרו קבוצה במקהלה','הקשיבו עד שהמעגל יתמלא','העבירו את הסימן','עקבו אחר הנשימה','עכשיו המסכות משקפות את פני הקהל.'
  ],
  sw:[
    'Mtiririko wa pamoja','Elekeza vioo kwenye mitaa miwili','Tuma mwanga','Miale miwili tofauti inahitajika','Jiji linahifadhi mwanga wako.',
    'Saa ya buluu','Rekodi','Fika kwenye duara lolote','Weka mwangwi','Nenda kwenye duara lingine','Sawazisha','Subiri mwangwi wako','Rudia njia','Safari mbili. Kumbukumbu moja.',
    'Kinyume cha ukimya','Chagua sehemu ya kwaya','Sikiliza hadi duara lijae','Pitisha ishara','Fuata pumzi','Sasa vinyago vinaakisi nyuso za wasikilizaji.'
  ],
  pl:[
    'Wspólny prąd','Skieruj lustra na dwie dzielnice','Wyślij światło','Potrzeba dwóch różnych promieni','Miasto zachowuje twoje światło.',
    'Niebieska godzina','Nagraj','Wejdź do dowolnego kręgu','Zapisz echo','Idź do drugiego kręgu','Synchronizuj','Poczekaj na swoje echo','Powtórz trasę','Dwa odjazdy. Jedno wspomnienie.',
    'Przeciwieństwo ciszy','Wybierz sekcję chóru','Słuchaj, aż krąg się wypełni','Oddaj gest','Podążaj za oddechem','Maski odbijają teraz twarze słuchaczy.'
  ],
  'zh-Hans':[
    '共同的电流','转动镜面，照向两个街区','传递光芒','需要两束方向不同的光','城市留住了你的光。',
    '蓝调时刻','录制','走进任意一个圆圈','固定回声','走向另一个圆圈','同步','等待你的回声','重新走一遍','两趟列车，同一段记忆。',
    '沉默的反面','选择合唱声部','聆听，直到圆环填满','交出指挥权','跟随呼吸','面具终于映出了听众的脸。'
  ],
  ko:[
    '공동의 전류','거울을 돌려 두 구역을 비추세요','빛 보내기','서로 다른 두 빛줄기가 필요해요','도시가 당신의 빛을 간직합니다.',
    '푸른 시간','기록','아무 원에나 들어가세요','메아리 고정','다른 원으로 이동하세요','동기화','메아리를 기다리세요','다시 걸어 보세요','두 번의 출발. 하나의 기억.',
    '침묵의 반대','합창단의 파트를 선택하세요','원이 찰 때까지 들으세요','지휘 넘기기','호흡을 따르세요','이제 가면에 관객의 얼굴이 비칩니다.'
  ],
  ja:[
    '分かち合う電流','鏡を回して二つの地区を照らす','光を送る','異なる二本の光が必要です','街はあなたの光を覚えている。',
    '青の時間','記録','どちらかの円に入る','残響を固定','もう一方の円に向かう','同期','自分の残響を待つ','もう一度歩く','二つの旅立ち。一つの記憶。',
    '沈黙の反対','合唱のパートを選ぶ','円が満ちるまで聴く','合図を譲る','呼吸に合わせる','仮面に初めて観客の顔が映る。'
  ]
}
export function phrases(lang='en'){
  const code=lang.split('-')[0]
  return words[lang]??words[code==='zh'?'zh-Hans':code==='pt'?'pt-BR':code]??words.en
}
export const chapters=(lang:string)=>[0,5,14].map(i=>phrases(lang)[i])
export const numeral=['Ⅰ','Ⅱ','Ⅲ']
export const symbols=(s:string)=>'\u2066'+s+'\u2069'
export function meter(n:number){
  const k=Math.round(Math.max(0,Math.min(1,n))*8)
  return symbols('●'.repeat(k)+'○'.repeat(8-k))
}
