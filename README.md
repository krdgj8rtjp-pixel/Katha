# Katha (කතා) — learn spoken Sinhala, Spanish, Uzbek, Tamil and Swahili

A Duolingo-style app for **everyday spoken Sinhala**, **Latin American Spanish**, **Uzbek** (in Cyrillic), **Sri Lankan Tamil** and **Kenyan Swahili**, aiming at CEFR **A1**, with Uzbek now continuing into **A2**.
It's an installable web app (PWA) that runs offline, is hosted free on GitHub Pages,
and can sync your progress across devices through a free Supabase project.

## What's in it

- **Five courses**: Sinhala, Spanish, Uzbek, Tamil and Swahili. Tap the course badge (top left) to switch. Streak, XP, gems, quests and friends
  are shared; each course keeps its own path, words and practice.
  - Spanish covers A1 in 10 units: Greetings, About me, Food, Numbers & money, Family, Getting around, Daily life,
    Time & weather, Faith (church, the Bible, prayer and talking about what you believe), and Health & plans (with
    simple past and future). About 200 words and phrases, 160+ sentences and 10 stories.
  - Uzbek has the fullest A1: those 10 units plus At home, Shopping & clothes, Around town, Describing, Work & free
    time, Making plans, Dates & celebrations, What happened? (the past tense) and Islam around you. About 390 words and
    phrases, 345 sentences and 19 stories.
    **Uzbek A2** (`data/uz-a2.js`, Units 20–35) follows one story through a year in Osh: John rents a room, Aziz gets
    married, and the friends travel to Andijan. It teaches -иш керак and мумкин, polite requests, the -ган past,
    -а олмоқ (can), advice, чунки and -иш учун, -дан олдин / -гандан кейин, comparison and энг, -са (if), -иб,
    -ган + noun, reported speech with деб, telling a story, sharing your faith simply, encouraging a friend, and plans
    (about 315 words and phrases, 325 sentences, 16 stories and 16 conversations). The path shows A1 and A2 as
    sections, and **Test into A2** is a 16-question test spread across all of A1. Like A1, the sentences were written
    with AI and checked against published grammar, but no native speaker has reviewed them.
  - Sinhala covers A1 in 12 units: Time & days, At home, Health & help, and Past & plans complete it. Its coming-soon
    units are now A2.
  - Tamil teaches everyday spoken **Sri Lankan** Tamil (the way people talk in Jaffna), in 12 A1 units plus
    two faith units, "Hinduism around you" and "Islam around you": about 280 words and phrases, 250 sentences and
    14 stories. It keeps the Jaffna forms
    (ஓம் for yes, polite -ங்கோ requests, -அம் for "let's", கதை, தேத்தண்ணி, என்ரை/உங்கடை) and notes the written
    forms in the tips. Church words follow Tamil Protestant usage (சபை, ஜெபம், தேவன், வேதாகமம், ஸ்தோத்திரம்), with
    the Catholic words mentioned. It has a 47-letter Tamil script trainer, romanization under the Tamil (toggle in
    settings), and typed answers are accepted in Tamil script or in romanization.
  - Swahili is just beginning: everyday **Kenyan** Swahili in 6 units (Greetings, About me, Food & drink, Numbers &
    money, Family, Church & faith), with about 130 words and phrases, 110 sentences and 6 stories. It teaches what
    people say day to day (sasa/poa, chai, mandazi, M-Pesa, bei gani, nyanya for grandmother) alongside the
    polite forms (Hujambo? Sijambo). Church words follow Kenyan Protestant usage (kanisa, ibada, maombi, mchungaji, Bwana asifiwe).
    Getting around, Everyday verbs, Time & weather and Health & help are listed as coming soon.
  - Faith around you: Sinhala Unit 13 (Buddhism: the temple, Poya, Vesak, monks and etiquette) and Uzbek Unit 11
    (Islam: the mosque, prayer, Ramadan, Eid, everyday blessings and etiquette), and Tamil Unit 13 (Hinduism: the
    kovil, pooja, holy ash and pottu, Thai Pongal, Deepavali and the Nallur festival) and Unit 14 (Islam, with the
    words Tamil-speaking Sri Lankan Muslims use: the mosque, prayer, Ramadan, nonbu kanji and Eid), for understanding and
    respecting neighbours' faith. Pictures use symbols only, never images of the Buddha, the Prophet or Hindu deities.
  - Spanish uses Mexican and US Spanish neural voices.
  - Uzbek is written in Cyrillic, with a 35-letter Cyrillic trainer and the official Latin spelling shown under the
    Cyrillic (toggle in settings). Typed answers are accepted in either alphabet.
    The setting is Osh (Kyrgyzstan) and Andijan, in the Fergana Valley. Where everyday speech there uses the Russian
    word, the course teaches that word (аптека, врач, больница, туалет, остановка, счёт, давай, магазин, размер,
    скидка, номер, холодильник…), every such note gives the Uzbek equivalent (дорихона, шифокор, касалхона, ҳожатхона,
    бекат, ҳисоб, дўкон, ўлчам, чегирма, рақам, музлатгич…), and either word is accepted when typing or speaking.
  - Pictures are drawn once by meaning and re-cast per course: Sofía, Mateo and a Latin American family for Spanish;
    Dilnoza, Aziz and an Uzbek family for Uzbek; Kavitha, Ravi, Ammamma (grandmother) and their Muslim neighbour Fathima for Tamil;
    Neema, Baraka, Nyanya and Babu (grandparents) and Mama Neema for Swahili.
