// Conversations (js/talk.js). What the character is told lives in supabase/functions/talk; keep ids and goals in step with it.
// `open` is a course sentence, so the first line has a recorded voice. `unit` gives the picture and the "best after" note.
export const TALKS = [
  { id: 'bread', title: 'Bread at the bazaar', blurb: 'Aziz is selling fresh non. Buy some for lunch.', sp: 'aziz', unit: 'uzu4', open: 'uzs_keling_keling', goals: ['Ask for bread', 'Ask the price', 'Pay or agree on how many'] },
  { id: 'meet', title: 'Meeting Dilnoza', blurb: "You're both at a friend's home. Get to know each other.", sp: 'dilnoza', unit: 'uzu2', open: 'uzs_salom_yaxshimisiz', goals: ['Say your name', "Say where you're from", 'Ask Dilnoza something about herself'] },
  { id: 'tea', title: 'Tea at Dilnoza’s', blurb: 'The table is full, and she wants you to eat.', sp: 'dilnoza', unit: 'uzu3', open: 'uzs_ovqatlandingizmi', goals: ['Accept some food or tea', 'Say what you like', 'Politely turn down more'] },
  { id: 'taxi', title: 'A taxi across Osh', blurb: 'Tell Aziz where to go, and chat on the way.', sp: 'aziz', unit: 'uzu6', open: 'uzs_assalomu', goals: ['Say where you want to go', 'Ask how much it costs', 'Answer one question about yourself'] },
  { id: 'pharmacy', title: 'At the pharmacy', blurb: "You don't feel well. Explain it to the pharmacist.", sp: 'dilnoza', unit: 'uzu10', open: 'uzs_mazangiz_qalay', goals: ['Say what hurts or how you feel', 'Answer her question', 'Ask the price or say thank you'] },
  { id: 'plans', title: 'Making plans', blurb: 'Find a time to have tea together this week.', sp: 'dilnoza', unit: 'uzu17', open: 'uzs_ertaga_boshmisiz', goals: ["Say when you're free", 'Agree on a time', 'Agree on a place'] },
];
