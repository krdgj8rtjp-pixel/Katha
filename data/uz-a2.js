// Katha — Uzbek course, A2 units. Same shape as data/uz.js (data/course.js merges the two), in Cyrillic with the
// Latin spelling generated from it. Ids: words ua_*, sentences uas_*, units uza*, stories st_uza*.
//
// One plot runs through every A2 unit: John has come back to Osh for a year to teach English at Dilnoza's school,
// and his friend Aziz is getting married in the autumn. Buvi is Aziz's grandmother. The first unit's story is
// playable (js/story.js runPlay); the others are listen-and-answer, like A1.
//
// Prices: every priced scene names its city and currency (Osh rents in US dollars, Andijan bazaar in сўм).

// Small builders, so the data stays readable. Glosses are written "a|b|c": one per space-separated word.
const w = (si, en, alt, more = {}) => ({ si, en, ...(alt ? { alt } : {}), ...more });
const s = (si, g, en, alt, speaker) => ({ si, g: g.split('|'), en, ...(alt?.length ? { alt } : {}), ...(speaker ? { speaker } : {}) });
const l = (sp, si, g, en) => ({ sp, si, g: g.split('|'), en });
const q = (question, options, answer = 0) => ({ q: question, options, answer });
const say = (si, g, en, go) => ({ si, g: g.split('|'), en, ...(go ? { go } : {}) });

// A playable story also gets plain `lines` (the first path through it), so everything that reads a story's lines
// (the "put the story in order" game, audio generation, checks) keeps working.
function playStory(st) {
  const lines = [], seen = new Set();
  let k = st.play.start;
  while (k && !seen.has(k)) {
    seen.add(k);
    const n = st.play.nodes[k];
    lines.push(...n.lines);
    const r = n.build || n.say?.[0];
    if (r) { lines.push({ sp: st.play.you, si: r.si, g: r.g, en: r.en }); k = r.go; } else k = n.end ? null : n.go;
  }
  return { ...st, lines };
}

export const LEX = {
  // ---- A2 Unit 1: Уй излаяпман (A place to live)
  ua_kvartira: w('квартира', 'flat / apartment', ['flat', 'apartment', 'a flat', 'an apartment'], { pic: 'gedara', roAlt: ['kvartira'], note: 'From Russian, and what everyone says. Uzbek: хонадон.' }),
  ua_ijara: w('ижара', 'rent (renting)', ['rent', 'renting', 'for rent', 'lease'], { note: 'Ижарага олмоқ = to rent (a place). Ижарага бермоқ = to let it out.' }),
  ua_izlayapman: w('излаяпман', "I'm looking for", ["i'm looking for", 'i am looking for', "i'm searching for", 'i look for'], { note: 'Изламоқ = to look for. -яп- = right now.' }),
  ua_qoshni: w('қўшни', 'neighbour', ['neighbour', 'neighbor', 'a neighbour', 'a neighbor']),
  ua_qavat: w('қават', 'floor (storey)', ['floor', 'storey', 'story', 'level'], { note: 'Учинчи қаватда = on the third floor.' }),
  ua_oyiga: w('ойига', 'a month / per month', ['a month', 'per month', 'monthly', 'each month'], { note: 'Ой (month) + -и (its) + -га: \"to its month\". Кунига = a day.' }),
  ua_tolashim_kerak: w('тўлашим керак', 'I have to pay', ['i have to pay', 'i must pay', 'i need to pay'], { note: 'Тўла- (pay) + -ш (doing) + -им (my) + керак (needed): \"my paying is needed\".' }),
  ua_oldindan: w('олдиндан', 'in advance', ['in advance', 'beforehand', 'ahead of time']),
  ua_kalit: w('калит', 'key', ['key', 'the key', 'a key']),
  ua_dollar_oy: w('доллардан', 'in dollars', ['in dollars', 'from dollars', 'dollars'], { note: 'Literally \"from dollars\". Нархи доллардан = the price is in dollars.' }),
  ua_vannaxona: w('ваннахона', 'bathroom', ['bathroom', 'the bathroom', 'bath'], { roAlt: ['vannaxona', 'vannahona', 'vanna'], note: 'Many people just say ванна (Russian).' }),
  ua_issiq_suv: w('иссиқ сув', 'hot water', ['hot water', 'warm water']),
  ua_gaz: w('газ', 'gas', ['gas', 'the gas', 'natural gas'], { note: 'Most homes cook and heat with gas.' }),
  ua_mebel: w('мебель', 'furniture', ['furniture', 'the furniture'], { pic: 'g_sofa', roAlt: ['mebel', 'jihoz'], note: 'From Russian. Uzbek: жиҳоз. The ь drops before an ending: мебели.' }),
  ua_toza: w('тоза', 'clean', ['clean', 'tidy', 'pure']),
  ua_bosh: w('бўш', 'free / empty', ['free', 'empty', 'vacant', 'available'], { note: 'For a room or a seat. Бўшмисиз? (A1) = are you free?' }),
  ua_kerak_emas: w('керак эмас', 'no need / not needed', ['no need', 'not needed', "i don't need", "it's not necessary", 'not necessary']),
  ua_mumkin: w('мумкин', 'allowed / possible', ['allowed', 'possible', 'may', 'can', 'permitted'], { note: 'Мумкинми? = may I? is it allowed? Мумкин эмас = not allowed.' }),
  ua_chekish: w('чекиш', 'smoking', ['smoking', 'to smoke'], { note: 'Чекмоқ = to smoke; -иш turns a verb into a noun, like English \"-ing\".' }),
  ua_kechasi: w('кечаси', 'at night', ['at night', 'in the night', 'by night'], { note: 'Кеча (night; also \"yesterday\") + -си.' }),
  ua_shovqin: w('шовқин', 'noise', ['noise', 'a noise', 'noisy'], { note: 'Шовқин қилманг = don\'t make noise.' }),
  ua_albatta: w('албатта', 'of course', ['of course', 'certainly', 'sure', 'definitely']),
};

