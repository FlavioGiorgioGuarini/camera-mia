type Words={
 title:string
 earned:string
 locked:string
 rarity:string[]
 names:string[]
 goals:string[]
}

// Index order follows the shelves, left to right, top to bottom.
const book:Record<string,Words>={
 it:{
  title:'Vetrina dei trofei',earned:'Sbloccato',locked:'Bloccato',
  rarity:['Comune','Non comune','Raro','Epico','Leggendario'],
  names:['Oltre la risacca','Luce a prua','Carta e radici','Frequenza sommersa','Strada del Sale','Spesa completa','Reliquie del gigante','Ultimo spettacolo','Oltre le nuvole','Archivio del vuoto','Boom sonico','Prima del sipario'],
  goals:[
   'Entra in DOMAIN dal mare.','Attiva uno dei due segnali luminosi dalla barca.','Raccogli un foglio nella selva.',
   'Sintonizza entrambe le radio azzurre nella selva.','Raggiungi la frana in auto.','Paga tutti e tre i prodotti alla cassa.',
   'Raccogli le 12 ossa del gigante.','Visita tutte e 17 le sale del cinema.','Supera le tre fasi in volo sul caccia e raggiungi l’orbita.',
   'Raccogli i 17 fogli nel vuoto.','Raggiungi Mach 10.','Arriva vivo al Teatro Petruzzelli.'
  ]
 },
 en:{
  title:'Trophy case',earned:'Unlocked',locked:'Locked',
  rarity:['Common','Uncommon','Rare','Epic','Legendary'],
  names:['Beyond the breakers','Light off the bow','Paper and roots','Drowned frequency','Salt Road','Full basket','Giant’s relics','Last screening','Above the clouds','Archive of the void','Sonic boom','Before the curtain rises'],
  goals:[
   'Enter DOMAIN from the sea.','Activate either signal light on the boat.','Pick up a page in the forest.',
   'Tune both blue radios in the forest.','Drive to the washout.','Pay for all three items at checkout.',
   'Collect all 12 bones of the giant.','Visit all 17 screening rooms.','Survive all three phases in the jet and reach orbit.',
   'Collect all 17 pages in the void.','Reach Mach 10.','Make it to Teatro Petruzzelli alive.'
  ]
 },
 fr:{
  title:'Vitrine des trophées',earned:'Débloqué',locked:'Verrouillé',
  rarity:['Commun','Peu commun','Rare','Épique','Légendaire'],
  names:['Au-delà des vagues','Feu à la proue','Papier et racines','Fréquence engloutie','Route du Sel','Panier plein','Reliques du géant','Dernière séance','Au-dessus des nuages','Archives du vide','Bang supersonique','Avant le lever de rideau'],
  goals:[
   'Entre dans DOMAIN par la mer.','Active l’un des deux signaux lumineux à bord.','Ramasse une feuille dans la forêt.',
   'Règle les deux radios bleues de la forêt.','Rejoins l’éboulement en voiture.','Paie les trois articles à la caisse.',
   'Récupère les 12 os du géant.','Visite les 17 salles du cinéma.','Survis aux trois phases en avion de chasse et atteins l’orbite.',
   'Récupère les 17 feuilles dans le vide.','Atteins Mach 10.','Rejoins le Teatro Petruzzelli en vie.'
  ]
 },
 es:{
  title:'Vitrina de trofeos',earned:'Desbloqueado',locked:'Bloqueado',
  rarity:['Común','Poco común','Raro','Épico','Legendario'],
  names:['Más allá del oleaje','Luz de proa','Papel y raíces','Frecuencia sumergida','Ruta de la Sal','Cesta llena','Reliquias del gigante','Última sesión','Sobre las nubes','Archivo del vacío','Estampido sónico','Antes de que suba el telón'],
  goals:[
   'Entra en DOMAIN desde el mar.','Activa una de las dos señales luminosas del barco.','Recoge una hoja en el bosque.',
   'Sintoniza las dos radios azules del bosque.','Llega en coche al derrumbe.','Paga los tres productos en la caja.',
   'Recoge los 12 huesos del gigante.','Visita las 17 salas del cine.','Supera las tres fases a bordo del caza y llega a la órbita.',
   'Recoge las 17 hojas en el vacío.','Alcanza Mach 10.','Llega con vida al Teatro Petruzzelli.'
  ]
 },
 'pt-BR':{
  title:'Vitrine de troféus',earned:'Desbloqueado',locked:'Bloqueado',
  rarity:['Comum','Incomum','Raro','Épico','Lendário'],
  names:['Além das ondas','Luz na proa','Papel e raízes','Frequência submersa','Estrada do Sal','Cesta cheia','Relíquias do gigante','Última sessão','Acima das nuvens','Arquivo do vazio','Estrondo sônico','Antes que a cortina se abra'],
  goals:[
   'Entre em DOMAIN pelo mar.','Ative um dos dois sinais luminosos do barco.','Pegue uma folha na floresta.',
   'Sintonize os dois rádios azuis da floresta.','Chegue de carro ao deslizamento.','Pague pelos três produtos no caixa.',
   'Reúna os 12 ossos do gigante.','Visite as 17 salas do cinema.','Supere as três fases no caça e entre em órbita.',
   'Reúna as 17 folhas no vazio.','Alcance Mach 10.','Chegue com vida ao Teatro Petruzzelli.'
  ]
 },
 ru:{
  title:'Витрина трофеев',earned:'Получен',locked:'Заблокирован',
  rarity:['Обычный','Необычный','Редкий','Эпический','Легендарный'],
  names:['За линией прибоя','Огонь на носу','Бумага и корни','Затонувшая частота','Соляная дорога','Полная корзина','Реликвии великана','Последний сеанс','Над облаками','Архив пустоты','Звуковой удар','До поднятия занавеса'],
  goals:[
   'Войди в DOMAIN со стороны моря.','Включи один из двух сигнальных огней на лодке.','Подбери листок в лесу.',
   'Настрой обе голубые рации в лесу.','Доедь до оползня на машине.','Оплати все три товара на кассе.',
   'Собери все 12 костей великана.','Посети все 17 залов кинотеатра.','Пройди три этапа на истребителе и выйди на орбиту.',
   'Собери все 17 листов в пустоте.','Разгонись до 10 Махов.','Доберись живым до театра Петруццелли.'
  ]
 },
 uk:{
  title:'Вітрина трофеїв',earned:'Здобуто',locked:'Заблоковано',
  rarity:['Звичайний','Незвичайний','Рідкісний','Епічний','Легендарний'],
  names:['За лінією прибою','Вогонь на носі','Папір і коріння','Затонула частота','Соляний шлях','Повний кошик','Реліквії велетня','Останній сеанс','Над хмарами','Архів порожнечі','Звуковий удар','До підняття завіси'],
  goals:[
   'Увійди до DOMAIN з моря.','Увімкни один із двох сигнальних вогнів на човні.','Підбери аркуш у лісі.',
   'Налаштуй обидві блакитні рації в лісі.','Доїдь на авто до місця зсуву.','Оплати всі три товари на касі.',
   'Збери всі 12 кісток велетня.','Відвідай усі 17 залів кінотеатру.','Пройди три етапи на винищувачі й вийди на орбіту.',
   'Збери всі 17 аркушів у порожнечі.','Розженися до 10 Махів.','Дістанься живим до театру Петруццеллі.'
  ]
 },
 ar:{
  title:'خزانة الجوائز',earned:'تم الحصول عليها',locked:'مقفلة',
  rarity:['شائعة','غير شائعة','نادرة','ملحمية','أسطورية'],
  names:['ما وراء الأمواج','ضوء في مقدمة القارب','ورق وجذور','التردد الغارق','طريق الملح','سلة ممتلئة','بقايا العملاق','العرض الأخير','فوق السحاب','أرشيف الفراغ','الدويّ الصوتي','قبل رفع الستار'],
  goals:[
   'ادخل إلى DOMAIN من البحر.','شغّل إحدى الإشارتين الضوئيتين على القارب.','التقط ورقة في الغابة.',
   'اضبط تردد جهازي الراديو الأزرقين في الغابة.','قد السيارة حتى موقع الانهيار الأرضي.','ادفع ثمن المنتجات الثلاثة عند صندوق الدفع.',
   'اجمع عظام العملاق الاثنتي عشرة.','زر قاعات السينما السبع عشرة كلها.','اجتز المراحل الثلاث بالمقاتلة وادخل المدار.',
   'اجمع الأوراق السبع عشرة في الفراغ.','ابلغ سرعة 10 ماخ.','صل إلى مسرح بتروتشيلي حيًا.'
  ]
 },
 he:{
  title:'ארון הגביעים',earned:'הושג',locked:'נעול',
  rarity:['נפוץ','לא נפוץ','נדיר','אפי','אגדי'],
  names:['מעבר לגלים','אור בחרטום','נייר ושורשים','התדר הטבוע','דרך המלח','סל מלא','שרידי הענק','ההקרנה האחרונה','מעל לעננים','ארכיון הריק','בום על־קולי','לפני עליית המסך'],
  goals:[
   'להיכנס ל־DOMAIN דרך הים.','להפעיל אחד משני אורות האיתות בסירה.','לאסוף דף ביער.',
   'לכוון את שני מכשירי הרדיו הכחולים ביער.','להגיע ברכב למקום המפולת.','לשלם בקופה על כל שלושת המוצרים.',
   'לאסוף את כל 12 העצמות של הענק.','לבקר בכל 17 אולמות הקולנוע.','לעבור את שלושת השלבים במטוס הקרב ולהיכנס למסלול סביב כדור הארץ.',
   'לאסוף את כל 17 הדפים בריק.','להגיע למהירות מאך 10.','להגיע בחיים לתיאטרון פטרוצלי.'
  ]
 },
 sw:{
  title:'Kabati la tuzo',earned:'Imepatikana',locked:'Imefungwa',
  rarity:['Ya kawaida','Isiyo ya kawaida','Adimu','Ya kishujaa','Ya hadithi'],
  names:['Ng’ambo ya mawimbi','Mwanga wa mbele','Karatasi na mizizi','Masafa yaliyozama','Barabara ya Chumvi','Kikapu kilichojaa','Mabaki ya jitu','Onyesho la mwisho','Juu ya mawingu','Hifadhi ya utupu','Mshindo wa sauti','Kabla ya pazia kupanda'],
  goals:[
   'Ingia DOMAIN kutoka baharini.','Washa mojawapo ya taa mbili za ishara kwenye mashua.','Okota ukurasa msituni.',
   'Rekebisha redio zote mbili za buluu msituni.','Endesha gari hadi eneo la maporomoko ya ardhi.','Lipia bidhaa zote tatu kwenye kaunta.',
   'Kusanya mifupa yote 12 ya jitu.','Tembelea kumbi zote 17 za sinema.','Vuka hatua zote tatu kwa ndege ya kivita na ufikie obiti.',
   'Kusanya kurasa zote 17 katika utupu.','Fikia kasi ya Mach 10.','Fika Teatro Petruzzelli ukiwa hai.'
  ]
 },
 pl:{
  title:'Gablota trofeów',earned:'Zdobyte',locked:'Zablokowane',
  rarity:['Pospolite','Niepospolite','Rzadkie','Epickie','Legendarne'],
  names:['Za linią fal','Światło na dziobie','Papier i korzenie','Zatopiona częstotliwość','Szlak solny','Pełny koszyk','Relikwie olbrzyma','Ostatni seans','Ponad chmurami','Archiwum pustki','Grom dźwiękowy','Przed podniesieniem kurtyny'],
  goals:[
   'Wejdź do DOMAIN od strony morza.','Włącz jedno z dwóch świateł sygnałowych na łodzi.','Podnieś kartkę w lesie.',
   'Dostrój oba błękitne radia w lesie.','Dojedź samochodem do osuwiska.','Zapłać przy kasie za wszystkie trzy produkty.',
   'Zbierz wszystkie 12 kości olbrzyma.','Odwiedź wszystkie 17 sal kinowych.','Pokonaj trzy etapy w myśliwcu i wejdź na orbitę.',
   'Zbierz wszystkie 17 kartek w pustce.','Osiągnij prędkość 10 machów.','Dotrzyj żywym do Teatro Petruzzelli.'
  ]
 },
 'zh-Hans':{
  title:'奖杯陈列柜',earned:'已解锁',locked:'未解锁',
  rarity:['普通','少见','稀有','史诗','传说'],
  names:['浪花彼岸','船头灯火','纸页与树根','沉没的频率','盐路','满满一篮','巨人遗骨','末场放映','云端之上','虚空档案','音爆','开幕之前'],
  goals:[
   '从海上进入 DOMAIN。','点亮船上两盏信号灯中的任意一盏。','在森林中拾取一张纸页。',
   '调好森林里的两台蓝色收音机。','驾车抵达塌方处。','在收银台为全部三件商品付款。',
   '集齐巨人的 12 块骨头。','走遍电影院的 17 个放映厅。','驾驶战斗机闯过三个阶段，进入轨道。',
   '集齐虚空中的 17 张纸页。','加速至 10 马赫。','活着抵达佩特鲁切利剧院。'
  ]
 },
 ko:{
  title:'트로피 진열장',earned:'획득',locked:'잠김',
  rarity:['일반','고급','희귀','영웅','전설'],
  names:['파도 너머','뱃머리의 불빛','종이와 뿌리','가라앉은 주파수','소금길','가득 찬 바구니','거인의 유골','마지막 상영','구름 위로','공허의 기록','소닉 붐','막이 오르기 전'],
  goals:[
   '바다에서 DOMAIN에 진입하세요.','배에 있는 신호등 두 개 중 하나를 켜세요.','숲에서 종이 한 장을 주우세요.',
   '숲에 있는 파란 무전기 두 대의 주파수를 모두 맞추세요.','차를 몰고 산사태 지점까지 가세요.','계산대에서 상품 세 개를 모두 결제하세요.',
   '거인의 뼈 12개를 모두 모으세요.','영화관의 상영관 17곳을 모두 방문하세요.','전투기로 세 단계를 돌파하고 궤도에 진입하세요.',
   '공허에서 종이 17장을 모두 모으세요.','마하 10에 도달하세요.','살아서 페트루첼리 극장에 도착하세요.'
  ]
 },
 ja:{
  title:'トロフィーケース',earned:'獲得済み',locked:'未獲得',
  rarity:['コモン','アンコモン','レア','エピック','レジェンダリー'],
  names:['波の向こうへ','船首の灯','紙と木の根','沈んだ周波数','塩の道','いっぱいのかご','巨人の遺骨','最終上映','雲の上へ','虚空の記録','ソニックブーム','開演前'],
  goals:[
   '海からDOMAINに入ろう。','船にある2つの信号灯のどちらかを点けよう。','森で紙片を1枚拾おう。',
   '森で青い無線機を2台とも調整しよう。','車で崩落現場にたどり着こう。','レジで商品3点すべての代金を払おう。',
   '巨人の骨を12個すべて集めよう。','映画館の上映室を全17室巡ろう。','戦闘機で3つの段階を突破し、軌道に乗ろう。',
   '虚空で紙片を17枚すべて集めよう。','マッハ10に到達しよう。','生きてペトゥルッツェッリ劇場にたどり着こう。'
  ]
 }
}

