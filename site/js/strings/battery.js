// Chapter 5 — Battery pack: cells, DC-DC, BMS, wiring.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.battery': ['Аккумулятор блогы', 'Батарейный блок', 'Battery pack'],
  'coach.ch.battery.start': [
    'Қуат, басты бөлік: батарея блогы барлық платаларға энергия береді. Асықпаймыз: плюс — плюсқа, минус — минусқа.',
    'Питание, главное: батарейный блок даёт энергию всем платам. Не спешим: плюс к плюсу, минус к минусу.',
    'Power, the main part: the battery pack feeds every board. No rush: plus to plus, minus to minus.',
  ],
  'coach.ch.battery.end': [
    'Қуат жиналып, тексерілді. Корпусты жабу ғана қалды.',
    'Питание собрано и проверено. Осталось закрыть корпус.',
    "Power is built and checked. All that's left is closing the case.",
  ],
  // ---- battery-chain
  's.battery-chain.t': ['Қуат тізбегі', 'Цепь питания', 'Power chain'],
  's.battery-chain.x': [
    'Бұл бөлім ең маңыздысы: қуат сымдарындағы қате платаларды күйдіруі мүмкін. Тізбектің әр блогын бас — 3D-де сәйкес бөлшек жанады.',
    'Это самый важный раздел: ошибка в проводах питания может сжечь платы. Нажми на каждый блок цепи — в 3D подсветится нужная деталь.',
    'This is the most important part: a mistake in the power wiring can burn the boards. Tap each block of the chain — the matching part lights up in 3D.',
  ],
  's.battery-chain.warn': [
    'Алдымен бөлімді соңына дейін көр, содан кейін ғана дәнекерле.',
    'Сначала досмотри раздел до конца, и только потом паяй.',
    'Watch the whole section first, and only then solder.',
  ],
  'p.battery-chain.blocks': [
    'Диаграммадағы барлық блокты бас',
    'Нажми на все блоки диаграммы',
    'Tap every block of the diagram',
  ],
  'coach.step.battery-chain': [
    'Бұл ең маңызды бөлім: қуат сымдарындағы қате платаларды күйдіруі мүмкін. Сызбаның әр блогын бас — мен оны 3D-де көрсетемін.',
    'Это самый важный раздел: ошибка в проводах питания может сжечь платы. Нажми на каждый блок схемы — я покажу его в 3D.',
    "This is the most important part: a mistake in the power wiring can burn the boards. Tap each block of the diagram and I'll show it in 3D.",
  ],
  'dg.power.cap': [
    'Аккумуляторлар → BMS (артық зарядтаудан, терең разрядтан және қысқа тұйықталудан қорғайды) → ажыратқыш → DC-DC кернеуді 4,90–4,99 В-қа дейін төмендетеді → Board 1-дің VIN-і. Тұрақтандырғыш одан 3,3 В жасайды. DC ұясы BMS арқылы аккумуляторларды зарядтайды.',
    'Аккумуляторы → BMS (защищает от перезаряда, глубокого разряда и КЗ) → выключатель → DC-DC понижает напряжение до 4,90–4,99 В → VIN на Board 1. Стабилизатор делает из него 3,3 В для датчиков. Гнездо DC заряжает аккумуляторы через BMS.',
    'Cells → BMS (guards against overcharge, deep discharge and shorts) → switch → the DC-DC steps down to 4.90–4.99 V → VIN on Board 1. The regulator then makes 3.3 V for the sensors. The DC jack charges the cells through the BMS.',
  ],
  'blk.cells': ['3 × 18650', '3 × 18650', '3 × 18650'],
  'blk.cells.s': ['3S · 9–12,6 В', '3S · 9–12,6 В', '3S · 9–12.6 V'],
  'blk.bms': ['BMS 3S', 'BMS 3S', 'BMS 3S'],
  'blk.bms.s': ['қорғаныс', 'защита', 'protection'],
  'blk.jack': ['DC ұясы', 'Гнездо DC', 'DC jack'],
  'blk.jack.s': ['← зарядтау', '← зарядка', '← charging'],
  'blk.switch': ['Ажыратқыш', 'Выключатель', 'Switch'],
  'blk.switch.s': ['плюс сымында', 'в линии плюса', 'in the plus line'],
  'blk.dcdc': ['DC-DC LM2596', 'DC-DC LM2596', 'DC-DC LM2596'],
  'blk.dcdc.s': ['4,90–4,99 В (< 5 В)', '4,90–4,99 В (< 5 В)', '4.90–4.99 V (< 5 V)'],
  'blk.board1': ['Board 1', 'Board 1', 'Board 1'],
  'blk.board1.s': ['VIN · ESP32', 'VIN · ESP32', 'VIN · ESP32'],
  'blk.v33': ['3,3 В', '3,3 В', '3.3 V'],
  'blk.v33.s': ['LM1117 → датчиктер', 'LM1117 → датчики', 'LM1117 → sensors'],
  // ---- battery-cells
  's.battery-cells.t': ['Аккумуляторлар ұстағышқа', 'Аккумуляторы в держатель', 'Cells into the holder'],
  's.battery-cells.x': [
    'Аккумулятор блогы бөлшектелген күйде келеді: ұстағыштағы үш 18650 (3S), BMS 3S қорғаныс платасы және төмендеткіш DC-DC. Алдымен аккумуляторларды полярлығын қатаң сақтап сал: минус (тегіс ұшы) → серіппеге, плюс (ойықтары бар) → тегіс контактіге.',
    'Батарейный блок приходит не спаянным: три 18650 в держателе (3S), плата защиты BMS 3S и понижающий DC-DC. Сначала вставь аккумуляторы строго по полярности: минус (плоский торец) → к пружине, плюс (с выемками) → к плоскому контакту.',
    'The battery pack arrives unsoldered: three 18650 cells in a holder (3S), a 3S BMS board and a step-down DC-DC. First put the cells in strictly by polarity: minus (flat end) → to the spring, plus (with notches) → to the flat contact.',
  ],
  's.battery-cells.w': [
    'LiitoKala аккумуляторының плюсында әдеттегі томпақ жоқ — оны жиегіндегі ойықтарынан танисың. Ал минус жағы толығымен тегіс. Салмас бұрын ұяшықтағы белгілерді де тексер.',
    'У аккумуляторов LiitoKala на плюсе нет привычного выступа — его узнаёшь по выемкам по краю. Минус — полностью плоский торец. Перед установкой сверься и с маркировкой в отсеке.',
    'LiitoKala cells have no raised nub on the plus end — you recognise it by the recesses around the edge. The minus end is completely flat. Check the markings in the holder too before inserting.',
  ],
  'p.battery-cells.cells': [
    'Үш аккумуляторды полярлығы бойынша сал',
    'Вставь три аккумулятора по полярности',
    'Insert the three cells by polarity',
  ],
  'p.battery-cells.place': [
    'Блокты төменгі секцияға орнат',
    'Поставь блок в нижнюю секцию',
    'Place the pack into the lower section',
  ],
  'coach.step.battery-cells': [
    'Аккумулятор блогы бөлшектелген күйде келеді. Алдымен аккумуляторларды саламыз: тегіс ұшы — минус, серіппеге; ойықтары бар ұшы — плюс, тегіс контактіге.',
    'Батарейный блок приходит не спаянным. Сначала вставим аккумуляторы: плоский торец — минус, к пружине; торец с выемками — плюс, к плоскому контакту.',
    'The battery pack arrives unsoldered. First the cells go in: the flat end is minus, to the spring; the notched end is plus, to the flat contact.',
  ],
  'coach.q.cell': ['Аккумуляторды қалай саламыз?', 'Как вставить аккумулятор?', 'How does a cell go in?'],
  'coach.r.cell': [
    'Тегіс минусы — серіппеге, ойықтары бар плюсы — тегіс контактіге. Науадағы батырмамен аудар.',
    'Плоский минус — к пружине, плюс с выемками — к плоскому контакту. Переворачивай кнопкой в лотке.',
    'Flat minus to the spring, notched plus to the flat contact. Flip it with the button in the tray.',
  ],
  'coach.good.cell': ['Иә, полярлығы бойынша.', 'Да, по полярности.', 'Yes, by polarity.'],
  'm.cellWrong': [
    'Кері! Тегіс ұшы — минус, ол серіппеге тіреледі. Ойықтары бар ұшы — плюс, ол тегіс контактіге. Аккумуляторды аударып сал.',
    'Наоборот! Плоский торец — минус, он к пружине. Торец с выемками — плюс, к плоскому контакту. Переверни аккумулятор.',
    'Backwards! The flat end is minus and goes to the spring. The end with notches is plus and goes to the flat contact. Flip the cell.',
  ],
  // ---- battery-volt
  's.battery-volt.t': ['DC-DC шығысын баптау', 'Настройка выхода DC-DC', 'Setting the DC-DC output'],
  's.battery-volt.x': [
    'Ең алдымен, әлі дәнекерлемей тұрып, DC-DC-ні баптаймыз. DC-DC кірісін аккумулятор контактілеріне тигізіп, саусақпен басып тұрамыз — әзірге дәнекерлемейміз. Мультиметр щуптары — шығысқа. Жаңа DC-DC аккумулятордағыдай дерлік кернеу береді — мұнда 12,19 В; баптауға дейін бұл плата үшін өлімге тең. Көк текше — потенциометр, оның жез бұрандасы кернеуді белгілейді. Төмендету жағына 4,90–4,99 В-қа дейін бұраймыз, ең жақсысы 4,95 В.',
    'Первым делом, ещё до всякой пайки, настраиваем DC-DC. Вход DC-DC прикладываем к контактам аккумуляторов и прижимаем пальцами — паять пока не нужно. Щупы мультиметра — на выход. Новый DC-DC выдаёт почти полное напряжение аккумуляторов — здесь 12,19 В; до настройки для платы это смертельно. Синий кубик — потенциометр, его латунный винт задаёт напряжение. Крутим на понижение до 4,90–4,99 В, идеально 4,95 В.',
    'First of all, before any soldering, we set up the DC-DC. Press the DC-DC input against the battery contacts with your fingers — no soldering yet. Multimeter probes go on the output. A new DC-DC outputs almost the full battery voltage — 12.19 V here; before it is set, that is deadly for the board. The blue cube is the potentiometer; its brass screw sets the voltage. Turn it down to 4.90–4.99 V, ideally 4.95 V.',
  ],
  's.battery-volt.w': [
    '5-ке жақын болған сайын жақсы, бірақ дәл 5 В және одан жоғары болмауы керек. Бұранданы төмендету жағына аздап бұра, әр бұрағаннан кейін экранға қара. Кішкентай бұрағышпен бұраған дұрыс.',
    'Чем ближе к 5, тем лучше, но ровно 5 В и выше быть не должно. Крути винт на понижение понемногу и после каждого поворота смотри на экран. Лучше маленькой отвёрткой.',
    'Closer to 5 is better, but never 5 V or more. Turn the screw down a little at a time and check the display after each turn. A small screwdriver works best.',
  ],
  'p.battery-volt.adjust': ['Кернеуді 4,90–4,99 В етіп қой', 'Выставь 4,90–4,99 В', 'Set 4.90–4.99 V'],
  'p.battery-volt.press': [
    'DC-DC кірісін аккумулятор контактілеріне бас: IN+ плюсқа, IN− минусқа',
    'Прижми вход DC-DC к контактам аккумуляторов: IN+ к плюсу, IN− к минусу',
    'Press the DC-DC input onto the battery contacts: IN+ to plus, IN− to minus',
  ],
  'p.battery-volt.predict': ['Нәтижені болжа', 'Предскажи результат', 'Predict the result'],
  'coach.step.battery-volt': [
    'Ең алдымен, әлі дәнекерлемей тұрып, DC-DC-ні баптаймыз. Оның кірісін аккумулятор контактілеріне саусақпен бас.|Жаңа DC-DC аккумулятордағыдай дерлік кернеу береді — мұнда 12,19 В. Көк текшедегі жез бұранданы 4,90–4,99 В-қа дейін төмендет.',
    'Первым делом, ещё до пайки, настроим DC-DC. Прижми его вход пальцами к контактам аккумуляторов.|Новый DC-DC выдаёт почти полное напряжение аккумуляторов — здесь 12,19 В. Латунным винтом на синем кубике понижай до 4,90–4,99 В.',
    'First of all, before any soldering, we set the DC-DC. Press its input onto the battery contacts with your fingers.|A new DC-DC outputs almost the full battery voltage — 12.19 V here. Turn the brass screw on the blue cube down to 4.90–4.99 V.',
  ],
  // ---- battery-bms
  's.battery-bms.t': ['BMS сымдары', 'Провода BMS', 'BMS wires'],
  's.battery-bms.x': [
    'Сымдарды BMS-ке оның таңбалауына қатаң сәйкес дәнекерлейміз. Сым ұшын стриппермен тістеп, оқшаулауын 5 мм-дей алып тастаймыз, мыс талшықтарын бұрап, қалайылаймыз — сонда сым тарқамайды, дәнекерлеу бір секундта бітеді.',
    'Провода к BMS паяем строго по маркировке на плате. Конец провода надкусываем стриппером и снимаем изоляцию примерно на 5 мм, скручиваем жилы и облуживаем — так медь не распушится, а пайка займёт секунду.',
    "Solder the wires to the BMS strictly by its markings. Nip the wire end with the stripper, pull off about 5 mm of insulation, twist the strands and tin them — the copper won't fray and each joint takes a second.",
  ],
  's.battery-bms.w': [
    'BMS: 0V, 4.2V, 8.4V, 12.6V алаңшалары аккумуляторларға жалғанады. Төмендегі қызыл сымдар төменгі пластинаға — ажыратқыш пен DC ұясына барады.',
    'BMS: площадки 0V, 4.2V, 8.4V и 12.6V соединяются с аккумуляторами. Красные провода снизу уходят к нижней плите — к выключателю и гнезду DC.',
    'BMS: the 0V, 4.2V, 8.4V and 12.6V pads connect to the cells. The red wires at the bottom run to the bottom plate — to the switch and the DC jack.',
  ],
  's.battery-bms.warn': [
    'Полярлықты шатастыру платаны да, аккумуляторларды да істен шығаруы мүмкін.',
    'Перепутанная полярность может вывести из строя и плату, и аккумуляторы.',
    'Reversed polarity can destroy both the board and the cells.',
  ],
  'p.battery-bms.strip': ['4 сымның ұшын тазарт', 'Зачисти концы 4 проводов', 'Strip the 4 wire ends'],
  'p.battery-bms.tin': ['Бұрап, қалайыла', 'Скрути и облуди', 'Twist and tin'],
  'p.battery-bms.route': [
    'Әр сымды өз алаңшасына: 0V, 4.2V, 8.4V, 12.6V',
    'Каждый провод — на свою площадку: 0V, 4.2V, 8.4V, 12.6V',
    'Each wire to its own pad: 0V, 4.2V, 8.4V, 12.6V',
  ],
  'p.battery-bms.solder': ['Дәнекерле', 'Припаяй', 'Solder them'],
  'coach.step.battery-bms': [
    'DC-DC бапталды — енді ғана бүкіл блокты схема бойынша дәнекерлейміз: аккумуляторлар → BMS → ажыратқыш → DC-DC → Board 1.|BMS-ке сымдар жазулары бойынша: 0V, 4.2V, 8.4V, 12.6V. Шатастырсаң, плата да, аккумуляторлар да күйіп кетуі мүмкін.',
    'DC-DC настроен — только теперь паяем весь блок по схеме: аккумуляторы → BMS → выключатель → DC-DC → Board 1.|Провода к BMS — строго по подписям: 0V, 4.2V, 8.4V, 12.6V. Перепутаешь — можно сжечь и плату, и аккумуляторы.',
    'The DC-DC is set — only now do we solder the whole pack by the diagram: cells → BMS → switch → DC-DC → Board 1.|Wires to the BMS strictly by the labels: 0V, 4.2V, 8.4V, 12.6V. Mix them up and you can burn both the board and the cells.',
  ],
  // ---- battery-jack
  's.battery-jack.t': ['DC ұясының клеммалары', 'Клеммы гнезда DC', 'DC jack terminals'],
  's.battery-jack.x': [
    'BMS-тен келген екі сымды DC ұясының бұрандалы клеммаларына енгізіп, бұрағышпен қатайтамыз. Тартып көр — сым шығып кетпеуі керек.',
    'Два провода от BMS заводим в винтовые клеммы гнезда DC и затягиваем отвёрткой. Потяни — провод не должен выходить.',
    "Feed the two wires from the BMS into the DC jack's screw terminals and tighten them. Tug each one — it must not come out.",
  ],
  'p.battery-jack.route': ['P+ → «+», P− → «−»', 'P+ → «+», P− → «−»', 'P+ → "+", P− → "−"'],
  'p.battery-jack.screw': ['Клемма бұрандаларын қатайт', 'Затяни винты клемм', 'Tighten the terminal screws'],
  'p.battery-jack.tug': ['Әр сымды тартып көр', 'Потяни каждый провод', 'Tug each wire'],
  'coach.step.battery-jack': [
    'BMS-тен шыққан екі сым DC ұясының бұрандалы клеммаларына барады. Бұрағаннан кейін әр сымды міндетті түрде тартып көр.',
    'Два провода от BMS идут в винтовые клеммы гнезда DC. После затяжки обязательно потяни каждый провод.',
    "Two wires from the BMS go into the DC jack's screw terminals. After tightening, always tug each wire.",
  ],
  // ---- battery-switch
  's.battery-switch.t': ['Ажыратқыш және DC-DC кірісі', 'Выключатель и вход DC-DC', 'Switch and DC-DC input'],
  's.battery-switch.x': [
    'BMS-тен келген қызыл сым төменгі пластинадағы ажыратқышқа барады. Ажыратқыштан — DC-DC IN+. BMS минусі — DC-DC IN−. DC ұясы сол пластинада, жанында тұр.',
    'Красный провод от BMS идёт к выключателю на нижней плите. От выключателя — на DC-DC IN+. Минус BMS — на DC-DC IN−. Гнездо DC стоит рядом, на той же плите.',
    'The red wire from the BMS goes to the switch on the bottom plate. From the switch on to DC-DC IN+. BMS minus goes to DC-DC IN−. The DC jack sits next to it on the same plate.',
  ],
  'p.battery-switch.route': [
    'Үш сымды тізбек бойынша жалға',
    'Подключи три провода по цепи',
    'Connect the three wires along the chain',
  ],
  'p.battery-switch.solder': ['Дәнекерле', 'Припаяй', 'Solder them'],
  'coach.step.battery-switch': [
    'BMS плюсі ажыратқыш арқылы DC-DC кірісіне барады, минусы — бірден IN−-ке. OUT шығысына әзірге тимейміз.',
    'Плюс от BMS идёт через выключатель на вход DC-DC, минус — сразу на IN−. Выход OUT пока не трогаем.',
    'BMS plus runs through the switch to the DC-DC input, minus goes straight to IN−. Leave OUT alone for now.',
  ],
  // ---- battery-trace
  's.battery-trace.t': ['Соңғы тексеру', 'Финальная проверка', 'Final check'],
  's.battery-trace.x': [
    'Сымдарды схемамен тағы бір рет тексер: әр сым қайдан шығып, қайда баратынын саусағыңмен жүргізіп шық. Плюс — плюсқа, минус — минусқа.',
    'Ещё раз проверь провода по схеме: проведи пальцем по каждому проводу — откуда он выходит и куда приходит. Плюс к плюсу, минус к минусу.',
    'Check the wiring against the diagram once more: trace every wire with your finger, from where it starts to where it ends. Plus to plus, minus to minus.',
  ],
  'p.battery-trace.trace': [
    'Әр сымның үстінен жүргіз немесе бас',
    'Проведи курсором или нажми на каждый провод',
    'Hover over or tap every wire',
  ],
  'coach.step.battery-trace': [
    'Әрі қарай жалғамас бұрын бәрін сызбамен тексереміз. Әр сымды жүргізіп шық — қайдан шығып, қайда барады.',
    'Прежде чем идти дальше, проверим всё по схеме. Проведи по каждому проводу — откуда он и куда.',
    'Before going on, we check everything against the diagram. Run along each wire — where it starts and where it ends.',
  ],
  // ---- battery-out
  's.battery-out.t': ['DC-DC → ESP32: полярлық', 'DC-DC → ESP32: полярность', 'DC-DC → ESP32: polarity'],
  's.battery-out.x': [
    'DC-DC шығысын Board 1-дің қуат сымдарына жалғаймыз: OUT+ → VIN, OUT− → GND. Корпусты жабуға кедергі болмас үшін сымдарды рейкалардың бойымен жатқызамыз.',
    'Выход DC-DC подключаем к проводам питания Board 1: OUT+ → VIN, OUT− → GND. Провода укладываем вдоль реек, чтобы они не мешали закрыть корпус.',
    "Connect the DC-DC output to the Board 1 power wires: OUT+ → VIN, OUT− → GND. Route the wires along the rails so they don't block the case.",
  ],
  's.battery-out.warn': [
    'Кері қоссаң, ESP32 күйіп кетеді.',
    'Перепутаешь — ESP32 сгорит.',
    'Swap them and the ESP32 burns out.',
  ],
  'p.battery-out.route': [
    'Қызылды OUT+-ке, қараны OUT−-ке',
    'Красный на OUT+, чёрный на OUT−',
    'Red to OUT+, black to OUT−',
  ],
  'p.battery-out.solder': ['Дәнекерле', 'Припаяй', 'Solder them'],
  'coach.step.battery-out': [
    'Енді DC-DC шығысын Board 1 сымдарына жалғаймыз. Мұндағы қате ең қымбатқа түседі — ESP32 күйіп кетеді.',
    'Теперь выход DC-DC к проводам Board 1. Здесь ошибка стоит дороже всего — ESP32 сгорит.',
    'Now the DC-DC output to the Board 1 wires. A mistake here costs the most — the ESP32 burns out.',
  ],
  'coach.q.out': [
    'Қай сым DC-DC-нің қай шығысына?',
    'Какой провод на какой выход DC-DC?',
    'Which wire goes to which DC-DC output?',
  ],
  'coach.r.out': [
    'Қызылы — OUT+-ке, қарасы — OUT−-ке.',
    'Красный — на OUT+, чёрный — на OUT−.',
    'Red to OUT+, black to OUT−.',
  ],
  'coach.good.out': [
    'Дұрыс: OUT+ → VIN, OUT− → GND.',
    'Верно: OUT+ → VIN, OUT− → GND.',
    'Right: OUT+ → VIN, OUT− → GND.',
  ],
  'dg.outpol.cap': [
    'OUT+ → VIN, OUT− → GND. Плюс пен минусқа әр түрлі түсті сым ал (мысалы, қызыл және қара) — сонда шатастырмайсың. Бір түсті сым болса, минусты бірден белгілеп қой.',
    'OUT+ → VIN, OUT− → GND. Для плюса и минуса бери провода разного цвета (например, красный и чёрный) — так не перепутаешь. Если провода одного цвета, сразу пометь минус.',
    "OUT+ → VIN, OUT− → GND. Use different wire colours for plus and minus (red and black, say) so you can't mix them up. If both wires are the same colour, mark the minus right away.",
  ],
  // ---- battery-rules
  's.battery-rules.t': ['Қуат қауіпсіздігінің ережелері', 'Правила безопасности питания', 'Power safety rules'],
  's.battery-rules.x': ['Әр ережені оқып, белгіле.', 'Прочитай и отметь каждое правило.', 'Read and tick each rule.'],
  's.battery-rules.warn': [
    'Екі қуат көзі бір уақытта қосылса, ток минус сым арқылы күтпеген жолмен жүреді. Біздің бір спутникте осыдан DC-DC пен ESP32 арасындағы минус сым күйіп кетті.',
    'Если подключены два источника питания сразу, ток идёт по минусовому проводу непредусмотренным путём. На одном нашем спутнике из-за этого сгорел минусовой провод между DC-DC и ESP32.',
    "With two power sources connected at once, current flows through the ground wire along a path it wasn't meant for. On one of our satellites this burned the ground wire between the DC-DC and the ESP32.",
  ],
  'p.battery-rules.rules': ['4 ережені белгіле', 'Отметь 4 правила', 'Tick the 4 rules'],
  'coach.step.battery-rules': [
    'Спутникті сақтайтын төрт ереже. Әрқайсысын оқып, белгіле.',
    'Четыре правила, которые берегут спутник. Прочитай каждое и отметь.',
    'Four rules that keep the satellite safe. Read each one and tick it.',
  ],
  'tk.r1': [
    'USB арқылы бағдарлама жүктеу — тек спутник сөндірулі кезде',
    'Прошивка по USB — только при выключенном спутнике',
    'Flash over USB only with the satellite switched OFF',
  ],
  'tk.r2': [
    'DC ұясы арқылы зарядтау — тек спутник сөндірулі кезде',
    'Зарядка через гнездо DC — только при выключенном спутнике',
    'Charge through the DC jack only with the satellite OFF',
  ],
  'tk.r3': [
    'USB мен зарядтағышты ешқашан бір уақытта қоспа',
    'Никогда не подключай USB и зарядку одновременно',
    'Never connect USB and the charger at the same time',
  ],
  'tk.r4': [
    'Тек жиынтықтағы зарядтағышпен зарядта',
    'Заряжай только зарядкой из комплекта',
    'Charge only with the kit charger',
  ],
  // ---- battery-pack
  's.battery-pack.t': ['Блок төменгі секцияға', 'Блок в нижнюю секцию', 'Pack into the lower section'],
  's.battery-pack.x': [
    'Батарея блогын каркастың төменгі секциясына орнатамыз — тіке, соңына дейін.',
    'Ставим батарейный блок в нижнюю секцию каркаса — ровно, до упора.',
    'Put the battery pack into the lower section of the frame — straight, all the way down.',
  ],
  'p.battery-pack.place': [
    'Блокты төменгі секцияға орнат',
    'Поставь блок в нижнюю секцию',
    'Put the pack into the lower section',
  ],
  'coach.step.battery-pack': [
    'Блокты төменгі секцияға тіке, соңына дейін орнат.',
    'Поставь блок в нижнюю секцию — ровно, до упора.',
    'Put the pack into the lower section — straight, all the way down.',
  ],
};
