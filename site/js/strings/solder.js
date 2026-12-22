// Chapter 2 — Boards: headers, soldering, Board 1 / 2 / 3.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.solder': ['Платаларды жинау', 'Сборка плат', 'Building the boards'],
  'coach.ch.solder.start': [
    '«Платаларды жинау» тарауы. Үш ішкі жүйе жасаймыз: датчиктер мен GPS, борттық компьютер, радио мен жад. Әр платадан кейін оның жұмысын тексереміз.',
    'Глава «Сборка плат». Строим три подсистемы: датчики и GPS, бортовой компьютер, радио и память. После каждой платы проверим, что она работает.',
    'Chapter: building the boards. We build three subsystems: sensors + GPS, the flight computer, radio + storage. After each board we check that it works.',
  ],
  'coach.ch.solder.end': [
    'Үш плата да дайын және тексерілді. Енді олардан қаңқа құрамыз.',
    'Все три платы готовы и проверены. Теперь соберём из них каркас.',
    'All three boards are built and checked. Now we stack them into the frame.',
  ],
  // ---- solder-kit
  's.solder-kit.t': ['Жиынтықты тексер', 'Проверь комплект', 'Check the kit'],
  's.solder-kit.x': [
    'Барлық модульдерді силикон кілемшеге жайып, жиынтықты тексер: датчиктер, керамикалық антеннасы бар GPS модулі, істікше ажыратқыштар (pin header).',
    'Разложи все модули на силиконовом коврике и проверь комплект: датчики, GPS-модуль с керамической антенной, штыревые разъёмы (pin header).',
    'Lay out all the modules on a silicone mat and check the kit: sensors, the GPS module with its ceramic antenna, pin headers.',
  ],
  'p.solder-kit.check': [
    'Әр бөлшекті бас — атауы шығады',
    'Нажми на каждую деталь — увидишь её название',
    'Tap each part to see its name',
  ],
  'coach.step.solder-kit': [
    'Жиынтықты жайып, бәрі орнында ма, тексерейік. Әр бөлшекті бас.',
    'Разложим комплект и проверим, что всё на месте. Нажми на каждую деталь.',
    "Let's lay out the kit and check nothing is missing. Tap each part.",
  ],
  // ---- solder-header
  's.solder-header.t': ['Pin header қалай қойылады', 'Как ставится pin header', 'How the pin header goes in'],
  's.solder-header.x': [
    'Датчик модульдері істікшелері дәнекерленбеген күйде келеді. Ажыратқышты модульге тік бұрышпен түзу ұста. Алдымен бір шеткі істікшені дәнекерле, ажыратқышты түзете сал, содан кейін қалғандарын дәнекерле.',
    'Модули датчиков приходят без распаянных штырей. Держи разъём ровно, под прямым углом к модулю. Прихвати один крайний пин, выровняй разъём и только потом пропаивай остальные.',
    'Sensor modules come without soldered pins. Keep the header straight, at a right angle to the module. Tack one end pin, align the header, then solder the rest.',
  ],
  's.solder-header.w': [
    'Қысқа ұштары модульге кіреді, ұзындары төмен қарап, кейін платадан өтеді. Бір істікшеден бастасаң, ажыратқыш қисық қатып қалмайды: оны бір нүктеде ұстап тұрып түзете аласың.',
    'Короткие ножки входят в модуль, длинные смотрят вниз и потом пройдут через плату. Если начать с одного пина, разъём не застынет криво: пока он держится на одной точке, его можно выровнять.',
    "Short legs go into the module, long ones point down and later pass through the board. Starting with one pin means the header can't set crooked: while it hangs on one joint you can still straighten it.",
  ],
  'p.solder-header.place': ['Ажыратқышты модульге сал', 'Вставь разъём в модуль', 'Put the header into the module'],
  'p.solder-header.tack': [
    'Бір шеткі істікшені бекіт — шамамен 2 секунд',
    'Прихвати один крайний пин — около 2 секунд',
    'Tack one end pin — about 2 seconds',
  ],
  'p.solder-header.align': [
    'Ажыратқыш қисық! Паяльникпен бекітуді қыздырып, ажыратқышты басып түзете',
    'Разъём кривой! Прогрей прихватку и прижми разъём ровно',
    'The header leans! Reheat the tack and press it straight',
  ],
  'p.solder-header.rest': ['Қалған істікшелерді дәнекерле', 'Пропаяй остальные пины', 'Solder the remaining pins'],
  'p.solder-header.others': [
    'Барлық модульдер осылай дәнекерленеді — әрқайсысын бір рет бас',
    'Все модули паяются так же — нажми на каждый',
    'Every module is soldered the same way — tap each one',
  ],
  'coach.step.solder-header': [
    'BMP280-нен бастаймыз: оның алты контактісі және алты істікшелі ажыратқышы бар. Қысқа аяқтары — модульге, ұзындары төмен қарайды.',
    'Начнём с BMP280: у него шесть контактов и разъём на шесть пинов. Короткие ножки — в модуль, длинные смотрят вниз.',
    'We start with the BMP280: it has six pads and a six-pin header. Short legs go into the module, the long ones point down.',
  ],
  'dg.pins.cap': [
    'Барлық датчиктер мен модульдер осылай дәнекерленеді. Әр модульді платадағы жазуына сәйкес өз орнына қой — бұл тек Board 3 емес, барлық платаларға қатысты.',
    'Так паяются все датчики и модули. Каждый модуль ставь на своё место по подписи на плате — это касается всех плат, а не только Board 3.',
    'Every sensor and module is soldered this way. Put each module in its spot by the label on the board — this applies to all boards, not just Board 3.',
  ],
  'dg.pins.short': ['қысқа ұшы → модульге', 'короткие ножки → в модуль', 'short legs → module'],
  'dg.pins.long': ['ұзын ұшы → платаға', 'длинные ножки → в плату', 'long legs → main board'],
  // ---- solder-joints
  's.solder-joints.t': ['Дұрыс дәнекерлеу қандай болады', 'Как выглядит хорошая пайка', 'What a good joint looks like'],
  's.solder-joints.x': [
    'Жақсы дәнекер — істікшені айнала тегіс, жылтыр конус. Алдымен паяльникпен алаңша мен істікшені бірге қыздыр, содан кейін дәнекер сал. Контактіні 2–3 секундтан артық қыздырма.',
    'Хорошая пайка — гладкий блестящий конус вокруг пина. Сначала прогрей жалом площадку и пин вместе, затем подай припой. Не грей контакт дольше 2–3 секунд.',
    "A good joint is a smooth, shiny cone around the pin. Heat the pad and the pin together first, then feed the solder. Don't heat a joint longer than 2–3 seconds.",
  ],
  's.solder-joints.warn': [
    'Паяльник ұшын контактіде 2–3 секундтан артық ұстама, әйтпесе модуль қызып кетеді.',
    'Не держи жало на контакте дольше 2–3 секунд, чтобы не перегреть модуль.',
    "Don't keep the tip on a pad longer than 2–3 seconds, or the module will overheat.",
  ],
  'p.solder-joints.samples': [
    'Әр үлгіні бас — қайсысы дұрыс?',
    'Нажми на каждый образец — какой правильный?',
    'Tap each sample — which one is right?',
  ],
  'coach.step.solder-joints': [
    'Дәнекерлеудің үш үлгісіне қара: дұрыс, суық және екі істікше арасындағы көпір. Дұрысы — тегіс, жылтыр конус.',
    'Посмотри на три образца пайки: правильная, холодная и перемычка между пинами. Правильная — гладкий блестящий конус.',
    'Look at three solder samples: good, cold, and a bridge between two pins. The good one is a smooth, shiny cone.',
  ],
  // ---- solder-board3
  's.solder-board3.t': ['Board 3: датчиктер мен GPS', 'Board 3: датчики и GPS', 'Board 3: sensors and GPS'],
  's.solder-board3.x': [
    'Дайын модульдерді өз платасына — Board 1, 2 немесе 3 — платадағы жазу бойынша бет жағынан саламыз да, артқы жағынан дәнекерлейміз. Қысқа аяқтары модульде қалады, ұзындары платадан өтеді. GPS модулі платаға төңкеріліп қойылады — дәл видеодағыдай.',
    'Готовые модули вставляем в свою плату — Board 1, 2 или 3 — по подписи на плате, с лицевой стороны, и паяем с обратной. Короткие ножки остаются в модуле, длинные проходят через плату. GPS-модуль ставится на плату перевёрнутым — точно как на видео.',
    'Insert each finished module into its own board — Board 1, 2 or 3 — by the label on the board, from the front, and solder it from the back. Short legs stay in the module; the long ones go through the board. The GPS module goes on the board upside down, exactly as in the video.',
  ],
  's.solder-board3.w': [
    'Board 3: I2C шинасындағы датчиктер — қысым (BMP280), температура мен ылғалдылық (SHT3x), жарықтылық (BH1750), магнитометр (HMC5883L), акселерометр мен гироскоп (GY-521 / MPU-6050), әрі UART арқылы қосылатын GPS модулі.',
    'Board 3: датчики на шине I2C — давление (BMP280), температура и влажность (SHT3x), освещённость (BH1750), магнитометр (HMC5883L), акселерометр и гироскоп (GY-521 / MPU-6050), плюс GPS-модуль на UART.',
    'Board 3: I2C sensors — pressure (BMP280), temperature and humidity (SHT3x), light (BH1750), magnetometer (HMC5883L), accelerometer and gyro (GY-521 / MPU-6050) — plus a GPS module on UART.',
  ],
  'p.solder-board3.place': [
    'Әр модульді өз жазуы бар орынға қой',
    'Поставь каждый модуль на место с его подписью',
    'Put each module on the footprint with its label',
  ],
  'p.solder-board3.flip': [
    'Платаны аудар — дәнекерлеу артқы жағынан',
    'Переверни плату — паяем с обратной стороны',
    'Flip the board — solder from the back',
  ],
  'p.solder-board3.solder': ['Барлық істікшені дәнекерле', 'Пропаяй все пины', 'Solder all the pins'],
  'coach.step.solder-board3': [
    'Енді Board 3. Әр модульді платадағы өз жазуы бар орынға үстінен саламыз, ал астынан дәнекерлейміз.',
    'Теперь Board 3. Каждый модуль ставим туда, где на плате его подпись, — сверху, а паяем снизу.',
    'Now Board 3. Each module goes where its name is printed on the board — from the top, soldered from below.',
  ],
  'coach.q.gps': [
    'GPS модулін платаға қалай қоямыз?',
    'Как поставить GPS-модуль на плату?',
    'How does the GPS module go on the board?',
  ],
  'coach.r.gps': [
    'Видеодағыдай: төңкеріп, компоненттерін төмен қаратып — антенна кейін тегіс жағына жабысады.',
    'Как на видео: перевёрнутым, компонентами вниз — антенна потом клеится на гладкую сторону.',
    'As in the video: upside down, components facing down — the antenna is later stuck on the smooth side.',
  ],
  'coach.good.gps': [
    'Иә: видеодағыдай төңкеріліп тұр. Үстінде енді антеннаға орын бар.',
    'Да: перевёрнутым, как на видео. Сверху теперь место для антенны.',
    'Yes: upside down, as in the video. Now the top is free for the antenna.',
  ],
  'opt.gpsDown': ['Төңкерілген — видеодағыдай', 'Перевёрнут — как в видео', 'Upside down — as in the video'],
  'opt.gpsUp': ['Компоненттері жоғары', 'Компонентами вверх', 'Components up'],
  'm.gpsUp': [
    'Олай емес: GPS модулі платаға төңкеріліп қойылады — дәл видеодағыдай. Антенна кейін модульдің үстіне жабысады.',
    'Не так: GPS-модуль ставится на плату перевёрнутым — точно как на видео. Антенна потом клеится сверху на модуль.',
    'Not like this: the GPS module goes on upside down, exactly as in the video. The antenna is later stuck on top of it.',
  ],
  'dg.i2c.cap': [
    'Бес датчиктің бәрі I2C шинасының екі сымына қосылған: SDA (деректер) және SCL (такт). Әр датчиктің өз мекенжайы бар, сондықтан олар бір-біріне кедергі жасамайды. GPS UART арқылы жеке сөйлеседі.',
    'Все пять датчиков сидят на двух проводах шины I2C: SDA (данные) и SCL (тактирование). У каждого датчика свой адрес, поэтому они не мешают друг другу. GPS общается отдельно — по UART.',
    "All five sensors share the two I2C wires: SDA (data) and SCL (clock). Each sensor has its own address, so they don't interfere. The GPS talks separately over UART.",
  ],
  'dg.i2c.t': ['Board 3: I2C және UART', 'Board 3: I2C и UART', 'Board 3: I2C and UART'],
  // ---- solder-esp32
  's.solder-esp32.t': ['Board 1: ESP32', 'Board 1: ESP32', 'Board 1: ESP32'],
  's.solder-esp32.x': [
    'Board 1: ESP32 платасы өз орнына қойылып, астынан дәнекерленеді. USB ұясы платаның шетінде болуы керек — бағдарлама сол арқылы жүктеледі.',
    'Board 1: плата ESP32 ставится на своё место и припаивается снизу. USB-разъём должен оказаться у края платы — через него загружается прошивка.',
    'Board 1: the ESP32 board goes into place and is soldered from below. Keep the USB port at the board edge — the firmware is uploaded through it.',
  ],
  'p.solder-esp32.place': [
    'ESP32-ні дұрыс бағытта қой',
    'Поставь ESP32 правильной стороной',
    'Place the ESP32 the right way round',
  ],
  'p.solder-esp32.flip': ['Платаны аудар', 'Переверни плату', 'Flip the board'],
  'p.solder-esp32.solder': ['30 істікшені дәнекерле', 'Пропаяй 30 пинов', 'Solder the 30 pins'],
  'coach.step.solder-esp32': [
    'Board 1 — спутниктің жүрегі, ESP32. Оның USB ұясы қайда қарайтыны маңызды.',
    'Board 1 — сердце спутника, ESP32. Важно, куда смотрит его USB-разъём.',
    'Board 1 is the heart of the satellite, the ESP32. Which way its USB port faces matters.',
  ],
  'coach.q.esp32': [
    'ESP32-нің USB ұясы қайда қарауы керек?',
    'Куда должен смотреть USB-разъём ESP32?',
    "Which way should the ESP32's USB port face?",
  ],
  'coach.r.esp32': [
    'Платаның шетіне: бағдарлама сол арқылы жүктеледі.',
    'К краю платы: через него загружается прошивка.',
    "Toward the board edge: that's where the firmware goes in.",
  ],
  'coach.good.esp32': [
    'Дұрыс: USB шетте, кабель жетеді.',
    'Верно: USB у края, кабель дотянется.',
    'Right: USB at the edge, so the cable can reach it.',
  ],
  'opt.usbEdge': ['USB платаның шетінде', 'USB у края платы', 'USB at the board edge'],
  'opt.usbIn': ['USB платаның ортасына қарай', 'USB к центру платы', 'USB toward the centre'],
  'm.usbIn': [
    'USB ұясы платаның шетінде болуы керек — бағдарлама сол арқылы жүктеледі. Ортаға қаратсаң, кабель жетпейді.',
    'USB-разъём должен оказаться у края платы — через него загружается прошивка. Развернёшь к центру — кабель не подключить.',
    'Keep the USB port at the board edge — the firmware is uploaded through it. Facing inward, the cable cannot reach it.',
  ],
  // ---- solder-reg
  's.solder-reg.t': ['Тұрақтандырғыш пен конденсаторлар', 'Стабилизатор и конденсаторы', 'Regulator and capacitors'],
  's.solder-reg.x': [
    'Тұрақтандырғыштың жазуы бар қара жағы ESP32-ге, металл жағы конденсаторларға қарайды. Кері салсаң — қысқа тұйықталу. Конденсаторлар міндетті емес: ұзын аяқ (+) → дөңгелек, қысқа аяқ (−) → шаршы.',
    'Чёрная сторона стабилизатора с надписью — к ESP32, металлическая — к конденсаторам. Наоборот — короткое замыкание. Конденсаторы необязательны: длинная (+) → круглое, короткая (−) → квадрат.',
    "The regulator's black marked side faces the ESP32, the metal side faces the capacitors. Backwards means a short. Capacitors are optional: long leg (+) → round, short leg (−) → square.",
  ],
  's.solder-reg.w': [
    'LM1117T-3.3 аяқтары: 1 GND, 2 OUT 3,3 В (металл пластина да), 3 IN 5 В. Ол ESP32-ден келетін 5 В-тан датчиктерге 3,3 В жасайды.',
    'Ножки LM1117T-3.3: 1 GND, 2 OUT 3,3 В (= металлическая пластина), 3 IN 5 В. Он делает 3,3 В для датчиков из 5 В.',
    'LM1117T-3.3 pins: 1 GND, 2 OUT 3.3 V (= metal tab), 3 IN 5 V. It makes 3.3 V for the sensors from 5 V.',
  ],
  's.solder-reg.warn': [
    'C1 мен C2 жанындағы платадағы «+» белгісі шатастырады — тесіктің пішініне қара: дөңгелек (+), шаршы (−).',
    'Знак «+» на плате возле C1 и C2 вводит в заблуждение — смотри на форму площадки: круглая (+), квадратная (−).',
    'The "+" printed near C1 and C2 is misleading — go by the pad shape: round (+), square (−).',
  ],
  'p.solder-reg.reg': ['Тұрақтандырғышты қой', 'Поставь стабилизатор', 'Place the regulator'],
  'p.solder-reg.caps': [
    'Конденсаторларды қой (C1, C2)',
    'Поставь конденсаторы (C1, C2)',
    'Place the capacitors (C1, C2)',
  ],
  'p.solder-reg.flip': ['Платаны аудар', 'Переверни плату', 'Flip the board'],
  'p.solder-reg.solder': ['Аяқтарын дәнекерле', 'Пропаяй ножки', 'Solder the legs'],
  'coach.step.solder-reg': [
    'Тұрақтандырғыш датчиктерге 3,3 В жасайды. Кері салсаң, қысқа тұйықталу болады.',
    'Стабилизатор делает 3,3 В для датчиков. Если поставить его наоборот, будет короткое замыкание.',
    'The regulator makes 3.3 V for the sensors. Put it in backwards and you get a short circuit.',
  ],
  'coach.q.reg': [
    'Тұрақтандырғышты қай жаққа бұрамыз?',
    'Куда повернуть стабилизатор?',
    'Which way does the regulator face?',
  ],
  'coach.q.cap': ['Конденсаторды қалай қоямыз?', 'Как поставить конденсатор?', 'Which way does the capacitor go?'],
  'coach.r.reg': [
    'Жазуы бар қара жағы ESP32-ге, металы конденсаторларға қарайды.',
    'Чёрная сторона с надписью смотрит на ESP32, металл — на конденсаторы.',
    'The black marked side faces the ESP32, the metal faces the capacitors.',
  ],
  'coach.r.cap': [
    'Ұзын аяғы (+) — дөңгелек тесікке. Платадағы «+» белгісі шатастырады, тесіктің пішініне қара.',
    'Длинная ножка (+) — в круглое отверстие. Знак «+» на плате здесь путает, смотри на форму.',
    "Long leg (+) into the round hole. The '+' printed here is misleading — go by the shape.",
  ],
  'coach.good.reg': [
    'Иә: жазуы ESP32-ге, металы конденсаторларға. Сонда тұйықталу болмайды.',
    'Да: надпись к ESP32, металл к конденсаторам. Так замыкания не будет.',
    'Yes: marking to the ESP32, metal to the capacitors. No short circuit.',
  ],
  'coach.good.cap': [
    'Дұрыс: ұзын аяғы дөңгелек тесікте.',
    'Верно: длинная ножка в круглом отверстии.',
    'Right: long leg in the round hole.',
  ],
  'opt.regOk': [
    'Жазуы ESP32-ге, металы конденсаторларға',
    'Надпись к ESP32, металл к конденсаторам',
    'Marking to the ESP32, metal to the capacitors',
  ],
  'opt.regBad': ['Металы ESP32-ге', 'Металл к ESP32', 'Metal toward the ESP32'],
  'opt.capOk': ['Ұзын аяғы (+) дөңгелек тесікте', 'Длинная ножка (+) в круглом', 'Long leg (+) in the round pad'],
  'opt.capBad': ['Ұзын аяғы (+) шаршы тесікте', 'Длинная ножка (+) в квадратном', 'Long leg (+) in the square pad'],
  'm.regBad': [
    'Қысқа тұйықталу! Тұрақтандырғыштың жазуы бар қара жағы ESP32-ге, металл жағы конденсаторларға қарайды. Кері салсаң — қысқа тұйықталу.',
    'Короткое замыкание! Чёрная сторона стабилизатора с надписью — к ESP32, металлическая — к конденсаторам. Наоборот — короткое замыкание.',
    "Short circuit! The regulator's black marked side faces the ESP32, the metal side faces the capacitors. Backwards means a short.",
  ],
  'm.capBad': [
    'Кері салынған конденсатор қызып, ісініп кетуі мүмкін. Ұзын аяқ (+) — дөңгелек тесікке, қысқа аяқ (−, жолақ) — шаршыға. Платадағы «+» белгісіне емес, тесіктің пішініне қара.',
    'Перевёрнутый конденсатор может нагреться и вздуться. Длинная ножка (+) — в круглое отверстие, короткая (−, полоска) — в квадратное. Смотри на форму площадки, а не на «+» на плате.',
    'A reversed capacitor can heat up and bulge. Long leg (+) into the round pad, short leg (−, stripe) into the square one. Go by the pad shape, not by the "+" printed on the board.',
  ],
  // ---- solder-headers
  's.solder-headers.t': ['Платалар арасындағы ажыратқыштар', 'Разъёмы к другим платам', 'Headers to the other boards'],
  's.solder-headers.x': [
    '10 істікшелі бүйір ажыратқыш Board 2-ге, 7 істікшелі ажыратқыш Board 3-ке барады. Board 1-дің бүйірлік ажыратқышы SPI, SD және LoRa желілерін шығарады. Алдымен бір шеткі істікшені бекіт, түзулігін тексер, сосын қалғанын дәнекерле.',
    'Боковой разъём на 10 пинов идёт к Board 2, разъём на 7 пинов — к Board 3. Боковой разъём Board 1 выводит линии SPI, SD и LoRa. Прихвати крайний пин, проверь, что разъём ровный, потом пропаяй остальные.',
    'The 10-pin side header goes to Board 2, the 7-pin header to Board 3. The side header of Board 1 carries the SPI, SD and LoRa lines. Tack an end pin, check the header is straight, then solder the rest.',
  ],
  'p.solder-headers.place': ['Екі ажыратқышты орнына сал', 'Вставь оба разъёма', 'Insert both headers'],
  'p.solder-headers.flip': ['Платаны аудар', 'Переверни плату', 'Flip the board'],
  'p.solder-headers.tack': [
    'Әр ажыратқыштың бір шеткі істікшесін бекіт',
    'Прихвати по одному крайнему пину',
    'Tack one end pin of each header',
  ],
  'p.solder-headers.align': [
    'Әр ажыратқышты түзете (бас)',
    'Выровняй каждый разъём (нажми)',
    'Straighten each header (tap it)',
  ],
  'p.solder-headers.rest': ['Қалғанын дәнекерле', 'Пропаяй остальные', 'Solder the rest'],
  'coach.step.solder-headers': [
    'Бұл екі ажыратқыш Board 1-ді басқа платалармен жалғайды. Алдымен бір шеткі істікшені бекітіп, ажыратқыштың түзулігін тексер.',
    'Эти два разъёма соединят Board 1 с другими платами. Сначала прихвати один крайний пин и проверь, что разъём ровный.',
    'These two headers link Board 1 to the other boards. Tack one end pin first and check the header is straight.',
  ],
  // ---- solder-power
  's.solder-power.t': ['Board 1 қуаты: екі нұсқа', 'Питание Board 1: две версии', 'Board 1 power: two versions'],
  's.solder-power.x': [
    'Алаңшалары бар нұсқа: Board 1-дің астындағы +5V және GND алаңшаларына екі сым дәнекерлейміз. Алдымен алаңшаларды және тазартылған сым ұштарын қалайылаймыз. Алаңшасыз нұсқа: сымдарды тікелей ESP32 платасының VIN (плюс) және GND (минус) аяқтарына дәнекерлейміз.',
    'Версия с площадками: к площадкам +5V и GND снизу Board 1 припаиваем два провода. Сначала облуживаем площадки и зачищенные концы проводов. Версия без площадок: провода паяем прямо к ножкам VIN (плюс) и GND (минус) платы ESP32.',
    "Version with pads: solder two wires to the +5V and GND pads under Board 1. Tin the pads and the stripped wire ends first. Version without pads: solder the wires straight to the ESP32 board's VIN (plus) and GND (minus) pins.",
  ],
  's.solder-power.warn': [
    'Плюсқа қызыл, минусқа қара сым ал. Сымдар бір түсті болса, минусты бірден белгіле.',
    'Плюс — красный провод, минус — чёрный. Если провода одного цвета, сразу пометь минус.',
    'Red for plus, black for minus. If both wires are the same colour, mark the minus right away.',
  ],
  'p.solder-power.strip': [
    'Екі сымның ұшын 5 мм-дей тазарт',
    'Зачисти концы обоих проводов примерно на 5 мм',
    'Strip both wire ends, about 5 mm',
  ],
  'p.solder-power.tin': ['Талшықтарды бұрап, қалайыла', 'Скрути жилы и облуди', 'Twist the strands and tin them'],
  'p.solder-power.route': ['Қызыл → плюс, қара → минус', 'Красный → плюс, чёрный → минус', 'Red → plus, black → minus'],
  'p.solder-power.solder': ['Сымдарды дәнекерле', 'Припаяй провода', 'Solder the wires'],
  'coach.step.solder-power': [
    'Енді екі қуат сымы: қызылы — плюс, қарасы — минус. Өз платаңа қара: онда +5V және GND алаңшалары бар ма.',
    'Теперь два провода питания: красный — плюс, чёрный — минус. Посмотри на свою плату: есть ли на ней площадки +5V и GND.',
    'Now the two power wires: red is plus, black is minus. Check your board: does it have +5V and GND pads?',
  ],
  'dg.pwrver.cap': [
    'Платаның шетінде +5V және GND жазулары бар алаңшалар болса — сымдарды соларға дәнекерле. Ондай алаңшалар жоқ болса — сымдарды тікелей ESP32 платасының VIN (плюс) және GND (минус) аяқтарына дәнекерле. Видеода екі нұсқа да көрсетілген.',
    'Если у края платы есть площадки с подписями +5V и GND — паяй провода к ним. Если таких площадок нет — паяй провода прямо к ножкам VIN (плюс) и GND (минус) платы ESP32. На видео показаны обе версии.',
    "If your board has pads labelled +5V and GND near the edge, solder the wires there. If it doesn't, solder them straight to the ESP32's VIN (plus) and GND (minus) pins. The video shows both versions.",
  ],
  // ---- solder-board2
  's.solder-board2.t': ['Board 2: microSD және LoRa', 'Board 2: microSD и LoRa', 'Board 2: microSD and LoRa'],
  's.solder-board2.x': [
    'Board 2: ұшу деректерін жазуға арналған microSD модулі және Жермен байланысқа арналған спираль антенналы LoRa Ra-01 радиомодулі. Барлық платаларда microSD модулін платаның астынан саламыз да, аяқтарын жоғарғы жағынан дәнекерлейміз.',
    'Board 2: модуль microSD для записи данных полёта и радиомодуль LoRa Ra-01 со спиральной антенной для связи с Землёй. На всех платах модуль microSD вставляем снизу платы, а ножки пропаиваем сверху.',
    'Board 2: a microSD module to log flight data and a LoRa Ra-01 radio with a helical antenna to talk to the ground. On every board the microSD module goes in from underneath and its pins are soldered from the top.',
  ],
  's.solder-board2.w': [
    'Board 2-нің кейбір нұсқаларында LoRa модулі бұрылып қойылады: антеннасы видеодағыдай солға емес, ажыратқышқа қарай тұрады. Бағытты модуль мен платадағы істікше жазуларын салыстырып анықта.',
    'На некоторых версиях Board 2 модуль LoRa стоит развёрнутым: антенна смотрит не влево, как на видео, а в сторону разъёма. Ориентацию определяй, сверяя подписи пинов на модуле и на плате.',
    'On some Board 2 versions the LoRa module is rotated: the antenna points toward the header instead of left as in the video. Work out the orientation by matching the pin labels on the module and the board.',
  ],
  'p.solder-board2.sd': ['microSD модулін қой', 'Поставь модуль microSD', 'Place the microSD module'],
  'p.solder-board2.sdsolder': ['Аяқтарын жоғарыдан дәнекерле', 'Пропаяй ножки сверху', 'Solder its pins from the top'],
  'p.solder-board2.lora': [
    'LoRa Ra-01 модулін жазулар бойынша қой',
    'Поставь LoRa Ra-01 по подписям',
    'Place the LoRa Ra-01 by the labels',
  ],
  'p.solder-board2.lorasolder': ['LoRa алаңшаларын дәнекерле', 'Пропаяй площадки LoRa', 'Solder the LoRa pads'],
  'p.solder-board2.ant': ['Спираль антеннаны қой', 'Поставь спиральную антенну', 'Fit the helical antenna'],
  'p.solder-board2.antsolder': ['Антеннаны дәнекерле', 'Припаяй антенну', 'Solder the antenna'],
  'p.solder-board2.hdr': [
    '10 істікшелі ажыратқыш Board 1-дегідей — платаны бас',
    'Разъём на 10 пинов — как на Board 1: нажми на плату',
    "The 10-pin header goes on like Board 1's — tap the board",
  ],
  'coach.step.solder-board2': [
    'Board 2: microSD және LoRa радиосы. Ережені есіңде ме? microSD платаның астынан қойылады.',
    'Board 2: microSD и радио LoRa. Помнишь правило? microSD ставится снизу платы.',
    'Board 2: microSD and the LoRa radio. Remember the rule? The microSD goes under the board.',
  ],
  'coach.q.sd': [
    'microSD-ні платаның қай жағынан қоямыз?',
    'С какой стороны платы ставим microSD?',
    'Which side of the board does the microSD go on?',
  ],
  'coach.q.lora': ['LoRa модулін қалай бұрамыз?', 'Как повернуть модуль LoRa?', 'Which way does the LoRa module turn?'],
  'coach.r.sd': [
    'Астынан: модульдің аяқтары зауытта дәнекерленген, оларды үстінен дәнекерлейміз.',
    'Снизу: у модуля ножки уже припаяны на заводе, их пропаиваем сверху.',
    'Underneath: its pins come factory-soldered, and we solder them from the top.',
  ],
  'coach.r.lora': [
    'Модуль мен платадағы істікше жазуларын салыстыр — олар сәйкес келуі керек.',
    'Сверь подписи пинов на модуле и на плате — они должны совпасть.',
    'Match the pin labels on the module with the board — they must line up.',
  ],
  'coach.good.sd': [
    'Иә, астынан. Бұл барлық платаларға арналған ереже.',
    'Да, снизу. Это правило для всех плат.',
    'Yes, underneath. That rule holds for every board.',
  ],
  'coach.good.lora': [
    'Иә, жазулар сәйкес. Плата нұсқалары әртүрлі, сондықтан әрдайым салыстыр.',
    'Да, подписи совпали. Версии платы бывают разные, поэтому всегда сверяй.',
    'Yes, the labels match. Board versions differ, so always check.',
  ],
  'opt.sdUnder': ['Платаның астынан', 'Снизу платы', 'Under the board'],
  'opt.sdTop': ['Платаның үстінен', 'Сверху платы', 'On top of the board'],
  'opt.loraOk': ['Істікше жазулары сәйкес', 'Подписи пинов совпадают', 'Pin labels match'],
  'opt.loraBad': ['Жазулар сәйкес емес', 'Подписи не совпадают', 'Labels do not match'],
  'm.sdTop': [
    'Олай емес: microSD істікшелері зауытта дәнекерленген, сондықтан модуль платаның астына қойылады. Үстіне қойсаң, аяқтар сыртқа шығып тұрады және модуль дұрыс отырмайды.',
    'Не так: у модуля microSD штыри уже припаяны на заводе, поэтому он ставится снизу платы. Если поставить сверху, ножки будут торчать, и модуль не сядет как надо.',
    "Not like this: the microSD pins come factory-soldered, so the module goes underneath. Mounted on top, the pins stick out and the module doesn't sit right.",
  ],
  'm.loraBad': [
    'Модульдегі істікше жазулары платадағы жазулармен сәйкес келмейді. Бағытты модуль мен платадағы жазуларды салыстырып анықта.',
    'Подписи пинов на модуле не совпадают с подписями на плате. Ориентацию определяй, сверяя подписи на модуле и на плате.',
    'The pin labels on the module do not match the board. Work out the orientation by matching the labels on the module and the board.',
  ],
  'dg.spi.cap': [
    'SCK, MOSI, MISO — ортақ сымдар: ESP32 оларды microSD-ге де, LoRa-ға да бірдей жібереді. Қай модульмен сөйлесетінін жеке CS сымы таңдайды: SD CS немесе LoRa NSS. Сондықтан бұл сымдарды шатастыруға болмайды.',
    'SCK, MOSI, MISO — общие линии: по ним ESP32 общается и с microSD, и с LoRa. С кем именно идёт обмен, выбирает отдельный провод CS: SD CS или LoRa NSS. Поэтому эти провода путать нельзя.',
    'SCK, MOSI and MISO are shared: the ESP32 uses them to talk to both microSD and LoRa. A separate CS line — SD CS or LoRa NSS — picks which one is listening, so never swap these wires.',
  ],
  'dg.spi.t': ['SPI шинасы: Board 1 ↔ Board 2', 'Шина SPI: Board 1 ↔ Board 2', 'SPI bus: Board 1 ↔ Board 2'],
};