export const SENT = {
  // ---- A2 Unit 1
  uas_kvartira_izlayapman: s('Квартира излаяпман.', "flat|I'm looking for", "I'm looking for a flat.", ["I'm looking for an apartment.", 'I am looking for a flat.']),
  uas_ijaraga_uy_kerak: s('Менга ижарага уй керак.', 'to me|for rent|house|is needed', 'I need a place to rent.', ['I need a house to rent.', 'I need a home to rent.']),
  uas_nechanchi_qavatda: s('Нечанчи қаватда?', 'which (number)|on the floor', 'Which floor is it on?', ['What floor is it on?', 'Which floor?']),
  uas_qoshnilar_yaxshimi: s('Қўшнилар яхшими?', 'the neighbours|good?', 'Are the neighbours nice?', ['Are the neighbours good?', 'Are the neighbors nice?']),
  uas_xona_bosh: s('Менинг ҳовлимда хона бўш.', 'my|in my courtyard|room|free', "There's a free room in my courtyard.", ['A room is free in my courtyard.', 'There is an empty room in my courtyard.'], 'buvi'),
  uas_oyiga_qancha: s('Ойига қанча?', 'a month|how much?', 'How much is it a month?', ['How much per month?', 'How much a month?']),
  uas_oyiga_ikki_yuz: s('Ойига икки юз доллар.', 'a month|two|hundred|dollars', 'Two hundred dollars a month.', ['200 dollars a month.', 'It is two hundred dollars a month.'], 'aziz'),
  uas_oldindan_tolashim: s('Олдиндан тўлашим керак.', 'in advance|my paying|is needed', 'I have to pay in advance.', ['I need to pay in advance.', 'I must pay in advance.']),
  uas_narxi_dollardan: s('Нархи доллардан.', 'its price|in dollars', 'The price is in dollars.', ["It's priced in dollars."]),
  uas_mana_kalit: s('Мана калит.', 'here is|key', "Here's the key.", ['Here is the key.', 'Here you are, the key.'], 'buvi'),
  uas_issiq_suv_bormi: s('Иссиқ сув борми?', 'hot|water|is there?', 'Is there hot water?', ['Do you have hot water?', 'Is there any hot water?']),
  uas_gaz_ham_bor: s('Ҳа, газ ҳам бор.', 'yes|gas|also|there is', "Yes, and there's gas too.", ['Yes, there is gas too.', 'Yes, there is also gas.'], 'buvi'),
  uas_kvartira_boshmi: s('Квартира бўшми?', 'flat|free?', 'Is the flat free?', ['Is the apartment free?', 'Is the flat available?', 'Is the flat empty?']),
  uas_xona_toza: s('Хона тоза ва катта.', 'room|clean|and|big', 'The room is clean and big.', ['The room is big and clean.']),
  uas_vannaxona_qayerda: s('Ваннахона қаерда?', 'bathroom|where?', "Where's the bathroom?", ['Where is the bathroom?']),
  uas_mebel_kerak_emas: s('Мебель керак эмас.', 'furniture|needed|not', "I don't need furniture.", ['No need for furniture.', 'Furniture is not needed.']),
  uas_chekish_mumkin_emas: s('Чекиш мумкин эмас.', 'smoking|allowed|not', 'No smoking.', ['Smoking is not allowed.', "You can't smoke."], 'buvi'),
  uas_kechasi_shovqin: s('Кечаси шовқин қилманг.', "at night|noise|don't make", "Don't make noise at night.", ['Please don\'t make noise at night.', 'No noise at night.'], 'buvi'),
  uas_oyoq_kiyimni_yechish: s('Оёқ кийимни ечиш керак.', 'foot|clothes (the shoes)|taking off|is needed', 'You need to take your shoes off.', ['You have to take off your shoes.', 'Shoes must come off.']),
  uas_mehmonlar_kelishi_mumkinmi: s('Меҳмонлар келиши мумкинми?', 'guests|their coming|allowed?', 'Can guests come?', ['May guests come?', 'Are guests allowed?', 'Can I have guests?']),
  uas_albatta_mumkin: s('Ҳа, албатта мумкин.', 'yes|of course|allowed', 'Yes, of course you can.', ['Yes, of course.', 'Yes, of course it is allowed.'], 'buvi'),
};

