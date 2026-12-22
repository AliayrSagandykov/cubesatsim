// Chapter 6 — Case, USB, jumpers, panels.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.case': ['Корпусты жинау', 'Сборка корпуса', 'Closing the case'],
  'coach.ch.case.start': [
    'Құрылым: корпусты жабамыз. Жоғарғы секция алдында платаларды жалғап, USB арқылы тексереміз.',
    'Конструкция: закрываем корпус. Перед верхней секцией соединим платы и проверим их по USB.',
    'Structure: we close the case. Before the upper section we connect the boards and test them over USB.',
  ],
  'coach.ch.case.end': [
    'Корпус жабылды. Соңғы тексеру мен қосу қалды.',
    'Корпус закрыт. Осталась финальная проверка и включение.',
    'The case is closed. Only the final check and power-on are left.',
  ],
  // ---- case-lower
  's.case-lower.t': ['Төменгі секция', 'Нижняя секция', 'Lower section'],
  's.case-lower.x': [
    'Төменгі секцияны жауып, қара бүйір панельдерді рейкалардың ойықтарына саламыз. Жалюзидің бағыты маңызды: тамшы сыртқа ағуы керек.',
    'Закрываем нижнюю секцию: чёрные боковые панели вставляем в пазы реек. Важно, как стоят жалюзи: капля должна стекать наружу.',
    'Close the lower section: slide the black side panels into the rail grooves. The louvre direction matters: a drop must run outside.',
  ],
  's.case-lower.warn': ['Жаңбырда ұшырма.', 'Не запускай в дождь.', "Don't launch in rain."],
  'p.case-lower.panels': [
    '4 панельді дұрыс бағытта сал',
    'Вставь 4 панели правильной стороной',
    'Slide in the 4 panels the right way',
  ],
  'coach.step.case-lower': [
    'Төменгі секцияны қара панельдермен жабамыз. Жалюзи тамшыны сыртқа ағызуы керек.',
    'Закрываем нижнюю секцию чёрными панелями. Жалюзи должны уводить каплю наружу.',
    'We close the lower section with the black panels. The louvres must send a drop outside.',
  ],
  'coach.q.louvre': [
    'Жалюзи панельді қалай саламыз?',
    'Как поставить панель с жалюзи?',
    'Which way does the louvred panel go?',
  ],
  'coach.r.louvre': [
    'Жаңбыр тамшысы ламельдер бойымен сыртқа ағатындай.',
    'Так, чтобы капля дождя стекала по ламелям наружу.',
    'So that a raindrop runs along the slats to the outside.',
  ],
  'coach.good.louvre': [
    'Иә: су сыртқа ағады, электроника құрғақ.',
    'Да: вода уходит наружу, электроника сухая.',
    'Yes: water runs out, the electronics stay dry.',
  ],
  'opt.louvreOut': ['Тамшы сыртқа ағады', 'Капля стекает наружу', 'A drop runs outside'],
  'opt.louvreIn': ['Тамшы ішке ағады', 'Капля затекает внутрь', 'A drop runs inside'],
  'm.louvreIn': [
    'Бұлай болса, жаңбыр тамшысы жалюзи бойымен ішке, электроникаға ағады. Панельді аударып сал: ламельдер тамшы сыртқа ағатындай көлбеу болуы керек.',
    'Так капля дождя потечёт по ламелям внутрь, на электронику. Переверни панель: ламели должны быть наклонены так, чтобы вода стекала наружу.',
    'This way a raindrop runs along the slats inside, onto the electronics. Flip the panel: the slats must slope so water runs outside.',
  ],
  // ---- case-usb
  's.case-usb.t': ['USB-C және бағдарлама', 'USB-C и прошивка', 'USB-C and firmware'],
  's.case-usb.x': [
    'Жоғарғы секцияны жаппас бұрын ESP32-ге USB-C қосамыз: осылай бағдарлама жүктеп, модульдерді тексеруге болады. Спутник бұл кезде сөндірулі болуы керек.',
    'Перед закрытием верхней секции подключаем USB-C к ESP32: так можно загрузить прошивку и проверить модули. Спутник при этом должен быть выключен.',
    'Before closing the upper section, plug USB-C into the ESP32: that is how the firmware is uploaded and the modules are tested. The satellite must be switched off.',
  ],
  's.case-usb.warn': [
    'USB арқылы бағдарлама жүктеу — тек спутник сөндірулі кезде.',
    'Прошивка по USB — только при выключенном спутнике.',
    'Flash over USB only with the satellite switched OFF.',
  ],
  'p.case-usb.usb': [
    'USB-C қос, сосын тексерістен кейін ажырат',
    'Подключи USB-C, после проверки отключи',
    'Plug in USB-C, then unplug after testing',
  ],
  'p.case-usb.usb.unplug': [
    'Тексерістен кейін USB-ді ажырат',
    'После проверки отключи USB',
    'Unplug USB after testing',
  ],
  'p.case-usb.usb.usb': [
    'USB-C кабелін ESP32-ге қос',
    'Подключи кабель USB-C к ESP32',
    'Plug the USB-C cable into the ESP32',
  ],
  'coach.step.case-usb': [
    'Корпус ашық тұрғанда USB-C қосып, бағдарлама жүктеуге болады. Тек спутник сөндірулі кезде.',
    'Пока корпус открыт, можно подключить USB-C и загрузить прошивку. Только когда спутник выключен.',
    'While the case is open you can plug in USB-C and upload the firmware. Only with the satellite switched off.',
  ],
  // ---- case-jumpers
  's.case-jumpers.t': ['Платаларды жалғау', 'Соединение плат', 'Connecting the boards'],
  's.case-jumpers.x': [
    'Платаларды жалғағыш сымдармен (джамперлермен) қосамыз: Board 1 мен Board 2 арасында SPI/LoRa желілері, Board 3-ке I2C және UART. Ажыратқыштардағы жазуларды салыстыр: істікшеге істікше.',
    'Платы соединяем перемычками (джамперами): линии SPI/LoRa между Board 1 и Board 2, I2C и UART к Board 3. Сверяй подписи на разъёмах: пин к пину.',
    'Connect the boards with jumper wires: SPI/LoRa lines between Board 1 and Board 2, I2C and UART to Board 3. Match the header labels pin to pin.',
  ],
  'p.case-jumpers.b2': ['Board 1 → Board 2: 10 сым', 'Board 1 → Board 2: 10 проводов', 'Board 1 → Board 2: 10 wires'],
  'p.case-jumpers.b3': ['Board 1 → Board 3: 7 сым', 'Board 1 → Board 3: 7 проводов', 'Board 1 → Board 3: 7 wires'],
  'coach.step.case-jumpers': [
    'Платаларды джамперлермен жалғаймыз: істікше істікшеге, бірдей жазулар бойынша. Алғашқы үшеуін қолмен, қалғандары дәл солай.',
    'Соединяем платы перемычками: пин к пину, по одинаковым подписям. Первые три — руками, остальные так же.',
    'We link the boards with jumpers: pin to pin, by matching labels. The first three by hand, the rest the same way.',
  ],
  'dg.inter.cap': [
    'Видеода алғашқы үш сым көрсетілген. Қалғандары дәл солай жалғанады: істікше істікшеге, бірдей жазулар бойынша — барлық платалар осылай байланысады.',
    'На видео показаны первые три провода. Остальные подключаются точно так же: пин к пину, по одинаковым подписям — так соединяются все платы.',
    "The video shows the first three wires. The rest connect the same way, pin to pin by matching labels — that's how all the boards are linked.",
  ],
  'dg.board1to2': ['Board 1 → Board 2', 'Board 1 → Board 2', 'Board 1 → Board 2'],
  'dg.board1to3': ['Board 1 → Board 3', 'Board 1 → Board 3', 'Board 1 → Board 3'],
  // ---- case-plexi
  's.case-plexi.t': ['Оргшыны панельдер', 'Панели из оргстекла', 'Plexiglass panels'],
  's.case-plexi.x': [
    'Жоғарғы секцияны мөлдір оргшыны панельдермен жабамыз, олар арқылы электроника көрінеді. Қорғаныс үлдірін алуды ұмытпа. Жоғарғы сегізбұрышты оргшыны пластина міндетті емес — ол тек спутникті герметикалау үшін керек.',
    'Верхнюю секцию закрываем прозрачными панелями из оргстекла, через них видно электронику. Не забудь снять защитную плёнку. Верхняя восьмиугольная пластина из оргстекла необязательна — она нужна только для герметизации спутника.',
    "Close the upper section with clear plexiglass panels so the electronics stay visible. Peel off the protective film. The octagonal plexiglass top plate is optional — it's only needed to seal the satellite.",
  ],
  'p.case-plexi.peel': ['Екі панельден үлдірді ал', 'Сними плёнку с обеих панелей', 'Peel the film off both panels'],
  'p.case-plexi.peel.filmYp': ['Үлдірді ал (1-панель)', 'Сними плёнку (панель 1)', 'Peel the film (panel 1)'],
  'p.case-plexi.peel.filmYm': ['Үлдірді ал (2-панель)', 'Сними плёнку (панель 2)', 'Peel the film (panel 2)'],
  'p.case-plexi.place': [
    'Оргшыны мен қара панельдерді сал',
    'Вставь оргстекло и чёрные панели',
    'Slide in the plexiglass and the black panels',
  ],
  'coach.step.case-plexi': [
    'Жоғарғы секцияны электроника көрініп тұруы үшін мөлдір оргшынымен жабамыз. Алдымен қорғаныс үлдірін ал.',
    'Верх закрываем прозрачным оргстеклом, чтобы видеть электронику. Сначала сними защитную плёнку.',
    'The top section gets clear plexiglass so the electronics stay visible. Peel off the protective film first.',
  ],
  // ---- case-top
  's.case-top.t': ['Жоғарғы пластина', 'Верхняя плита', 'Top plate'],
  's.case-top.x': [
    'Алдымен жоғарғы пластинаны құралмен ақырын қағып отырғызамыз — саңылаулар жойылады. Содан кейін ғана саморездерді бұраймыз. Айқастыра және артық күш салмай бұра.',
    'Сначала осаживаем верхнюю пластину: постукиваем по ней инструментом, чтобы убрать щели. И только потом закручиваем саморезы. Закручивай крест-накрест и без лишнего усилия.',
    'First seat the top plate by tapping it with a tool to close the gaps. Only then drive in the self-tapping screws. Tighten them in a criss-cross order without excess force.',
  ],
  's.case-top.warn': [
    'Саморез пластикте ойма кеседі, тым қатты тартсаң, ол бұзылады.',
    'Саморез сам нарезает резьбу в пластике, и если перетянуть, она сорвётся.',
    'The screw cuts its own thread in the plastic and will strip it if overtightened.',
  ],
  'p.case-top.place': ['Жоғарғы пластинаны қой', 'Поставь верхнюю плиту', 'Put the top plate on'],
  'p.case-top.tap': [
    'Пластинаны бұрағыштың сабымен қағып отырғыз',
    'Осади пластину: постучи ручкой отвёртки',
    'Seat the plate: tap it with the screwdriver handle',
  ],
  'p.case-top.screw': [
    '4 саморезді айқастыра бұра',
    'Закрути 4 самореза крест-накрест',
    'Drive the 4 self-tapping screws criss-cross',
  ],
  'coach.step.case-top': [
    'Жоғарғы пластинаны алдымен ақырын қағып отырғызамыз, сосын саморездерді айқастыра бұраймыз.',
    'Верхнюю плиту сначала осаживаем лёгкими ударами, потом закручиваем саморезы крест-накрест.',
    'First seat the top plate with light taps, then drive the self-tapping screws criss-cross.',
  ],
};
