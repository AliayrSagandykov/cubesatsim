// Handbook: tools, parts, terms.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- handbook
  'hb.title': ['Анықтамалық', 'Справочник', 'Handbook'],
  'hb.tab.tools': ['Құралдар', 'Инструменты', 'Tools'],
  'hb.tab.parts': ['Бөлшектер мен терминдер', 'Детали и термины', 'Parts and terms'],
  'hb.tab.safety': ['Қауіпсіздік', 'Безопасность', 'Safety'],
  'hb.what': ['Бұл не', 'Что это', 'What it is'],
  'hb.for': ['Бізге не үшін керек', 'Зачем нам', 'What it is for here'],
  'hb.use': ['Қалай ұстау керек', 'Как держать и работать', 'How to hold and use it'],
  'hb.safe': ['Қауіпсіздік', 'Безопасность', 'Safety'],
  'hb.close': ['Жабу', 'Закрыть', 'Close'],
  'hb.back': ['Тізімге', 'К списку', 'Back to the list'],
  'hb.whatis': ['бұл не?', 'что это?', 'what is it?'],
  'hb.open': ['Анықтамалықты ашу', 'Открыть справочник', 'Open the handbook'],
  'hb.parts': ['Бөлшектер', 'Детали', 'Parts'],
  'hb.terms': ['Терминдер', 'Термины', 'Terms'],
  'hb.safety.again': [
    'Ережелерді суреттерімен қайта көру үшін «Қауіпсіздік» қадамына оралуға болады.',
    'Правила с картинками можно ещё раз пройти на шаге «Техника безопасности».',
    'You can go through the illustrated rules again in the "Safety first" step.',
  ],
  'hb.toolinfo': ['{x}: анықтамалықтағы карточка', '{x}: карточка в справочнике', '{x}: handbook card'],
  'coach.tool.first': [
    'Енді бізге {x} керек. Ол не екенін білгің келсе — тапсырмадағы «бұл не?» батырмасын бас.',
    'Теперь нам нужен инструмент: {x}. Если не помнишь, что это, нажми «что это?» в задании.',
    'Now we need the {x}. If you are not sure what it is, press "what is it?" in the task.',
  ],
  // ---- tools
  'hb.tool.iron.what': [
    'Ұшы 300–350 °C-қа дейін қызатын электр құрал.',
    'Электрический инструмент, жало которого нагревается до 300–350 °C.',
    'An electric tool whose tip heats up to 300–350 °C.',
  ],
  'hb.tool.iron.for': [
    'Дәнекерді балқытып, аяқшаларды платаға жалғайды: модульдер, ESP32, разъёмдар, сымдар.',
    'Плавит припой и соединяет ножки с платой: модули, ESP32, разъёмы, провода.',
    'Melts solder to join leads to the board: modules, ESP32, headers, wires.',
  ],
  'hb.tool.iron.use': [
    'Қаламсап сияқты, тек сабынан ұста. Ұшын аяқша мен түйіспеге бірге тигіз, 2–3 секундтан кейін дәнекер бер.',
    'Держи как ручку, только за рукоятку. Прижми жало сразу к ножке и площадке, через 2–3 секунды подай припой.',
    'Hold it like a pen, by the handle only. Touch the tip to the lead and the pad together, feed solder after 2–3 seconds.',
  ],
  'hb.tool.iron.safe': [
    'Ұшын ұстама, әрқашан тұғырына қой, жұмыс біткенде розеткадан суыр.',
    'Жало не трогай, всегда ставь на подставку, после работы вынь вилку из розетки.',
    'Never touch the tip, always use the stand, unplug it when you finish.',
  ],
  'hb.tool.solder.what': [
    'Жұқа металл сым: оның ішінде флюс бар. Құрамында қорғасын бар.',
    'Тонкая металлическая проволока с флюсом внутри. В составе есть свинец.',
    'Thin metal wire with flux inside. It contains lead.',
  ],
  'hb.tool.solder.for': [
    'Балқып, аяқша мен түйіспені біріктіреді — ток жүретін жылтыр конус шығады.',
    'Расплавляется и соединяет ножку с площадкой — получается блестящий конус, по которому идёт ток.',
    'It melts and joins the lead to the pad — a shiny cone that carries current.',
  ],
  'hb.tool.solder.use': [
    'Дәнекерлеуішке емес, қызған аяқшаға тигіз. Ақырын, сараңданбай бер.',
    'Подавай не на жало, а на прогретую ножку. Понемногу, но не жалей.',
    'Feed it onto the heated lead, not the tip. A little at a time, but do not be stingy.',
  ],
  'hb.tool.solder.safe': [
    'Аузыңа салма, жұмыстан кейін қолыңды жу.',
    'Не бери в рот, мой руки после работы.',
    'Never in your mouth; wash your hands after work.',
  ],
  'hb.tool.flux.what': [
    'Дәнекердің жақсы ағуына көмектесетін зат. Жиынтықта жоқ — міндетті емес.',
    'Вещество, которое помогает припою растекаться. В наборе его нет — он не обязателен.',
    'A substance that helps solder flow. It is not in the kit — it is optional.',
  ],
  'hb.tool.flux.for': [
    'Түйіспені тазартып, дәнекерді сәл жылдамырақ ағызады. Дәнекердің ішінде флюс бар, сондықтан онсыз да болады.',
    'Очищает площадку, и припой растекается чуть быстрее. Внутри припоя уже есть флюс, так что можно и без него.',
    'Cleans the pad so solder flows a little sooner. The solder already has flux inside, so you can do without it.',
  ],
  'hb.tool.flux.use': [
    'Болса — қатар бойымен жұқа ғана жақ.',
    'Если есть — нанеси тонкой полоской вдоль ряда.',
    'If you have it — a thin line along the row.',
  ],
  'hb.tool.flux.safe': [
    'Қыздырғанда түтін шығады — бөлмені желдет.',
    'При нагреве дымит — проветривай.',
    'It smokes when heated — ventilate the room.',
  ],
  'hb.tool.stripper.what': [
    'Сымның оқшаулағышын кесуге арналған қысқыш.',
    'Клещи, которые снимают изоляцию с провода.',
    'Pliers that take the insulation off a wire.',
  ],
  'hb.tool.stripper.for': [
    'Сымның ұшын тазартады, сосын оны қалайлап, BMS-ке, ажыратқышқа, DC-DC-ге дәнекерлейміз.',
    'Зачищает конец провода, чтобы облудить его и припаять к BMS, выключателю, DC-DC.',
    'Strips the wire end so it can be tinned and soldered to the BMS, switch, DC-DC.',
  ],
  'hb.tool.stripper.use': [
    'Сымды өлшеміне сай ұяға сал, қыс да, оқшаулағышты тартып шығар. Мыс талшықтарды кеспе.',
    'Вставь провод в гнездо своего размера, сожми и стяни изоляцию. Медные жилки не перерезай.',
    'Put the wire in the slot of its size, squeeze and pull the insulation off. Do not cut the copper strands.',
  ],
  'hb.tool.cutters.what': [
    'Сым мен аяқшаларды кесетін кішкене қысқыш.',
    'Маленькие кусачки для проводов и ножек.',
    'Small cutters for wires and leads.',
  ],
  'hb.tool.cutters.for': [
    'Дәнекерлегеннен кейін артық ұзын аяқшаларды кеседі.',
    'Откусывают лишние длинные ножки после пайки.',
    'Trim the extra long leads after soldering.',
  ],
  'hb.tool.cutters.use': [
    'Жалпақ жағы платаға қарап тұрсын, аяқшаны дәнекердің үстінен кес.',
    'Плоской стороной к плате, режь ножку над пайкой.',
    'Flat side towards the board, cut the lead just above the joint.',
  ],
  'hb.tool.cutters.safe': [
    'Көзілдірік ки, кесінді бетіңнен ары ұшсын.',
    'Надень очки, кусочек должен лететь от лица.',
    'Wear glasses; the piece must fly away from your face.',
  ],
  'hb.tool.driver.what': [
    'Бұрандаларды бұрайтын құрал.',
    'Инструмент, которым закручивают винты.',
    'A tool for turning screws.',
  ],
  'hb.tool.driver.for': [
    'Платаларды, ұстағыштарды, плиталарды бекітеді, DC ұясының қысқыштарын тартады, DC-DC кернеуін баптайды.',
    'Крепит платы, держатели и плиты, затягивает клеммы гнезда DC и подстраивает напряжение DC-DC.',
    'Fixes boards, holders and plates, tightens the DC jack terminals and trims the DC-DC voltage.',
  ],
  'hb.tool.driver.use': [
    'Ұшын бұрандаға тік қой, басып тұрып бұра. Пластикте тым қатты тартпа.',
    'Ставь ровно в шлиц, прижимай и крути. В пластике не перетягивай.',
    'Seat it straight in the screw, press and turn. Do not over-tighten in plastic.',
  ],
  'hb.tool.mm.what': [
    'Кернеуді, токты, кедергіні өлшейтін аспап.',
    'Прибор, который измеряет напряжение, ток и сопротивление.',
    'A meter that measures voltage, current and resistance.',
  ],
  'hb.tool.mm.for': [
    'Аккумуляторлардың кернеуін және DC-DC шығысын тексереміз (4,90–4,99 В).',
    'Проверяем напряжение аккумуляторов и выход DC-DC (4,90–4,99 В).',
    'We check the cell voltage and the DC-DC output (4.90–4.99 V).',
  ],
  'hb.tool.mm.use': [
    'Қызыл щуп — плюсқа, қара — минусқа. Өлшеу шегін алдын ала таңда.',
    'Красный щуп — на плюс, чёрный — на минус. Предел измерения выбери заранее.',
    'Red probe on plus, black on minus. Choose the range before you measure.',
  ],
  'hb.tool.hand.what': [
    'Ойындағы «қол»: бөлшекті алу, қою, батырманы басу.',
    '«Рука» в игре: взять деталь, поставить её, нажать кнопку.',
    'The "hand" in the game: pick a part up, put it down, press a button.',
  ],
  'hb.tool.hand.for': [
    'Бөлшектерді орнына қою, сымдарды жалғау, ажыратқышты басу.',
    'Ставить детали на место, подключать провода, нажимать выключатель.',
    'Placing parts, plugging wires, pressing the switch.',
  ],
  'hb.tool.hand.use': [
    'Таңдап алып, жарқыраған жерге апар немесе бас.',
    'Выбери и перетащи на подсвеченное место или нажми на него.',
    'Pick and drag to the highlighted spot, or tap it.',
  ],
  // ---- parts
  'hb.part.header.n': ['Штырьлі разъём (pin header)', 'Штыревой разъём (pin header)', 'Pin header'],
  'hb.part.header.what': [
    'Пластик жолақтағы металл істікшелер қатары. Модульді платаға қосады.',
    'Ряд металлических штырьков в пластиковой планке. Соединяет модуль с платой.',
    'A row of metal pins in a plastic strip. Connects a module to the board.',
  ],
  'hb.part.module.n': ['Датчик модулі', 'Модуль датчика', 'Sensor module'],
  'hb.part.module.what': [
    'Датчигі бар кішкене плата: BMP280 (қысым), SHT3x (температура, ылғалдылық), BH1750 (жарық), HMC5883L (магнит өрісі), GY-521 (қозғалыс).',
    'Маленькая плата с датчиком: BMP280 (давление), SHT3x (температура и влажность), BH1750 (свет), HMC5883L (магнитное поле), GY-521 (движение).',
    'A small board with a sensor: BMP280 (pressure), SHT3x (temperature and humidity), BH1750 (light), HMC5883L (magnetic field), GY-521 (motion).',
  ],
  'hb.part.esp32.n': ['ESP32', 'ESP32', 'ESP32'],
  'hb.part.esp32.what': [
    'Board 1-дегі борттық компьютер: датчиктерді оқиды, деректерді жазады және радиоға береді. USB-C арқылы бағдарламаланады.',
    'Бортовой компьютер на Board 1: читает датчики, пишет данные и передаёт их радио. Прошивается через USB-C.',
    'The flight computer on Board 1: reads the sensors, writes the data and hands it to the radio. Programmed over USB-C.',
  ],
  'hb.part.sd.n': ['microSD модулі', 'Модуль microSD', 'microSD module'],
  'hb.part.sd.what': [
    'Карта ұясы. Ұшу кезіндегі барлық өлшемдер осында жазылады. Board 2-ге төменнен қойылады.',
    'Гнездо для карты. Сюда записываются все измерения полёта. Ставится на Board 2 снизу.',
    'A card slot. Every measurement of the flight is written here. It goes onto Board 2 from underneath.',
  ],
  'hb.part.lora.n': ['LoRa модулі және антенна', 'LoRa-модуль и антенна', 'LoRa module and antenna'],
  'hb.part.lora.what': [
    'Ra-01 радиомодулі серіппе антеннамен: деректерді Жерге жібереді.',
    'Радиомодуль Ra-01 со спиральной антенной: отправляет данные на Землю.',
    'The Ra-01 radio module with a spring antenna: sends the data to the ground.',
  ],
  'hb.part.gps.n': ['GPS модулі және антенна', 'GPS-модуль и антенна', 'GPS module and antenna'],
  'hb.part.gps.what': [
    'Спутниктің орнын анықтайды. Керамикалық антенна керамика жағымен жоғары қарайды.',
    'Определяет, где находится спутник. Керамическая антенна ставится керамикой вверх.',
    'Finds where the satellite is. The ceramic antenna goes ceramic side up.',
  ],
  'hb.part.reg.n': ['Тұрақтандырғыш', 'Стабилизатор', 'Regulator'],
  'hb.part.reg.what': [
    'LM1117 датчиктерге 3,3 В жасайды. Жазуы бар қара жағы ESP32-ге, металы конденсаторларға қарайды.',
    'LM1117 делает 3,3 В для датчиков. Чёрная сторона с надписью — к ESP32, металл — к конденсаторам.',
    'The LM1117 makes 3.3 V for the sensors. The black marked side faces the ESP32, the metal faces the capacitors.',
  ],
  'hb.part.cap.n': ['Конденсатор', 'Конденсатор', 'Capacitor'],
  'hb.part.cap.what': [
    'Тұрақтандырғыштың қасындағы кішкене «бак»: кернеуді тегістейді. Полярлығы бар.',
    'Маленький «бачок» возле стабилизатора: сглаживает напряжение. У него есть полярность.',
    'A small "tank" next to the regulator: smooths the voltage. It has a polarity.',
  ],
  'hb.part.bms.n': ['BMS', 'BMS', 'BMS'],
  'hb.part.bms.what': [
    '3S аккумуляторларды қорғайтын плата: артық зарядтан, терең разрядтан және тұйықталудан.',
    'Плата защиты 3S-аккумуляторов: от перезаряда, глубокого разряда и короткого замыкания.',
    'The 3S protection board: guards the cells against overcharge, deep discharge and short circuits.',
  ],
  'hb.part.dcdc.n': ['DC-DC (LM2596)', 'DC-DC (LM2596)', 'DC-DC (LM2596)'],
  'hb.part.dcdc.what': [
    'Аккумулятор кернеуін (9–12,6 В) Board 1 үшін 4,90–4,99 В-қа түсіреді. Бұрандамен бапталады.',
    'Понижает напряжение аккумуляторов (9–12,6 В) до 4,90–4,99 В для Board 1. Настраивается винтиком.',
    'Steps the cell voltage (9–12.6 V) down to 4.90–4.99 V for Board 1. Set with a small screw.',
  ],
  'hb.part.cell.n': ['18650 аккумуляторы', 'Аккумулятор 18650', '18650 cell'],
  'hb.part.cell.what': [
    'Цилиндр тәрізді литий аккумулятор. Үшеуі тізбектей (3S) 9–12,6 В береді. Жалпақ ұшы — минус, серіппеге.',
    'Цилиндрический литиевый аккумулятор. Три последовательно (3S) дают 9–12,6 В. Плоский торец — минус, к пружине.',
    'A cylindrical lithium cell. Three in series (3S) give 9–12.6 V. The flat end is minus, to the spring.',
  ],
  'hb.part.switch.n': ['Ажыратқыш', 'Выключатель', 'Switch'],
  'hb.part.switch.what': [
    'BMS пен DC-DC арасындағы плюс сымындағы кнопка: бүкіл спутникті қосады және сөндіреді.',
    'Клавиша в плюсовом проводе между BMS и DC-DC: включает и выключает весь спутник.',
    'A rocker in the plus line between the BMS and the DC-DC: switches the whole satellite on and off.',
  ],
  'hb.part.jack.n': ['DC ұясы', 'Гнездо DC', 'DC jack'],
  'hb.part.jack.what': [
    'Зарядтағыш осы ұяға қосылады. Ол BMS шығысына тікелей жалғанған.',
    'Сюда подключается зарядка. Гнездо подключено прямо к выходу BMS.',
    'The charger plugs in here. It is wired directly to the BMS output.',
  ],
  'hb.part.jumpers.n': ['Жалғағыш сымдар', 'Перемычки', 'Jumper wires'],
  'hb.part.jumpers.what': [
    'Ұштарында қосқышы бар түрлі түсті сымдар: платаларды істікшеден істікшеге, бірдей жазулар бойынша жалғайды.',
    'Цветные провода с разъёмами на концах: соединяют платы пин в пин по одинаковым подписям.',
    'Coloured wires with connectors on the ends: join the boards pin to pin by matching labels.',
  ],
  // ---- terms
  'hb.term.soldering.n': ['Дәнекерлеу', 'Пайка', 'Soldering'],
  'hb.term.soldering.what': [
    'Металды балқытып, екі бөлікті электрлік жалғау. Жақсы дәнекер — жылтыр, тегіс конус.',
    'Соединение деталей расплавленным металлом так, чтобы шёл ток. Хорошая пайка — гладкий блестящий конус.',
    'Joining parts with molten metal so current can flow. A good joint is a smooth shiny cone.',
  ],
  'hb.term.tinning.n': ['Қалайлау', 'Лужение', 'Tinning'],
  'hb.term.tinning.what': [
    'Сымның тазартылған ұшын алдын ала дәнекермен жабу. Сосын ол тез әрі берік дәнекерленеді.',
    'Покрыть зачищенный конец провода припоем заранее. Потом он паяется быстро и надёжно.',
    'Coating a stripped wire end with solder in advance. Then it solders quickly and firmly.',
  ],
  'hb.term.polarity.n': ['Полярлық', 'Полярность', 'Polarity'],
  'hb.term.polarity.what': [
    'Плюс пен минус қайда екені. Аккумуляторлар, конденсаторлар, қуат сымдары тек полярлығы бойынша қосылады.',
    'Где плюс и где минус. Аккумуляторы, конденсаторы и провода питания подключаются строго по полярности.',
    'Which side is plus and which is minus. Cells, capacitors and power wires go in strictly by polarity.',
  ],
  'hb.term.short.n': ['Қысқа тұйықталу', 'Короткое замыкание', 'Short circuit'],
  'hb.term.short.what': [
    'Плюс пен минус тікелей жалғанып қалса, үлкен ток жүреді: сымдар қызады, бөлшектер күйеді.',
    'Когда плюс и минус соединяются напрямую, идёт огромный ток: провода греются, детали сгорают.',
    'When plus and minus touch directly, a huge current flows: wires heat up and parts burn.',
  ],
  'hb.term.i2c.n': ['I2C шинасы', 'Шина I2C', 'I2C bus'],
  'hb.term.i2c.what': [
    'Екі сым (SDA және SCL): бес датчик соларда бірге отырады, әрқайсысының өз мекенжайы бар.',
    'Два провода (SDA и SCL): на них вместе сидят пять датчиков, у каждого свой адрес.',
    'Two wires (SDA and SCL): the five sensors share them, each with its own address.',
  ],
  'hb.term.spi.n': ['SPI шинасы', 'Шина SPI', 'SPI bus'],
  'hb.term.spi.what': [
    'ESP32 microSD және LoRa-мен SCK, MOSI, MISO арқылы сөйлеседі; әр құрылғыда өз CS/NSS сымы бар.',
    'ESP32 говорит с microSD и LoRa по общим SCK, MOSI, MISO; у каждого устройства свой провод CS/NSS.',
    'The ESP32 talks to the microSD and LoRa over shared SCK, MOSI, MISO; each device has its own CS/NSS wire.',
  ],
  'hb.term.uart.n': ['UART', 'UART', 'UART'],
  'hb.term.uart.what': [
    'Екі сым RX және TX: GPS деректерін ESP32-ге осылай жібереді.',
    'Два провода RX и TX: так GPS передаёт данные в ESP32.',
    'Two wires, RX and TX: this is how the GPS sends its data to the ESP32.',
  ],
};
