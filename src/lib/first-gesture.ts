// Render only the selected locale in the Macintosh. No extra language request.
const gestures:Record<string,string[]>={
 it:['Clicca sul Macintosh per iniziare','Tocca il Macintosh per iniziare','Premi Invio per iniziare','Apri «%» per entrare nella stanza','Trascina per guardarti attorno','Scegli un rombo per esplorare un oggetto','Riavvia','Un altro lancio?'],
 en:['Click the Macintosh to start','Tap the Macintosh to start','Press Enter to start','Open “%” to enter the room','Drag to look around','Select a diamond to explore an object','Restart','One more cast?'],
 fr:['Cliquez sur le Macintosh pour commencer','Touchez le Macintosh pour commencer','Appuyez sur Entrée pour commencer','Ouvrez « % » pour entrer dans la chambre','Faites glisser pour regarder autour de vous','Sélectionnez un losange pour examiner un objet','Redémarrer','Encore un lancer ?'],
 es:['Haz clic en el Macintosh para empezar','Toca el Macintosh para empezar','Pulsa Intro para empezar','Abre «%» para entrar en la habitación','Arrastra para mirar alrededor','Elige un rombo para explorar un objeto','Reiniciar','¿Otro lanzamiento?'],
 'pt-BR':['Clique no Macintosh para começar','Toque no Macintosh para começar','Pressione Enter para começar','Abra “%” para entrar no quarto','Arraste para olhar ao redor','Selecione um losango para explorar um objeto','Reiniciar','Mais um arremesso?'],
 ja:['Macintoshをクリックして開始','Macintoshをタップして開始','Enterキーで開始','「%」を開いて部屋に入る','ドラッグして周りを見回す','ひし形を選んで物を調べる','再起動','もう一度投げる？'],
 'zh-Hans':['点击 Macintosh 开始','轻触 Macintosh 开始','按回车键开始','打开“%”进入房间','拖动查看周围','选择菱形标记探索物品','重新启动','再抛一次竿？'],
 ko:['Macintosh를 클릭하여 시작','Macintosh를 탭하여 시작','Enter 키로 시작','‘%’을 열어 방으로 들어가세요','드래그하여 둘러보세요','마름모를 선택하여 물건을 살펴보세요','재시동','한 번 더 던질까요?'],
 ar:['انقر على Macintosh للبدء','المس Macintosh للبدء','اضغط على Enter للبدء','افتح «%» لدخول الغرفة','اسحب للنظر حولك','اختر علامة المعين لاستكشاف غرض','إعادة التشغيل','رمية أخرى؟'],
 he:['לחצו על Macintosh כדי להתחיל','געו ב־Macintosh כדי להתחיל','הקישו Enter כדי להתחיל','פתחו את ״%״ כדי להיכנס לחדר','גררו כדי להביט סביבכם','בחרו במעוין כדי לבחון חפץ','הפעלה מחדש','עוד הטלה?'],
 pl:['Kliknij Macintosha, aby zacząć','Dotknij Macintosha, aby zacząć','Naciśnij Enter, aby zacząć','Otwórz „%”, aby wejść do pokoju','Przeciągnij, aby się rozejrzeć','Wybierz romb, aby obejrzeć przedmiot','Uruchom ponownie','Jeszcze jeden rzut?'],
 ru:['Щёлкните по Macintosh, чтобы начать','Коснитесь Macintosh, чтобы начать','Нажмите Enter, чтобы начать','Откройте «%», чтобы войти в комнату','Проведите по экрану, чтобы осмотреться','Выберите ромб, чтобы изучить предмет','Перезагрузить','Ещё один заброс?'],
 uk:['Клацніть Macintosh, щоб почати','Торкніться Macintosh, щоб почати','Натисніть Enter, щоб почати','Відкрийте «%», щоб увійти в кімнату','Проведіть по екрану, щоб озирнутися','Виберіть ромб, щоб оглянути предмет','Перезапустити','Ще один закид?'],
 sw:['Bofya Macintosh ili kuanza','Gusa Macintosh ili kuanza','Bonyeza Enter ili kuanza','Fungua “%” ili kuingia chumbani','Buruta ili kutazama huku na kule','Chagua alama ya almasi ili kuchunguza kitu','Anzisha upya','Utavua tena?']
}
export const firstGesture=(lang:string)=>gestures[lang]??gestures.en