// Order per pack: labels, chapter names, object names, room labels, catches, sets,
// gestures, actions, theatre, theatre goals, challenges, goal patterns, future, future goals.
const packs:Record<string,string[]>={
 "it":[
  "Mitico|Anomalia|Unico|Rarità teorica|Trofeo segreto|In arrivo|In corso|Tutti|Esporta|Importa|Capitolo|Stanza|File di progressi non valido|Progressi uniti",
  "Sotto la schiuma|Radici in fuga|Oltre l’arena|Fuori campo|Ultima virata|Senza peso|La pista rossa|Pianeta ricucito|Svolta a Bari|La nota sospesa|Bari capovolta|Inchiostro di domani|La voce delle cose|Luce in prestito|Binari gemelli|Il gesto passa|Un battito indietro|Filo di ritorno",
  "Studio tascabile|Secondo orizzonte|Griglia viva|Ponte analogico|Coppia fedele|A portata di voce|Ricordo di León|Lato B|Occhio nella notte|Sentinella|Prima riga|Aria di mare|Bagaglio a mano|Pausa lunga|Posto di comando|Ora dorata|In fondo al foglio|Via lattea|Vetro inquieto|Nove vite",
  "Finestra|Filo di luci|CV|Anello di León|Musicassetta|Zaino|Letto|Sedia da studio|Luci dello studio|Crediti|Specchio",
  "Calcolo sommerso|Memoria salata|Pixel abissali|Frequenza zero|Prima onda|Frutto di mare|Pescatore digitale|Curiosità insaziabile|Catena del suono|Due scuole",
  "Pesca tutti e sei i dispositivi.|Esamina i 20 oggetti della collezione.|Esamina MacBook, monitor, Push, Volt, casse e microfono.|Esplora TryHackMe e Boot.dev.",
  "Primo colpo|Ottetto|Matrice completa|Quattro venti|Cuore quadrato|Croce di luce|Perimetro|Sotto il banco|Un grazie|Candidatura|Dogana stellare|Pezzo per pezzo",
  "Suona un pad del Push.|Suona otto pad diversi.|Suona i quattro angoli.|Suona i quattro pad centrali.|Traccia entrambe le diagonali sui pad.|Suona tutto il bordo esterno.|Guarda sotto la scrivania.|Apri il messaggio di ringraziamento.|Leggi la lettera motivazionale.",
  "Matrice strappata|Quindici secondi|Fermate la musica|Prima scheggia|Partitura integra|Fra le righe|Ogni angolo|Tempo fermo|Presto|Velluto reale|Occhio della cupola|Nel golfo mistico",
  "Ritira il biglietto.|Ascolta i 15 secondi del concerto senza saltare.|Dai l’allarme in platea.|Raccogli il primo frammento.|Riunisci tutti i 23 frammenti.|Svela la frase nascosta nelle iniziali.|Visita le 23 aree del teatro.|Avvia la risoluzione prima dello scadere.|Risolvi in 5 minuti di ricerca attiva.|Trova il frammento del palco reale.|Trova il frammento presso la cupola.|Trova il frammento nella buca orchestrale.",
  "Mezza storia|Ultima pagina|Mezzo scheletro|Luce in sala|Oltre la metà|Prima schivata|Tre assalti|Costellazione|Muro del suono|Volo ipersonico|Senza un graffio|Per un soffio",
  "Completa il prologo.|Completa il capitolo #.|Esamina «#» nella stanza.|Pesca # dal balcone.|Suona # pad diversi del Push.|Apri il passaporto di scena.|Attiva la vista esplosa.|Raccogli # fogli nella selva.|Raccogli sei ossa del gigante.|Visita una sala del cinema.|Visita nove sale del cinema.|Supera la prima fase sul caccia.|Supera le tre fasi sul caccia.|Raccogli nove fogli nel vuoto.|Arriva al Petruzzelli con 1200 HP.|Arriva al Petruzzelli con 120 HP o meno.",
  "Cartografo dell’eco|Ore restituite|Tracce di mani|Sole condiviso|Compagno di ieri|Passa la bacchetta|Fuori sincrono|Tema ritrovato|Assolo|Tutti insieme|Cerchio chiuso|Due destini",
  "Guida la barca seguendo gli echi.|Restituisci tempo alla squadra della tipografia.|Collega gli strumenti alle voci di chi li ha creati.|Bilancia la luce tra i quartieri.|Collabora con la tua eco in stazione.|Cedi la direzione al coro.|Sfuggi alla copia che ti anticipa.|Ricomponi il tema nella stanza.|Ottieni il finale solista.|Ottieni il finale corale.|Completa i capitoli da I a IX.|Scopri entrambi i finali."
 ],
 "en":[
  "Mythic|Anomaly|Unique|Theoretical rarity|Secret trophy|Coming soon|In progress|All|Export|Import|Chapter|Room|Invalid progress file|Progress merged",
  "Under the foam|Runaway roots|Beyond the arena|Out of frame|Last bank|Weightless|Red dance floor|Planet stitched shut|A turn in Bari|A note held|Bari upside down|Tomorrow’s ink|Objects speak|Borrowed light|Twin tracks|Pass it on|One beat behind|Return thread",
  "Pocket studio|Second horizon|Living grid|Analog bridge|Faithful pair|Within earshot|León keepsake|Side B|Night watch|Sentinel|First line|Sea breeze|Carry-on|Long rest|Command seat|Golden hour|Fine print|Milky Way|Restless glass|Nine lives",
  "Window|String lights|CV|Ring from León|Cassette|Backpack|Bed|Studio chair|Studio lights|Credits|Mirror",
  "Deep computing|Salt memory|Abyssal pixels|Zero frequency|First wave|Catch of the day|Digital angler|Endless curiosity|Signal chain|Two schools",
  "Reel in all six devices.|Inspect all 20 collection objects.|Inspect the MacBook, monitor, Push, Volt, speakers and mic.|Explore TryHackMe and Boot.dev.",
  "First strike|Octet|Full matrix|Four winds|Square heart|Cross of light|Perimeter|Below deck|A little thanks|Pitch to the stars|Star customs|Piece by piece",
  "Play one Push pad.|Play eight different pads.|Play all four corners.|Play the four centre pads.|Trace both diagonals on the pads.|Play every pad on the outer edge.|Look under the desk.|Open the thank-you note.|Read the cover letter.",
  "Ticket stub|Fifteen seconds|Stop the music|First shard|Complete score|Between the lines|Every corner|Time stands still|Presto|Royal velvet|Eye of the dome|Into the pit",
  "Collect your ticket.|Hear all 15 seconds of the concert without skipping.|Raise the alarm in the stalls.|Pick up your first fragment.|Assemble all 23 fragments.|Reveal the message hidden in the initials.|Visit all 23 areas of the theatre.|Start the resolution before time runs out.|Solve it within five minutes of active search time.|Find the fragment in the royal box.|Find the fragment by the dome.|Find the fragment in the orchestra pit.",
  "Half the story|Last page|Half a skeleton|House lights|Past halfway|First dodge|Three strikes|Constellation|Sound barrier|Hypersonic|Not a scratch|By a thread",
  "Finish the prologue.|Complete chapter #.|Inspect “#” in the room.|Fish up # from the balcony.|Play # different Push pads.|Open the prop passport.|Activate the exploded view.|Collect # pages in the forest.|Collect six of the giant’s bones.|Visit a screening room.|Visit nine screening rooms.|Survive the first jet phase.|Survive all three jet phases.|Collect nine pages in the void.|Reach the theatre with 1200 HP.|Reach the theatre with at most 120 HP.",
  "Mapping echoes|Hours returned|Handprints|Shared sunlight|Yesterday’s companion|Pass the baton|Out of sync|A familiar theme|Solo|In chorus|Full circle|Two destinies",
  "Steer the boat by following echoes.|Give time back to the print crew.|Match tools to the voices of their makers.|Balance light between districts.|Work with your echo at the station.|Let the choir take the lead.|Escape the copy that moves ahead of you.|Rebuild the theme in the room.|Reach the solo ending.|Reach the choral ending.|Complete chapters I through IX.|Discover both endings."
 ],
 "fr":[
  "Mythique|Anomalie|Unique|Rareté théorique|Trophée secret|À venir|En cours|Tous|Exporter|Importer|Chapitre|Chambre|Fichier de progression invalide|Progressions fusionnées",
  "Sous l’écume|Racines en fuite|Après l’arène|Hors cadre|Dernier virage|En apesanteur|Piste rouge|Planète recousue|Virage à Bari|Note suspendue|Bari à l’envers|L’encre de demain|Les choses parlent|Lumière prêtée|Voies jumelles|Geste transmis|Un temps de retard|Fil du retour",
  "Studio de poche|Second horizon|Grille vivante|Pont analogique|Duo fidèle|À portée de voix|Souvenir de León|Face B|Œil nocturne|Sentinelle|Première ligne|Brise marine|Bagage à main|Long repos|Poste de commande|Heure dorée|Petits caractères|Voie lactée|Verre agité|Neuf vies",
  "Fenêtre|Guirlande lumineuse|CV|Bague de León|Cassette|Sac à dos|Lit|Chaise de studio|Éclairage du studio|Crédits|Miroir",
  "Calcul profond|Mémoire salée|Pixels abyssaux|Fréquence zéro|Première vague|Fruit de mer|Pêche numérique|Curiosité sans fin|Chaîne du son|Deux écoles",
  "Pêche les six appareils.|Examine les 20 objets de la collection.|Examine le MacBook, le moniteur, le Push, la Volt, les enceintes et le micro.|Explore TryHackMe et Boot.dev.",
  "Première frappe|Octuor|Matrice complète|Quatre vents|Cœur carré|Croix de lumière|Périmètre|Sous le bureau|Un petit merci|Candidature|Douane stellaire|Pièce par pièce",
  "Joue sur un pad du Push.|Joue sur huit pads différents.|Joue les quatre coins.|Joue les quatre pads centraux.|Trace les deux diagonales sur les pads.|Joue tous les pads du bord.|Regarde sous le bureau.|Ouvre le mot de remerciement.|Lis la lettre de motivation.",
  "Talon du billet|Quinze secondes|Arrêtez la musique|Premier éclat|Partition entière|Entre les lignes|Les moindres recoins|Temps suspendu|Presto|Velours royal|Œil du dôme|Dans la fosse",
  "Retire ton billet.|Écoute les 15 secondes du concert sans passer la scène.|Donne l’alerte au parterre.|Ramasse le premier fragment.|Réunis les 23 fragments.|Révèle le message caché dans les initiales.|Visite les 23 zones du théâtre.|Lance la résolution avant la fin du temps imparti.|Résous l’énigme en cinq minutes de recherche active au maximum.|Trouve le fragment de la loge royale.|Trouve le fragment près du dôme.|Trouve le fragment dans la fosse d’orchestre.",
  "Demi-récit|Dernière feuille|Demi-squelette|Lumières en salle|Plus de la moitié|Première esquive|Trois assauts|Constellation|Mur du son|Vol hypersonique|Sans une égratignure|Sur le fil",
  "Termine le prologue.|Termine le chapitre #.|Examine « # » dans la chambre.|Pêche cet objet depuis le balcon · #.|Joue sur # pads différents du Push.|Ouvre le passeport de scène.|Active la vue éclatée.|Ramasse # feuilles dans la forêt.|Ramasse six os du géant.|Visite une salle de cinéma.|Visite neuf salles de cinéma.|Survis à la première phase en avion de chasse.|Survis aux trois phases en avion de chasse.|Ramasse neuf feuilles dans le vide.|Rejoins le théâtre avec 1200 PV.|Rejoins le théâtre avec 120 PV ou moins.",
  "Carte des échos|Heures rendues|Empreintes|Soleil partagé|Complice d’hier|Passe la baguette|À contretemps|Thème retrouvé|Solo|Tous en chœur|La boucle est bouclée|Deux destins",
  "Guide le bateau grâce aux échos.|Rends du temps à l’équipe de l’imprimerie.|Associe les outils aux voix de leurs créateurs.|Répartis la lumière entre les quartiers.|Collabore avec ton écho à la gare.|Laisse le chœur diriger.|Échappe à la copie qui te devance.|Recompose le thème dans la chambre.|Atteins la fin en solo.|Atteins la fin en chœur.|Termine les chapitres I à IX.|Découvre les deux fins."
 ],
 "es":[
  "Mítico|Anomalía|Único|Rareza teórica|Trofeo secreto|Próximamente|En curso|Todos|Exportar|Importar|Capítulo|Habitación|Archivo de progreso no válido|Progreso combinado",
  "Bajo la espuma|Raíces en fuga|Más allá de la arena|Fuera de plano|Último viraje|Sin peso|Pista roja|Planeta remendado|Un giro en Bari|Nota suspendida|Bari del revés|Tinta de mañana|Las cosas hablan|Luz prestada|Vías gemelas|Pasa el gesto|Un compás atrás|Hilo de regreso",
  "Estudio de bolsillo|Segundo horizonte|Cuadrícula viva|Puente analógico|Pareja fiel|Al alcance de la voz|Recuerdo de León|Cara B|Ojo nocturno|Centinela|Primera línea|Brisa marina|Equipaje de mano|Pausa larga|Puesto de mando|Hora dorada|Letra pequeña|Vía Láctea|Cristal inquieto|Nueve vidas",
  "Ventana|Guirnalda de luces|CV|Anillo de León|Casete|Mochila|Cama|Silla de estudio|Luces del estudio|Créditos|Espejo",
  "Cálculo profundo|Memoria salada|Píxeles abisales|Frecuencia cero|Primera ola|Fruto del mar|Pesca digital|Curiosidad infinita|Cadena de sonido|Dos escuelas",
  "Pesca los seis dispositivos.|Examina los 20 objetos de la colección.|Examina el MacBook, el monitor, el Push, la Volt, los altavoces y el micro.|Explora TryHackMe y Boot.dev.",
  "Primer golpe|Octeto|Matriz completa|Cuatro vientos|Corazón cuadrado|Cruz de luz|Perímetro|Bajo la mesa|Un agradecimiento|Candidatura|Aduana estelar|Pieza a pieza",
  "Toca un pad del Push.|Toca ocho pads distintos.|Toca las cuatro esquinas.|Toca los cuatro pads centrales.|Traza ambas diagonales en los pads.|Toca todo el borde exterior.|Mira debajo del escritorio.|Abre la nota de agradecimiento.|Lee la carta de presentación.",
  "Resguardo|Quince segundos|Parad la música|Primera esquirla|Partitura completa|Entre líneas|Cada rincón|Tiempo detenido|Presto|Terciopelo real|Ojo de la cúpula|En el foso",
  "Recoge tu entrada.|Escucha los 15 segundos del concierto sin saltar la escena.|Da la alarma en la platea.|Recoge el primer fragmento.|Reúne los 23 fragmentos.|Revela el mensaje oculto en las iniciales.|Visita las 23 zonas del teatro.|Inicia la resolución antes de que se agote el tiempo.|Resuelve el enigma en cinco minutos de búsqueda activa o menos.|Encuentra el fragmento del palco real.|Encuentra el fragmento junto a la cúpula.|Encuentra el fragmento del foso de la orquesta.",
  "Media historia|Última hoja|Medio esqueleto|Luces de sala|Más de la mitad|Primer regate|Tres asaltos|Constelación|Barrera del sonido|Vuelo hipersónico|Ni un rasguño|Por los pelos",
  "Termina el prólogo.|Completa el capítulo #.|Examina «#» en la habitación.|Pesca desde el balcón · #.|Toca # pads distintos del Push.|Abre el pasaporte de utilería.|Activa la vista explosionada.|Recoge # hojas en el bosque.|Recoge seis huesos del gigante.|Visita una sala del cine.|Visita nueve salas del cine.|Supera la primera fase en el caza.|Supera las tres fases en el caza.|Recoge nueve hojas en el vacío.|Llega al teatro con 1200 PS.|Llega al teatro con 120 PS o menos.",
  "Mapa de ecos|Horas devueltas|Huellas|Sol compartido|Cómplice de ayer|Pasa la batuta|A destiempo|Tema recuperado|Solo|A coro|Círculo cerrado|Dos destinos",
  "Guía la barca con los ecos.|Devuelve tiempo al equipo de la imprenta.|Relaciona las herramientas con las voces de sus creadores.|Equilibra la luz entre los barrios.|Colabora con tu eco en la estación.|Deja que el coro dirija.|Escapa de la copia que se adelanta a ti.|Recompón el tema en la habitación.|Logra el final en solitario.|Logra el final coral.|Completa los capítulos del I al IX.|Descubre ambos finales."
 ],
 "pt-BR":[
  "Mítico|Anomalia|Único|Raridade teórica|Troféu secreto|Em breve|Em andamento|Todos|Exportar|Importar|Capítulo|Quarto|Arquivo de progresso inválido|Progresso combinado",
  "Sob a espuma|Raízes em fuga|Além da arena|Fora de quadro|Última curva|Sem peso|Pista vermelha|Planeta remendado|Virada em Bari|Nota suspensa|Bari de cabeça para baixo|Tinta de amanhã|Os objetos falam|Luz emprestada|Trilhos gêmeos|Gesto passado adiante|Um tempo atrás|Fio de volta",
  "Estúdio de bolso|Segundo horizonte|Grade viva|Ponte analógica|Dupla fiel|Ao alcance da voz|Lembrança de León|Lado B|Olho noturno|Sentinela|Primeira linha|Brisa do mar|Bagagem de mão|Pausa longa|Posto de comando|Hora dourada|Letras miúdas|Via Láctea|Vidro inquieto|Nove vidas",
  "Janela|Cordão de luzes|Currículo|Anel de León|Fita cassete|Mochila|Cama|Cadeira do estúdio|Luzes do estúdio|Créditos|Espelho",
  "Cálculo profundo|Memória salgada|Pixels abissais|Frequência zero|Primeira onda|Fruto do mar|Pesca digital|Curiosidade sem fim|Cadeia de som|Duas escolas",
  "Pesque os seis dispositivos.|Examine os 20 objetos da coleção.|Examine o MacBook, o monitor, o Push, a Volt, as caixas de som e o microfone.|Explore TryHackMe e Boot.dev.",
  "Primeiro toque|Octeto|Matriz completa|Quatro ventos|Coração quadrado|Cruz de luz|Perímetro|Sob a mesa|Um agradecimento|Candidatura|Alfândega estelar|Peça por peça",
  "Toque um pad do Push.|Toque oito pads diferentes.|Toque os quatro cantos.|Toque os quatro pads centrais.|Trace as duas diagonais nos pads.|Toque toda a borda externa.|Olhe embaixo da mesa.|Abra o bilhete de agradecimento.|Leia a carta de apresentação.",
  "Canhoto|Quinze segundos|Parem a música|Primeira lasca|Partitura completa|Nas entrelinhas|Cada canto|Tempo parado|Presto|Veludo real|Olho da cúpula|No fosso",
  "Retire seu ingresso.|Ouça os 15 segundos do concerto sem pular a cena.|Dê o alarme na plateia.|Pegue o primeiro fragmento.|Reúna os 23 fragmentos.|Revele a mensagem escondida nas iniciais.|Visite as 23 áreas do teatro.|Inicie a resolução antes de o tempo acabar.|Resolva em até cinco minutos de busca ativa.|Encontre o fragmento no camarote real.|Encontre o fragmento junto à cúpula.|Encontre o fragmento no fosso da orquestra.",
  "Meia história|Última folha|Meio esqueleto|Luzes da sala|Passou da metade|Primeira esquiva|Três ataques|Constelação|Barreira do som|Voo hipersônico|Sem arranhões|Por um fio",
  "Conclua o prólogo.|Conclua o capítulo #.|Examine “#” no quarto.|Pesque da varanda · #.|Toque # pads diferentes do Push.|Abra o passaporte cenográfico.|Ative a vista explodida.|Colete # folhas na floresta.|Colete seis ossos do gigante.|Visite uma sala de cinema.|Visite nove salas de cinema.|Supere a primeira fase no caça.|Supere as três fases no caça.|Colete nove folhas no vazio.|Chegue ao teatro com 1200 PV.|Chegue ao teatro com no máximo 120 PV.",
  "Mapa de ecos|Horas devolvidas|Marcas das mãos|Sol compartilhado|Parceiro de ontem|Passe a batuta|Fora do compasso|Tema recuperado|Solo|Em coro|Círculo completo|Dois destinos",
  "Guie o barco pelos ecos.|Devolva tempo à equipe da gráfica.|Associe as ferramentas às vozes de quem as criou.|Equilibre a luz entre os bairros.|Colabore com seu eco na estação.|Deixe o coral assumir a regência.|Escape da cópia que antecipa seus passos.|Recomponha o tema no quarto.|Alcance o final solo.|Alcance o final em coro.|Conclua os capítulos de I a IX.|Descubra os dois finais."
 ],
 "ru":[
  "Мифический|Аномалия|Уникальный|Теоретическая редкость|Тайный трофей|Скоро|В процессе|Все|Экспорт|Импорт|Глава|Комната|Неверный файл прогресса|Прогресс объединён",
  "Под пеной|Корни в бегах|За ареной|За кадром|Последний вираж|Невесомость|Красный танцпол|Сшитая планета|Поворот в Бари|Застывшая нота|Бари вверх дном|Чернила будущего|Голоса вещей|Свет взаймы|Двойной путь|Передай жест|На такт позже|Обратная нить",
  "Карманная студия|Второй горизонт|Живая сетка|Аналоговый мост|Верная пара|Звук рядом|Память о Леоне|Сторона Б|Ночной глаз|Часовой|Первая строка|Морской бриз|Ручная кладь|Долгая пауза|Место капитана|Золотой час|Мелкий шрифт|Млечный Путь|Тревожное стекло|Девять жизней",
  "Окно|Гирлянда|Резюме|Кольцо из Леона|Аудиокассета|Рюкзак|Кровать|Студийное кресло|Освещение студии|Авторы|Зеркало",
  "Глубокий расчёт|Солёная память|Пиксели бездны|Нулевая частота|Первая волна|Морской ананас|Цифровой рыбак|Вечное любопытство|Цепь сигнала|Две школы",
  "Вылови все шесть устройств.|Осмотри 20 предметов коллекции.|Осмотри MacBook, монитор, Push, Volt, колонки и микрофон.|Изучи TryHackMe и Boot.dev.",
  "Первый удар|Октет|Вся матрица|Четыре ветра|Квадратное сердце|Крест света|Периметр|Под столом|Благодарность|Заявка|Звёздная таможня|По частям",
  "Нажми один пэд Push.|Нажми восемь разных пэдов.|Нажми на четыре угла.|Нажми четыре пэда в центре.|Пройди по обеим диагоналям.|Нажми все пэды по краям.|Загляни под стол.|Открой записку с благодарностью.|Прочти сопроводительное письмо.",
  "Корешок билета|Пятнадцать секунд|Стойте, музыканты|Первый осколок|Полная партитура|Между строк|Все уголки|Время замерло|Престо|Королевский бархат|Око купола|Оркестровая яма",
  "Забери билет.|Прослушай все 15 секунд концерта без пропуска.|Подними тревогу в партере.|Подбери первый фрагмент.|Собери все 23 фрагмента.|Раскрой послание из начальных букв.|Посети все 23 зоны театра.|Начни развязку до истечения времени.|Уложись в пять минут активного поиска.|Найди фрагмент в королевской ложе.|Найди фрагмент у купола.|Найди фрагмент в оркестровой яме.",
  "Пол-истории|Последний лист|Полскелета|Свет в зале|За экватором|Первый манёвр|Три атаки|Созвездие|Звуковой барьер|Гиперзвук|Без царапин|На волоске",
  "Заверши пролог.|Заверши главу #.|Осмотри объект в комнате · #.|Вылови с балкона устройство #.|Нажми # разных пэда Push.|Открой бутафорский паспорт.|Включи вид в разобранном состоянии.|Собери в лесу листы · #.|Собери шесть костей великана.|Посети один кинозал.|Посети девять кинозалов.|Пройди первый этап на истребителе.|Пройди все три этапа на истребителе.|Собери девять листов в пустоте.|Дойди до театра с 1200 ОЗ.|Дойди до театра с запасом не более 120 ОЗ.",
  "Карта эха|Возвращённые часы|Отпечатки|Общее солнце|Вчерашний спутник|Передай палочку|Вразнобой|Знакомая мелодия|Соло|Хор|Круг замкнулся|Две судьбы",
  "Веди лодку по эху.|Верни время работникам типографии.|Сопоставь инструменты с голосами их создателей.|Распредели свет между районами.|Действуй вместе со своим эхом на вокзале.|Дай хору вести.|Ускользни от опережающей тебя копии.|Воссоздай мелодию в комнате.|Открой сольную концовку.|Открой хоровую концовку.|Пройди главы с I по IX.|Открой обе концовки."
 ],
 "uk":[
  "Міфічний|Аномалія|Унікальний|Теоретична рідкість|Таємний трофей|Незабаром|У процесі|Усі|Експорт|Імпорт|Розділ|Кімната|Хибний файл прогресу|Прогрес об’єднано",
  "Під піною|Коріння втікає|За ареною|Поза кадром|Останній віраж|Невагомість|Червоний танцмайданчик|Зшита планета|Поворот у Барі|Зависла нота|Барі догори дриґом|Чорнило майбутнього|Голоси речей|Позичене світло|Подвійна колія|Передай жест|На такт пізніше|Зворотна нитка",
  "Кишенькова студія|Другий обрій|Жива сітка|Аналоговий міст|Вірна пара|Голос поруч|Згадка про Леон|Сторона Б|Нічне око|Вартовий|Перший рядок|Морський бриз|Ручна поклажа|Довга пауза|Командне місце|Золота година|Дрібний шрифт|Чумацький Шлях|Неспокійне скло|Дев’ять життів",
  "Вікно|Гірлянда|Резюме|Перстень із Леона|Аудіокасета|Рюкзак|Ліжко|Студійне крісло|Освітлення студії|Авторство|Дзеркало",
  "Глибокий розрахунок|Солона пам’ять|Пікселі безодні|Нульова частота|Перша хвиля|Морський ананас|Цифровий рибалка|Безмежна цікавість|Ланцюг сигналу|Дві школи",
  "Вилови всі шість пристроїв.|Оглянь 20 предметів колекції.|Оглянь MacBook, монітор, Push, Volt, колонки й мікрофон.|Досліди TryHackMe та Boot.dev.",
  "Перший удар|Октет|Повна матриця|Чотири вітри|Квадратне серце|Хрест світла|Периметр|Під столом|Подяка|Заявка|Зоряна митниця|По частинах",
  "Натисни один пед Push.|Натисни вісім різних педів.|Натисни на чотири кути.|Натисни чотири центральні педи.|Зіграй обидві діагоналі.|Натисни всі педи по краях.|Заглянь під стіл.|Відкрий записку з подякою.|Прочитай супровідний лист.",
  "Корінець квитка|П’ятнадцять секунд|Зупиніть музику|Перша скалка|Повна партитура|Між рядків|Усі куточки|Час завмер|Престо|Королівський оксамит|Око купола|Оркестрова яма",
  "Отримай квиток.|Прослухай усі 15 секунд концерту без пропуску.|Здійми тривогу в партері.|Підбери перший фрагмент.|Збери всі 23 фрагменти.|Розкрий послання в перших літерах.|Відвідай усі 23 зони театру.|Почни розв’язку до завершення відліку.|Вкладися у п’ять хвилин активного пошуку.|Знайди фрагмент у королівській ложі.|Знайди фрагмент біля купола.|Знайди фрагмент в оркестровій ямі.",
  "Пів історії|Останній аркуш|Пів скелета|Світло в залі|За екватором|Перший маневр|Три атаки|Сузір’я|Звуковий бар’єр|Гіперзвук|Без подряпин|На волосині",
  "Заверши пролог.|Заверши розділ #.|Оглянь предмет у кімнаті · #.|Вилови з балкона пристрій #.|Натисни # різні педи Push.|Відкрий бутафорський паспорт.|Увімкни вигляд у розібраному стані.|Збери аркуші в лісі · #.|Збери шість кісток велетня.|Відвідай один кінозал.|Відвідай дев’ять кінозалів.|Пройди перший етап на винищувачі.|Пройди три етапи на винищувачі.|Збери дев’ять аркушів у порожнечі.|Дістанься театру з 1200 ОЗ.|Дістанься театру із запасом не більше ніж 120 ОЗ.",
  "Карта відлуння|Повернуті години|Відбитки|Спільне сонце|Учорашній супутник|Передай паличку|Поза ритмом|Знайома мелодія|Соло|Хор|Коло замкнулося|Дві долі",
  "Веди човен за відлунням.|Поверни час команді друкарні.|Зістав інструменти з голосами творців.|Розподіли світло між районами.|Дій разом із відлунням на вокзалі.|Дозволь хору вести.|Утечи від копії, яка випереджає тебе.|Відтвори мелодію в кімнаті.|Відкрий сольний фінал.|Відкрий хоровий фінал.|Пройди розділи від I до IX.|Відкрий обидва фінали."
 ],
 "pl":[
  "Mityczne|Anomalia|Unikatowe|Rzadkość teoretyczna|Tajne trofeum|Wkrótce|W toku|Wszystkie|Eksportuj|Importuj|Rozdział|Pokój|Nieprawidłowy plik postępów|Połączono postępy",
  "Pod pianą|Uciekające korzenie|Za areną|Poza kadrem|Ostatni zwrot|Nieważkość|Czerwony parkiet|Zszyta planeta|Zakręt w Bari|Zawieszona nuta|Bari do góry nogami|Atrament jutra|Głosy rzeczy|Pożyczone światło|Bliźniacze tory|Przekaż gest|O takt za późno|Nić powrotna",
  "Kieszonkowe studio|Drugi horyzont|Żywa siatka|Analogowy most|Wierna para|W zasięgu głosu|Pamiątka z León|Strona B|Oko nocy|Strażnik|Pierwszy wiersz|Morska bryza|Bagaż podręczny|Długa pauza|Stanowisko dowodzenia|Złota godzina|Drobny druk|Droga Mleczna|Niespokojne szkło|Dziewięć żyć",
  "Okno|Girlanda świetlna|CV|Pierścień z León|Kaseta|Plecak|Łóżko|Fotel studyjny|Oświetlenie studia|Twórcy|Lustro",
  "Głębokie obliczenia|Słona pamięć|Piksele otchłani|Częstotliwość zero|Pierwsza fala|Owoc morza|Cyfrowy wędkarz|Czysta ciekawość|Łańcuch dźwięku|Dwie szkoły",
  "Wyłów sześć urządzeń.|Obejrzyj 20 przedmiotów z kolekcji.|Obejrzyj MacBooka, monitor, Push, Volt, głośniki i mikrofon.|Poznaj TryHackMe i Boot.dev.",
  "Pierwsze uderzenie|Oktet|Pełna matryca|Cztery wiatry|Kwadratowe serce|Krzyż światła|Obwód|Pod biurkiem|Podziękowanie|Kandydatura|Gwiezdne cło|Kawałek po kawałku",
  "Zagraj na jednym padzie Push.|Zagraj na ośmiu różnych padach.|Zagraj w czterech rogach.|Naciśnij cztery środkowe pady.|Zagraj obie przekątne.|Naciśnij wszystkie pady na krawędzi.|Zajrzyj pod biurko.|Otwórz podziękowanie.|Przeczytaj list motywacyjny.",
  "Odcinek biletu|Piętnaście sekund|Zatrzymać muzykę|Pierwszy odłamek|Pełna partytura|Między wierszami|Każdy zakątek|Czas stanął|Presto|Królewski aksamit|Oko kopuły|W orkiestronie",
  "Odbierz bilet.|Wysłuchaj 15 sekund koncertu bez pomijania.|Podnieś alarm na widowni.|Znajdź pierwszy fragment.|Zbierz wszystkie 23 fragmenty.|Odkryj wiadomość ukrytą w inicjałach.|Odwiedź wszystkie 23 strefy teatru.|Rozpocznij finał przed upływem czasu.|Rozwiąż zagadkę w ciągu pięciu minut aktywnych poszukiwań.|Znajdź fragment w loży królewskiej.|Znajdź fragment przy kopule.|Znajdź fragment w orkiestronie.",
  "Pół historii|Ostatnia kartka|Pół szkieletu|Światła sali|Za półmetkiem|Pierwszy unik|Trzy ataki|Gwiazdozbiór|Bariera dźwięku|Lot hipersoniczny|Bez zadrapań|O włos",
  "Ukończ prolog.|Ukończ rozdział #.|Obejrzyj w pokoju „#”.|Wyłów z balkonu urządzenie #.|Zagraj na # różnych padach Push.|Otwórz paszport sceniczny.|Włącz widok rozstrzelony.|Zbierz kartki w lesie · #.|Zbierz sześć kości olbrzyma.|Odwiedź jedną salę kinową.|Odwiedź dziewięć sal kinowych.|Przejdź pierwszy etap w myśliwcu.|Przejdź trzy etapy w myśliwcu.|Zbierz dziewięć kartek w pustce.|Dotrzyj do teatru z 1200 PŻ.|Dotrzyj do teatru z najwyżej 120 PŻ.",
  "Mapa echa|Odzyskane godziny|Ślady dłoni|Wspólne słońce|Wczorajszy towarzysz|Oddaj batutę|Poza rytmem|Znany motyw|Solo|Chórem|Krąg się zamyka|Dwa losy",
  "Prowadź łódź za echem.|Oddaj czas zespołowi drukarni.|Dopasuj narzędzia do głosów twórców.|Rozdziel światło między dzielnice.|Współpracuj ze swoim echem na stacji.|Oddaj prowadzenie chórowi.|Ucieknij kopii, która cię wyprzedza.|Odtwórz motyw w pokoju.|Odkryj zakończenie solowe.|Odkryj zakończenie chóralne.|Ukończ rozdziały od I do IX.|Odkryj oba zakończenia."
 ],
 "ar":[
  "خرافية|شاذة|فريدة|الندرة النظرية|جائزة سرية|قريبًا|قيد التقدم|الكل|تصدير|استيراد|الفصل|الغرفة|ملف التقدم غير صالح|تم دمج التقدم",
  "تحت الزبد|جذور هاربة|خلف الحلبة|خارج الإطار|المنعطف الأخير|بلا وزن|حلبة حمراء|كوكب مرقع|منعطف في باري|نغمة معلقة|باري بالمقلوب|حبر الغد|صوت الأشياء|ضوء مستعار|سكتان توأمان|تمرير الإشارة|نبضة متأخرة|خيط العودة",
  "استوديو الجيب|أفق ثانٍ|شبكة حية|جسر تناظري|ثنائي وفيّ|على مدى الصوت|ذكرى ليون|الوجه الثاني|عين الليل|الحارس|السطر الأول|نسيم البحر|حقيبة اليد|استراحة طويلة|مقعد القيادة|الساعة الذهبية|بين السطور الصغيرة|درب التبانة|زجاج قلق|تسع حيوات",
  "النافذة|سلسلة الأضواء|السيرة الذاتية|خاتم من ليون|شريط كاسيت|حقيبة ظهر|السرير|كرسي الاستوديو|إضاءة الاستوديو|فريق العمل|المرآة",
  "حساب الأعماق|ذاكرة مالحة|بكسلات الأعماق|التردد صفر|الموجة الأولى|ثمرة البحر|صياد رقمي|فضول بلا نهاية|سلسلة الصوت|مدرستان",
  "اصطد الأجهزة الستة كلها.|تفحّص عناصر المجموعة العشرين.|تفحّص MacBook والشاشة وPush وVolt ومكبرات الصوت والميكروفون.|استكشف TryHackMe وBoot.dev.",
  "الضربة الأولى|ثمانية معًا|الشبكة كاملة|الرياح الأربع|قلب مربع|تقاطع الضوء|المحيط|تحت المكتب|كلمة شكر|طلب توظيف|جمارك النجوم|قطعة قطعة",
  "اعزف على وسادة واحدة في Push.|اعزف على ثماني وسادات مختلفة.|اضغط على الزوايا الأربع.|اضغط على الوسادات الأربع الوسطى.|ارسم القطرين على الوسادات.|اعزف على كل وسادات الإطار الخارجي.|انظر تحت المكتب.|افتح رسالة الشكر.|اقرأ خطاب التقديم.",
  "قصاصة التذكرة|خمس عشرة ثانية|أوقفوا الموسيقى|أول شظية|النوتة الكاملة|بين السطور|كل ركن|توقف الزمن|إيقاع سريع|مخمل ملكي|عين القبة|حفرة الأوركسترا",
  "استلم تذكرتك.|استمع إلى الحفل 15 ثانية كاملة دون تخطٍّ.|أطلق الإنذار في الصالة.|التقط أول قطعة.|اجمع القطع الـ23 كلها.|اكشف الرسالة المخفية في الحروف الأولى.|زر مناطق المسرح الـ23 كلها.|ابدأ الحل قبل نفاد الوقت.|أتمّ الحل خلال خمس دقائق من البحث الفعلي.|اعثر على قطعة المقصورة الملكية.|اعثر على القطعة قرب القبة.|اعثر على القطعة في حفرة الأوركسترا.",
  "نصف الحكاية|الورقة الأخيرة|نصف هيكل عظمي|أضواء القاعة|بعد المنتصف|أول مراوغة|ثلاث هجمات|كوكبة|حاجز الصوت|سرعة فرط صوتية|بلا خدش|بفارق شعرة",
  "أكمل المقدمة.|أكمل الفصل #.|تفحّص «#» في الغرفة.|اصطد # من الشرفة.|اعزف على # وسادة مختلفة في Push.|افتح جواز السفر المسرحي.|اعرض الأجزاء مفككة.|اجمع # أوراق في الغابة.|اجمع ست عظام للعملاق.|زر قاعة سينما واحدة.|زر تسع قاعات سينما.|اجتز المرحلة الأولى بالمقاتلة.|اجتز المراحل الثلاث بالمقاتلة.|اجمع تسع أوراق في الفراغ.|صل إلى المسرح ومعك 1200 نقطة حياة.|صل إلى المسرح ومعك 120 نقطة حياة أو أقل.",
  "خريطة الصدى|ساعات مستردة|بصمات|شمس للجميع|رفيق الأمس|مرّر العصا|خارج الإيقاع|اللحن المألوف|عزف منفرد|صوت واحد|اكتملت الدائرة|مصيران",
  "قد القارب مستعينًا بالصدى.|أعد الوقت إلى فريق المطبعة.|صل الأدوات بأصوات صنّاعها.|وازن الضوء بين الأحياء.|تعاون مع صداك في المحطة.|سلّم القيادة للجوقة.|اهرب من النسخة التي تسبقك.|أعد تركيب اللحن في الغرفة.|افتح النهاية الفردية.|افتح نهاية الجوقة.|أكمل الفصول من الأول حتى التاسع.|اكتشف النهايتين."
 ],
 "he":[
  "מיתולוגי|חריג|ייחודי|נדירות תאורטית|גביע סודי|בקרוב|בתהליך|הכול|ייצוא|ייבוא|פרק|חדר|קובץ התקדמות לא תקין|ההתקדמות מוזגה",
  "מתחת לקצף|שורשים במנוסה|מעבר לזירה|מחוץ לפריים|פנייה אחרונה|ללא משקל|רחבה אדומה|כוכב לכת מאוחה|פנייה בבארי|תו תלוי|בארי הפוכה|הדיו של מחר|קולות החפצים|אור שאול|מסילות תאומות|מחווה עוברת|פעימה מאחור|חוט החזרה",
  "אולפן כיס|אופק שני|רשת חיה|גשר אנלוגי|צמד נאמן|בטווח שמיעה|מזכרת מלאון|צד ב׳|עין הלילה|שומר הסף|שורה ראשונה|בריזה מהים|כבודת יד|הפסקה ארוכה|מושב הפיקוד|שעת הזהב|אותיות קטנות|שביל החלב|זכוכית חסרת מנוח|תשע נשמות",
  "חלון|שרשרת אורות|קורות חיים|טבעת מלאון|קלטת|תרמיל|מיטה|כיסא האולפן|תאורת האולפן|קרדיטים|מראה",
  "חישוב מעמקים|זיכרון מלוח|פיקסלים מהתהום|תדר אפס|גל ראשון|פרי ים|דיג דיגיטלי|סקרנות אינסופית|שרשרת צלילים|שתי אסכולות",
  "לדוג את כל ששת המכשירים.|לבחון את כל 20 הפריטים באוסף.|לבחון את המקבוק, המסך, Push,‏ Volt, הרמקולים והמיקרופון.|לחקור את TryHackMe ואת Boot.dev.",
  "מכה ראשונה|שמינייה|מטריצה מלאה|ארבע רוחות|לב מרובע|הצטלבות אורות|היקף|מתחת לשולחן|מילת תודה|מועמדות|מכס בין כוכבים|חלק אחר חלק",
  "לנגן על פד אחד ב־Push.|לנגן על שמונה פדים שונים.|לנגן בארבע הפינות.|לנגן על ארבעת הפדים המרכזיים.|לסמן בנגינה את שני האלכסונים.|לנגן על כל הפדים בהיקף.|להציץ מתחת לשולחן.|לפתוח את פתק התודה.|לקרוא את מכתב הפנייה.",
  "ספח הכרטיס|חמש עשרה שניות|עצרו את המוזיקה|רסיס ראשון|פרטיטורה מלאה|בין השורות|כל פינה|הזמן עצר|פרסטו|קטיפה מלכותית|עין הכיפה|בור התזמורת",
  "לאסוף את הכרטיס.|להאזין לכל 15 שניות הקונצרט בלי לדלג.|להזעיק עזרה באולם.|לאסוף את הרסיס הראשון.|לאסוף את כל 23 הרסיסים.|לחשוף את המסר שבראשי התיבות.|לבקר בכל 23 אזורי התיאטרון.|להתחיל בפתרון לפני תום הזמן.|לפתור תוך חמש דקות של חיפוש פעיל.|למצוא את הרסיס בתא המלכותי.|למצוא את הרסיס ליד הכיפה.|למצוא את הרסיס בבור התזמורת.",
  "חצי סיפור|הדף האחרון|חצי שלד|אורות האולם|מעבר למחצית|חמיקה ראשונה|שלוש מתקפות|קבוצת כוכבים|מחסום הקול|טיסה היפרסונית|בלי שריטה|על חוט השערה",
  "לסיים את המבוא.|להשלים את פרק #.|לבחון בחדר את הפריט ״#״.|לדוג מהמרפסת את המכשיר #.|לנגן על # פדים שונים ב־Push.|לפתוח את דרכון הבמה.|להפעיל תצוגה מפורקת.|לאסוף # דפים ביער.|לאסוף שש עצמות של הענק.|לבקר באולם קולנוע אחד.|לבקר בתשעה אולמות קולנוע.|לעבור את השלב הראשון במטוס הקרב.|לעבור את שלושת השלבים במטוס הקרב.|לאסוף תשעה דפים בריק.|להגיע לתיאטרון עם 1200 נקודות חיים.|להגיע לתיאטרון עם 120 נקודות חיים לכל היותר.",
  "מפת הדים|שעות שהוחזרו|טביעות יד|שמש משותפת|השותף מאתמול|העברת השרביט|מחוץ לקצב|מנגינה מוכרת|סולו|במקהלה|סגירת מעגל|שני גורלות",
  "לנווט את הסירה לפי ההדים.|להחזיר זמן לצוות הדפוס.|להתאים כלים לקולות יוצריהם.|לאזן את האור בין השכונות.|לשתף פעולה עם ההד בתחנה.|לתת למקהלה להוביל.|לחמוק מהעותק שמקדים אותך.|להרכיב מחדש את המנגינה בחדר.|להגיע לסיום הסולו.|להגיע לסיום המקהלה.|להשלים את הפרקים מ־I עד IX.|לגלות את שני הסיומים."
 ],
 "sw":[
  "Ya ngano|Ya ajabu|Ya pekee|Kiwango cha nadra cha kinadharia|Tuzo ya siri|Inakuja|Inaendelea|Zote|Hamisha|Leta|Sura|Chumba|Faili ya maendeleo si sahihi|Maendeleo yameunganishwa",
  "Chini ya povu|Mizizi mbioni|Nje ya uwanja|Nje ya picha|Zamu ya mwisho|Bila uzito|Sakafu nyekundu|Sayari iliyoshonwa|Kona ya Bari|Noti iliyoning’inia|Bari kichwa chini|Wino wa kesho|Vitu vyasema|Mwanga wa mkopo|Reli pacha|Ishara ya zamu|Pigo moja nyuma|Uzi wa kurudi",
  "Studio mfukoni|Upeo wa pili|Gridi hai|Daraja la analogi|Jozi aminifu|Sauti ya karibu|Kumbukumbu ya León|Upande B|Jicho la usiku|Mlinzi|Mstari wa kwanza|Upepo wa bahari|Mzigo wa mkononi|Pumziko refu|Kiti cha amri|Saa ya dhahabu|Maandishi madogo|Njia ya maziwa|Kioo kisichotulia|Maisha tisa",
  "Dirisha|Mlolongo wa taa|Wasifu|Pete kutoka León|Kaseti|Mkoba|Kitanda|Kiti cha studio|Taa za studio|Wachangiaji|Kioo",
  "Hesabu za kilindini|Kumbukumbu ya chumvi|Pikseli za kina|Masafa sifuri|Wimbi la kwanza|Tunda la bahari|Mvuvi wa kidijitali|Shauku isiyoisha|Mnyororo wa sauti|Shule mbili",
  "Vua vifaa vyote sita.|Chunguza vitu vyote 20 vya mkusanyo.|Chunguza MacBook, skrini, Push, Volt, spika na mikrofoni.|Chunguza TryHackMe na Boot.dev.",
  "Pigo la kwanza|Nane pamoja|Gridi nzima|Pepo nne|Moyo wa mraba|Msalaba wa nuru|Mzingo|Chini ya meza|Shukrani|Maombi ya kazi|Forodha ya nyota|Kipande kwa kipande",
  "Bonyeza pedi moja ya Push.|Bonyeza pedi nane tofauti.|Bonyeza pembe zote nne.|Bonyeza pedi nne za katikati.|Fuata mistari yote miwili ya mshazari.|Bonyeza pedi zote za pembeni.|Chungulia chini ya dawati.|Fungua ujumbe wa shukrani.|Soma barua ya maombi ya kazi.",
  "Kipande cha tiketi|Sekunde kumi na tano|Simamisha muziki|Kipande cha kwanza|Noti zote|Kati ya mistari|Kila pembe|Muda umesimama|Presto|Velveti ya kifalme|Jicho la kuba|Shimo la okestra",
  "Chukua tiketi yako.|Sikiliza sekunde zote 15 za tamasha bila kuruka.|Toa tahadhari ukumbini.|Okota kipande cha kwanza.|Kusanya vipande vyote 23.|Fichua ujumbe uliomo katika herufi za kwanza.|Tembelea maeneo yote 23 ya ukumbi.|Anza utatuzi kabla muda kuisha.|Tatua ndani ya dakika tano za utafutaji halisi.|Tafuta kipande katika sehemu ya kifalme.|Tafuta kipande karibu na kuba.|Tafuta kipande katika shimo la okestra.",
  "Nusu ya hadithi|Ukurasa wa mwisho|Nusu ya kiunzi|Taa za ukumbi|Zaidi ya nusu|Kwepa kwanza|Mashambulizi matatu|Kundi la nyota|Kizuizi cha sauti|Kasi kuu|Bila mkwaruzo|Chupuchupu",
  "Maliza utangulizi.|Maliza sura #.|Chunguza “#” chumbani.|Vua # kutoka roshani.|Bonyeza pedi # tofauti za Push.|Fungua pasipoti ya jukwaani.|Onyesha sehemu zikiwa zimetenganishwa.|Kusanya kurasa # msituni.|Kusanya mifupa sita ya jitu.|Tembelea ukumbi mmoja wa sinema.|Tembelea kumbi tisa za sinema.|Vuka hatua ya kwanza kwa ndege ya kivita.|Vuka hatua zote tatu kwa ndege ya kivita.|Kusanya kurasa tisa katika utupu.|Fika ukumbini ukiwa na HP 1200.|Fika ukumbini ukiwa na HP 120 au chini.",
  "Ramani ya mwangwi|Saa zilizorejeshwa|Alama za mikono|Jua la wote|Rafiki wa jana|Pitisha fimbo|Nje ya mdundo|Wimbo unaojulikana|Peke yangu|Pamoja|Duara kamili|Hatima mbili",
  "Ongoza mashua kwa mwangwi.|Rudisha muda kwa wafanyakazi wa uchapishaji.|Oanisha zana na sauti za watengenezaji.|Sawazisha mwanga kati ya mitaa.|Shirikiana na mwangwi wako kituoni.|Iachie kwaya uongozi.|Ikwepe nakala inayokutangulia.|Tunga upya wimbo chumbani.|Fikia mwisho wa kuimba peke yako.|Fikia mwisho wa kwaya.|Maliza sura I hadi IX.|Gundua miisho yote miwili."
 ],
 "ja":[
  "ミシック|異常|唯一無二|設計上のレア度|隠しトロフィー|近日登場|進行中|すべて|書き出す|読み込む|章|部屋|進行データが無効です|進行データを統合しました",
  "泡の下|逃げる根|闘技場の先へ|フレームの外|最後の旋回|無重力|赤いダンスフロア|縫い合わされた惑星|バーリの曲がり角|宙に浮く音符|逆さのバーリ|明日のインク|物の声|借りた光|二つの線路|手渡す合図|一拍遅れ|帰り道の糸",
  "ポケットスタジオ|第二の地平線|鼓動する格子|アナログの橋|頼れる二人組|声の届く距離|レオンの思い出|B面|夜の目|見張り役|最初の一行|潮風|手荷物|長い休符|司令席|黄金の時間|小さな活字|天の川|ざわめくガラス|九つの命",
  "窓|電飾|履歴書|レオンの指輪|カセットテープ|リュック|ベッド|スタジオの椅子|スタジオの照明|クレジット|鏡",
  "深海の計算|潮の記憶|深淵のピクセル|周波数ゼロ|最初の波|海のパイナップル|デジタル釣り師|尽きぬ好奇心|音の鎖|二つの学び舎",
  "機器を全6種類釣り上げよう。|コレクションの全20点を調べよう。|MacBook、モニター、Push、Volt、スピーカー、マイクを調べよう。|TryHackMeとBoot.devを見てみよう。",
  "最初の一打|八重奏|完全なマトリックス|四方の風|四角い心|光の交差|外周|机の下|感謝のひとこと|応募書類|星の税関|一つずつ",
  "Pushのパッドを一つ叩こう。|異なるパッドを八つ叩こう。|四隅を叩こう。|中央の四つを叩こう。|両方の対角線上のパッドを叩こう。|外周のパッドをすべて叩こう。|机の下をのぞこう。|感謝のメモを開こう。|カバーレターを読もう。",
  "半券|十五秒|演奏を止めて|最初のかけら|完全な楽譜|行間に|隅々まで|止まった時間|急速に|王室のビロード|ドームの目|ピットの中へ",
  "チケットを受け取ろう。|演奏を飛ばさず15秒間聴こう。|平土間で警報を鳴らそう。|最初の断片を拾おう。|断片を23個すべて集めよう。|頭文字に隠れた言葉を明かそう。|劇場の全23エリアを訪れよう。|時間切れになる前に解決場面に進もう。|実際の探索時間5分以内に解決しよう。|ロイヤルボックスの断片を見つけよう。|ドーム付近の断片を見つけよう。|オーケストラピットの断片を見つけよう。",
  "物語の半分|最後の紙片|半分の骨格|場内灯|折り返しの先|初回避|三度の襲撃|星座|音の壁|極超音速|無傷|紙一重",
  "プロローグをクリアしよう。|第#章をクリアしよう。|部屋で「#」を調べよう。|バルコニーから#を釣ろう。|Pushの異なるパッドを#個叩こう。|舞台用パスポートを開こう。|分解表示に切り替えよう。|森で紙片を#枚集めよう。|巨人の骨を六つ集めよう。|上映室を一つ訪れよう。|上映室を九つ訪れよう。|戦闘機で第1段階を突破しよう。|戦闘機で全3段階を突破しよう。|虚空で紙片を九枚集めよう。|HP1200で劇場に着こう。|HP120以下で劇場に着こう。",
  "反響の地図|返された時間|手の跡|分け合う日差し|昨日の仲間|指揮棒を渡す|ずれた拍子|懐かしい旋律|独奏|合唱|一周して|二つの運命",
  "反響を頼りに船を進めよう。|印刷所の仲間に時間を返そう。|道具と作り手の声を結び付けよう。|地区ごとの光を調整しよう。|駅で自分の残響と協力しよう。|合唱団に指揮を譲ろう。|先回りする分身から逃げよう。|部屋で主題を再構成しよう。|独奏エンドを迎えよう。|合唱エンドを迎えよう。|第I章から第IX章までクリアしよう。|二つの結末を見届けよう。"
 ],
 "ko":[
  "신화|이변|유일|설계상 희귀도|숨겨진 트로피|출시 예정|진행 중|전체|내보내기|가져오기|챕터|방|잘못된 진행 파일입니다|진행 기록을 합쳤습니다",
  "물거품 아래|달아나는 뿌리|경기장 너머|화면 밖|마지막 선회|무중력|붉은 무대|꿰맨 행성|바리의 모퉁이|멈춘 음표|거꾸로 된 바리|내일의 잉크|사물의 목소리|빌린 빛|쌍둥이 선로|이어지는 손짓|한 박자 뒤|돌아오는 실",
  "주머니 속 스튜디오|두 번째 지평선|살아 있는 격자|아날로그 다리|믿음직한 한 쌍|목소리가 닿는 곳|레온의 추억|B면|밤의 눈|파수꾼|첫 줄|바닷바람|휴대 수하물|긴 쉼표|지휘석|황금 시간|작은 글씨|은하수|흔들리는 유리|아홉 개의 목숨",
  "창문|전구 장식|이력서|레온에서 가져온 반지|카세트테이프|배낭|침대|스튜디오 의자|작업실 조명|크레딧|거울",
  "심해의 연산|짭짤한 기억|심연의 픽셀|주파수 제로|첫 파도|바다의 파인애플|디지털 낚시꾼|끝없는 호기심|소리의 연결|두 학교",
  "기기 여섯 종류를 모두 낚으세요.|수집품 20개를 모두 살펴보세요.|MacBook, 모니터, Push, Volt, 스피커와 마이크를 살펴보세요.|TryHackMe와 Boot.dev를 둘러보세요.",
  "첫 박자|팔중주|완전한 매트릭스|사방의 바람|네모난 심장|빛의 교차|테두리|책상 아래|감사의 한마디|지원서|별의 세관|한 조각씩",
  "Push 패드를 하나 연주하세요.|서로 다른 패드 여덟 개를 연주하세요.|네 모서리를 연주하세요.|가운데 패드 네 개를 연주하세요.|두 대각선의 패드를 모두 연주하세요.|가장자리 패드를 모두 연주하세요.|책상 아래를 들여다보세요.|감사 메모를 여세요.|자기소개서를 읽으세요.",
  "입장권 조각|15초|연주를 멈춰요|첫 파편|완성된 악보|행간의 비밀|구석구석|멈춘 시간|프레스토|왕실의 벨벳|돔의 눈|오케스트라 피트",
  "입장권을 받으세요.|연주를 건너뛰지 않고 15초간 들으세요.|객석에서 경보를 울리세요.|첫 파편을 주우세요.|파편 23개를 모두 모으세요.|첫 글자에 숨은 문장을 밝히세요.|극장 구역 23곳을 모두 방문하세요.|시간이 다 되기 전에 해결 장면을 시작하세요.|실제 탐색 시간 5분 안에 해결하세요.|왕실 특별석의 파편을 찾으세요.|돔 근처의 파편을 찾으세요.|오케스트라 피트의 파편을 찾으세요.",
  "이야기의 절반|마지막 종이|반쪽짜리 해골|객석 조명|절반 너머|첫 회피|세 번의 습격|별자리|음속의 벽|극초음속|상처 하나 없이|간발의 차이",
  "프롤로그를 완료하세요.|챕터 # 완료하기.|방에서 다음 항목을 살펴보세요 · #.|발코니에서 다음 기기를 낚으세요 · #.|Push의 서로 다른 패드 #개를 연주하세요.|무대 소품용 여권을 여세요.|분해 보기를 켜세요.|숲에서 종이 #장을 모으세요.|거인의 뼈 여섯 개를 모으세요.|상영관 한 곳을 방문하세요.|상영관 아홉 곳을 방문하세요.|전투기로 첫 단계를 돌파하세요.|전투기로 세 단계를 돌파하세요.|공허에서 종이 아홉 장을 모으세요.|체력 1200으로 극장에 도착하세요.|체력 120 이하로 극장에 도착하세요.",
  "메아리의 지도|되찾은 시간|손자국|나누는 햇살|어제의 동료|지휘봉 넘기기|엇박자|익숙한 선율|독주|합창|완성된 원|두 운명",
  "메아리를 따라 배를 조종하세요.|인쇄소 동료들의 시간을 되돌려 주세요.|도구와 제작자의 목소리를 연결하세요.|동네마다 빛을 고르게 나누세요.|역에서 자신의 메아리와 협력하세요.|합창단에 지휘를 맡기세요.|앞서 움직이는 분신을 피하세요.|방에서 주제 선율을 재구성하세요.|독주 결말을 보세요.|합창 결말을 보세요.|챕터 I부터 IX까지 완료하세요.|두 결말을 모두 확인하세요."
 ],
 "zh-Hans":[
  "神话|异象|独一无二|理论稀有度|隐藏奖杯|即将推出|进行中|全部|导出|导入|章节|房间|进度文件无效|进度已合并",
  "泡沫之下|出逃的树根|竞技场外|画面之外|最后的转弯|失重|红色舞池|缝合的星球|巴里的转角|悬停的音符|倒悬的巴里|明日之墨|万物之声|借来的光|双轨|交棒|慢一拍|归途之线",
  "口袋录音室|第二地平线|律动方格|模拟之桥|默契搭档|近在耳边|莱昂纪念品|B 面|夜之眼|守望者|第一行|海风|随身行李|长休止符|指挥席|黄金时刻|细小的字|银河|不安的镜面|九条命",
  "窗户|灯串|简历|莱昂的戒指|磁带|背包|床|录音室座椅|工作室灯光|制作人员|镜子",
  "深海运算|咸味记忆|深渊像素|零频率|第一道浪|海上菠萝|数字钓手|好奇无界|声音链路|两所学堂",
  "钓齐六件设备。|查看收藏中的全部 20 件物品。|查看 MacBook、显示器、Push、Volt、音箱和麦克风。|探索 TryHackMe 和 Boot.dev。",
  "第一拍|八重奏|完整矩阵|四方之风|方形的心|光之十字|外圈|桌子下面|一句谢谢|求职之路|星际海关|逐件拆解",
  "敲击 Push 的一个打击垫。|敲击八个不同的打击垫。|敲击四角的打击垫。|敲击正中央的四个打击垫。|沿两条对角线敲击打击垫。|敲遍最外圈的打击垫。|看看书桌下方。|打开致谢便条。|阅读求职信。",
  "票根|十五秒|请停下音乐|第一块碎片|完整乐谱|字里行间|每个角落|时间静止|急板|皇家天鹅绒|穹顶之眼|乐池深处",
  "领取门票。|完整听完 15 秒的演奏，不跳过。|在池座发出警报。|拾取第一块碎片。|集齐 23 块碎片。|揭开首字母隐藏的信息。|走遍剧院的 23 个区域。|在倒计时结束前启动解谜结局。|在五分钟有效搜索时间内解开谜题。|找到皇家包厢的碎片。|找到穹顶附近的碎片。|找到乐池中的碎片。",
  "半个故事|最后一页|半副骨架|场灯亮起|过半|首次闪避|三次突袭|星座|音障|高超音速|毫发无伤|一线生机",
  "完成序章。|完成第 # 章。|在房间里查看“#”。|在阳台钓到 #。|敲击 Push 的 # 个不同打击垫。|打开道具护照。|切换到零件分解视图。|在森林中收集 # 张纸页。|收集巨人的六块骨头。|进入一个放映厅。|进入九个放映厅。|驾驶战斗机闯过第一阶段。|驾驶战斗机闯过三个阶段。|在虚空中收集九张纸页。|以 1200 点生命值抵达剧院。|以不超过 120 点生命值抵达剧院。",
  "回声地图|归还的时间|掌纹|共享阳光|昨日同伴|交出指挥棒|错拍|熟悉的旋律|独奏|合唱|圆满归来|两种命运",
  "循着回声驾驶小船。|把时间还给印刷厂的工人。|将工具与制作者的声音配对。|平衡各街区的光照。|在车站与自己的回声合作。|让合唱团接手指挥。|摆脱抢先行动的复制体。|在房间里重组主题旋律。|达成独奏结局。|达成合唱结局。|完成第 I 至 IX 章。|解锁两种结局。"
 ],
}

