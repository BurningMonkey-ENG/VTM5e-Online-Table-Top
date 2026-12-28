// The dice engine (ARCH-1, DICE-5): pure. No chance, clock, storage, network or screen in here.
// The rules are in docs/dice-rules.md.

export type Kind = "normal" | "hunger";

/** The four rules that change rolling and scoring. True is homebrew, false is default V5. */
export type ScoringRules = {
  skullsSubtract: boolean;
  bonusDice: boolean;
  unlimitedWillpower: boolean;
  cleanCrits: boolean;
};

export type Die = {
  kind: Kind;
  /** The place in `Roll.dice` of the die that offered this bonus die. Null for a start die. */
  bonusOf: number | null;
  /** Every face it has shown, in order. The last one counts. */
  faces: readonly number[];
  /** Its bonus die is offered and not rolled yet. */
  waiting: boolean;
};

/** Dice stand in the order they were rolled: hunger dice, normal dice, then bonus dice. */
export type Roll = { rules: ScoringRules; dice: readonly Die[]; rerolls: number };

export type Refusal =
  | "bad-face"
  | "wrong-number-of-faces"
  | "bad-number-of-dice"
  | "not-that-many-waiting"
  | "bad-choice-of-dice"
  | "hunger-die"
  | "no-reroll-left"
  | "bad-difficulty"
  | "nothing-to-roll"
  | "two-traits"
  | "flaw"
  | "no-second-die";

export type Outcome<T> = { ok: true; value: T } | { ok: false; reason: Refusal };

/** "table" is "Decided at the table". */
export type Difficulty = null | "table" | { value: number; hidden: boolean };

export type Word =
  | "Bestial failure"
  | "Minor success"
  | "Failure"
  | "Messy crit"
  | "Clean crit"
  | "Success"
  | "Net score";

type Counts = {
  word: Word;
  net: number;
  successes: number;
  fails: number;
  /** Skulls on the dice. */
  skulls: number;
  /** All skulls the roll has had: the number in brackets. The same as `skulls` without a rerolled one. */
  allSkulls: number;
  skullRerolled: boolean;
  crits: number;
  pairs: number;
  crit: "none" | "clean" | "messy";
  waiting: { normal: number; hunger: number };
  /** The rules of the roll allow another reroll. Says nothing about the Willpower of a sheet (DICE-11). */
  canReroll: boolean;
};

/** Everything (DICE-9). Only for the Storyteller. */
export type StorytellerScore = Counts & {
  difficulty: Difficulty;
  /** Null: the app does not know it, because the table decides. */
  passed: "passed" | "minor" | "failed" | null;
  /** Net score minus the difficulty, so below 0 when missed. Null without a number. */
  margin: number | null;
  bestial: boolean;
  bestialIfItFails: boolean;
  /** Section 12: "Only you see bestial". */
  onlyStorytellerSeesBestial: boolean;
  /** Section 14. Null when no total may show. */
  damage: number | null;
};

/**
 * What a player may receive (DICE-44). With a hidden difficulty, the keys `passed`, `margin` and
 * `damage` do not exist, nor does `bestial` when "Skulls subtract" is off (DICE-45).
 */
export type PlayerScore = Counts & {
  difficulty: null | "table" | "hidden" | number;
  passed?: StorytellerScore["passed"];
  margin?: number | null;
  damage?: number | null;
  bestial?: boolean;
  bestialIfItFails: boolean;
};

export type AttributeName =
  | "Strength"
  | "Dexterity"
  | "Stamina"
  | "Charisma"
  | "Manipulation"
  | "Composure"
  | "Intelligence"
  | "Wits"
  | "Resolve";

export type Trait = {
  id: string;
  name: string;
  kind: "skill" | "discipline" | "merit" | "background" | "flaw";
  dots: number;
  /** Only for a skill: it has at least one specialty. */
  hasSpecialty?: boolean;
};

export type Tracker = { boxes: number; superficial: number; aggravated: number };

export type Picks = {
  attribute: { name: AttributeName; dots: number } | null;
  /** The other traits picked. More than one is refused. */
  traits: readonly Trait[];
  specialtyTicked: boolean;
  bloodPotency: number;
  /** Ticked merits, backgrounds and flaws with the dice set for them. */
  entries: readonly { id: string; name: string; dice: number }[];
  modifier: number;
  fullTrackersTakeNoDice: boolean;
  health: Tracker;
  willpower: Tracker;
};

