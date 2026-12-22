// What the coach says anywhere: greetings, hints, praise, mistakes, dialogue replies.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- mistakes and warnings (m.*)
  'm.polarity': [
    'Полярлықты шатастырма: плюс — плюсқа, минус — минусқа. Кері полярлық платаны да, аккумуляторларды да істен шығаруы мүмкін.',
    'Не перепутай полярность: плюс к плюсу, минус к минусу. Перепутанная полярность может вывести из строя и плату, и аккумуляторы.',
    "Don't mix up the polarity: plus to plus, minus to minus. Reversed polarity can destroy both the board and the cells.",
  ],
  'm.bmsPad': [
    'Бұл алаңша басқа. Сымдарды BMS-ке оның таңбалауына қатаң сәйкес дәнекерлейміз: 0V, 4.2V, 8.4V, 12.6V.',
    'Это другая площадка. Провода к BMS паяем строго по маркировке на плате: 0V, 4.2V, 8.4V, 12.6V.',
    'That is a different pad. Solder the wires to the BMS strictly by its markings: 0V, 4.2V, 8.4V, 12.6V.',
  ],
  'm.switchRoute': [
    'Тізбек бойынша: BMS плюсі → ажыратқыш → DC-DC IN+; BMS минусі → DC-DC IN−. OUT жағына әзірге тиме.',
    'По цепи: плюс BMS → выключатель → DC-DC IN+; минус BMS → DC-DC IN−. Выход OUT пока не трогаем.',
    'Follow the chain: BMS plus → switch → DC-DC IN+; BMS minus → DC-DC IN−. Leave OUT alone for now.',
  ],
  'm.outPol': [
    'Кері! OUT+ → VIN, OUT− → GND. Плюс пен минусты ауыстырсаң, ESP32 күйіп кетеді.',
    'Наоборот! OUT+ → VIN, OUT− → GND. Перепутаешь плюс и минус — ESP32 сгорит.',
    'Swapped! OUT+ → VIN, OUT− → GND. Mix up plus and minus and the ESP32 burns out.',
  ],
  'm.usbOn': [
    'Спутник қосулы! USB арқылы бағдарлама жүктеу — тек спутник сөндірулі кезде. Алдымен ажыратқышты сөндір.',
    'Спутник включён! Прошивка по USB — только при выключенном спутнике. Сначала выключи выключатель.',
    'The satellite is ON! Flash over USB only with the satellite switched OFF. Turn the switch off first.',
  ],
  'm.cold': [
    'Суық дәнекер: күңгірт тамшы. Паяльникті шамамен 2 секунд ұста: алдымен қыздыру, сосын дәнекер конус болып жайылады. Қайта қыздыр.',
    'Холодная пайка: тусклая капля. Держи жало около 2 секунд: сначала прогрев, потом припой растекается конусом. Прогрей ещё раз.',
    'Cold joint: a dull blob. Keep the tip on for about 2 seconds: heat first, then the solder flows into a cone. Reheat it.',
  ],
  'm.overheat': [
    'Тым ұзақ! Паяльник ұшын контактіде 2–3 секундтан артық ұстама, әйтпесе модуль қызып кетеді. Тағы бір рет, тезірек.',
    'Слишком долго! Не держи жало на контакте дольше 2–3 секунд, чтобы не перегреть модуль. Ещё раз, быстрее.',
    "Too long! Don't keep the tip on a pad longer than 2–3 seconds, or the module will overheat. Once more, quicker.",
  ],
  'm.overheatOk': [
    'Тым ұзақ ұстадың — бұл жолы қабылданды, бірақ 2–3 секундтан асырма.',
    'Держал слишком долго — на этот раз принято, но не дольше 2–3 секунд.',
    'Held too long — accepted this time, but keep it under 2–3 seconds.',
  ],
  'm.early': [
    'Ерте! Сақина жасыл болғанша күт: алдымен қыздыру, сосын дәнекер.',
    'Рано! Дождись зелёного кольца: сначала прогрев, потом припой.',
    'Too early! Wait for the green ring: heat first, then solder.',
  ],
  'm.noSolder': [
    'Қыздырдың, бірақ дәнекер бермедің. Жасыл аймақта Space-ті бас немесе «Дәнекер беру» батырмасын бас.',
    'Прогрел, но не подал припой. В зелёной зоне жми Space или кнопку «Подать припой».',
    'You heated it but fed no solder. In the green zone press Space or the "Feed solder" button.',
  ],
  'm.tooShort': [
    'Тым қысқа — сақина жасыл болғанша паяльникті ұстап тұр.',
    'Слишком коротко — держи паяльник, пока кольцо не станет зелёным.',
    'Too short — hold the iron until the ring turns green.',
  ],
  'm.wrongFootprint': [
    'Бұл орын басқа модульге арналған: платада «{x}» деп жазылған. Модульді өз жазуы бар орынға қой.',
    'Это место для другого модуля: на плате написано «{x}». Ставь модуль туда, где его подпись.',
    'That footprint is for another module: the board says "{x}". Put each module where its own label is.',
  ],
  'm.wrongPin': [
    'Жазулар сәйкес емес: {a} → {b}. Істікшеге істікше, бірдей жазулар бойынша.',
    'Подписи не совпадают: {a} → {b}. Пин к пину, по одинаковым подписям.',
    "Labels don't match: {a} → {b}. Pin to pin, by matching labels.",
  ],
  'm.crisscross': [
    'Айқастыра бұра: келесі бұранда — қарама-қарсы бұрышта, көршідегі емес. Сонда пластина қисаймай отырады.',
    'Крест-накрест: следующий винт — в противоположном углу, а не соседний. Так пластина сядет без перекоса.',
    'Criss-cross: the next screw is in the opposite corner, not the neighbour. That way the plate seats without tilting.',
  ],
  'm.overtighten': [
    'Тым қатты тарттың! Пластиктегі ойма оңай бұзылады — бұрандаларды артық күш салмай бұра.',
    'Перетянул! Резьба в пластике легко срывается — закручивай без лишнего усилия.',
    'Overtightened! Threads in plastic strip easily — tighten without excess force.',
  ],
  'm.loose': ['Әлі бос — тағы аздап бұра.', 'Ещё не затянут — докрути немного.', 'Still loose — turn a little more.'],
  'm.cooled': [
    'Пластик суып қалды — ұя енді кірмейді. Тесікті қайта қыздыр.',
    'Пластик остыл — гнездо уже не войдёт. Прогрей отверстие ещё раз.',
    "The plastic has cooled — the jack won't go in now. Reheat the hole.",
  ],
  'm.wrongDest': [
    'Бұл жер емес. Схеманы тағы бір қара.',
    'Не сюда. Сверься со схемой ещё раз.',
    'Not here. Check the diagram once more.',
  ],
  'm.ventilate': [
    'Балқыған пластик түтіндейді — желдетілетін жерде жұмыс істе.',
    'Плавленый пластик дымит — работай в проветриваемом месте.',
    'Molten plastic gives off fumes, so work in a ventilated area.',
  ],
  'm.hot': ['Ыстық! Енді ұяны салуға болады.', 'Горячо! Теперь вставляй гнездо.', 'Hot! Now insert the jack.'],
  'm.tug': ['Сым мықты отыр — шықпайды.', 'Провод держится — не выходит.', "The wire holds — it doesn't come out."],
  'm.jackFirm': [
    'Ұя тығыз отыр, шайқалмайды және итергенде шығып кетпейді.',
    'Гнездо сидит плотно, не шатается и не выдавливается.',
    "The jack sits tight, doesn't wobble and can't be pushed out.",
  ],
  'm.pickWire': ['Алдымен сымның ұшын бас.', 'Сначала нажми на конец провода.', 'Tap a wire end first.'],
  'm.twistFirst': [
    'Алдымен мыс талшықтарын бұра (қолмен бас).',
    'Сначала скрути жилы (нажми рукой).',
    'Twist the strands first (tap with the hand).',
  ],
  'm.shortFx': ['Қысқа тұйықталу!', 'Короткое замыкание!', 'Short circuit!'],
  // ---- the coach
  'coach.name': ['Ұстаз', 'Наставник', 'Coach'],
  'coach.ok': ['Түсіндім', 'Понял', 'Got it'],
  'coach.flux': [
    'Флюс жиынтықта жоқ. Онымен дәнекерлеу оңайырақ, бірақ дәнекердің ішінде канифоль бар, сондықтан онсыз да болады.',
    'Флюса нет в наборе. С ним паять легче, но в припое уже есть канифоль, так что можно и без него.',
    "Flux isn't in the kit. It makes soldering easier, but the solder already has rosin inside, so you can do without it.",
  ],
  'coach.hold': [
    'Паяльник ұшын істікшеде шамамен бір секунд ұстап қыздыр, сосын тағы бір секунд дәнекер жайылады. Ертерек жіберсең — суық дәнекер болады.',
    'Держи жало на пине около секунды, пока он прогреется, потом ещё секунду припой растекается. Отпустишь раньше — будет холодная пайка.',
    'Rest the tip on the pin for about a second to heat it, then the solder takes another second to flow. Let go too early and you get a cold joint.',
  ],
  'coach.choose': ['Модельдегі нұсқаны таңда.', 'Выбери вариант на модели.', 'Pick an option on the model.'],
  'coach.reveal': [
    'Көмектесейін: дұрыс нұсқа жасылмен белгіленді.',
    'Подсказываю: правильный вариант отмечен зелёным.',
    'Let me help: the right option is marked in green.',
  ],
  'coach.idle.tool': [
    'Төмендегі панельден «{x}» құралын алып, сары нысанды бас.',
    'Возьми инструмент «{x}» на панели внизу и нажми на жёлтую цель.',
    'Take the {x} from the bar below and tap the yellow target.',
  ],
  'coach.idle.look': [
    'Сары нысанға қара — келесі әрекет сонда.',
    'Посмотри на жёлтую цель — там следующее действие.',
    "Look for the yellow target — that's the next move.",
  ],
  'coach.idle.tray': [
    'Төмендегі науадан бөлшекті таңда, сосын сары сұлбаны бас.',
    'Выбери деталь в лотке внизу, потом нажми на жёлтый силуэт.',
    'Pick the part in the tray below, then tap the yellow outline.',
  ],
  'coach.idle.card': [
    'Оң жақтағы карточкаға қара — тапсырма сонда.',
    'Посмотри на карточку справа — задание там.',
    'Look at the card on the right — the task is there.',
  ],
  'coach.skip.offer': [
    'Шын мәнінде әр істікше сол 2–3 секундта дәнекерленеді. Қалғандарын айналдырып жіберуге болады — немесе қолмен жалғастыра бер.',
    'На самом деле каждый пин паяется те же 2–3 секунды. Остальные можно перемотать — или паять дальше руками.',
    'In reality every pin takes the same 2–3 seconds. You can fast-forward the rest — or keep going by hand.',
  ],
  'coach.skip.done': [
    '{n} істікше айналдырылды — бұл {t} нақты жұмыс.',
    'Перемотали {n} пинов — это {t} настоящей работы.',
    "Fast-forwarded {n} pins — that's {t} of real work.",
  ],
  'coach.spam': [
    'Кездейсоқ баспайық. Тағы бір рет тыңда.',
    'Давай не наугад. Послушай ещё раз.',
    "Let's not guess. Listen once more.",
  ],
  'coach.easy.iron': [
    'Нағыз паяльник өте ыстық. Онымен тек ересекпен бірге дәнекерлейді. Мұнда жай ғана контактіні басып, қарап тұр.',
    'Настоящий паяльник очень горячий. Им паяют только вместе со взрослым. Здесь просто нажми на контакт и смотри.',
    'A real soldering iron is very hot. It is used only together with an adult. Here, just tap the pin and watch.',
  ],
  'coach.solder.flood': [
    'Дәнекерді аяма: әр контактіні дәнекермен толық құй.',
    'Не жалей припоя: каждый контакт полностью заливай припоем.',
    "Don't be stingy with solder: flood every contact completely.",
  ],
  // ---- dialogue replies (vn.*)
  'vn.ok': ['Түсінікті', 'Понятно', 'Got it'],
  'vn.again': ['Тағы түсіндірші', 'Объясни ещё раз', 'Explain again'],
  'vn.why': ['Бұл не үшін?', 'А зачем это?', 'Why is that?'],
};
