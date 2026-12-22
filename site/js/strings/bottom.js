// Chapter 4 — Bottom plate: DC jack, switch.
// key → [kk, ru, en]; 'key@easy' / 'key@hard' replace the text on that level, otherwise 'key' is used.
// Facts only from the specs and the approved video captions. In Russian: «оргстекло», never «акрил».
export default {
  // ---- chapter
  'ch.bottom': ['Төменгі пластина және қуат', 'Нижняя плита и питание', 'Bottom plate and power'],
  'coach.ch.bottom.start': [
    'Қуат, бірінші бөлік: төменгі пластина сыртқы қуатты қабылдайды — DC ұясы мен ажыратқыш.',
    'Питание, часть первая: нижняя плита принимает внешнее питание — гнездо DC и выключатель.',
    'Power, part one: the bottom plate takes outside power — the DC jack and the switch.',
  ],
  'coach.ch.bottom.end': [
    'Ұя мен ажыратқыш орнында. Енді ең жауапты бөлім — аккумулятор блогы.',
    'Гнездо и выключатель на месте. Теперь самое ответственное — батарейный блок.',
    'The jack and switch are in. Now the most critical part: the battery pack.',
  ],
  // ---- bottom-melt
  's.bottom-melt.t': ['DC ұясы', 'Гнездо DC', 'DC jack'],
  's.bottom-melt.x': [
    'Паяльникпен төменгі пластинадағы қуат ұясына арналған тесікті абайлап балқытып түзетеміз. DC ұясын тесікке пластик әлі ыстық кезде саламыз: суыған кезде пластик ұяны қысып ұстайды.',
    'Паяльником аккуратно подплавляем отверстие в нижней плите под разъём питания. Гнездо DC вставляем в отверстие, пока пластик ещё горячий: остывая, он схватывает гнездо.',
    'Carefully melt the opening in the bottom plate for the power jack with the soldering iron. Push the DC jack into the hole while the plastic is still hot: as it cools it grips the jack.',
  ],
  's.bottom-melt.w': [
    'Оның орнына кез келген желімді қолдануға немесе екі тәсілді біріктіруге болады, бірақ видеодағы тәсіл ең оңтайлы. Соңында тексер: ұя тығыз отыруы, шайқалмауы және итергенде шығып кетпеуі керек.',
    'Вместо этого можно взять любой клей или совместить оба способа, но способ из видео оптимальный. В конце проверь: гнездо сидит плотно, не шатается и не выдавливается.',
    "You can use any glue instead, or combine both, but the method in the video works best. Finally, check the jack sits tight, doesn't wobble and can't be pushed out.",
  ],
  's.bottom-melt.warn': [
    'Балқыған пластик түтіндейді — желдетілетін жерде жұмыс істе.',
    'Плавленый пластик дымит — работай в проветриваемом месте.',
    'Molten plastic gives off fumes, so work in a ventilated area.',
  ],
  'p.bottom-melt.melt': [
    'Паяльникті тесікке басып ұста, сосын ұяны сал',
    'Держи паяльник на отверстии, затем вставь гнездо',
    'Hold the iron on the hole, then insert the jack',
  ],
  'p.bottom-melt.check': ['Ұяны басып тексер', 'Надави на гнездо — проверь', 'Press the jack to check it'],
  'coach.step.bottom-melt': [
    'DC ұясы төменгі пластинада желімсіз тұрады: тесікті паяльникпен балқытып, пластик ыстық кезде ұяны саламыз.|Балқыған пластик түтіндейді — бөлмені желдет.',
    'Гнездо DC держится в нижней плите без клея: подплавим отверстие паяльником и вставим гнездо, пока пластик горячий.|Плавленый пластик дымит — проветривай комнату.',
    "The DC jack holds in the bottom plate without glue: we soften the hole with the iron and push the jack in while it's hot.|Molten plastic gives off fumes — ventilate the room.",
  ],
  // ---- bottom-switch
  's.bottom-switch.t': ['Ажыратқыш', 'Выключатель', 'Power switch'],
  's.bottom-switch.x': [
    'Төменгі пластинаның ойығына ажыратқыш (выключатель) орнатылған. Оның шықпалары мен сым ұштарын алдын ала қалайылаймыз, сонда дәнекерлеу бір секундта бітеді.',
    'В прорези нижней плиты стоит выключатель. Его выводы и концы проводов облуживаем заранее, тогда каждая пайка займёт секунду.',
    'A power switch sits in the slot of the bottom plate. Pre-tin its legs and the wire ends, then each joint takes about a second.',
  ],
  's.bottom-switch.w': [
    'Ажыратқыштың шықпалары осылай қалайыланған болуы керек: әр аяқта кішкене жылтыр дәнекер тамшысы бар.',
    'Вот так должны выглядеть облуженные выводы выключателя: на каждой ножке небольшая блестящая капля припоя.',
    'This is how the tinned switch legs should look: a small shiny bead of solder on each leg.',
  ],
  'p.bottom-switch.place': ['Ажыратқышты ойыққа сал', 'Вставь выключатель в прорезь', 'Fit the switch into the slot'],
  'p.bottom-switch.tin': ['Екі аяғын да қалайыла', 'Облуди обе ножки', 'Tin both legs'],
  'coach.step.bottom-switch': [
    'Ажыратқыш ойыққа салынады. Оның аяқтарын алдын ала қалайылаймыз — кейін дәнекерлеу бір секундта бітеді.',
    'Выключатель вставляется в прорезь. Его ножки облудим заранее — потом пайка займёт секунду.',
    'The switch goes into the slot. We pre-tin its legs so each joint later takes a second.',
  ],
};
