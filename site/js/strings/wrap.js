// Chapter 7 — Wrap-up: final check, power on, Inspect.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.wrap': ['Қорытынды', 'Итог', 'Wrap-up'],
  'coach.ch.wrap.start': [
    'Соңы: бастысын тексеріп, спутникті қосамыз және шармен ұшуға жібереміз.',
    'Финал: проверим главное, включим спутник и отправим его в полёт на шаре.',
    'Finale: check the essentials, switch on and send the satellite up on its balloon.',
  ],
  // ---- wrap-check
  's.wrap-check.t': ['Алғаш қоспас бұрын', 'Перед первым включением', 'Before the first power-on'],
  's.wrap-check.x': [
    'Әр тармақты тексеріп, белгіле. Тармақты бассаң, камера сол жерге барады.',
    'Проверь и отметь каждый пункт. Нажмёшь на пункт — камера покажет это место.',
    'Check and tick each item. Tap an item and the camera shows that spot.',
  ],
  'p.wrap-check.check': ['6 тармақты тексер', 'Проверь 6 пунктов', 'Check the 6 items'],
  'coach.step.wrap-check': [
    'Алғаш қоспас бұрын тізім бойынша өтейік. Тармақты бассаң — сол жерді көрсетемін.',
    'Перед первым включением пройдём по списку. Нажмёшь на пункт — покажу это место.',
    "Before the first power-on, let's go through the list. Tap an item and I'll show you the spot.",
  ],
  'tk.c1': [
    'DC-DC шығысы 5 В-тан сәл төмен: 4,90–4,99 В',
    'Выход DC-DC чуть ниже 5 В: 4,90–4,99 В',
    'The DC-DC output is just under 5 V: 4.90–4.99 V',
  ],
  'tk.c2': ['OUT+ → VIN, OUT− → GND', 'OUT+ → VIN, OUT− → GND', 'OUT+ → VIN, OUT− → GND'],
  'tk.c3': ['Тұрақтандырғыш дұрыс бағытта', 'Стабилизатор стоит правильно', 'Regulator facing the right way'],
  'tk.c4': [
    'Аккумуляторлар полярлығы бойынша салынған',
    'Аккумуляторы стоят по полярности',
    'Cells are in with the right polarity',
  ],
  'tk.c5': [
    'Шашыраған талшық пен дәнекер көпірі жоқ',
    'Нет торчащих жил и перемычек припоя',
    'No stray strands or solder bridges',
  ],
  'tk.c6': [
    'Сымдар рейкалар бойымен жатқызылған, USB ажыратылған',
    'Провода уложены вдоль реек, USB отключён',
    'Wires tucked along the rails, USB unplugged',
  ],
  // ---- wrap-power
  's.wrap-power.t': ['Қосу', 'Включение', 'Power on'],
  's.wrap-power.x': [
    'Ажыратқышты қос: ток аккумуляторлардан BMS, ажыратқыш және DC-DC арқылы Board 1-ге, одан басқа платаларға жүреді.',
    'Включи выключатель: ток пойдёт от аккумуляторов через BMS, выключатель и DC-DC на Board 1, а от неё — на остальные платы.',
    'Flip the switch: current flows from the cells through the BMS, the switch and the DC-DC into Board 1, and from there to the other boards.',
  ],
  'p.wrap-power.on': [
    'Ажыратқышты қос (төменгі пластинада)',
    'Включи выключатель (на нижней плите)',
    'Turn on the switch (on the bottom plate)',
  ],
  'p.wrap-power.predict': ['Нәтижені болжа', 'Предскажи результат', 'Predict the result'],
  'coach.step.wrap-power': [
    'Бәрі тексерілді. Төменгі пластинадағы ажыратқышты қос.',
    'Всё проверено. Включай выключатель на нижней плите.',
    'Everything is checked. Flip the switch on the bottom plate.',
  ],
  // ---- wrap-inspect
  's.wrap-inspect.t': ['CubeSat жиналды!', 'CubeSat собран!', 'CubeSat assembled!'],
  's.wrap-inspect.x': [
    'Енді спутникті еркін қара: бөлшектеп көрсет, қабаттарды сөндір, кез келген сымды басып, ол қайдан қайда баратынын көр.',
    'Теперь осмотри спутник свободно: разнеси детали, выключай слои, нажми на любой провод — увидишь, откуда и куда он идёт.',
    'Now explore the satellite freely: explode it, switch layers off, tap any wire to see where it runs from and to.',
  ],
  'p.wrap-inspect.inspect': ['Қарау режимін аш', 'Открой режим осмотра', 'Open Inspect mode'],
  'coach.step.wrap-inspect': [
    'Спутник жиналды. Енді оны экранда бөлшектеп, қабаттарды сөндіріп, әр сымның қайда баратынын көруге болады.',
    'Спутник собран. Теперь его можно разобрать на экране, выключать слои и смотреть, куда идёт каждый провод.',
    'The satellite is built. Now you can take it apart on screen, switch layers off and see where every wire runs.',
  ],
};
