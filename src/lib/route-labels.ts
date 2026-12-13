const captions:Record<string,string>={
 it:'Esplora in 3D|Vai al balcone|Prova a pescare|Gira|Visualizza CV|Sponsorizzate il mio percorso|Proposta indipendente. Nessuna sponsorizzazione attiva.|Il mio percorso|Trascina per ruotare|Profilo',
 en:'Explore in 3D|Step onto the balcony|Go fishing|Turn|View CV|Sponsor my learning|Independent proposal. No current sponsorship.|My journey|Drag to rotate|Profile',
 fr:'Explorer en 3D|Aller au balcon|Pêcher|Tourner|Lire le CV|Parrainez ma formation|Proposition indépendante sans partenariat actuel.|Mon parcours|Glisser pour tourner|Profil',
 es:'Explorar en 3D|Salir al balcón|Pescar|Girar|Ver CV|Patrocina mi formación|Propuesta independiente sin patrocinio actual.|Mi trayectoria|Arrastra para girar|Perfil',
 'pt-BR':'Explorar em 3D|Sair na varanda|Pescar|Girar|Ver currículo|Patrocine meus estudos|Proposta independente sem patrocínio atual.|Minha trajetória|Arraste para girar|Perfil',
 ar:'استكشف بالأبعاد الثلاثة|اخرج إلى الشرفة|ابدأ الصيد|تدوير|السيرة الذاتية|ادعموا تعلّمي|مقترح مستقل، لا توجد رعاية حالية.|مسيرتي|اسحب للتدوير|الملف',
 he:'תצוגת תלת־ממד|למרפסת|לדוג|סיבוב|קורות חיים|תמכו בלימודים שלי|הצעה עצמאית ללא חסות קיימת.|הדרך שלי|גרירה לסיבוב|פרופיל',
 ja:'3Dで見る|バルコニーへ|釣りをする|回す|履歴書|学習のスポンサー募集|独立した提案です。現在スポンサー契約はありません。|これまでの歩み|ドラッグで回転|プロフィール',
 ko:'3D 보기|발코니로 이동|낚시하기|회전|이력서|학습을 후원해 주세요|독립적인 제안이며 현재 후원 관계는 없습니다.|나의 여정|드래그하여 회전|프로필',
 'zh-Hans':'三维展示|前往阳台|钓鱼|旋转|简历|赞助我的学习|个人提案，目前无赞助关系。|我的经历|拖动旋转|个人资料',
 uk:'Оглянути в 3D|На балкон|Риболовля|Повернути|Резюме|Підтримайте моє навчання|Незалежна пропозиція. Поточного спонсорства немає.|Мій шлях|Потягніть, щоб обернути|Профіль',
 ru:'Открыть в 3D|На балкон|Рыбалка|Повернуть|Резюме|Поддержите моё обучение|Независимое предложение. Спонсоров пока нет.|Мой путь|Тяните для вращения|Профиль',
 pl:'Zobacz w 3D|Wyjdź na balkon|Wędkuj|Obróć|Czytaj CV|Wesprzyj moją naukę|Niezależna propozycja bez aktywnego sponsoringu.|Moja droga|Przeciągnij, aby obrócić|Profil',
 sw:'Tazama katika 3D|Nenda roshani|Vua samaki|Geuza|Soma wasifu|Dhamini masomo yangu|Pendekezo huru bila udhamini wa sasa.|Safari yangu|Buruta kuzungusha|Wasifu'
}
export function routeLabels(lang:string){
 const [explore,balcony,fish,turn,cv,sponsor,notice,journey,drag,profile]=(captions[lang]||captions.en).split('|')
 return {explore,balcony,fish,turn,cv,sponsor,notice,journey,drag,profile}
}
