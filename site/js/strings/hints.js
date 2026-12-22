// The Hint button. hint.<what>.1 = what to do · .2 = where and how · .a .b .c = the sequence shown one line at a time.
// key → [kk, ru, en]; 'key@easy' replaces the text on that level. What {x}, {n} … are: hintPlan() in js/actions/*.js.
// Facts and times only from config.js and the step data. Which line is shown when: js/engine/hints.js.
export default {
  // ---- shared
  'hint.seq': ['{i} / {m}. {x}', '{i} из {m}. {x}', '{i} of {m}. {x}'],
  'hint.next': ['Әрі қарай', 'Дальше', 'Next'],
  'hint.level': ['Кеңес, {n}-деңгей / 3', 'Подсказка, уровень {n} из 3', 'Hint, level {n} of 3'],
  'hint.tool.1': [
    '«{x}» құралын ал — {k} саны бар түйме.',
    'Возьми «{x}» — кнопка с цифрой {k}.',
    'Take the {x} — the button with the number {k}.',
  ],
  'hint.tool.2': [
    'Алдымен «{x}» құралын ал: қол көрсетіп тұрған {k} саны бар түймені бір рет бас.',
    'Сначала возьми «{x}»: нажми один раз на кнопку с цифрой {k}, на неё показывает рука.',
    'First take the {x}: press the button with the number {k} once, the hand is pointing at it.',
  ],
  'hint.tool.a': [
    '{k} саны бар түймені бас — қолыңда «{x}» болады.',
    'Нажми кнопку с цифрой {k} — в руке окажется «{x}».',
    'Press the button with the number {k} — now you hold the {x}.',
  ],
  'hint.end.count': [
    'Осында {m} / {m} шыққанда, тапсырма бітеді.',
    'Когда здесь будет {m} / {m}, задание выполнено.',
    'When this shows {m} / {m}, the task is done.',
  ],
  'hint.end.one': [
    'Бәрі дұрыс болса, осы жерде келесі тапсырма шығады.',
    'Когда получится, здесь появится следующее задание.',
    'When it works, the next task appears here.',
  ],
  'hint.done': [
    'Бұл қадам бітті. Төменгі оң жақтағы «{x}» түймесін бас.',
    'Этот шаг готов. Нажми «{x}» справа внизу.',
    'This step is done. Press «{x}» at the bottom right.',
  ],
  'hint.after2': [
    'Қиын болса, «Кеңес» түймесін бас.',
    'Если трудно, нажми «Подсказка».',
    'If you are stuck, press “Hint”.',
  ],

  // ---- find something on the model
  'hint.find.1': [
    'Модельден тап: {x}. Қалғаны: {n}.',
    'Найди на модели: {x}. Осталось: {n}.',
    'Find on the model: {x}. Left: {n}.',
  ],
  'hint.find.2': [
    'Қол дәл соны көрсетіп тұр: {x}. Сары шеңберді бір рет бас.',
    'Рука показывает, где это: {x}. Нажми на жёлтый кружок один раз.',
    'The hand shows where it is: {x}. Press the yellow ring once.',
  ],
  'hint.find.a': ['Міне: {x}.', 'Вот оно: {x}.', 'Here it is: {x}.'],
  'hint.find.b': [
    'Осы шеңберді бір рет басып, қоя бер. Ол жасылға айналады.',
    'Нажми на этот кружок один раз и отпусти. Он станет зелёным.',
    'Press this ring once and let go. It turns green.',
  ],
  'hint.plug.1': [
    'Антеннаның {x} коннекторын сырт еткіз: ол сары шеңбердің ішінде.',
    'Защёлкни разъём антенны {x}: он в жёлтом кружке.',
    'Snap the {x} antenna plug in: it is in the yellow ring.',
  ],
  'hint.plug.2': [
    'Қол көрсеткен {x} ұясын бір рет бас — коннектор сырт етіп орнына түседі.',
    'Нажми один раз на гнездо {x}, куда показывает рука, — разъём защёлкнется.',
    'Press the {x} socket once where the hand points — the plug clicks in.',
  ],
  'hint.plug.a': ['Бұл — платадағы {x} ұясы.', 'Это гнездо {x} на плате.', 'This is the {x} socket on the board.'],
  'hint.plug.b': [
    'Оны бір рет бас та, сырт еткенін күт.',
    'Нажми на него один раз и дождись щелчка.',
    'Press it once and wait for the click.',
  ],
  'hint.tug.1': [
    'Сымның мықты ұсталғанын тексер: сымдағы сары шеңберді бас. Қалғаны: {n}.',
    'Проверь, крепко ли держится провод: нажми на жёлтый кружок на нём. Осталось: {n}.',
    'Check that the wire holds: press the yellow ring on it. Left: {n}.',
  ],
  'hint.tug.2': [
    'Қол көрсеткен сымды бір рет бас. Бұл — сымды ақырын тарту.',
    'Нажми один раз на провод, куда показывает рука. Это значит: слегка потянуть.',
    'Press the wire once where the hand points. That is a gentle tug.',
  ],
  'hint.tug.a': ['Міне, тексеретін сым.', 'Вот провод, который надо проверить.', 'This is the wire to check.'],
  'hint.tug.b': [
    'Оны бір рет бас: сым шықпаса, қысқыш мықты.',
    'Нажми на него один раз: если провод не вышел, зажим держит.',
    'Press it once: if the wire stays in, the clamp holds.',
  ],
  'hint.align.1': [
    'Бөлшекті түзет: {x}. Дәнекерлеуішпен сары шеңберді бас. Қалғаны: {n}.',
    'Выровняй деталь: {x}. Нажми паяльником на жёлтый кружок. Осталось: {n}.',
    'Straighten the part: {x}. Press the yellow ring with the iron. Left: {n}.',
  ],
  'hint.align.2': [
    'Дәнекерлеуішпен қол көрсеткен жерді бір рет бас: пин жібиді де, бөлшек тік тұрады.',
    'Нажми паяльником один раз, куда показывает рука: пин прогреется, и деталь встанет ровно.',
    'Press once with the iron where the hand points: the pin warms up and the part sits straight.',
  ],
  'hint.align.a': [
    'Бұл бөлшек әзір бір пинмен ғана ұсталып тұр, сондықтан оны түзетуге болады.',
    'Эта деталь держится пока на одном пине, поэтому её можно выровнять.',
    'This part hangs on one pin so far, so it can still be straightened.',
  ],
  'hint.align.b': [
    'Сары шеңберді бір рет бас — ол өзі түзеледі.',
    'Нажми на жёлтый кружок один раз — она выровняется.',
    'Press the yellow ring once — it straightens.',
  ],
  'hint.tap.1': [
    'Плитаны бұрағыштың сабымен қақ: сары шеңберді бас. Қалған соққы: {n}.',
    'Осади плиту ручкой отвёртки: нажимай на жёлтый кружок. Осталось ударов: {n}.',
    'Tap the plate down with the screwdriver handle: press the yellow ring. Taps left: {n}.',
  ],
  'hint.tap.2': [
    'Бір жерді {m} рет қысқа бас — қол көрсеткен шеңберді.',
    'Нажми коротко {m} раза в одно место — на кружок, куда показывает рука.',
    'Press the same place {m} times, briefly — the ring under the hand.',
  ],
  'hint.tap.a': ['Осы жерден қағамыз.', 'Стучим вот здесь.', 'This is where to tap.'],
  'hint.tap.b': [
    'Басып, қоя бер — және тағы. Санауышқа қара.',
    'Нажми и отпусти, потом ещё раз. Следи за счётчиком.',
    'Press and let go, then again. Watch the counter.',
  ],

  // ---- put a part in its place
  'hint.place.1': [
    'Бөлшекті орнына қой: {x}. Ол төмендегі науада, орны — сары сұлба. Қалғаны: {n}.',
    'Поставь деталь на место: {x}. Она в лотке внизу, её место — жёлтый силуэт. Осталось: {n}.',
    'Put the part in place: {x}. It is in the tray below, its place is the yellow outline. Left: {n}.',
  ],
  'hint.place.1@easy': [
    'Науадан ал: {x}. Сары сұлбаға апар. Қалғаны: {n}.',
    'Возьми в лотке: {x}. Веди на жёлтый силуэт. Осталось: {n}.',
    'Take it from the tray: {x}. Move it to the yellow shape. Left: {n}.',
  ],
  'hint.place.2': [
    'Бөлшекті науадан сары сұлбаға сүйреп апарып, жібер. Немесе екі рет бас: бөлшекті, сосын сұлбаны.',
    'Потяни деталь из лотка на жёлтый силуэт и отпусти. Или нажми дважды: на деталь, потом на силуэт.',
    'Drag the part from the tray to the yellow outline and let go. Or press twice: the part, then the outline.',
  ],
  'hint.place.a': [
    'Науадағы бөлшек осы: {x}. Оны бас.',
    'Вот эта деталь в лотке: {x}. Нажми на неё.',
    'This is the part in the tray: {x}. Press it.',
  ],
  'hint.place.b': [
    'Енді осы сары сұлбаны бас — бөлшек өзі орнына түседі.',
    'Теперь нажми на этот жёлтый силуэт — деталь встанет сама.',
    'Now press this yellow outline — the part goes in by itself.',
  ],
  'hint.placeq.1': [
    'Бөлшек: {x}. Оны екі түрлі қоюға болады, бірі ғана дұрыс. Екі сұлбаны салыстыр да, дұрысын бас.',
    'Деталь: {x}. Её можно поставить по-разному, верно только одно. Сравни силуэты и нажми на верный.',
    'The part: {x}. It can go in different ways, only one is right. Compare the outlines and press the right one.',
  ],
  'hint.placeq.2': [
    '{r} Дұрыс сұлба — «{o}»: соны бір рет бас.',
    '{r} Верный силуэт — «{o}»: нажми на него один раз.',
    '{r} The right outline is «{o}»: press it once.',
  ],
  'hint.placeq.a': [
    'Қоятын бөлшек осы: {x}. Ол қолыңда.',
    'Ставим вот эту деталь: {x}. Она уже в руке.',
    'This is the part to place: {x}. You already hold it.',
  ],
  'hint.placeq.b': ['{r}', '{r}', '{r}'],
  'hint.placeq.c': [
    'Сондықтан мына сұлба керек: «{o}». Соны бас.',
    'Поэтому нужен этот силуэт: «{o}». Нажми на него.',
    'So you need this outline: «{o}». Press it.',
  ],
  'hint.flip.1': [
    'Платаны аудар: сары «{b}» түймесі немесе F пернесі.',
    'Переверни плату: жёлтая кнопка «{b}» или клавиша F.',
    'Turn the board over: the yellow «{b}» button or the F key.',
  ],
  'hint.flip.2': [
    'Платаның өзін, қол көрсеткен жерді, бір рет бас — ол аударылады.',
    'Нажми один раз прямо на плату, куда показывает рука, — она перевернётся.',
    'Press the board itself once where the hand points — it turns over.',
  ],
  'hint.flip.a': [
    'Бізге платаның артқы жағы керек: сол жақтан дәнекерлейміз.',
    'Нам нужна обратная сторона платы: паяем с неё.',
    'We need the back of the board: that is the side we solder.',
  ],
  'hint.flip.b': ['«{b}» түймесін бас.', 'Нажми кнопку «{b}».', 'Press the «{b}» button.'],

  // ---- iron
  'hint.solder.1': [
    'Пиндерді дәнекерле, сары шеңберлер: {p}. Қалғаны: {n}.',
    'Припаяй пины в жёлтых кружках: {p}. Осталось: {n}.',
    'Solder the pins in the yellow rings: {p}. Left: {n}.',
  ],
  'hint.solder.2': [
    'Қол көрсеткен пинді басып, жіберме: шамамен {s} секунд. Сақина жасыл болып, ішкі сақина толғанда жібер.',
    'Нажми на пин под рукой и держи около {s} секунд. Отпусти, когда кольцо зелёное и внутреннее кольцо замкнулось.',
    'Press the pin under the hand and hold for about {s} seconds. Let go when the ring is green and the inner ring has closed.',
  ],
  'hint.solder.2@easy': [
    'Қол көрсеткен пинді бір рет бас та, қара: ол {s} секундта өзі дәнекерленеді.',
    'Нажми на пин под рукой один раз и смотри: он припаяется сам за {s} секунды.',
    'Press the pin under the hand once and watch: it solders itself in {s} seconds.',
  ],
  'hint.solder.a': ['Дәнекерлеуіш ұшын осы пинге апар.', 'Наведи жало на этот пин.', 'Move the tip to this pin.'],
  'hint.solder.b': [
    'Басып, ұстап тұр: алдымен пин қызады, сосын дәнекер ағады.',
    'Нажми и держи: сначала пин греется, потом течёт припой.',
    'Press and hold: first the pin heats up, then the solder flows.',
  ],
  'hint.solder.b@easy': [
    'Бір рет бас. Пин қызады, дәнекер ағады.',
    'Нажми один раз. Пин нагреется, припой потечёт.',
    'Press once. The pin heats up, the solder flows.',
  ],
  'hint.solder.c': [
    'Шамамен {s} секундтан кейін жібер. Ертерек — суық дәнекер, {o} секундтан асса — қызып кетеді.',
    'Отпусти примерно через {s} секунды. Раньше — холодная пайка, дольше {o} секунд — перегрев.',
    'Let go after about {s} seconds. Earlier is a cold joint, longer than {o} seconds is too hot.',
  ],
  'hint.solder.c@easy': [
    'Күте тұр: жылтыр конус шығады.',
    'Подожди: появится блестящий конус.',
    'Wait: a shiny cone appears.',
  ],
  'hint.skipping': [
    'Қалған пиндер айналдырып көрсетіліп жатыр. Санауыш толғанша күт: {n} қалды.',
    'Остальные пины паяются в перемотке. Подожди, пока счётчик дойдёт до конца: осталось {n}.',
    'The other pins are being fast-forwarded. Wait for the counter: {n} left.',
  ],
  'hint.strip.1': [
    'Сым ұштарының оқшаулауын стриппермен ал: сары шеңберлер. Қалғаны: {n}.',
    'Сними изоляцию с концов проводов стриппером: жёлтые кружки. Осталось: {n}.',
    'Strip the wire ends with the stripper: the yellow rings. Left: {n}.',
  ],
  'hint.strip.2': [
    'Қол көрсеткен сым ұшын бір рет бас — оқшаулау сырғып түседі.',
    'Нажми один раз на конец провода под рукой — изоляция соскользнёт.',
    'Press the wire end under the hand once — the insulation slides off.',
  ],
  'hint.strip.a': [
    'Стрипперді осы сымның ұшына апар.',
    'Поднеси стриппер к концу этого провода.',
    'Move the stripper to the end of this wire.',
  ],
  'hint.strip.b': [
    'Бір рет бас: жалаңаш мыс көрінеді.',
    'Нажми один раз: появится голая медь.',
    'Press once: bare copper shows.',
  ],
  'hint.twist.1': [
    'Алдымен сым талшықтарын қолмен шиыр: «{h}» құралын алып, сары шеңберді бас. Қалғаны: {n}.',
    'Сначала скрути жилы рукой: возьми «{h}» и нажми на жёлтый кружок. Осталось проводов: {n}.',
    'First twist the strands by hand: take the {h} and press the yellow ring. Wires left: {n}.',
  ],
  'hint.twist.2': [
    'Қолмен, қол көрсеткен сым ұшын бір рет бас — талшықтар бірге шиырылады.',
    'Рукой, без паяльника, нажми один раз на конец провода под рукой — жилы скрутятся.',
    'With the hand, not the iron, press the wire end once — the strands twist together.',
  ],
  'hint.twist.a': [
    'Осы ұштан талшықтар шашырап тұр.',
    'На этом конце жилы растопырены.',
    'At this end the strands stick out.',
  ],
  'hint.twist.b': [
    'Қолмен бір рет бас — шиырылады. Сосын оны қалайылаймыз.',
    'Нажми рукой один раз — скрутятся. Потом этот конец залудим.',
    'Press once with the hand — they twist. Then we tin this end.',
  ],
  'hint.tin.1': [
    'Ұштарды дәнекермен қапта, яғни қалайыла: дәнекерлеуіш, сары шеңберлер. Қалғаны: {n}.',
    'Залуди концы, то есть покрой их припоем: паяльник, жёлтые кружки. Осталось: {n}.',
    'Tin the ends, that is, coat them with solder: the iron, the yellow rings. Left: {n}.',
  ],
  'hint.tin.2': [
    'Қол көрсеткен ұшты басып, шамамен {s} секунд ұста, сосын жібер.',
    'Нажми на конец под рукой, держи около {s} секунд и отпусти.',
    'Press the end under the hand, hold for about {s} seconds and let go.',
  ],
  'hint.tin.a': ['Дәнекерлеуіш ұшын осында қой.', 'Приложи жало сюда.', 'Put the tip here.'],
  'hint.tin.b': [
    '{s} секундтай ұста: металл қызады, дәнекер оны жұқа қаптайды. Сосын жібер.',
    'Держи около {s} секунд: металл прогреется, припой покроет его тонким слоем. Потом отпусти.',
    'Hold for about {s} seconds: the metal heats up and the solder coats it. Then let go.',
  ],
  'hint.melt.1': [
    'Дәнекерлеуішпен тесіктің шетін жібіт: сары шеңбер. Сосын ұяны бірден енгіз.',
    'Размягчи паяльником край отверстия: жёлтый кружок. Потом сразу вставь разъём.',
    'Soften the edge of the hole with the iron: the yellow ring. Then push the socket in at once.',
  ],
  'hint.melt.2': [
    'Қол көрсеткен жерді басып, сақина толғанша ұста — шамамен {s} секунд. Сосын «{b}» түймесі шығады.',
    'Нажми под рукой и держи, пока кольцо не заполнится, — около {s} секунды. Потом появится кнопка «{b}».',
    'Press under the hand and hold until the ring is full — about {s} seconds. Then the «{b}» button appears.',
  ],
  'hint.melt.a': [
    'Дәнекерлеуішті тесіктің шетіне қой.',
    'Приложи паяльник к краю отверстия.',
    'Put the iron on the edge of the hole.',
  ],
  'hint.melt.b': [
    'Басып ұста, {s} секундтай: пластик жұмсарады.',
    'Нажми и держи около {s} секунды: пластик станет мягким.',
    'Press and hold for about {s} seconds: the plastic turns soft.',
  ],
  'hint.meltin.1': [
    'Пластик ыстық! Суығанша енгіз: «{b}» түймесі.',
    'Пластик горячий! Вставляй, пока не остыл: кнопка «{b}».',
    'The plastic is hot! Push it in before it cools: the «{b}» button.',
  ],
  'hint.meltin.2': [
    '«{b}» түймесін қазір бас: пластик {s} секундта қатады.',
    'Нажми «{b}» прямо сейчас: пластик застынет за {s} секунд.',
    'Press «{b}» right now: the plastic sets in {s} seconds.',
  ],
  'hint.meltin.a': [
    'Осы жолақ азайып жатыр — пластик суып барады.',
    'Эта полоска убывает — пластик остывает.',
    'This bar is running down — the plastic is cooling.',
  ],
  'hint.meltin.b': [
    'Осы түймені бас — ұя орнына түседі.',
    'Нажми эту кнопку — разъём встанет на место.',
    'Press this button — the socket goes in.',
  ],

  // ---- wires
  'hint.route.1': [
    'Сымды жалға: {x}. Қосылатын жері — {d}. Қалғаны: {n}.',
    'Подключи провод: {x}. Ему нужно место {d}. Осталось: {n}.',
    'Connect the wire: {x}. It belongs to {d}. Left: {n}.',
  ],
  'hint.route.1@easy': [
    'Сымның ұшын оның орнына апар: түсі бірдей. Қалғаны: {n}.',
    'Отведи конец провода на его место: цвет одинаковый. Осталось: {n}.',
    'Take the wire end to its place: the same colour. Left: {n}.',
  ],
  'hint.route.2': [
    'Екі рет бас: алдымен сымның ұшын, сосын оның орнын — {d}. Қол жолды көрсетеді.',
    'Нажми дважды: сначала на конец провода, потом на его место — {d}. Рука показывает путь.',
    'Press twice: first the wire end, then its place — {d}. The hand shows the way.',
  ],
  'hint.route.2@easy': [
    'Екі рет бас: сымның ұшын, сосын түсі сондай шеңберді. Қол жолды көрсетеді.',
    'Нажми дважды: на конец провода, потом на кружок такого же цвета. Рука показывает путь.',
    'Press twice: the wire end, then the ring of the same colour. The hand shows the way.',
  ],
  'hint.route.b@easy': [
    'Енді түсі сондай шеңберді бас.',
    'Теперь нажми на кружок такого же цвета.',
    'Now press the ring of the same colour.',
  ],
  'hint.route.a': [
    'Бұл — сымның ұшы: {x}. Оны бас.',
    'Это конец провода: {x}. Нажми на него.',
    'This is the wire end: {x}. Press it.',
  ],
  'hint.route.b': ['Енді оның орнын бас: {d}.', 'Теперь нажми на его место: {d}.', 'Now press its place: {d}.'],
  'hint.connect.1': [
    'Джампермен бірдей жазуларды қос. Қазір — {x} пен {x}. Қалғаны: {n}.',
    'Соедини перемычкой одинаковые подписи. Сейчас — {x} и {x}. Осталось: {n}.',
    'Join the same labels with a jumper wire. Now {x} and {x}. Left: {n}.',
  ],
  'hint.connect.2': [
    'Екі рет бас: осы платадағы {x} пинін, сосын екінші платадағы {x} пинін. Қол жолды көрсетеді.',
    'Нажми дважды: на пин {x} здесь, потом на пин {x} на другой плате. Рука показывает путь.',
    'Press twice: the {x} pin here, then the {x} pin on the other board. The hand shows the way.',
  ],
  'hint.connect.a': ['{x} пинін бас.', 'Нажми на пин {x}.', 'Press the {x} pin.'],
  'hint.connect.b': [
    'Енді екінші платадан дәл сондай жазуы бар пинді бас: {x}.',
    'Теперь нажми на пин с такой же подписью на другой плате: {x}.',
    'Now press the pin with the same label on the other board: {x}.',
  ],
  'hint.rest.b': [
    'Қалғанын осы түйме бірден қосады: «{b}».',
    'Остальные соединит эта кнопка: «{b}».',
    'This button connects the rest: «{b}».',
  ],
  'hint.trace.1': [
    'Әр сымды қарап шық: қайдан шығып, қайда барады. Сары шеңберлер. Қалғаны: {n}.',
    'Посмотри каждый провод: откуда и куда он идёт. Жёлтые кружки. Осталось: {n}.',
    'Look at every wire: where it comes from and where it goes. The yellow rings. Left: {n}.',
  ],
  'hint.trace.2': [
    'Қол көрсеткен шеңберді бір рет бас — сым жанып, екі ұшының аты шығады.',
    'Нажми один раз на кружок под рукой — провод загорится и подпишутся оба конца.',
    'Press the ring under the hand once — the wire lights up and both ends are named.',
  ],
  'hint.trace.a': [
    'Мынау — әлі қаралмаған сым: {x}.',
    'Вот провод, который ты ещё не смотрел: {x}.',
    'Here is a wire you have not looked at yet: {x}.',
  ],
  'hint.trace.b': [
    'Бір рет бас та, жарықтың қайда жүгіргенін бақыла.',
    'Нажми один раз и проследи, куда бежит свет.',
    'Press once and watch where the light runs.',
  ],

  // ---- screws, cells, switches
  'hint.screw.1': [
    'Бұрандаларды бұрағышпен бекіт: сары шеңберлер. Қалғаны: {n}.',
    'Закрути винты отвёрткой: жёлтые кружки. Осталось: {n}.',
    'Tighten the screws with the driver: the yellow rings. Left: {n}.',
  ],
  'hint.screw.2': [
    'Қол көрсеткен бұранданы басып, сақина толғанша ұста — шамамен {s} секунд. Сосын бірден жібер.',
    'Нажми на винт под рукой и держи, пока кольцо не заполнится, — около {s} секунды. Потом сразу отпусти.',
    'Press the screw under the hand and hold until the ring is full — about {s} seconds. Then let go at once.',
  ],
  'hint.screw.2@easy': [
    'Осы бұранданы басып, ұстап тұр. Сақина толғанда жібер.',
    'Нажми на этот винт и держи. Кольцо заполнилось — отпусти.',
    'Press this screw and hold. When the ring is full, let go.',
  ],
  'hint.screw.a': ['Енді осы бұранда.', 'Сейчас — вот этот винт.', 'This is the next screw.'],
  'hint.screwx.a': [
    'Енді осы бұранда: бұрыштарды айқыш-ұйқыш бекітеміз, қарама-қарсысы — келесі.',
    'Сейчас — вот этот винт: углы закручиваем крест-накрест, следующий — напротив.',
    'This is the next screw: corners go criss-cross, the next one is opposite.',
  ],
  'hint.screw.b': [
    'Басып ұста, шамамен {s} секунд: сақина толады. Толғанда жібер, артық бұрама.',
    'Нажми и держи около {s} секунды: кольцо заполняется. Заполнилось — отпусти, не перетягивай.',
    'Press and hold for about {s} seconds: the ring fills up. When it is full, let go, do not overtighten.',
  ],
  'hint.cell.1': [
    'Аккумуляторды сал: серіппе жағында — минус. Серіппе қазір {w}. Қалғаны: {n}.',
    'Вставь аккумулятор: к пружине — минусом. Пружина сейчас {w}. Осталось: {n}.',
    'Put a cell in: minus goes to the spring. The spring is {w} here. Left: {n}.',
  ],
  'hint.cell.2': [
    'Бұл ұяға «{p}» керек. Науадағы элементті таңда, керек болса аудар, сосын қол көрсеткен ұяны бас.',
    'Для этого места нужно «{p}». Выбери элемент в лотке, при необходимости переверни и нажми на место под рукой.',
    'This slot needs «{p}». Pick a cell in the tray, turn it over if needed and press the slot under the hand.',
  ],
  'hint.cell.a': [
    'Науадан элементті таңда: бір рет бас.',
    'Выбери элемент в лотке: нажми один раз.',
    'Pick a cell in the tray: press it once.',
  ],
  'hint.cell.b': [
    'Жазуына қара: «{p}» болуы керек. Басқаша болса, элементті тағы бір рет бас — ол аударылады.',
    'Посмотри на подпись: должно быть «{p}». Если нет, нажми на элемент ещё раз — он перевернётся.',
    'Read its label: it must say «{p}». If not, press the cell again — it turns over.',
  ],
  'hint.cell.c': ['Енді осы ұяны бас.', 'Теперь нажми на это место.', 'Now press this slot.'],
  'hint.low': ['төменде', 'внизу', 'at the bottom'],
  'hint.high': ['жоғарыда', 'вверху', 'at the top'],
  'hint.toggle.1': [
    'Тапсырма: {x}. Модельдегі сары шеңберді бас.',
    'Задание: {x}. Нажми на жёлтый кружок на модели.',
    'The task: {x}. Press the yellow ring on the model.',
  ],
  'hint.toggle.2': [
    'Қол көрсеткен шеңберді бір рет бас та, қозғалысы біткенше күт.',
    'Нажми один раз на кружок под рукой и дождись, пока движение закончится.',
    'Press the ring under the hand once and wait until the movement ends.',
  ],
  'hint.toggle.a': ['Керегі осы жерде: {x}.', 'Нужное место здесь: {x}.', 'This is the place: {x}.'],
  'hint.toggle.b': ['Бір рет басып, жібер.', 'Нажми один раз и отпусти.', 'Press once and let go.'],
  'hint.guard.1': [
    'Алдымен қуатты өшір: «{b}». Қосулы кезде USB жалғауға болмайды.',
    'Сначала выключи питание: «{b}». При включённом питании USB не подключают.',
    'Turn the power off first: «{b}». USB must not be plugged in while it is on.',
  ],
  'hint.guard.2': [
    'Қол көрсеткен «{b}» түймесін бас. Содан кейін ғана кабельді жалға.',
    'Нажми «{b}», куда показывает рука. Только потом подключай кабель.',
    'Press «{b}» under the hand. Only then plug the cable in.',
  ],
  'hint.guard.a': [
    'Ажыратқыш қосулы тұр. «{b}» түймесін бас.',
    'Выключатель включён. Нажми «{b}».',
    'The switch is on. Press «{b}».',
  ],

  // ---- knobs and panels
  'hint.dial.1': [
    'Температураны {a}–{z} {u} аралығына қой: тетік немесе ▲ ▼ түймелері.',
    'Поставь температуру {a}–{z} {u}: ручка или кнопки ▲ ▼.',
    'Set the temperature to {a}–{z} {u}: the knob or the ▲ ▼ buttons.',
  ],
  'hint.dial.2': [
    'Қазір {v} {u}. {a} {u} болғанша қол көрсеткен түймені бас, сосын «{b}».',
    'Сейчас {v} {u}. Нажимай кнопку под рукой, пока не будет от {a} до {z}, потом «{b}».',
    'It is {v} {u} now. Keep pressing the button under the hand until it is between {a} and {z}, then «{b}».',
  ],
  'hint.dial.a': [
    'Осы түйме температураны 10 {u}-қа өзгертеді. Бірнеше рет бас.',
    'Эта кнопка меняет температуру на 10 {u}. Нажми несколько раз.',
    'This button changes the temperature by 10 {u}. Press it several times.',
  ],
  'hint.dial.b': [
    'Осы жерде {a}–{z} болуы керек, мысалы {s}.',
    'Здесь должно быть от {a} до {z}, например {s}.',
    'This must read between {a} and {z}, for example {s}.',
  ],
  'hint.dial.c': ['Дұрыс болса, «{b}» түймесін бас.', 'Когда так и есть, нажми «{b}».', 'When it does, press «{b}».'],
  'hint.adjust.1': [
    'Мультиметрде {a}–{z} {u} болғанша DC-DC бұрандасын бұра. 5,00 және одан жоғары — платаға қауіпті.',
    'Крути винт DC-DC, пока мультиметр не покажет {a}–{z} {u}. От 5,00 и выше — опасно для платы.',
    'Turn the DC-DC screw until the meter reads {a}–{z} {u}. 5.00 and above is dangerous for the board.',
  ],
  'hint.adjust.1@easy': [
    'Тілше жасыл бөлікке жеткенше бұранданы бұра.',
    'Крути винт, пока стрелка не дойдёт до зелёного.',
    'Turn the screw until the needle is on green.',
  ],
  'hint.adjust.2': [
    'Бұрандадан ұстап, шеңбермен айналдыр: сағат тілімен — кернеу азаяды. Дәл жеткізу үшін — ◀ ▶.',
    'Возьмись за винт и веди по кругу: по часовой стрелке напряжение падает. Для точности — кнопки ◀ ▶.',
    'Grab the screw and move in a circle: clockwise lowers the voltage. For the last bit use ◀ ▶.',
  ],
  'hint.adjust.a': [
    'Бұранда осы. Басып ұстап, айналдыра жүргіз.',
    'Винт здесь. Нажми, держи и веди по кругу.',
    'The screw is here. Press, hold and move in a circle.',
  ],
  'hint.adjust.b': [
    'Түймемен де болады: «{q}» — үлкен қадам, жанындағысы — кіші қадам.',
    'Можно и кнопками: «{q}» — большой шаг, соседняя — маленький.',
    'Buttons work too: «{q}» is a big step, the one beside it a small step.',
  ],
  'hint.adjust.c': ['Осында {a}–{z} болуы керек.', 'Здесь должно стать {a}–{z}.', 'This must read {a}–{z}.'],
  'hint.adjust.c@easy': [
    'Тілше жасылда тұруы керек.',
    'Стрелка должна стоять на зелёном.',
    'The needle must be on green.',
  ],
  'hint.adjust.d': ['Дұрыс болса, «{b}» түймесін бас.', 'Когда так и есть, нажми «{b}».', 'When it does, press «{b}».'],
  'hint.ticks.1': [
    'Тізімді оқып, әр жолды белгіле. Келесісі: «{x}». Қалғаны: {n}.',
    'Прочитай список и отметь каждую строку. Следующая: «{x}». Осталось: {n}.',
    'Read the list and tick every line. The next one: «{x}». Left: {n}.',
  ],
  'hint.ticks.2': [
    'Қол көрсеткен жолды бас — құсбелгі қойылады.',
    'Нажми на строку под рукой — появится галочка.',
    'Press the line under the hand — a tick appears.',
  ],
  'hint.ticks.a': ['Мына жолды оқы: «{x}».', 'Прочитай эту строку: «{x}».', 'Read this line: «{x}».'],
  'hint.ticks.b': [
    'Келіссең, оны бас. Барлық жол белгіленуі керек.',
    'Согласен — нажми на неё. Отметить нужно все строки.',
    'If you agree, press it. Every line has to be ticked.',
  ],
  'hint.diagram.1': [
    'Сызбаның әр блогын бас. Келесісі: {x}. Қалғаны: {n}.',
    'Нажми на каждый блок схемы. Следующий: {x}. Осталось: {n}.',
    'Press every block of the diagram. Next: {x}. Left: {n}.',
  ],
  'hint.diagram.2': [
    'Қол көрсеткен блокты бір рет бас: бұл — {x}. Ол модельде жанады.',
    'Нажми один раз на блок под рукой: это {x}. Он загорится на модели.',
    'Press the block under the hand once: this is {x}. It lights up on the model.',
  ],
  'hint.diagram.a': [
    'Әлі басылмаған блок: {x}.',
    'Этот блок ты ещё не нажимал: {x}.',
    'You have not pressed this block yet: {x}.',
  ],
  'hint.diagram.b': [
    'Бір рет бас та, модельде қай жерде жанғанын қара.',
    'Нажми один раз и посмотри, где он загорится на модели.',
    'Press once and see where it lights up on the model.',
  ],
  'hint.hotspots.1': [
    'Спутниктің бөліктерімен таныс: сары шеңберлерді бас. Келесісі: {x}. Қалғаны: {n}.',
    'Познакомься с частями спутника: нажимай жёлтые кружки. Следующая: {x}. Осталось: {n}.',
    'Meet the parts of the satellite: press the yellow rings. Next: {x}. Left: {n}.',
  ],
  'hint.hotspots.2': [
    'Қол көрсеткен шеңберді бір рет бас: {x}.',
    'Нажми один раз на кружок под рукой: {x}.',
    'Press the ring under the hand once: {x}.',
  ],
  'hint.hotspots.a': [
    'Мына бөлікті әлі ашпадың: {x}.',
    'Эту часть ты ещё не открыл: {x}.',
    'You have not opened this part yet: {x}.',
  ],
  'hint.hotspots.b': [
    'Шеңберді бір рет бас та, оның не істейтінін оқы.',
    'Нажми на кружок один раз и прочитай, что она делает.',
    'Press the ring once and read what it does.',
  ],
  'hint.sensors.1': [
    'Датчикті тап: шамды жап, үрле, платаны еңкейт — қай сан өзгеретінін қара. Қалғаны: {n}.',
    'Узнай датчик: закрой свет, подуй, наклони плату — и смотри, какое число меняется. Осталось: {n}.',
    'Find the sensor: cover the light, breathe, tilt the board — see which number changes. Left: {n}.',
  ],
  'hint.sensors.2': [
    'Мына мәнді қара: «{v}». {r} Жанындағы түймені бас та, датчикті таңда.',
    'Посмотри на это значение: «{v}». {r} Нажми кнопку рядом и выбери датчик.',
    'Look at this value: «{v}». {r} Press the button beside it and choose the sensor.',
  ],
  'hint.sensors.a': [
    'Осы басқарумен ойна: оң жақтағы сан өзгереді.',
    'Попробуй это управление: число в списке изменится.',
    'Try this control: a number in the list changes.',
  ],
  'hint.sensors.b': [
    'Өзгеретін жол осы. «{q}» түймесін бас.',
    'Меняется вот эта строка. Нажми «{q}».',
    'This is the line that changes. Press «{q}».',
  ],
  'hint.sensors.c': ['Тізімнен таңда: бұл — {x}.', 'Выбери из списка: это {x}.', 'Choose from the list: this is {x}.'],
  'hint.packet.1': [
    'Дерек пакетін жүргіз: {f} → {g}. Осы аралықта қай шина бар? Қалғаны: {n}.',
    'Проведи пакет данных: {f} → {g}. Какая шина на этом участке? Осталось: {n}.',
    'Lead the data packet: {f} → {g}. Which bus is on this part? Left: {n}.',
  ],
  'hint.packet.1@easy': [
    'Пакет қазір мында: {f}. Ол әрі қарай қайда барады? Қалғаны: {n}.',
    'Пакет сейчас здесь: {f}. Куда он пойдёт дальше? Осталось: {n}.',
    'The packet is here now: {f}. Where does it go next? Left: {n}.',
  ],
  'hint.packet.2': [
    '{r} Қол көрсеткен жауапты бас.',
    '{r} Нажми на ответ под рукой.',
    '{r} Press the answer under the hand.',
  ],
  'hint.packet.a': [
    'Сызбаға қара: сары блоктар — қазіргі бөлік.',
    'Посмотри на схему: жёлтые блоки — текущий участок.',
    'Look at the diagram: the yellow blocks are the current part.',
  ],
  'hint.packet.b': ['{r} Сондықтан «{x}» дегенді бас.', '{r} Поэтому нажми «{x}».', '{r} So press «{x}».'],
  'hint.bus.1': [
    'Қай ажыратқыш қай платаға барады? Тақтайшаны таңда, сосын ажыратқышты бас. Қалғаны: {n}.',
    'Какой разъём идёт к какой плате? Выбери табличку, потом нажми на разъём. Осталось: {n}.',
    'Which header goes to which board? Choose a tag, then press the header. Left: {n}.',
  ],
  'hint.bus.2': [
    '{r} Екі рет бас: тақтайшаны, сосын «{d}».',
    '{r} Нажми дважды: на табличку, потом на «{d}».',
    '{r} Press twice: the tag, then «{d}».',
  ],
  'hint.bus.a': ['Мына тақтайшаны бас: «{x}».', 'Нажми на эту табличку: «{x}».', 'Press this tag: «{x}».'],
  'hint.bus.b': [
    'Енді оның ажыратқышын бас: «{d}».',
    'Теперь нажми на её разъём: «{d}».',
    'Now press its header: «{d}».',
  ],
  'hint.probe.1': [
    'Кернеуді тізбек бойымен өлше. Қазір: {x}. Қалғаны: {n}.',
    'Измерь напряжение по порядку цепочки. Сейчас: {x}. Осталось: {n}.',
    'Measure the voltage along the chain. Now: {x}. Left: {n}.',
  ],
  'hint.probe.2': [
    'Қол көрсеткен нүктені бір рет бас: {x}. Мән оң жақта шығады.',
    'Нажми один раз на точку под рукой: {x}. Значение появится на панели.',
    'Press the point under the hand once: {x}. The value appears in the panel.',
  ],
  'hint.probe.a': ['Келесі нүкте осы: {x}.', 'Следующая точка здесь: {x}.', 'The next point is here: {x}.'],
  'hint.probe.b': [
    'Бір рет бас та, мәнді оқы: әр сатыда кернеу азаяды.',
    'Нажми один раз и прочитай значение: на каждой ступени напряжение ниже.',
    'Press once and read the value: the voltage drops at every stage.',
  ],
  'hint.serial.1': [
    'Платаларды тексер: «{b}» түймесін бас та, қай модуль жауап беретінін оқы.',
    'Проверь платы: нажми «{b}» и прочитай, какие модули отвечают.',
    'Test the boards: press «{b}» and read which modules answer.',
  ],
  'hint.serial.2': [
    'Қол көрсеткен «{b}» түймесін бір рет бас. Бірнеше секундта {m} жол шығады.',
    'Нажми один раз «{b}» под рукой. За несколько секунд появятся {m} строк.',
    'Press «{b}» under the hand once. {m} lines appear within a few seconds.',
  ],
  'hint.serial.a': ['Осы түймені бас.', 'Нажми эту кнопку.', 'Press this button.'],
  'hint.serial.b': [
    'Осында тізім шығады: OK — модуль жауап берді, жауап жоқ болса — ол әлі қосылмаған.',
    'Здесь появится список: OK — модуль ответил, нет ответа — он ещё не подключён.',
    'A list appears here: OK means the module answered, no answer means it is not connected yet.',
  ],
  'hint.flight.1': [
    'Спутникті ұшыр: «{b}» түймесі. Сосын деректерді бақыла.',
    'Отправь спутник в полёт: кнопка «{b}». Потом следи за данными.',
    'Send the satellite up: the «{b}» button. Then watch the data.',
  ],
  'hint.flight.2': [
    'Қол көрсеткен «{b}» түймесін бір рет бас.',
    'Нажми один раз «{b}» под рукой.',
    'Press «{b}» under the hand once.',
  ],
  'hint.flight.a': ['Осы түймемен ұшырамыз.', 'Этой кнопкой запускаем.', 'This button starts the flight.'],
  'hint.flight.b': [
    'Осында биіктік, қысым және температура өзгереді. Ең үлкен биіктікті есте сақта.',
    'Здесь меняются высота, давление и температура. Запомни самую большую высоту.',
    'Altitude, pressure and temperature change here. Remember the greatest altitude.',
  ],
  'hint.flying.1': [
    'Спутник ұшып жүр. Биіктікке қара: ол өсіп, сосын төмендейді.',
    'Спутник летит. Смотри на высоту: она растёт, потом падает.',
    'The satellite is flying. Watch the altitude: it grows, then falls.',
  ],
  'hint.flying.2': [
    'Ештеңе баспай-ақ қой: қонғанша осы графикке қара.',
    'Нажимать ничего не надо: смотри на этот график до посадки.',
    'There is nothing to press: watch this chart until landing.',
  ],
  'hint.flying.a': [
    'Биіктік пен қысым қарама-қарсы өзгереді: жоғары — қысым аз.',
    'Высота и давление меняются наоборот: выше — давление меньше.',
    'Altitude and pressure go opposite ways: higher means less pressure.',
  ],
  'hint.faultrun.1': [
    'Спутникті қосып, белгілерін көр: «{b}» түймесі.',
    'Включи спутник и посмотри на признаки: кнопка «{b}».',
    'Switch the satellite on and look at the signs: the «{b}» button.',
  ],
  'hint.faultrun.2': [
    'Қол көрсеткен «{b}» түймесін бір рет бас. Не болғанын мен айтамын.',
    'Нажми один раз «{b}» под рукой. Что произошло, скажу я.',
    'Press «{b}» under the hand once. I will tell you what happens.',
  ],
  'hint.faultrun.a': ['Осы түймені бас.', 'Нажми эту кнопку.', 'Press this button.'],
  'hint.fault.1': [
    'Белгісі: {s} Осыған себеп болатын қатені таңда.',
    'Признак: {s} Выбери ошибку, которая к этому приводит.',
    'The sign: {s} Choose the fault that causes it.',
  ],
  'hint.fault.2': [
    '{r} Қол көрсеткен жауапты бас.',
    '{r} Нажми на ответ под рукой.',
    '{r} Press the answer under the hand.',
  ],
  'hint.fault.a': ['Белгіні тағы оқы: {s}', 'Перечитай признак: {s}', 'Read the sign again: {s}'],
  'hint.fault.b': [
    'Себебі мынау: «{x}». Соны бас.',
    'Причина вот эта: «{x}». Нажми на неё.',
    'This is the cause: «{x}». Press it.',
  ],
  'hint.rule.1': [
    'Ережені оқы: «{x}». Сосын сары «{b}» түймесін бас.',
    'Прочитай правило: «{x}». Потом нажми жёлтую кнопку «{b}».',
    'Read the rule: «{x}». Then press the yellow «{b}» button.',
  ],
  'hint.rule.2': [
    '«{b}» түймесі — суреттің астында, қол көрсетіп тұр. Бір рет бас.',
    'Кнопка «{b}» — под картинкой, на неё показывает рука. Нажми один раз.',
    'The «{b}» button is under the picture, the hand points at it. Press it once.',
  ],
  'hint.rule.3': [
    'Суретке қара, астындағы сөйлемді оқы, сосын «{b}» түймесін бас. Осылай тағы {n} карточка.',
    'Посмотри на картинку, прочитай фразу под ней и нажми «{b}». Таких карточек осталось: {n}.',
    'Look at the picture, read the sentence below it and press «{b}». Cards left: {n}.',
  ],

  // ---- questions: 1 = which idea and where it was explained · 2 = one wrong answer less · 3 = simplest words, marked answer
  'hint.ask.1': [
    'Бұл сұрақ мынау туралы: {i}. Ол «{s}» қадамында түсіндірілген.',
    'Этот вопрос про {i}. Об этом говорили на шаге «{s}».',
    'This question is about {i}. It was explained in the step «{s}».',
  ],
  'hint.ask.2': [
    'Бір қате жауапты алып тастадым. Қалған жауаптар: {n}.',
    'Я убрал один неверный ответ. Осталось вариантов: {n}.',
    'I took one wrong answer away. Answers left: {n}.',
  ],
  'hint.ask.3': [
    '{r} Дұрыс жауап жасыл түспен белгіленді — оны бас.',
    '{r} Верный ответ отмечен зелёным — нажми на него.',
    '{r} The right answer is marked green — press it.',
  ],
  'hint.idea.boards': ['платалардың міндеттері', 'задачи трёх плат', 'what the three boards do'],
  'hint.idea.legs': [
    'ажыратқыштың ұзын және қысқа аяқтары',
    'длинные и короткие ножки разъёма',
    'the long and short legs of the header',
  ],
  'hint.idea.joint': ['жақсы дәнекер қандай болады', 'то, как выглядит хорошая пайка', 'what a good joint looks like'],
  'hint.idea.usb': ['ESP32-нің USB жағы', 'сторону USB у ESP32', 'the USB side of the ESP32'],
  'hint.idea.reg': ['3,3 В тұрақтандырғыш', 'стабилизатор на 3,3 В', 'the 3.3 V regulator'],
  'hint.idea.cap': ['конденсатордың полярлығы', 'полярность конденсатора', 'the polarity of the capacitor'],
  'hint.idea.sd': ['microSD модулінің орны', 'место модуля microSD', 'the place of the microSD module'],
  'hint.idea.i2c': ['I2C шинасы', 'шину I2C', 'the I2C bus'],
  'hint.idea.spi': ['SPI шинасы', 'шину SPI', 'the SPI bus'],
  'hint.idea.uart': ['UART байланысы', 'связь по UART', 'the UART link'],
  'hint.idea.screws': ['бұранданы қалай бекіту керек', 'то, как закручивать винты', 'how to tighten screws'],
  'hint.idea.melt': [
    'ұяны ыстық пластикке енгізу',
    'посадку разъёма в горячий пластик',
    'pushing the socket into hot plastic',
  ],
  'hint.idea.chain': ['қуат тізбегі', 'цепочку питания', 'the power chain'],
  'hint.idea.cells': ['аккумулятордың полярлығы', 'полярность аккумуляторов', 'the polarity of the cells'],
  'hint.idea.dcdc': ['DC-DC кернеуін баптау', 'настройку напряжения DC-DC', 'setting the DC-DC voltage'],
  'hint.idea.outpol': ['DC-DC шығысының полярлығы', 'полярность выхода DC-DC', 'the polarity of the DC-DC output'],
  'hint.idea.rules': ['батареямен жұмыс ережелері', 'правила работы с батареей', 'the battery rules'],
  'hint.idea.louvre': ['панель саңылауларының бағыты', 'направление жалюзи на панелях', 'which way the louvres face'],
  'hint.idea.safety': ['қауіпсіздік ережелері', 'правила безопасности', 'the safety rules'],
  'hint.idea.flight': ['ұшу деректері', 'данные полёта', 'the flight data'],
  'hint.idea.predict': [
    'қуат тізбегіндегі кернеу',
    'напряжение в цепочке питания',
    'the voltage along the power chain',
  ],
};
