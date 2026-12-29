// Katha — Uzbek A1 playable stories, one per A1 unit (pl_uzu*). You play John: pick or build his reply, choices
// change what happens, and each story has at least two endings (js/story.js runPlay).
//
// They join the path just after each unit's listen-and-answer story (store.js unitPath, via A1_PLAY). They were
// added after many learners had finished A1, so — like the conversations — each one counts as passed once its unit
// review is done: nobody is sent back, and finished units show it as optional and replayable.
//
// Most lines are the unit's own course sentences (L/R read them from data/uz.js), so A1 learners only meet words
// they've been taught, and the connecting lines are kept short and simple.
import { SENT } from './uz.js';

const l = (sp, si, g, en) => ({ sp, si, g: g.split('|'), en });
const say = (si, g, en, go) => ({ si, g: g.split('|'), en, ...(go ? { go } : {}) });
const fromSent = (id) => { const x = SENT['uzs_' + id]; if (!x) throw new Error('A1 story uses a missing sentence: ' + id); return x; };
const L = (sp, id) => { const x = fromSent(id); return { sp, si: x.si, g: x.g, en: x.en }; };
const R = (id, go) => { const x = fromSent(id); return { si: x.si, g: x.g, en: x.en, ...(go ? { go } : {}) }; };
const huh = { si: 'Тушунмадим.', g: ["I didn't understand"], en: "Sorry, I didn't understand." };

