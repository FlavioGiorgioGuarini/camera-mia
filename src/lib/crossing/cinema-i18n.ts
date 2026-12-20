import {festival} from './cinema-films'

// Film order is the same as the numbered doors. The original two tracks live with the artwork.
export interface CinemaText {
  locale:string
  rtl:boolean
  noTicket:string
  exitHint:string
  screen:string
  dodge:string
  run:string
  stamps:string
  exit:string
  replay:string
  enter:string
  finale:string
  watch:string
  face:string
  center:string
  unlocked:string
  toLobby:string
  back:string
  overhead:string
  follow:string
  quiet:string
  beyond:string
  open:string
  end:string
  ai:string
  metre:string
  second:string
  films:readonly (readonly [string,string])[]
}

const catalogue:Record<string,CinemaText>={
  "it":{
    locale:"it",rtl:false,
    noTicket:"Niente biglietto. Diciassette timbri per uscire.",exitHint:"Uscita in fondo",screen:"Sala",
    dodge:"Schiva di lato!",run:"Corri!",stamps:"Timbri",
    exit:"Esci",replay:"Rivedi",enter:"Entra",
    finale:"Il biglietto eri tu.",watch:"Guarda lo schermo",face:"Riporta lo sguardo allo schermo",
    center:"Centra",unlocked:"L’uscita è aperta.",toLobby:"Torna nel corridoio.",
    back:"Torna",overhead:"Sopra la pista",follow:"Segui la passerella fino alla porta rossa.",
    quiet:"Silenzio in sala.",beyond:"Oltre la porta rossa",open:"Apri",
    end:"Fine della proiezione",ai:"AI",metre:"m",
    second:"s",
    films:festival.map(f=>[f[0],f[2]])
  },
  "en":{
    locale:"en",rtl:false,
    noTicket:"No ticket. Collect seventeen stamps to get out.",exitHint:"Exit at the far end",screen:"Screen",
    dodge:"Dodge sideways!",run:"Run!",stamps:"Stamps",
    exit:"Exit",replay:"Replay",enter:"Enter",
    finale:"You were the ticket.",watch:"Watch the screen",face:"Face the screen",
    center:"Center",unlocked:"The exit is open.",toLobby:"Return to the corridor.",
    back:"Return",overhead:"Above the dance floor",follow:"Follow the catwalk to the red door.",
    quiet:"Quiet in the stalls.",beyond:"Beyond the red door",open:"Open",
    end:"End of the screening",ai:"AI",metre:"m",
    second:"s",
    films:festival.map(f=>[f[1],f[3]])
  },
  "fr":{
    locale:"fr",rtl:false,
    noTicket:"Pas de billet. Il te faut dix-sept tampons pour sortir.",exitHint:"Sortie au fond",screen:"Salle",
    dodge:"Esquive sur le côté !",run:"Cours !",stamps:"Tampons",
    exit:"Sortir",replay:"Revoir",enter:"Entrer",
    finale:"Le billet, c’était toi.",watch:"Regarde l’écran",face:"Regarde à nouveau l’écran",
    center:"Centrer",unlocked:"La sortie est ouverte.",toLobby:"Retourne dans le couloir.",
    back:"Retour",overhead:"Au-dessus de la piste",follow:"Suis la passerelle jusqu’à la porte rouge.",
    quiet:"Silence dans la salle.",beyond:"Derrière la porte rouge",open:"Ouvrir",
    end:"Fin de la séance",ai:"IA",metre:"m",
    second:"s",
    films:[
      ["Le registre scellé","Chaque signature a laissé un trou."],
      ["Une seule mesure","Même les ombres devaient marcher au pas."],
      ["À parts égales","Avant de partager le pain, ils ont compté les palais."],
      ["Témoin de synthèse","Mille voix. Une seule originale."],
      ["Les clés du littoral","La maison a disparu. La clé est restée."],
      ["Le mauvais rivage","La frontière a fini par atteindre la mer."],
      ["Beau temps obligatoire","La pluie a disparu des journaux."],
      ["La minute aux enchères","Tout notre temps est allé au plus offrant."],
      ["Service de nuit","Qui surveille les surveillants ?"],
      ["Le bulletin de retour","Une seule entrée. Une seule sortie."],
      ["Le bon profil","L’entretien a pris fin avant de commencer."],
      ["Une minute de silence","Les mots ont trouvé un autre chemin."],
      ["Air pur","Ils ont déplacé la fumée derrière le panneau."],
      ["Nuage à sec","Le nuage a bu la dernière rivière."],
      ["Hors champ","La file d’attente pour l’aide est restée hors champ."],
      ["Attente estimée","Le numéro grimpait. Le cœur ralentissait."],
      ["Dernier rang","À la fin, c’est l’écran qui nous regardait."]
    ]
  },
  "es":{
    locale:"es",rtl:false,
    noTicket:"Sin entrada. Consigue 17 sellos para salir.",exitHint:"Salida al fondo",screen:"Sala",
    dodge:"¡Esquiva hacia un lado!",run:"¡Corre!",stamps:"Sellos",
    exit:"Salir",replay:"Repetir",enter:"Entrar",
    finale:"Tú eras la entrada.",watch:"Mira la pantalla",face:"Vuelve a mirar la pantalla",
    center:"Centrar",unlocked:"La salida está abierta.",toLobby:"Vuelve al pasillo.",
    back:"Volver",overhead:"Sobre la pista",follow:"Sigue la pasarela hasta la puerta roja.",
    quiet:"Silencio en la sala.",beyond:"Tras la puerta roja",open:"Abrir",
    end:"Fin de la proyección",ai:"IA",metre:"m",
    second:"s",
    films:[
      ["El registro sellado","Cada firma dejó un agujero."],
      ["La medida única","Hasta las sombras debían marchar al mismo paso."],
      ["Partes iguales","Antes de repartir el pan, contaron los palacios."],
      ["Testigo sintético","Mil voces. Un solo original."],
      ["Las llaves de la costa","La casa desapareció. Quedó la llave."],
      ["La orilla equivocada","La frontera llegó hasta el mar."],
      ["Sol obligatorio","La lluvia dejó de ser noticia."],
      ["La subasta del minuto","Todo nuestro tiempo, al mejor postor."],
      ["Turno de noche","¿Quién vigila a los vigilantes?"],
      ["Voto de vuelta","Una sola entrada. Una sola salida."],
      ["La forma correcta","La entrevista terminó antes de empezar."],
      ["Un minuto de silencio","Las palabras encontraron otro camino."],
      ["Aire limpio","Llevaron el humo al otro lado del cartel."],
      ["Nube seca","La nube se bebió el último río."],
      ["Fuera de plano","La fila de la ayuda quedó fuera del encuadre."],
      ["Espera estimada","Subía el número. El corazón latía más despacio."],
      ["Última fila","Al final, la pantalla nos miró a nosotros."],
    ]
  },
  "ja":{
    locale:"ja",rtl:false,
    noTicket:"切符がない。スタンプを17個集めて脱出しろ。",exitHint:"突き当たりに出口",screen:"上映室",
    dodge:"横にかわせ！",run:"走れ！",stamps:"スタンプ",
    exit:"出る",replay:"再上映",enter:"入る",
    finale:"切符は君自身だった。",watch:"スクリーンを見ろ",face:"スクリーンに視線を戻せ",
    center:"正面へ",unlocked:"出口が開いた。",toLobby:"廊下に戻れ。",
    back:"戻る",overhead:"ダンスフロアの上",follow:"渡り廊下を進んで赤い扉へ。",
    quiet:"上映中はお静かに。",beyond:"赤い扉の向こう",open:"開く",
    end:"上映終了",ai:"AI",metre:"m",
    second:"秒",
    films:[
      ["封印された台帳","署名のたびに穴が開いた。"],
      ["たった一つの物差し","影さえも足並みをそろえて行進した。"],
      ["平等な分け前","パンを分ける前に、宮殿の数を数えた。"],
      ["合成された証人","千の声。元の声はただ一つ。"],
      ["海辺の鍵","家は消えた。鍵だけが残った。"],
      ["違う岸辺","国境は海にまで伸びた。"],
      ["晴天の義務","雨はニュースから消えた。"],
      ["一分間の競売","私たちの時間はすべて最高値で売られた。"],
      ["夜勤","監視する者を誰が監視するのか。"],
      ["戻ってくる票","入り口は一つ。出口も一つ。"],
      ["正しい形","面接は始まる前に終わっていた。"],
      ["一分間の黙とう","言葉は別の道を見つけた。"],
      ["きれいな空気","煙を看板の向こうに追いやった。"],
      ["枯れた雲","雲は最後の川を飲み干した。"],
      ["画面の外","支援を待つ列は映らなかった。"],
      ["予想待ち時間","番号は進み、鼓動は遅くなった。"],
      ["最後列","最後に、スクリーンが私たちを見返した。"],
    ]
  },
  "uk":{
    locale:"uk",rtl:false,
    noTicket:"Квитка немає. Збери 17 печаток, щоб вийти.",exitHint:"Вихід у кінці коридору",screen:"Зала",
    dodge:"Ухились убік!",run:"Біжи!",stamps:"Печатки",
    exit:"Вийти",replay:"Повторити",enter:"Зайти",
    finale:"Ти і є квиток.",watch:"Дивись на екран",face:"Знову поглянь на екран",
    center:"До центру",unlocked:"Вихід відкрито.",toLobby:"Повернись у коридор.",
    back:"Назад",overhead:"Над танцмайданчиком",follow:"Іди містком до червоних дверей.",
    quiet:"Тиша в залі.",beyond:"За червоними дверима",open:"Відкрити",
    end:"Кінець сеансу",ai:"ШІ",metre:"м",
    second:"с",
    films:[
      ["Запечатаний реєстр","Кожен підпис залишав дірку."],
      ["Єдина мірка","Навіть тіні мали крокувати в ногу."],
      ["Рівні частки","Перш ніж ділити хліб, порахували палаци."],
      ["Синтетичний свідок","Тисяча голосів. Один оригінал."],
      ["Ключі від узбережжя","Будинок зник. Ключ залишився."],
      ["Не той берег","Кордон дістався моря."],
      ["Сонце за наказом","Дощ перестав бути новиною."],
      ["Аукціон хвилин","Увесь наш час дістався тому, хто дав найбільше."],
      ["Нічна зміна","Хто стежить за наглядачами?"],
      ["Голос по колу","Один вхід. Один вихід."],
      ["Правильна форма","Співбесіда закінчилася, ще не почавшись."],
      ["Хвилина мовчання","Слова знайшли інший шлях."],
      ["Чисте повітря","Дим перенесли за вивіску."],
      ["Суха хмара","Хмара випила останню річку."],
      ["Поза кадром","Черга по допомогу залишилася поза кадром."],
      ["Час очікування","Номер зростав. Серце билося повільніше."],
      ["Останній ряд","Зрештою екран поглянув на нас."],
    ]
  },
  "ru":{
    locale:"ru",rtl:false,
    noTicket:"Билета нет. Собери 17 печатей, чтобы выйти.",exitHint:"Выход в конце коридора",screen:"Зал",
    dodge:"Уклонись в сторону!",run:"Беги!",stamps:"Печати",
    exit:"Выйти",replay:"Повторить",enter:"Войти",
    finale:"Билетом был ты.",watch:"Смотри на экран",face:"Снова посмотри на экран",
    center:"По центру",unlocked:"Выход открыт.",toLobby:"Вернись в коридор.",
    back:"Назад",overhead:"Над танцполом",follow:"Иди по мостику к красной двери.",
    quiet:"Тишина в зале.",beyond:"За красной дверью",open:"Открыть",
    end:"Конец сеанса",ai:"ИИ",metre:"м",
    second:"с",
    films:[
      ["Запечатанный реестр","Каждая подпись оставила дыру."],
      ["Одна мерка","Даже тени должны были идти в ногу."],
      ["Равные доли","Прежде чем делить хлеб, пересчитали дворцы."],
      ["Синтетический свидетель","Тысяча голосов. Один оригинал."],
      ["Ключи от побережья","Дом исчез. Ключ остался."],
      ["Не тот берег","Граница дошла до моря."],
      ["Солнце по приказу","Дождь исчез из новостей."],
      ["Аукцион минут","Всё наше время отдали тому, кто заплатил больше."],
      ["Ночная смена","Кто следит за теми, кто следит за нами?"],
      ["Голос по кругу","Один вход. Один выход."],
      ["Правильная форма","Собеседование закончилось, не успев начаться."],
      ["Минута молчания","Слова нашли другой путь."],
      ["Чистый воздух","Дым перенесли за вывеску."],
      ["Сухое облако","Облако выпило последнюю реку."],
      ["За кадром","Очередь за помощью не попала в кадр."],
      ["Время ожидания","Номер рос. Сердце билось медленнее."],
      ["Последний ряд","В конце концов экран посмотрел на нас."],
    ]
  },
  "pl":{
    locale:"pl",rtl:false,
    noTicket:"Nie masz biletu. Zbierz 17 pieczątek, by wyjść.",exitHint:"Wyjście na końcu",screen:"Sala",
    dodge:"Unik w bok!",run:"Biegnij!",stamps:"Pieczątki",
    exit:"Wyjdź",replay:"Powtórz",enter:"Wejdź",
    finale:"To ty jesteś biletem.",watch:"Patrz na ekran",face:"Spójrz znów na ekran",
    center:"Wyśrodkuj",unlocked:"Wyjście jest otwarte.",toLobby:"Wróć na korytarz.",
    back:"Wróć",overhead:"Nad parkietem",follow:"Idź kładką do czerwonych drzwi.",
    quiet:"Cisza na sali.",beyond:"Za czerwonymi drzwiami",open:"Otwórz",
    end:"Koniec seansu",ai:"SI",metre:"m",
    second:"s",
    films:[
      ["Zapieczętowany rejestr","Każdy podpis zostawił dziurę."],
      ["Jedna miara","Nawet cienie musiały maszerować równym krokiem."],
      ["Równe części","Zanim podzielili chleb, policzyli pałace."],
      ["Syntetyczny świadek","Tysiąc głosów. Jeden oryginał."],
      ["Klucze do wybrzeża","Dom zniknął. Klucz pozostał."],
      ["Niewłaściwy brzeg","Granica dotarła aż do morza."],
      ["Słońce na rozkaz","Deszcz zniknął z wiadomości."],
      ["Aukcja minuty","Cały nasz czas dla tego, kto da najwięcej."],
      ["Nocna zmiana","Kto pilnuje strażników?"],
      ["Głos powrotny","Jedno wejście. Jedno wyjście."],
      ["Właściwy kształt","Rozmowa skończyła się, zanim się zaczęła."],
      ["Minuta ciszy","Słowa znalazły inną drogę."],
      ["Czyste powietrze","Przenieśli dym za znak."],
      ["Sucha chmura","Chmura wypiła ostatnią rzekę."],
      ["Poza kadrem","Kolejka po pomoc nie zmieściła się w kadrze."],
      ["Czas oczekiwania","Numer rósł. Serce zwalniało."],
      ["Ostatni rząd","W końcu ekran spojrzał na nas."],
    ]
  },
  "pt-BR":{
    locale:"pt-BR",rtl:false,
    noTicket:"Sem ingresso. Junte 17 carimbos para sair.",exitHint:"Saída no fim do corredor",screen:"Sala",
    dodge:"Desvie para o lado!",run:"Corra!",stamps:"Carimbos",
    exit:"Sair",replay:"Rever",enter:"Entrar",
    finale:"O ingresso era você.",watch:"Olhe para a tela",face:"Volte a olhar para a tela",
    center:"Centralizar",unlocked:"A saída está aberta.",toLobby:"Volte ao corredor.",
    back:"Voltar",overhead:"Acima da pista",follow:"Siga pela passarela até a porta vermelha.",
    quiet:"Silêncio na sala.",beyond:"Além da porta vermelha",open:"Abrir",
    end:"Fim da sessão",ai:"IA",metre:"m",
    second:"s",
    films:[
      ["O registro lacrado","Cada assinatura deixou um buraco."],
      ["Medida única","Até as sombras tinham de marchar no mesmo passo."],
      ["Partes iguais","Antes de dividir o pão, contaram os palácios."],
      ["Testemunha sintética","Mil vozes. Um só original."],
      ["As chaves do litoral","A casa sumiu. A chave ficou."],
      ["A margem errada","A fronteira chegou ao mar."],
      ["Sol obrigatório","A chuva deixou de ser notícia."],
      ["Leilão do minuto","Todo o nosso tempo para quem desse mais."],
      ["Turno da noite","Quem vigia os vigias?"],
      ["Voto de volta","Uma só entrada. Uma só saída."],
      ["O formato certo","A entrevista acabou antes de começar."],
      ["Um minuto de silêncio","As palavras acharam outro caminho."],
      ["Ar limpo","Levaram a fumaça para além da placa."],
      ["Nuvem seca","A nuvem bebeu o último rio."],
      ["Fora de quadro","A fila de quem esperava ajuda ficou fora do quadro."],
      ["Espera estimada","O número subia. O coração desacelerava."],
      ["Última fileira","No fim, a tela olhou de volta para nós."],
    ]
  },
  "ar":{
    locale:"ar",rtl:true,
    noTicket:"لا تذكرة معك. اجمع 17 ختمًا للخروج.",exitHint:"المخرج في آخر الممر",screen:"قاعة",
    dodge:"تفادَ الهجوم جانبًا!",run:"اركض!",stamps:"الأختام",
    exit:"خروج",replay:"إعادة",enter:"دخول",
    finale:"كنتَ أنت التذكرة.",watch:"انظر إلى الشاشة",face:"وجّه نظرك إلى الشاشة مجددًا",
    center:"توسيط",unlocked:"المخرج مفتوح.",toLobby:"عُد إلى الممر.",
    back:"رجوع",overhead:"فوق حلبة الرقص",follow:"اتبع الجسر إلى الباب الأحمر.",
    quiet:"هدوء في القاعة.",beyond:"خلف الباب الأحمر",open:"فتح",
    end:"نهاية العرض",ai:"AI",metre:"م",
    second:"ث",
    films:[
      ["السجل المختوم","ترك كل توقيع ثقبًا."],
      ["مقياس واحد","حتى الظلال أُجبرت على السير بخطى موحّدة."],
      ["حصص متساوية","أحصوا القصور قبل أن يقسّموا الخبز."],
      ["شاهد اصطناعي","ألف صوت وأصل واحد."],
      ["مفاتيح الساحل","اختفى البيت وبقي المفتاح."],
      ["الضفة الخطأ","بلغت الحدود البحر."],
      ["شمس بأمر رسمي","غاب المطر عن الأخبار."],
      ["مزاد الدقيقة","بيع وقتنا كله لمن دفع أكثر."],
      ["المناوبة الليلية","من يراقب المراقبين؟"],
      ["صوت يعود","مدخل واحد ومخرج واحد."],
      ["الشكل المناسب","انتهت المقابلة قبل أن تبدأ."],
      ["دقيقة صمت","وجدت الكلمات طريقًا آخر."],
      ["هواء نقي","نقلوا الدخان إلى ما وراء اللافتة."],
      ["سحابة جافة","شربت السحابة آخر نهر."],
      ["خارج الإطار","لم تظهر على الشاشة طوابير المساعدات."],
      ["زمن الانتظار المقدّر","ارتفع الرقم وتباطأ النبض."],
      ["الصف الأخير","في النهاية، نظرت الشاشة إلينا."],
    ]
  },
  "he":{
    locale:"he",rtl:true,
    noTicket:"אין לך כרטיס. יש לאסוף 17 חותמות כדי לצאת.",exitHint:"היציאה בסוף המסדרון",screen:"אולם",
    dodge:"להתחמק הצידה!",run:"לרוץ!",stamps:"חותמות",
    exit:"יציאה",replay:"שוב",enter:"כניסה",
    finale:"אתה היית הכרטיס.",watch:"להביט במסך",face:"להחזיר את המבט למסך",
    center:"למרכז",unlocked:"היציאה פתוחה.",toLobby:"לחזור למסדרון.",
    back:"חזרה",overhead:"מעל רחבת הריקודים",follow:"יש לעבור על הגשר עד לדלת האדומה.",
    quiet:"שקט באולם.",beyond:"מאחורי הדלת האדומה",open:"פתיחה",
    end:"סוף ההקרנה",ai:"AI",metre:"מ׳",
    second:"שנ׳",
    films:[
      ["הפנקס החתום","כל חתימה הותירה חור."],
      ["מידה אחת","אפילו הצללים נאלצו לצעוד בקצב אחיד."],
      ["חלקים שווים","לפני שחילקו את הלחם, ספרו את הארמונות."],
      ["עד מלאכותי","אלף קולות. מקור אחד."],
      ["מפתחות החוף","הבית נעלם. המפתח נשאר."],
      ["הגדה הלא נכונה","הגבול הגיע עד הים."],
      ["שמש לפי פקודה","הגשם נעלם מהחדשות."],
      ["הדקה למכירה","כל הזמן שלנו נמכר למרבה במחיר."],
      ["משמרת לילה","מי שומר על השומרים?"],
      ["הקול שחזר","כניסה אחת. יציאה אחת."],
      ["הצורה הנכונה","הריאיון הסתיים עוד לפני שהתחיל."],
      ["דקת דומייה","המילים מצאו דרך אחרת."],
      ["אוויר נקי","הם העבירו את העשן אל מעבר לשלט."],
      ["ענן יבש","הענן שתה את הנהר האחרון."],
      ["מחוץ לתמונה","התור לקבלת סיוע נשאר מחוץ לתמונה."],
      ["זמן המתנה משוער","המספר עלה. הדופק האט."],
      ["השורה האחרונה","בסוף המסך הביט בנו בחזרה."],
    ]
  },
  "zh-Hans":{
    locale:"zh-Hans",rtl:false,
    noTicket:"你没有票。集齐17枚印章才能出去。",exitHint:"出口在走廊尽头",screen:"影厅",
    dodge:"向侧面躲开！",run:"快跑！",stamps:"印章",
    exit:"离开",replay:"重看",enter:"进入",
    finale:"原来你就是那张票。",watch:"注视银幕",face:"把视线移回银幕",
    center:"回正",unlocked:"出口已开启。",toLobby:"回到走廊。",
    back:"返回",overhead:"舞池上方",follow:"沿着天桥走到红门前。",
    quiet:"场内请保持安静。",beyond:"红门之后",open:"开门",
    end:"放映结束",ai:"AI",metre:"米",
    second:"秒",
    films:[
      ["封存的账簿","每个签名都留下一个洞。"],
      ["一把尺子","连影子也要齐步走。"],
      ["平均分配","分面包之前，他们先数了数宫殿。"],
      ["合成证人","一千个声音，只有一个原声。"],
      ["海岸的钥匙","房子没了，钥匙还在。"],
      ["错误的彼岸","边界一直延伸到了海上。"],
      ["强制晴天","雨从新闻里消失了。"],
      ["拍卖一分钟","我们所有的时间都卖给了出价最高的人。"],
      ["夜班","谁来监视监视者？"],
      ["回流的选票","只有一个入口，一个出口。"],
      ["合适的形状","面试还没开始就结束了。"],
      ["默哀一分钟","话语找到了另一条出路。"],
      ["清洁空气","他们把烟雾移到了牌子的另一边。"],
      ["干渴的云","云喝干了最后一条河。"],
      ["画面之外","排队领取援助的人没有出现在画面里。"],
      ["预计等待时间","号码在增加，心跳却越来越慢。"],
      ["最后一排","最终，银幕也回望着我们。"],
    ]
  },
  "ko":{
    locale:"ko",rtl:false,
    noTicket:"표가 없다. 도장 17개를 모아 탈출하라.",exitHint:"복도 끝에 출구가 있다",screen:"상영관",
    dodge:"옆으로 피해!",run:"달려!",stamps:"도장",
    exit:"나가기",replay:"다시 보기",enter:"입장",
    finale:"표는 바로 너였다.",watch:"스크린을 바라봐",face:"다시 스크린을 바라봐",
    center:"정면 보기",unlocked:"출구가 열렸다.",toLobby:"복도로 돌아가라.",
    back:"돌아가기",overhead:"댄스 플로어 위",follow:"통로를 따라 빨간 문까지 가라.",
    quiet:"상영관에서는 조용히.",beyond:"빨간 문 너머",open:"열기",
    end:"상영 종료",ai:"AI",metre:"m",
    second:"초",
    films:[
      ["봉인된 장부","서명할 때마다 구멍이 났다."],
      ["하나의 잣대","그림자조차 발을 맞춰 행진해야 했다."],
      ["똑같은 몫","빵을 나누기 전에 궁전의 수를 세었다."],
      ["합성된 증인","천 개의 목소리. 원본은 단 하나."],
      ["해안의 열쇠","집은 사라지고 열쇠만 남았다."],
      ["잘못 찾아온 강둑","국경은 바다까지 뻗어 갔다."],
      ["의무적인 햇살","비는 더 이상 뉴스에 나오지 않았다."],
      ["1분 경매","우리의 모든 시간이 최고가에 팔렸다."],
      ["야간 근무","감시자는 누가 감시하는가?"],
      ["되돌아온 투표용지","입구도 하나, 출구도 하나."],
      ["알맞은 모양","면접은 시작하기도 전에 끝났다."],
      ["1분간의 묵념","말들은 다른 길을 찾았다."],
      ["깨끗한 공기","연기를 표지판 너머로 옮겼다."],
      ["마른 구름","구름이 마지막 강을 마셔 버렸다."],
      ["화면 밖","구호품을 기다리는 줄은 화면에 잡히지 않았다."],
      ["예상 대기 시간","번호는 올라가고 맥박은 느려졌다."],
      ["맨 뒷줄","마침내 스크린이 우리를 돌아봤다."],
    ]
  },
  "sw":{
    locale:"sw",rtl:false,
    noTicket:"Huna tiketi. Kusanya mihuri 17 ili utoke.",exitHint:"Njia ya kutoka iko mwishoni",screen:"Ukumbi",
    dodge:"Kwepa pembeni!",run:"Kimbia!",stamps:"Mihuri",
    exit:"Toka",replay:"Rudia",enter:"Ingia",
    finale:"Wewe ndiye uliyekuwa tiketi.",watch:"Tazama skrini",face:"Geukia skrini tena",
    center:"Lenga",unlocked:"Mlango wa kutoka umefunguka.",toLobby:"Rudi kwenye korido.",
    back:"Rudi",overhead:"Juu ya ukumbi wa dansi",follow:"Fuata daraja hadi kwenye mlango mwekundu.",
    quiet:"Kimya ukumbini.",beyond:"Nyuma ya mlango mwekundu",open:"Fungua",
    end:"Mwisho wa onyesho",ai:"AI",metre:"m",
    second:"s",
    films:[
      ["Daftari lililofungwa","Kila sahihi iliacha tundu."],
      ["Kipimo kimoja","Hata vivuli vililazimika kwenda kwa hatua sawa."],
      ["Mgao sawa","Walihesabu majumba kabla ya kugawa mkate."],
      ["Shahidi bandia","Sauti elfu moja. Chanzo kimoja."],
      ["Funguo za pwani","Nyumba ilitoweka. Ufunguo ulibaki."],
      ["Ufukwe usio sahihi","Mpaka ulifika hata baharini."],
      ["Jua kwa lazima","Mvua haikutajwa tena kwenye habari."],
      ["Mnada wa dakika","Muda wetu wote uliuzwa kwa aliyetoa bei ya juu."],
      ["Zamu ya usiku","Nani anayewachunga walinzi?"],
      ["Kura inayorudi","Njia moja ya kuingia. Njia moja ya kutoka."],
      ["Umbo linalofaa","Usaili uliisha kabla ya kuanza."],
      ["Dakika ya kimya","Maneno yalipata njia nyingine."],
      ["Hewa safi","Waliuhamisha moshi hadi ng’ambo ya bango."],
      ["Wingu kavu","Wingu lilikunywa maji ya mto wa mwisho."],
      ["Nje ya picha","Foleni ya kupokea msaada haikuonekana kwenye skrini."],
      ["Muda wa kusubiri","Namba ilipanda. Moyo ukapiga polepole."],
      ["Safu ya mwisho","Mwishowe skrini ilitutazama sisi."],
    ]
  },
}