const espresso:Record<string,[string,string,string,string]>={
 it:['Sovraccarico di caffeina','Protocollo Diablo','Un espresso. Ottanta chilometri orari in più. La logica ha abbandonato Roma.','Tre caffè. Dodici cilindri. La realtà non ha più alcuna autorità.'],
 en:['Caffeine Overdrive','Diablo Protocol','One espresso. Eighty extra kilometres per hour. Logic has left Rome.','Three coffees. Twelve cylinders. Reality no longer has a say.'],
 fr:['Surcharge de caféine','Protocole Diablo','Un expresso. Quatre-vingts kilomètres à l’heure de plus. La logique a quitté Rome.','Trois cafés. Douze cylindres. La réalité n’a plus son mot à dire.'],
 es:['Sobrecarga de cafeína','Protocolo Diablo','Un espresso. Ochenta kilómetros por hora más. La lógica ha abandonado Roma.','Tres cafés. Doce cilindros. La realidad ya no tiene voz ni voto.'],
 'pt-BR':['Sobrecarga de cafeína','Protocolo Diablo','Um espresso. Oitenta quilômetros por hora a mais. A lógica foi embora de Roma.','Três cafés. Doze cilindros. A realidade não manda mais em nada.'],
 ru:['Кофеиновая перегрузка','Протокол «Диабло»','Один эспрессо. Плюс восемьдесят километров в час. Логика покинула Рим.','Три чашки кофе. Двенадцать цилиндров. Реальность больше ничего не решает.'],
 uk:['Кофеїнове перевантаження','Протокол «Діабло»','Один еспресо. Плюс вісімдесят кілометрів на годину. Логіка покинула Рим.','Три кави. Дванадцять циліндрів. Реальність більше нічого не вирішує.'],
 ar:['جرعة كافيين زائدة','بروتوكول ديابلو','فنجان إسبريسو واحد. ثمانون كيلومترًا إضافية في الساعة. غادر المنطق روما.','ثلاثة فناجين قهوة. اثنتا عشرة أسطوانة. لم يعد للواقع أي سلطة.'],
 he:['עודף קפאין','פרוטוקול דיאבלו','אספרסו אחד. עוד שמונים קילומטרים לשעה. ההיגיון עזב את רומא.','שלוש כוסות קפה. שנים עשר צילינדרים. המציאות כבר לא קובעת כלום.'],
 sw:['Kafeini kupita kiasi','Itifaki ya Diablo','Espresso moja. Kilomita themanini zaidi kwa saa. Mantiki imeondoka Roma.','Vikombe vitatu vya kahawa. Silinda kumi na mbili. Uhalisia hauna mamlaka tena.'],
 pl:['Kofeinowe przeciążenie','Protokół Diablo','Jedno espresso. Osiemdziesiąt kilometrów na godzinę więcej. Logika opuściła Rzym.','Trzy kawy. Dwanaście cylindrów. Rzeczywistość nie ma już nic do powiedzenia.'],
 'zh-Hans':['咖啡因过载','迪亚布罗协议','一杯意式浓缩。时速增加八十公里。逻辑已经离开了罗马。','三杯咖啡。十二个气缸。现实再也说了不算。'],
 ko:['카페인 과부하','디아블로 프로토콜','에스프레소 한 잔. 시속 80킬로미터 추가. 논리는 로마를 떠났다.','커피 세 잔. 열두 개의 실린더. 이제 현실은 아무런 힘도 없다.'],
 ja:['カフェイン過負荷','ディアブロ・プロトコル','エスプレッソ一杯。時速が80キロ上がった。論理はローマを去った。','コーヒー三杯。12気筒。もはや現実に決定権はない。']
}

