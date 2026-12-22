// Free build.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- free build
  'sbx.title': ['Еркін жинақ', 'Свободная сборка', 'Free build'],
  'sbx.left': ['Не қалды', 'Что осталось', 'What’s left'],
  'sbx.ask': ['Ұстаздан сұрау', 'Спросить наставника', 'Ask the coach'],
  'sbx.power': ['Қосып тексеру', 'Включить и проверить', 'Switch on and test'],
  'sbx.done': ['дайын', 'готово', 'done'],
  'sbx.fault': ['ақау', 'ошибка', 'fault'],
  'sbx.redo': ['Қайта жасау', 'Переделать', 'Redo'],
  'sbx.cancel': ['Үстелге оралу', 'Вернуться к верстаку', 'Back to the bench'],
  'sbx.reset': ['Еркін жинақты тазалау', 'Сбросить свободную сборку', 'Reset free build'],
  'sbx.intro': [
    'Мұнда ретті өзің таңдайсың. Мен кедергі жасамаймын, бірақ бірдеңе мүмкін болмаса — себебін түсіндіремін.|Мұнда қателесуге болады: соңында спутникті қос, мен нағыз құрылғыда не болатынын айтамын.',
    'Здесь порядок выбираешь ты. Я не мешаю, но если что-то физически невозможно — объясню почему.|Ошибки здесь разрешены: в конце включи спутник, и я скажу, что случилось бы на настоящем железе.',
    "Here you choose the order. I won't interfere, but if something is physically impossible I'll explain why.|Mistakes are allowed here: switch the satellite on at the end and I'll tell you what would happen on real hardware.",
  ],
  'sbx.pick': ['Тізімнен тапсырманы таңда.', 'Выбери задачу в списке.', 'Pick a task from the list.'],
  'sbx.ask.next': ['Қазір жасауға болады: {x}.', 'Сейчас можно сделать: {x}.', 'You can do this now: {x}.'],
  'sbx.ask.none': [
    'Бәрі жиналды. Қосып, тексер.',
    'Всё собрано. Включай и проверяй.',
    'Everything is built. Switch on and test.',
  ],
  'sbx.accepted': [
    'Мұнда бұл рұқсат — бірақ есіңде болсын, қосқанда тексеремін.',
    'Здесь это разрешено — но запомни, при включении я проверю.',
    "That's allowed here — but remember, I'll check it at power-on.",
  ],
  'sbx.final': [
    'Спутник сенің ретіңмен жиналды және жұмыс істейді.',
    'Спутник собран в твоём порядке и работает.',
    'The satellite is built in your order, and it works.',
  ],
  // ---- short task names
  'sbx.t.solder-header': ['Модульдерге pin header дәнекерлеу', 'Pin header на модули', 'Pin headers on the modules'],
  'sbx.t.solder-power': ['Board 1 қуат сымдары', 'Провода питания Board 1', 'Board 1 power wires'],
  'sbx.t.battery-out': ['DC-DC шығысы → Board 1', 'Выход DC-DC → Board 1', 'DC-DC output → Board 1'],
  // ---- task groups
  'sbx.cat.boards': ['Платалар мен модульдер', 'Платы и модули', 'Boards and modules'],
  'sbx.cat.frame': ['Қаңқа', 'Каркас', 'Frame'],
  'sbx.cat.power': ['Қуат', 'Питание', 'Power'],
  'sbx.cat.fasteners': ['Бекіткіштер мен сымдар', 'Крепёж и провода', 'Fasteners and wires'],
  // ---- power-on and diagnosis
  'sbx.diag.ok': [
    'Тексеру өтті: ақау жоқ. Қосамын.',
    'Проверка пройдена: ошибок нет. Включаю.',
    'Test passed: no faults. Switching on.',
  ],
  'sbx.diag.unfinished': [
    'Қосуға әлі ерте: дайын емес — {x}. Бұл ақау емес, жинақ әлі аяқталмаған.',
    'Включать пока рано: не готово — {x}. Это не поломка, просто сборка не закончена.',
    "Too early to switch on: not done yet — {x}. That's not a fault, the build just isn't finished.",
  ],
  'sbx.diag.faults': [
    'Нағыз құрылғыда ақаулар саны: {n}. Бір-бірлеп қарайық.',
    'На настоящем железе нашлись бы проблемы: {n}. Разберём по одной.',
    'On real hardware there would be problems: {n}. Let’s go through them one by one.',
  ],
  'sbx.diag.case': [
    'Электрика дұрыс, бірақ корпус әлі жабылмаған: {x}.',
    'Электрика в порядке, но корпус ещё не закрыт: {x}.',
    "The electrics are fine, but the case isn't closed yet: {x}.",
  ],
  'sbx.diag.fix': [
    'Түзетіп, қайта тексер: «Не қалды» тізімінен тапсырманы таңдап, «Қайта жасау» бас.',
    'Исправь и проверь снова: найди задачу в списке «Что осталось» и нажми «Переделать».',
    'Fix it and test again: find the task in the “What’s left” list and press Redo.',
  ],
  // ---- why a task is still locked
  'sbx.why.headersFirst': [
    'Алдымен модульдерге ажыратқыштарды дәнекерле: істікшесіз модуль Board 3-ке кірмейді.',
    'Сначала припаяй разъёмы к модулям: без штырей модуль не вставить в Board 3.',
    "Solder the headers to the modules first: without pins a module can't go into Board 3.",
  ],
  'sbx.why.board1Solder': [
    'Board 1-ді пластинаға қоймас бұрын толық дәнекерле: кейін астына паяльник жетпейді.',
    'Board 1 надо распаять полностью до установки на плиту: снизу потом не подлезть паяльником.',
    "Finish soldering Board 1 before it goes on the plate: you can't reach underneath with the iron later.",
  ],
  'sbx.why.boardsSolder': [
    'Ұстағыштар дайын платаларға қойылады: алдымен Board 2 мен Board 3-ті дәнекерле.',
    'Держатели ставятся на готовые платы: сначала распаяй Board 2 и Board 3.',
    'The holders go onto finished boards: solder Board 2 and Board 3 first.',
  ],
  'sbx.why.gpsFirst': [
    'Антенна GPS модуліне жабысады, ал ол әлі Board 3-те тұрған жоқ.',
    'Антенна клеится на GPS-модуль, а он ещё не стоит на Board 3.',
    "The antenna sticks onto the GPS module, which isn't on Board 3 yet.",
  ],
  'sbx.why.plateFirst': [
    'Өзектер Board 1 бар пластинадан өтеді — алдымен Board 1-ді пластинаға қой.',
    'Стержни проходят через плиту с Board 1 — сначала поставь Board 1 на плиту.',
    'The rods pass through the plate with Board 1 — put Board 1 on the plate first.',
  ],
  'sbx.why.rodsHolders': [
    'Қаңқаға өзектер мен ұстағыштары бар платалар керек.',
    'Для каркаса нужны стержни и платы с держателями.',
    'The frame needs the rods and the boards with their holders.',
  ],
  'sbx.why.jackFirst': [
    'Төменгі пластинадағы ұя және BMS-ке дәнекерленген сымдар керек.',
    'Нужны гнездо в нижней плите и провода, припаянные к BMS.',
    'This needs the jack in the bottom plate and the wires soldered to the BMS.',
  ],
  'sbx.why.switchFirst': [
    'Пластинадағы ажыратқыш пен BMS сымдары керек.',
    'Нужны выключатель в плите и провода на BMS.',
    'This needs the switch in the plate and the BMS wires.',
  ],
  'sbx.why.outFirst': [
    'Алдымен DC-DC кірісі (ажыратқыш арқылы) және қуат сымдары бар пластинадағы Board 1 керек.',
    'Сначала нужны вход DC-DC (через выключатель) и Board 1 на плите с проводами питания.',
    'First the DC-DC input (through the switch) and Board 1 on its plate with the power wires.',
  ],
  'sbx.why.packFirst': [
    'Панельдер төменгі секцияны жабады — алдымен оған аккумулятор блогын қой.',
    'Панели закрывают нижнюю секцию — сначала поставь туда батарейный блок.',
    'The panels close the lower section — put the battery pack in first.',
  ],
  'sbx.why.stackFirst': [
    'Джамперлер қаңқадағы платаларды жалғайды — алдымен қаңқаны жина.',
    'Перемычки соединяют платы в каркасе — сначала собери каркас.',
    'Jumpers link the boards inside the frame — build the frame first.',
  ],
  'sbx.why.jumpersFirst': [
    'Оргшыны астына кейін қол жетпейді — алдымен платаларды джамперлермен жалға.',
    'Под оргстекло потом не подлезть — сначала соедини платы перемычками.',
    "You can't reach under the plexiglass later — connect the jumpers first.",
  ],
  'sbx.why.topLast': [
    'Жоғарғы пластина — ең соңғы: алдымен жоғарғы секция панельдері мен GPS антеннасы.',
    'Верхняя плита — последняя: сначала панели верхней секции и антенна GPS.',
    'The top plate goes last: first the upper-section panels and the GPS antenna.',
  ],
  'sbx.why.testBoard3': [
    'Алдымен Board 3-ті дәнекерле — сосын оның датчиктерін тексеруге болады.',
    'Сначала распаяй Board 3 — потом её датчики можно проверить.',
    'Build Board 3 first — then its sensors can be tested.',
  ],
  'sbx.why.testBoard1': [
    'Алдымен Board 1-дің ажыратқыштарын дәнекерле.',
    'Сначала припаяй разъёмы Board 1.',
    "Solder Board 1's headers first.",
  ],
  'sbx.why.testBoard2': [
    'Алдымен Board 2-ні дәнекерле — сосын деректер жолын қадағалауға болады.',
    'Сначала распаяй Board 2 — потом можно проследить путь данных.',
    'Build Board 2 first — then the data path can be followed.',
  ],
  'sbx.why.voltCells': [
    'DC-DC-ні аккумуляторлардан баптаймыз: алдымен оларды ұстағышқа сал.',
    'DC-DC настраиваем от аккумуляторов: сначала вставь их в держатель.',
    'The DC-DC is set from the cells: put them into the holder first.',
  ],
  'sbx.why.packLast': [
    'Блокты төменгі секцияға қою үшін ол толық жиналуы керек: DC ұясы, DC-DC шығысы және каркас.',
    'Чтобы поставить блок в нижнюю секцию, он должен быть собран полностью: гнездо DC, выход DC-DC и каркас.',
    'To put the pack into the lower section it must be complete: DC jack, DC-DC output and the frame.',
  ],
  'sbx.why.testPower': [
    'Қуатты өлшеу үшін блок орнында және аккумуляторлар ішінде болуы керек.',
    'Чтобы измерить питание, блок должен стоять на месте, а аккумуляторы — внутри.',
    'To measure the power, the pack must be in place and the cells inside.',
  ],
};