/** The dice of all parts add up to the pool. A part with 0 dice stands only for an attribute or trait. */
export type PoolPart = {
  kind:
    | "attribute"
    | "trait"
    | "blood-potency"
    | "specialty"
    | "entry"
    | "health-full"
    | "willpower-full"
    | "modifier"
    | "smallest-pool";
  /** The name of the picked attribute, trait or entry. Null for the other kinds. */
  name: string | null;
  dice: number;
};

export const HOMEBREW: ScoringRules = {
  skullsSubtract: true,
  bonusDice: true,
  unlimitedWillpower: true,
  cleanCrits: true,
};

export const DEFAULT_V5: ScoringRules = {
  skullsSubtract: false,
  bonusDice: false,
  unlimitedWillpower: false,
  cleanCrits: false,
};

const PHYSICAL: readonly AttributeName[] = ["Strength", "Dexterity", "Stamina"];

const refuse = (reason: Refusal): { ok: false; reason: Refusal } => ({ ok: false, reason });
const accept = <T>(value: T): { ok: true; value: T } => ({ ok: true, value });

const areFaces = (faces: readonly number[]) =>
  faces.every((face) => Number.isInteger(face) && face >= 1 && face <= 10);
const isFull = ({ boxes, superficial, aggravated }: Tracker) => superficial + aggravated >= boxes;
const total = (numbers: readonly number[]) => numbers.reduce((sum, n) => sum + n, 0);

/** Section 3. The parts stand in the order of that section, "smallest-pool" last. */
export function buildPool(picks: Picks): Outcome<{ pool: number; parts: PoolPart[] }> {
  const { attribute, traits } = picks;
  const [trait] = traits;
  if (traits.length > 1) return refuse("two-traits");
  if (trait?.kind === "flaw") return refuse("flaw");
  if (!attribute && trait?.kind !== "merit" && trait?.kind !== "background") {
    return refuse("nothing-to-roll");
  }

  const parts: PoolPart[] = [];
  const add = (kind: PoolPart["kind"], name: string | null, dice: number) => {
    if (dice !== 0) parts.push({ kind, name, dice });
  };

  if (attribute) parts.push({ kind: "attribute", name: attribute.name, dice: attribute.dots });
  if (trait) parts.push({ kind: "trait", name: trait.name, dice: trait.dots });
  if (trait?.kind === "discipline") {
    add("blood-potency", null, Math.floor(picks.bloodPotency / 2));
  }
  if (picks.specialtyTicked && trait?.kind === "skill" && trait.hasSpecialty) {
    add("specialty", null, 1);
  }
  for (const entry of picks.entries) {
    if (entry.id !== trait?.id) add("entry", entry.name, entry.dice);
  }
  if (attribute && !picks.fullTrackersTakeNoDice) {
    const physical = PHYSICAL.includes(attribute.name);
    if (physical && isFull(picks.health)) add("health-full", null, -2);
    if (!physical && isFull(picks.willpower)) add("willpower-full", null, -2);
  }
  add("modifier", null, picks.modifier);

  const sum = total(parts.map((part) => part.dice));
  const pool = Math.max(1, sum);
  add("smallest-pool", null, pool - sum);
  return accept({ pool, parts });
}

/** Section 4. */
export function splitPool(pool: number, hunger: number): Record<Kind, number> {
  const hungerDice = Math.min(hunger, pool);
  return { hunger: hungerDice, normal: pool - hungerDice };
}

const newDie = (rules: ScoringRules, kind: Kind, face: number, bonusOf: number | null): Die => ({
  kind,
  bonusOf,
  faces: [face],
  waiting: rules.bonusDice && face === 10,
});

/** Refuses a roll without any die. */
export function startRoll(
  rules: ScoringRules,
  hungerFaces: readonly number[],
  normalFaces: readonly number[],
): Outcome<Roll> {
  if (hungerFaces.length + normalFaces.length === 0) return refuse("bad-number-of-dice");
  if (!areFaces([...hungerFaces, ...normalFaces])) return refuse("bad-face");
  const dice = [
    ...hungerFaces.map((face) => newDie(rules, "hunger", face, null)),
    ...normalFaces.map((face) => newDie(rules, "normal", face, null)),
  ];
  return accept({ rules: { ...rules }, dice, rerolls: 0 });
}

const placesWaiting = (roll: Roll, kind: Kind) =>
  roll.dice.flatMap((die, place) => (die.waiting && die.kind === kind ? [place] : []));