const above:Record<string,[string,string]>={
 it:["Al di sopra dell'incubo","Hai attraversato il vuoto mentre qualcosa ti osservava dal basso."],
 en:['Above the Nightmare','You crossed the void while something watched you from below.'],
 fr:['Au-dessus du cauchemar','Tu as traversé le vide sous le regard de quelque chose, en contrebas.'],
 es:['Por encima de la pesadilla','Cruzaste el vacío mientras algo te observaba desde abajo.'],
 'pt-BR':['Acima do pesadelo','Você atravessou o vazio enquanto algo observava você lá de baixo.'],
 ru:['Над кошмаром','Ты пересёк пустоту, пока что-то наблюдало за тобой снизу.'],
 uk:['Над кошмаром','Ти перетнув порожнечу, поки щось спостерігало за тобою знизу.'],
 ar:['فوق الكابوس','عبرت الفراغ بينما كان شيء ما يراقبك من الأسفل.'],
 he:['מעל לסיוט','חצית את התהום בזמן שמשהו צפה בך מלמטה.'],
 sw:['Juu ya jinamizi','Ulivuka pengo huku kitu fulani kikikutazama kutoka chini.'],
 pl:['Ponad koszmarem','Udało ci się przejść nad przepaścią, gdy coś obserwowało cię z dołu.'],
 'zh-Hans':['噩梦之上','你跨越了深渊，而下方有个东西一直在注视着你。'],
 ko:['악몽 너머로','당신이 허공을 건너는 동안 무언가 아래에서 당신을 지켜봤습니다.'],
 ja:['悪夢の上を','虚空を渡るあなたを、下から何かが見つめていた。']
}

