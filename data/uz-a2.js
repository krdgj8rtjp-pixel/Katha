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

  // ---- A2 Unit 2: Телефонда (On the phone)
  ua_allo: w('алло', 'hello (on the phone)', ['hello', 'hello?', 'hi']),
  ua_eshitaman: w('эшитаман', "I'm listening (answering the phone)", ["i'm listening", 'i am listening', 'hello', 'i hear', 'go ahead']),
  ua_kim_gapiryapti: w('ким гапиряпти?', "who's speaking?", ["who's speaking", 'who is speaking', 'who is this', "who's this"]),
  ua_ovoz: w('овоз', 'voice / sound', ['voice', 'sound', 'the voice']),
  ua_eshitilmayapti: w('эшитилмаяпти', "I can't hear (it isn't heard)", ["i can't hear", "can't hear", "it can't be heard", "i can't hear you"], { note: 'Овозингиз эшитилмаяпти = I can\'t hear you (\"your voice isn\'t being heard\").' }),
  ua_ayta_olasizmi: w('айта оласизми?', 'can you tell me?', ['can you tell me', 'can you say', 'could you tell me']),
  ua_kela_olasizmi: w('кела оласизми?', 'can you come?', ['can you come', 'could you come']),
  ua_yordam_bera_olasizmi: w('ёрдам бера оласизми?', 'can you help?', ['can you help', 'could you help', 'can you help me']),
  ua_hozir_emas: w('ҳозир эмас', 'not now', ['not now', 'not right now']),
  ua_keyinroq: w('кейинроқ', 'later', ['later', 'a bit later', 'later on']),
  ua_aytib_bering: w('айтиб беринг', 'please tell me', ['tell me', 'please tell me', 'tell']),
  ua_yozib_bering: w('ёзиб беринг', 'please write it down for me', ['write it down for me', 'write it for me', 'please write it down', 'write it down']),
  ua_qayta: w('қайта', 'again / back', ['again', 'back', 're-']),
  ua_xabar: w('хабар', 'message / news', ['message', 'news', 'a message', 'word']),
  ua_aytib_qoying: w('айтиб қўйинг', 'please pass it on', ['pass it on', 'let them know', 'please tell them', 'tell him', 'tell her']),
  ua_mumkin_bolsa: w('мумкин бўлса', 'if possible', ['if possible', 'if you can', 'if it is possible']),
  ua_vaqtingiz_bolsa: w('вақтингиз бўлса', 'if you have time', ['if you have time', 'if you have the time']),
  ua_bosh_bolsangiz: w('бўш бўлсангиз', "if you're free", ["if you're free", 'if you are free']),
  ua_yangilik: w('янгилик', 'news', ['news', 'a piece of news', 'some news']),
  ua_uylanyapman: w('уйланяпман', "I'm getting married (man)", ["i'm getting married", 'i am getting married'], { note: 'A woman says турмушга чиқяпман.' }),

  // ---- A2 Unit 3: Борганмисиз? (Have you ever…?)
  ua_borganman: w('борганман', "I've been (there)", ["i've been", 'i have been', "i've gone", 'i have gone'], { note: '-ган + -ман: something you have done in your life.' }),
  ua_borganmisiz: w('борганмисиз?', 'have you been?', ['have you been', 'have you ever been', 'have you gone']),
  ua_bormaganman: w('бормаганман', "I haven't been", ["i haven't been", 'i have not been', "i've never been"]),
  ua_samarqand: w('Самарқанд', 'Samarkand', ['samarkand', 'samarqand'], { roAlt: ['samarqand', 'samarkand'] }),
  ua_bir_necha_marta: w('бир неча марта', 'several times', ['several times', 'a few times', 'a couple of times']),
  ua_yeganman: w('еганман', "I've eaten (tried)", ["i've eaten", 'i have eaten', "i've tried", 'i have tried']),
  ua_korganmisiz: w('кўрганмисиз?', 'have you seen?', ['have you seen', 'have you ever seen']),
  ua_eshitganman: w('эшитганман', "I've heard", ["i've heard", 'i have heard']),
  ua_tatib_koring: w('татиб кўринг', 'taste it / try it', ['taste it', 'try it', 'have a taste', 'try some'], { note: '-иб кўринг = try doing: татиб кўринг (taste and see), кийиб кўринг (try it on).' }),
  ua_qiziq: w('қизиқ', 'interesting', ['interesting', 'curious', 'fun']),
  ua_otgan_yil: w('ўтган йил', 'last year', ['last year']),
  ua_ilgari: w('илгари', 'before / in the past', ['before', 'in the past', 'formerly', 'previously', 'used to']),
  ua_yoshligimda: w('ёшлигимда', 'when I was young', ['when i was young', 'in my youth', 'as a child']),
  ua_turmushga_chiqqanman: w('турмушга чиққанман', "I'm married / I got married (woman)", ["i'm married", 'i am married', 'i got married', 'married']),
  ua_oldin: w('олдин', 'ago / before', ['ago', 'before', 'earlier'], { note: 'Эллик йил олдин = fifty years ago.' }),
  ua_hech_kim: w('ҳеч ким', 'nobody', ['nobody', 'no one', 'no-one', 'anyone']),
  ua_hech_qayerda: w('ҳеч қаерда', 'nowhere', ['nowhere', 'anywhere', 'not anywhere']),
  ua_hali_ham: w('ҳали ҳам', 'still', ['still', 'even now']),
  ua_eslayman: w('эслайман', 'I remember', ['i remember', 'i recall']),
  ua_unutdim: w('унутдим', 'I forgot', ['i forgot', "i've forgotten", 'i have forgotten']),

  // ---- A2 Unit 4: Қила оламан (I can, I can't)
  ua_pishira_olaman: w('пишира оламан', 'I can cook', ['i can cook', 'i am able to cook']),
  ua_mashina: w('машина', 'car', ['car', 'a car', 'the car'], { pic: 'g_taxi' }),
  ua_hayday_olaman: w('ҳайдай оламан', 'I can drive', ['i can drive', 'i am able to drive']),
  ua_suza_olaman: w('суза оламан', 'I can swim', ['i can swim']),
  ua_qila_olmayman: w('қила олмайман', "I can't do (it)", ["i can't do it", "i can't", 'i cannot do it', "i can't do"]),
  ua_organaman: w('ўрганаман', "I'll learn", ["i'll learn", 'i learn', 'i will learn']),
  ua_orgataman: w('ўргатаман', "I'll teach", ["i'll teach", 'i teach', 'i will teach']),
  ua_orgating: w('ўргатинг', 'teach (me)', ['teach me', 'teach', 'please teach me']),
  ua_qiyin: w('қийин', 'difficult', ['difficult', 'hard']),
  ua_oson: w('осон', 'easy', ['easy', 'simple']),
  ua_tez: w('тез', 'fast / quickly', ['fast', 'quickly', 'quick', 'soon']),
  ua_raqs: w('рақс', 'dance / dancing', ['dance', 'dancing', 'a dance']),
  ua_raqs_tushaman: w('рақс тушаман', 'I dance', ['i dance', "i'll dance", 'i will dance'], { note: 'You \"go down\" to dance: рақс тушмоқ.' }),
  ua_kuylay_olasizmi: w('куйлай оласизми?', 'can you sing?', ['can you sing', 'could you sing']),
  ua_chala_olaman: w('чала оламан', 'I can play (music)', ['i can play', 'i can play an instrument'], { note: 'For instruments: дутор чалмоқ. For games and sport it\'s ўйнамоқ (A1).' }),
  ua_dutor: w('дутор', 'dutar (two-string lute)', ['dutar', 'dutor', 'lute'], { roAlt: ['dutor', 'dutar'] }),
  ua_kirsam_boladimi: w('кирсам бўладими?', 'may I come in?', ['may i come in', 'can i come in', 'is it okay to come in']),
  ua_boladi: w('бўлади', "it's fine / that works", ["it's fine", 'okay', 'that works', 'all right', 'fine']),
  ua_bolmaydi: w('бўлмайди', "that won't work / no", ["that won't work", 'no', "it's not possible", "it won't do"]),
  ua_kela_olmayman: w('кела олмайман', "I can't come", ["i can't come", 'i cannot come']),
  ua_afsus: w('афсус', 'unfortunately', ['unfortunately', "i'm afraid", 'sadly', 'what a pity']),

  // ---- A2 Unit 5: Врачда (At the doctor's)
  ua_isitma: w('иситма', 'fever', ['fever', 'a fever', 'temperature'], { pic: 'g_fever', note: 'Иситмам бор = I have a fever.' }),
  ua_yotal: w('йўтал', 'cough', ['cough', 'a cough'], { note: 'Йўталяпман = I\'m coughing.' }),
  ua_tomoq: w('томоқ', 'throat', ['throat', 'the throat'], { note: 'With \"my\": томоғим (қ becomes ғ before a vowel).' }),
  ua_shamolladim: w('шамолладим', "I've caught a cold", ["i've caught a cold", 'i caught a cold', 'i have a cold', 'i got a chill']),
  ua_shekilli: w('шекилли', 'it seems / I think', ['it seems', 'i think', 'apparently', 'probably']),
  ua_qayeringiz_ogriyapti: w('қаерингиз оғрияпти?', 'where does it hurt?', ['where does it hurt', 'where is the pain', 'what hurts']),
  ua_qachondan_beri: w('қачондан бери?', 'since when? / how long?', ['since when', 'how long', 'for how long']),
  ua_retsept: w('рецепт', 'prescription', ['prescription', 'a prescription'], { roAlt: ['retsept', 'resept'] }),
  ua_kuniga: w('кунига', 'a day / per day', ['a day', 'per day', 'daily', 'each day']),
  ua_dam_olishingiz_kerak: w('дам олишингиз керак', 'you need to rest', ['you need to rest', 'you must rest', 'you should rest']),
  ua_yaxshisi: w('яхшиси', "it's better to / better", ['better', "you'd better", "it's better", 'best']),
  ua_borganingiz_yaxshi: w('борганингиз яхши', "you'd better go", ["you'd better go", 'you should go', "it's best you go", 'better go']),
  ua_asal: w('асал', 'honey', ['honey']),
  ua_limon: w('лимон', 'lemon', ['lemon', 'a lemon']),
  ua_chiqmang: w('чиқманг', "don't go out", ["don't go out", 'do not go out', "don't leave"]),
  ua_tuzalib_keting: w('тузалиб кетинг', 'get well', ['get well', 'get better', 'recover']),
  ua_tuzaldim: w('тузалдим', "I've got better", ["i've got better", 'i got better', 'i recovered', "i'm better"]),
  ua_ozingizni_asrang: w('ўзингизни асранг', 'take care of yourself', ['take care of yourself', 'take care', 'look after yourself']),
  ua_yaxshiroq: w('яхшироқ', 'better', ['better']),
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

  // ---- A2 Unit 2
  uas_allo_eshitaman: s('Алло, эшитаман.', "hello|I'm listening", "Hello, I'm listening.", ['Hello?', 'Hello, go ahead.']),
  uas_kim_gapiryapti: s('Кечирасиз, ким гапиряпти?', 'excuse me|who|is speaking?', "Sorry, who's speaking?", ['Excuse me, who is speaking?', 'Sorry, who is this?']),
  uas_azizning_dostiman: s('Мен Жон, Азизнинг дўстиман.', "I|John|Aziz's|I'm (his) friend", "I'm John, Aziz's friend.", ['I am John, a friend of Aziz.', "This is John, Aziz's friend."], 'john'),
  uas_ovozingiz_eshitilmayapti: s('Овозингиз эшитилмаяпти.', "your voice|isn't being heard", "I can't hear you.", ["I can't hear your voice.", 'Your voice is not coming through.']),
  uas_balandroq_gapiring: s('Баландроқ гапиринг, илтимос.', 'louder|speak|please', 'Please speak louder.', ['Speak louder, please.', 'Louder, please.']),
  uas_ertaga_kela_olasizmi: s('Эртага кела оласизми?', 'tomorrow|come|can you?', 'Can you come tomorrow?', ['Could you come tomorrow?']),
  uas_manzilni_ayta_olasizmi: s('Манзилни айта оласизми?', 'the address|tell|can you?', 'Can you tell me the address?', ['Could you tell me the address?']),
  uas_yordam_bera_olasizmi: s('Менга ёрдам бера оласизми?', 'to me|help|give|can you?', 'Can you help me?', ['Could you help me?']),
  uas_hozir_emas_keyinroq: s('Ҳозир эмас, кейинроқ.', 'now|not|later', 'Not now, later.', ['Not right now, later.']),
  uas_keyinroq_qongiroq: s('Кейинроқ қўнғироқ қиламан.', "later|call|I'll make", "I'll call later.", ["I'll call you later.", 'I will call later.']),
  uas_manzilni_yozib: s('Манзилни ёзиб беринг.', 'the address|writing|give (for me)', 'Please write down the address for me.', ['Write the address down for me.', 'Please write the address down.']),
  uas_azizga_aytib_qoying: s('Азизга айтиб қўйинг.', 'to Aziz|telling|put (and leave it)', 'Please let Aziz know.', ['Please tell Aziz.', 'Pass it on to Aziz.']),
  uas_unga_xabar_bering: s('Унга хабар беринг, илтимос.', 'to him / her|news|give|please', 'Please let him know.', ['Please let her know.', 'Please send him a message.']),
  uas_qayta_qongiroq_qiling: s('Қайта қўнғироқ қилинг.', 'again|call|make', 'Please call back.', ['Call back, please.', 'Call me back.']),
  uas_yana_aytib_bering: s('Яна бир марта айтиб беринг.', 'again|one|time|telling|give (for me)', 'Please tell me once more.', ['Tell me one more time.', 'Please say it again.']),
  uas_mumkin_bolsa: s('Мумкин бўлса, эртага келинг.', 'possible|if it is|tomorrow|come', 'If possible, come tomorrow.', ['Come tomorrow if you can.', 'If you can, come tomorrow.']),
  uas_vaqtingiz_bolsa: s('Вақтингиз бўлса, қўнғироқ қилинг.', 'your time|if there is|call|make', 'If you have time, give me a call.', ['Call me if you have time.', 'If you have time, call.']),
  uas_bosh_bolsangiz: s('Бўш бўлсангиз, чой ичамиз.', "free|if you are|tea|we'll drink", "If you're free, let's have tea.", ['If you are free, we will have tea.', "If you're free, we'll drink tea."]),
  uas_katta_yangilik: s('Катта янгилик бор!', 'big|news|there is', "There's big news!", ['I have big news!', 'There is big news!'], 'aziz'),
  uas_men_uylanyapman: s('Мен уйланяпман!', "I|I'm getting married", "I'm getting married!", ['I am getting married!'], 'aziz'),

  // ---- A2 Unit 3
  uas_samarqandga_borganmisiz: s('Самарқандга борганмисиз?', 'to Samarkand|have you been?', 'Have you been to Samarkand?', ['Have you ever been to Samarkand?']),
  uas_bir_marta_borganman: s('Ҳа, бир марта борганман.', "yes|one|time|I've been", "Yes, I've been once.", ['Yes, I have been there once.', "Yes, I've been there once."]),
  uas_hali_bormaganman: s('Йўқ, ҳали бормаганман.', "no|yet|I haven't been", "No, I haven't been yet.", ["No, not yet.", "No, I haven't been there yet."]),
  uas_toshkentga_bir_necha: s('Тошкентга бир неча марта борганман.', "to Tashkent|one|how many (= several)|times|I've been", "I've been to Tashkent several times.", ['I have been to Tashkent a few times.']),
  uas_hech_qachon_andijonga: s('Ҳеч қачон Андижонга бормаганман.', "no|when (= never)|to Andijan|I haven't been", "I've never been to Andijan.", ['I have never been to Andijan.']),
  uas_sumalak_yeganmisiz: s('Сумалак еганмисиз?', 'sumalak|have you eaten?', 'Have you ever tried sumalak?', ['Have you eaten sumalak?', 'Have you tried sumalak?']),
  uas_ha_yeganman: s('Ҳа, еганман. Жуда мазали!', "yes|I've eaten (it)|very|delicious", "Yes, I've had it. It's delicious!", ['Yes, I have eaten it. Very tasty!', "Yes, I've tried it. Very delicious!"]),
  uas_ozbek_toyini_korganmisiz: s('Ўзбек тўйини кўрганмисиз?', 'Uzbek|the wedding|have you seen?', 'Have you ever seen an Uzbek wedding?', ['Have you seen an Uzbek wedding?'], 'buvi'),
  uas_bu_qoshiqni_eshitganman: s('Бу қўшиқни эшитганман.', "this|the song|I've heard", "I've heard this song.", ['I have heard this song.', "I've heard this song before."]),
  uas_mana_tatib_koring: s('Мана, татиб кўринг!', 'here|tasting|see (try)', 'Here, try it!', ['Here, taste it!', 'Here, have a taste!'], 'buvi'),
  uas_juda_qiziq: s('Жуда қизиқ!', 'very|interesting', 'Very interesting!', ["That's really interesting!", 'How interesting!']),
  uas_otgan_yil_oshda: s('Ўтган йил Ўшда бўлганман.', "passed|year|in Osh|I've been", 'I was in Osh last year.', ['I have been in Osh last year.', 'Last year I was in Osh.']),
  uas_ilgari_maktab: s('Илгари бу ерда мактаб бўлган.', 'before|this|place|school|there was', 'There used to be a school here.', ['There was a school here before.']),
  uas_yoshligimda_kop: s('Ёшлигимда кўп ишлаганман.', 'in my youth|a lot|I worked', 'When I was young, I worked a lot.', ['In my youth I worked a lot.', 'I worked a lot when I was young.'], 'buvi'),
  uas_ellik_yil_oldin: s('Эллик йил олдин турмушга чиққанман.', 'fifty|year|ago|to married life|I went out', 'I got married fifty years ago.', ['I married fifty years ago.'], 'buvi'),
  uas_erim_bilan_andijonda: s('Эрим билан Андижонда яшаганмиз.', 'my husband|with|in Andijan|we lived', 'My husband and I lived in Andijan.', ['I lived in Andijan with my husband.', 'We lived in Andijan, my husband and I.'], 'buvi'),
  uas_hech_kim_aytmagan: s('Ҳеч ким айтмаган.', "no|one (= nobody)|hasn't said", 'Nobody told me.', ['Nobody has said.', 'No one told me.']),
  uas_hech_qayerda_kormaganman: s('Бундай тўйни ҳеч қаерда кўрмаганман.', "such|wedding|no|where (= nowhere)|I haven't seen", "I've never seen a wedding like this anywhere.", ["I haven't seen a wedding like this anywhere.", 'I have never seen such a wedding anywhere.']),
  uas_hali_ham_eslayman: s('Ҳали ҳам эслайман.', 'yet|even (= still)|I remember', 'I still remember.', ['I remember it still.', 'I still remember it.'], 'buvi'),
  uas_ismingizni_unutdim: s('Кечирасиз, исмингизни унутдим.', 'sorry|your name|I forgot', "Sorry, I've forgotten your name.", ['Sorry, I forgot your name.']),
  uas_osha_kunni_eslayman: s('Ўша кунни яхши эслайман.', 'that|day|well|I remember', 'I remember that day well.', ['I remember that day clearly.'], 'buvi'),

  // ---- A2 Unit 4
  uas_osh_pishira_olaman: s('Мен ош пишира оламан.', 'I|plov|cook|I can', 'I can cook plov.', ['I can make plov.', 'I am able to cook plov.']),
  uas_mashina_hayday_olasizmi: s('Машина ҳайдай оласизми?', 'car|drive|can you?', 'Can you drive a car?', ['Can you drive?']),
  uas_ha_hayday_olaman: s('Ҳа, ҳайдай оламан.', 'yes|drive|I can', 'Yes, I can drive.', ['Yes, I can.']),
  uas_suza_olmayman: s('Мен суза олмайман.', "I|swim|I can't", "I can't swim.", ['I cannot swim.']),
  uas_buni_qila_olmayman: s('Буни қила олмайман.', "this (it)|do|I can't", "I can't do this.", ['I cannot do this.', "I can't do it."]),
  uas_osh_pishirishni_orgating: s('Менга ош пиширишни ўргатинг.', 'to me|plov|cooking (it)|teach', 'Teach me how to cook plov.', ['Teach me to cook plov.', 'Please teach me how to make plov.']),
  uas_sizga_orgataman: s('Сизга ўргатаман.', "to you|I'll teach", "I'll teach you.", ['I will teach you.'], 'buvi'),
  uas_osh_pishirish_qiyinmi: s('Ош пишириш қийинми?', 'plov|cooking|is it hard?', 'Is cooking plov hard?', ['Is it difficult to cook plov?', 'Is making plov hard?']),
  uas_yoq_oson: s('Йўқ, осон!', "no|it's easy", "No, it's easy!", ['No, easy!', 'No, it is easy!'], 'buvi'),
  uas_tez_organasiz: s('Тез ўрганасиз.', "quickly|you'll learn", "You'll learn quickly.", ['You will learn fast.', "You'll learn fast."], 'buvi'),
  uas_raqs_tusha_olasizmi: s('Рақс туша оласизми?', 'dance|go down|can you?', 'Can you dance?', ['Do you know how to dance?'], 'dilnoza'),
  uas_raqs_tusha_olmayman: s('Йўқ, рақс туша олмайман.', "no|dance|go down|I can't", "No, I can't dance.", ['No, I cannot dance.']),
  uas_dilnoza_raqs_tushadi: s('Дилноза яхши рақс тушади.', 'Dilnoza|well|dance|goes down', 'Dilnoza dances well.', ['Dilnoza is a good dancer.']),
  uas_aziz_dutor_chala_oladi: s('Азиз дутор чала олади.', 'Aziz|dutar|play|can', 'Aziz can play the dutar.', ['Aziz plays the dutar.']),
  uas_qoshiq_kuylay_olasizmi: s('Ўзбекча қўшиқ куйлай оласизми?', 'Uzbek|song|sing|can you?', 'Can you sing an Uzbek song?', ['Can you sing a song in Uzbek?']),
  uas_kirsam_boladimi: s('Кирсам бўладими?', 'if I come in|is it okay?', 'May I come in?', ['Can I come in?']),
  uas_ha_boladi_keling: s('Ҳа, бўлади. Келинг!', "yes|it's fine|come in", 'Yes, of course. Come in!', ['Yes, fine. Come in!', 'Sure. Come in!'], 'buvi'),
  uas_afsus_kela_olmayman: s('Афсус, эртага кела олмайман.', "unfortunately|tomorrow|come|I can't", "Unfortunately, I can't come tomorrow.", ["I'm afraid I can't come tomorrow.", "Sorry, I can't come tomorrow."]),
  uas_bugun_bolmaydi: s('Бугун бўлмайди, бандман.', "today|won't work|I'm busy", "Today's no good, I'm busy.", ["Today won't work, I'm busy.", "Not today, I'm busy."]),
  uas_shanba_kela_olaman: s('Шанба куни кела оламан.', 'Saturday|on day|come|I can', 'I can come on Saturday.', ['On Saturday I can come.']),

  // ---- A2 Unit 5
  uas_isitmam_bor: s('Иситмам бор.', 'my fever|there is', 'I have a fever.', ['I have a temperature.', "I've got a fever."]),
  uas_tomogim_ogriyapti: s('Томоғим оғрияпти.', 'my throat|hurts', 'My throat hurts.', ['I have a sore throat.']),
  uas_kechadan_beri_yotalyapman: s('Кечадан бери йўталяпман.', "since yesterday|since|I'm coughing", "I've been coughing since yesterday.", ["I have been coughing since yesterday."]),
  uas_shamolladim_shekilli: s('Шамолладим, шекилли.', "I've caught a cold|it seems", "I think I've caught a cold.", ["I've caught a cold, I think.", 'It seems I caught a cold.']),
  uas_haroratim_baland: s('Ҳароратим баланд.', 'my temperature|high', 'My temperature is high.', ['I have a high temperature.']),
  uas_qayeringiz_ogriyapti: s('Қаерингиз оғрияпти?', 'where (on you)|hurts?', 'Where does it hurt?', ['What hurts?'], 'dilnoza'),
  uas_qachondan_beri_kasalsiz: s('Қачондан бери касалсиз?', 'since when|since (= for)|you are ill', 'How long have you been ill?', ['Since when have you been sick?', 'How long have you been sick?']),
  uas_ikki_kundan_beri: s('Икки кундан бери.', 'two|from days|since', 'For two days.', ['For two days now.', 'Since two days ago.']),
  uas_kuniga_uch_marta: s('Кунига уч марта ичинг.', 'a day|three|times|drink (take)', 'Take it three times a day.', ['Take it three times daily.']),
  uas_mana_retsept: s('Мана рецепт.', "here's|prescription", "Here's the prescription.", ['Here is the prescription.', 'Here is your prescription.']),
  uas_dam_olishingiz_kerak: s('Дам олишингиз керак.', 'rest|your taking|is needed', 'You need to rest.', ['You must rest.', 'You should rest.']),
  uas_vrachga_borganingiz_yaxshi: s('Врачга борганингиз яхши.', 'to the doctor|your going|good', "You'd better see a doctor.", ['You should go to the doctor.', 'It would be good to see a doctor.']),
  uas_yaxshisi_uyda_qoling: s('Яхшиси, уйда қолинг.', 'better|at home|stay', 'Better stay at home.', ["You'd better stay home.", 'It is better to stay at home.']),
  uas_asalli_choy_iching: s('Асалли чой ичинг.', 'honey (with)|tea|drink', 'Drink tea with honey.', ['Have some tea with honey.']),
  uas_kop_suv_ichishingiz_kerak: s('Кўп сув ичишингиз керак.', 'a lot|water|your drinking|is needed', 'You need to drink lots of water.', ['You must drink a lot of water.', 'You should drink plenty of water.']),
  uas_bugun_tashqariga_chiqmang: s('Бугун ташқарига чиқманг.', "today|outside|don't go out", "Don't go outside today.", ["Don't go out today."]),
  uas_sovuq_suv_ichmang: s('Совуқ сув ичманг.', "cold|water|don't drink", "Don't drink cold water.", ['Do not drink cold water.']),
  uas_tezroq_tuzalib: s('Тезроқ тузалиб кетинг!', 'faster|recovering|go', 'Get well soon!', ['Get better soon!', 'I hope you get well soon!']),
  uas_endi_yaxshiroqman: s('Раҳмат, энди яхшироқман.', "thanks|now|I'm better", "Thanks, I'm better now.", ["Thank you, I'm feeling better now.", 'Thanks, now I am better.']),
  uas_ozingizni_asrang: s('Ўзингизни асранг!', 'yourself|look after', 'Take care of yourself!', ['Take care!', 'Look after yourself!']),
  uas_xudoga_shukur_tuzaldim: s('Худога шукур, тузалдим.', "to God|thanks|I've got better", "Thank God, I've got better.", ["Thank God, I'm better.", 'Thank God, I recovered.']),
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

  st_uza2: {
    title: 'Big News', scene: 'st_uzu4',
    blurb: "Aziz phones John. The line is bad, but the news is good.",
    lines: [
      l('aziz', 'Алло, Жон! Яхшимисиз?', 'hello|John|how are you?', 'Hello, John! How are you?'),
      l('john', 'Алло, Азиз ака! Овозингиз эшитилмаяпти.', "hello|Aziz|(respect: brother)|your voice|isn't being heard", "Hello, Aziz! I can't hear you."),
      l('aziz', 'Ҳозир-чи? Эшитяпсизми?', 'and now?|do you hear?', 'How about now? Can you hear me?'),
      l('john', 'Ҳа, энди эшитяпман.', 'yes|now|I hear', 'Yes, now I can hear you.'),
      q('What was the problem at first?', ["John couldn't hear Aziz", 'Aziz was late', 'John had lost his phone']),
      l('aziz', 'Катта янгилик бор. Мен уйланяпман!', "big|news|there is|I|I'm getting married", "I've got big news. I'm getting married!"),
      l('john', 'Вой! Табриклайман! Келин ким?', 'wow|congratulations|bride|who?', "Wow! Congratulations! Who's the bride?"),
      l('aziz', 'Унинг исми Малика. У Андижондан.', 'her|her name|Malika|she|from Andijan', "Her name is Malika. She's from Andijan."),
      q('Where is Malika from?', ['Andijan', 'Osh', 'Samarkand']),
      l('aziz', 'Тўй кузда бўлади. Кела оласизми?', 'wedding|in autumn|will be|come|can you?', 'The wedding is in the autumn. Can you come?'),
      l('john', 'Албатта келаман! Ёрдам керак бўлса, айтинг.', "of course|I'll come|help|needed|if it is|tell (me)", "Of course I'll come! If you need help, just say."),
      l('aziz', 'Раҳмат, дўстим! Кейинроқ қўнғироқ қиламан.', "thanks|my friend|later|call|I'll make", "Thanks, my friend! I'll call you later."),
      q('What does Aziz ask John?', ['To come to the wedding', 'To lend him a car', 'To phone Malika']),
    ],
  },
  st_uza3: {
    title: "Buvi's Wedding", scene: 'st_uzhovli',
    blurb: "John has never been to an Uzbek wedding. Buvi remembers her own.",
    lines: [
      l('john', 'Буви, ўзбек тўйини ҳеч кўрмаганман.', "Granny|Uzbek|the wedding|ever|I haven't seen", "Granny, I've never seen an Uzbek wedding."),
      l('buvi', 'Вой, ҳали кўрмаганмисиз? Жуда чиройли бўлади!', "oh|yet|haven't you seen?|very|beautiful|it is", "Oh, you haven't seen one yet? They're so beautiful!"),
      l('buvi', 'Мен эллик йил олдин турмушга чиққанман.', 'I|fifty|year|ago|to married life|I went out', 'I got married fifty years ago.'),
      q('When did Buvi get married?', ['Fifty years ago', 'Last year', 'Five years ago']),
      l('john', 'Тўйингиз қаерда бўлган?', 'your wedding|where|was it?', 'Where was your wedding?'),
      l('buvi', 'Андижонда. Уч кун тўй бўлган!', 'in Andijan|three|day|wedding|there was', 'In Andijan. The wedding went on for three days!'),
      l('john', 'Уч кун? Ҳали ҳам эслайсизми?', 'three|day|yet|even (= still)|do you remember?', 'Three days? Do you still remember it?'),
      l('buvi', 'Ҳа, ўша кунни яхши эслайман. Ҳамма рақс тушди.', 'yes|that|day|well|I remember|everyone|dance|went down', 'Yes, I remember that day well. Everyone danced.'),
      q('How long did Buvi\'s wedding last?', ['Three days', 'One day', 'A week']),
      l('john', 'Мен ҳеч рақс тушмаганман!', "I|ever|dance|haven't gone down", "I've never danced!"),
      l('buvi', 'Ташвишланманг, болам. Ўргатамиз!', "don't worry|my child|we'll teach (you)", "Don't worry, dear. We'll teach you!"),
      q('What has John never done?', ['Danced', 'Eaten plov', 'Been to Osh']),
    ],
  },
  st_uza4: {
    title: 'Lessons for a Wedding', scene: 'st_uzhome',
    blurb: "John can make tea, and that's about it. His friends have a plan.",
    lines: [
      l('buvi', 'Жон, ош пишира оласизми?', 'John|plov|cook|can you?', 'John, can you cook plov?'),
      l('john', 'Йўқ, буви. Фақат чой дамлай оламан!', 'no|Granny|only|tea|brew|I can', 'No, Granny. I can only make tea!'),
      l('buvi', 'Ташвишланманг, ўргатаман. Осон!', "don't worry|I'll teach|it's easy", "Don't worry, I'll teach you. It's easy!"),
      q('What can John make?', ['Tea', 'Plov', 'Bread']),
      l('dilnoza', 'Мен рақс тушишни ўргатаман. Тўйда ҳамма рақс тушади!', "I|dance|dancing (it)|I'll teach|at the wedding|everyone|dance|goes down", "I'll teach you to dance. Everyone dances at a wedding!"),
      l('john', 'Лекин мен рақс туша олмайман!', "but|I|dance|go down|I can't", "But I can't dance!"),
      l('dilnoza', 'Ҳозир туша олмайсиз, лекин тез ўрганасиз!', "now|go down|you can't|but|quickly|you'll learn", "You can't yet, but you'll learn quickly!"),
      q('Who will teach John to dance?', ['Dilnoza', 'Buvi', 'Aziz']),
      l('aziz', 'Мен эса дутор чаламан!', "I|and as for (me)|dutar|I'll play", "And I'll play the dutar!"),
      l('buvi', 'Баракалла! Шанба куни ош пиширамиз. Кела оласизми?', "well done|Saturday|on day|plov|we'll cook|come|can you?", "Wonderful! We'll cook plov on Saturday. Can you come?"),
      l('john', 'Ҳа, кела оламан!', 'yes|come|I can', 'Yes, I can come!'),
      q('When will they cook plov?', ['On Saturday', 'On Sunday', 'Tonight']),
    ],
  },
  st_uza5: {
    title: 'Soup and Advice', scene: 'st_uzhome',
    blurb: "John is ill, and everyone has advice.",
    lines: [
      l('dilnoza', 'Жон, овозингиз ёмон. Касалмисиз?', 'John|your voice|bad|are you ill?', "John, you sound awful. Are you ill?"),
      l('john', 'Ҳа, шамолладим. Томоғим оғрияпти.', "yes|I've caught a cold|my throat|hurts", "Yes, I've caught a cold. My throat hurts."),
      l('dilnoza', 'Иситмангиз борми?', 'your fever|is there?', 'Do you have a fever?'),
      l('john', 'Ҳа, кечадан бери иситмам бор.', 'yes|since yesterday|since|my fever|there is', "Yes, I've had a fever since yesterday."),
      q("What's wrong with John?", ['A cold and a fever', 'A broken leg', 'A toothache']),
      l('dilnoza', 'Врачга борганингиз яхши. Дам олишингиз керак.', 'to the doctor|your going|good|rest|your taking|is needed', "You'd better see a doctor. You need to rest."),
      l('buvi', 'Мана, иссиқ шўрва олиб келдим.', 'here|hot|soup|taking|I came', "Here, I've brought you some hot soup."),
      l('buvi', 'Асалли чой ичинг, совуқ сув ичманг!', "honey (with)|tea|drink|cold|water|don't drink", "Drink tea with honey, and don't drink cold water!"),
      q('What did Buvi bring?', ['Hot soup', 'Medicine', 'Bread']),
      l('john', 'Раҳмат, буви! Сиз жуда меҳрибонсиз.', "thank you|Granny|you|very|you're kind", "Thank you, Granny! You're so kind."),
      l('buvi', 'Тезроқ тузалиб кетинг. Тўйга оз қолди!', 'faster|recovering|go|to the wedding|little|is left', "Get well soon. The wedding isn't far off!"),
      q('Why must John get better soon?', ['The wedding is coming', 'He has an exam', 'Buvi is going away']),
    ],
  },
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

  {
    id: 'uza2', level: 'A2', title: 'On the phone', si: 'Телефонда', color: '#2E6DA4', scene: 'uzosh',
    desc: 'Answer the phone, ask "can you…?", and pass on a message',
    guide: [
      { h: 'Answering the phone', p: 'People answer with Алло or Эшитаман (\"I\'m listening\"). Ким гапиряпти? = who\'s speaking?' },
      { h: 'Can you…? -а оласизми?', p: 'Verb stem + -а (-й after a vowel) + оласизми?: кела оласизми? (can you come?), айта оласизми? (can you tell me?), ёрдам бера оласизми? (can you help?).' },
      { h: 'Do it for me: -иб беринг', p: 'Add -иб (-б after a vowel) and беринг (\"give\"): ёзиб беринг = write it down for me, айтиб беринг = tell me. -иб қўйинг = do it and leave it done: айтиб қўйинг = pass it on.' },
      { h: 'If: -са', p: '-са means \"if\": бўлса (if it is), бўлсангиз (if you are). Мумкин бўлса = if possible. Вақтингиз бўлса = if you have time. There\'s more in Unit 28.' },
      { h: 'Getting married', p: 'A man says уйланяпман (I\'m getting married); a woman says турмушга чиқяпман. The answer is Табриклайман!' },
    ],
    phrases: ['uas_allo_eshitaman', 'uas_kim_gapiryapti', 'uas_ertaga_kela_olasizmi', 'uas_manzilni_yozib', 'uas_mumkin_bolsa'],
    path: [
      { type: 'lesson', id: 'uza2l1', title: 'Hello?', items: ['ua_allo', 'ua_eshitaman', 'ua_kim_gapiryapti', 'ua_ovoz', 'ua_eshitilmayapti'], sentences: ['uas_allo_eshitaman', 'uas_kim_gapiryapti', 'uas_azizning_dostiman', 'uas_ovozingiz_eshitilmayapti', 'uas_balandroq_gapiring'] },
      { type: 'lesson', id: 'uza2l2', title: 'Can you…?', items: ['ua_ayta_olasizmi', 'ua_kela_olasizmi', 'ua_yordam_bera_olasizmi', 'ua_hozir_emas', 'ua_keyinroq'], sentences: ['uas_ertaga_kela_olasizmi', 'uas_manzilni_ayta_olasizmi', 'uas_yordam_bera_olasizmi', 'uas_hozir_emas_keyinroq', 'uas_keyinroq_qongiroq'] },
      { type: 'chest', id: 'uza2c1' },
      { type: 'lesson', id: 'uza2l3', title: 'Do me a favour', items: ['ua_aytib_bering', 'ua_yozib_bering', 'ua_qayta', 'ua_xabar', 'ua_aytib_qoying'], sentences: ['uas_manzilni_yozib', 'uas_azizga_aytib_qoying', 'uas_unga_xabar_bering', 'uas_qayta_qongiroq_qiling', 'uas_yana_aytib_bering'] },
      { type: 'lesson', id: 'uza2l4', title: 'If you could…', items: ['ua_mumkin_bolsa', 'ua_vaqtingiz_bolsa', 'ua_bosh_bolsangiz', 'ua_yangilik', 'ua_uylanyapman'], sentences: ['uas_mumkin_bolsa', 'uas_vaqtingiz_bolsa', 'uas_bosh_bolsangiz', 'uas_katta_yangilik', 'uas_men_uylanyapman'] },
      { type: 'story', id: 'st_uza2' },
      { type: 'review', id: 'uza2r' },
    ],
  },
  {
    id: 'uza3', level: 'A2', title: 'Have you ever…?', si: 'Борганмисиз?', color: '#7D3C98', scene: 'uzhovli',
    desc: "Talk about what you've done, and what happened long ago",
    guide: [
      { h: 'Have you ever: -ган', p: 'Add -ган and a person ending for things you have done (or not) in your life: борганман (I\'ve been), еганман (I\'ve eaten), кўрганмисиз? (have you seen?). Not: -маган-: бормаганман.' },
      { h: '-ди or -ган?', p: '-ди tells what happened: Кеча келдим (I came yesterday). -ган talks about experience, or a past you know about but didn\'t see: Илгари бу ерда мактаб бўлган (there used to be a school here).' },
      { h: 'How often', p: 'бир марта (once), бир неча марта (several times), ҳеч қачон (never), ҳали (yet). Ҳеч ким = nobody, ҳеч қаерда = nowhere: they go with a negative verb.' },
      { h: 'Long ago', p: 'Ёшлигимда = when I was young. … йил олдин = … years ago: эллик йил олдин. Ўтган йил = last year.' },
      { h: 'Try it!', p: 'Татиб кўринг = taste it and see. -иб кўринг means \"try doing\": кийиб кўринг (try it on).' },
    ],
    phrases: ['uas_samarqandga_borganmisiz', 'uas_bir_marta_borganman', 'uas_hali_bormaganman', 'uas_sumalak_yeganmisiz', 'uas_ellik_yil_oldin'],
    path: [
      { type: 'lesson', id: 'uza3l1', title: "I've been there", items: ['ua_borganman', 'ua_borganmisiz', 'ua_bormaganman', 'ua_samarqand', 'ua_bir_necha_marta'], sentences: ['uas_samarqandga_borganmisiz', 'uas_bir_marta_borganman', 'uas_hali_bormaganman', 'uas_toshkentga_bir_necha', 'uas_hech_qachon_andijonga'] },
      { type: 'lesson', id: 'uza3l2', title: 'Have you tried it?', items: ['ua_yeganman', 'ua_korganmisiz', 'ua_eshitganman', 'ua_tatib_koring', 'ua_qiziq'], sentences: ['uas_sumalak_yeganmisiz', 'uas_ha_yeganman', 'uas_ozbek_toyini_korganmisiz', 'uas_bu_qoshiqni_eshitganman', 'uas_mana_tatib_koring', 'uas_juda_qiziq'] },
      { type: 'chest', id: 'uza3c1' },
      { type: 'lesson', id: 'uza3l3', title: 'Long ago', items: ['ua_otgan_yil', 'ua_ilgari', 'ua_yoshligimda', 'ua_turmushga_chiqqanman', 'ua_oldin'], sentences: ['uas_otgan_yil_oshda', 'uas_ilgari_maktab', 'uas_yoshligimda_kop', 'uas_ellik_yil_oldin', 'uas_erim_bilan_andijonda'] },
      { type: 'lesson', id: 'uza3l4', title: 'Never, still', items: ['ua_hech_kim', 'ua_hech_qayerda', 'ua_hali_ham', 'ua_eslayman', 'ua_unutdim'], sentences: ['uas_hech_kim_aytmagan', 'uas_hech_qayerda_kormaganman', 'uas_hali_ham_eslayman', 'uas_ismingizni_unutdim', 'uas_osha_kunni_eslayman'] },
      { type: 'story', id: 'st_uza3' },
      { type: 'review', id: 'uza3r' },
    ],
  },
  {
    id: 'uza4', level: 'A2', title: "I can, I can't", si: 'Қила оламан', color: '#D35400', scene: 'uzchoyxona',
    desc: 'Say what you can do, ask for lessons, and turn things down politely',
    guide: [
      { h: 'Can: -а олмоқ', p: 'Verb stem + -а (-й after a vowel) + оламан: пишира оламан (I can cook), ҳайдай оламан (I can drive), ўқий оламан (I can read).' },
      { h: "Can't", p: 'Put -ма- in the second verb: пишира олмайман (I can\'t cook), кела олмайман (I can\'t come). Ask with -ми: суза оласизми?' },
      { h: 'May I?', p: 'For permission people often say -сам бўладими?: Кирсам бўладими? (May I come in?) Ҳа, бўлади = yes, fine. Бўлмайди = no, that won\'t work.' },
      { h: 'Dancing', p: 'You \"go down\" to dance: рақс тушмоқ. Dancing is a big part of every wedding, and guests are pulled onto the floor. Instruments are \"struck\": дутор чалмоқ.' },
      { h: 'Softening a no', p: 'Афсус (unfortunately) softens a no: Афсус, эртага кела олмайман. Then offer another time: Шанба куни кела оламан.' },
    ],
    phrases: ['uas_osh_pishira_olaman', 'uas_mashina_hayday_olasizmi', 'uas_raqs_tusha_olmayman', 'uas_kirsam_boladimi', 'uas_afsus_kela_olmayman'],
    path: [
      { type: 'lesson', id: 'uza4l1', title: 'Skills', items: ['ua_pishira_olaman', 'ua_mashina', 'ua_hayday_olaman', 'ua_suza_olaman', 'ua_qila_olmayman'], sentences: ['uas_osh_pishira_olaman', 'uas_mashina_hayday_olasizmi', 'uas_ha_hayday_olaman', 'uas_suza_olmayman', 'uas_buni_qila_olmayman'] },
      { type: 'lesson', id: 'uza4l2', title: 'Teach me', items: ['ua_organaman', 'ua_orgataman', 'ua_orgating', 'ua_qiyin', 'ua_oson', 'ua_tez'], sentences: ['uas_osh_pishirishni_orgating', 'uas_sizga_orgataman', 'uas_osh_pishirish_qiyinmi', 'uas_yoq_oson', 'uas_tez_organasiz'] },
      { type: 'chest', id: 'uza4c1' },
      { type: 'lesson', id: 'uza4l3', title: 'Music and dancing', items: ['ua_raqs', 'ua_raqs_tushaman', 'ua_kuylay_olasizmi', 'ua_chala_olaman', 'ua_dutor'], sentences: ['uas_raqs_tusha_olasizmi', 'uas_raqs_tusha_olmayman', 'uas_dilnoza_raqs_tushadi', 'uas_aziz_dutor_chala_oladi', 'uas_qoshiq_kuylay_olasizmi'] },
      { type: 'lesson', id: 'uza4l4', title: 'May I? I can\'t', items: ['ua_kirsam_boladimi', 'ua_boladi', 'ua_bolmaydi', 'ua_kela_olmayman', 'ua_afsus'], sentences: ['uas_kirsam_boladimi', 'uas_ha_boladi_keling', 'uas_afsus_kela_olmayman', 'uas_bugun_bolmaydi', 'uas_shanba_kela_olaman'] },
      { type: 'story', id: 'st_uza4' },
      { type: 'review', id: 'uza4r' },
    ],
  },
  {
    id: 'uza5', level: 'A2', title: "At the doctor's", si: 'Врачда', color: '#1F8A70', scene: 'uzhealth',
    desc: 'Say what hurts and since when, and understand advice',
    guide: [
      { h: 'Saying what hurts', p: '… оғрияпти with \"my\": бошим (my head), томоғим (my throat: томоқ becomes томоғ- before a vowel), қорним (my stomach: the и drops). Иситмам бор = I have a fever.' },
      { h: 'Since when: -дан бери', p: 'Кечадан бери (since yesterday), икки кундан бери (for two days). Ask: Қачондан бери?' },
      { h: 'Advice', p: '-ганингиз яхши = you\'d better: врачга борганингиз яхши. -ишингиз керак = you need to: дам олишингиз керак. Яхшиси … = better …' },
      { h: "Don't", p: 'The polite \"don\'t\" is -манг: ичманг (don\'t drink), чиқманг (don\'t go out). You already know ташвишланманг.' },
      { h: 'Get well', p: 'Тезроқ тузалиб кетинг! = get well soon. Ўзингизни асранг = take care of yourself. Friends bring hot soup and tea with honey.' },
    ],
    phrases: ['uas_tomogim_ogriyapti', 'uas_kechadan_beri_yotalyapman', 'uas_dam_olishingiz_kerak', 'uas_vrachga_borganingiz_yaxshi', 'uas_tezroq_tuzalib'],
    path: [
      { type: 'lesson', id: 'uza5l1', title: 'How you feel', items: ['ua_isitma', 'ua_yotal', 'ua_tomoq', 'ua_shamolladim', 'ua_shekilli'], sentences: ['uas_isitmam_bor', 'uas_tomogim_ogriyapti', 'uas_kechadan_beri_yotalyapman', 'uas_shamolladim_shekilli', 'uas_haroratim_baland'] },
      { type: 'lesson', id: 'uza5l2', title: 'The doctor asks', items: ['ua_qayeringiz_ogriyapti', 'ua_qachondan_beri', 'ua_retsept', 'ua_kuniga'], sentences: ['uas_qayeringiz_ogriyapti', 'uas_qachondan_beri_kasalsiz', 'uas_ikki_kundan_beri', 'uas_kuniga_uch_marta', 'uas_mana_retsept'] },
      { type: 'chest', id: 'uza5c1' },
      { type: 'lesson', id: 'uza5l3', title: 'Good advice', items: ['ua_dam_olishingiz_kerak', 'ua_yaxshisi', 'ua_borganingiz_yaxshi', 'ua_asal', 'ua_limon'], sentences: ['uas_dam_olishingiz_kerak', 'uas_vrachga_borganingiz_yaxshi', 'uas_yaxshisi_uyda_qoling', 'uas_asalli_choy_iching', 'uas_kop_suv_ichishingiz_kerak'] },
      { type: 'lesson', id: 'uza5l4', title: 'Get well soon', items: ['ua_chiqmang', 'ua_tuzalib_keting', 'ua_tuzaldim', 'ua_ozingizni_asrang', 'ua_yaxshiroq'], sentences: ['uas_bugun_tashqariga_chiqmang', 'uas_sovuq_suv_ichmang', 'uas_tezroq_tuzalib', 'uas_endi_yaxshiroqman', 'uas_ozingizni_asrang', 'uas_xudoga_shukur_tuzaldim'] },
      { type: 'story', id: 'st_uza5' },
      { type: 'review', id: 'uza5r' },
    ],
  },
];

// Conversations for these units are in data/uz-talk.js, with the rest. Nothing is announced after A2 yet.
export const COMING = [];
