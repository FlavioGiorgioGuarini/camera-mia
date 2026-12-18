const cues:Record<string,[string,string,string,string,string,string,string]>={
 it:['Sente il tuo battito','Onda d’urto','Radici','Crolla il tetto!','Schiva','Liberati','L’ultimo foglio sul parabrezza'],
 en:['It hears your heartbeat','Shock wave','Roots','Roof collapsing!','Dodge','Break free','Last page on the windshield'],
 es:['Oye tus latidos','Onda de choque','Raíces','¡Cae el techo!','Esquiva','Libérate','Última hoja en el parabrisas'],
 fr:['Il entend ton cœur','Onde de choc','Racines','Le toit s’effondre !','Esquive','Libère-toi','Dernière page sur le pare-brise'],
 ja:['鼓動を聞かれた','衝撃波','根','屋根が崩れる！','避けろ','振りほどけ','フロントガラスに最後のページ'],
 uk:['Чує твоє серце','Ударна хвиля','Коріння','Дах падає!','Ухились','Вирвись','Останній аркуш на лобовому склі'],
 ru:['Слышит твоё сердце','Ударная волна','Корни','Крыша падает!','Увернись','Вырвись','Последний лист на лобовом стекле'],
 pl:['Słyszy twoje serce','Fala uderzeniowa','Korzenie','Dach się wali!','Unik','Uwolnij się','Ostatnia kartka na szybie'],
 'pt-BR':['Ouve seu coração','Onda de choque','Raízes','O teto vai cair!','Desvie','Solte-se','Última página no para-brisa'],
 ar:['يسمع نبضك','موجة صادمة','جذور','السقف ينهار!','تفادَ','تحرّر','الصفحة الأخيرة على الزجاج الأمامي'],
 he:['שומע את הדופק שלך','גל הדף','שורשים','הגג קורס!','להתחמק','להשתחרר','הדף האחרון על השמשה'],
 'zh-Hans':['它听见了心跳','冲击波','树根','屋顶要塌了！','闪避','挣脱','最后一页落在挡风玻璃上'],
 ko:['심장 소리를 듣는다','충격파','뿌리','지붕이 무너진다!','피하기','벗어나기','앞유리에 붙은 마지막 페이지'],
 sw:['Anasikia mapigo yako','Wimbi la mshtuko','Mizizi','Paa linaanguka!','Kwepa','Jinasue','Ukurasa wa mwisho kwenye kioo cha gari']
}
export const forestSignals=(lang:string)=>cues[lang]??cues.en