// The studio controls and optional encounters, in shelf order 111–119.
const discoveries:Record<string,[string,string]>={
 it:[
  'Da Re a Re|L’altra faccia|Finestra sul porto|Aria in movimento|Faro di giada|Campane romane|Duecentoquaranta|Tre inchini|Rotta impeccabile',
  'Suona tutti e otto i tasti musicali in una visita alla stanza.|Gira il telefono per guardarne il retro.|Apri a mano l’anta della finestra.|Accendi il ventilatore vicino al letto.|Dalla barca, rispondi a tre segnali luminosi.|Suona le tre campane lungo la strada per il Colosseo.|Raggiungi 240 km/h a Roma.|Rispondi ai gesti nelle sale 01, 08 e 15 del cinema.|Schiva tutti e quattro gli attacchi durante il ritorno sulla Terra.'
 ],
 en:[
  'From D to D|The Other Side|Harbour Window|Air in Motion|Jade Beacon|Bells of Rome|Two Forty|Three Bows|Flawless Approach',
  'Play all eight musical keys in one visit to the room.|Turn the phone over to see its back.|Open the window by hand.|Switch on the fan by the bed.|Answer three light signals from the boat.|Ring all three bells on the road to the Colosseum.|Reach 240 km/h in Rome.|Respond to the gestures in cinema auditoriums 01, 08 and 15.|Dodge all four attacks on the way back to Earth.'
 ],
 fr:[
  'De ré à ré|Côté pile|Fenêtre sur le port|Courant d’air|Phare de jade|Cloches de Rome|Deux cent quarante|Trois saluts|Trajectoire parfaite',
  'Joue les huit touches musicales en une seule visite de la chambre.|Retourne le téléphone pour voir son dos.|Ouvre la fenêtre à la main.|Allume le ventilateur près du lit.|Depuis la barque, réponds à trois signaux lumineux.|Fais sonner les trois cloches sur la route du Colisée.|Atteins 240 km/h à Rome.|Réponds aux gestes dans les salles de cinéma 01, 08 et 15.|Esquive les quatre attaques sur le chemin du retour vers la Terre.'
 ],
 es:[
  'De re a re|El otro lado|Ventana al puerto|Aire en movimiento|Faro de jade|Campanas de Roma|Doscientos cuarenta|Tres reverencias|Rumbo impecable',
  'Toca las ocho teclas musicales en una sola visita a la habitación.|Dale la vuelta al teléfono para ver la parte trasera.|Abre la ventana a mano.|Enciende el ventilador junto a la cama.|Responde a tres señales luminosas desde la barca.|Haz sonar las tres campanas de camino al Coliseo.|Alcanza los 240 km/h en Roma.|Responde a los gestos en las salas de cine 01, 08 y 15.|Esquiva los cuatro ataques de regreso a la Tierra.'
 ],
 'pt-BR':[
  'De ré a ré|O outro lado|Janela para o porto|Ar em movimento|Farol de jade|Sinos de Roma|Duzentos e quarenta|Três reverências|Rota perfeita',
  'Toque as oito teclas musicais em uma única visita ao quarto.|Vire o celular para ver a parte de trás.|Abra a janela manualmente.|Ligue o ventilador ao lado da cama.|Responda a três sinais luminosos a bordo do barco.|Toque os três sinos a caminho do Coliseu.|Chegue a 240 km/h em Roma.|Responda aos gestos nas salas de cinema 01, 08 e 15.|Desvie dos quatro ataques na volta à Terra.'
 ],
 ru:[
  'От ре до ре|Обратная сторона|Окно в гавань|Ветерок|Нефритовый маяк|Колокола Рима|Двести сорок|Три поклона|Безупречный курс',
  'Сыграй на всех восьми музыкальных клавишах за одно посещение комнаты.|Переверни телефон и рассмотри заднюю панель.|Открой створку окна вручную.|Включи вентилятор у кровати.|С лодки ответь на три световых сигнала.|Позвони во все три колокола по дороге к Колизею.|Разгонись до 240 км/ч в Риме.|Ответь на жесты в кинозалах 01, 08 и 15.|Уклонись от всех четырёх атак на обратном пути к Земле.'
 ],
 uk:[
  'Від ре до ре|Зворотний бік|Вікно в гавань|Подих вітру|Нефритовий маяк|Дзвони Рима|Двісті сорок|Три поклони|Точний курс',
  'Зіграй на всіх восьми музичних клавішах за один візит до кімнати.|Переверни телефон і роздивися задню панель.|Відчини вікно вручну.|Увімкни вентилятор біля ліжка.|З човна відповідай на три світлові сигнали.|Задзвони в усі три дзвони дорогою до Колізею.|Розженися до 240 км/год у Римі.|Відреагуй на жести в кінозалах 01, 08 і 15.|Ухилися від усіх чотирьох атак на зворотному шляху до Землі.'
 ],
 pl:[
  'Od re do re|Druga strona|Okno na port|Powiew powietrza|Jadeitowa latarnia|Dzwony Rzymu|Dwieście czterdzieści|Trzy ukłony|Perfekcyjny kurs',
  'Zagraj na wszystkich ośmiu klawiszach muzycznych podczas jednej wizyty w pokoju.|Obróć telefon, aby zobaczyć jego tył.|Otwórz okno ręcznie.|Włącz wentylator przy łóżku.|Z łodzi odpowiedz na trzy sygnały świetlne.|Uderz we wszystkie trzy dzwony w drodze do Koloseum.|Osiągnij 240 km/h w Rzymie.|Odpowiedz na gesty w salach kinowych 01, 08 i 15.|Uniknij wszystkich czterech ataków w drodze powrotnej na Ziemię.'
 ],
 ar:[
  'من ري إلى ري|الوجه الآخر|نافذة على الميناء|هواء متحرك|منارة اليشم|أجراس روما|مئتان وأربعون|ثلاث انحناءات|مسار مثالي',
  'اعزف على المفاتيح الموسيقية الثمانية كلها في زيارة واحدة للغرفة.|اقلب الهاتف لترى ظهره.|افتح النافذة يدويًا.|شغّل المروحة بجانب السرير.|ردّ على ثلاث إشارات ضوئية من القارب.|اقرع الأجراس الثلاثة في طريقك إلى الكولوسيوم.|بلغ سرعة 240 كم/س في روما.|استجب للإيماءات في قاعات السينما 01 و08 و15.|تفادَ الهجمات الأربع كلها في طريق العودة إلى الأرض.'
 ],
 he:[
  'מרה עד רה|הצד השני|חלון לנמל|אוויר בתנועה|מגדלור ירקן|פעמוני רומא|מאתיים וארבעים|שלוש קידות|מסלול מושלם',
  'נגנו בכל שמונת הקלידים בביקור אחד בחדר.|הפכו את הטלפון כדי לראות את גבו.|פתחו את החלון ידנית.|הפעילו את המאוורר שליד המיטה.|השיבו לשלושה אותות אור מהסירה.|צלצלו בכל שלושת הפעמונים בדרך לקולוסיאום.|הגיעו למהירות של 240 קמ״ש ברומא.|הגיבו למחוות באולמות הקולנוע 01, 08 ו־15.|התחמקו מכל ארבע ההתקפות בדרך חזרה לכדור הארץ.'
 ],
 sw:[
  'Kutoka Re hadi Re|Upande wa pili|Dirisha la bandarini|Hewa inayozunguka|Mnara wa kijani|Kengele za Roma|Mia mbili arobaini|Salamu tatu|Njia kamili',
  'Piga vitufe vyote vinane vya muziki katika ziara moja chumbani.|Geuza simu ili uone upande wake wa nyuma.|Fungua dirisha kwa mkono.|Washa feni iliyo karibu na kitanda.|Jibu ishara tatu za mwanga ukiwa kwenye mashua.|Piga kengele zote tatu njiani kuelekea Koloseo.|Fikia kasi ya kilomita 240 kwa saa mjini Roma.|Jibu ishara katika kumbi za sinema 01, 08 na 15.|Epuka mashambulizi yote manne unaporudi Duniani.'
 ],
 'zh-Hans':[
  '从低音 Re 到高音 Re|另一面|临港之窗|风扇轻转|翡翠灯塔|罗马钟声|时速二百四十|三次鞠躬|完美航线',
  '在一次房间探访中弹遍全部八个音键。|翻转手机，查看背面。|手动打开窗扇。|打开床边的风扇。|在船上回应三次灯光信号。|在前往罗马斗兽场的路上敲响全部三口钟。|在罗马将车速提升至每小时 240 公里。|在电影院的 01、08 和 15 号厅回应手势。|在返回地球的途中躲过全部四次攻击。'
 ],
 ja:[
  'レからレまで|もう一つの顔|港を望む窓|風の通り道|翡翠の灯台|ローマの鐘|時速240キロ|三度のお辞儀|完璧な航路',
  '一度の訪問で部屋の音が出るキーを8つすべて弾く。|スマホを裏返して背面を見る。|自分の手で窓を開ける。|ベッド脇の扇風機をつける。|船上で光の合図に3回答える。|コロッセオへ向かう道で3つの鐘をすべて鳴らす。|ローマで時速240キロに達する。|映画館の01、08、15番シアターでそれぞれ身振りに応える。|地球への帰り道で4回の攻撃をすべてかわす。'
 ],
 ko:[
  '레에서 레까지|또 다른 얼굴|항구가 보이는 창|바람의 길|비취 등대|로마의 종소리|시속 240킬로미터|세 번의 인사|완벽한 항로',
  '방을 한 번 방문하는 동안 소리가 나는 키 여덟 개를 모두 연주하세요.|휴대폰을 뒤집어 뒷면을 확인하세요.|직접 창문을 여세요.|침대 옆 선풍기를 켜세요.|배 위에서 불빛 신호에 세 번 답하세요.|콜로세움으로 가는 길에 종 세 개를 모두 울리세요.|로마에서 시속 240킬로미터에 도달하세요.|영화관의 01, 08, 15번 상영관에서 몸짓에 응답하세요.|지구로 돌아오는 길에 네 번의 공격을 모두 피하세요.'
 ]
}