- **Course path**: units of lessons, treasure chests, a story and a unit review per unit, plus a guidebook (tips + key phrases) for each unit.
- **Playable stories** (`js/story.js`, a story with `play` instead of `lines`): you speak as John. Pick a reply, or
  build it from tiles. What you choose changes what happens, and there are at least two endings. A reply that doesn't
  fit gets the other character's "Тушунмадим" and another try. Words you say go to review. Endings found are kept as
  claims (`end:<story>:<ending>`). Unit 20's story is the first one; the content check makes sure every branch
  reaches an ending and every line has a voice.
- **Find my level / Jump here?** (modelled on Duolingo): an adaptive placement test when you start a course (two right
  answers move up a unit, two misses stop it), and a 12-question test on the first lesson of any locked unit (3 lives).
  Skipped lessons are marked done but replay like new; skipped chests pay no gems; skipped words go into review, due now,
  and count toward achievements only once practiced. Tests never cost hearts.
  Units 1–8 are written (Greetings, About me, Food & drink, Numbers & money, Family, Getting around, Everyday verbs,
  Faith & church: 157 words and phrases, 122 sentences, 8 stories). Units 9–12 of the A1 map are shown as "coming soon".
  Every word has a hand-drawn picture (`js/pics.js`); every story opens with an animated scene (`js/art.js`).
- **Exercises**: new-word cards, picture choice, meaning choice, match pairs, translate with word tiles (or type),
  build Sinhala sentences from tiles, listen-and-tap, fill in the blank, write it (romanized typing is fine), and speak (record and compare).
  Tap any Sinhala word for its meaning.
- **The varied mix** (Uzbek so far; `mix: true` in `data/course.js`): more exercise types. Hear a word and tap its picture,
  build a short sentence that uses a word you know, find the one wrong word in a sentence, hear a sentence and fill the gap, memory cards, quick true or
  false, choose a reply, finish the word with the right ending, and put a story back in order. `js/session.js` always deals the
  type used least so far, so lessons don't repeat themselves. The screens are in `js/games.js`. (Spelling a word from letter tiles was dropped in
  December 2026 because learners found it frustrating; its screen is still in `games.js` but nothing deals it.) The replies (`CHATS`) and word
  endings (`ENDINGS`) are in `data/uz-extra.js` and only use sentences and words the course already teaches, so they need no new audio.
