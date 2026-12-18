// Inspect, expand, assemble, all, transparent shell, spin, reset, magnification,
// hint, disclosure, then six keyboard layers in assembly order.
const copy:Record<string,string>={
 it:'Esplora in 3D|Scomponi|Riassembla|Tutte le parti|Trasparenza|Ruota|Ripristina|Zoom|Trascina per ruotare. Tocca i comandi per provarli.|Ricostruzione illustrativa degli interni.|Fondo e piedini|Piastra|Circuito stampato|Interruttori|Copritasti|Display e manopola',
 en:'Explore in 3D|Explode|Reassemble|All parts|Transparency|Spin|Reset|Zoom|Drag to rotate. Tap the controls to try them.|Internal parts are illustrative.|Base and feet|Plate|Circuit board|Switches|Keycaps|Display and dial',
 fr:'Explorer en 3D|Vue éclatée|Réassembler|Toutes les pièces|Transparence|Rotation|Réinitialiser|Zoom|Faites glisser pour pivoter. Touchez les commandes pour les essayer.|Les pièces internes sont une illustration.|Base et patins|Plaque|Circuit imprimé|Interrupteurs|Touches|Écran et molette',
 es:'Explorar en 3D|Desmontar|Montar|Todas las piezas|Transparencia|Girar|Restablecer|Zoom|Arrastra para girar. Toca los controles para probarlos.|El interior es una recreación ilustrativa.|Base y patas|Placa|Circuito impreso|Interruptores|Teclas|Pantalla y dial',
 ja:'3Dで見る|分解|組み立て|すべての部品|半透明|回転|リセット|拡大|ドラッグで回転し、各ボタンをタップして試せます。|内部構造はイメージです。|底面と脚|プレート|プリント基板|スイッチ|キーキャップ|画面とダイヤル',
 uk:'Огляд у 3D|Розібрати|Зібрати|Усі деталі|Прозорість|Обертати|Скинути|Масштаб|Перетягніть, щоб обернути. Торкніться елементів керування, щоб їх випробувати.|Внутрішня будова умовна.|Основа та ніжки|Пластина|Друкована плата|Перемикачі|Ковпачки клавіш|Екран і регулятор',
 ru:'Обзор в 3D|Разобрать|Собрать|Все детали|Прозрачность|Вращать|Сбросить|Масштаб|Перетащите для вращения. Коснитесь элементов управления, чтобы проверить их.|Внутреннее устройство показано условно.|Основание и ножки|Пластина|Печатная плата|Переключатели|Колпачки клавиш|Экран и регулятор',
 pl:'Obejrzyj w 3D|Rozłóż|Złóż|Wszystkie części|Przezroczystość|Obróć|Resetuj|Powiększenie|Przeciągnij, aby obrócić. Dotknij przycisków, aby je wypróbować.|Wnętrze ma charakter poglądowy.|Spód i nóżki|Płyta|Płytka drukowana|Przełączniki|Nasadki klawiszy|Ekran i pokrętło',
 'pt-BR':'Explorar em 3D|Desmontar|Remontar|Todas as peças|Transparência|Girar|Restaurar|Zoom|Arraste para girar. Toque nos controles para testá-los.|A estrutura interna é ilustrativa.|Base e pés|Placa|Circuito impresso|Interruptores|Capas das teclas|Tela e botão giratório',
 ar:'استكشاف ثلاثي الأبعاد|تفكيك|إعادة التجميع|جميع الأجزاء|الشفافية|تدوير|إعادة ضبط|تكبير|اسحب للتدوير واضغط على عناصر التحكم لتجربتها.|الأجزاء الداخلية مرسومة للتوضيح.|القاعدة والأقدام|اللوح|لوحة الدوائر|المفاتيح الميكانيكية|أغطية المفاتيح|الشاشة والقرص',
 he:'תצוגה בתלת־ממד|פירוק|הרכבה מחדש|כל החלקים|שקיפות|סיבוב|איפוס|הגדלה|גררו כדי לסובב. לחצו על הפקדים כדי לנסות אותם.|המבנה הפנימי להמחשה בלבד.|בסיס ורגליות|לוחית|מעגל מודפס|מתגים|כיסויי מקשים|צג וחוגה',
 'zh-Hans':'三维查看|拆解|重新组装|全部零件|透明显示|旋转|重置|缩放|拖动可旋转，轻触控件即可试用。|内部结构仅供示意。|底座与脚垫|定位板|电路板|机械轴|键帽|屏幕与旋钮',
 ko:'3D로 보기|분해|다시 조립|모든 부품|투명 보기|회전|초기화|확대|드래그하여 회전하고 버튼을 눌러 보세요.|내부 구조는 설명을 위한 예시입니다.|바닥판과 받침|보강판|회로 기판|스위치|키캡|화면과 다이얼',
 sw:'Chunguza kwa 3D|Tenganisha|Unganisha tena|Sehemu zote|Uwazi|Zungusha|Weka upya|Kuza|Buruta ili kuzungusha. Gusa vidhibiti ili kuvijaribu.|Sehemu za ndani ni za kuonyesha tu.|Msingi na miguu|Bamba|Bodi ya saketi|Swichi|Vifuniko vya vitufe|Skrini na kifundo'
}
export const partsLabels=(lang:string)=>(copy[lang]??copy.en).split('|')