/** Section 6. The length of each list is the number of bonus dice of that kind. */
export function rollBonusDice(
  roll: Roll,
  hungerFaces: readonly number[],
  normalFaces: readonly number[],
): Outcome<Roll> {
  if (hungerFaces.length + normalFaces.length === 0) return refuse("bad-number-of-dice");
  if (!areFaces([...hungerFaces, ...normalFaces])) return refuse("bad-face");
  // DICE-Q3: the earliest 10s that wait offered these dice.
  const hungerPlaces = placesWaiting(roll, "hunger").slice(0, hungerFaces.length);
  const normalPlaces = placesWaiting(roll, "normal").slice(0, normalFaces.length);
  if (hungerPlaces.length < hungerFaces.length || normalPlaces.length < normalFaces.length) {
    return refuse("not-that-many-waiting");
  }

  const used = new Set([...hungerPlaces, ...normalPlaces]);
  const bonus = (kind: Kind, places: number[], faces: readonly number[]) =>
    places.map((place, i) => newDie(roll.rules, kind, faces[i] as number, place));
  return accept({
    ...roll,
    dice: [
      ...roll.dice.map((die, place) => (used.has(place) ? { ...die, waiting: false } : die)),
      ...bonus("hunger", hungerPlaces, hungerFaces),
      ...bonus("normal", normalPlaces, normalFaces),
    ],
  });
}

const rerollAllowed = (roll: Roll) => roll.rules.unlimitedWillpower || roll.rerolls === 0;

/** Section 7. `picked` holds places in `roll.dice`, and `faces` the new faces in the same order. */
export function reroll(
  roll: Roll,
  picked: readonly number[],
  faces: readonly number[],
): Outcome<Roll> {
  if (!rerollAllowed(roll)) return refuse("no-reroll-left");
  const isChoice =
    picked.length >= 1 &&
    picked.length <= 3 &&
    new Set(picked).size === picked.length &&
    picked.every((place) => roll.dice[place]);
  if (!isChoice) return refuse("bad-choice-of-dice");
  if (picked.some((place) => roll.dice[place]?.kind === "hunger")) return refuse("hunger-die");
  if (faces.length !== picked.length) return refuse("wrong-number-of-faces");
  if (!areFaces(faces)) return refuse("bad-face");

  const dice = roll.dice.map((die, place): Die => {
    const face = faces[picked.indexOf(place)];
    if (face === undefined) return die;
    return { ...die, faces: [...die.faces, face], waiting: roll.rules.bonusDice && face === 10 };
  });
  return accept({ ...roll, dice, rerolls: roll.rerolls + 1 });
}

function critOf(roll: Roll, normal10s: number, hunger10s: number): "none" | "clean" | "messy" {
  if (normal10s + hunger10s < 2) return "none";
  const clean = roll.rules.cleanCrits ? normal10s >= 2 : hunger10s === 0;
  return clean ? "clean" : "messy";
}

function wordOf(
  score: Pick<StorytellerScore, "bestial" | "crit" | "passed">,
  failsAlways: boolean,
): Word {
  if (score.bestial) return "Bestial failure";
  if (score.passed === "minor") return "Minor success";
  if (score.passed === "failed" || failsAlways) return "Failure";
  if (score.passed === null) return "Net score";
  if (score.crit === "messy") return "Messy crit";
  return score.crit === "clean" ? "Clean crit" : "Success";
}

