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

const notBuilt = (): never => {
  throw new Error("not built");
};

/** Section 3. The parts stand in the order of that section, "smallest-pool" last. */
export function buildPool(_picks: Picks): Outcome<{ pool: number; parts: PoolPart[] }> {
  return notBuilt();
}

/** Section 4. */
export function splitPool(_pool: number, _hunger: number): Record<Kind, number> {
  return notBuilt();
}

/** Refuses a roll without any die. */
export function startRoll(
  _rules: ScoringRules,
  _hungerFaces: readonly number[],
  _normalFaces: readonly number[],
): Outcome<Roll> {
  return notBuilt();
}

/** Section 6. The length of each list is the number of bonus dice of that kind. */
export function rollBonusDice(
  _roll: Roll,
  _hungerFaces: readonly number[],
  _normalFaces: readonly number[],
): Outcome<Roll> {
  return notBuilt();
}

/** Section 7. `picked` holds places in `roll.dice`, and `faces` the new faces in the same order. */
export function reroll(
  _roll: Roll,
  _picked: readonly number[],
  _faces: readonly number[],
): Outcome<Roll> {
  return notBuilt();
}

/** `weapon` is the damage number of the weapon in use. Null: no weapon, or one without a number. */
export function scoreForStoryteller(
  _roll: Roll,
  _difficulty: Difficulty,
  _weapon: number | null = null,
): Outcome<StorytellerScore> {
  return notBuilt();
}

/** ARCH-6: the only way from a roll to what a player may see. */
export function scoreForPlayer(
  _roll: Roll,
  _difficulty: Difficulty,
  _weapon: number | null = null,
): Outcome<PlayerScore> {
  return notBuilt();
}

/**
 * Section 8. `forPower`: the player said it is for such a power. `secondDieAllowed`: C-38 gives this
 * Blood Potency a second die. `needsSecondFace` asks the caller to call again with one more face.
 */
export function rouseCheck(_check: {
  hunger: number;
  forPower: boolean;
  secondDieAllowed: boolean;
  faces: readonly number[];
}): Outcome<{ needsSecondFace: true } | { needsSecondFace: false; hunger: number }> {
  return notBuilt();
}

/** Section 9. `emptyBoxes`: empty Humanity boxes without a stain. */
export function remorseDice(_emptyBoxes: number): number {
  return notBuilt();
}

export function remorseRoll(_roll: {
  emptyBoxes: number;
  humanity: number;
  faces: readonly number[];
}): Outcome<{ humanity: number }> {
  return notBuilt();
}
