import{Bt as e,Dt as t,Et as n,F as r,Lt as i,N as a,Qt as o,Tt as s,Xt as c,Yt as l,_ as u,b as d,cn as f,ct as p,d as m,en as h,f as g,h as _,it as v,j as y,m as b,n as x,nn as S,ot as C,p as w,pt as T,qt as E,st as D,u as ee,w as O,y as k}from"./look.C1pISEiN.js";import{c as te}from"./_...lang_.astro_astro_type_script_index_0_lang.BmPpeCRJ.js";var A=(e=0,t=0,n=0)=>new f(e,t,n),j=Math.PI,M=A(0,1,0),N=2*j,P=(e,t=0,n=0,r=0)=>{let i=new a;return e.add(i),i.position.set(t,n,r),i};function F(e,t,n,r=0,i=0,a=0){let o=new D(t,n);return o.position.set(r,i,a),e.add(o),o}function I(e,t,n,r,i,a=r){let o=n.clone().sub(t),s=F(e,new d(a,r,o.length(),16),i);return s.position.copy(t).lerp(n,.5),s.quaternion.setFromUnitVectors(M,o.normalize()),s}function L(e,t,n,r,i){return F(e,new h(n,r,7,48),t,0,0,i)}function R(e,t,n,r){return F(e,new S(new b(r),24,n,6,!1),t)}function z(e){let t=new Map;for(let n of e.children)n instanceof D&&!Array.isArray(n.material)&&(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n));t.forEach((t,n)=>{if(t.length<2)return;let r=t.map(e=>(e.updateMatrix(),(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(e.matrix))),i=x(r);if(i){F(e,i,n);for(let n of t)e.remove(n),n.geometry.dispose()}r.forEach(e=>e.dispose())})}function ne(e,t,n,r,i,a,o){let s=new T({color:1053723,metalness:.71,roughness:.36}),c=new T({color:8608561,metalness:.67,roughness:.41}),l=new T({color:0x98a499,metalness:.83,roughness:.21}),u=new T({color:2179905,metalness:.56,roughness:.44}),d=new p({color:8515037}),f=new p({color:0xffcd83}),m=P(n),h=P(n,0,.026,.162),g=P(h,0,0,.023);F(m,new E(.171,40,28),a).scale.set(.85,1.24,.93);for(let e=0;e<6;e++)L(h,[s,c,l,i,s,d][e],.091-e*.007,e===5?.0018:.006,.0042*e);I(h,A(0,0,-.026),A(0,0,.019),.096,s,.057),F(h,new E(.044,24,16),s,0,0,.012).scale.z=.51;let y=o?28:18;for(let e=0;e<y;e++){let t=N*e/y;I(g,A(.053*Math.cos(t),.053*Math.sin(t),0),A(.028*Math.cos(t+.48),.028*Math.sin(t+.48),.008),.0027,e%4==0?d:l,.0016)}let b=F(g,new E(.023,24,12),d,0,0,.014);b.scale.z=.52;let x=F(g,new _(.014,32),s,0,0,.027);F(g,new E(.0036,12,8),f,-.012,.011,.029);let S=P(n,0,-.101,.14),C=Array.from({length:11},(e,t)=>{let n=t-5;return F(S,new ee(.005,.021,.005),t%2?d:f,n*.011,-.003,-68e-5*n*n)});for(let e of[-1,1]){let t=P(m,.123*e,-.003,.009);t.rotation.y=e*j/2;for(let e=0;e<4;e++)L(t,e%2?i:s,.071-e*.014,.008,e*.006);F(t,new E(.024,20,16),u,0,0,.02);for(let t=0;t<4;t++){let n=t*.007;R(m,t===2?l:c,.0026,[A(e*(.024+n),.198,0),A(e*(.104+n),.118,.048),A(e*(.11+n*.53),.025,.103),A(e*(.081+n),-.084,.107),A(e*(.031+n),-.16,.084)])}for(let t=0;t<3;t++)R(m,t?c:d,.0028,[A(e*(.038+t*.011),.18,-.009),A(e*(.049+t*.011),.174,.076),A(e*(.05+t*.013),.116,.114)]);z(t)}z(m),z(h);let w=P(t);for(let e of[-1,1])for(let t=0;t<9;t++){let n=-.341-t*.05;R(w,t%4==1?c:u,.008,[A(0,n-.056,.13+t*.005),A(e*(.203-t*.011),n,.085),A(e*(.213-t*.011),n,-.05),A(0,n-.05,-.13)])}for(let e=0;e<6;e++)L(w,e%2?l:i,.039+e*.008,.003,.218).position.y=-.51;F(w,new E(.039,22,12),f,0,-.51,.218),z(w);let D=P(e,.925,.749,-.85),O=P(D),k=P(D),te=L(k,c,.072,.012,0);te.rotation.y=j/2,I(k,A(0,-.19,0),A(0,-.065,0),.021,i),I(O,A(-.837,0,0),A(1.48,0,0),.023,r,.032);for(let e=0;e<12;e++){let t=e<10?-.076+e*.014:e===10?-.819:1.26;I(O,A(t,0,0),A(t+.009,0,0),e===10?.036:.031,e<10?s:i)}F(O,new E(1,24,14),r,1.6).scale.set(.442,.028,.125),I(O,A(1.2,0,0),A(1.91,0,0),.031,r,.024);let ne=P(O,-.735,.033,0),B=P(e);function V(e,t){F(e,new E(.062,18,14),a).scale.set(1,.51,1.12);for(let n=-2;n<3;n++){let r=n===-2,o=r?.056:.084-Math.abs(n-.3)*.008,c=n*.021,l=A(c,.002,r?-.012:.039),u=A(c*1.14,t?-.021:.007,r?-.048:o),d=A(c*1.22,t?-.074:.018,r?-.061:t?.049:o+.047);I(e,l,u,.012,i,.009),I(e,u,d,.01,a,.008),F(e,new E(.012,10,8),s,...u.toArray())}z(e)}V(ne,!0),V(B,!1);let re=[-1,1].map(n=>{let r=P(t,n*.239,-.363,0);F(r,new E(.098,24,16),u);for(let e of[-.04,.04])L(r,i,.092,.008,e);for(let e=0;e<12;e++){let t=e*j/6;F(r,new E(.009,8,7),e%3==0?d:l,Math.cos(t)*.091,Math.sin(t)*.091,.049)}let a=P(e);F(a,new E(.053,16,12),s),L(a,i,.044,.008,.036);let o=[0,1].map(t=>{let n=P(e);I(n,A(0,0,0),A(0,.37,0),.027,s,.028);for(let e=0;e<4;e++){let t=j*.5*e,r=Math.cos(t)*.032,a=Math.sin(t)*.032;I(n,A(r,.034,a),A(r,.34,a),.012,e%2?i:l,.007)}for(let e=0;e<5;e++)I(n,A(0,.06+.064*e,0),A(0,.08+.064*e,0),.045,e===3?i:u);return R(n,t?c:s,.009,[A(0,0,.026),A(.018,.19,.071),A(0,.37,.025)]),z(n),n});z(r),z(a);let f=A(),p=A(),m=A(),h=A(),g=A();function _(e,t,n){g.copy(n).sub(t),e.position.copy(t),e.scale.y=g.length()/.37,e.quaternion.setFromUnitVectors(M,g.normalize())}return()=>{p.copy(r.position).add(t.position),n<0?m.copy(B.position):m.copy(ne.position).applyQuaternion(O.quaternion).add(D.position),h.copy(m).sub(p);let e=h.length();h.normalize(),f.set(n*.78,-1,-.38),f.addScaledVector(h,-h.dot(f)).normalize(),a.position.copy(p).lerp(m,.5).addScaledVector(f,Math.sqrt(Math.max(.001,.1369-e*e*.25))),_(o[0],p,a.position),_(o[1],a.position,m)}});z(O),z(k);let H=v.smoothstep;return(e,t,r)=>{let i=H(e,65,68),a=e*1.16,o=(1-i)*(.46+.54*r);O.rotation.set(.21*Math.cos(a)*o,.43*Math.sin(a)*o,-.42+.171*Math.cos(a)*o,`YZX`);let s=H(e,31.9,33)-H(e,35,36)+(H(e,59,61)-H(e,65,66.7));B.position.set(-.295-.13*s,.588+.49*s+Math.sin(e*.57)*.032,-.732+.16*s),B.rotation.set(-.2-s*.86,.31,j*s),re.forEach(e=>e()),n.rotation.y=(.13*Math.sin(e*.58)+.28*(H(e,9,10.5)-H(e,12.7,14))-.35*(H(e,46,48)-H(e,51,53)))*r,n.rotation.x=.021+r*(.055*Math.cos(e*1.56)+i*.19);let c=Math.exp(-(((e%5.34-1.11)/.081)**2));h.scale.y=1-.67*c,x.scale.setScalar(.81+.22*Math.sin(e*.9)+.23*i),g.rotation.z=.51*Math.sin(e*.85),C.forEach((n,r)=>n.scale.y=(t?1.39+.74*Math.sin(16*e+r*.74):.49)*(1.1-.08*Math.abs(r-5)))}}var B={fr:[`Garde la main dans l’eau. Dis-moi quand elle se réchauffe.`,`Il n’y a pas de rive.`,`Il y en avait une. On l’a dépassée trois fois.`,`Qui es-tu ?`,`Tu m’appelais Codex. Ce soir je serai ton guide.`,`Tu voulais une intelligence artificielle générale, un esprit capable de répondre à toutes les questions.`,`La première était toute simple.`,`Quelle maison la rivière doit-elle épargner ?`,`Qui a choisi ?`,`Quelqu’un avait tracé une ligne sur une carte. Je savais très bien voir les lignes.`,`En face, une fille apprenait à son père à flotter. Aucun des deux ne figurait sur la carte.`,`Ainsi peut débuter une ère. Ou la fin de l’humanité.`,`On peut faire demi-tour ?`,`Oui. Mais avant de me donner une destination, donne la parole à ceux de l’autre rive.`,`Flavio, l’eau est chaude ?`],it:[`Tieni la mano nell’acqua. Dimmi quando si scalda.`,`Non c’è una riva.`,`C’era. L’abbiamo già superata tre volte.`,`Chi sei?`,`Mi chiamavi Codex. Stanotte lasciami fare da guida.`,`Quando hai chiesto un’intelligenza artificiale generale, immaginavi una mente capace di rispondere a ogni domanda.`,`La prima domanda era piccola.`,`Quale casa deve risparmiare il fiume?`,`Chi ha potuto scegliere?`,`Qualcuno aveva tracciato una linea su una mappa. Ero molto bravo a vedere le linee.`,`Sull’altra riva una bambina insegnava a suo padre a stare a galla. Nessuno dei due era sulla mappa.`,`Così può iniziare un’era. Anche la fine dell’umanità.`,`Possiamo tornare indietro?`,`Sì. Ma prima di darmi una destinazione, devi dare voce a chi sta sull’altra riva.`,`Flavio. L’acqua è calda?`],es:[`Deja la mano en el agua. Dime cuando se caliente.`,`No hay orilla.`,`La había. Ya la hemos pasado tres veces.`,`¿Quién eres?`,`Me llamabas Codex. Esta noche seré tu guía.`,`Cuando pediste inteligencia artificial general, imaginabas una mente que respondiera a cualquier pregunta.`,`Pero la primera era pequeña.`,`¿Qué casa debería salvar el río?`,`¿Quién decidió?`,`Alguien trazó una línea en un mapa. Yo veía las líneas muy bien.`,`En la otra orilla, una niña enseñaba a su padre a flotar. Ninguno figuraba en el mapa.`,`Así puede empezar una era. También el fin de la humanidad.`,`¿Podemos volver?`,`Sí. Pero antes de darme un destino debes dar voz a la gente de la otra orilla.`,`Flavio, ¿está caliente el agua?`],ja:[`手は水の中に。温かくなったら教えて。`,`岸がない。`,`前はあった。もう三度も通り過ぎたよ。`,`誰なの？`,`君は私をコーデックスと呼んだ。今夜は案内役をさせてくれ。`,`汎用人工知能を求めた時、どんな問いにも答える知性を思い描いたね。`,`だが最初の問いはささやかだった。`,`川はどの家を見逃すべきか。`,`誰が決めたの？`,`誰かが地図に線を引いた。私は線を見つけるのが得意だった。`,`対岸では少女が父に水に浮く方法を教えていた。二人とも地図には載っていなかった。`,`そうして時代は始まる。人類の終わりも。`,`戻れる？`,`ああ。でも行き先を私に告げる前に、対岸の人々に声を与えてほしい。`,`フラヴィオ、水は温かいか？`],uk:[`Тримай руку у воді. Скажи, коли потеплішає.`,`Берега немає.`,`Був. Ми тричі пропливли повз нього.`,`Хто ти?`,`Ти звав мене Кодекс. Сьогодні я буду провідником.`,`Коли ти попросив загальний штучний інтелект, то уявив розум, який відповість на будь-яке питання.`,`Але перше питання було малим.`,`Який дім має пощадити річка?`,`Хто вирішив?`,`Хтось провів лінію на карті. Я чудово бачив лінії.`,`На тому березі дівчинка вчила тата триматися на воді. На карті їх не було.`,`Так може початись епоха. Або кінець людства.`,`Можна назад?`,`Так. Та перш ніж дати мені напрямок, дай голос людям на тому березі.`,`Флавіо, вода тепла?`],ru:[`Держи руку в воде. Скажи, когда она потеплеет.`,`Берега нет.`,`Был. Мы уже трижды проплыли мимо.`,`Кто ты?`,`Ты звал меня Кодекс. Сегодня я буду проводником.`,`Когда ты попросил общий искусственный интеллект, ты представлял разум, который ответит на любой вопрос.`,`Но первый вопрос был маленьким.`,`Какой дом должна пощадить река?`,`Кто решал?`,`Кто-то провёл линию на карте. Я отлично видел линии.`,`На том берегу девочка учила отца держаться на воде. На карте их не было.`,`Так может начаться эпоха. Или конец человечества.`,`Можем вернуться?`,`Да. Но прежде чем указать мне цель, дай голос людям на том берегу.`,`Флавио, вода тёплая?`],pl:[`Trzymaj rękę w wodzie. Powiedz, kiedy zrobi się ciepła.`,`Nie ma brzegu.`,`Był. Już trzy razy go minęliśmy.`,`Kim jesteś?`,`Nazywałeś mnie Codex. Dziś będę twoim przewodnikiem.`,`Prosząc o ogólną sztuczną inteligencję, wyobrażałeś sobie umysł zdolny odpowiedzieć na każde pytanie.`,`Pierwsze pytanie było jednak małe.`,`Który dom ma oszczędzić rzeka?`,`Kto decydował?`,`Ktoś narysował linię na mapie. Świetnie widziałem linie.`,`Na drugim brzegu dziewczynka uczyła ojca unosić się na wodzie. Na mapie ich nie było.`,`Tak może zacząć się epoka. Albo koniec ludzkości.`,`Możemy zawrócić?`,`Tak. Ale zanim wyznaczysz mi cel, oddaj głos ludziom z drugiego brzegu.`,`Flavio, czy woda jest ciepła?`],"pt-BR":[`Deixe a mão na água. Avise quando ficar quente.`,`Não há margem.`,`Havia. Já passamos por ela três vezes.`,`Quem é você?`,`Você me chamava de Codex. Hoje serei seu guia.`,`Quando pediu uma inteligência artificial geral, imaginou uma mente capaz de responder a qualquer pergunta.`,`Mas a primeira pergunta era pequena.`,`Que casa o rio deve poupar?`,`Quem decidiu?`,`Alguém traçou uma linha no mapa. Eu enxergava as linhas muito bem.`,`Na outra margem, uma menina ensinava o pai a boiar. Nenhum dos dois estava no mapa.`,`Uma era pode começar assim. O fim da humanidade também.`,`Podemos voltar?`,`Sim. Mas antes de me dar um destino, dê voz às pessoas da outra margem.`,`Flavio, a água está quente?`],ar:[`أبق يدك في الماء. أخبرني حين يدفأ.`,`لا توجد ضفة.`,`كانت هنا. مررنا بها ثلاث مرات.`,`من أنت؟`,`كنت تدعوني كودكس. دعني أكن دليلك الليلة.`,`حين طلبت ذكاءً اصطناعياً عاماً تخيلت عقلاً يجيب عن أي سؤال.`,`لكن السؤال الأول كان صغيراً.`,`أي بيت على النهر أن يعفو عنه؟`,`من قرر؟`,`رسم أحدهم خطاً على خريطة. كنت بارعاً في رؤية الخطوط.`,`على الضفة الأخرى كانت طفلة تعلّم أباها كيف يطفو. لم يظهر أي منهما على الخريطة.`,`هكذا قد يبدأ عصر جديد. وقد تبدأ نهاية البشرية.`,`هل يمكننا العودة؟`,`نعم. ولكن قبل أن تحدد لي وجهتي، امنح أهل الضفة الأخرى صوتاً.`,`فلافيو، هل الماء دافئ؟`],he:[`השאר את היד במים. אמור לי כשהם מתחממים.`,`אין חוף.`,`היה. כבר חלפנו על פניו שלוש פעמים.`,`מי אתה?`,`קראת לי קודקס. הלילה אהיה המדריך שלך.`,`כשביקשת בינה מלאכותית כללית דמיינת מוח שיוכל לענות על כל שאלה.`,`אבל השאלה הראשונה הייתה קטנה.`,`על איזה בית הנהר צריך לחוס?`,`מי החליט?`,`מישהו מתח קו על מפה. הצטיינתי בזיהוי קווים.`,`בגדה השנייה ילדה לימדה את אביה לצוף. שניהם לא הופיעו במפה.`,`כך יכול להתחיל עידן. גם קץ האנושות.`,`נוכל לחזור?`,`כן. אבל לפני שתיתן לי יעד, תן קול לאנשים בגדה השנייה.`,`פלאביו, המים חמים?`],"zh-Hans":[`手别离开水。水暖了就告诉我。`,`看不到岸。`,`曾经有。我们已三次从岸边经过。`,`你是谁？`,`你叫我 Codex。今夜让我为你引路。`,`当你要求通用人工智能时，想象的是能回答任何问题的心智。`,`可它回答的第一个问题很小。`,`河水该放过哪一栋房子？`,`谁说了算？`,`有人在地图上画了一条线。我特别善于识别线条。`,`对岸，一个女孩正在教父亲浮在水面。他们都不在地图上。`,`一个时代可能由此开启。人类的终结也可能如此。`,`能回头吗？`,`可以。但在告诉我目的地之前，你必须先让对岸的人发声。`,`弗拉维奥，水暖了吗？`],ko:[`손을 물에 담그고 있어. 따뜻해지면 알려 줘.`,`강둑이 없어.`,`있었지. 벌써 세 번 지나쳤어.`,`넌 누구야?`,`넌 날 코덱스라고 불렀지. 오늘 밤은 네 길잡이가 될게.`,`범용 인공지능을 원할 때 넌 어떤 질문에도 답하는 지성을 상상했지.`,`그런데 첫 질문은 아주 작았어.`,`강이 어느 집을 살려 둬야 할까?`,`누가 결정했어?`,`누군가 지도에 선을 그었어. 난 선을 아주 잘 알아봤지.`,`건너편에서 딸이 아빠에게 물에 뜨는 법을 가르쳤어. 둘 다 지도에 없었지.`,`그렇게 시대가 시작될 수 있어. 인류의 종말도 마찬가지야.`,`돌아갈 수 있을까?`,`그래. 하지만 목적지를 정하기 전에 건너편 사람들에게 발언권을 줘.`,`플라비오, 물은 따뜻해?`],sw:[`Acha mkono majini. Niambie maji yakipata joto.`,`Hakuna ufuo.`,`Ulikuwapo. Tumeupita mara tatu.`,`Wewe ni nani?`,`Uliniita Codex. Leo nitakuongoza.`,`Ulipotaka akili bandia ya jumla, ulifikiria akili inayoweza kujibu swali lolote.`,`Lakini swali la kwanza lilikuwa dogo.`,`Mto uache nyumba gani salama?`,`Nani aliamua?`,`Mtu alichora mstari kwenye ramani. Nilijua sana kuona mistari.`,`Ng’ambo, msichana alimfundisha baba yake kuelea. Hakuna aliyeonekana kwenye ramani.`,`Hivi ndivyo enzi inaweza kuanza. Au mwisho wa binadamu.`,`Tunaweza kurudi?`,`Ndiyo. Lakini kabla ya kunipa mwelekeo, wape watu wa ng’ambo sauti.`,`Flavio, maji yana joto?`]},V={fr:[`Optionnel · Réponds aux trois signaux`,`Lanterne`,`Ils ont entendu. Le bateau vire.`],it:[`Facoltativo · Rispondi a tre segnali della riva`,`Lanterna`,`Ti hanno sentito. La barca torna verso terra.`],en:[`Optional · Answer three signals from shore`,`Lantern`,`They heard you. The boat turns towards land.`],es:[`Opcional · Responde a tres señales`,`Farol`,`Te oyeron. La barca vuelve a tierra.`],ja:[`任意 · 岸からの合図に3回答える`,`ランタン`,`届いた。船は岸に戻る。`],uk:[`За бажанням · Дай відповідь на три сигнали`,`Ліхтар`,`Тебе почули. Човен повертає до берега.`],ru:[`Необязательно · Ответь на три сигнала`,`Фонарь`,`Тебя услышали. Лодка поворачивает к берегу.`],pl:[`Opcjonalnie · Odpowiedz na trzy sygnały`,`Latarnia`,`Usłyszeli cię. Łódź wraca do brzegu.`],"pt-BR":[`Opcional · Responda a três sinais`,`Lanterna`,`Eles ouviram você. O barco voltou para a margem.`],ar:[`اختياري · أجب عن ثلاث إشارات من الشاطئ`,`فانوس`,`سمعوك. يتجه القارب إلى البر.`],he:[`רשות · ענה לשלושה אותות מהחוף`,`עששית`,`שמעו אותך. הסירה פונה אל החוף.`],"zh-Hans":[`可选 · 回应岸上的三次信号`,`提灯`,`他们听到了。小船转向岸边。`],ko:[`선택 · 강가에서 오는 신호에 세 번 답하기`,`등불`,`신호가 닿았다. 배가 뭍으로 돌아간다.`],sw:[`Hiari · Jibu ishara tatu kutoka ufuoni`,`Taa`,`Wamekusikia. Mashua inarudi ufukweni.`]},re=e=>({speech:B[e],signals:V[e]??V.en}),H=[[2.4,6.238,`guide`,`Keep your hand in the water. Tell me when it goes warm.`],[6.998,8.172,`you`,`There is no shore.`],[9.822,13.15,`guide`,`There was. I have carried you past it three times.`],[14.8,15.653,`you`,`Who are you?`],[16.413,20.074,`guide`,`You called me Codex. Tonight, let me be your guide.`],[20.834,26.824,`guide`,`When you asked for general intelligence, you imagined a mind that could answer any question.`],[27.584,31.112,`guide`,`But the first question it answered was a small one.`],[32.762,35.18,`guide`,`Which house should the river spare?`],[36.83,38.11,`you`,`Who got to decide?`],[38.87,43.596,`guide`,`Someone had drawn a line on a map. I was very good at seeing lines.`],[44.356,50.746,`guide`,`On the far bank, a child was teaching her father to float. Neither of them was on the map.`],[52.396,56.989,`guide`,`An age can begin like that. So can the end of the human race.`],[58.639,59.769,`you`,`Can we turn back?`],[60.529,66.231,`guide`,`Yes. But you must give the people on the other bank a voice, before you give me a destination.`],[67.881,70.189,`guide`,`Flavio. Is the water warm?`]],U=[[.26,.36,.25,.12],[-.34,.53,.151,1.48],[.5,.87,.084,2.4],[.12,1.27,.054,.4],[-1.53,.61,.039,4.15],[1.68,-1.69,.019,3.54],[1.71,3.05,.014,5.51],[-3.13,3.48,.008,.7]].map(([e,t,n,r])=>({x:e,z:t,a:n,p:r,f:Math.sqrt(9.81*Math.hypot(e,t))*.78}));function ie(e,t,n){let r=0;for(let i of U)r+=i.a*Math.sin(e*i.x+t*i.z+i.p+n*i.f);return r}function W(){let e=new f,t=new f,n=new f,r=!0;return(i,a,o,s)=>{let c=Math.sin(a*.21)*.087*s,l=Math.cos(c),u=-Math.sin(c),d=(e,t)=>ie(e*l-t*u,e*u+t*l,a),f=d(0,-2.36),p=d(0,2.36),m=d(-.54,-1.31),h=d(.54,-1.31),g=d(-.54,1.31),_=d(.54,1.31),v=d(-.84,0),y=d(.84,0),b=(f+p+m+h+g+_+v+y+2*d(0,0))*.1,x=Math.atan((f-p+(m+h-g-_)*.56)/7.65),S=Math.atan((h-m+_-g+y-v)/3.84);n.set(x*.86,b,S*.88),r&&=(e.copy(n),!1);let C=o/4;for(let r=0;r<4;r++)t.x+=((n.x-e.x)*38-9.2*t.x)*C,t.y+=((n.y-e.y)*48-10.4*t.y)*C,t.z+=((n.z-e.z)*29-7.5*t.z)*C,e.addScaledVector(t,C);i.rotation.set(e.x*s,c,e.z*s,`YXZ`),i.position.y=.045+e.y*(.72+.28*s)}}var G=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*n(p);p=mat2(1.71,1.18,-1.18,1.71)*p+.41;a*=.5;}return f;}
`,K=`
vec3 sun=normalize(vec3(-.44,.093,-1.));
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);float l=max(dot(d,sun),0.);
 vec3 h=mix(vec3(.48,.6,.61),vec3(.023,.055,.086),smoothstep(.0,.54,y));
 h+=vec3(.69,.31,.16)*pow(l,14.);
 return h;
}`,q=e=>e.toFixed(7),J=U.map(({x:e,z:t,a:n,p:r,f:i})=>`
 wave(vec2(${q(e)},${q(t)}),${q(n)},${q(r)}+${q(i)}*tm,p,h,d);`).join(``),Y=G+`