- **Uzbek scenes**: every unit has its own animated picture (`js/uz-scenes.js`).
- **Letters**: a script trainer covering vowels, consonants and vowel signs, with strength bars per letter.
- **Practice**: spaced-repetition review of your weakest words, a mistakes review, listening practice, and a word list with strength meters.
- **Review scheduling** (`js/srs.js`): the FSRS-5 model with its published default weights. Each word has a stability (days until
  recall drops to 90%) and a difficulty. Picking a word from choices counts as weaker evidence than producing it (typing or
  building), and a brand-new word starts short however you did. Cards saved by older versions carry on where they were.
- **Adaptive lessons** (`js/session.js`): words you know well are checked by building a sentence with them, typing or picking their picture by ear
  instead of from a list; older words mixed into lessons and reviews are the ones you're most likely forgetting; and the
  exercise dealer leans toward the kinds of exercise you've been getting wrong lately (`state.types`, kept per course).
- **Motivation**: XP, daily goal, streaks (with streak freezes and milestone gifts), hearts, gems, daily quests and a daily chest,
  achievements, a shop. Bonuses: +XP for a flawless lesson and for answers in a row, a 15-minute 2× XP boost (daily chest or shop),
  early-bird and night-owl gems.
- **Friends**: a friend code and invite link per account, follow/unfollow, a weekly XP leaderboard (Monday–Sunday), and
  friend suggestions (friends of your friends), which anyone can opt out of in Settings.
