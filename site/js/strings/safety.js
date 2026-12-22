// Safety briefing: step, rules, gate questions.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- intro-safety
  's.intro-safety.t': ['Қауіпсіздік техникасы', 'Техника безопасности', 'Safety first'],
  's.intro-safety.x': [
    'Дәнекерлеуіш, қорғасыны бар дәнекер және аккумуляторлар — нақты құралдар. Жұмыс алдында негізгі ережелерді қайталаймыз.',
    'Паяльник, припой со свинцом и аккумуляторы — настоящие инструменты. Перед работой повторим главные правила.',
    'The iron, lead solder and the cells are real things. Before we start we go over the main rules.',
  ],
  'p.intro-safety.rules': ['Әр ережені оқы', 'Прочитай каждое правило', 'Read each rule'],
  'p.intro-safety.gate': ['Қауіпсіз әрекетті таңда', 'Выбери безопасное действие', 'Pick the safe action'],
  'coach.step.intro-safety': [
    'Құрастыру алдында қауіпсіздік ережелерін қайталайық. Әр ережеде сурет бар — оған қара, сосын «Түсіндім» бас.',
    'Перед сборкой повторим технику безопасности. У каждого правила есть картинка — посмотри на неё и нажми «Понятно».',
    'Before we build, let\'s go over safety. Each rule has a picture — look at it and press "Got it".',
  ],
  // ---- card
  'ui.safety.title': ['Қауіпсіздік ережесі', 'Правило безопасности', 'Safety rule'],
  'ui.safety.ok': ['Түсіндім', 'Понятно', 'Got it'],
  'ui.safety.gate': ['Қауіпсіздік: тексеріс', 'Безопасность: проверка', 'Safety check'],
  // ---- the rules: .t = card title, plain key = what the coach says
  'sf.adult.t': ['Тек ересекпен бірге', 'Только со взрослым', 'Only with an adult'],
  'sf.adult': [
    'Дәнекерлеуді тек ересек адаммен бірге жаса.',
    'Паяем только вместе со взрослым.',
    'Solder only together with an adult.',
  ],
  'sf.iron.t': ['Дәнекерлеуіш ыстық', 'Паяльник горячий', 'The iron is hot'],
  'sf.iron': [
    'Дәнекерлеуіштің ұшы 300–350 °C. Оны тек сабынан ұста, ұшын ұстама, жұмыстан кейін бірден тұғырына қой.',
    'Жало паяльника — 300–350 °C. Держи его только за ручку, жало не трогай и всегда возвращай паяльник на подставку.',
    'The tip of the iron is 300–350 °C. Hold it only by the handle, never touch the tip, and always put it back on its stand.',
  ],
  'sf.iron@hard': [
    'Дәнекерлеуіштің ұшы 300–350 °C: бір сәт тигеннің өзі теріні күйдіреді. Тек сабынан ұста, ұшын ұстама, әр дәнекерлеуден кейін тұғырына қой — үстелдегі ыстық дәнекерлеуіш сымды балқытып, затты күйдіреді.',
    'Жало паяльника — 300–350 °C: даже короткое касание обжигает кожу. Держи только за ручку, жало не трогай и после каждой пайки возвращай паяльник на подставку — лежащий на столе паяльник плавит провода и прожигает вещи.',
    'The tip is 300–350 °C: even a short touch burns skin. Hold the iron only by the handle, never touch the tip, and put it back on the stand after every joint — an iron lying on the bench melts wires and burns things.',
  ],
  'sf.fumes.t': ['Түтінді жұтпа', 'Не дыши дымом', 'Do not breathe the fumes'],
  'sf.fumes': [
    'Дәнекер мен балқыған пластик түтін шығарады. Желдетілетін бөлмеде жұмыс істе, түтіннің үстіне еңкейме.',
    'Припой и плавящийся пластик дают дым. Работай в проветриваемой комнате и не наклоняйся над дымом.',
    'Solder and melting plastic give off fumes. Work in a ventilated room and do not lean over the smoke.',
  ],
  'sf.fumes@hard': [
    'Дәнекер мен балқыған пластик түтін шығарады, оны жұтуға болмайды. Бөлме желдетілсін, бетіңді түтіннен алыс ұста — түтін тура жоғары көтеріледі.',
    'Припой и плавящийся пластик дают дым, которым нельзя дышать. Проветривай комнату и держи лицо в стороне — дым поднимается прямо вверх.',
    'Solder and melting plastic give off fumes you should not breathe. Keep the room ventilated and your face to the side — the smoke rises straight up.',
  ],
  'sf.lead.t': ['Дәнекерде қорғасын бар', 'В припое свинец', 'Solder contains lead'],
  'sf.lead': [
    'Дәнекерде қорғасын бар. Оны аузыңа салма, жұмыстан кейін қолыңды жу, үстел басында тамақ жеме.',
    'В припое есть свинец. Не бери его в рот, мой руки после работы, не ешь за рабочим столом.',
    'Solder contains lead. Never put it in your mouth, wash your hands after work, no food at the bench.',
  ],
  'sf.lead@hard': [
    'Дәнекерде қорғасын бар — ол денеге қолдан және тамақтан түседі. Дәнекерді аузыңа салма, жұмыстан кейін қолыңды сабынмен жу, үстел басында тамақ жеме, сусын ішпе.',
    'В припое есть свинец — он попадает в организм через руки и еду. Не бери припой в рот, после работы мой руки с мылом, не ешь и не пей за рабочим столом.',
    'Solder contains lead — it gets into the body through hands and food. Never put solder in your mouth, wash your hands with soap after work, no food or drink at the bench.',
  ],
  'sf.eyes.t': ['Көзіңді қорға', 'Береги глаза', 'Protect your eyes'],
  'sf.eyes': [
    'Аяқшаларды кескенде көзілдірік ки, кесілген ұшын бетіңнен ары қарат.',
    'Когда откусываешь ножки, надевай очки и направляй отрезанный кусочек от лица.',
    'When you cut leads, wear safety glasses and point the cut-off piece away from your face.',
  ],
  'sf.eyes@hard': [
    'Кесілген аяқша ұшып кетеді және көзге тиюі мүмкін. Көзілдірік ки, кескішті ұшы төмен, бетіңнен ары қаратып ұста.',
    'Отрезанная ножка отлетает и может попасть в глаз. Надевай очки и держи кусачки так, чтобы кусочек летел вниз и от лица.',
    'A cut lead flies off and can hit your eye. Wear glasses and hold the cutters so the piece flies down and away from your face.',
  ],
  'sf.bench.t': ['Таза үстел', 'Порядок на столе', 'A tidy bench'],
  'sf.bench': [
    'Ыстыққа төзімді кілемшеде жұмыс істе, үстелде артық зат болмасын. Ұзын шашты байла, жеңді түр.',
    'Работай на термостойком коврике, на столе ничего лишнего. Длинные волосы собери, рукава подверни.',
    'Work on a heat-resistant mat with nothing extra on the bench. Tie long hair back and roll up loose sleeves.',
  ],
  'sf.bench@hard': [
    'Ыстыққа төзімді кілемше үстелді қорғайды, ал артық заттар дәнекерлеуішке тиіп кетеді. Ұзын шаш пен кең жең дәнекерлеуішке немесе түтінге жақындамасын — оларды байла, түр.',
    'Термостойкий коврик бережёт стол, а лишние вещи задевают паяльник. Длинные волосы и широкие рукава не должны оказаться у жала — собери и подверни их.',
    'A heat-resistant mat protects the table, and clutter gets knocked into the iron. Long hair and loose sleeves must not reach the tip — tie and roll them up.',
  ],
  'sf.off.t': ['Жұмыс біткенде — сөндір', 'Закончил — выключи', 'Done — switch off'],
  'sf.off': [
    'Жұмыс біткенде дәнекерлеуішті сөндіріп, розеткадан суыр. Жинамас бұрын суысын.',
    'Закончил — выключи паяльник и вынь вилку из розетки. Убирай только после того, как он остынет.',
    'When you finish, switch the iron off and unplug it. Let it cool before you put it away.',
  ],
  'sf.off@hard': [
    'Сөндірілген дәнекерлеуіш тағы бірнеше минут ыстық болады. Розеткадан суыр, тұғырда суыт, сосын ғана қорапқа сал.',
    'Выключенный паяльник ещё несколько минут горячий. Вынь вилку, дай остыть на подставке и только потом убирай в коробку.',
    'A switched-off iron stays hot for several minutes. Unplug it, let it cool on the stand, and only then put it in the box.',
  ],
  'sf.batt.t': ['Аккумуляторлар', 'Аккумуляторы', 'Batteries'],
  'sf.batt': [
    'Аккумуляторды тек полярлығы бойынша қой, түйіспелерін тұйықтама. Тек жиынтықтағы зарядтағышпен, спутник сөндірулі кезде зарядта, USB мен зарядтағышты бірге қоспа. Бүлінген немесе ісінген аккумуляторды қолданба.',
    'Аккумуляторы ставь строго по полярности и никогда не замыкай их контакты. Заряжай только зарядкой из набора и только при выключенном спутнике, USB и зарядку вместе не подключай. Повреждённый или вздутый аккумулятор не используй.',
    'Insert the cells strictly by polarity and never short their contacts. Charge only with the kit charger and only with the satellite switched off; never USB and the charger together. A damaged or swollen cell is not used.',
  ],
  'sf.batt@hard': [
    '18650 аккумуляторы үлкен ток береді: түйіспелерді тұйықтау сымды қыздырып, аккумуляторды бүлдіреді. Тек полярлығы бойынша қой. Тек жиынтықтағы зарядтағышпен, спутник сөндірулі кезде зарядта; USB мен зарядтағышты бірге қоспа. Бүлінген немесе ісінген аккумулятор қолданылмайды.',
    '18650 дают большой ток: замкнутые контакты раскаляют провод и портят аккумулятор. Ставь строго по полярности. Заряжай только зарядкой из набора и только при выключенном спутнике; USB и зарядку вместе не подключай. Повреждённый или вздутый аккумулятор не используется.',
    '18650 cells give a large current: shorted contacts heat the wire and ruin the cell. Insert strictly by polarity. Charge only with the kit charger and only with the satellite off; never USB and the charger together. A damaged or swollen cell is not used.',
  ],
  'sf.smoke.t': ['Түтін шықса — сөндір', 'Дым — сначала выключи', 'Smoke? Switch off first'],
  'sf.smoke': [
    'Бір нәрсе түтіндесе немесе қызса — алдымен қуатты сөндір, сосын ғана қара.',
    'Если что-то задымилось или нагрелось — сначала выключи питание, потом разбирайся.',
    'If something starts to smoke or gets hot — switch the power off first, then look.',
  ],
  'sf.smoke@hard': [
    'Түтін немесе қызу — тұйықталу белгісі. Қуат қосулы тұрса, ол күшейе береді: алдымен ажыратқышпен сөндір, сосын ғана себебін ізде.',
    'Дым или нагрев — признак замыкания. Пока питание включено, оно только усиливается: сначала выключи выключателем, потом ищи причину.',
    'Smoke or heat is a sign of a short. While the power is on it only gets worse: switch off first, then look for the cause.',
  ],
  // ---- gate questions (a0 is right)
  'qz.safety.q1': ['Дәнекерлеуішті қалай ұстайды?', 'Как держат паяльник?', 'How do you hold the iron?'],
  'qz.safety.q1.a0': [
    'Тек сабынан, сосын тұғырына қоямын',
    'Только за ручку, потом ставлю на подставку',
    'Only by the handle, then back on the stand',
  ],
  'qz.safety.q1.a1': [
    'Металл бөлігінен — ол ұшына жақын',
    'За металлическую часть — она ближе к жалу',
    'By the metal part — it is closer to the tip',
  ],
  'qz.safety.q1.a2': [
    'Платаның қасына үстелге қоямын',
    'Кладу на стол рядом с платой',
    'I lay it on the bench next to the board',
  ],
  'qz.safety.q2': [
    'Платадан түтін шықты. Алдымен не істейсің?',
    'От платы пошёл дым. Что сначала?',
    'Smoke is coming from the board. What first?',
  ],
  'qz.safety.q2.a0': ['Қуатты сөндіремін', 'Выключаю питание', 'Switch the power off'],
  'qz.safety.q2.a1': ['Үрлеп, жалғастырамын', 'Дую на неё и продолжаю', 'Blow on it and carry on'],
  'qz.safety.q2.a2': ['Саусақпен ұстап көремін', 'Трогаю пальцем, насколько горячо', 'Touch it to feel how hot it is'],
  'qz.safety.q3': [
    'Дәнекерлеп болдың, тамақ жегің келеді. Алдымен не?',
    'Ты закончил паять и хочешь перекусить. Что сначала?',
    'You finished soldering and want a snack. What first?',
  ],
  'qz.safety.q3.a0': [
    'Қолымды жуамын — дәнекерде қорғасын бар',
    'Мою руки — в припое свинец',
    'Wash my hands — solder contains lead',
  ],
  'qz.safety.q3.a1': ['Ештеңе, дәнекер қауіпсіз', 'Ничего, припой безопасен', 'Nothing, solder is harmless'],
  'qz.safety.q3.a2': ['Қолымды киімге сүртемін', 'Вытираю руки об одежду', 'Wipe my hands on my clothes'],
  'qz.safety.q4': ['Аккумуляторларды қалай зарядтайды?', 'Как заряжать аккумуляторы?', 'How are the cells charged?'],
  'qz.safety.q4.a0': [
    'Жиынтықтағы зарядтағышпен, спутник сөндірулі кезде',
    'Зарядкой из набора, при выключенном спутнике',
    'With the kit charger, satellite switched off',
  ],
  'qz.safety.q4.a1': [
    'Кез келген зарядтағышпен, USB қосулы кезде',
    'Любой зарядкой, пока подключён USB',
    'With any charger while USB is plugged in',
  ],
  'qz.safety.q4.a2': [
    'Спутник қосулы кезде, тезірек болсын деп',
    'При включённом спутнике, чтобы быстрее',
    'With the satellite on, so it is faster',
  ],
  'qz.safety.q5': [
    'Аяқшаны кескішпен кесесің. Қалай дұрыс?',
    'Ты откусываешь ножку кусачками. Как правильно?',
    'You cut a lead with the cutters. Which is right?',
  ],
  'qz.safety.q5.a0': [
    'Көзілдірікпен, кесіндіні бетімнен ары қаратып',
    'В очках, кусочек направлен от лица',
    'Glasses on, the piece pointing away from my face',
  ],
  'qz.safety.q5.a1': [
    'Жақсы көру үшін жақынырақ еңкейемін',
    'Наклоняюсь поближе, чтобы лучше видеть',
    'Lean in close to see better',
  ],
  'qz.safety.q5.a2': [
    'Көзілдіріксіз — кесінді өзі төмен түседі',
    'Без очков — кусочек сам упадёт вниз',
    'No glasses — the piece just drops',
  ],
  'qz.safety.q6': [
    'Жұмыс бітті. Дәнекерлеуішті не істейсің?',
    'Работа закончена. Что с паяльником?',
    'Work is done. What about the iron?',
  ],
  'qz.safety.q6.a0': [
    'Сөндіріп, розеткадан суырып, тұғырда суытамын',
    'Выключаю из розетки и даю остыть на подставке',
    'Unplug it and let it cool on the stand',
  ],
  'qz.safety.q6.a1': ['Бірден қорапқа саламын', 'Сразу убираю в коробку', 'Put it straight into the box'],
  'qz.safety.q6.a2': ['Ертеңге дейін қосулы қалдырамын', 'Оставляю включённым до завтра', 'Leave it on until tomorrow'],
  'qz.safety.q7': [
    'Аккумулятор ісініп кетті. Не істейсің?',
    'Аккумулятор вздулся. Что делать?',
    'A cell is swollen. What do you do?',
  ],
  'qz.safety.q7.a0': ['Оны қолданбаймын', 'Не использую его', 'I do not use it'],
  'qz.safety.q7.a1': ['Қысып, орнына саламын', 'Сжимаю и ставлю на место', 'Squeeze it and put it in'],
  'qz.safety.q7.a2': ['Сыйса — қоя беремін', 'Если влезает — ставлю', 'If it fits, I use it'],
  'qz.safety.e1': ['Дәнекерлеуішті қай жерінен ұстайды?', 'За что держат паяльник?', 'Where do you hold the iron?'],
  'qz.safety.e1.a0': ['Сабынан', 'За ручку', 'By the handle'],
  'qz.safety.e1.a1': ['Металл ұшынан', 'За металлический кончик', 'By the metal tip'],
  'qz.safety.e2': ['Түтін шықты. Не істейміз?', 'Пошёл дым. Что делаем?', 'There is smoke. What do we do?'],
  'qz.safety.e2.a0': ['Сөндіріп, ересекті шақырамыз', 'Выключаем и зовём взрослого', 'Switch off and call an adult'],
  'qz.safety.e2.a1': ['Жалғастыра береміз', 'Продолжаем паять', 'Keep soldering'],
  'qz.safety.e3': [
    'Дәнекерлеп болдың. Тамақтан бұрын не істейсің?',
    'Ты закончил паять. Что сделать перед едой?',
    'You finished soldering. What before eating?',
  ],
  'qz.safety.e3.a0': ['Қолымды жуамын', 'Помыть руки', 'Wash my hands'],
  'qz.safety.e3.a1': ['Ештеңе', 'Ничего', 'Nothing'],
  'qz.safety.why': [
    'Бұл ережелер сені де, спутникті де қорғайды. Дәнекерлеу кезінде оларды тағы еске саламын.',
    'Эти правила берегут и тебя, и спутник. Во время пайки я ещё напомню о них.',
    'These rules protect you and the satellite. I will remind you of them while we solder.',
  ],
  'qz.safety.know': [
    'Қауіпсіздік: дәнекерлеуіш — тек сабынан, түтін — сөндір, қорғасын — қол жу, аккумулятор — полярлық.',
    'Безопасность: паяльник — за ручку, дым — выключи, свинец — мой руки, аккумулятор — по полярности.',
    'Safety: the iron by its handle, smoke means switch off, lead means wash hands, cells by polarity.',
  ],
};