/** `weapon` is the damage number of the weapon in use. Null: no weapon, or one without a number. */
export function scoreForStoryteller(
  roll: Roll,
  difficulty: Difficulty,
  weapon: number | null = null,
): Outcome<StorytellerScore> {
  const target = typeof difficulty === "object" ? (difficulty?.value ?? null) : null;
  if (target !== null && !(Number.isInteger(target) && target >= 1)) {
    return refuse("bad-difficulty");
  }

  const { skullsSubtract } = roll.rules;
  const shown = roll.dice.map(({ kind, faces }) => ({ kind, face: faces.at(-1) as number }));
  const count = (test: (die: { kind: Kind; face: number }) => boolean) => shown.filter(test).length;
  const successes = count(({ face }) => face >= 6);
  const normal10s = count(({ kind, face }) => kind === "normal" && face === 10);
  const hunger10s = count(({ kind, face }) => kind === "hunger" && face === 10);
  const hungerSkulls = count(({ kind, face }) => kind === "hunger" && face === 1);
  const skulls = skullsSubtract ? count(({ face }) => face === 1) : hungerSkulls;
  const allSkulls = skullsSubtract
    ? roll.dice.flatMap((die) => die.faces).filter((face) => face === 1).length
    : skulls;
  const pairs = Math.floor((normal10s + hunger10s) / 2);
  const net = successes + 2 * pairs - (skullsSubtract ? allSkulls : 0);
  const crit = critOf(roll, normal10s, hunger10s);

  const atTable = difficulty === "table";
  const met = net >= (target ?? 1);
  const bestial = skullsSubtract ? net < 0 : !atTable && !met && hungerSkulls > 0;
  let passed: StorytellerScore["passed"] = met ? "passed" : "failed";
  if (atTable) passed = null;
  else if (!met && target !== null && crit !== "none" && !bestial) passed = "minor";
  const margin = target === null ? null : net - target;

  return accept({
    word: wordOf({ bestial, crit, passed }, atTable && skullsSubtract && net <= 0),
    net,
    successes,
    fails: shown.length - successes - skulls,
    skulls,
    allSkulls,
    skullRerolled: allSkulls > skulls,
    crits: normal10s + hunger10s,
    pairs,
    crit,
    waiting: {
      normal: placesWaiting(roll, "normal").length,
      hunger: placesWaiting(roll, "hunger").length,
    },
    canReroll: rerollAllowed(roll),
    difficulty,
    passed,
    margin,
    bestial,
    bestialIfItFails: atTable && !skullsSubtract && hungerSkulls > 0,
    onlyStorytellerSeesBestial:
      bestial && !skullsSubtract && typeof difficulty === "object" && !!difficulty?.hidden,
    damage: passed === "passed" && margin !== null && weapon !== null ? margin + weapon : null,
  });
}

/** ARCH-6: the only way from a roll to what a player may see. */
export function scoreForPlayer(
  roll: Roll,
  difficulty: Difficulty,
  weapon: number | null = null,
): Outcome<PlayerScore> {
  const full = scoreForStoryteller(roll, difficulty, weapon);
  if (!full.ok) return full;
  const { passed, margin, damage, bestial, onlyStorytellerSeesBestial, ...rest } = full.value;
  if (difficulty === null || typeof difficulty === "string") {
    return accept({ ...rest, difficulty, passed, margin, damage, bestial });
  }
  if (!difficulty.hidden) {
    return accept({ ...rest, difficulty: difficulty.value, passed, margin, damage, bestial });
  }
  // DICE-45: from here on, only what is the same for every hidden number.
  if (!roll.rules.skullsSubtract)
    return accept({ ...rest, difficulty: "hidden", word: "Net score" });
  return accept({
    ...rest,
    difficulty: "hidden",
    word: bestial ? "Bestial failure" : "Net score",
    bestial,
  });
}

/**
 * Section 8. `forPower`: the player said it is for such a power. `secondDieAllowed`: C-38 gives this
 * Blood Potency a second die. `needsSecondFace` asks the caller to call again with one more face.
 */
export function rouseCheck(check: {
  hunger: number;
  forPower: boolean;
  secondDieAllowed: boolean;
  faces: readonly number[];
}): Outcome<{ needsSecondFace: true } | { needsSecondFace: false; hunger: number }> {
  const { hunger, forPower, secondDieAllowed, faces } = check;
  if (forPower && !secondDieAllowed) return refuse("no-second-die");
  if (!areFaces(faces)) return refuse("bad-face");
  const [first, second] = faces;
  const mayRollSecond = forPower && first !== undefined && first < 6;
  if (first === undefined || faces.length > (mayRollSecond ? 2 : 1)) {
    return refuse("wrong-number-of-faces");
  }
  if (mayRollSecond && second === undefined) return accept({ needsSecondFace: true });
  const kept = (second ?? first) >= 6;
  // CHAR-82 refuses a check at Hunger 5 before it is rolled. This only keeps the tracker whole.
  return accept({ needsSecondFace: false, hunger: kept ? hunger : Math.min(5, hunger + 1) });
}

/** Section 9. `emptyBoxes`: empty Humanity boxes without a stain. */
export function remorseDice(emptyBoxes: number): number {
  return Math.max(1, emptyBoxes);
}

export function remorseRoll(roll: {
  emptyBoxes: number;
  humanity: number;
  faces: readonly number[];
}): Outcome<{ humanity: number }> {
  if (roll.faces.length !== remorseDice(roll.emptyBoxes)) return refuse("wrong-number-of-faces");
  if (!areFaces(roll.faces)) return refuse("bad-face");
  const kept = roll.faces.some((face) => face >= 6);
  return accept({ humanity: kept ? roll.humanity : Math.max(0, roll.humanity - 1) });
}