const huh = { si: 'Тушунмадим.', g: ["I didn't understand"], en: "Sorry, I didn't understand." };

export const STORIES = {
  st_uza1: playStory({
    title: 'A Place in Osh', scene: 'st_uzhovli',
    blurb: "Aziz takes you to meet his grandmother. She has a free room — but is it right for you? You're John: you choose what to say.",
    play: {
      you: 'john', start: 'a', huh, depth: 7,
      endings: {
        room: { title: "Buvi's room", en: "You're renting the room in Buvi's courtyard: shoes off, quiet at night, and tea whenever you like." },
        flat: { title: 'A flat of your own', en: "You're renting the flat next to Aziz's, on the third floor. Buvi still expects you for tea." },
      },
      nodes: {
        a: {
          lines: [
            l('aziz', 'Буви, бу менинг дўстим Жон.', 'Granny|this|my|my friend|John', 'Granny, this is my friend John.'),
            l('buvi', 'Хуш келибсиз, болам! Келинг, ўтиринг.', "welcome|(you've come)|my child|come in|sit down", 'Welcome, dear! Come in, sit down.'),
            l('buvi', 'Мана чой. Нечта нон берай?', 'here is|tea|how many|bread|shall I give?', 'Here is some tea. How much bread shall I give you?'),
          ],
          ask: 'How much bread do you want?',
          say: [
            say('Битта нон, илтимос.', 'one (piece)|bread|please', 'One piece of bread, please.', 'b1'),
            say('Иккита беринг, раҳмат.', 'two (pieces)|give|thank you', 'Two, please. Thank you.', 'b2'),
            say('Учта! Жуда очман.', "three (pieces)|very|I'm hungry", "Three! I'm really hungry.", 'b3'),
          ],
          wrong: [say('Ойига юз доллар.', 'a month|hundred|dollars', 'A hundred dollars a month.'), say('Хайрли тун!', 'good|night', 'Good night!')],
        },
        b1: { lines: [l('buvi', 'Мана, битта нон. Олинг.', 'here|one (piece)|bread|take some', 'Here, one piece of bread. Help yourself.')], go: 'c' },
        b2: { lines: [l('buvi', 'Мана, иккита нон. Олинг, олинг!', 'here|two (pieces)|bread|take|take', 'Here, two pieces of bread. Go on, help yourself!')], go: 'c' },
        b3: {
          lines: [
            l('buvi', 'Вой, баракалла! Мана, учта нон.', 'oh|well done|here|three (pieces)|bread', 'Oh, good for you! Here, three pieces of bread.'),
            l('aziz', 'Учта! Ёқимли иштаҳа!', 'three|pleasant|appetite', 'Three! Enjoy your meal!'),
          ],
          go: 'c',
        },
        c: {
          lines: [l('buvi', 'Хўш, сизга уй керакми?', 'so|to you|house|is needed?', 'So, do you need a place to live?')],
          ask: 'Build your answer',
          build: say('Ҳа, ижарага уй излаяпман.', "yes|for rent|house|I'm looking for", "Yes, I'm looking for a place to rent.", 'd'),
          extra: ['келдим', 'тоза'],
        },
        d: {
          lines: [
            l('buvi', 'Менинг ҳовлимда хона бўш.', 'my|in my courtyard|room|free', "There's a free room in my courtyard."),
            l('buvi', 'Ойига юз доллар. Кўрасизми?', 'a month|hundred|dollars|will you see?', 'A hundred dollars a month. Would you like to see it?'),
          ],
          say: [
            say('Ҳа, кўрсатинг, илтимос.', 'yes|show|please', 'Yes, show me, please.', 'e'),
            say('Менга алоҳида квартира керак.', 'to me|separate|flat|is needed', 'I need a flat of my own.', 'f'),
          ],
          wrong: [say('Мен уйланганман.', "I|I'm married", "I'm married."), say('Иккита беринг, раҳмат.', 'two (pieces)|give|thank you', 'Two, please. Thank you.')],
        },
        e: {
          lines: [
            l('buvi', 'Мана хона. Катта ва тоза.', "here's|room|big|and|clean", "Here's the room. It's big and clean."),
            l('buvi', 'Оёқ кийимни ечиш керак. Кечаси шовқин қилманг.', "foot|clothes (the shoes)|taking off|is needed|at night|noise|don't make", "Shoes come off, and please don't make noise at night."),
          ],
          say: [
            say('Майли, бу хонани оламан!', "okay|this|the room|I'll take", "All right, I'll take this room!", 'room'),
            say('Иссиқ сув борми?', 'hot|water|is there?', 'Is there hot water?', 'e2'),
          ],
          wrong: [say('Бугун нечанчи сана?', 'today|which|date', "What's the date today?"), say('Ташвишланманг, топамиз.', "don't worry|we'll find", "Don't worry, we'll find it.")],
        },
        e2: { lines: [l('buvi', 'Ҳа, иссиқ сув бор. Газ ҳам бор.', 'yes|hot|water|there is|gas|also|there is', "Yes, there's hot water. And there's gas.")], go: 'e3' },
        e3: {
          lines: [l('buvi', 'Хўш, нима дейсиз?', 'so|what|do you say?', 'So, what do you say?')],
          say: [
            say('Майли, бу хонани оламан!', "okay|this|the room|I'll take", "All right, I'll take this room!", 'room'),
            say('Раҳмат, лекин менга квартира керак.', 'thank you|but|to me|flat|is needed', 'Thank you, but I need a flat.', 'f'),
          ],
          wrong: [say('Бугун нечанчи сана?', 'today|which|date', "What's the date today?"), say('Мана калит.', 'here is|key', "Here's the key.")],
        },
        f: {
          lines: [
            l('buvi', 'Майли, болам. Тушунаман.', 'okay|my child|I understand', 'All right, dear. I understand.'),
            l('aziz', 'Қўшнимнинг квартираси бўш! Учинчи қаватда.', "my neighbour's|her flat|free|third|on the floor", "My neighbour's flat is free! It's on the third floor."),
            l('aziz', 'Лекин ойига икки юз доллар.', 'but|a month|two|hundred|dollars', "But it's two hundred dollars a month."),
          ],
          say: [
            say('Майли, уни оламан!', "okay|it|I'll take", "All right, I'll take it!", 'flat'),
            say('Жуда қиммат. Буви, хонани кўрсатинг.', 'very|expensive|Granny|the room|show', "That's too much. Granny, show me the room.", 'e'),
          ],
          wrong: [say('Учта! Жуда очман.', "three (pieces)|very|I'm hungry", "Three! I'm really hungry."), say('Хайрли тонг!', 'good|morning', 'Good morning!')],
        },
        room: {
          lines: [
            l('buvi', 'Баракалла! Мана калит.', 'well done|here is|key', 'Wonderful! Here is the key.'),
            l('aziz', 'Зўр! Энди қўшнимизсиз.', "great|now|you're our neighbour", "Great! Now you're our neighbour."),
            l('aziz', 'Яна бир янгилик бор. Шанба куни айтаман!', "another|one|news|there is|Saturday|on day|I'll tell", "There's some other news too. I'll tell you on Saturday!"),
          ],
          end: 'room',
        },
        flat: {
          lines: [
            l('aziz', 'Зўр! Мана калит. Олдиндан тўлаш керак.', 'great|here is|key|in advance|paying|is needed', "Great! Here's the key. You pay in advance."),
            l('buvi', 'Ҳар куни чойга келинг!', 'every|day|for tea|come', 'Come for tea every day!'),
            l('aziz', 'Яна бир янгилик бор. Шанба куни айтаман!', "another|one|news|there is|Saturday|on day|I'll tell", "There's some other news too. I'll tell you on Saturday!"),
          ],
          end: 'flat',
        },
      },
    },
  }),
};

