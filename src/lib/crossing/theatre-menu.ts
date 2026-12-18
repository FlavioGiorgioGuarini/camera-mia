// The chapter selector needs these labels before the stage module loads.
const labels={
  "it": {
    "title": "La ventitreesima battuta",
    "reveal": "ORA FLAVIO HA VENTITRÉ ANNI",
    "warning": "Bari, dicembre 2026. Un’anomalia temporale intrappola il pubblico. Il teatro, le maschere e la vicenda sono di fantasia. La scena mostra sangue.",
    "tour": "Visita libera",
    "won": "Dieci si salvano. Due posti restano vuoti."
  },
  "en": {
    "title": "The Twenty-Third Bar",
    "reveal": "FLAVIO IS NOW TWENTY-THREE",
    "warning": "Bari, December 2026. A time loop traps the audience. The theatre, the masked figures and the events are fictional. This scene shows blood.",
    "tour": "Free tour",
    "won": "Ten survive. Two seats stay empty."
  },
  "es": {
    "title": "El vigésimo tercer compás",
    "reveal": "FLAVIO YA TIENE VEINTITRÉS AÑOS",
    "warning": "Bari, diciembre de 2026. Un bucle temporal atrapa al público. El teatro, las figuras enmascaradas y los hechos son ficticios. La escena muestra sangre.",
    "tour": "Visita libre",
    "won": "Diez se salvan. Dos butacas quedan vacías."
  },
  "fr": {
    "title": "La vingt-troisième mesure",
    "reveal": "FLAVIO A MAINTENANT VINGT-TROIS ANS",
    "warning": "Bari, décembre 2026. Une boucle temporelle piège le public. Le théâtre, les silhouettes masquées et les événements sont fictifs. Cette scène montre du sang.",
    "tour": "Visite libre",
    "won": "Dix survivent. Deux fauteuils restent vides."
  },
  "ja": {
    "title": "第23小節",
    "reveal": "フラヴィオは今、23歳",
    "warning": "2026年12月、バーリ。観客が時間のループに閉じ込められる。劇場も仮面の人物も事件も架空のものです。流血表現があります。",
    "tour": "自由見学",
    "won": "10人は助かった。2席は空いたままだ。"
  },
  "uk": {
    "title": "Двадцять третій такт",
    "reveal": "ТЕПЕР ФЛАВІО ДВАДЦЯТЬ ТРИ РОКИ",
    "warning": "Барі, грудень 2026 року. Глядачі потрапляють у часову петлю. Театр, постаті в масках і події вигадані. У сцені є кров.",
    "tour": "Вільна екскурсія",
    "won": "Десятеро врятовані. Два крісла порожні."
  },
  "ru": {
    "title": "Двадцать третий такт",
    "reveal": "ТЕПЕРЬ ФЛАВИО ДВАДЦАТЬ ТРИ ГОДА",
    "warning": "Бари, декабрь 2026 года. Зрители попадают во временную петлю. Театр, люди в масках и события вымышлены. В сцене есть кровь.",
    "tour": "Свободная прогулка",
    "won": "Десять спасены. Два кресла пустуют."
  },
  "pl": {
    "title": "Dwudziesty trzeci takt",
    "reveal": "FLAVIO MA TERAZ DWADZIEŚCIA TRZY LATA",
    "warning": "Bari, grudzień 2026 roku. Publiczność wpada w pętlę czasową. Teatr, postacie w maskach i wydarzenia są fikcyjne. W tej scenie widać krew.",
    "tour": "Swobodne zwiedzanie",
    "won": "Dziesięć osób ocalało. Dwa fotele są puste."
  },
  "pt-BR": {
    "title": "O vigésimo terceiro compasso",
    "reveal": "AGORA FLAVIO TEM VINTE E TRÊS ANOS",
    "warning": "Bari, dezembro de 2026. A plateia fica presa em um ciclo temporal. O teatro, as figuras mascaradas e os acontecimentos são fictícios. A cena mostra sangue.",
    "tour": "Visita livre",
    "won": "Dez se salvaram. Duas poltronas ficaram vazias."
  },
  "ar": {
    "title": "المازورة الثالثة والعشرون",
    "reveal": "بلغ فلافيو الآن الثالثة والعشرين",
    "warning": "باري، ديسمبر 2026. يقع الجمهور في حلقة زمنية. المسرح والشخصيات المقنّعة والأحداث من نسج الخيال. تظهر دماء في هذا المشهد.",
    "tour": "جولة حرة",
    "won": "نجا عشرة أشخاص. بقي مقعدان فارغين."
  },
  "he": {
    "title": "התיבה העשרים ושלוש",
    "reveal": "פלאביו עכשיו בן עשרים ושלוש",
    "warning": "בארי, דצמבר 2026. הקהל נלכד בלולאת זמן. התיאטרון, הדמויות במסכות והאירועים בדויים. בסצנה מופיע דם.",
    "tour": "סיור חופשי",
    "won": "עשרה ניצלו. שני מושבים נשארו ריקים."
  },
  "zh-Hans": {
    "title": "第二十三小节",
    "reveal": "弗拉维奥现在二十三岁了",
    "warning": "2026年12月，巴里。观众陷入时间循环。剧院、面具人和事件均属虚构。本场景有流血画面。",
    "tour": "自由参观",
    "won": "十人获救。两个座位仍然空着。"
  },
  "ko": {
    "title": "스물세 번째 마디",
    "reveal": "플라비오는 이제 스물세 살이다",
    "warning": "2026년 12월, 바리. 관객들이 시간의 고리에 갇힌다. 극장과 가면을 쓴 인물들, 사건은 모두 허구입니다. 유혈 묘사가 있습니다.",
    "tour": "자유 관람",
    "won": "열 명이 살아남았다. 두 자리는 비어 있다."
  },
  "sw": {
    "title": "Kipimo cha ishirini na tatu",
    "reveal": "SASA FLAVIO ANA MIAKA ISHIRINI NA MITATU",
    "warning": "Bari, Desemba 2026. Watazamaji wamenaswa katika mzunguko wa wakati. Ukumbi, watu wenye vinyago na matukio ni ya kubuni. Onyesho hili lina damu.",
    "tour": "Ziara huru",
    "won": "Kumi wamenusurika. Viti viwili vimebaki wazi."
  }
}

export function theatreMenu(lang:string){
 return Object.hasOwn(labels,lang)?labels[lang as keyof typeof labels]:labels.en
}