const hiddenRoutes:Record<string,[string,string]>={
 'it':[
  'Tre lanci di troppo|Siluro a segno|Il silenzio del Reaper|Intatto negli abissi|Il garage segreto|Anatomia di un’auto|Lampo blu|Il ritmo di Gianluca|L’altro capo del cavo|Pioggia sul bosco',
  'Dopo le sei catture, lancia la lenza altre tre volte e precipita negli abissi.|Colpisci il Reaper con un Pallottolo Bill.|Sconfiggi il Reaper.|Sconfiggi il Reaper senza subire danni.|Scendi in ascensore nel garage della vecchia fabbrica.|Osserva un’auto in vista esplosa.|Parti alla velocità della luce con la Twingo.|Guarda Gianluca ballare sul palco.|Sfuggi al mostro sulla teleferica.|Schiva un attacco dal cielo nel bosco.'
 ],
 'en':[
  'Three casts too many|Torpedo on target|Silence of the Reaper|Unscathed in the depths|The hidden garage|Anatomy of a car|Blue streak|Gianluca’s groove|The far end of the line|Skyfall in the woods',
  'After all six catches, cast three more times and fall into the abyss.|Hit the Reaper with a Bullet Bill.|Defeat the Reaper.|Defeat the Reaper without taking damage.|Ride the lift down to the old factory garage.|Inspect a car in exploded view.|Launch the Twingo at light speed.|Watch Gianluca dance on stage.|Escape the monster on the zip line.|Dodge an attack from above in the forest.'
 ],
 'fr':[
  'Trois lancers de trop|Torpille en plein cœur|Le silence du Reaper|Indemne dans les abysses|Le garage clandestin|Anatomie automobile|Éclair bleu|Le rythme de Gianluca|Au bout du câble|Le ciel tombe sur la forêt',
  'Après les six prises, lance ta ligne encore trois fois et tombe dans les abysses.|Touche le Reaper avec un Bill Balle.|Bats le Reaper.|Bats le Reaper sans subir de dégâts.|Descends en ascenseur au garage de la vieille usine.|Examine la vue éclatée d’une voiture.|Démarre à la vitesse de la lumière avec la Twingo.|Regarde Gianluca danser sur scène.|Échappe au monstre en tyrolienne.|Esquive une attaque venue du ciel dans la forêt.'
 ],
 'es':[
  'Tres lances de más|Torpedo certero|El silencio del Reaper|Sin un rasguño en el abismo|El garaje oculto|Anatomía de un coche|Relámpago azul|El ritmo de Gianluca|Al otro lado del cable|El cielo se desploma',
  'Tras las seis capturas, lanza la caña tres veces más y cae al abismo.|Golpea al Reaper con un Bill Bala.|Derrota al Reaper.|Derrota al Reaper sin recibir daño.|Baja en ascensor al garaje de la antigua fábrica.|Examina el despiece de un coche.|Arranca a la velocidad de la luz con el Twingo.|Mira a Gianluca bailar en el escenario.|Escapa del monstruo en tirolina.|Esquiva un ataque desde el cielo en el bosque.'
 ],
 'pt-BR':[
  'Três arremessos a mais|Torpedo certeiro|O silêncio do Reaper|Ileso nas profundezas|A garagem secreta|Anatomia de um carro|Relâmpago azul|O ritmo de Gianluca|Na outra ponta do cabo|Chuva sobre a floresta',
  'Após as seis capturas, lance a linha mais três vezes e caia no abismo.|Acerte o Reaper com um Bullet Bill.|Derrote o Reaper.|Derrote o Reaper sem sofrer dano.|Desça de elevador até a garagem da antiga fábrica.|Examine a vista explodida de um carro.|Arranque na velocidade da luz com o Twingo.|Veja Gianluca dançar no palco.|Fuja do monstro pela tirolesa.|Desvie de um ataque vindo do céu na floresta.'
 ],
 'ru':[
  'Три лишних заброса|Торпеда в цель|Молчание Жнеца|Невредим в бездне|Тайный гараж|По деталям|Синяя молния|Ритм Джанлуки|На другом конце троса|Удар с небес',
  'Собери все шесть уловов, забрось удочку ещё три раза и упади в бездну.|Попади в Жнеца пулей Биллом.|Победи Жнеца.|Победи Жнеца, не получив урона.|Спустись на лифте в гараж старой фабрики.|Рассмотри автомобиль в разобранном виде.|Стартуй на Twingo со скоростью света.|Посмотри, как Джанлука танцует на сцене.|Спасись от монстра на зиплайне.|Увернись от атаки с неба в лесу.'
 ],
 'uk':[
  'Три зайві закиди|Торпеда в ціль|Мовчання Женця|Неушкоджений у безодні|Таємний гараж|Деталь за деталлю|Синя блискавка|Ритм Джанлуки|На іншому кінці троса|Удар із неба',
  'Збери всі шість уловів, закинь вудку ще тричі й упади в безодню.|Влуч у Женця кулею Біллом.|Перемож Женця.|Перемож Женця, не зазнавши ушкоджень.|Спустися ліфтом у гараж старої фабрики.|Розглянь автомобіль у розібраному вигляді.|Стартуй на Twingo зі швидкістю світла.|Подивися, як Джанлука танцює на сцені.|Утечи від монстра на зиплайні.|У лісі ухилися від атаки з неба.'
 ],
 'ar':[
  'ثلاث رميات زائدة|طوربيد في الهدف|صمت الحاصد|سالم في الأعماق|المرآب السري|قطعة تلو الأخرى|البرق الأزرق|إيقاع جانلوكا|الطرف الآخر للحبل|هجوم من السماء',
  'بعد صيد العناصر الستة، ألقِ الصنارة ثلاث مرات أخرى واسقط في الهاوية.|أصِب الحاصد بمقذوف بوليت بيل.|اهزم الحاصد.|اهزم الحاصد دون أن تتلقى أي ضرر.|انزل بالمصعد إلى مرآب المصنع القديم.|استعرض مكونات سيارة في العرض التفكيكي.|انطلق بسيارة توينغو بسرعة الضوء.|شاهد جانلوكا يرقص على المسرح.|اهرب من الوحش بالانزلاق على الحبل.|تفادَ هجومًا من السماء في الغابة.'
 ],
 'he':[
  'שלוש הטלות מיותרות|טורפדו במטרה|שתיקת הקוצר|ללא פגע במעמקים|המוסך הסודי|אנטומיה של מכונית|ברק כחול|הקצב של ג׳אנלוקה|בקצה הכבל|מתקפה מהשמיים',
  'אחרי שתתפוס את כל ששת הפריטים, הטל את החכה עוד שלוש פעמים ופול לתהום.|פגע בקוצר עם בולט ביל.|הבס את הקוצר.|הבס את הקוצר בלי לספוג נזק.|רד במעלית למוסך של המפעל הישן.|בחן את כל חלקי המכונית בתצוגה מפורקת.|זנק עם הטווינגו במהירות האור.|צפה בג׳אנלוקה רוקד על הבמה.|ברח מהמפלצת באומגה.|התחמק ממתקפה מהשמיים ביער.'
 ],
 'sw':[
  'Mitupo mitatu ya ziada|Torpedo imelengwa|Kimya cha Reaper|Salama vilindini|Gereji ya siri|Muundo wa gari|Radi ya buluu|Mdundo wa Gianluca|Mwisho wa kamba|Shambulio kutoka juu',
  'Baada ya kuvua vitu vyote sita, tupa ndoano mara tatu zaidi na uanguke vilindini.|Mpige Reaper kwa Bullet Bill.|Mshinde Reaper.|Mshinde Reaper bila kujeruhiwa.|Shuka kwa lifti hadi gereji ya kiwanda cha zamani.|Kagua gari katika mwonekano wa vipuri vilivyotenganishwa.|Ondoka kwa Twingo kwa kasi ya mwanga.|Mtazame Gianluca akicheza jukwaani.|Likimbie lile jitu kwa kuteleza kwenye kamba.|Kwepa shambulio kutoka angani ukiwa msituni.'
 ],
 'pl':[
  'O trzy rzuty za dużo|Torpeda w celu|Cisza Żniwiarza|Bez szwanku w otchłani|Ukryty garaż|Część po części|Błękitna błyskawica|Rytm Gianluki|Drugi koniec liny|Atak z nieba',
  'Po złowieniu sześciu przedmiotów zarzuć wędkę jeszcze trzy razy i wpadnij w otchłań.|Traf Żniwiarza pociskiem Bullet Bill.|Pokonaj Żniwiarza.|Pokonaj Żniwiarza bez otrzymania obrażeń.|Zjedź windą do garażu w starej fabryce.|Obejrzyj samochód w widoku rozstrzelonym.|Rusz Twingo z prędkością światła.|Zobacz, jak Gianluca tańczy na scenie.|Ucieknij potworowi na tyrolce.|Uniknij ataku z nieba w lesie.'
 ],
 'zh-Hans':[
  '多抛了三竿|鱼雷命中|死神的沉寂|深渊无伤|秘密车库|拆解透视|蓝色闪电|詹卢卡的节拍|索道的另一端|林中天袭',
  '钓齐六件物品后，再抛竿三次，坠入深渊。|用炮弹刺客击中死神。|击败死神。|毫发无伤地击败死神。|乘电梯下到旧工厂的车库。|查看汽车的爆炸分解图。|驾驶 Twingo 以光速起步。|观看詹卢卡在舞台上跳舞。|乘滑索逃离怪物。|在森林中躲开来自空中的攻击。'
 ],
 'ko':[
  '세 번 더 던진 대가|어뢰 명중|리퍼의 침묵|심해에서 상처 하나 없이|비밀 차고|부품 하나하나|푸른 섬광|잔루카의 리듬|케이블 저편|숲에 쏟아지는 공격',
  '여섯 가지를 모두 낚은 뒤 낚싯줄을 세 번 더 던져 심연에 떨어지세요.|킬러로 리퍼를 맞히세요.|리퍼를 쓰러뜨리세요.|피해를 입지 않고 리퍼를 쓰러뜨리세요.|엘리베이터를 타고 옛 공장 차고로 내려가세요.|자동차 분해도를 살펴보세요.|트윙고로 빛의 속도로 출발하세요.|무대에서 춤추는 잔루카를 지켜보세요.|집라인을 타고 괴물에게서 도망치세요.|숲에서 하늘로부터 떨어지는 공격을 피하세요.'
 ],
 'ja':[
  '余分な三投|魚雷命中|リーパーの沈黙|無傷の深海|秘密のガレージ|パーツの隅々まで|青い閃光|ジャンルカのリズム|ケーブルの向こう側|森に降る一撃',
  '全6種類を釣り上げた後、さらに3回釣り糸を投げて深淵に落ちる。|キラーをリーパーに命中させる。|リーパーを倒す。|ダメージを受けずにリーパーを倒す。|エレベーターで旧工場のガレージに降りる。|車の分解図を見る。|トゥインゴで光速発進する。|ステージで踊るジャンルカを見る。|ジップラインで怪物から逃げ切る。|森で空からの攻撃をかわす。'
 ]
}

