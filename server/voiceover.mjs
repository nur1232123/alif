// Озвучка роликов для соцсетей голосом Gemini TTS.
// Автор открывает в браузере /voiceover?id=…&key=<TESTER_KEY>, сервер по очереди озвучивает реплики
// и отдаёт ZIP: 01.wav, 02.wav… и lines.txt. Ключ Gemini остаётся на сервере.
import { crc32 } from 'node:zlib';

/** Сценарии: каждая реплика — отдельный файл, чтобы точно поставить её в видео */
export const VOICEOVERS = {
  // Месяц Раджаб: только Коран и достоверные хадисы (аль-Бухари 3197, «Ат-Тауба» 9:36)
  rajab: (() => {
    const ar = { voice: 'Achird' };
    return {
      voice: 'Puck',
      lines: [
        'Начинается месяц Раджаб. Многие его пропускают — а зря. Вот что нужно знать.',
        'Пророк, мир ему и благословение, сказал: «Год — двенадцать месяцев, из них четыре священных». Три подряд — Зуль-када, Зуль-хиджа и Мухаррам, и Раджаб — между Джумадой и Шаабаном. Это хадис из сборника аль-Бухари.',
        { text: 'مِنْهَا أَرْبَعَةٌ حُرُمٌ', ...ar },
        '«Минха» — из них. «Арбаатун» — четыре. «Хурум» — священные. А в Коране Аллах говорит о них:',
        { text: 'فَلَا تَظْلِمُوا فِيهِنَّ أَنْفُسَكُمْ', ...ar },
        '«Фа ля тазлиму» — не притесняйте. «Фихинна» — в них. «Анфусакум» — самих себя. Учёные объясняют: грех в эти месяцы тяжелее, а доброе дело — весомее.',
        'Что делать в Раджаб? Бросить грех, который давно хочешь оставить. Не пропускать намазы. Давать садака. И чаще просить прощения:',
        { text: 'أَسْتَغْفِرُ اللهَ', ...ar },
        '«Астагфируллах» — прошу прощения у Аллаха. Абу Бакр аль-Балхи говорил: «В Раджаб сеешь, в Шаабан поливаешь, а в Рамадан собираешь урожай».',
        'И важно: особого поста или особой молитвы именно в Раджаб в достоверных хадисах нет — так писал хафиз Ибн Хаджар. Просто делай больше обычного добра.',
        'Посей сейчас — и в Рамадан соберёшь урожай. Отправь тому, кому это нужно.',
      ],
    };
  })(),
  // Рубрика «Понимай, что говоришь»: тёплый рассказчик и чёткий арабский
  namaz: (() => {
    const ru = 'Say in Russian, in a warm, calm, sincere voice of a short-video narrator, not too fast, with small natural pauses';
    const ar = 'Say in Arabic, slowly, clearly and reverently, with correct classical pronunciation, as a calm teacher';
    return {
      voice: 'Puck',
      style: ru,
      lines: [
        'Ты читаешь намаз каждый день. А ты понимаешь, что говоришь?',
        { text: 'اللهُ أَكْبَرُ', voice: 'Achird', style: ar },
        'Аллаху акбар. «Аллах» — Аллах. «Акбар» — величайший. Аллах Велик.',
        { text: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', voice: 'Achird', style: ar },
        'Это говорят в поясном поклоне. «Субхана» — пречист. «Рабби» — мой Господь. «Аль-Азым» — Великий.',
        { text: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', voice: 'Achird', style: ar },
        'А в земном поклоне: пречист мой Господь Всевышний. «Аль-Аля» — Всевышний.',
        'Когда понимаешь слова, намаз становится другим. Учи арабский с «Алифом» — ссылка в профиле.',
      ],
    };
  })(),
  dua: (() => {
    const ru = 'Say in Russian, in a warm, calm, sincere voice of a short-video narrator, not too fast, with small natural pauses';
    const ar = 'Say in Arabic, slowly, clearly and reverently, with correct classical pronunciation, as a calm teacher';
    return {
      voice: 'Puck',
      style: ru,
      lines: [
        'Перед едой ты говоришь «Бисмиллях». А знаешь, что это значит дословно?',
        { text: 'بِسْمِ اللهِ', voice: 'Achird', style: ar },
        '«Би» — с. «Исми» — именем. «Ллях» — Аллаха. С именем Аллаха.',
        'А если забыл сказать в начале, Пророк, мир ему и благословение, научил говорить так:',
        { text: 'بِسْمِ اللهِ أَوَّلَهُ وَآخِرَهُ', voice: 'Achird', style: ar },
        '«Аввалаху» — в начале его. «Ва ахыраху» — и в конце его. С именем Аллаха — в начале и в конце.',
        'Сохрани, чтобы не забыть. А арабский по словам — в приложении «Алиф».',
      ],
    };
  })(),
  // «Одно слово — десять слов»: корень к-т-б
  koren: (() => {
    const ru = 'Say in Russian, in an energetic, friendly voice of a short-video narrator, amazed by a cool fact. Pronounce single letters as their sounds, not as letter names';
    const ar = 'Say in Arabic, clearly, with correct classical pronunciation, as a friendly teacher';
    return {
      voice: 'Puck',
      style: ru,
      lines: [
        'Ты знаешь слово «мактуб»? «Так написано». И вот почему арабский — это конструктор.',
        'Берём три буквы: к, т, б. Это корень «писать».',
        { text: 'كَتَبَ', voice: 'Achird', style: ar },
        'Катаба — он написал.',
        { text: 'كِتَاب', voice: 'Achird', style: ar },
        'Китаб — книга.',
        { text: 'كَاتِب', voice: 'Achird', style: ar },
        'Катиб — писатель.',
        { text: 'مَكْتَب', voice: 'Achird', style: ar },
        'Мактаб — кабинет.',
        { text: 'مَكْتَبَة', voice: 'Achird', style: ar },
        'Мактаба — библиотека.',
        { text: 'مَكْتُوب', voice: 'Achird', style: ar },
        'И мактуб — написанное. Судьба.',
        'Знаешь один корень — понимаешь десяток слов.',
      ],
    };
  })(),
  tochki: {
    voice: 'Puck',
    style: 'Say in Russian, in an energetic, friendly, slightly humorous voice of a short-video narrator',
    lines: [
      'Эти три буквы путают все!',
      'Когда впервые открываешь арабский алфавит… Ну, буквы как буквы.',
      'Стоп! Это же одна и та же буква?!',
      'Спокойно. Разница только в точках.',
      'Одна точка снизу — ба.',
      'Две сверху — та.',
      'Три сверху — са.',
      'А теперь угадай за три секунды!',
      'Са! Три точки сверху. Успел? Пиши в комментариях.',
      'Всё, ты уже читаешь по-арабски!',
      'Приложение «Алиф» — арабский с первой буквы. Очень скоро на Android, подпишись, чтобы не пропустить!',
    ],
  },
  // Серия «фенёк врывается»: ученик ошибается, фенёк объясняет. У каждой реплики свой голос
  sprava: {
    voice: 'Puck',
    style: 'Say in Russian, as a cheerful, overconfident young student in a funny cartoon. Pronounce single letters as their sounds, not as letter names',
    lines: [
      'Так, арабский — это легко. Читаю: б… а… т… к. Батак!',
      { text: 'Стоп-стоп-стоп! Ты читаешь задом наперёд!', voice: 'Fenrir', style: 'Say in Russian, fast and loud, as a sassy, cheeky cartoon fox who bursts in to stop a mistake' },
      { text: 'В арабском читают справа налево. Смотри: к… и… т… а… б. Китаб — книга.', voice: 'Fenrir', style: 'Say in Russian, as a sassy, quick cartoon fox explaining something obvious, slightly smug. Pronounce single letters as their sounds, not as letter names' },
      'Так вот почему у них книги открываются с другой стороны!',
      { text: 'Именно. Ещё раз прочитаешь слева — я вернусь.', voice: 'Fenrir', style: 'Say in Russian, slowly and playfully threatening, as a cheeky cartoon fox squinting at the viewer' },
      { text: 'Учи арабский правильно — приложение «Алиф», ссылка в профиле.', voice: 'Fenrir', style: 'Say in Russian, upbeat and friendly, as a cheeky cartoon fox' },
    ],
  },
  // Сериал «Переехал в Дубай», серия «Симка»: живой рассказчик и настоящий арабский
  simka: (() => {
    const story = 'Say in Russian, as a lively, funny young guy telling a story to friends on TikTok, with energy, emotion and natural pauses';
    const me = 'Say in Arabic with correct, clear pronunciation, as a cheerful young Russian tourist, a little unsure but proud of himself';
    const shop = 'Say in Arabic naturally, as a friendly, relaxed shopkeeper at Dubai airport, Gulf Arabic intonation';
    return {
      voice: 'Puck',
      style: story,
      lines: [
        'Прилетел в Дубай. Сети нет. Первым делом — симка. Пару фраз выучил в самолёте в «Алифе».',
        { text: 'السَّلَامُ عَلَيْكُم!', style: me },
        { text: 'وَعَلَيْكُمُ السَّلَام!', voice: 'Achird', style: shop },
        { text: 'أُرِيدُ شَرِيحَة.', style: me },
        { text: 'شَهْر أَوْ أُسْبُوع؟', voice: 'Achird', style: shop },
        { text: 'شَهْر.', style: me },
        { text: 'مِيَّة دِرْهَم.', voice: 'Achird', style: shop },
        { text: 'غَالِي!', style: 'Say in Arabic, shocked and loud, like a young tourist who just heard a crazy price' },
        { text: 'طَيِّب… تِسْعِين.', voice: 'Achird', style: 'Say in Arabic, as a friendly shopkeeper reluctantly giving a discount, with a small sigh and a smile' },
        { text: 'شُكْرًا!', style: 'Say in Arabic, happy and grateful, as a young tourist' },
        { text: 'Сеть появилась. И тут…', style: 'Say in Russian, as a young guy relieved, then suddenly worried, slowing down at the end' },
        { text: 'Три фразы — и я уже торгуюсь по-арабски. Следующая серия — такси.', style: 'Say in Russian, proud and playful, like ending a funny TikTok story' },
      ],
    };
  })(),
  // Серия 2 «Кибла»: азан в торговом центре, кибла через «Алиф»
  qibla: (() => {
    const story = 'Say in Russian, as a lively young guy telling a story to friends on TikTok, natural and warm';
    const fox = 'Say in Russian, fast and confident, as a sassy, cheeky cartoon fox who pops in to help';
    return {
      voice: 'Puck',
      style: story,
      lines: [
        'Вечер. Гуляю по моллу в Дубае. И тут телефон…',
        { text: 'Магриб! Надо срочно помолиться… А где тут кибла?!', style: 'Say in Russian, as a young guy suddenly in a hurry and a bit lost, worried, looking around' },
        { text: 'Стоп, не крутись! Открой «Алиф»: вкладка «Намаз», кнопка «Кибла».', voice: 'Fenrir', style: fox },
        { text: 'Так… поворачиваюсь… Есть! Стрелка зелёная!', style: 'Say in Russian, concentrated at first, then relieved and happy' },
        { text: 'Азан сам напомнил, кибла нашлась за пять секунд.', style: 'Say in Russian, calm, warm and grateful, slower, like a peaceful ending' },
        { text: 'Всё это — в «Алифе». Ссылка в профиле.', voice: 'Fenrir', style: 'Say in Russian, upbeat and friendly, as a cheeky cartoon fox' },
      ],
    };
  })(),
  // Серия 3 «Сосед»: знакомство в лифте
  sosed: (() => {
    const story = 'Say in Russian, as a lively young guy telling a funny story to friends on TikTok, natural and warm';
    const me = 'Say in Arabic with correct, clear pronunciation, as a young Russian guy, a little unsure but proud of himself';
    const nb = 'Say in Arabic naturally, as a warm, friendly middle-aged Emirati neighbour, relaxed and smiling';
    const fox = 'Say in Russian, fast and confident, as a sassy, cheeky cartoon fox whispering a hint';
    return {
      voice: 'Puck',
      style: story,
      lines: [
        'Утро. Захожу в лифт — а там сосед.',
        { text: 'السَّلَامُ عَلَيْكُم!', style: me },
        { text: 'وَعَلَيْكُمُ السَّلَام! كَيْفَ حَالُكَ؟', voice: 'Achird', style: nb },
        { text: 'Это я ещё не проходил…', style: 'Say in Russian, as a whisper, a young guy panicking quietly' },
        { text: 'Кейфа хáлюк — это «как дела». Скажи: альхамдулиллях!', voice: 'Fenrir', style: fox },
        { text: 'الْحَمْدُ لِلّٰه!', style: me },
        { text: 'مِنْ أَيْنَ أَنْتَ؟', voice: 'Achird', style: nb },
        { text: 'Это «откуда ты». Отвечай: ана мин Русия.', voice: 'Fenrir', style: fox },
        { text: 'أَنَا مِنْ رُوسِيَا.', style: me },
        { text: 'أَهْلًا وَسَهْلًا! تَعَالَ نَشْرَبْ شَايًا!', voice: 'Achird', style: 'Say in Arabic, as a warm Emirati neighbour, delighted and welcoming, inviting a guest for tea' },
        { text: 'Три фразы — и меня уже зовут на чай!', style: 'Say in Russian, proud, happy and playful, like ending a funny TikTok story' },
        { text: 'Учи арабский в «Алифе». Ссылка в профиле.', voice: 'Fenrir', style: 'Say in Russian, upbeat and friendly, as a cheeky cartoon fox' },
      ],
    };
  })(),
  // Серия 4 «Такси»: куда, направо-налево, здесь, сколько
  taksi: (() => {
    const story = 'Say in Russian, as a lively young guy telling a funny story to friends on TikTok, natural and warm';
    const me = 'Say in Arabic with correct, clear pronunciation, as a young Russian guy, a little unsure but proud of himself';
    const drv = 'Say in Arabic naturally, as a friendly, chatty Dubai taxi driver, relaxed, at normal speed';
    const fox = 'Say in Russian, fast and confident, as a sassy, cheeky cartoon fox whispering a hint';
    return {
      voice: 'Puck',
      style: story,
      lines: [
        'Первый день на работе. Ловлю такси.',
        { text: 'إِلَى أَيْنَ؟', voice: 'Achird', style: drv },
        { text: 'Иля айна — это «куда». Скажи: иля Бурдж Халифа!', voice: 'Fenrir', style: fox },
        { text: 'إِلَى بُرْجِ خَلِيفَة!', style: me },
        { text: 'يَمِين أَمْ يَسَار؟', voice: 'Achird', style: drv },
        { text: 'Ямин — направо, ясар — налево. Тебе направо!', voice: 'Fenrir', style: fox },
        { text: 'يَمِين!', style: me },
        { text: 'هُنَا، مِنْ فَضْلِك.', style: me },
        { text: 'عِشْرُونَ دِرْهَمًا.', voice: 'Achird', style: drv },
        { text: 'شُكْرًا!', style: me },
        { text: 'Четыре фразы — и я доехал сам!', style: 'Say in Russian, proud, happy and playful, like ending a funny TikTok story' },
        { text: 'Учи арабский в «Алифе». Ссылка в профиле.', voice: 'Fenrir', style: 'Say in Russian, upbeat and friendly, as a cheeky cartoon fox' },
      ],
    };
  })(),
  // Новый формат «Ты слышал эти слова»: слова из песен и сериалов и что они значат
  slyshal: (() => {
    const nar = 'Say in Russian, as a charismatic young narrator of a viral TikTok, intriguing, energetic but clear';
    const m = (s) => `Say in Arabic naturally, as a native Arab man, ${s}`;
    const f = (s) => `Say in Arabic naturally, as a native Arab woman, ${s}`;
    return {
      voice: 'Puck',
      style: nar,
      lines: [
        'Ты слышал эти слова сто раз. А знаешь, что они значат?',
        { text: 'حَبِيبِي', voice: 'Achird', style: m('warm and friendly, greeting a close friend') },
        'Хабиби — «мой любимый». Так зовут друга, брата и даже таксиста.',
        { text: 'يَلَّا!', voice: 'Kore', style: f('energetic and cheerful, hurrying friends') },
        'Ялла — «давай, поехали!». Самое быстрое слово в арабском.',
        { text: 'إِنْ شَاءَ اللّٰه', voice: 'Achird', style: m('calm and sincere') },
        'Иншаллах — «если пожелает Аллах». Так говорят о любом деле в будущем.',
        { text: 'مَا شَاءَ اللّٰه!', voice: 'Kore', style: f('admiring and amazed, seeing something beautiful') },
        'Машаллах — так восхищаются: красиво, здорово, молодец.',
        { text: 'وَاللّٰهِ!', voice: 'Achird', style: m('surprised and convincing, like swearing something is true') },
        'Валлахи — «клянусь Аллахом». Арабское «честно-честно».',
        { text: 'خَلَاص!', voice: 'Kore', style: f('firm and a bit tired, saying enough') },
        'Халас — «всё, хватит». А какое слово ты слышал чаще? Пиши в комментариях!',
        { text: 'Учи арабский в «Алифе». Ссылка в профиле.', voice: 'Fenrir', style: 'Say in Russian, upbeat and friendly, as a cheeky cartoon fox' },
      ],
    };
  })(),
  // Формат «Ты точно не знал»: шесть фактов об арабском
  fakty: (() => {
    const nar = 'Say in Russian, as a charismatic young narrator of a viral facts TikTok, intriguing, energetic, clear, with small dramatic pauses';
    return {
      voice: 'Puck',
      style: nar,
      lines: [
        'Шесть фактов об арабском, которые ты точно не знал. Пятый — про слова, которые ты говоришь каждый день.',
        'Факт первый. В арабском нет заглавных букв. Вообще.',
        'Факт второй. Арабы почти не пишут гласные. Эти три буквы можно прочитать так…',
        { text: 'كَتَبَ … كُتُب', voice: 'Achird', style: 'Say in Arabic, slowly and clearly, as a native Arab teacher reading two different words with a pause between them' },
        '«Он написал» или «книги». Какое слово — подскажет смысл.',
        'Факт третий. Буквы пишут справа налево, а числа — слева направо.',
        'Факт четвёртый. Цифры, которые мы зовём арабскими, многие арабы пишут совсем иначе.',
        'Факт пятый. «Магазин», «кофе», «жираф» и «алгебра» пришли к нам из арабского.',
        'Факт шестой. Арабский называют «языком буквы дад». Этот звук долго считали чисто арабским.',
        { text: 'ضَاد', voice: 'Achird', style: 'Say in Arabic, slowly and clearly, as a native Arab teacher pronouncing the name of the letter' },
        'Какой факт удивил тебя больше всего? Пиши номер в комментариях!',
        { text: 'Учи арабский в «Алифе». Ссылка в профиле.', voice: 'Fenrir', style: 'Say in Russian, upbeat and friendly, as a cheeky cartoon fox' },
      ],
    };
  })(),
};

/** Реплика бывает строкой или объектом со своим голосом */
const lineText = (l) => (typeof l === 'string' ? l : l.text);

const MODELS = (process.env.GEMINI_TTS_MODEL ?? 'gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts').split(',').map((m) => m.trim()).filter(Boolean);
const ttsUrl = (model) => process.env.GEMINI_TTS_URL ?? `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** WAV-заголовок для «голого» PCM 16 бит моно */
function wav(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** Простой ZIP без сжатия: wav всё равно почти не сжимается */
export function zip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data } of files) {
    const nameBuf = Buffer.from(name);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(0x0800, 8);
    central.writeUInt32LE(crc, 16); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28); central.writeUInt32LE(offset, 42);
    locals.push(local, nameBuf, data);
    centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const dir = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, dir, end]);
}

/** Одна реплика: при лимите (429) ждёт и пробует снова, при отсутствии модели берёт следующую */
async function speak(key, text, voice) {
  let lastError = 'нет ответа';
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const response = await fetch(ttsUrl(model), {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Только сам текст: модели TTS стали зачитывать указание о манере речи вслух. style остаётся описанием реплики в сценарии
          contents: [{ parts: [{ text }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
        }),
        signal: AbortSignal.timeout(90_000),
      });
      if (response.ok) {
        const data = await response.json();
        const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        if (!part) { lastError = 'в ответе нет звука'; break; }
        const audio = Buffer.from(part.inlineData.data, 'base64');
        if (audio.subarray(0, 4).toString() === 'RIFF') return audio;
        const rate = Number(/rate=(\d+)/.exec(part.inlineData.mimeType ?? '')?.[1]) || 24000;
        return wav(audio, rate);
      }
      const body = await response.text();
      lastError = `${model}: ${response.status} ${body.slice(0, 300)}`;
      if (response.status === 404 || response.status === 400) break; // такой модели нет — следующая
      if (response.status === 429 || response.status >= 500) {
        const delay = /"retryDelay":\s*"(\d+)/.exec(body)?.[1];
        const wait = delay === undefined ? 20 : Number(delay);
        await sleep(Math.min(wait, 60) * 1000);
        continue;
      }
      throw new Error(lastError);
    }
  }
  throw new Error(lastError);
}

const jobs = new Map();

/** Запускает озвучку или сообщает, как она идёт */
export function voiceoverJob(id, key, retry = false) {
  const script = VOICEOVERS[id];
  if (!script) return { state: 'unknown' };
  let job = jobs.get(id);
  if (job && retry && job.state !== 'running') job = null;
  if (!job) {
    job = { state: 'running', done: 0, total: script.lines.length, files: [], error: null };
    jobs.set(id, job);
    (async () => {
      try {
        for (const [i, line] of script.lines.entries()) {
          const audio = await speak(key, lineText(line), line.voice ?? script.voice);
          job.files.push({ name: `${String(i + 1).padStart(2, '0')}.wav`, data: audio });
          job.done = i + 1;
        }
        job.files.push({ name: 'lines.txt', data: Buffer.from(script.lines.map((l, i) => `${String(i + 1).padStart(2, '0')} ${lineText(l)}`).join('\n') + '\n') });
        job.zip = zip(job.files);
        job.state = 'done';
      } catch (error) {
        job.state = 'failed';
        job.error = error.message;
        console.error(`Озвучка ${id}: ${error.message}`);
      }
    })();
  }
  return job;
}
