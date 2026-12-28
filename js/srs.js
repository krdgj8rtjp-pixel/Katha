// Spaced repetition with the FSRS-5 model (https://github.com/open-spaced-repetition) and its published
// default weights. A card's `s` (stability, in days) is the gap at which recall falls to 90%, exactly as
// before, so cards saved by older versions keep working. `d` (difficulty, 1–10) is new; a card without one
// gets it from its history on its next review.
//
// Reviews are graded 1–4: 1 = missed, 2 = right but only recognised (picked from choices), 3 = right and
// produced (typed, built, spelled), 4 = easy (unused for now). `true` / `false` still work (3 / 1).
// A brand-new card never starts above 2: getting a word right moments after it was taught is weak evidence.
export const DAY = 86400000;

const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925,
  1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const DECAY = -0.5, FACTOR = 19 / 81; // so recall is 90% when elapsed = s
const MAX_S = 365, MIN_S = 0.1;
const clampD = (d) => Math.min(10, Math.max(1, d));
const initD = (g) => clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);

export function grade(good) {
  if (good === true) return 3;
  if (good === false || good == null) return 1;
  return Math.min(4, Math.max(1, Math.round(Number(good)) || 1));
}

// Cards saved before FSRS have no difficulty: start from an average word, nudged up by each lapse.
const difficultyOf = (card) => (card.d ? card.d : clampD(initD(3) + 0.8 * (card.lapses || 0)));
const retrievability = (elapsedDays, s) => Math.pow(1 + FACTOR * elapsedDays / s, DECAY);

export function review(card, good, now = Date.now()) {
  const g = grade(good);
  if (!card) {
    const g0 = Math.min(g, 2), s = W[g0 - 1];
    return { s, d: initD(g0), due: now + s * DAY, last: now, reps: 1, lapses: g === 1 ? 1 : 0 };
  }
  const elapsed = Math.max(0, (now - card.last) / DAY);
  const S = Math.max(MIN_S, card.s || MIN_S), D = difficultyOf(card);
  const R = retrievability(elapsed, S);
  let s;
  if (elapsed < 1) {
    // Same-day review (FSRS-5 short-term rule). A right answer never lowers stability, a miss never raises it.
    s = S * Math.exp(W[17] * (g - 3 + W[18]));
    s = g === 1 ? Math.min(s, S) : Math.max(s, S);
  } else if (g === 1) {
    s = Math.min(S, W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
  } else {
    const hard = g === 2 ? W[15] : 1, easy = g === 4 ? W[16] : 1;
    s = S * (1 + Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * hard * easy);
  }
  s = Math.min(MAX_S, Math.max(MIN_S, s));
  const d = clampD(W[7] * initD(4) + (1 - W[7]) * (D - W[6] * (g - 3) * (10 - D) / 9));
  return { s, d, due: now + s * DAY, last: now, reps: (card.reps || 0) + 1, lapses: (card.lapses || 0) + (g === 1 ? 1 : 0) };
}

export function recall(card, now = Date.now()) {
  if (!card) return 0;
  const elapsed = Math.max(0, (now - card.last) / DAY);
  return retrievability(elapsed, Math.max(MIN_S, card.s || MIN_S));
}

// 0 = not learned, 1..4 bars
export function strength(card, now = Date.now()) {
  if (!card) return 0;
  const r = recall(card, now);
  if (card.s >= 7 && r >= 0.9) return 4;
  if (r >= 0.9) return 3;
  if (r >= 0.75) return 2;
  return 1;
}

// Well learned: test it by producing it, not by picking it from a list.
export function isStrong(card, now = Date.now()) { return !!card && card.s >= 4 && recall(card, now) >= 0.85; }

export function isDue(card, now = Date.now()) {
  return !!card && card.due <= now;
}