export const UNITS = [
  {
    id: 'uza1', level: 'A2', title: 'A place to live', si: 'Уй излаяпман', color: '#8E5B3C', scene: 'uzhovli',
    desc: 'Rent a room, ask about the flat, and learn the house rules',
    guide: [
      { h: 'Need to: -иш керак', p: 'Add -иш (-ш after a vowel), then \"my\" or \"your\", then керак: тўлашим керак (I have to pay), боришингиз керак (you need to go). \"There\'s no need\" is керак эмас.' },
      { h: 'Allowed: мумкин', p: 'Чекиш мумкин эмас = no smoking. Ask with мумкинми?: Меҳмонлар келиши мумкинми? (Can guests come?) The reply is often Ҳа, албатта (yes, of course).' },
      { h: 'Renting in Osh', p: 'Rents in Osh are often quoted in US dollars (нархи доллардан) and paid in advance. Many families let a room in their courtyard house.' },
      { h: 'Shoes off', p: 'Shoes come off at the door, and guests are given slippers. Keep it quiet late at night: neighbours are close.' },
      { h: 'Russian words at home', p: 'Квартира and мебель are what most people say; the Uzbek words are хонадон and жиҳоз. For the bathroom, ваннахона or just ванна.' },
    ],
    phrases: ['uas_kvartira_izlayapman', 'uas_oyiga_qancha', 'uas_oldindan_tolashim', 'uas_issiq_suv_bormi', 'uas_chekish_mumkin_emas'],
    path: [
      { type: 'lesson', id: 'uza1l1', title: 'Looking for a home', items: ['ua_kvartira', 'ua_ijara', 'ua_izlayapman', 'ua_qoshni', 'ua_qavat'], sentences: ['uas_kvartira_izlayapman', 'uas_ijaraga_uy_kerak', 'uas_nechanchi_qavatda', 'uas_qoshnilar_yaxshimi', 'uas_xona_bosh'] },
      { type: 'lesson', id: 'uza1l2', title: 'The rent', items: ['ua_oyiga', 'ua_tolashim_kerak', 'ua_oldindan', 'ua_kalit', 'ua_dollar_oy'], sentences: ['uas_oyiga_qancha', 'uas_oyiga_ikki_yuz', 'uas_oldindan_tolashim', 'uas_narxi_dollardan', 'uas_mana_kalit'] },
      { type: 'chest', id: 'uza1c1' },
      { type: 'lesson', id: 'uza1l3', title: 'In the flat', items: ['ua_vannaxona', 'ua_issiq_suv', 'ua_gaz', 'ua_mebel', 'ua_toza', 'ua_bosh'], sentences: ['uas_issiq_suv_bormi', 'uas_gaz_ham_bor', 'uas_kvartira_boshmi', 'uas_xona_toza', 'uas_vannaxona_qayerda', 'uas_mebel_kerak_emas'] },
      { type: 'lesson', id: 'uza1l4', title: 'House rules', items: ['ua_kerak_emas', 'ua_mumkin', 'ua_chekish', 'ua_kechasi', 'ua_shovqin', 'ua_albatta'], sentences: ['uas_chekish_mumkin_emas', 'uas_kechasi_shovqin', 'uas_oyoq_kiyimni_yechish', 'uas_mehmonlar_kelishi_mumkinmi', 'uas_albatta_mumkin'] },
      { type: 'story', id: 'st_uza1' },
      { type: 'review', id: 'uza1r' },
    ],
  },
];

// Conversations for these units are in data/uz-talk.js, with the rest. Nothing is announced after A2 yet.
export const COMING = [];
