// Chapter 1 — Intro: mission briefing, tools.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.intro': ['Кіріспе', 'Вступление', 'Intro'],
  'coach.ch.intro.end': [
    'Құралдар дайын. Платаларды жинауға көшеміз.',
    'Инструменты готовы. Переходим к сборке плат.',
    'Tools ready. On to building the boards.',
  ],
  'coach.start': [
    'Мен сенің ұстазыңмын. Спутникті қадам-қадаммен жинаймыз, ал мен неге назар аудару керегін айтып отырамын.|Видеодағы маңызды ескерту: әр платада microSD модулі платаның АСТЫНАН қойылады. Сынақта бір жинаушы оны үстінен дәнекерлей жаздады.',
    'Я твой наставник. Соберём спутник шаг за шагом, а я подскажу, на что смотреть.|Сразу важное из видео: на каждой плате модуль microSD ставится СНИЗУ платы. Один сборщик на тесте чуть не припаял его сверху.',
    "I'm your coach. We'll build the satellite step by step, and I'll tell you what to watch.|First, an important note from the video: on every board the microSD module goes UNDER the board. One test assembler nearly soldered it on top.",
  ],
  // ---- intro-welcome
  's.intro-welcome.t': ['Спутниктің міндеті', 'Задача спутника', "The satellite's mission"],
  's.intro-welcome.x': [
    'CubeSat — текшелерден құралған шағын спутник: бір текше (1U) — 10×10×10 см. Бұл жиынтық — 2U, 100×100×194 мм. Ол шармен көтеріледі, қысымды, температураны, ылғалдылықты, жарықты, магнит өрісін, қозғалысты және орнын өлшейді, бәрін microSD-ге сақтайды және LoRa радиосы арқылы Жерге жібереді.',
    'CubeSat — маленький спутник из кубиков: один кубик (1U) — 10×10×10 см. Этот набор — 2U, 100×100×194 мм. Он поднимается на шаре, измеряет давление, температуру, влажность, свет, магнитное поле, движение и своё положение, сохраняет всё на microSD и передаёт на Землю по радио LoRa.',
    'A CubeSat is a small satellite built from cubes: one cube (1U) is 10×10×10 cm. This kit is 2U, 100×100×194 mm. It goes up on a balloon, measures pressure, temperature, humidity, light, the magnetic field, motion and its position, saves everything to microSD and radios it to the ground over LoRa.',
  ],
  's.intro-welcome.w': [
    'Алдымен видеоны барлық түсіндірмелерімен соңына дейін көріп шық. Содан кейін қайта қосып, әр кезеңді видеомен бірге қайталап жаса. Мұнда әр қадамды алдын ала өз қолыңмен жаттықтырасың — нағыз платаны күйдірмей тұрып.',
    'Сначала посмотри видео со всеми пояснениями до конца. Потом включи его заново и повторяй каждый этап вместе с видео. Здесь каждый шаг можно заранее отрепетировать своими руками — до того как прикоснёшься к настоящей плате.',
    'Watch the whole video with all the notes first. Then play it again and repeat each step along with it. Here you can rehearse every step with your own hands before you touch the real boards.',
  ],
  'p.intro-welcome.read': [
    'Спутникті айналдырып қара, сосын «Келесі»',
    'Покрути спутник и нажми «Далее»',
    'Orbit around the satellite, then press Next',
  ],
  'p.intro-welcome.map': ['Әр бөлікті бас', 'Нажми на каждую часть', 'Tap each part'],
  'coach.step.intro-welcome': [
    'Бұл — сенің спутнигің. CubeSat 10×10×10 см текшелерден жиналады, ал біздікі — екі текшеден: 100×100×194 мм.|Ол шармен көтеріліп, қысымды, температураны, ылғалдылықты, жарықты, магнит өрісін, қозғалысты және орнын өлшейді, бәрін microSD-ге жазып, LoRa арқылы Жерге жібереді.|Спутник ашылды — оның бес бөлігі бөлек көрінеді. Әр сары шеңберді бас, ол не істейтінін айтамын.',
    'Это твой спутник. CubeSat собирают из кубиков 10×10×10 см, а наш — из двух: 100×100×194 мм.|Он поднимется на шаре, будет измерять давление, температуру, влажность, свет, магнитное поле, движение и место, писать всё на microSD и передавать на Землю по LoRa.|Спутник раскрылся — видно пять его частей. Нажми на каждый жёлтый кружок, расскажу, что делает эта часть.',
    "This is your satellite. CubeSats are built from 10×10×10 cm cubes, and ours uses two: 100×100×194 mm.|It will go up on a balloon, measure pressure, temperature, humidity, light, the magnetic field, motion and position, write it all to microSD and send it to the ground over LoRa.|The satellite has opened up so you can see its five parts. Tap each yellow ring and I'll tell you what that part does.",
  ],
  'hs.structure': ['Қаңқа', 'Каркас', 'Frame'],
  'hs.structure.s': ['тақталар, біліктер, панельдер', 'плиты, стержни, панели', 'plates, rods, panels'],
  'hs.power.s': ['аккумуляторлар, BMS, DC-DC', 'аккумуляторы, BMS, DC-DC', 'cells, BMS, DC-DC'],
  'hs.power': ['Қуат', 'Питание', 'Power'],
  'hs.brain': ['Board 1 · борттық компьютер', 'Board 1 · бортовой компьютер', 'Board 1 · flight computer'],
  'hs.radio': ['Board 2 · радио және жад', 'Board 2 · радио и память', 'Board 2 · radio and memory'],
  'hs.sensors': ['Board 3 · датчиктер және GPS', 'Board 3 · датчики и GPS', 'Board 3 · sensors and GPS'],
  'coach.sub.structure': [
    'Құрылым: пластиналар, рейкалар, болат біліктер мен панельдер бәрін бірге ұстайды.',
    'Конструкция: плиты, рейки, стальные стержни и панели держат всё вместе.',
    'Structure: plates, rails, steel rods and panels hold everything together.',
  ],
  'coach.sub.power': [
    'Қуат: аккумуляторлар → BMS → ажыратқыш → DC-DC барлық платаларға энергия береді.',
    'Питание: аккумуляторы → BMS → выключатель → DC-DC дают энергию всем платам.',
    'Power: cells → BMS → switch → DC-DC feed energy to every board.',
  ],
  'coach.sub.brain': [
    'Борттық компьютер — ESP32-мен Board 1: датчиктерді оқиды, деректерді жазады және радиоға береді.',
    'Бортовой компьютер — Board 1 с ESP32: читает датчики, пишет данные и отдаёт их радио.',
    'Flight computer — Board 1 with the ESP32: it reads the sensors, saves the data and hands it to the radio.',
  ],
  'coach.sub.radio': [
    'Радио және жад — Board 2: microSD деректерді жазады, LoRa оларды Жерге жібереді.',
    'Радио и память — Board 2: microSD записывает данные, LoRa передаёт их на Землю.',
    'Radio + storage — Board 2: microSD saves the data, LoRa sends it to the ground.',
  ],
  'coach.sub.sensors': [
    'Датчиктер мен GPS — Board 3: қысым, температура, ылғалдылық, жарық, магнит өрісі, қозғалыс және орын.',
    'Датчики и GPS — Board 3: давление, температура, влажность, свет, магнитное поле, движение и место.',
    'Sensors + GPS — Board 3: pressure, temperature, humidity, light, magnetic field, motion and position.',
  ],
  'dg.mission.t': ['Спутниктің ішкі жүйелері', 'Подсистемы спутника', 'Satellite subsystems'],
  'dg.mission.cap': [
    'Әр бөлікті бас — ол 3D-де жарқырайды.',
    'Нажми на каждую часть — она подсветится в 3D.',
    'Tap each part — it lights up in 3D.',
  ],
  'blk.structure': ['Құрылым', 'Конструкция', 'Structure'],
  'blk.structure.s': [
    'пластиналар · рейкалар · біліктер · панельдер',
    'плиты · рейки · стержни · панели',
    'plates · rails · rods · panels',
  ],
  'blk.power': ['Қуат', 'Питание', 'Power'],
  'blk.power.s': [
    'аккумуляторлар → BMS → ажыратқыш → DC-DC',
    'аккумуляторы → BMS → выключатель → DC-DC',
    'cells → BMS → switch → DC-DC',
  ],
  'blk.brain': ['Борттық компьютер', 'Бортовой компьютер', 'Flight computer'],
  'blk.brain.s': ['Board 1 · ESP32', 'Board 1 · ESP32', 'Board 1 · ESP32'],
  'blk.radio': ['Радио және жад', 'Радио и память', 'Radio + storage'],
  'blk.radio.s': ['Board 2 · microSD · LoRa', 'Board 2 · microSD · LoRa', 'Board 2 · microSD · LoRa'],
  'blk.sensors': ['Датчиктер және GPS', 'Датчики и GPS', 'Sensors + GPS'],
  'blk.sensors.s': ['Board 3', 'Board 3', 'Board 3'],
  // ---- intro-tools
  's.intro-tools.t': ['Не қажет болады', 'Что понадобится', 'What you will need'],
  's.intro-tools.x': [
    'Кілемшедегі әр құралды тап. Дәнекерлеуіш 300–350 °C, флюс RELIFE RL-422S-IM (міндетті емес, жиынтықта жоқ), дәнекер SANKI 60/40 канифолімен, 0,6–0,8 мм, бүйір кескіштер, стриппер, мультиметр, бұрағыштар. Желім мен скотч керек емес.',
    'Найди каждый инструмент на коврике. Паяльник 300–350 °C, флюс RELIFE RL-422S-IM (необязательно, нет в наборе), припой SANKI 60/40 с канифолью, 0,6–0,8 мм, бокорезы, стриппер, мультиметр, отвёртки. Клей и скотч не нужны.',
    'Find each tool on the mat. Soldering iron 300–350 °C, flux RELIFE RL-422S-IM (optional, not in the kit), solder SANKI 60/40 with rosin, 0.6–0.8 mm, side cutters, wire stripper, multimeter, screwdrivers. No glue or tape needed.',
  ],
  's.intro-tools.warn': [
    'Дәнекерде қорғасын бар: жұмыстан кейін қолыңды жу, бөлмені желдет.',
    'В припое есть свинец: после работы вымой руки и проветри комнату.',
    'The solder contains lead: wash your hands afterwards and ventilate the room.',
  ],
  'p.intro-tools.find': ['Құралдарды бір-бірлеп тап', 'Найди инструменты по одному', 'Find the tools one by one'],
  'p.intro-tools.dial': [
    'Дәнекерлеуіш температурасын 300–350 °C етіп қой',
    'Выставь температуру паяльника 300–350 °C',
    'Set the iron to 300–350 °C',
  ],
  'coach.step.intro-tools': [
    'Алдымен кілемшедегі құралдарды бір-бірлеп табамыз — қайсысы келесі екенін жоғарыдағы тапсырмада жазамын. Сосын дәнекерлеуішті 300–350 °C-қа қоямыз.',
    'Сначала найдём инструменты на коврике по одному — какой следующий, я пишу в задании. Потом выставим паяльник на 300–350 °C.',
    "First let's find the tools on the mat one by one — the task line says which one is next. Then we set the iron to 300–350 °C.",
  ],
};