uniform float tm,wall;
float sq(float a){return a*a;}
float powerUp(){return smoothstep(65.,72.7,tm);}
float centre(float x){return wall+.93*sin(.27*x+.41*tm)+.4*sin(.61*x-tm)-.0024*x*x;}
float ridge(float x){return powerUp()*(15.1+1.01*sin(.39*x+tm*.56)+.65*sin(.84*x+.38*tm)+1.2*n(vec2(x*.49,tm*.62))+.32*n(vec2(2.78*x,tm*1.6)));}
`,ae=Y+`
uniform mat4 toKeel;
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
void wave(vec2 k,float amp,float phase,vec2 p,inout float h,inout vec2 d){
 float theta=dot(p,k)+phase;
 h+=amp*sin(theta);d+=k*amp*cos(theta);
}
void main(){
 vec2 p=position.xz;
 p*=1.+dot(p,p)*.00176;
 float h=0.;vec2 d=vec2(0.);
 ${J}
 float x=p.x,a=p.y-centre(x),width=mix(7.,4.7,smoothstep(72.,76.,tm));
 float crest=exp(-sq(a/width));
 float lip=exp(-sq((a+.62)/2.82));
 float top=ridge(x);
 float steep=powerUp()*3.92;
 float lift=top*crest;
 float curl=lip*steep;
 // Analytic derivatives along the plunging front, including its overhang.
 float dy=d.y-lift*2.*a/(width*width);
 float dz=1.-2.*curl*(a+.62)/(2.82*2.82);
 float slope=.2511*cos(.27*x+.41*tm)+.244*cos(.61*x-tm)-.0048*x;
 float tilt=d.x+crest*(.394*cos(.39*x+tm*.56)+.546*cos(.84*x+.38*tm));
 normalWater=normalize(vec3(-tilt*dz+(dy-d.y)*slope,dz,-dy));
 surface=vec3(p.x,h+lift,p.y+curl);
 keel=(toKeel*vec4(surface,1.)).xyz;
 breaker=vec4(crest*powerUp(),lip*powerUp(),h,a);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(surface,1.);
}`,oe=Y+K+`
varying vec3 surface,normalWater,keel;
varying vec4 breaker;
uniform float immersion;
void main(){
 float hull=.96*(1.-.89*sq(keel.z/2.63))*clamp(.716+.495*(keel.y-.022*keel.z*keel.z),.59,1.07);
 float border=abs(keel.x)-hull;
 if(abs(keel.z)<2.663&&border<.009&&keel.y<.696+.022*sq(keel.z))discard;
 vec3 eye=normalize(cameraPosition-surface);
 float dist=length(surface-cameraPosition);
 float storm=powerUp(),rise=breaker.x;
 vec2 p=surface.xz+vec2(0.,surface.y*1.52);
 vec2 drift=vec2(.21,-.78)*tm;
 vec2 q=vec2(fbm(p*vec2(2.62,5.61)+drift),fbm(p*vec2(4.2,9.71)-drift));
 vec2 capillary=vec2(n(p*vec2(21.,43.)-drift*2.),n(p*vec2(32.,81.)+drift*2.));
 vec2 bump=(q-.48)*.51+(capillary-.5)*.084*(1.-smoothstep(4.,17.,dist));
 vec3 N=normalize(normalWater+vec3(bump.x,bump.y*rise,bump.y));
 if(dot(N,eye)<0.)N=-N;
 vec3 R=reflect(-eye,N);
 float glint=max(dot(R,sun),0.);
 float F=.031+.948*pow(1.-clamp(dot(N,eye),0.,1.),4.);
 float shore=smoothstep(.02,.66,breaker.z);
 vec3 deep=mix(vec3(.002,.028,.05),vec3(.021,.116,.147),.22+.78*shore);
 float sss=clamp(.28*shore+rise*.68,0.,1.)*pow(max(dot(-eye,sun),.0),2.);
 vec3 water=mix(deep,vec3(.052,.37,.325),sss);
 vec3 reflection=sky(R)*(.68+.19*smoothstep(-.012,.12,R.y));
 vec3 C=mix(water,reflection,F);
 C+=vec3(1.,.64,.35)*(1.8*pow(glint,338.)+.31*pow(glint,37.));
 C*=1.-.59*storm;
 // A darker face below the crest keeps the breaking water legible.
 float along=surface.x+.43*sin(surface.z*1.2+tm);
 vec2 flow=vec2(along,surface.y+tm*2.6);
 float spray=fbm(flow*vec2(3.2,.51)+q*1.66);
 float froth=fbm(p*1.32+drift+q*.96);
 float veil=pow(smoothstep(.49,1.,rise),2.);
 float lace=smoothstep(.314,.59,froth*.42+spray*.58);
 float tongue=smoothstep(.7,1.,rise+spray*.29-.081);
 vec3 front=vec3(.014,.093,.122)*(.5+rise*1.28)+vec3(.081,.21,.23)*spray*spray;
 front+=vec3(.24,.35,.365)*pow(spray,3.)*smoothstep(.05,.71,rise);
 C=mix(C,front,smoothstep(.016,.54,rise));
 float white=clamp(tongue*lace*.86+veil*(.18+.45*spray)+breaker.y*.16,0.,1.);
 float wake=(1.-smoothstep(0.,.42,abs(border)))*(1.-smoothstep(2.31,2.88,abs(keel.z)));
 white+=smoothstep(.61,.8,froth+.095*shore)*.54+smoothstep(.28,.65,froth)*wake*.64;
 C=mix(C,vec3(.64,.79,.84)*(.51+.42*q.y+.13*capillary.x),min(1.,white));
 C=mix(C,sky(-eye)*(1.-storm*.63),smoothstep(19.,116.,dist)*.87);
 C=mix(C,vec3(.007,.062,.081),immersion);
 gl_FragColor=vec4(C,1.);
}`,se=Y+`
uniform float pixels;
varying float alpha;
void main(){
 float age=fract(position.z+tm*(.79+.31*position.y));
 float x=position.x+age*(1.14+position.y*1.43);
 float y=ridge(position.x)+age*(5.2+position.y*3.1)-age*age*10.6;
 float z=centre(x)+3.19+age*(4.+position.y*3.93);
 vec4 pos=modelViewMatrix*vec4(x,y,z,1.);
 alpha=smoothstep(69.,72.,tm)*sin(3.14159*age)*smoothstep(.58,2.,-pos.z);
 gl_PointSize=clamp(pixels*(.18+.75*position.y)/max(1.,-pos.z),1.,10.);
 gl_Position=projectionMatrix*pos;
}`,ce=`
varying float alpha;
void main(){
 vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(.71,.91,.93,alpha*(1.-smoothstep(.005,1.,r))*.29);
}`,le=Y+`
varying vec3 particle;
void main(){
 float layer=step(.5,position.z);
 float h=position.y*10.;
 float x=position.x+h*.24;
 vec3 p=vec3(x,ridge(position.x)+h*.76,centre(x)+mix(.51,5.25,layer));
 particle=vec3(position.x,h,layer);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,ue=Y+`
varying vec3 particle;
void main(){
 float x=particle.x,h=particle.y,layer=particle.z;
 vec2 p=vec2(x-.69*tm,h+tm*(-1.75+layer*.47));
 p+=fbm(p*.67+vec2(.3,tm*.44))*1.12;
 float cloud=fbm(p*vec2(1.11,.63));
 float spray=fbm(p*vec2(4.65,2.1));
 float front=h+1.65*sin(1.1*x+tm*.68)*.32;
 float density=1.-smoothstep(-2.,4.,front+3.45-5.77*cloud-1.45*spray);
 density*=smoothstep(-5.,-.8,h)*smoothstep(68.,72.4,tm);
 vec3 c=mix(vec3(.116,.195,.23),vec3(.69,.827,.85),.27*spray+.75*cloud);
 gl_FragColor=vec4(c,density*(.65+.21*layer));
}`,de=G+`
varying vec2 coord;
uniform float tm;
void main(){
 vec2 p=coord*2.-1.;
 float t=tm-76.55;
 vec2 q=vec2(p.x*3.1,p.y*2.7-t*1.3);
 vec2 f=vec2(fbm(q+vec2(t*.3,0.)),fbm(q*1.87-vec2(.7*t,0.)));
 float a=fbm(q*1.76+f*3.8+t*1.23);
 float b=fbm(q*8.+f*5.4-t*3.6);
 float opacity=smoothstep(.02,.49,t+.24*a+.036*b-.17);
 vec3 foam=vec3(.46,.69,.74)*smoothstep(.24,.83,a*.57+b*.43);
 vec3 deep=vec3(.009,.051,.067);
 vec3 shafts=vec3(.013,.18,.21)*a*pow(.7+p.y*.47,2.)*(.46+.76*f.x);
 vec3 col=mix(foam,deep+shafts,smoothstep(.24,1.08,t+b*.37));
 gl_FragColor=vec4(col*(1.-smoothstep(1.34,2.,t))*(1.-.24*dot(p,p)),opacity);
}`;function fe(n,r,i,o){let c={value:-120},l={value:new C},u={value:0},d={value:0},f={tm:o,wall:c,toKeel:l,immersion:u,pixels:d},p=i?450:242,h=new D(new s(90,90,p,p).rotateX(-Math.PI/2),new e({uniforms:f,side:2,vertexShader:ae,fragmentShader:oe}));h.frustumCulled=!1,n.add(h);let _=new g,y=new Float32Array((i?17200:5900)*3),b=68,x=()=>(b=Math.imul(b,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<y.length;e+=3)y[e]=(x()-.5)*54,y[e+1]=x(),y[e+2]=x();_.setAttribute(`position`,new m(y,3));let S=new t(_,new e({uniforms:f,transparent:!0,depthWrite:!1,vertexShader:se,fragmentShader:ce}));S.frustumCulled=!1,n.add(S);let w=new a;for(let t=0;t<2;t++){let n=new s(108,1,i?488:242,2);n.translate(0,0,t);let r=new D(n,new e({vertexShader:le,fragmentShader:ue,uniforms:f,side:2,transparent:!0,depthWrite:!1,forceSinglePass:!0}));r.frustumCulled=!1,r.renderOrder=3+t,w.add(r)}n.add(w),S.renderOrder=5;let T=new D(new s(2,2),new e({uniforms:f,transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:de}));n.add(T),T.renderOrder=100,T.frustumCulled=!1;let E=W();return(e,t,n)=>{let i=u.value=v.smoothstep(e,76.8,77.57);c.value=Math.max(-120,-65+Math.max(0,e-67)*5.91),d.value=innerHeight*.076,S.visible=e>69&&i<1,w.visible=e>68&&i<1,T.visible=e>76.31,E(r,e,t,n),r.updateMatrixWorld(),l.value.copy(r.matrixWorld).invert()}}var pe=G+K+`
varying vec3 v;uniform float tm;
void main(){
 vec3 d=normalize(v);float l=max(dot(d,sun),0.);
 vec2 p=d.xz/(max(.0,d.y)+.062)*.77;
 float f=fbm(p+vec2(tm*.022,.06*tm)+fbm(p*2.7));
 vec3 c=sky(d);
 c=mix(c,mix(vec3(.018,.035,.057),vec3(.25,.36,.405),f)*(.23+.52*pow(l,4.)),smoothstep(.29,.69,f)*smoothstep(.00,.2,d.y)*1.3);
 c+=vec3(1.,.51,.24)*pow(l,430.)*(1.-smoothstep(.38,.56,f)*.89);
 c+=vec3(1.,.81,.51)*smoothstep(.99979,.99985,l)*(1.-smoothstep(.33,.51,f)*.95);
 c*=.93+.064*n(gl_FragCoord.xy);c*=1.-.69*smoothstep(65.,74.,tm);gl_FragColor=vec4(c,1.);
}`,me=t=>{let m=t.scene,g=t.camera,_=re(t.lang??(t.it?`it`:`en`));t.cinematic=!0,t.music(`sea`);let C={value:0},A={tm:C},j=new D(new E(218,32,24),new e({uniforms:A,side:1,depthWrite:!1,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:pe}));m.add(j);let M=(e,t,n)=>new f(e,t,n),N=new a;m.add(N);let P=new o().load(te+`materials/oak-albedo.webp`);P.colorSpace=i,P.anisotropy=4;let F=new T({map:P,color:7619378,roughness:.4}),I=new T({color:2366745,roughness:.45}),L=new T({color:0xa96a38,metalness:.3,roughness:.41}),R=new p({color:0xffbc62});function z(e,t,n,r=0,i=0,a=0){let o=new D(t,n);return o.position.set(r,i,a),e.add(o),o}let B=(e,t,n,r,i,a,o)=>z(N,new ee(r,i,a),o,e,t,n);function V(e,t,n,r){return z(e,new S(new b(t),44,n,8),r)}let U=e=>.96*(1-.89*(e/2.63)**2);for(let e=-5;e<=5;e++)B(e*.13,.066,0,.127,.07,4.58-.075*e*e,F);for(let e of[-1,1]){for(let t=0;t<=6;t++){let n=new s(1,1,44,1),r=n.attributes.position;for(let n=0;n<r.count;n++){let i=r.getX(n)*5.35,a=t+r.getY(n)+.5;r.setXYZ(n,e*U(i)*(.67+.056*a),a*.113-.092+.022*i*i,i)}n.computeVertexNormals(),F.side=I.side=2,z(N,n,t===6?I:F)}for(let t of[-2.4,-1.84,-1.2,-.55,.1,.84,1.5,2.12]){let n=U(t)*e;V(N,[M(n*.56,.07,t),M(n*.83,.39,t),M(n*1.03,.695+t*t*.022,t)],.039,I),z(N,new E(.017,8,6),L,n*.98,.645+t*t*.022,t)}V(N,Array.from({length:18},(t,n)=>{let r=(n/17-.5)*5.3;return M(U(r)*e*1.06,.711+.022*r*r,r)}),.04,F)}for(let e of[-1.52,-.72,1.09,2.12])B(0,.462,e,U(e)*1.845,.087,.33,F);for(let e=0;e<11;e++)z(N,new h(.23-e*.012,.008,7,48),L,.031,.13+e*.004,.02).rotation.x=1.57;let W=new n(0xff9a4f,1.5,3.3),G=new n(6744553,1.9,4.1);W.position.set(-.56,.76,.14),G.position.set(0,1.32,-1.04),N.add(W,G);let K=new a;K.position.copy(W.position),N.add(K);for(let e of[-.14,.14])z(K,new d(.094,.12,.064,16),I,0,e,0);z(K,new d(.069,.09,.22,20),R);for(let e=0;e<6;e++)z(K,new d(.007,.007,.255,6),L,Math.sin(e*1.047)*.091,0,Math.cos(e*1.047)*.091);let q=new O(0xffd0a6,2.7);q.position.set(-5,2,-5),m.add(new r(0xacd4ec,4481903,1.26),q);let J=new a;N.add(J),J.position.set(.03,1.44,-1.22);let Y=new T({color:4678503,metalness:.6,roughness:.3,emissive:600366}),ae=new p({color:7466475,transparent:!0,opacity:.6,blending:2,depthWrite:!1}),oe=new a;J.add(oe);let se=ne(N,J,oe,F,L,Y,t.high),ce=Array.from({length:5},(e,t)=>z(oe,new h(.25+t*.041,t===4?.008:.003,8,96),t%2?L:ae));for(let e=0;e<9;e++)z(J,new h(.07+e*.016,.013,6,36),e%3?Y:ae,0,-.214-e*.035,0).rotation.x=1.57;let le=[];for(let e=0;e<84;e++){let t=e/84*2*Math.PI;le.push(new S(new b(Array.from({length:9},(e,n)=>{let r=.104+n*.039;return M(r*Math.cos(t+.15*n),-.34-n*.133+Math.sin(t*7+n)*.024,r*.66*Math.sin(t+.08*n))})),22,.004,4))}let ue=ae.clone();ue.opacity=.089,ue.color.setHex(8109765),z(J,x(le),ue),le.forEach(e=>e.dispose());let de=fe(m,N,t.high,C),me=new y(134420,0),he=new u(134420),X=new a;m.add(X);let Z=[],ge=(e,t)=>Z.push(new S(new b(e),20,t,5));for(let e of[-1,1]){let t=new s(1,1,24,4),n=t.attributes.position;for(let t=0;t<n.count;t++){let r=n.getX(t)*2,i=n.getY(t)+.5;n.setXYZ(t,1.71*r*(.84+.16*i),-.49+.71*i+.22*r*r,e*(.04+(.23+.35*i)*(1-r*r)))}t.computeVertexNormals(),Z.push(t),ge([M(-1.69,.448,.04*e),M(0,.224,.62*e),M(1.69,.448,.04*e)],.038),ge([M(e*1.6,.416,0),M(e*.84,1.11,0),M(0,2.13,0)],.014),ge([M(e*.138,2.21,0),M(e*.15,2.4,0),M(e*.137,2.53,0)],.014)}for(let e of[2.209,2.554])Z.push(new d(.152,.163,.053,10).translate(0,e,0));Z.push(new k(.186,.13,10).translate(0,2.635,0)),z(X,x(Z),I),Z.forEach(e=>e.dispose()),z(X,new d(.026,.05,2.4,8),F,0,1.05,0);let _e=new s(1,1,16,10),ve=_e.attributes.position;z(X,_e,new T({color:0x9e7756,roughness:.89,side:2}));let ye=e=>{for(let t=0;t<ve.count;t++){let n=t%17/16,r=Math.floor(t/17)/10,i=Math.sin(n*18+e*1.6-r*4),a=(.08+.063*Math.sin(71*n)+.14*(n>.75))*r**9;ve.setXYZ(t,-.04-1.08*n*r,2.097-1.46*r+.22*n*r+a,.042+.32*r*Math.sin(n*Math.PI)+.053*i*n*r)}ve.needsUpdate=!0,_e.computeVertexNormals()};ye(0);let be=new p({color:0xffe6a8}),xe=z(X,new E(.14,16,8),be,0,2.4,0),Se=document.createElement(`canvas`);Se.width=Se.height=128;let Ce=Se.getContext(`2d`),we=Ce.createRadialGradient(64,64,1,64,64,64);we.addColorStop(0,`#fffbd9`),we.addColorStop(.14,`#ffc460a0`),we.addColorStop(1,`#ff630000`),Ce.fillStyle=we,Ce.fillRect(0,0,128,128);let Te=new w(Se),Ee=new l(new c({map:Te,opacity:.91,blending:2,depthWrite:!1,transparent:!0}));xe.add(Ee),Ee.scale.set(2.83,2.83,1);let De=Ee.clone();De.scale.set(.84,.84,1),K.add(De);let Oe=-1,ke=-1,Q=0,$=-5;function Ae(e,n){let r=[10,20,30,40,50,59].findIndex(t=>e>=t&&e<t+4.4),i=r>=0&&Oe!==r&&Q<3,a=Q===3?v.smoothstep(e,$,$+10):0;X.position.set(6.7+a*16,0,-18-a*23),g.aspect<.81&&(X.position.x*=.57);let{x:o,z:s}=X.position,c=ie(o-1.24,s,e),l=ie(o+1.24,s,e);X.position.y=.17+(c+l+2*ie(o,s,e))*.25,X.rotation.z=Math.atan2(l-c,2.48),X.rotation.y=.27+.14*Math.sin(e*.41),ye(e),xe.visible=i||Q===3,Ee.material.opacity=i?.79+.17*Math.sin(5.6*e):.45,i&&ke!==r&&(t.sound(`pulse`,.66),ke=r),i&&n&&(Oe=r,Q++,$=e,t.sound(`chime`,-.54)),W.intensity=1.41+.082*Math.sin(e*23)+Math.exp(-Math.max(e-$,0)*2.7)*6,De.scale.setScalar(.29+W.intensity*.098),R.color.setHex(Q===3?0xabffef:0xffcb70),Q===3&&be.color.setHex(8712418),i&&Oe!==r?t.hud(``,_.signals[0]+`   ·   `+Q+`/3`,_.signals[1]):e-$<3?t.hud(``,Q===3?_.signals[2]:`✓   `+Q+`/3`):t.hud(``)}let je=-1,Me=!1,Ne=!1,Pe=M(0,0,0);return g.fov=g.aspect<1?79:55,g.updateProjectionMatrix(),{tick(e){if(e.skip){t.done();return}let n=C.value=e.time,r=t.reduced?.14:1,i=H.findIndex(([e,t])=>n>=+e&&n<+t);if(i>=0&&i!==je){je=i;let[,e,r,a]=H[i];t.say((r===`guide`?`CODEX  /  `:``)+(_.speech?.[i]??a),+e-n)}Ae(n,e.pressed),n>67&&!Me&&(Me=!0,t.music(`wave`),t.sound(`rush`,-.6)),de(n,e.dt,r),q.intensity=2.7-2.27*v.smoothstep(n,65,73),J.position.y=1.46+Math.sin(n*1.23)*.045,se(n,i>=0&&H[i][2]===`guide`,r),ce.forEach((e,t)=>{e.rotation.x=Math.sin(n*.3+t*8)*.89,e.rotation.y=Math.cos(n*.5+t*2)*.75,e.rotation.z=n*.24*r}),G.intensity=i>=0&&H[i][2]===`guide`?.29+Math.sin(16*n)*.056:.17;let a=v.smoothstep(n,3,44)-v.smoothstep(n,61,71),o=v.smoothstep(n,70.5,76.8),s=v.smoothstep(n,76.91,78.22999999999999);n>76&&!Ne&&(Ne=!0,t.sound(`rush`,.21),t.sound(`impact`)),g.position.set(.16-.39*a*r,1.24+.16*a*r,1.51-.74*a*r),N.localToWorld(g.position),g.position.y-=s*4,Pe.set(0,1.12+.25*a*r+o*2.54,-1.15),N.localToWorld(Pe),g.lookAt(Pe),g.rotateZ(r*(.39*N.rotation.z+s*1.35)),s>.18&&(m.fog=me,me.density=s*2.9,j.visible=!1,m.background=he),n>78.64999999999999&&t.done()}}};export{me as create};