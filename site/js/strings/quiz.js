// Understanding checks: qz.<idea>.q<n> + .a0 (right) .a1 .a2 (hard only), .why, .know (end screen); predictions.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- idea: boards
  'qz.boards.q1': ['Спутникке Board 2 не үшін керек?', 'Зачем спутнику Board 2?', 'What is Board 2 for?'],
  'qz.boards.q1.a0': [
    'Деректерді microSD-ге жазып, LoRa радиосы арқылы жіберу үшін',
    'Записывать данные на microSD и передавать их по радио LoRa',
    'To save data to microSD and send it over LoRa radio',
  ],
  'qz.boards.q1.a1': [
    'Қысым мен температураны өлшеу үшін',
    'Измерять давление и температуру',
    'To measure pressure and temperature',
  ],
  'qz.boards.q1.a2': [
    'Аккумулятор кернеуін төмендету үшін',
    'Понижать напряжение аккумуляторов',
    'To lower the battery voltage',
  ],
  'qz.boards.q2': ['Board 3 не істейді?', 'Что делает Board 3?', 'What does Board 3 do?'],
  'qz.boards.q2.a0': ['Онда датчиктер мен GPS тұр', 'На ней датчики и GPS', 'It carries the sensors and the GPS'],
  'qz.boards.q2.a1': [
    'Бұл — ESP32 негізіндегі борттық компьютер',
    'Это бортовой компьютер на ESP32',
    'It is the ESP32 flight computer',
  ],
  'qz.boards.q2.a2': ['Деректерді microSD-де сақтайды', 'Хранит данные на microSD', 'It stores data on microSD'],
  'qz.boards.why': [
    'Board 1 — ESP32 борттық компьютері, Board 2 — microSD пен LoRa радиосы, Board 3 — датчиктер мен GPS.',
    'Board 1 — бортовой компьютер на ESP32, Board 2 — microSD и радио LoRa, Board 3 — датчики и GPS.',
    'Board 1 is the ESP32 flight computer, Board 2 is microSD and LoRa radio, Board 3 is the sensors and GPS.',
  ],
  'qz.boards.know': [
    'Спутник неден тұрады: Board 1 — компьютер, Board 2 — жад пен радио, Board 3 — датчиктер мен GPS.',
    'Из чего состоит спутник: Board 1 — компьютер, Board 2 — память и радио, Board 3 — датчики и GPS.',
    'What the satellite is made of: Board 1 the computer, Board 2 memory and radio, Board 3 sensors and GPS.',
  ],
  'qz.boards.e': ['Board 3 не істейді?', 'Что делает Board 3?', 'What does Board 3 do?'],
  'qz.boards.e.a0': [
    'Сезеді: жарық, жылу, қозғалыс',
    'Чувствует: свет, тепло, движение',
    'It feels: light, warmth, motion',
  ],
  'qz.boards.e.a1': ['Энергия береді', 'Даёт энергию', 'It gives energy'],
  // ---- idea: legs
  'qz.legs.q1': [
    'Ажыратқыштың ұзын ұштары неге төмен қарайды?',
    'Почему длинные ножки разъёма смотрят вниз?',
    'Why do the long legs of the header point down?',
  ],
  'qz.legs.q1.a0': [
    'Олар платадан өтіп, астынан дәнекерленеді',
    'Они пройдут через плату и будут припаяны снизу',
    'They go through the board and get soldered underneath',
  ],
  'qz.legs.q1.a1': [
    'Модуль жоғарырақ тұрып, қызбайды',
    'Так модуль стоит выше и не греется',
    'So the module sits higher and stays cool',
  ],
  'qz.legs.q1.a2': [
    'Ұзын ұштар секіргіштерге керек',
    'Длинные ножки нужны для перемычек',
    'The long legs are for the jumpers',
  ],
  'qz.legs.q2': [
    'Неге алдымен бір шеткі істікшені ғана бекітеміз?',
    'Зачем сначала прихватить только один крайний пин?',
    'Why tack just one end pin first?',
  ],
  'qz.legs.q2.a0': [
    'Ажыратқыш бір нүктеде тұрғанда, оны түзетуге болады',
    'Пока разъём держится на одной точке, его можно выровнять',
    'While the header hangs on one joint you can still straighten it',
  ],
  'qz.legs.q2.a1': ['Сонда дәнекер тезірек суиды', 'Так припой быстрее остывает', 'So the solder cools faster'],
  'qz.legs.q2.a2': [
    'Бір істікше бүкіл қуатты өткізеді',
    'Один пин проводит всё питание',
    'One pin carries all the power',
  ],
  'qz.legs.why': [
    'Қысқа ұштары модульге кіреді, ұзындары төмен қарап, кейін платадан өтеді. Бір істікшеден бастасаң, ажыратқыш қисық қатып қалмайды: оны бір нүктеде ұстап тұрып түзете аласың.',
    'Короткие ножки входят в модуль, длинные смотрят вниз и потом пройдут через плату. Если начать с одного пина, разъём не застынет криво: пока он держится на одной точке, его можно выровнять.',
    "Short legs go into the module, long ones point down and later pass through the board. Starting with one pin means the header can't set crooked: while it hangs on one joint you can still straighten it.",
  ],
  'qz.legs.know': [
    'Қысқа ұштары — модульге, ұзындары — платадан; алдымен бір істікше, сосын түзету.',
    'Короткие ножки — в модуль, длинные — через плату; сначала один пин, потом выровнять.',
    'Short legs into the module, long ones through the board; one pin first, then straighten.',
  ],
  // ---- idea: joint
  'qz.joint.q1': [
    'Жақсы дәнекер неге жылтыр конус болады?',
    'Почему хорошая пайка — блестящий конус?',
    'Why is a good joint a shiny cone?',
  ],
  'qz.joint.q1.a0': [
    'Дәнекер алаңша мен істікшеге жайылды: байланыс сенімді',
    'Припой растёкся по площадке и пину: контакт надёжный',
    'The solder flowed over the pad and the pin: a reliable contact',
  ],
  'qz.joint.q1.a1': [
    'Жылтыр — дәнекер аз деген сөз',
    'Блеск значит, что припоя мало',
    'Shine means there is too little solder',
  ],
  'qz.joint.q1.a2': [
    'Конус істікшелер корпусқа тимеуі үшін керек',
    'Конус нужен, чтобы пины не касались корпуса',
    'The cone keeps the pins off the case',
  ],
  'qz.joint.q2': [
    'Паяльник ұшын контактіде неге 2–3 секундтан артық ұстамайды?',
    'Почему жало не держат на контакте дольше 2–3 секунд?',
    'Why not keep the tip on a joint longer than 2–3 seconds?',
  ],
  'qz.joint.q2.a0': ['Модульді қыздырып жібермеу үшін', 'Чтобы не перегреть модуль', "So the module doesn't overheat"],
  'qz.joint.q2.a1': [
    'Дәнекер конус болып қатпауы үшін',
    'Чтобы припой не застыл конусом',
    "So the solder doesn't set as a cone",
  ],
  'qz.joint.q2.a2': ['Дәнекерді үнемдеу үшін', 'Чтобы сэкономить припой', 'To save solder'],
  'qz.joint.why': [
    'Жақсы дәнекер — тегіс, жылтыр конус: алаңша мен істікшені бірге қыздырып, дәнекер бер және аяма. Бірақ контактіні 2–3 секундтан артық қыздырма, модуль қызып кетеді.',
    'Хорошая пайка — гладкий блестящий конус: прогрей площадку и пин вместе, подай припой и не жалей его. Но не грей контакт дольше 2–3 секунд, чтобы не перегреть модуль.',
    "A good joint is a smooth, shiny cone: heat the pad and pin together, feed solder and don't be stingy. But don't heat a joint longer than 2–3 seconds, or the module overheats.",
  ],
  'qz.joint.know': [
    'Жақсы дәнекер — жылтыр конус, контактіге 2–3 секунд, дәнекерді аяма.',
    'Хорошая пайка — блестящий конус, 2–3 секунды на контакт, припоя не жалеть.',
    "A good joint is a shiny cone, 2–3 seconds per pad, don't be stingy with solder.",
  ],
  'qz.joint.e': ['Қай дәнекер дұрыс?', 'Какая пайка правильная?', 'Which joint is right?'],
  'qz.joint.e.a0': ['Тегіс, жылтыр конус', 'Гладкий блестящий конус', 'A smooth, shiny cone'],
  'qz.joint.e.a1': ['Күңгірт тамшы', 'Тусклая капля', 'A dull drop'],
  // ---- idea: usb
  'qz.usb.q1': [
    'ESP32-нің USB ұясы неге платаның шетіне қарайды?',
    'Почему USB-разъём ESP32 ставим к краю платы?',
    "Why does the ESP32's USB port face the board edge?",
  ],
  'qz.usb.q1.a0': [
    'Бағдарлама сол арқылы жүктеледі — кабель жетуі керек',
    'Через него загружается прошивка — кабель должен дотянуться',
    'The firmware goes in through it — the cable has to reach',
  ],
  'qz.usb.q1.a1': ['Сонда ESP32 жақсырақ суиды', 'Так ESP32 лучше охлаждается', 'So the ESP32 cools better'],
  'qz.usb.q1.a2': [
    'Платаның шеті — қуаттың минусы',
    'Край платы — это минус питания',
    'The board edge is the power minus',
  ],
  'qz.usb.q2': [
    'USB ұясы ортаға қараса не болады?',
    'Что будет, если USB-разъём смотрит к центру платы?',
    'What happens if the USB port faces the centre of the board?',
  ],
  'qz.usb.q2.a0': [
    'Кабель жалғанбайды, бағдарлама жүктелмейді',
    'Кабель не подключить, прошивку не загрузить',
    "The cable won't plug in, the firmware can't be loaded",
  ],
  'qz.usb.q2.a1': ['Қосқанда ESP32 күйіп кетеді', 'ESP32 сгорит при включении', 'The ESP32 burns at switch-on'],
  'qz.usb.q2.a2': [
    'Ештеңе, ұя екі жақтан да жұмыс істейді',
    'Ничего, разъём работает с обеих сторон',
    'Nothing, the port works either way',
  ],
  'qz.usb.why': [
    'USB — платаның шетіне: бағдарлама сол арқылы жүктеледі. Ішке қараса, кабель жалғанбайды.',
    'USB — к краю платы: через него загружается прошивка. Смотрит внутрь — кабель не подключить.',
    "USB toward the board edge: the firmware goes in through it. Facing inward, the cable can't be plugged in.",
  ],
  'qz.usb.know': [
    'ESP32-нің USB ұясы — платаның шетінде, бағдарлама сол арқылы жүктеледі.',
    'USB-разъём ESP32 — у края платы: через него загружается прошивка.',
    "The ESP32's USB port sits at the board edge: the firmware goes in through it.",
  ],
  // ---- idea: reg
  'qz.reg.q1': [
    'Тұрақтандырғышты кері қойсаң не болады?',
    'Что будет, если поставить стабилизатор наоборот?',
    'What happens if the regulator goes in backwards?',
  ],
  'qz.reg.q1.a0': [
    'Қысқа тұйықталу: ол қызып, күйіп кетуі мүмкін',
    'Короткое замыкание: он нагреется и может сгореть',
    'A short circuit: it heats up and can burn',
  ],
  'qz.reg.q1.a1': ['Датчиктер көбірек энергия алады', 'Датчики получат больше энергии', 'The sensors get more energy'],
  'qz.reg.q1.a2': ['Ештеңе, оның полярлығы жоқ', 'Ничего, у него нет полярности', 'Nothing, it has no polarity'],
  'qz.reg.q2': [
    'Board 1-де LM1117 тұрақтандырғышы не үшін керек?',
    'Зачем на Board 1 стабилизатор LM1117?',
    'What is the LM1117 regulator on Board 1 for?',
  ],
  'qz.reg.q2.a0': [
    '5 В-тан датчиктерге 3,3 В жасайды',
    'Делает 3,3 В для датчиков из 5 В',
    'It makes 3.3 V for the sensors from 5 V',
  ],
  'qz.reg.q2.a1': ['Аккумуляторларды зарядтайды', 'Заряжает аккумуляторы', 'It charges the cells'],
  'qz.reg.q2.a2': ['Деректерді Board 2-ге жібереді', 'Передаёт данные на Board 2', 'It sends data to Board 2'],
  'qz.reg.why': [
    'Тұрақтандырғыш 5 В-тан датчиктерге 3,3 В жасайды. Жазуы бар қара жағы — ESP32-ге, металы — конденсаторларға. Кері қойсаң — қысқа тұйықталу: ток жүктемені айналып өтіп, тура жолмен жүреді, бөлшек қызып, күйіп кетуі мүмкін.',
    'Стабилизатор делает 3,3 В для датчиков из 5 В. Чёрная сторона с надписью — к ESP32, металл — к конденсаторам. Наоборот — короткое замыкание: ток идёт напрямую, в обход нагрузки, деталь греется и может сгореть.',
    'The regulator makes 3.3 V for the sensors from 5 V. The black marked side faces the ESP32, the metal faces the capacitors. Backwards means a short circuit: the current takes a direct path past the load, and the part heats up and can burn.',
  ],
  'qz.reg.know': [
    'Тұрақтандырғыш: жазу — ESP32-ге, металл — конденсаторларға; кері қойсаң — қысқа тұйықталу.',
    'Стабилизатор: надпись к ESP32, металл к конденсаторам; наоборот — короткое замыкание.',
    'Regulator: label to the ESP32, metal to the capacitors; backwards is a short circuit.',
  ],
  'qz.reg.e': [
    'Бұл бөлшекті кері қойсаң не болады?',
    'Что будет, если поставить эту деталь наоборот?',
    'What happens if this part goes in backwards?',
  ],
  'qz.reg.e.a0': ['Ол қызып, күйіп кетеді', 'Она нагреется и сгорит', 'It heats up and burns'],
  'qz.reg.e.a1': ['Спутник жылдамырақ болады', 'Спутник станет быстрее', 'The satellite gets faster'],
  // ---- idea: cap
  'qz.cap.q1': [
    'Конденсатордың ұзын аяғын қайда қою керегін қалай білесің?',
    'Как понять, куда ставить длинную ножку конденсатора?',
    "How do you know where the capacitor's long leg goes?",
  ],
  'qz.cap.q1.a0': [
    'Дөңгелек тесікке — алаңшаның пішіні бойынша',
    'В круглое отверстие — по форме площадки',
    'Into the round hole — by the pad shape',
  ],
  'qz.cap.q1.a1': ['Платада «+» белгісі бар жерге', 'Туда, где на плате знак «+»', 'Where the board shows a "+"'],
  'qz.cap.q1.a2': ['Шаршы тесікке', 'В квадратное отверстие', 'Into the square hole'],
  'qz.cap.q2': [
    'Мұнда платадағы «+» белгісіне неге сенуге болмайды?',
    'Почему здесь нельзя верить знаку «+» на плате?',
    'Why can\'t you trust the "+" printed here?',
  ],
  'qz.cap.q2.a0': [
    'C1 мен C2 жанында ол шатастырады — дөңгелек пен шаршы алаңшаға қара',
    'Возле C1 и C2 он вводит в заблуждение — смотри на круглую и квадратную площадку',
    'Next to C1 and C2 it is misleading — go by the round and square pads',
  ],
  'qz.cap.q2.a1': [
    '«+» белгісі дәнекерлегенде өшіп қалады',
    'Знак «+» стирается при пайке',
    'The "+" rubs off when soldering',
  ],
  'qz.cap.q2.a2': [
    'Конденсаторға қалай тұрса да бәрібір',
    'Конденсатору всё равно, как стоять',
    "The capacitor doesn't care which way",
  ],
  'qz.cap.why': [
    'Ұзын аяғы (+) — дөңгелек тесікке, қысқасы (−, жолақты) — шаршы тесікке. C1 мен C2 жанындағы «+» шатастырады. Кері қойсаң, конденсатор қызып, ісініп кетуі мүмкін.',
    'Длинная ножка (+) — в круглое отверстие, короткая (−, с полоской) — в квадратное. Знак «+» возле C1 и C2 путает. Наоборот конденсатор нагреется и может вздуться.',
    'Long leg (+) into the round hole, short leg (−, striped) into the square one. The "+" near C1 and C2 is misleading. Backwards, the capacitor heats up and can bulge.',
  ],
  'qz.cap.know': [
    'Конденсатор: ұзын аяғы — дөңгелек алаңшаға, «+» белгісіне емес, пішінге қара.',
    'Конденсатор: длинная ножка — в круглую площадку; смотри на форму, а не на «+».',
    'Capacitor: long leg into the round pad; go by the shape, not the "+".',
  ],
  // ---- idea: sd
  'qz.sd.q1': [
    'microSD-ні неге платаның астынан қоямыз?',
    'Почему microSD ставим снизу платы?',
    'Why does the microSD go underneath the board?',
  ],
  'qz.sd.q1.a0': [
    'Оның аяқтары зауытта дәнекерленген: модуль астынан қойылады, істікшелер үстінен дәнекерленеді',
    'Его ножки уже припаяны на заводе: модуль ставится снизу, а пины пропаиваются сверху',
    'Its pins come factory-soldered: the module goes underneath and the pins are soldered from the top',
  ],
  'qz.sd.q1.a1': ['Астында карта жақсырақ суиды', 'Снизу карта лучше охлаждается', 'The card cools better underneath'],
  'qz.sd.q1.a2': [
    'Үстінде LoRa антеннасы кедергі жасайды',
    'Сверху мешает антенна LoRa',
    'The LoRa antenna is in the way on top',
  ],
  'qz.sd.q2': [
    'microSD-ні үстінен қойсаң не болады?',
    'Что будет, если поставить microSD сверху?',
    'What happens if the microSD goes on top?',
  ],
  'qz.sd.q2.a0': [
    'Модуль дұрыс отырмайды, аяқтары шығып тұрады',
    'Модуль не сядет как надо, ножки будут торчать',
    "The module won't seat properly, its pins stick out",
  ],
  'qz.sd.q2.a1': ['Деректер тезірек жазылады', 'Данные будут писаться быстрее', 'Data gets written faster'],
  'qz.sd.q2.a2': ['Ештеңе, айырмашылық жоқ', 'Ничего, разницы нет', 'Nothing, no difference'],
  'qz.sd.why': [
    'microSD — платаның астынан: модульдің аяқтары зауытта дәнекерленген, оларды үстінен дәнекерлейміз. Үстінен қойсаң, модуль дұрыс отырмайды.',
    'microSD — снизу платы: ножки модуля припаяны на заводе, их пропаиваем сверху. Сверху модуль не садится как надо.',
    "microSD goes underneath: its pins are factory-soldered and we solder them from the top. On top, the module won't seat properly.",
  ],
  'qz.sd.know': [
    'microSD — әр платада астынан қойылады, істікшелері үстінен дәнекерленеді.',
    'microSD всегда ставится снизу платы, а пины пропаиваются сверху.',
    'microSD always goes underneath the board; its pins are soldered from the top.',
  ],
  'qz.sd.e': [
    'microSD жадын платаның қай жағынан қоямыз?',
    'С какой стороны платы ставим память microSD?',
    'Which side of the board does the microSD memory go on?',
  ],
  'qz.sd.e.a0': ['Астынан', 'Снизу', 'Underneath'],
  'qz.sd.e.a1': ['Үстінен', 'Сверху', 'On top'],
  // ---- idea: i2c
  'qz.i2c.q1': [
    'Бес датчик I2C-тің екі сымында қалай жұмыс істейді?',
    'Как пять датчиков работают на двух проводах I2C?',
    'How do five sensors work on the two I2C wires?',
  ],
  'qz.i2c.q1.a0': [
    'Әрқайсысының өз мекенжайы бар, сондықтан бір-біріне кедергі жасамайды',
    'У каждого свой адрес, поэтому они не мешают друг другу',
    "Each has its own address, so they don't interfere",
  ],
  'qz.i2c.q1.a1': [
    'Олар бірдей нәрсені жібереді, сондықтан бәрібір',
    'Они передают одно и то же, поэтому им всё равно',
    "They all send the same thing, so it doesn't matter",
  ],
  'qz.i2c.q1.a2': [
    'Әрқайсысы шын мәнінде өз жеке сымын алады',
    'На самом деле каждый получает свой отдельный провод',
    'Each one actually gets its own separate wire',
  ],
  'qz.i2c.q2': ['I2C шинасының екі сымы қандай?', 'Какие два провода у шины I2C?', 'What are the two I2C wires?'],
  'qz.i2c.q2.a0': ['SDA — деректер және SCL — такт', 'SDA — данные и SCL — тактирование', 'SDA — data and SCL — clock'],
  'qz.i2c.q2.a1': ['RX және TX', 'RX и TX', 'RX and TX'],
  'qz.i2c.q2.a2': ['SCK және MOSI', 'SCK и MOSI', 'SCK and MOSI'],
  'qz.i2c.why': [
    'Бес датчиктің бәрі I2C шинасының екі сымына қосылған: SDA (деректер) және SCL (такт). Әр датчиктің өз мекенжайы бар, сондықтан олар бір-біріне кедергі жасамайды.',
    'Все пять датчиков сидят на двух проводах шины I2C: SDA (данные) и SCL (тактирование). У каждого датчика свой адрес, поэтому они не мешают друг другу.',
    "All five sensors share the two I2C wires: SDA (data) and SCL (clock). Each sensor has its own address, so they don't interfere.",
  ],
  'qz.i2c.know': [
    'I2C: көп датчик екі сымда (SDA, SCL), әрқайсысының өз мекенжайы бар.',
    'I2C: много датчиков на двух проводах (SDA, SCL), у каждого свой адрес.',
    'I2C: many sensors on two wires (SDA, SCL), each with its own address.',
  ],
  // ---- idea: spi
  'qz.spi.q1': [
    'ESP32 SPI арқылы кіммен сөйлесетінін қалай таңдайды: microSD пе, LoRa ма?',
    'Как ESP32 выбирает, с кем говорить по SPI: с microSD или с LoRa?',
    'How does the ESP32 choose whom to talk to over SPI: microSD or LoRa?',
  ],
  'qz.spi.q1.a0': [
    'Жеке CS сымымен: SD CS немесе LoRa NSS',
    'Отдельным проводом CS: SD CS или LoRa NSS',
    'With a separate CS wire: SD CS or LoRa NSS',
  ],
  'qz.spi.q1.a1': ['MOSI сымы арқылы', 'По проводу MOSI', 'Through the MOSI wire'],
  'qz.spi.q1.a2': ['I2C-дағыдай мекенжай бойынша', 'По адресу, как в I2C', 'By address, like I2C'],
  'qz.spi.q2': [
    'SD CS пен LoRa NSS сымдарын неге шатастыруға болмайды?',
    'Почему провода SD CS и LoRa NSS нельзя путать?',
    'Why must SD CS and LoRa NSS never be swapped?',
  ],
  'qz.spi.q2.a0': [
    'SCK, MOSI, MISO ортақ, ал CS кім тыңдайтынын таңдайды',
    'SCK, MOSI, MISO общие, а CS выбирает, кто слушает',
    'SCK, MOSI, MISO are shared, and CS picks who listens',
  ],
  'qz.spi.q2.a1': ['Олар арқылы 5 В қуат жүреді', 'По ним идёт питание 5 В', 'They carry the 5 V power'],
  'qz.spi.q2.a2': ['Бұл — антенна сымдары', 'Это провода антенны', 'They are the antenna wires'],
  'qz.spi.why': [
    'SCK, MOSI, MISO — ортақ сымдар: ESP32 оларды microSD-ге де, LoRa-ға да жібереді. Қай модульмен сөйлесетінін жеке CS сымы таңдайды: SD CS немесе LoRa NSS. Сондықтан бұл сымдарды шатастыруға болмайды.',
    'SCK, MOSI, MISO — общие линии: по ним ESP32 общается и с microSD, и с LoRa. С кем именно идёт обмен, выбирает отдельный провод CS: SD CS или LoRa NSS. Поэтому эти провода путать нельзя.',
    'SCK, MOSI and MISO are shared: the ESP32 uses them to talk to both microSD and LoRa. A separate CS line — SD CS or LoRa NSS — picks which one is listening, so never swap these wires.',
  ],
  'qz.spi.know': [
    'SPI: SCK, MOSI, MISO ортақ, ал әр модульдің өз CS сымы бар.',
    'SPI: SCK, MOSI, MISO общие, а у каждого модуля свой провод CS.',
    'SPI: SCK, MOSI, MISO shared, each module has its own CS wire.',
  ],
  // ---- idea: uart
  'qz.uart.q1': [
    'GPS ESP32-мен қай шина арқылы сөйлеседі?',
    'По какой шине GPS говорит с ESP32?',
    'Which bus does the GPS use to talk to the ESP32?',
  ],
  'qz.uart.q1.a0': ['UART: RX және TX', 'По UART: RX и TX', 'UART: RX and TX'],
  'qz.uart.q1.a1': ['Датчиктермен бірге I2C арқылы', 'По I2C вместе с датчиками', 'I2C, with the sensors'],
  'qz.uart.q1.a2': ['microSD-мен бірге SPI арқылы', 'По SPI вместе с microSD', 'SPI, with the microSD'],
  'qz.uart.q2': [
    'GPS пен ESP32-нің RX және TX қалай жалғанады?',
    'Как соединяются RX и TX у GPS и ESP32?',
    'How are RX and TX connected between the GPS and the ESP32?',
  ],
  'qz.uart.q2.a0': [
    'Айқастыра: біреуінің TX-і екіншісінің RX-іне',
    'Крест-накрест: TX одного — на RX другого',
    "Crossed: one side's TX to the other's RX",
  ],
  'qz.uart.q2.a1': ['RX — RX-ке, TX — TX-ке', 'RX к RX, TX к TX', 'RX to RX, TX to TX'],
  'qz.uart.q2.a2': ['Екеуі де GND-ге', 'Оба на GND', 'Both to GND'],
  'qz.uart.why': [
    'GPS жеке — UART арқылы сөйлеседі: біреуінің TX-і екіншісінің RX-іне барады.',
    'GPS общается отдельно — по UART: TX одного идёт на RX другого.',
    "The GPS talks separately, over UART: one side's TX goes to the other's RX.",
  ],
  'qz.uart.know': [
    'GPS — UART-та: TX → RX, RX ← TX.',
    'GPS — на UART: TX → RX, RX ← TX.',
    'The GPS is on UART: TX → RX, RX ← TX.',
  ],
  // ---- idea: screws
  'qz.screws.q1': [
    'Пластиктегі бұрандаларды неге артық күш салмай бұрайды?',
    'Почему винты в пластике закручивают без лишней силы?',
    'Why are screws in plastic tightened without extra force?',
  ],
  'qz.screws.q1.a0': [
    'Пластиктегі ойма оңай бұзылады',
    'Резьба в пластике легко срывается',
    'Threads in plastic strip easily',
  ],
  'qz.screws.q1.a1': ['Әйтпесе бұранда қызып кетеді', 'Иначе винт нагреется', 'Otherwise the screw heats up'],
  'qz.screws.q1.a2': ['Сонда батарея үнемделеді', 'Так экономится батарея', 'It saves the battery'],
  'qz.screws.q2': [
    'Өздігінен бұралатын бұрандаларды неге айқастыра бұрайды?',
    'Зачем закручивать саморезы крест-накрест?',
    'Why drive the self-tapping screws criss-cross?',
  ],
  'qz.screws.q2.a0': [
    'Сонда пластина қисаймай отырады',
    'Так пластина сядет без перекоса',
    'So the plate seats without tilting',
  ],
  'qz.screws.q2.a1': ['Сонда тезірек', 'Так быстрее', 'It is faster'],
  'qz.screws.q2.a2': ['Әйтпесе бұрандалар кірмейді', 'Иначе саморезы не войдут', "Otherwise the screws won't go in"],
  'qz.screws.why': [
    'Айқастыра: келесі бұранда — қарама-қарсы бұрышта, сонда пластина қисаймай отырады. Және артық күш салмай: пластиктегі ойма оңай бұзылады.',
    'Крест-накрест: следующий винт — в противоположном углу, так пластина сядет без перекоса. И без лишнего усилия: резьба в пластике легко срывается.',
    'Criss-cross: the next screw goes in the opposite corner, so the plate seats without tilting. And no extra force: threads in plastic strip easily.',
  ],
  'qz.screws.know': [
    'Пластиктегі бұрандалар — артық күшсіз, пластиналар — айқастыра.',
    'Винты в пластике — без лишней силы, пластины — крест-накрест.',
    'Screws in plastic without extra force, plates criss-cross.',
  ],
  'qz.screws.e': [
    'Пластиктегі бұрандаларды қалай бұрайды?',
    'Как закручивать винты в пластике?',
    'How should you tighten screws in plastic?',
  ],
  'qz.screws.e.a0': ['Ақырын, артық күшсіз', 'Аккуратно, без лишней силы', 'Gently, without extra force'],
  'qz.screws.e.a1': ['Барынша қатты', 'Как можно сильнее', 'As hard as you can'],
  // ---- idea: melt
  'qz.melt.q1': [
    'DC ұясын неге пластик ыстық кезде саламыз?',
    'Почему гнездо DC вставляем, пока пластик горячий?',
    'Why does the DC jack go in while the plastic is hot?',
  ],
  'qz.melt.q1.a0': [
    'Пластик суыған сайын ұяны қысып ұстайды — желім керек емес',
    'Остывая, пластик схватывает гнездо — клей не нужен',
    'As it cools the plastic grips the jack — no glue needed',
  ],
  'qz.melt.q1.a1': ['Ыстық пластик ток өткізеді', 'Горячий пластик проводит ток', 'Hot plastic conducts current'],
  'qz.melt.q1.a2': [
    'Ұя дәнекерлеу алдында қызуы үшін',
    'Чтобы гнездо нагрелось перед пайкой',
    'So the jack warms up before soldering',
  ],
  'qz.melt.q2': [
    'Пластикті балқытқанда не істеу керек?',
    'Что делать, пока плавишь пластик?',
    'What should you do while melting the plastic?',
  ],
  'qz.melt.q2.a0': [
    'Бөлмені желдету: балқыған пластик түтіндейді',
    'Проветривать комнату: плавленый пластик дымит',
    'Air the room: melted plastic smokes',
  ],
  'qz.melt.q2.a1': ['Паяльникті ұяда ұстап тұру', 'Держать паяльник на гнезде', 'Hold the iron on the jack'],
  'qz.melt.q2.a2': ['Тесікке желім тамызу', 'Капнуть клей в отверстие', 'Drip glue into the hole'],
  'qz.melt.why': [
    'DC ұясын пластик әлі ыстық кезде саламыз: суыған сайын ол ұяны қысып ұстайды. Балқыған пластик түтіндейді — бөлмені желдет.',
    'Гнездо DC вставляем, пока пластик ещё горячий: остывая, он схватывает гнездо. Плавленый пластик дымит — проветривай комнату.',
    'The DC jack goes in while the plastic is still hot: as it cools it grips the jack. Melted plastic smokes — air the room.',
  ],
  'qz.melt.know': [
    'DC ұясы ыстық пластикке салынады, ол суып, ұяны ұстайды; бөлмені желдет.',
    'Гнездо DC вставляется в горячий пластик: остывая, он держит гнездо; проветривай комнату.',
    'The DC jack goes into hot plastic, which grips it as it cools; air the room.',
  ],
  'qz.melt.e': [
    'Ұяны пластинаға қашан саламыз?',
    'Когда вставлять гнездо в плиту?',
    'When does the jack go into the plate?',
  ],
  'qz.melt.e.a0': ['Пластик ыстық кезде', 'Пока пластик горячий', 'While the plastic is hot'],
  'qz.melt.e.a1': ['Пластик суығанда', 'Когда пластик остыл', 'When the plastic has cooled'],
  // ---- idea: chain
  'qz.chain.q1': ['Қуат қандай ретпен жүреді?', 'В каком порядке идёт питание?', 'In what order does the power flow?'],
  'qz.chain.q1.a0': [
    'Аккумуляторлар → BMS → ажыратқыш → DC-DC → Board 1',
    'Аккумуляторы → BMS → выключатель → DC-DC → Board 1',
    'Cells → BMS → switch → DC-DC → Board 1',
  ],
  'qz.chain.q1.a1': [
    'Аккумуляторлар → DC-DC → BMS → Board 1',
    'Аккумуляторы → DC-DC → BMS → Board 1',
    'Cells → DC-DC → BMS → Board 1',
  ],
  'qz.chain.q1.a2': [
    'DC-DC → аккумуляторлар → ажыратқыш → Board 1',
    'DC-DC → аккумуляторы → выключатель → Board 1',
    'DC-DC → cells → switch → Board 1',
  ],
  'qz.chain.q2': ['BMS неден қорғайды?', 'От чего защищает BMS?', 'What does the BMS protect against?'],
  'qz.chain.q2.a0': [
    'Артық зарядтаудан, терең разрядтан және қысқа тұйықталудан',
    'От перезаряда, глубокого разряда и КЗ',
    'Overcharge, deep discharge and short circuits',
  ],
  'qz.chain.q2.a1': ['Жаңбыр мен шаңнан', 'От дождя и пыли', 'Rain and dust'],
  'qz.chain.q2.a2': ['Радио кедергілерінен', 'От помех радио', 'Radio interference'],
  'qz.chain.why': [
    'Аккумуляторлар → BMS (артық зарядтаудан, терең разрядтан және қысқа тұйықталудан қорғайды) → ажыратқыш → DC-DC → Board 1-дің VIN-і.',
    'Аккумуляторы → BMS (защищает от перезаряда, глубокого разряда и КЗ) → выключатель → DC-DC → VIN на Board 1.',
    'Cells → BMS (guards against overcharge, deep discharge and shorts) → switch → DC-DC → VIN on Board 1.',
  ],
  'qz.chain.know': [
    'Қуат тізбегі: аккумуляторлар → BMS → ажыратқыш → DC-DC → Board 1; BMS батареяны қорғайды.',
    'Цепь питания: аккумуляторы → BMS → выключатель → DC-DC → Board 1; BMS охраняет батарею.',
    'The power chain: cells → BMS → switch → DC-DC → Board 1; the BMS guards the battery.',
  ],
  'qz.chain.e': [
    'BMS — «батарея күзетшісі» — не істейді?',
    'Что делает BMS — «охранник батареи»?',
    'What does the BMS — the "battery guard" — do?',
  ],
  'qz.chain.e.a0': ['Батарейкаларды сақтайды', 'Бережёт батарейки', 'Looks after the batteries'],
  'qz.chain.e.a1': ['Деректерді Жерге жібереді', 'Передаёт данные на Землю', 'Sends data to Earth'],
  // ---- idea: cells
  'qz.cells.q1': [
    'LiitoKala аккумуляторының минусын қалай танимыз?',
    'Как узнать минус у аккумулятора LiitoKala?',
    'How do you recognise the minus of a LiitoKala cell?',
  ],
  'qz.cells.q1.a0': [
    'Минус — толық тегіс ұшы',
    'Минус — полностью плоский торец',
    'The minus is the completely flat end',
  ],
  'qz.cells.q1.a1': ['Минус — ойықтары бар ұшы', 'Минус — торец с выемками', 'The minus is the end with notches'],
  'qz.cells.q1.a2': ['Минус — томпағы бар ұшы', 'Минус — торец с выступом', 'The minus is the end with a bump'],
  'qz.cells.q2': [
    'Аккумулятордың тегіс ұшы қайда барады?',
    'Куда идёт плоский торец аккумулятора?',
    "Where does the cell's flat end go?",
  ],
  'qz.cells.q2.a0': ['Серіппеге', 'К пружине', 'To the spring'],
  'qz.cells.q2.a1': ['Тегіс контактіге', 'К плоскому контакту', 'To the flat contact'],
  'qz.cells.q2.a2': ['Бәрібір', 'Всё равно', "It doesn't matter"],
  'qz.cells.why': [
    'LiitoKala аккумуляторында плюсте әдеттегі томпақ жоқ — оны шетіндегі ойықтарынан танисың. Минус — толық тегіс ұшы, ол серіппеге барады.',
    'У аккумуляторов LiitoKala на плюсе нет привычного выступа — его узнаёшь по выемкам по краю. Минус — полностью плоский торец, он идёт к пружине.',
    'LiitoKala cells have no usual bump on the plus — you recognise it by the notches around the edge. The minus is the completely flat end, and it goes to the spring.',
  ],
  'qz.cells.know': [
    'LiitoKala: тегіс ұшы — минус, серіппеге; ойықтары бар ұшы — плюс.',
    'LiitoKala: плоский торец — минус, к пружине; торец с выемками — плюс.',
    'LiitoKala: the flat end is minus, to the spring; the notched end is plus.',
  ],
  'qz.cells.e': [
    'Батарейканың тегіс ұшын қайда қоямыз?',
    'Куда ставим плоский конец батарейки?',
    'Where does the flat end of the battery go?',
  ],
  'qz.cells.e.a0': ['Серіппеге', 'К пружинке', 'To the spring'],
  'qz.cells.e.a1': ['Тегіс пластинаға', 'К плоской пластинке', 'To the flat plate'],
  // ---- idea: dcdc
  'qz.dcdc.q1': [
    'DC-DC-ні неге 5,00-ге емес, 4,90–4,99 В-қа баптаймыз?',
    'Почему DC-DC настраиваем на 4,90–4,99 В, а не на 5,00?',
    'Why set the DC-DC to 4.90–4.99 V and not 5.00?',
  ],
  'qz.dcdc.q1.a0': [
    '5 В және одан жоғары болса, плата күйіп кетуі мүмкін',
    'При 5 В и выше плата может сгореть',
    'At 5 V or more the board can burn',
  ],
  'qz.dcdc.q1.a1': [
    '5 В-та аккумуляторлар зарядталмайды',
    'При 5 В аккумуляторы не зарядятся',
    "At 5 V the cells won't charge",
  ],
  'qz.dcdc.q1.a2': [
    'Мультиметр 4,99-дан көп көрсетпейді',
    'Мультиметр не показывает больше 4,99',
    "The multimeter can't show more than 4.99",
  ],
  'qz.dcdc.q2': [
    'DC-DC-ні неге блокты дәнекерлемей тұрып баптаймыз?',
    'Почему DC-DC настраиваем ещё до пайки блока?',
    'Why is the DC-DC set before the pack is soldered?',
  ],
  'qz.dcdc.q2.a0': [
    'Жаңа DC-DC аккумулятордағыдай дерлік кернеу береді — плата үшін бұл өлімге тең',
    'Новый DC-DC выдаёт почти полное напряжение аккумуляторов — для платы это смертельно',
    'A new DC-DC outputs almost the full battery voltage — deadly for the board',
  ],
  'qz.dcdc.q2.a1': [
    'Дәнекерлегеннен кейін бұранда бұралмайды',
    'После пайки винт не крутится',
    "After soldering the screw won't turn",
  ],
  'qz.dcdc.q2.a2': ['Сонда дәнекерлеу тезірек', 'Так быстрее паять', 'It makes soldering faster'],
  'qz.dcdc.why': [
    'Жаңа DC-DC аккумулятордағыдай дерлік кернеу береді — мұнда 12,19 В, плата үшін бұл өлімге тең. Сондықтан алдымен 4,90–4,99 В-қа дейін төмендетеміз: 5-ке неғұрлым жақын болса, соғұрлым жақсы, бірақ 5 В және одан жоғары болса, плата күйіп кетуі мүмкін.',
    'Новый DC-DC выдаёт почти полное напряжение аккумуляторов — здесь 12,19 В, для платы это смертельно. Поэтому сначала понижаем до 4,90–4,99 В: чем ближе к 5, тем лучше, но при 5 В и выше плата может сгореть.',
    'A new DC-DC outputs almost the full battery voltage — 12.19 V here, deadly for the board. So first we turn it down to 4.90–4.99 V: the closer to 5 the better, but at 5 V or more the board can burn.',
  ],
  'qz.dcdc.know': [
    'DC-DC блокты дәнекерлемей тұрып 4,90–4,99 В-қа бапталады, 5,00 және одан жоғары — болмайды.',
    'DC-DC настраивается до пайки блока на 4,90–4,99 В; 5,00 и выше — нельзя.',
    'The DC-DC is set to 4.90–4.99 V before the pack is soldered; 5.00 or more is not allowed.',
  ],
  'qz.dcdc.e': ['Тілше қайда тұруы керек?', 'Где должна стоять стрелка?', 'Where should the needle be?'],
  'qz.dcdc.e.a0': ['Жасыл аймақта', 'В зелёной зоне', 'In the green zone'],
  'qz.dcdc.e.a1': ['Қызыл аймақта', 'В красной зоне', 'In the red zone'],
  // ---- idea: outpol
  'qz.outpol.q1': [
    'OUT+ пен OUT−-ті шатастырсаң не болады?',
    'Что будет, если перепутать OUT+ и OUT−?',
    'What happens if OUT+ and OUT− are swapped?',
  ],
  'qz.outpol.q1.a0': ['ESP32 күйіп кетеді', 'ESP32 сгорит', 'The ESP32 burns'],
  'qz.outpol.q1.a1': [
    'Спутник жай қосылмайды, ештеңе болмайды',
    'Спутник просто не включится, ничего не случится',
    "The satellite just won't start, nothing else happens",
  ],
  'qz.outpol.q1.a2': [
    'Аккумуляторлар тезірек зарядталады',
    'Аккумуляторы зарядятся быстрее',
    'The cells charge faster',
  ],
  'qz.outpol.q2': ['DC-DC-нің OUT+ қайда барады?', 'Куда идёт OUT+ DC-DC?', "Where does the DC-DC's OUT+ go?"],
  'qz.outpol.q2.a0': ['Board 1-дің VIN-іне (+5V)', 'На VIN (+5V) Board 1', 'To VIN (+5V) on Board 1'],
  'qz.outpol.q2.a1': ['Board 1-дің GND-іне', 'На GND Board 1', 'To GND on Board 1'],
  'qz.outpol.q2.a2': ['Ажыратқышқа', 'На выключатель', 'To the switch'],
  'qz.outpol.why': [
    'OUT+ → VIN, OUT− → GND. Шатастырсаң — ESP32 күйіп кетеді.',
    'OUT+ → VIN, OUT− → GND. Перепутаешь — ESP32 сгорит.',
    'OUT+ → VIN, OUT− → GND. Swap them and the ESP32 burns.',
  ],
  'qz.outpol.know': [
    'DC-DC шығысы: OUT+ → VIN, OUT− → GND, әйтпесе ESP32 күйеді.',
    'Выход DC-DC: OUT+ → VIN, OUT− → GND, иначе ESP32 сгорит.',
    'DC-DC output: OUT+ → VIN, OUT− → GND, otherwise the ESP32 burns.',
  ],
  'qz.outpol.e': [
    'Қызыл сым (плюс) қайда барады?',
    'Куда идёт красный провод (плюс)?',
    'Where does the red wire (plus) go?',
  ],
  'qz.outpol.e.a0': ['Қызыл «+»-ке', 'К красному «+»', 'To the red "+"'],
  'qz.outpol.e.a1': ['Қара «−»-ке', 'К чёрному «−»', 'To the black "−"'],
  // ---- idea: rules
  'qz.rules.q1': [
    'USB мен зарядтағышты неге бір уақытта қосуға болмайды?',
    'Почему нельзя подключать USB и зарядку одновременно?',
    'Why must USB and the charger never be connected together?',
  ],
  'qz.rules.q1.a0': [
    'Ток минус сым арқылы күтпеген жолмен жүріп, оны күйдіруі мүмкін',
    'Ток пойдёт по минусовому проводу непредусмотренным путём и может его сжечь',
    'Current takes an unintended path through the ground wire and can burn it',
  ],
  'qz.rules.q1.a1': ['USB аккумуляторларды разрядтайды', 'USB разрядит аккумуляторы', 'USB drains the cells'],
  'qz.rules.q1.a2': ['Зарядтағыш бағдарламаны өшіреді', 'Зарядка сотрёт прошивку', 'The charger erases the firmware'],
  'qz.rules.q2': [
    'Спутникке USB арқылы бағдарламаны қашан жүктеуге болады?',
    'Когда можно прошивать спутник по USB?',
    'When may the satellite be flashed over USB?',
  ],
  'qz.rules.q2.a0': [
    'Тек спутник сөндірулі кезде',
    'Только когда спутник выключен',
    'Only when the satellite is switched off',
  ],
  'qz.rules.q2.a1': ['Тек спутник қосулы кезде', 'Только когда спутник включён', 'Only when it is switched on'],
  'qz.rules.q2.a2': ['Зарядтау кезінде', 'Во время зарядки', 'While charging'],
  'qz.rules.why': [
    'Екі қуат көзі бір уақытта қосылса, ток минус сым арқылы күтпеген жолмен жүреді. Біздің бір спутникте осыдан DC-DC пен ESP32 арасындағы минус сым күйіп кетті. Бағдарлама мен зарядтау — тек спутник сөндірулі кезде.',
    'Если подключены два источника питания сразу, ток идёт по минусовому проводу непредусмотренным путём. На одном нашем спутнике из-за этого сгорел минусовой провод между DC-DC и ESP32. Прошивка и зарядка — только при выключенном спутнике.',
    "With two power sources connected at once, current flows through the ground wire along a path it wasn't meant for. On one of our satellites this burned the ground wire between the DC-DC and the ESP32. Flash and charge only with the satellite switched off.",
  ],
  'qz.rules.know': [
    'USB мен зарядтағыш ешқашан бірге емес; бағдарлама мен зарядтау — тек сөндірулі кезде.',
    'USB и зарядка — никогда вместе; прошивка и зарядка — только при выключенном спутнике.',
    'Never USB and the charger together; flash and charge only when switched off.',
  ],
  'qz.rules.e': [
    'USB мен зарядтағышты бірге қосуға бола ма?',
    'Можно ли подключать USB и зарядку вместе?',
    'Can USB and the charger be connected together?',
  ],
  'qz.rules.e.a0': ['Жоқ, ешқашан', 'Нет, никогда', 'No, never'],
  'qz.rules.e.a1': ['Иә', 'Да', 'Yes'],
  // ---- idea: louvre
  'qz.louvre.q1': [
    'Бүйір панельдердегі жалюзи қалай тұруы керек?',
    'Как должны стоять жалюзи на боковых панелях?',
    'Which way must the louvres on the side panels face?',
  ],
  'qz.louvre.q1.a0': ['Тамшы сыртқа ағатындай', 'Так, чтобы капля стекала наружу', 'So a drop runs outside'],
  'qz.louvre.q1.a1': ['Ауа ішке баратындай', 'Так, чтобы воздух шёл внутрь', 'So air goes inside'],
  'qz.louvre.q1.a2': ['Қалай болса да', 'Как угодно', 'Any way'],
  'qz.louvre.q2': [
    'Жалюзи панельді кері қойсаң не болады?',
    'Что будет, если поставить панель с жалюзи наоборот?',
    'What happens if a louvred panel goes on backwards?',
  ],
  'qz.louvre.q2.a0': [
    'Жаңбырда су ішке, электроникаға ағады',
    'В дождь вода затечёт внутрь, на электронику',
    'In rain, water runs inside onto the electronics',
  ],
  'qz.louvre.q2.a1': ['Спутник ауырырақ болады', 'Спутник станет тяжелее', 'The satellite gets heavier'],
  'qz.louvre.q2.a2': ['Панель ойыққа кірмейді', 'Панель не войдёт в паз', "The panel won't fit the groove"],
  'qz.louvre.why': [
    'Жалюзи тамшы ламельдер бойымен сыртқа ағатындай тұрады. Кері қойсаң, жаңбырда су ішке, электроникаға ағады.',
    'Жалюзи стоят так, чтобы капля стекала по ламелям наружу. Наоборот — в дождь вода затечёт внутрь, на электронику.',
    'The louvres face so a drop runs along the slats outside. Backwards, rainwater runs inside onto the electronics.',
  ],
  'qz.louvre.know': [
    'Жалюзи: тамшы сыртқа ағуы керек.',
    'Жалюзи: капля должна стекать наружу.',
    'Louvres: a drop must run outside.',
  ],
  'qz.louvre.e': [
    'Жаңбыр тамшысы қайда ағуы керек?',
    'Куда должна стекать капля дождя?',
    'Where should a raindrop run?',
  ],
  'qz.louvre.e.a0': ['Сыртқа', 'Наружу', 'Outside'],
  'qz.louvre.e.a1': ['Ішке', 'Внутрь', 'Inside'],
  // ---- common
  'ui.check.title': ['Өзіңді тексер', 'Проверь себя', 'Check yourself'],
  'ui.gate.title': ['Тарау қорытындысы', 'Итог главы', 'Chapter recap'],
  'ui.predict.title': ['Алдымен болжа', 'Сначала предскажи', 'Predict first'],
  'ui.check.task': ['Ұстаздың сұрағына жауап бер', 'Ответь на вопрос наставника', "Answer the coach's question"],
  'ui.gate.task': [
    'Тарау бойынша сұрақтарға жауап бер',
    'Ответь на вопросы по главе',
    'Answer the questions on this chapter',
  ],
  'ui.predict.task': ['Нәтижені болжа', 'Предскажи результат', 'Predict the result'],
  'ui.know': ['Енді сен білесің', 'Что ты теперь знаешь', 'What you now know'],
  'ui.level.later': [
    'Қиындық келесі қадамнан бастап өзгереді',
    'Сложность сменится со следующего шага',
    'The level changes from the next step',
  ],
  'coach.check.wrong': ['Онша емес. Неге екенін тыңда.', 'Не совсем. Послушай почему.', 'Not quite. Listen to why.'],
  'coach.gate.intro': [
    'Тарау аяқталды. Сұрақтарға жауап берсең, келесісі ашылады.',
    'Глава закончена. Ответь на вопросы — и откроется следующая.',
    'Chapter done. Answer the questions and the next one opens.',
  ],
  // ---- predictions (hard)
  'pred.dcdc': [
    'Болжап көр: DC-DC шығысын қандай кернеуге баптаймыз?',
    'Предскажи: на какое напряжение настроим выход DC-DC?',
    'Predict: what voltage do we set the DC-DC output to?',
  ],
  'pred.dcdc.a': ['4,95 В', '4,95 В', '4.95 V'],
  'pred.dcdc.b': ['3,3 В', '3,3 В', '3.3 V'],
  'pred.dcdc.c': ['12,6 В', '12,6 В', '12.6 V'],
  'pred.dcdc.why': [
    '4,90–4,99 В-қа, ең жақсысы 4,95: 5-тен сәл төмен. 3,3 В-ты Board 1-дегі тұрақтандырғыш жасайды, ал 12,6 В — толық аккумуляторлар.',
    'На 4,90–4,99 В, идеально 4,95: чуть ниже 5. 3,3 В делает уже стабилизатор на Board 1, а 12,6 В — это полные аккумуляторы.',
    'To 4.90–4.99 V, ideally 4.95: just under 5. The 3.3 V comes from the regulator on Board 1, and 12.6 V is the full cells.',
  ],
  'pred.vin': [
    'Болжап көр: қосқаннан кейін Board 1-дің VIN-іне қандай кернеу келеді?',
    'Предскажи: какое напряжение придёт на VIN Board 1 после включения?',
    'Predict: what voltage reaches VIN on Board 1 after switching on?',
  ],
  'pred.vin.a': ['4,90–4,99 В — DC-DC-тен', '4,90–4,99 В — с DC-DC', '4.90–4.99 V — from the DC-DC'],
  'pred.vin.b': [
    '12,6 В-қа дейін — тікелей аккумуляторлардан',
    'До 12,6 В — прямо с аккумуляторов',
    'Up to 12.6 V — straight from the cells',
  ],
  'pred.vin.c': ['3,3 В', '3,3 В', '3.3 V'],
  'pred.vin.why': [
    'VIN-ге DC-DC шығысы келеді — 4,90–4,99 В. Одан тұрақтандырғыш датчиктерге 3,3 В жасайды.',
    'На VIN приходит выход DC-DC — 4,90–4,99 В. Из него стабилизатор делает 3,3 В для датчиков.',
    'VIN gets the DC-DC output — 4.90–4.99 V. From it the regulator makes 3.3 V for the sensors.',
  ],
};