export function cinemaText(lang:string|undefined,it:boolean):CinemaText{
  const parts=lang?.toLowerCase().split(/[-_]/)
  const base=parts?.[0]
  const key=base==='pt'?'pt-BR':base==='zh'?'zh-Hans':base
  return key&&Object.hasOwn(catalogue,key)?catalogue[key]:catalogue[it?'it':'en']
}

export interface Echoes {
  name:string
  hint:string
  instruction:string
  now:string
  wait:string
  answer:string
  shield:string
  frame:string
  caption:string
  lines:[string,string,string]
}
const voices:Record<string,Echoes>={
  "it":{
    name:"Voci cancellate",hint:"Facoltativo · Guarda il proiezionista",instruction:"Rispondi alla mano alzata. Distogli lo sguardo per uscire.",
    now:"Ora!",wait:"Attendi",answer:"Rispondi",
    shield:"Il controllore non ti vede",frame:"Fotogramma ritrovato",caption:"Non possono più tagliarci via.",
    lines:["Avevamo un nome.", "Hanno venduto il nostro tempo.", "Siamo ancora qui."]
  },
  "en":{
    name:"Erased voices",hint:"Optional · Face the projectionist",instruction:"Answer the raised hand. Look away to leave.",
    now:"Now!",wait:"Wait",answer:"Reply",
    shield:"The usher cannot see you",frame:"Recovered frame",caption:"They can’t cut us out again.",
    lines:["We had names.", "They sold our time.", "We are still here."]
  },
  "fr":{
    name:"Voix effacées",hint:"Facultatif · Regarde le projectionniste",instruction:"Réponds quand il lève la main. Détourne le regard pour partir.",
    now:"Maintenant !",wait:"Attends",answer:"Répondre",
    shield:"Le contrôleur ne te voit pas",frame:"Photogramme retrouvé",caption:"Ils ne pourront plus nous couper au montage.",
    lines:["On avait des noms.", "Ils ont vendu notre temps.", "On est toujours là."]
  },
  "es":{
    name:"Voces borradas",hint:"Opcional · Mira al proyeccionista",instruction:"Responde cuando alce la mano. Aparta la vista para salir.",
    now:"¡Ahora!",wait:"Espera",answer:"Responder",
    shield:"El acomodador no te ve",frame:"Fotograma recuperado",caption:"Ya no podrán borrarnos.",
    lines:["Teníamos nombre.", "Vendieron nuestro tiempo.", "Seguimos aquí."]
  },
  "ja":{
    name:"消された声",hint:"任意・映写係を見ろ",instruction:"手を上げたら応えろ。退出するには目をそらせ。",
    now:"今だ！",wait:"待つ",answer:"応える",
    shield:"案内係には見えない",frame:"取り戻した一コマ",caption:"もう私たちを切り取れない。",
    lines:["私たちには名前があった。", "私たちの時間は売られた。", "私たちはまだここにいる。"]
  },
  "uk":{
    name:"Стерті голоси",hint:"За бажанням · Поглянь на кіномеханіка",instruction:"Відповідай на підняту руку. Щоб вийти, відведи погляд.",
    now:"Зараз!",wait:"Чекай",answer:"Відповісти",
    shield:"Контролер тебе не бачить",frame:"Відновлений кадр",caption:"Нас більше не виріжуть.",
    lines:["У нас були імена.", "Вони продали наш час.", "Ми досі тут."]
  },
  "ru":{
    name:"Стёртые голоса",hint:"По желанию · Взгляни на киномеханика",instruction:"Ответь, когда он поднимет руку. Отведи взгляд, чтобы выйти.",
    now:"Сейчас!",wait:"Жди",answer:"Ответить",
    shield:"Контролёр тебя не видит",frame:"Восстановленный кадр",caption:"Нас больше не вырежут.",
    lines:["У нас были имена.", "Они продали наше время.", "Мы всё ещё здесь."]
  },
  "pl":{
    name:"Wymazane głosy",hint:"Opcjonalnie · Spójrz na kinooperatora",instruction:"Odpowiedz, gdy uniesie dłoń. Odwróć wzrok, by wyjść.",
    now:"Teraz!",wait:"Czekaj",answer:"Odpowiedz",
    shield:"Bileter cię nie widzi",frame:"Odzyskana klatka",caption:"Już nas nie wytną.",
    lines:["Mieliśmy imiona.", "Sprzedali nasz czas.", "Nadal tu jesteśmy."]
  },
  "pt-BR":{
    name:"Vozes apagadas",hint:"Opcional · Olhe para o projecionista",instruction:"Responda quando ele levantar a mão. Desvie o olhar para sair.",
    now:"Agora!",wait:"Espere",answer:"Responder",
    shield:"O lanterninha não vê você",frame:"Fotograma recuperado",caption:"Não podem mais nos cortar do filme.",
    lines:["Tínhamos nomes.", "Venderam nosso tempo.", "Ainda estamos aqui."]
  },
  "ar":{
    name:"أصوات ممحوة",hint:"اختياري · انظر إلى مشغّل العرض",instruction:"ردّ عندما يرفع يده. انظر بعيدًا للخروج.",
    now:"الآن!",wait:"انتظر",answer:"ردّ",
    shield:"المراقب لا يراك",frame:"لقطة مستعادة",caption:"لن يحذفونا من الفيلم مجددًا.",
    lines:["كانت لنا أسماء.", "باعوا وقتنا.", "ما زلنا هنا."]
  },
  "he":{
    name:"קולות שנמחקו",hint:"רשות · להביט במקרין",instruction:"להגיב כשהיד מורמת. כדי לצאת יש להסיט את המבט.",
    now:"עכשיו!",wait:"לחכות",answer:"להגיב",
    shield:"הסדרן לא רואה אותך",frame:"התמונה ששוחזרה",caption:"לא יוכלו לגזור אותנו שוב.",
    lines:["היו לנו שמות.", "מכרו את הזמן שלנו.", "אנחנו עדיין כאן."]
  },
  "zh-Hans":{
    name:"被抹去的声音",hint:"可选任务 · 看向放映员",instruction:"举手时回应。移开视线即可离开。",
    now:"就是现在！",wait:"等待",answer:"回应",
    shield:"检票员看不见你",frame:"找回的画面",caption:"他们再也剪不掉我们了。",
    lines:["我们曾有名字。", "他们卖掉了我们的时间。", "我们还在这里。"]
  },
  "ko":{
    name:"지워진 목소리",hint:"선택 · 영사 기사를 바라봐",instruction:"손을 들면 답해. 나가려면 시선을 돌려.",
    now:"지금이야!",wait:"기다리기",answer:"응답",
    shield:"검표원에게 보이지 않는다",frame:"되찾은 한 장면",caption:"이제 우릴 잘라낼 수 없어.",
    lines:["우리에게도 이름이 있었다.", "그들이 우리 시간을 팔았다.", "우린 아직 여기 있다."]
  },
  "sw":{
    name:"Sauti zilizofutwa",hint:"Hiari · Mtazame mwendesha projekta",instruction:"Jibu anapoinua mkono. Tazama kwingine ili utoke.",
    now:"Sasa!",wait:"Subiri",answer:"Jibu",
    shield:"Mkaguzi hakuoni",frame:"Picha iliyorejeshwa",caption:"Hawawezi tena kutuondoa kwenye filamu.",
    lines:["Tulikuwa na majina.", "Waliuza muda wetu.", "Bado tuko hapa."]
  },
}
export const dialogue=(copy:CinemaText)=>voices[copy.locale]??voices.en

// Reverse angle available only once the audience has earned the stamp.
const views:Record<string,[string,string,string]>={
 it:['Proiezionista','Schermo','Rispondi quando alza la mano.'],en:['Projectionist','Screen','Answer when the hand goes up.'],fr:['Projectionniste','Écran','Réponds quand il lève la main.'],
 es:['Proyeccionista','Pantalla','Responde cuando alce la mano.'],ja:['映写技師','スクリーン','手を上げたら応えろ。'],uk:['Кіномеханік','Екран','Відповідай на підняту руку.'],
 ru:['Киномеханик','Экран','Ответь, когда он поднимет руку.'],pl:['Kinooperator','Ekran','Odpowiedz, gdy uniesie dłoń.'],'pt-BR':['Projecionista','Tela','Responda quando ele levantar a mão.'],
 ar:['مشغّل العرض','الشاشة','ردّ عندما يرفع يده.'],he:['מקרין','מסך','להגיב כשהיד מורמת.'],'zh-Hans':['放映员','银幕','举手时回应。'],
 ko:['영사 기사','스크린','손을 들면 답해.'],sw:['Mwendesha filamu','Skrini','Jibu anapoinua mkono.']
}
export const cameraViews=(copy:CinemaText)=>views[copy.locale]??views.en