- **Sync**: email + password accounts. Progress merges safely between devices (each device's counters are kept separately, so nothing double-counts).
- **Offline**: a service worker caches the app and audio once you've opened it.

**My mistakes** (Practice tab) lists every word, sentence, word ending and reply missed in a lesson, review or practice session. Getting one right in two later sessions clears it. Misses in speaking checks and level tests are left out.

## Project layout

```
index.html, manifest.webmanifest, sw.js   app shell (sw.js is generated by tools/build.mjs)
css/app.css                               all styles (light + dark)
js/                                       app code — no framework, no build step needed
  app.js       screens and routing        session.js   builds lessons/reviews/practice
  exercises.js exercise screens           player.js    runs a lesson (hearts, feedback)
  games.js     newer exercise types     uz-scenes.js pictures for the Uzbek units
  story.js     story player               store.js     progress, streaks, gems, merging
  reminders.js daily reminder on this device
  sync.js      Supabase sign-in + sync    audio.js     plays clips / device voice
  translit.js  romanization + answer matching
  config.js    ← your Supabase URL and key go here
data/course.js                            the list of courses; the app reads the current one through it
data/si.js, es.js, uz.js, ta.js, sw.js   each course's content (words, sentences, stories, units)
data/uz-a2.js                            Uzbek A2 units (merged with uz.js in data/course.js)
data/letters.js, uz-letters.js, ta-letters.js   letters trainers (Sinhala, Uzbek Cyrillic, Tamil)
data/uz-extra.js                          conversation replies and word endings for the Uzbek course
js/lang.js                                small helpers for script/language differences between courses
data/letters.js                           the letters trainer
audio/                                    generated .mp3 clips + index.json
supabase/schema.sql                       the one table sync needs
tools/                                    content checker, audio generator, build
```

## 1. Put it on GitHub Pages

1. Create a **public** repository (GitHub Pages on a free account needs public), e.g. `katha`, and push this folder to `main`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The *Build and deploy* workflow runs on every push. Your app will be at `https://<your-username>.github.io/katha/`.

## 2. Accounts & sync (Supabase) — already set up

The Supabase project **katha** (`tfnvhmuqqhukqgvylwti`, region us-west-1) is created, the `progress` table from
`supabase/schema.sql` is in place with row-level security (tested: each user sees and writes only their own row),
and `js/config.js` already holds the project URL and publishable key.

In the app: **Profile → Account & sync → Create account**. On your other devices, choose *I already have an account* (or sign in from Profile).

Settings in the Supabase dashboard (**Authentication**):
- **URL Configuration → Site URL** (needed for password resets): set it to `https://krdgj8rtjp-pixel.github.io/Katha/`, so links in
  confirmation and *Forgot password?* emails lead back to the app.
- Optional: **Sign In / Providers → Email → Confirm email**: turn it off if you'd rather skip the confirmation email entirely.

Friends use two more tables, also in `supabase/schema.sql`: `profiles` (name, avatar, weekly XP and streak; you can only
read your own row and rows of people you follow or who follow you) and `follows`. The `find_friend(code)` function looks
someone up by exact friend code without exposing anyone else. `suggest_friends()` returns friends of your friends
(name and avatar only), skipping anyone who has turned suggestions off.

To recreate this in a fresh project: run `supabase/schema.sql` in the SQL editor and put the new URL and publishable key in `js/config.js`.
Never put the secret / `service_role` key in the app.

## 3. Voices (Azure) — already set up

Phones rarely ship a Sinhala voice, so the app plays pre-generated clips made with Azure's two Sinhala neural
voices (Thilini, female; Sameera, male). The whole course is ~400 short clips — a few thousand characters,
well inside the free tier. Spanish uses `es-MX-DaliaNeural` (narrator, Sofía), `es-MX-JorgeNeural` (Mateo)
and `es-US-AlonsoNeural` (John). Uzbek uses `uz-UZ-MadinaNeural` (narrator, Dilnoza) and `uz-UZ-SardorNeural`
(Aziz and John; Azure has only these two). Azure's Uzbek voices and speech recognition work in the Latin alphabet,
so the app converts Cyrillic to official Latin spelling (`uzLatin` in `js/translit.js`) before generating audio,
and compares what you said in Latin too. Clips are still named by the Cyrillic text.
Tamil uses Azure's Sri Lankan Tamil voices, `ta-LK-SaranyaNeural` (narrator, Kavitha, Ammamma, Fathima) and
`ta-LK-KumarNeural` (Ravi and John). Azure has no Sri Lankan Tamil speech recognition, so speaking is checked with
Indian Tamil (`ta-IN`); the checker treats Sri Lankan and Indian forms of common words (ஓம்/ஆம், இண்டைக்கு/இன்றைக்கு,
the numbers) as the same.
Swahili uses `sw-KE-ZuriNeural` (narrator, Neema), `sw-KE-RafikiNeural` (Baraka, Babu), `sw-TZ-RehemaNeural`
(Mama Neema, Nyanya) and `sw-TZ-DaudiNeural` (John); Azure has two Kenyan voices, so the Tanzanian ones fill in.
Speaking is checked with Kenyan Swahili (`sw-KE`).
A voice written as `name@older` (Achchi, Buvi, Ammamma, Nyanya, Babu) is spoken slightly lower and slower, so the grandparents sound
older with the same Azure voice; the whole string is part of the clip key.

What exists in Azure (subscription *Azure subscription 1*, resource group `katha-rg`, West US 2):
- `katha-speech` — a Speech resource on the free **F0** tier.
- `katha-github` — a managed identity whose federated credentials trust only this repo's `main` branch
  (GitHub sends the subject as `repo:krdgj8rtjp-pixel@357149014/Katha@1466179636:ref:refs/heads/main`;
  the plain-name form is registered too), with the *Cognitive Services User* role on `katha-speech` only.

On every push, the workflow signs in to Azure as that identity (no stored password or key), reads the speech key,
generates any clips that are missing, commits them to `audio/`, and deploys. Re-running is cheap: existing clips are skipped.

Locally: `AZURE_SPEECH_KEY=… AZURE_SPEECH_REGION=westus2 node tools/generate-audio.mjs`.
You can swap any clip for a native speaker's recording by replacing the matching `audio/<id>.mp3`.

## Daily reminders

Profile → **Daily reminder** sends one notification a day, around the hour you choose, only if you haven't practiced. iPhones need
Katha on the Home Screen. The setting stays hidden until the server part is in place:
1. Supabase → **SQL Editor**: run `supabase/reminders.sql`. It adds the `push_subscriptions` table and a schedule that runs every 15 minutes.
2. Supabase → **Edge Functions**: deploy `supabase/functions/remind/index.ts` as `remind`, with **Verify JWT** turned off (the function does its own checks).

It needs no keys from you: the function makes its own signing key on first use and keeps it in `app_secrets`, which only the server can read.
A lesson done offline isn't known to the server until Katha syncs, so a reminder can still arrive that day.

## Conversations (Claude via Supabase)

Practice → **Conversations** (Uzbek for now), and on the learning path: each unit with a conversation shows it just before the
unit review. Conversations need an account and a connection, so on the path they can always be skipped, and they never block
units finished earlier or unlocked by a test. Claude plays a character; the learner types or speaks. Scenes are in `data/uz-talk.js` (what the
learner sees) and `supabase/functions/talk/index.ts` (what Claude is told); keep ids and goals in step (`npm run check` compares
them). **Deploy the talk helper before shipping new scenes**: until it knows a scene, that conversation answers "isn't switched on yet". To set up:

1. Run `supabase/talk.sql` in the SQL Editor.
2. Deploy `supabase/functions/talk` as `talk` with **Verify JWT turned off** (it checks sign-in itself).
3. Edge Functions → Secrets → add `ANTHROPIC_API_KEY`. Replies are voiced with the `AZURE_SPEECH_KEY` already there.

Limits: 40 turns a day per person and 1,000 turns a month for everyone together. Change them with the secrets `TALK_DAY_TURNS` and
`TALK_MONTH_TURNS`. The model is `claude-sonnet-5-6` (`TALK_MODEL`). Also set a spending limit in the Claude Console.

## Speaking checks (Azure speech-to-text via Supabase)

Speaking exercises record you, convert the recording to 16 kHz WAV in the browser, and send it to the
Supabase Edge Function `transcribe` (`supabase/functions/transcribe`). The function:
- only answers signed-in users,
- reserves the seconds against caps in `public.speech_usage` (15 min/day, ~4.2 h/month — Azure's free tier is 5 h/month),
- calls Azure speech-to-text for `si-LK` with the key stored as the function secret `AZURE_SPEECH_KEY`,
- returns what it heard. The app grades it leniently (word matches, spelling variants, digits) and highlights missed words.

Turn it off under Profile → Settings → *Check my speaking*. Without sign-in, speaking falls back to record-and-compare.

## 4. Install on your phone

- **iPhone**: open the URL in Safari → Share → **Add to Home Screen**.
- **Android**: open in Chrome → menu → **Install app**.

## Adding lessons

Each course's content lives in its own file (`data/si.js`, `data/es.js`). The field is called `si` in both — it simply
means "the target-language text". Spanish ids start with `es` so they never clash with Sinhala ones in saved progress.

- `LEX` — words/phrases: `{ si, en, alt?, pic?, note?, roAlt? }` (`roAlt` = other romanized spellings to accept when typing;
  `pic` = reuse another word's picture, e.g. Spanish `es_agua` uses the Sinhala `vathura` picture).
- `SENT` — sentences: `{ si, g: [one gloss per Sinhala word], en, alt?, speaker? }`.
- `STORIES` — dialogue lines `{ sp, si, g, en }` and questions `{ q, options, answer }`.
- `UNITS[].path` — `lesson` (with `items` and `sentences`), `chest`, `story`, `review` nodes in order.

Run `node tools/check-content.mjs` — it catches missing references and gloss/word-count mismatches. Romanization is generated automatically from the script.

## Adding another language

Copy `data/es.js` (Latin alphabet) or `data/uz.js` (another script) to a new file, translate it, add an entry to
`COURSES` in `data/course.js` (name, language code, speech-recognition locale, script, badge letter, voices, and a
letters trainer if it has its own script), and run the checker. Pictures are shared by meaning, and the
audio generator picks the new voices up automatically.

**Please have native speakers review the Sinhala, the Uzbek, the Tamil and the Swahili.** It aims to be natural colloquial Sinhala, but it was drafted with AI help.

## Local development

```
npx serve .        # or: python3 -m http.server
node tools/build.mjs   # writes dist/ and the service worker
```
