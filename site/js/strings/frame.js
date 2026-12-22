// Chapter 3 — Frame and stack.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.frame': ['Қаңқа мен тіректер', 'Каркас и стойки', 'Frame and rails'],
  'coach.ch.frame.start': [
    'Құрылым: қаңқа платаларды өз орындарында ұстайды. Бастысы — пластиктегі бұрандаларды артық тартпау.',
    'Конструкция: каркас держит платы на своих местах. Главное — не перетягивать винты в пластике.',
    "Structure: the frame holds the boards in place. The main thing: don't overtighten screws in plastic.",
  ],
  'coach.ch.frame.end': [
    'Қаңқа дайын. Әрі қарай — төменгі пластина, қуат ұясы және ажыратқыш.',
    'Каркас стоит. Дальше — нижняя плита, гнездо питания и выключатель.',
    'The frame stands. Next: the bottom plate, the power jack and the switch.',
  ],
  // ---- frame-board1
  's.frame-board1.t': ['Board 1 пластинада', 'Board 1 на плите', 'Board 1 on the plate'],
  's.frame-board1.x': [
    'Board 1 қара басылған пластинаға бұрандамен бекітіледі. Қуат сымдарын бірден пластинаның тесігінен өткізіп қоямыз.',
    'Board 1 крепится винтами к чёрной напечатанной пластине. Провода питания сразу продеваем в отверстие пластины.',
    'Board 1 is screwed to the black 3D-printed plate. Thread the power wires through the plate opening right away.',
  ],
  'p.frame-board1.route': [
    'Әр сымды пластинаның тесігінен өткіз',
    'Продень каждый провод в отверстие плиты',
    'Thread each wire through the plate opening',
  ],
  'p.frame-board1.place': ['Платаны пластинаға қой', 'Опусти плату на плиту', 'Lower the board onto the plate'],
  'p.frame-board1.screw': ['4 бұранданы бұра', 'Закрути 4 винта', 'Drive the 4 screws'],
  'coach.step.frame-board1': [
    'Board 1-ді қара пластинаға қоямыз. Қуат сымдарын алдымен тесіктен өткіз — кейін қиын болады.',
    'Ставим Board 1 на чёрную плиту. Провода питания сначала продень в отверстие — потом будет неудобно.',
    'Board 1 goes onto the black plate. Thread the power wires through the opening first — later it gets awkward.',
  ],
  // ---- frame-holders
  's.frame-holders.t': ['Плата ұстағыштары', 'Держатели плат', 'Board holders'],
  's.frame-holders.x': [
    'Платалардың бұрыштарына қара бұрыштық ұстағыштарды бұраймыз — Board 2 және Board 3. Барлық ұстағыштар түзу әрі параллель тұрғанын тексер, әйтпесе плата қаңқаға кірмейді.',
    'К углам плат прикручиваем чёрные угловые держатели — Board 2 и Board 3. Проверь, что все держатели стоят ровно и параллельно, иначе плата не войдёт в каркас.',
    "Screw the black corner holders to the board corners — Board 2 and Board 3. Check they are all straight and parallel, otherwise the boards won't fit into the frame.",
  ],
  's.frame-holders.warn': [
    'Бұрандаларды тым қатты тартпа — пластиктегі ойма оңай бұзылады.',
    'Не перетягивай винты: резьба в пластике легко срывается.',
    "Don't overtighten: threads in plastic strip easily.",
  ],
  'p.frame-holders.place': [
    '4 ұстағышты бұрыштарға қой',
    'Поставь 4 держателя по углам',
    'Fit the 4 holders at the corners',
  ],
  'p.frame-holders.screw': [
    '8 бұранданы бұра — артық күшсіз',
    'Закрути 8 винтов — без лишнего усилия',
    'Drive the 8 screws — without force',
  ],
  'coach.step.frame-holders': [
    'Бұрыштық ұстағыштар Board 2 мен Board 3-ті бекітеді. Пластиктегі бұрандаларды артық күшсіз бұра.',
    'Угловые держатели крепят Board 2 и Board 3. Винты в пластике закручивай без лишней силы.',
    'The corner holders carry Board 2 and Board 3. Drive screws into plastic without extra force.',
  ],
  // ---- frame-gps
  's.frame-gps.t': ['GPS антеннасы', 'Антенна GPS', 'GPS antenna'],
  's.frame-gps.x': [
    'GPS антеннасы кейде қосылмаған күйде келеді. Антеннаның жіңішке сымын (пигтейл) U.FL штекерімен GPS модулінің разъёмына дәл үстінен қойып, сырт еткенше басамыз. Сымынан тартпа. Сосын керамикалық антеннаны керамикасын жоғары қаратып, екі жақты скотчпен тікелей GPS модуліне жабыстырамыз.',
    'GPS-антенна иногда приходит не подключённой. Тонкий провод антенны (пигтейл) со штекером U.FL ставим ровно сверху на разъём GPS-модуля и нажимаем до щелчка. За провод не тяни. Потом керамическую антенну — керамикой вверх, на двусторонний скотч прямо на GPS-модуль.',
    "The GPS antenna sometimes arrives unplugged. Put the thin antenna lead (pigtail) with its U.FL plug straight onto the GPS module's socket and press until it clicks. Don't pull on the cable. Then the ceramic antenna goes ceramic side up onto the GPS module with double-sided tape.",
  ],
  'p.frame-gps.place': [
    'Антеннаны дұрыс жағымен жабыстыр',
    'Приклей антенну правильной стороной',
    'Stick the antenna on the right way up',
  ],
  'p.frame-gps.ufl': [
    'U.FL штекерін разъёмға сырт еткенше бас',
    'Нажми штекер U.FL на разъём до щелчка',
    'Press the U.FL plug onto the socket until it clicks',
  ],
  'coach.step.frame-gps': [
    'GPS антеннасы кейде қосылмаған күйде келеді. U.FL штекерін модуль разъёмына дәл үстінен қойып, сырт еткенше бас. Сымынан тартпа.|Сосын антеннаны екі жақты скотчпен модульге жабыстырамыз.',
    'GPS-антенна иногда приходит не подключённой. Штекер U.FL ставь ровно сверху на разъём модуля и нажимай до щелчка. За провод не тяни.|Потом антенну клеим на двусторонний скотч прямо на модуль.',
    "The GPS antenna sometimes arrives unplugged. Put the U.FL plug straight onto the module's socket and press until it clicks. Don't pull on the cable.|Then the antenna goes onto the module with double-sided tape.",
  ],
  'coach.q.patch': [
    'GPS антеннасын қай жағымен жабыстырамыз?',
    'Какой стороной клеить антенну GPS?',
    'Which side of the GPS antenna faces up?',
  ],
  'coach.r.patch': [
    'Керамикасын жоғары — сонда антенна аспанды «көреді».',
    'Керамикой вверх — тогда антенна «видит» небо.',
    "The ceramic side — so the antenna can 'see' the sky.",
  ],
  'coach.good.patch': [
    'Дұрыс: керамика жоғары, аспанға қарай.',
    'Верно: керамика вверх, к небу.',
    'Right: ceramic up, toward the sky.',
  ],
  'opt.ceramicUp': ['Керамика жоғары', 'Керамикой вверх', 'Ceramic side up'],
  'opt.ceramicDown': ['Керамика төмен', 'Керамикой вниз', 'Ceramic side down'],
  'm.ceramicDown': [
    'Керамикалық жағы жоғары қарауы керек — сонда антенна аспанды «көреді». Модульге екі жақты скотчпен жабыстыр.',
    'Керамикой вверх — тогда антенна «видит» небо. Клеится на двусторонний скотч прямо на модуль.',
    'Ceramic side up, so the antenna "sees" the sky. Stick it on with double-sided tape right on the module.',
  ],
  // ---- frame-rods
  's.frame-rods.t': ['Болат өзектер', 'Стальные стержни', 'Steel rods'],
  's.frame-rods.x': [
    'Металл өзектерді шеткі пластинаның бұрыштарындағы тесіктерден өткіземіз — бұл спутниктің негізгі қаңқасы.',
    'Металлические стержни продеваем через отверстия в углах торцевой пластины — это несущий каркас спутника.',
    "Push the metal rods through the corner holes of the end plate — they form the satellite's load-bearing frame.",
  ],
  'p.frame-rods.place': [
    '4 өзекті бұрыш тесіктеріне сал',
    'Вставь 4 стержня в угловые отверстия',
    'Insert the 4 rods into the corner holes',
  ],
  'coach.step.frame-rods': [
    'Болат өзектер — спутниктің көтергіш қаңқасы. Төртеуін де бұрыштағы тесіктерге сал.',
    'Стальные стержни — несущий каркас спутника. Вставь все четыре в угловые отверстия.',
    "The steel rods are the satellite's load-bearing frame. Put all four into the corner holes.",
  ],
  // ---- frame-stack
  's.frame-stack.t': ['Рейкалар мен платалар', 'Рейки и платы', 'Rails and boards'],
  's.frame-stack.x': [
    'Платалардың рейкалары өзектерге кигізіледі, ал платалар бірінің үстіне бірі орналасады. Күш салмай жылжыт: кептеліп қалса, рейкалардың түзулігін тексер.',
    'Рейки плат надеваются на стержни, и платы встают друг над другом. Двигай их без усилия: если заедает, проверь, ровно ли стоят рейки.',
    'The board rails slide onto the rods and the boards stack on top of each other. Move them without force; if they stick, check the rails are straight.',
  ],
  'p.frame-stack.rails2': ['Жоғарғы 4 рейканы кигіз', 'Надень 4 верхние рейки', 'Slide on the 4 upper rails'],
  'p.frame-stack.upper': [
    'Board 2 + Board 3 блогын орнына түсір',
    'Опусти блок Board 2 + Board 3',
    'Lower the Board 2 + Board 3 stack into place',
  ],
  'p.frame-stack.rails1': ['Төменгі 4 рейканы кигіз', 'Надень 4 нижние рейки', 'Slide on the 4 lower rails'],
  'coach.step.frame-stack': [
    'Рейкалар өзектерге кигізіледі, платалар бірінің үстіне бірі тұрады. Кептелсе — баспа, рейкаларды тексер.',
    'Рейки надеваются на стержни, платы встают друг над другом. Если заедает — не дави, проверь рейки.',
    "The rails slide onto the rods and the boards stack up. If it sticks, don't force it — check the rails.",
  ],
};
