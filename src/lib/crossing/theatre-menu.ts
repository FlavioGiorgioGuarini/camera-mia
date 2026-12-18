// The chapter selector needs these labels before the stage module loads.
const labels={
  "it": {
    "title": "La ventitreesima battuta",
    "reveal": "ORA FLAVIO HA VENTITRÉ ANNI",
    "warning": "Bari, dicembre 2026. Un’anomalia temporale intrappola il pubblico. Il teatro, le maschere e la vicenda sono di fantasia.",
    "tour": "Visita libera",
    "won": "I dodici sono tornati"
  },
  "en": {
    "title": "The Twenty-Third Bar",
    "reveal": "FLAVIO IS NOW TWENTY-THREE",
    "warning": "Bari, December 2026. A time loop traps the audience. The theatre, the masked figures and the events are fictional.",
    "tour": "Free tour",
    "won": "The twelve are back"
  },
  "es": {
    "title": "El vigésimo tercer compás",
    "reveal": "FLAVIO YA TIENE VEINTITRÉS AÑOS",
    "warning": "Bari, diciembre de 2026. Un bucle temporal atrapa al público. El teatro, las figuras enmascaradas y los hechos son ficticios.",
    "tour": "Visita libre",
    "won": "Los doce han vuelto"
  },
  "fr": {
    "title": "La vingt-troisième mesure",
    "reveal": "FLAVIO A MAINTENANT VINGT-TROIS ANS",
    "warning": "Bari, décembre 2026. Une boucle temporelle piège le public. Le théâtre, les silhouettes masquées et les événements sont fictifs.",
    "tour": "Visite libre",
    "won": "Les douze sont de retour"
  },
  "ja": {
    "title": "第23小節",
    "reveal": "フラヴィオは今、23歳",
    "warning": "2026年12月、バーリ。観客が時間のループに閉じ込められる。劇場も仮面の人物も事件も架空のものです。",
    "tour": "自由見学",
    "won": "12人が戻ってきた"
  },
  "uk": {
    "title": "Двадцять третій такт",
    "reveal": "ТЕПЕР ФЛАВІО ДВАДЦЯТЬ ТРИ РОКИ",
    "warning": "Барі, грудень 2026 року. Глядачі потрапляють у часову петлю. Театр, постаті в масках і події вигадані.",
    "tour": "Вільна екскурсія",
    "won": "Усі дванадцятеро повернулися"
  },
  "ru": {
    "title": "Двадцать третий такт",
    "reveal": "ТЕПЕРЬ ФЛАВИО ДВАДЦАТЬ ТРИ ГОДА",
    "warning": "Бари, декабрь 2026 года. Зрители попадают во временную петлю. Театр, люди в масках и события вымышлены.",
    "tour": "Свободная прогулка",
    "won": "Все двенадцать вернулись"
  },
  "pl": {
    "title": "Dwudziesty trzeci takt",
    "reveal": "FLAVIO MA TERAZ DWADZIEŚCIA TRZY LATA",
    "warning": "Bari, grudzień 2026 roku. Publiczność wpada w pętlę czasową. Teatr, postacie w maskach i wydarzenia są fikcyjne.",
    "tour": "Swobodne zwiedzanie",
    "won": "Cała dwunastka wróciła"
  },
  "pt-BR": {
    "title": "O vigésimo terceiro compasso",
    "reveal": "AGORA FLAVIO TEM VINTE E TRÊS ANOS",
    "warning": "Bari, dezembro de 2026. A plateia fica presa em um ciclo temporal. O teatro, as figuras mascaradas e os acontecimentos são fictícios.",
    "tour": "Visita livre",
    "won": "Os doze voltaram"
  },
  "ar": {
    "title": "المازورة الثالثة والعشرون",
    "reveal": "بلغ فلافيو الآن الثالثة والعشرين",
    "warning": "باري، ديسمبر 2026. يقع الجمهور في حلقة زمنية. المسرح والشخصيات المقنّعة والأحداث من نسج الخيال.",
    "tour": "جولة حرة",
    "won": "عاد الاثنا عشر"
  },
  "he": {
    "title": "התיבה העשרים ושלוש",
    "reveal": "פלאביו עכשיו בן עשרים ושלוש",
    "warning": "בארי, דצמבר 2026. הקהל נלכד בלולאת זמן. התיאטרון, הדמויות במסכות והאירועים בדויים.",
    "tour": "סיור חופשי",
    "won": "כל השנים עשר חזרו"
  },
  "zh-Hans": {
    "title": "第二十三小节",
    "reveal": "弗拉维奥现在二十三岁了",
    "warning": "2026年12月，巴里。观众陷入时间循环。剧院、面具人和事件均属虚构。",
    "tour": "自由参观",
    "won": "十二个人都回来了"
  },
  "ko": {
    "title": "스물세 번째 마디",
    "reveal": "플라비오는 이제 스물세 살이다",
    "warning": "2026년 12월, 바리. 관객들이 시간의 고리에 갇힌다. 극장과 가면을 쓴 인물들, 사건은 모두 허구입니다.",
    "tour": "자유 관람",
    "won": "열두 명이 모두 돌아왔다"
  },
  "sw": {
    "title": "Kipimo cha ishirini na tatu",
    "reveal": "SASA FLAVIO ANA MIAKA ISHIRINI NA MITATU",
    "warning": "Bari, Desemba 2026. Watazamaji wamenaswa katika mzunguko wa wakati. Ukumbi, watu wenye vinyago na matukio ni ya kubuni.",
    "tour": "Ziara huru",
    "won": "Wote kumi na wawili wamerudi"
  }
}

export function theatreMenu(lang:string){
 return Object.hasOwn(labels,lang)?labels[lang as keyof typeof labels]:labels.en
}