// Also give each story plain `lines` (the first path through it), for everything that reads a story's lines.
function playStory(st) {
  st = { ...st, play: { you: 'john', huh, ...st.play } };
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

export const STORIES = {
  pl_uzu1: playStory({
    title: 'Good Morning, Aziz', scene: 'st_uzu1',
    blurb: "Aziz says hello in the mahalla. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        tea: { title: 'Morning tea', en: 'You said hello properly, and Aziz poured you a tea.' },
        bye: { title: 'See you later', en: 'A quick hello, and Aziz went on his way.' },
      },
      nodes: {
        a: { lines: [L('aziz', 'assalomu')], say: [R('vaalaykum', 'b1'), R('salom_yaxshimisiz', 'b2')], wrong: [R('xayrli_tun'), R('arzimaydi')] },
        b1: { lines: [L('aziz', 'salom_yaxshimisiz')], ask: 'Build your answer', build: R('men_yaxshiman', 'c'), extra: ['тун', 'катта'] },
        b2: { lines: [L('aziz', 'juda_yaxshi'), l('aziz', 'Сиз-чи?', 'and you?', 'And you?')], ask: 'Build your answer', build: R('yaxshi_rahmat', 'c'), extra: ['тун', 'хайр'] },
        c: { lines: [l('aziz', 'Чой?', 'tea?', 'Tea?')], say: [R('ha_iltimos', 'e1'), R('yoq_rahmat', 'e2')], wrong: [R('xayrli_tun'), R('assalomu')] },
        e1: { lines: [l('aziz', 'Мана, чой.', 'here is|tea', 'Here you are, tea.')], end: 'tea' },
        e2: { lines: [L('aziz', 'mayli_hechqisi'), L('aziz', 'xayr_korishguncha')], end: 'bye' },
      },
    },
  }),
  pl_uzu2: playStory({
    title: 'Meeting Dilnoza', scene: 'st_uzu2',
    blurb: "Dilnoza wants to know who you are. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        little: { title: 'A little Uzbek', en: 'You told Dilnoza you speak a little Uzbek, and she was pleased.' },
        slowly: { title: 'More slowly, please', en: 'You asked Dilnoza to slow down, and she did.' },
      },
      nodes: {
        a: { lines: [L('dilnoza', 'ismingiz_nima')], say: [say('Исмим Жон.', 'my name|John', 'My name is John.', 'b')], wrong: [R('ha_ozgina'), R('xayrli_tun')] },
        b: { lines: [L('dilnoza', 'mening_ismim'), L('dilnoza', 'qayerdansiz')], ask: 'Build your answer', build: R('amerikadanman', 'c'), extra: ['Андижонданман', 'ҳа'] },
        c: { lines: [L('dilnoza', 'ozbekcha_gapirasizmi')], say: [R('ha_ozgina', 'e1'), R('sekinroq', 'e2')], wrong: [R('amerikadanman'), R('yaxshi_rahmat')] },
        e1: { lines: [l('dilnoza', 'Баракалла!', 'well done', 'Well done!'), L('dilnoza', 'tanishganimdan')], end: 'little' },
        e2: { lines: [l('dilnoza', 'Кечирасиз.', 'sorry', 'Sorry.'), L('dilnoza', 'tanishganimdan')], end: 'slowly' },
      },
    },
  }),
  pl_uzu3: playStory({
    title: 'Ordering at the Tea House', scene: 'st_uzu3',
    blurb: "Dilnoza takes you to the tea house. Order for yourself. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        plain: { title: 'Tea, no sugar', en: 'You ordered your tea just how you like it: no sugar.' },
        sweet: { title: 'Tea and sugar', en: 'Tea with sugar, ordered in Uzbek.' },
        coffee: { title: 'Coffee with milk', en: 'You ordered coffee with milk, and thanked Dilnoza.' },
      },
      nodes: {
        a: { lines: [L('dilnoza', 'ovqatlandingizmi')], say: [R('ha_ovqatlandim', 'b1'), R('hali_emas', 'b2')], wrong: [R('ismim_aziz'), R('amerikadanman')] },
        b1: { lines: [l('dilnoza', 'Яхши. Чой-чи?', 'good|and tea?', 'Good. Tea, then?')], go: 'c' },
        b2: { lines: [l('dilnoza', 'Ош бор. Жуда мазали!', 'plov|there is|very|tasty', "There's plov. It's very tasty!")], go: 'c' },
        c: { lines: [l('dilnoza', 'Нима хоҳлайсиз?', 'what|do you want?', 'What would you like?')], say: [R('menga_bir_choy', 'd1'), R('sutli_kofe', 'd2')], wrong: [R('juda_yaxshi'), R('ismingiz_nima')] },
        d1: { lines: [l('dilnoza', 'Шакар-чи?', 'and sugar?', 'Sugar?')], say: [R('shakarsiz_iltimos', 'e1'), R('ha_iltimos', 'e2')], wrong: [R('achchiqmi'), R('xayrli_tun')] },
        d2: { lines: [l('dilnoza', 'Мана, сутли кофе.', 'here|with milk|coffee', 'Here you are, coffee with milk.')], ask: 'Build your answer', build: R('katta_rahmat', 'e3'), extra: ['шакар', 'нон'] },
        e1: { lines: [l('dilnoza', 'Мана, шакарсиз чой.', 'here|without sugar|tea', 'Here you are, tea with no sugar.')], end: 'plain' },
        e2: { lines: [l('dilnoza', 'Мана, чой ва шакар.', 'here|tea|and|sugar', 'Here you are, tea and sugar.')], end: 'sweet' },
        e3: { lines: [L('dilnoza', 'arzimaydi')], end: 'coffee' },
      },
    },
  }),
  pl_uzu4: playStory({
    title: 'Melons in Andijan', scene: 'st_uzu4',
    blurb: "At the Andijan bazaar with Dilnoza. Ask the price, then buy. You're John.",
    play: {
      start: 'a', depth: 4,
      endings: {
        fruit: { title: 'Melons and pomegranates', en: 'Two melons and three pomegranates from the Andijan bazaar.' },
        melons: { title: 'Two melons', en: 'Two melons from the Andijan bazaar, for twenty thousand som.' },
      },
      nodes: {
        a: { lines: [l('dilnoza', 'Андижон бозорида қовун бор!', 'at the Andijan|bazaar|melon|there is', "There are melons at the Andijan bazaar!")], say: [R('bu_qancha', 'b1'), R('anavi_qancha', 'b2')], wrong: [R('ovqatlandingizmi'), R('salom_yaxshimisiz')] },
        b1: { lines: [L('dilnoza', 'ellik_ming')], say: [R('juda_qimmat', 'b3'), R('arzonroq', 'b3')], wrong: [R('bir_ikki_uch'), R('shakarsiz_iltimos')] },
        b2: { lines: [L('dilnoza', 'on_ming'), l('dilnoza', 'Арзон!', 'cheap', "That's cheap!")], go: 'c' },
        b3: { lines: [l('dilnoza', 'Майли, ўн минг сўм.', 'okay|ten|thousand|som', 'Okay, ten thousand som.')], go: 'c' },
        c: { lines: [l('dilnoza', 'Нечта оласиз?', 'how many|will you buy?', 'How many will you get?')], ask: 'Build your answer', build: R('ikkita_qovun', 'd'), extra: ['учта', 'анор'] },
        d: { lines: [l('dilnoza', 'Йигирма минг сўм. Анор ҳам оласизми?', 'twenty|thousand|som|pomegranate|also|will you buy?', 'Twenty thousand som. Pomegranates too?')], say: [R('uchta_anor', 'e1'), R('yoq_rahmat', 'e2')], wrong: [R('ismim_aziz'), R('hisobni_bering')] },
        e1: { lines: [l('dilnoza', 'Мана, учта анор ва иккита қовун!', 'here|three|pomegranates|and|two|melons', 'Here: three pomegranates and two melons!')], end: 'fruit' },
        e2: { lines: [l('dilnoza', 'Майли. Мана, иккита қовун.', 'okay|here|two|melons', 'All right. Here are two melons.')], end: 'melons' },
      },
    },
  }),
  pl_uzu5: playStory({
    title: 'Photos at Dilnoza\'s', scene: 'st_uzhome',
    blurb: "Dilnoza shows you her family photos, and asks about yours. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        mother: { title: 'Your mother', en: 'You showed Dilnoza a photo of your mother.' },
        father: { title: 'Your father', en: 'You showed Dilnoza a photo of your father.' },
      },
      nodes: {
        a: { lines: [L('dilnoza', 'oilam_katta')], say: [R('bu_kim', 'b')], wrong: [R('juda_qimmat'), R('bu_qancha')] },
        b: { lines: [L('dilnoza', 'u_akam'), L('dilnoza', 'akam_toshkentda')], ask: 'Ask how old he is. Build it', build: say('Акангиз неча ёшда?', 'your older brother|how many|at age', 'How old is your older brother?', 'c'), extra: ['ким', 'ерда'] },
        c: { lines: [l('dilnoza', 'Ўттиз ёшда. Бу ким?', 'thirty|at age|this|who?', "He's thirty. And who's this?")], say: [R('bu_onam', 'd1'), R('bu_otam', 'd2')], wrong: [R('uchta_anor'), R('ellik_ming')] },
        d1: { lines: [l('dilnoza', 'Онангиз жуда чиройли!', 'your mother|very|beautiful', 'Your mother is very beautiful!')], end: 'mother' },
        d2: { lines: [l('dilnoza', 'Отангиз Америкада яшайдими?', 'your father|in America|does he live?', 'Does your father live in America?')], end: 'father' },
      },
    },
  }),
  pl_uzu6: playStory({
    title: 'Which Way?', scene: 'st_uzroad',
    blurb: "Aziz is driving, and you're giving directions. You're John.",
    play: {
      start: 'a', depth: 4,
      endings: {
        there: { title: 'Right to the door', en: 'You directed Aziz all the way there.' },
        detour: { title: 'A wrong turn', en: 'A wrong turn, a laugh, and Aziz found the way.' },
      },
      nodes: {
        a: { lines: [L('aziz', 'davay_ketdik'), l('aziz', 'Қаерга?', 'where to?', 'Where to?')], say: [say('Жамоатга, илтимос.', 'to church|please', 'To the church, please.', 'b1'), say('Бозорга, илтимос.', 'to the bazaar|please', 'To the bazaar, please.', 'b2')], wrong: [R('bu_onam'), R('juda_mazali')] },
        b1: { lines: [l('aziz', 'Яхши. Жамоат узоқми?', 'good|church|is it far?', 'Okay. Is the church far?')], go: 'c' },
        b2: { lines: [l('aziz', 'Яхши. Бозор узоқми?', 'good|bazaar|is it far?', 'Okay. Is the bazaar far?')], go: 'c' },
        c: { lines: [l('aziz', 'Ўнггами, чапгами?', 'to the right?|to the left?', 'Right or left?')], say: [R('ongga_buriling', 'd1'), R('chapga_buriling', 'd2')], wrong: [R('bu_kim'), R('menga_bir_choy')] },
        d1: { lines: [l('aziz', 'Мана. Шу ерми?', 'here|this|is it the place?', 'Here we are. Is it here?')], ask: 'Build your answer', build: R('shu_yerda_toxtang', 'e1'), extra: ['у', 'чапга'] },
        d2: { lines: [l('aziz', 'Йўқ, бу ерда эмас!', 'no|this|place|not', "No, it isn't here!")], say: [R('mayli_hechqisi', 'e2')], wrong: [R('ikkita_qovun'), R('oilam_katta')] },
        e1: { lines: [l('aziz', 'Яхши! Хайр, Жон!', 'good|bye|John', 'Great! Bye, John!')], end: 'there' },
        e2: { lines: [L('aziz', 'ongga_buriling'), L('aziz', 'shu_yerda')], end: 'detour' },
      },
    },
  }),
  pl_uzu7: playStory({
    title: 'A Normal Day', scene: 'st_uzu1',
    blurb: "Aziz drops by and asks what you're up to. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        plov: { title: 'Plov at church', en: "You're going to church today, and there'll be plov." },
        bread: { title: 'Bread and tea', en: "You're going to church today; no meat for you, so bread and tea." },
      },
      nodes: {
        a: { lines: [L('aziz', 'nima_qilyapsiz')], say: [R('kitob_oqiyapman', 'b1'), R('ozbek_tili', 'b2')], wrong: [R('ongga_buriling'), R('uchta_anor')] },
        b1: { lines: [l('aziz', 'Яхши!', 'good', 'Good!')], go: 'c' },
        b2: { lines: [l('aziz', 'Баракалла!', 'well done', 'Well done!')], go: 'c' },
        c: { lines: [l('aziz', 'Бугун жамоатга келасизми?', 'today|to church|are you coming?', 'Are you coming to church today?')], ask: 'Build your answer', build: R('ha_bugun_kelaman', 'd'), extra: ['ҳозир', 'чой'] },
        d: { lines: [L('aziz', 'nima_yeysiz')], say: [say('Ош ейман.', "plov|I'll eat", "I'll have plov.", 'e1'), R('gosht_yemayman', 'e2')], wrong: [R('bu_kim'), R('ongga_buriling')] },
        e1: { lines: [l('aziz', 'Яхши, ош бор!', 'good|plov|there is', "Good, there's plov!")], end: 'plov' },
        e2: { lines: [l('aziz', 'Майли, нон ва чой бор.', 'okay|bread|and|tea|there is', "Okay, there's bread and tea.")], end: 'bread' },
      },
    },
  }),
  pl_uzu8: playStory({
    title: 'Snow on Sunday', scene: 'st_uzsnow',
    blurb: "Dilnoza calls on a cold Sunday morning. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        church: { title: 'Church in the snow', en: "You're meeting Dilnoza at church at ten, snow or no snow." },
        home: { title: 'A day at home', en: "You're staying in on a snowy Sunday." },
      },
      nodes: {
        a: { lines: [l('dilnoza', 'Жон, бугун якшанба!', 'John|today|Sunday', "John, it's Sunday!")], say: [R('soat_necha', 'b1'), R('havo_qanday', 'b2')], wrong: [R('ikkita_qovun'), R('bu_otam')] },
        b1: { lines: [l('dilnoza', 'Соат саккиз.', 'clock|eight', "It's eight o'clock.")], go: 'c' },
        b2: { lines: [L('dilnoza', 'qor_yogyapti'), L('dilnoza', 'ertalab_sovuq')], go: 'c' },
        c: { lines: [l('dilnoza', 'Жамоатга борасизми?', 'to church|will you go?', 'Are you going to church?')], say: [R('yakshanba_jamoat', 'd1'), say('Йўқ, бугун уйдаман.', "no|today|I'm at home", "No, I'm staying home today.", 'd2')], wrong: [R('nima_yeysiz'), R('bu_qancha')] },
        d1: { lines: [l('dilnoza', 'Зўр! Соат ўнда кўришамиз.', "great|clock|at ten|we'll see each other", "Great! See you at ten.")], end: 'church' },
        d2: { lines: [l('dilnoza', 'Майли. Ҳаво жуда совуқ!', 'okay|weather|very|cold', "Okay. It's very cold!")], end: 'home' },
      },
    },
  }),
  pl_uzu9: playStory({
    title: 'After Church', scene: 'st_u8',
    blurb: "Dilnoza finds you after the service. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        bless: { title: 'God bless you', en: 'You prayed with Dilnoza for her mother, and blessed her.' },
        with: { title: 'God be with you', en: 'You prayed with Dilnoza for her mother before she went home.' },
      },
      nodes: {
        a: { lines: [L('dilnoza', 'sizga_yoqdimi')], say: [R('juda_yoqdi', 'b1'), R('xudo_yaxshi', 'b2')], wrong: [R('soat_necha'), R('bu_qancha')] },
        b1: { lines: [L('dilnoza', 'xudoga_shukur')], go: 'c' },
        b2: { lines: [l('dilnoza', 'Ҳа, Худо яхши!', 'yes|God|good', 'Yes, God is good!')], go: 'c' },
        c: { lines: [l('dilnoza', 'Онам учун ибодат қилинг, илтимос.', 'my mother|for|prayer|do|please', 'Please pray for my mother.')], ask: 'Build your answer', build: R('ibodat_qilaylik', 'd'), extra: ['қўшиқ', 'ҳозир'] },
        d: { lines: [L('dilnoza', 'iso_nomida')], say: [R('barakalasin', 'e1'), R('xudo_yor', 'e2')], wrong: [R('bu_otam'), R('ikkita_qovun')] },
        e1: { lines: [l('dilnoza', 'Раҳмат! Сизни ҳам.', 'thanks|you|too', 'Thank you! You too.')], end: 'bless' },
        e2: { lines: [l('dilnoza', 'Раҳмат. Сизга ҳам!', 'thanks|to you|too', 'Thank you. And with you!')], end: 'with' },
      },
    },
  }),
  pl_uzu10: playStory({
    title: 'Aziz Is Sick', scene: 'st_uzhome',
    blurb: "Aziz isn't well. See what he needs. You're John.",
    play: {
      start: 'a', depth: 4,
      endings: {
        pharmacy: { title: 'To the pharmacy', en: "You went to the pharmacy for Aziz's medicine." },
        rest: { title: 'Rest, Aziz', en: 'You left Aziz to rest, and promised to come again.' },
      },
      nodes: {
        a: { lines: [L('aziz', 'kasalman')], say: [R('mazangiz_qalay', 'b1'), say('Врач керакми?', 'doctor|is it needed?', 'Do you need a doctor?', 'b2')], wrong: [R('xudo_yaxshi'), R('soat_necha')] },
        b1: { lines: [L('aziz', 'boshim_ogriyapti')], go: 'c' },
        b2: { lines: [l('aziz', 'Йўқ, менга дори керак.', 'no|to me|medicine|is needed', 'No, I need medicine.')], go: 'c' },
        c: { lines: [l('aziz', 'Аптека узоқ эмас.', 'pharmacy|far|not', "The pharmacy isn't far.")], ask: 'Build your question', build: R('dorixona_qayerda', 'd'), extra: ['врач', 'ҳозир'] },
        d: { lines: [L('aziz', 'ongga_buriling'), l('aziz', 'Раҳмат, Жон!', 'thanks|John', 'Thank you, John!')], say: [R('hozir_boraman', 'e1'), R('yana_korishga', 'e2')], wrong: [R('juda_mazali'), R('bu_onam')] },
        e1: { lines: [l('aziz', 'Катта раҳмат!', 'big|thanks', 'Thank you so much!')], end: 'pharmacy' },
        e2: { lines: [L('aziz', 'xayr_korishguncha')], end: 'rest' },
      },
    },
  }),
  pl_uzu12: playStory({
    title: 'Dinner with Buvi', scene: 'st_uzhovli',
    blurb: "Aziz invites you home, and Buvi has cooked. You're John.",
    play: {
      start: 'a', depth: 4,
      endings: {
        tea: { title: 'Another bowl of tea', en: 'You asked for another bowl of tea, and Buvi was delighted.' },
        full: { title: 'Full up', en: "You ate all you could, and Buvi finally let you stop." },
      },
      nodes: {
        a: { lines: [L('aziz', 'keling_keling')], say: [R('oyoq_kiyimni_yechaymi', 'b1'), R('uyingiz_chiroyli', 'b2')], wrong: [R('kasalman'), R('jamoatgacha')] },
        b1: { lines: [l('aziz', 'Ҳа, илтимос.', 'yes|please', 'Yes, please.')], go: 'c' },
        b2: { lines: [l('aziz', 'Раҳмат!', 'thanks', 'Thank you!'), L('aziz', 'marhamat_otiring')], go: 'c' },
        c: { lines: [L('buvi', 'dastarxonga_marhamat'), L('buvi', 'oling_oling')], say: [R('juda_mazali', 'd1'), R('rahmat_toydim', 'd2')], wrong: [R('derazani_yoping'), R('svet_ochdi')] },
        d1: { lines: [l('buvi', 'Яна чой?', 'more|tea?', 'More tea?')], ask: 'Build your answer', build: R('yana_bir_piyola', 'e1'), extra: ['нон', 'ёпинг'] },
        d2: { lines: [l('buvi', 'Яна бир оз олинг!', 'more|one|little|take', 'Have a little more!')], say: [R('boldi_rahmat', 'e2')], wrong: [R('eshikni_oching'), R('bu_xonam')] },
        e1: { lines: [l('buvi', 'Мана, болам.', 'here|my child', 'Here you are, dear.')], end: 'tea' },
        e2: { lines: [l('buvi', 'Майли, болам.', 'okay|my child', 'All right, dear.')], end: 'full' },
      },
    },
  }),
  pl_uzu13: playStory({
    title: 'A Doppi at Jayma', scene: 'st_uzu4',
    blurb: "Dilnoza helps you choose a doppi at Jayma Bazaar in Osh. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        gift: { title: 'A gift from Dilnoza', en: 'Card wasn\'t possible, so Dilnoza bought you the doppi.' },
        bought: { title: 'Your new doppi', en: 'You found a doppi that fits, and bought it.' },
      },
      nodes: {
        a: { lines: [l('dilnoza', 'Мана, дўппилар! Қизил ёки кўк?', 'here|doppis|red|or|blue?', 'Look, doppis! Red or blue?')], say: [R('qizilini_bering', 'b1'), say('Кўкини беринг.', 'the blue one|give', 'Give me the blue one.', 'b2')], wrong: [R('rahmat_toydim'), R('keling_keling')] },
        b1: { lines: [l('dilnoza', 'Чиройли!', 'beautiful', 'Lovely!')], go: 'c' },
        b2: { lines: [l('dilnoza', 'Кўки ҳам чиройли.', 'the blue one|also|beautiful', 'The blue one is lovely too.')], go: 'c' },
        c: { lines: [l('dilnoza', 'Кийиб кўринг!', 'putting on|try', 'Try it on!')], say: [R('bu_menga_katta', 'd'), R('shuni_olaman', 'e2')], wrong: [R('osmon_kok'), R('oshxona_qayerda')] },
        d: { lines: [l('dilnoza', 'Мана, кичикроғи.', 'here|the smaller one', "Here's a smaller one.")], ask: 'Ask how you can pay. Build it', build: R('karta_bilan', 'e1'), extra: ['катта', 'кўк'] },
        e1: { lines: [l('dilnoza', 'Йўқ. Мен тўлайман!', "no|I|I'll pay", "No. I'll pay!")], end: 'gift' },
        e2: { lines: [l('dilnoza', 'Зўр! Жуда чиройли.', 'great|very|beautiful', 'Great! It looks lovely.')], end: 'bought' },
      },
    },
  }),
  pl_uzu14: playStory({
    title: 'Lost in Osh', scene: 'st_uzosh',
    blurb: "You need to change money in Osh, and you meet Aziz. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        closed: { title: 'Closed on Sunday', en: "The exchange in Osh is closed today. You'll go back tomorrow." },
        changed: { title: 'Dollars changed', en: 'Aziz showed you the exchange in Osh, and you changed your dollars.' },
      },
      nodes: {
        a: { lines: [l('aziz', 'Салом, Жон! Яхшимисиз?', 'hello|John|are you well?', 'Hello, John! How are you?')], say: [R('kechirasiz_adashdim', 'b1'), R('obmennik_qayerda', 'b2')], wrong: [R('qizilini_bering'), R('rahmat_toydim')] },
        b1: { lines: [l('aziz', 'Ҳечқиси йўқ. Қаерга борасиз?', 'nothing of it|there isn\'t|where|are you going?', 'No problem. Where are you going?')], ask: 'Build your answer', build: say('Обменникка бораман.', "to the money exchange|I'm going", "I'm going to the money exchange.", 'c'), extra: ['бозор', 'ёпиқ'] },
        b2: { lines: [L('aziz', 'yuring_korsataman')], go: 'c' },
        c: { lines: [l('aziz', 'Ўшда кўп банк бор. Мана обменник.', "in Osh|many|bank|there are|here's|money exchange", "There are lots of banks in Osh. Here's the exchange.")], say: [R('bank_ochiqmi', 'd1'), R('yuz_dollar', 'd2')], wrong: [R('osmon_kok'), R('marhamat_otiring')] },
        d1: { lines: [L('aziz', 'bugun_yopiq'), l('aziz', 'Бугун якшанба.', 'today|Sunday', "It's Sunday today.")], end: 'closed' },
        d2: { lines: [l('aziz', 'Яхши. Обменник очиқ.', 'good|money exchange|open', "Good. The exchange is open.")], end: 'changed' },
      },
    },
  }),
  pl_uzu15: playStory({
    title: 'A Toothache', scene: 'st_uzhome',
    blurb: "Dilnoza doesn't look happy today. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        dentist: { title: 'Off to the doctor', en: 'Dilnoza took your advice and went to the doctor.' },
        tea: { title: 'Tea and kindness', en: 'You made Dilnoza some tea, and she said you were very kind.' },
      },
      nodes: {
        a: { lines: [l('dilnoza', 'Салом, Жон.', 'hello|John', 'Hi, John.')], say: [R('nega_xafasiz', 'b1'), R('kayfiyatingiz_qalay', 'b2')], wrong: [R('bank_ochiqmi'), R('telefon_yangi')] },
        b1: { lines: [L('dilnoza', 'tishim_ogriyapti')], go: 'c' },
        b2: { lines: [l('dilnoza', 'Яхши эмас. Тишим оғрияпти.', 'good|not|my tooth|hurts', "Not good. I've got toothache.")], go: 'c' },
        c: { lines: [l('dilnoza', 'Нима қилай?', 'what|shall I do?', 'What should I do?')], say: [say('Врачга боринг.', 'to the doctor|go', 'Go to the doctor.', 'd1'), say('Чой ичинг.', 'tea|drink', 'Have some tea.', 'd2')], wrong: [R('akam_baland'), R('yol_uzun')] },
        d1: { lines: [l('dilnoza', 'Ҳа. Ҳозир бораман.', "yes|now|I'll go", "Yes. I'll go now.")], end: 'dentist' },
        d2: { lines: [L('dilnoza', 'siz_mehribonsiz')], end: 'tea' },
      },
    },
  }),
  pl_uzu16: playStory({
    title: 'Saturday Football', scene: 'st_uzu1',
    blurb: "Aziz wants to know what you do for fun. You're John.",
    play: {
      start: 'a', depth: 4,
      endings: {
        football: { title: 'Football on Saturday', en: "You'll be up early on Saturday to play football with Aziz." },
        rest: { title: 'A Saturday off', en: 'You turned down football for a quiet Saturday.' },
      },
      nodes: {
        a: { lines: [L('aziz', 'bosh_vaqtingizda')], say: [R('futbol_oynayman', 'b1'), R('musiqa_tinglayman', 'b2')], wrong: [R('tishim_ogriyapti'), R('bank_ochiqmi')] },
        b1: { lines: [l('aziz', 'Зўр! Мен ҳам футбол ўйнайман.', 'great|I|also|football|I play', 'Great! I play football too.')], go: 'c' },
        b2: { lines: [l('aziz', 'Яхши! Футбол ҳам ўйнайсизми?', 'good|football|also|do you play?', 'Nice! Do you play football too?')], go: 'c' },
        c: { lines: [l('aziz', 'Шанба куни келасизми?', 'Saturday|on day|will you come?', 'Will you come on Saturday?')], say: [say('Ҳа, келаман!', "yes|I'll come", "Yes, I'll come!", 'd1'), R('shanba_dam_olaman', 'd2')], wrong: [R('akam_haydovchi'), R('telefon_yangi')] },
        d1: { lines: [l('aziz', 'Зўр! Соат саккизда.', 'great|clock|at eight', "Great! At eight o'clock.")], ask: 'Build your answer', build: R('erta_turaman', 'e1'), extra: ['кеч', 'футбол'] },
        d2: { lines: [l('aziz', 'Майли. Яхши дам олинг!', 'okay|good|rest|take', 'Okay. Have a good rest!')], end: 'rest' },
        e1: { lines: [l('aziz', 'Баракалла! Кўришгунча!', 'well done|see you', 'Good man! See you then!')], end: 'football' },
      },
    },
  }),
  pl_uzu17: playStory({
    title: 'Tea on Saturday?', scene: 'st_uzroad',
    blurb: "Dilnoza wants to meet up. Make a plan. You're John.",
    play: {
      start: 'a', depth: 4,
      endings: {
        deal: { title: "It's a deal", en: "You're meeting Dilnoza at five, in front of the bazaar." },
        number: { title: 'Numbers swapped', en: "You're meeting at five, and you have Dilnoza's number in case you're late." },
      },
      nodes: {
        a: { lines: [L('dilnoza', 'ertaga_boshmisiz')], say: [say('Ҳа, бўшман.', "yes|I'm free", "Yes, I'm free.", 'b1'), R('kechirasiz_bandman', 'b2')], wrong: [R('tishim_ogriyapti'), R('akam_baland')] },
        b1: { lines: [L('dilnoza', 'birga_choy')], go: 'c' },
        b2: { lines: [L('dilnoza', 'qachon_boshsiz')], say: [say('Шанба куни бўшман.', "Saturday|on day|I'm free", "I'm free on Saturday.", 'c')], wrong: [R('futbol_oynayman'), R('yol_uzun')] },
        c: { lines: [L('dilnoza', 'soat_nechada_uchrashamiz')], ask: 'Build your answer', build: R('soat_beshda', 'd'), extra: ['учда', 'кутаман'] },
        d: { lines: [L('dilnoza', 'bozor_oldida_kutaman'), l('dilnoza', 'Кечикманг!', "don't be late", "Don't be late!")], say: [R('kelishdik_s', 'e1'), R('nomeringizni_bering', 'e2')], wrong: [R('musiqa_tinglayman'), R('qornim_ogriyapti')] },
        e1: { lines: [L('dilnoza', 'xayr_korishguncha')], end: 'deal' },
        e2: { lines: [l('dilnoza', 'Мана номерим. Телеграмда ёзинг!', 'here is|my number|on Telegram|write', "Here's my number. Text me on Telegram!")], end: 'number' },
      },
    },
  }),
  pl_uzu18: playStory({
    title: 'Navruz at Buvi\'s', scene: 'st_uznavruz',
    blurb: "It's Navruz, and Buvi has made sumalak. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        tea: { title: 'One more bowl', en: 'You stayed for another bowl of tea on Navruz.' },
        full: { title: 'Full of sumalak', en: 'You ate sumalak until you were full, and Buvi asked you to come again.' },
      },
      nodes: {
        a: { lines: [l('buvi', 'Келинг, болам!', 'come in|my child', 'Come in, dear!')], say: [R('navruz_muborak', 'b1'), R('bayramingiz_muborak', 'b2')], wrong: [R('tugilgan_kuningiz_muborak'), R('pasxa_muborak')] },
        b1: { lines: [l('buvi', 'Наврўз муборак, болам!', 'Navruz|blessed|my child', 'Happy Navruz, dear!')], go: 'c' },
        b2: { lines: [l('buvi', 'Раҳмат, болам!', 'thanks|my child', 'Thank you, dear!')], go: 'c' },
        c: { lines: [L('buvi', 'navruzda_sumalak'), l('buvi', 'Мана, сумалак.', 'here is|sumalak', "Here's some sumalak.")], say: [R('juda_mazali', 'd1'), R('birinchi_martaman', 'd2')], wrong: [R('dekabrda_sovuq'), R('bu_oy_bandman')] },
        d1: { lines: [l('buvi', 'Баракалла!', 'well done', 'Wonderful!')], go: 'e' },
        d2: { lines: [L('buvi', 'oling_oling')], go: 'e' },
        e: { lines: [l('buvi', 'Яна чой?', 'more|tea?', 'More tea?')], say: [R('ha_iltimos', 'f1'), R('rahmat_toydim', 'f2')], wrong: [R('martda_kelaman'), R('sentyabrda_maktab')] },
        f1: { lines: [l('buvi', 'Мана, болам. Наврўз муборак!', 'here|my child|Navruz|blessed', 'Here you are, dear. Happy Navruz!')], end: 'tea' },
        f2: { lines: [l('buvi', 'Майли. Яна келинг, болам!', 'okay|again|come|my child', 'All right. Come again, dear!')], end: 'full' },
      },
    },
  }),
  pl_uzu19: playStory({
    title: 'Where\'s My Phone?', scene: 'st_uzu4',
    blurb: "You've lost your phone, and Dilnoza is helping. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        thanks: { title: 'Found it!', en: 'Dilnoza found your phone at the bazaar.' },
        tea: { title: 'Tea to celebrate', en: 'Phone found, and now you understand where you left it. Time for tea.' },
      },
      nodes: {
        a: { lines: [L('dilnoza', 'nima_boldi_s')], say: [R('telefonimni_yoqotdim', 'b')], wrong: [R('navruz_muborak'), R('bu_oy_bandman')] },
        b: { lines: [L('dilnoza', 'tashvishlanmang_topamiz'), L('dilnoza', 'kecha_nima_qildingiz')], ask: 'Build your answer', build: R('bozordan_qovun', 'c'), extra: ['ичдим', 'уйга'] },
        c: { lines: [l('dilnoza', 'Бозорга борамиз!', "to the bazaar|let's go", "Let's go to the bazaar!")], go: 'd' },
        d: { lines: [l('dilnoza', 'Топдим! Мана телефонингиз.', 'I found it|here is|your phone', "Found it! Here's your phone.")], say: [R('katta_rahmat', 'e1'), R('endi_tushundim', 'e2')], wrong: [R('tugilgan_kuningiz_muborak'), R('martda_kelaman')] },
        e1: { lines: [L('dilnoza', 'arzimaydi')], end: 'thanks' },
        e2: { lines: [l('dilnoza', 'Хўп. Энди чой ичамиз!', "okay|now|tea|we'll drink", "Okay. Now let's have tea!")], end: 'tea' },
      },
    },
  }),
  pl_uzu11: playStory({
    title: 'An Invitation from Buvi', scene: 'st_uzu11',
    blurb: "Buvi invites you to break the fast with her family. You're John.",
    play: {
      start: 'a', depth: 3,
      endings: {
        meal: { title: 'Iftar with the family', en: "You joined Buvi's family for iftar and enjoyed the meal." },
        blessing: { title: 'A Ramadan blessing', en: "You wished Buvi a blessed Ramadan at her family's iftar." },
      },
      nodes: {
        a: { lines: [L('buvi', 'iftorlikka_keling')], say: [R('katta_rahmat', 'b1'), R('xudo_xohlasa_ertaga', 'b2')], wrong: [R('pasxa_muborak'), R('telefonimni_yoqotdim')] },
        b1: { lines: [l('buvi', 'Бугун кечқурун, болам.', 'today|in the evening|my child', 'This evening, dear.')], go: 'c' },
        b2: { lines: [l('buvi', 'Йўқ, бугун келинг!', 'no|today|come', 'No, come today!')], go: 'c' },
        c: { lines: [l('buvi', 'Сиз рўза тутасизми?', 'you|fast|do you keep?', 'Do you fast?')], say: [R('musulmon_emasman', 'd')], wrong: [R('gosht_halolmi'), R('navruz_muborak')] },
        d: { lines: [l('buvi', 'Раҳмат, болам.', 'thanks|my child', 'Thank you, dear.'), L('buvi', 'bismilloh_marhamat')], say: [R('juda_mazali', 'e1'), R('ramazon_muborak', 'e2')], wrong: [R('masjid_qayerda'), R('bu_oy_bandman')] },
        e1: { lines: [L('buvi', 'oling_oling')], end: 'meal' },
        e2: { lines: [l('buvi', 'Сизга ҳам, болам!', 'to you|too|my child', 'And to you, dear!')], end: 'blessing' },
      },
    },
  }),
};

// unit id → its playable story (the path puts it right after the unit's listen-and-answer story)
export const A1_PLAY = Object.fromEntries(Object.keys(STORIES).map(id => [id.replace(/^pl_/, ''), id]));