const forestSecrets:Record<string,[string,string]>={
 it:['Tempo sospeso|Il settimo ospite|Un soffio tra i denti',
  'Ferma il tempo sulla scala.|Incontra il visitatore senza volto al settimo foglio.|Sfuggi alle fauci del mostro durante la fuga in auto.'],
 en:['Time suspended|The seventh guest|By a fang',
  'Stop time on the ladder.|Meet the faceless visitor on the seventh page.|Break free of the monster’s jaws during the car chase.'],
 fr:['Le temps suspendu|Le septième invité|À un croc près',
  'Arrête le temps sur l’échelle.|Rencontre le visiteur sans visage à la septième page.|Échappe aux mâchoires du monstre pendant la fuite en voiture.'],
 es:['Tiempo suspendido|El séptimo invitado|Por un colmillo',
  'Detén el tiempo en la escalera.|Encuentra al visitante sin rostro al recoger la séptima hoja.|Escapa de las fauces del monstruo durante la huida en coche.'],
 'pt-BR':['Tempo suspenso|O sétimo convidado|Por um dente',
  'Pare o tempo na escada.|Encontre o visitante sem rosto ao pegar a sétima página.|Escape das mandíbulas do monstro durante a fuga de carro.'],
 ru:['Остановившееся время|Седьмой гость|Между клыками',
  'Останови время на лестнице.|Встреть безликого гостя, подобрав седьмой лист.|Вырвись из пасти чудовища во время погони на машине.'],
 uk:['Завмерлий час|Сьомий гість|Між іклами',
  'Зупини час на драбині.|Зустрінь безликого гостя, підібравши сьомий аркуш.|Вирвися з пащі чудовиська під час погоні на авто.'],
 pl:['Zastygła klepsydra|Siódmy gość|Między kłami',
  'Zatrzymaj czas na drabinie.|Spotkaj gościa bez twarzy po zebraniu siódmej kartki.|Wyrwij się z paszczy potwora podczas ucieczki samochodem.'],
 ar:['زمن معلّق|الضيف السابع|بين الأنياب',
  'أوقف الزمن على السلّم.|قابل الزائر بلا وجه عند جمع الورقة السابعة.|أفلت من بين فكّي الوحش أثناء الهرب بالسيارة.'],
 he:['זמן קפוא|האורח השביעי|בין הניבים',
  'לעצור את הזמן על הסולם.|לפגוש את האורח חסר הפנים עם איסוף הדף השביעי.|להיחלץ ממלתעות המפלצת בזמן הבריחה במכונית.'],
 sw:['Wakati umesimama|Mgeni wa saba|Kati ya meno',
  'Simamisha wakati ukiwa kwenye ngazi.|Kutana na mgeni asiye na uso unapookota karatasi ya saba.|Jinasue kutoka kwenye taya za jitu unapotoroka kwa gari.'],
 ja:['凍りついた砂時計|七人目の客|牙の隙間',
  'はしごの上で時間を止める。|7枚目の紙片を拾い、顔のない訪問者に出会う。|車で逃走中に怪物の牙から逃れる。'],
 ko:['멈춰 버린 시간|일곱 번째 손님|송곳니 사이',
  '사다리에서 시간을 멈추세요.|일곱 번째 종이를 주울 때 얼굴 없는 방문자를 만나세요.|차로 도주하는 중에 괴물의 입에서 빠져나오세요.'],
 'zh-Hans':['凝固的时间|第七位客人|獠牙之间',
  '在梯子上让时间停止。|拾取第七张纸时遇见无脸访客。|驾车逃离时挣脱怪物的巨口。']
}

const encore:Record<string,[string,string]>={
 it:['Un saluto da BoJack','Voltati a Roma e guarda il gesto di BoJack.'],
 en:['Greetings from BoJack','Turn around in Rome to see BoJack’s gesture.'],
 fr:['Un salut de BoJack','Retourne-toi à Rome pour voir le geste de BoJack.'],
 es:['Un saludo de BoJack','Date la vuelta en Roma para ver el gesto de BoJack.'],
 'pt-BR':['Saudações de BoJack','Vire-se em Roma para ver o gesto de BoJack.'],
 ru:['Привет от БоДжека','Обернись в Риме, чтобы увидеть жест БоДжека.'],
 uk:['Вітання від БоДжека','Озирнися в Римі, щоб побачити жест БоДжека.'],
 pl:['Pozdrowienia od BoJacka','Odwróć się w Rzymie i zobacz gest BoJacka.'],
 ar:['تحية من بوجاك','استدر في روما لترى إشارة بوجاك.'],
 he:['ברכה מבוג׳ק','להסתובב ברומא ולראות את תנועת היד של בוג׳ק.'],
 sw:['Salamu kutoka kwa BoJack','Geuka ukiwa Roma ili uone ishara ya BoJack.'],
 ja:['ボージャックのご挨拶','ローマで振り返り、ボージャックの手振りを見る。'],
 ko:['보잭의 인사','로마에서 뒤돌아 보잭의 손짓을 확인하세요.'],
 'zh-Hans':['波杰克的问候','在罗马转过身，看看波杰克的手势。']
}

const cycleTitles=[
 'THE AWAKENING','ECHO OF THE FIRST LIFE','DISTORTED REALITY','FRACTURED MEMORY',
 'INTO THE ABYSS','PARADOX WALKER','THE WORLD COLLAPSES','BEYOND OBLIVION','THE SINGULARITY'
]
const cycleGoals:Record<string,[string,string]>={
 it:['Completa tutti e nove i capitoli in #.','Raggiungi il finale segreto.'],
 en:['Finish all nine chapters in #.','Reach the hidden ending.'],
 fr:['Termine les neuf chapitres en mode #.','Atteins la fin secrète.'],
 es:['Completa los nueve capítulos en #.','Descubre el final secreto.'],
 'pt-BR':['Conclua os nove capítulos em #.','Alcance o final secreto.'],
 ru:['Пройди все девять глав в режиме #.','Открой секретную концовку.'],
 uk:['Пройди всі дев’ять розділів у режимі #.','Відкрий таємну кінцівку.'],
 pl:['Ukończ wszystkie dziewięć rozdziałów w trybie #.','Odkryj ukryte zakończenie.'],
 ar:['أكمل الفصول التسعة كلها في وضع #.','اكتشف النهاية السرية.'],
 he:['להשלים את כל תשעת הפרקים במצב #.','להגיע לסיום הסודי.'],
 sw:['Kamilisha sura zote tisa katika hali ya #.','Fikia mwisho wa siri.'],
 ja:['#ですべての章（全9章）をクリアする。','隠しエンディングに到達する。'],
 ko:['#에서 9개 챕터를 모두 완료하세요.','숨겨진 결말에 도달하세요.'],
 'zh-Hans':['在 # 模式下完成全部九章。','达成隐藏结局。']
}

// The book reveals only encountered opponents. The first seven fields
// identify each encounter by location, followed by the two counters.
const bestiary:Record<string,string>={
 it:'Bosco|Roma|Sala|Controllore|Volo|Teatro|Pesca|Forme|Vittorie|Bestiario NG+|Dietro il guscio|L’ultima forma|Corona d’alloro|Scopri una forma aggiuntiva in NG+.|Sconfiggi un boss nella sua forma definitiva in NG+.|Sconfiggi tutti i boss della campagna nelle loro forme definitive in NG+.|Forma|Vittoria|Campagna',
 en:'Forest|Rome|Screen|Controller|Flight|Theatre|Fishing|Forms|Victories|NG+ bestiary|Inside the shell|The final form|Laurel crown|Discover an extra form in NG+.|Defeat a boss in its final form in NG+.|Defeat every campaign boss in its final form in NG+.|Form|Victory|Campaign',
 fr:'Forêt|Rome|Salle|Contrôleur|Vol|Théâtre|Pêche|Formes|Victoires|Bestiaire NG+|Sous la carapace|La forme ultime|Couronne de laurier|Découvre une forme supplémentaire en NG+.|Bats un boss sous sa forme ultime en NG+.|Bats tous les boss de la campagne sous leur forme ultime en NG+.|Forme|Victoire|Campagne',
 es:'Bosque|Roma|Sala|Controlador|Vuelo|Teatro|Pesca|Formas|Victorias|Bestiario NG+|Bajo el caparazón|La última forma|Corona de laurel|Descubre una forma adicional en NG+.|Derrota a un jefe en su forma definitiva en NG+.|Derrota a todos los jefes de la campaña en sus formas definitivas en NG+.|Forma|Victoria|Campaña',
 'pt-BR':'Floresta|Roma|Sala|Controlador|Voo|Teatro|Pesca|Formas|Vitórias|Bestiário NG+|Sob a carapaça|A forma final|Coroa de louros|Descubra uma forma adicional no NG+.|Derrote um chefe na forma final no NG+.|Derrote todos os chefes da campanha em suas formas finais no NG+.|Forma|Vitória|Campanha',
 ru:'Лес|Рим|Зал|Контролёр|Полёт|Театр|Рыбалка|Формы|Победы|Бестиарий NG+|Под панцирем|Последняя форма|Лавровый венок|Открой дополнительную форму в NG+.|Победи босса в его финальной форме в NG+.|Победи всех боссов кампании в их финальных формах в NG+.|Форма|Победа|Кампания',
 uk:'Ліс|Рим|Зала|Контролер|Політ|Театр|Риболовля|Форми|Перемоги|Бестіарій NG+|Під панциром|Остання форма|Лавровий вінок|Відкрий додаткову форму в NG+.|Перемож боса в його остаточній формі в NG+.|Перемож усіх босів кампанії в їхніх остаточних формах у NG+.|Форма|Перемога|Кампанія',
 pl:'Las|Rzym|Sala|Kontroler|Lot|Teatr|Wędkowanie|Formy|Zwycięstwa|Bestiariusz NG+|Pod pancerzem|Ostateczna forma|Wieniec laurowy|Odkryj dodatkową formę w NG+.|Pokonaj bossa w jego ostatecznej formie w NG+.|Pokonaj wszystkich bossów kampanii w ich ostatecznych formach w NG+.|Forma|Zwycięstwo|Kampania',
 ar:'الغابة|روما|القاعة|المراقب|الطيران|المسرح|الصيد|الأشكال|الانتصارات|سجل الوحوش NG+|تحت الدرع|الشكل النهائي|إكليل الغار|اكتشف شكلاً إضافياً في NG+.|اهزم زعيماً في شكله النهائي في NG+.|اهزم جميع زعماء الحملة في أشكالهم النهائية في NG+.|الشكل|انتصار|الحملة',
 he:'יער|רומא|אולם|בקר|טיסה|תיאטרון|דיג|צורות|ניצחונות|מגדיר מפלצות NG+|מתחת לשריון|הצורה הסופית|זר דפנה|לגלות צורה נוספת במצב NG+.|להביס בוס בצורתו הסופית במצב NG+.|להביס את כל הבוסים של הקמפיין בצורותיהם הסופיות במצב NG+.|צורה|ניצחון|קמפיין',
 sw:'Msitu|Roma|Ukumbi|Mdhibiti|Ndege|Tamthilia|Uvuvi|Maumbo|Ushindi|Kitabu cha viumbe cha NG+|Ndani ya gamba|Umbo la mwisho|Taji la ushindi|Gundua umbo la ziada katika NG+.|Mshinde adui mkuu katika umbo lake la mwisho katika NG+.|Washinde maadui wakuu wote wa kampeni katika maumbo yao ya mwisho katika NG+.|Umbo|Ushindi|Kampeni',
 ja:'森|ローマ|上映室|監視人|飛行|劇場|釣り|形態|撃破|NG+ 魔物図鑑|殻の中|最終形態|月桂冠|NG+で追加形態を発見する。|NG+で最終形態のボスを倒す。|NG+でキャンペーンの全ボスを最終形態で倒す。|形態|撃破|キャンペーン',
 ko:'숲|로마|상영관|관리자|비행|극장|낚시|형태|승리|NG+ 도감|껍질 속|최종 형태|월계관|NG+에서 추가 형태를 발견하세요.|NG+에서 최종 형태의 보스를 처치하세요.|NG+에서 캠페인의 모든 보스를 최종 형태로 처치하세요.|형태|승리|캠페인',
 'zh-Hans':'森林|罗马|影厅|检票员|飞行|剧院|钓鱼|形态|胜利|NG+ 怪物图鉴|甲壳之下|最终形态|月桂冠|在 NG+ 中发现额外形态。|在 NG+ 中击败一个最终形态的首领。|在 NG+ 中击败战役中所有首领的最终形态。|形态|胜利|战役'
}
const stageBosses=['Asterion','Gryps','Umbra','Mantis','Cernunnos','Scorpius','Draco','Abisso']

const numerals='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII'.split(' ')
const devices=['CPU','DDR5 RAM','NVIDIA GPU','Flipper Zero','Flipper One','WiFi Pineapple']

export function awardWords(lang:string){
 const key=lang==='zh'?'zh-Hans':lang==='pt'?'pt-BR':lang
 const code=Object.hasOwn(packs,key)?key:'en'
 const first=book[code]
 const rtl=code==='ar'||code==='he'
 const journal=(rtl?bestiary[code].replaceAll('NG+','\u2068NG+\u2069'):bestiary[code]).split('|')
 function opponent(id:string){
  const [family,index]=id.split(':')
  const label=journal['forest rome cinema usher flight theatre fishing'.split(' ').indexOf(family)]
  if(family==='theatre')return label+' · '+stageBosses[Number(index)]
  return family==='cinema'?label+' '+String(Number(index)+1).padStart(2,'0'):label
 }
 const bosses={opponent,forms:journal[7],wins:journal[8],title:journal[9],form:journal[16],win:journal[17],campaign:journal[18]}
 const [finds,criteria]=discoveries[code].map(row=>row.split('|'))
 const [bonus,objectives]=hiddenRoutes[code].map(row=>row.split('|'))
 const [forest,forestGoals]=forestSecrets[code].map(row=>row.split('|'))
 const [caffeine,diablo,coffeeGoal,protocolGoal]=espresso[code]
 const [labels,chapters,objects,gear,catches,sets,gestures,actions,stage,theatreGoals,skills,pattern,future,upcoming]=packs[code].map(row=>row.split('|'))
 const [mythic,anomaly,unique,theory,secret,futureLabel,partial,all,exportLabel,importLabel,chapter,studio,invalid,merged]=labels
 const [windowLabel,lights,cv,ring,tape,bag,bed,chair,lamp,credits,mirror]=gear
 const targets=['MacBook Pro','Gawfolk','Ableton Push 3','Volt 476P','ADAM Audio','RØDE NT1',
  ring,tape,'VISIONOIR','TryHackMe','Boot.dev',windowLabel,bag,bed,chair,lamp,credits,lights,mirror,cv]
 const fill=(i:number,x:string)=>pattern[i].replace('#',code==='he'||code==='ar'?'\u2068'+x+'\u2069':x)
 // The unit following 1 changes case in the Slavic translations.
 const machOne=code==='ru'?'Разгонись до 1 Маха.':code==='uk'?'Розженися до 1 Маха.':
  code==='pl'?'Osiągnij prędkość 1 macha.':first.goals[10].replace('10','1')
 const names=[...first.names,...chapters,...objects,...catches,...gestures,...stage,...skills,...future,above[code][0],caffeine,diablo,...finds,...bonus,...forest,encore[code][0],...cycleTitles,'ETERNAL RECURRENCE',...journal.slice(10,13)]
 const goals=[
  ...first.goals,pattern[0],...numerals.map(n=>fill(1,n)),...targets.map(v=>fill(2,v)),
  ...devices.map(d=>fill(3,d)),...sets,actions[0],actions[1],fill(4,'64'),...actions.slice(2),pattern[5],pattern[6],
  ...theatreGoals,fill(7,'4'),fill(7,'8'),...pattern.slice(8,14),
  machOne,first.goals[10].replace('10','5'),pattern[14],pattern[15],...upcoming,above[code][1],coffeeGoal,protocolGoal,...criteria,...objectives,...forestGoals,encore[code][1],
  ...cycleTitles.map((_,i)=>{
   const level=i?'NG+'+i:'NG'
   return cycleGoals[code][0].replace('#',code==='he'||code==='ar'?'\u2068'+level+'\u2069':level)
  }),cycleGoals[code][1],...journal.slice(13,16)
 ]
 return {...first,names,goals,bosses,rarity:[...first.rarity,mythic,anomaly,unique],theory,secret,future:futureLabel,
  partial,all,exportLabel,importLabel,chapter,studio,invalid,merged}
}
