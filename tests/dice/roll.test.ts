// Rolling, scoring and what a player may see: docs/dice-rules.md, sections 5 to 7 and 10 to 14.
import { expect, test, vi } from "vitest";
import {
  DEFAULT_V5,
  type Difficulty,
  HOMEBREW,
  type Outcome,
  type PlayerScore,
  type Refusal,
  type Roll,
  reroll,
  rollBonusDice,
  type ScoringRules,
  type StorytellerScore,
  scoreForPlayer,
  scoreForStoryteller,
  startRoll,
  type Word,
} from "@/dice/engine";

// ---- Rolls are frozen, so a step that changes its input throws.

function freeze<T>(value: T): T {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
}

function ok<T>(outcome: Outcome<T>): T {
  if (!outcome.ok) throw new Error(`refused: ${outcome.reason}`);
  return freeze(outcome.value);
}

/** "N10 H1" as in the tables: first the hunger faces, then the normal ones. */
const faces = (dice: string): [hunger: number[], normal: number[]] => {
  const of = (kind: string) =>
    dice
      .split(" ")
      .filter((die) => die.startsWith(kind))
      .map((die) => Number(die.slice(1)));
  return freeze([of("H"), of("N")]);
};

type Picked = [place: number, face: number][];
/** A place counts from 0 in `Roll.dice`, where hunger dice stand first. */
type Step = { bonus: string } | { reroll: Picked } | { refused: Picked; reason?: Refusal };

const start = (rules: ScoringRules, dice: string) => ok(startRoll(rules, ...faces(dice)));
const bonus = (roll: Roll, dice: string) => ok(rollBonusDice(roll, ...faces(dice)));
const tryReroll = (roll: Roll, picked: Picked) =>
  reroll(roll, freeze(picked.map(([place]) => place)), freeze(picked.map(([, face]) => face)));

function step(roll: Roll, next: Step): Roll {
  if ("bonus" in next) return bonus(roll, next.bonus);
  if ("reroll" in next) return ok(tryReroll(roll, next.reroll));
  const before = structuredClone(roll);
  const outcome = tryReroll(roll, next.refused);
  expect(outcome).toEqual({ ok: false, reason: next.reason ?? expect.any(String) });
  expect(roll).toEqual(before);
  return roll;
}
const play = (rules: ScoringRules, dice: string, ...steps: Step[]) =>
  steps.reduce(step, start(rules, dice));

const SHORT = {
  Skulls: "skullsSubtract",
  Bonus: "bonusDice",
  Willpower: "unlimitedWillpower",
  Clean: "cleanCrits",
} as const;
type Short = keyof typeof SHORT;
const off = (...names: Short[]): ScoringRules => ({
  ...HOMEBREW,
  ...Object.fromEntries(names.map((name) => [SHORT[name], false])),
});

// ---- Expected results.

const visible = (value: number): Difficulty => ({ value, hidden: false });
const hidden = (value: number): Difficulty => ({ value, hidden: true });
const storyteller = (roll: Roll, difficulty: Difficulty, weapon?: number | null) =>
  ok(scoreForStoryteller(roll, difficulty, weapon));
const player = (roll: Roll, difficulty: Difficulty, weapon?: number | null) =>
  ok(scoreForPlayer(roll, difficulty, weapon));

const PASSED: Record<Word, StorytellerScore["passed"]> = {
  "Bestial failure": "failed",
  "Minor success": "minor",
  Failure: "failed",
  "Messy crit": "passed",
  "Clean crit": "passed",
  Success: "passed",
  "Net score": null,
};

type Expected = {
  net: number;
  word: Word;
  crit?: "clean" | "messy";
  /** Net score minus the difficulty. */
  margin?: number;
  /** Bonus dice waiting, normal and hunger. Left out where the row does not say it. */
  waiting?: [normal: number, hunger: number];
  /** Successes, fails, skulls, crits, pairs. */
  counts?: [number, number, number, number, number];
  /** Skulls on the dice and the number in brackets. Null: no brackets. */
  skulls?: [now: number, brackets: number | null];
  canReroll?: boolean;
};

function shared(e: Expected) {
  const [successes, fails, skulls, crits, pairs] = e.counts ?? [];
  return {
    net: e.net,
    word: e.word,
    crit: e.crit ?? "none",
    ...(e.waiting && { waiting: { normal: e.waiting[0], hunger: e.waiting[1] } }),
    ...(e.counts && { successes, fails, skulls, crits, pairs }),
    ...(e.skulls && {
      skulls: e.skulls[0],
      allSkulls: e.skulls[1] ?? e.skulls[0],
      skullRerolled: e.skulls[1] !== null,
    }),
    ...(e.canReroll !== undefined && { canReroll: e.canReroll }),
  };
}

/** For no difficulty or a visible one, when player and Storyteller read the same. */
function expectBoth(roll: Roll, difficulty: null | number, e: Expected) {
  const set = difficulty === null ? null : visible(difficulty);
  const same = {
    ...shared(e),
    passed: PASSED[e.word],
    margin: e.margin ?? null,
    bestial: e.word === "Bestial failure",
  };
  expect(storyteller(roll, set)).toMatchObject({ ...same, difficulty: set });
  expect(player(roll, set)).toMatchObject({ ...same, difficulty });
}

type ScoreCase = [
  id: string,
  dice: string,
  steps: Step[],
  difficulty: number | null,
  expected: Expected,
];
const check = (rules: ScoringRules, [, dice, steps, difficulty, expected]: ScoreCase) =>
  expectBoth(play(rules, dice, ...steps), difficulty, expected);

// ---- Sections 5 and 6, homebrew.

test.each<ScoreCase>([
  ["S1", "N6 N9", [], null, { net: 2, word: "Success", counts: [2, 0, 0, 0, 0] }],
  ["S2", "N2 N5", [], null, { net: 0, word: "Failure", counts: [0, 2, 0, 0, 0] }],
  ["S3", "N7 N8 N1 N1", [], null, { net: 0, word: "Failure", counts: [2, 0, 2, 0, 0] }],
  ["S4", "N7 N8 N1 N1 N1", [], null, { net: -1, word: "Bestial failure", counts: [2, 0, 3, 0, 0] }],
  ["S5", "N7 H1", [], null, { net: 0, word: "Failure", counts: [1, 0, 1, 0, 0] }],
  ["S6", "N1", [], null, { net: -1, word: "Bestial failure", counts: [0, 0, 1, 0, 0] }],
  [
    "S7",
    "N10 N10 N1",
    [],
    null,
    { net: 3, word: "Clean crit", crit: "clean", counts: [2, 0, 1, 2, 1] },
  ],
  ["T1", "N10", [], null, { net: 1, word: "Success", counts: [1, 0, 0, 1, 0] }],
  [
    "T2",
    "N10 N10",
    [],
    null,
    { net: 4, word: "Clean crit", crit: "clean", counts: [2, 0, 0, 2, 1] },
  ],
  [
    "T3",
    "N10 H10",
    [],
    null,
    { net: 4, word: "Messy crit", crit: "messy", counts: [2, 0, 0, 2, 1] },
  ],
  [
    "T4",
    "H10 H10",
    [],
    null,
    { net: 4, word: "Messy crit", crit: "messy", counts: [2, 0, 0, 2, 1] },
  ],
  [
    "T5",
    "N10 N10 H10",
    [],
    null,
    { net: 5, word: "Clean crit", crit: "clean", counts: [3, 0, 0, 3, 1] },
  ],
  [
    "T6",
    "N10 N10 H10 H10",
    [],
    null,
    { net: 8, word: "Clean crit", crit: "clean", counts: [4, 0, 0, 4, 2] },
  ],
  [
    "T7",
    "N10 H10 H10",
    [],
    null,
    { net: 5, word: "Messy crit", crit: "messy", counts: [3, 0, 0, 3, 1] },
  ],
  [
    "T8",
    "N10 N10 N1 N1 N1 N1 N1",
    [],
    null,
    { net: -1, word: "Bestial failure", crit: "clean", counts: [2, 0, 5, 2, 1] },
  ],
  ["B1", "N10 N7", [], null, { net: 2, word: "Success", waiting: [1, 0] }],
  ["B2", "N10", [{ bonus: "N8" }], null, { net: 2, word: "Success", waiting: [0, 0] }],
  ["B3", "N10", [{ bonus: "N1" }], null, { net: 0, word: "Failure", waiting: [0, 0] }],
  ["B4", "H10", [{ bonus: "H4" }], null, { net: 1, word: "Success", waiting: [0, 0] }],
  [
    "B5",
    "N10",
    [{ bonus: "N10" }],
    null,
    { net: 4, word: "Clean crit", crit: "clean", waiting: [1, 0] },
  ],
  [
    "B6",
    "N10",
    [{ bonus: "N10" }, { bonus: "N10" }, { bonus: "N1" }],
    null,
    { net: 4, word: "Clean crit", crit: "clean", waiting: [0, 0] },
  ],
  [
    "B7",
    "N10 N10 N1",
    [{ bonus: "N6" }],
    null,
    { net: 4, word: "Clean crit", crit: "clean", waiting: [1, 0] },
  ],
  [
    "B8",
    "N10 H10",
    [{ bonus: "N10" }],
    null,
    { net: 5, word: "Clean crit", crit: "clean", waiting: [1, 1] },
  ],
])("%s: %s", (...row) => check(HOMEBREW, row));

test("B4: a hunger 10 offers no normal die", () => {
  const roll = start(HOMEBREW, "H10");
  expect(storyteller(roll, null)).toMatchObject({ waiting: { normal: 0, hunger: 1 } });
  expect(rollBonusDice(roll, [], [4])).toEqual({ ok: false, reason: "not-that-many-waiting" });
});

// ---- Section 7: the net score before and after the reroll. All of them in homebrew.

test.each<[string, string, Step[], Expected, Step, Expected]>([
  [
    "W1",
    "N10 N2 N2 H7",
    [{ bonus: "N3" }],
    { net: 2, word: "Success", skulls: [0, null] },
    {
      reroll: [
        [2, 6],
        [3, 7],
        [4, 1],
      ],
    },
    { net: 3, word: "Success", waiting: [0, 0], skulls: [1, null] },
  ],
  [
    "W2",
    "N7 N1",
    [],
    { net: 0, word: "Failure", skulls: [1, null] },
    { reroll: [[1, 4]] },
    { net: 0, word: "Failure", skulls: [0, 1] },
  ],
  [
    "W3",
    "N7 N3",
    [],
    { net: 1, word: "Success", skulls: [0, null] },
    { reroll: [[1, 1]] },
    { net: 0, word: "Failure", skulls: [1, null] },
  ],
  [
    "W4",
    "N10 N4",
    [],
    { net: 1, word: "Success", waiting: [1, 0] },
    { reroll: [[1, 10]] },
    { net: 4, word: "Clean crit", crit: "clean", waiting: [2, 0] },
  ],
  [
    "W5",
    "N7 H2",
    [],
    { net: 1, word: "Success" },
    { refused: [[0, 8]], reason: "hunger-die" },
    { net: 1, word: "Success", canReroll: true },
  ],
  [
    "W6",
    "H10",
    [{ bonus: "H3" }],
    { net: 1, word: "Success" },
    { refused: [[1, 8]], reason: "hunger-die" },
    { net: 1, word: "Success" },
  ],
  [
    "W7",
    "N2 N3 N4 N5",
    [],
    { net: 0, word: "Failure" },
    {
      refused: [
        [0, 8],
        [1, 8],
        [2, 8],
        [3, 8],
      ],
    },
    { net: 0, word: "Failure", canReroll: true },
  ],
  [
    "W8",
    "N7 N1",
    [],
    { net: 0, word: "Failure", skulls: [1, null] },
    { reroll: [[1, 8]] },
    { net: 1, word: "Success", skulls: [0, 1] },
  ],
  [
    "W9",
    "N7 N1",
    [],
    { net: 0, word: "Failure", skulls: [1, null] },
    { reroll: [[1, 1]] },
    { net: -1, word: "Bestial failure", skulls: [1, 2] },
  ],
])("%s: %s", (_id, dice, before, first, then, second) => {
  const roll = play(HOMEBREW, dice, ...before);
  expectBoth(roll, null, first);
  const after = step(roll, then);
  expect(after.rerolls).toBe("reroll" in then ? 1 : 0);
  expectBoth(after, null, second);
});

test("W1: each new face goes to the die picked for it, whatever the order", () => {
  const roll = play(HOMEBREW, "N2 N3 N4", {
    reroll: [
      [2, 6],
      [0, 8],
    ],
  });
  expect(roll.dice.map((die) => die.faces)).toEqual([[2, 8], [3], [4, 6]]);
});

// ---- Section 10.

test("D1: no difficulty", () => {
  const roll = start(HOMEBREW, "N6 N7 N8 N9");
  expectBoth(roll, null, { net: 4, word: "Success" });
});

test("D2: a visible difficulty that is passed", () => {
  const roll = start(HOMEBREW, "N6 N7 N8 N9");
  expectBoth(roll, 2, { net: 4, word: "Success", margin: 2 });
});

test("D3: a visible difficulty that is missed", () => {
  expectBoth(start(HOMEBREW, "N6"), 3, { net: 1, word: "Failure", margin: -2 });
});

test("D4: a hidden difficulty", () => {
  const roll = start(HOMEBREW, "N6 N7 N8 N9");
  expect(storyteller(roll, hidden(2))).toMatchObject({
    net: 4,
    word: "Success",
    passed: "passed",
    margin: 2,
  });
  expect(player(roll, hidden(2))).toMatchObject({
    net: 4,
    word: "Net score",
    difficulty: "hidden",
  });
});

test("D5: a difficulty set after the roll changes neither dice nor net score", () => {
  const roll = start(HOMEBREW, "N6 N7 N8 N9");
  expectBoth(roll, null, { net: 4, word: "Success" });
  expectBoth(roll, 2, { net: 4, word: "Success", margin: 2 });
});

// ---- Section 11.

const v5Cases: ScoreCase[] = [
  ["V1", "N10", [], null, { net: 1, word: "Success", waiting: [0, 0], canReroll: true }],
  ["V2", "N7 N8 N1", [], null, { net: 2, word: "Success", counts: [2, 1, 0, 0, 0] }],
  ["V3", "N3 H1", [], null, { net: 0, word: "Bestial failure", counts: [0, 1, 1, 0, 0] }],
  ["V4", "N7 H1", [], 3, { net: 1, word: "Bestial failure", margin: -2, counts: [1, 0, 1, 0, 0] }],
  ["V5", "N7 N8 H1", [], 1, { net: 2, word: "Success", margin: 1 }],
  ["V6", "N10 N10 H10", [], null, { net: 5, word: "Messy crit", crit: "messy", waiting: [0, 0] }],
  ["V7", "N7 N1", [], null, { net: 1, word: "Success", skulls: [0, null] }],
  [
    "V7",
    "N7 N1",
    [{ reroll: [[1, 8]] }],
    null,
    { net: 2, word: "Success", skulls: [0, null], canReroll: false },
  ],
];
test.each(v5Cases)("%s: %s in default V5", (...row) => check(DEFAULT_V5, row));

test("H46: V1 to V7 with the four rules switched off one by one", () => {
  let rules = HOMEBREW;
  for (const name of Object.values(SHORT)) rules = { ...rules, [name]: false };
  for (const row of v5Cases) check(rules, row);
});

test("E1: Willpower on the same roll more than once", () => {
  const three = (face: number): Picked => [
    [0, face],
    [1, face],
    [2, face],
  ];
  const many = play(
    off("Skulls", "Bonus", "Clean"),
    "N2 N3 N4",
    { reroll: three(3) },
    { reroll: three(4) },
    { reroll: three(6) },
  );
  expect(many.rerolls).toBe(3);
  expectBoth(many, null, { net: 3, word: "Success", canReroll: true });

  const once = play(
    off("Willpower"),
    "N2 N3 N4",
    { reroll: three(6) },
    { refused: [[0, 7]], reason: "no-reroll-left" },
  );
  expect(once.rerolls).toBe(1);
  expectBoth(once, null, { net: 3, word: "Success", canReroll: false });
});

test("E2: the bonus die stays when its 10 is rerolled", () => {
  const roll = play(HOMEBREW, "N10", { bonus: "N8" }, { reroll: [[0, 4]] });
  expect(roll.dice).toEqual([
    { kind: "normal", bonusOf: null, faces: [10, 4], waiting: false },
    { kind: "normal", bonusOf: 0, faces: [8], waiting: false },
  ]);
  expectBoth(roll, null, { net: 1, word: "Success", waiting: [0, 0] });
});

test("E3: a waiting bonus die can be rolled after Willpower, unless its 10 was rerolled", () => {
  const roll = start(HOMEBREW, "N10 N2");
  const kept = play(HOMEBREW, "N10 N2", { reroll: [[1, 3]] }, { bonus: "N8" });
  expectBoth(kept, null, { net: 2, word: "Success", waiting: [0, 0] });
  const gone = step(roll, { reroll: [[0, 4]] });
  expect(rollBonusDice(gone, [], [8])).toEqual({ ok: false, reason: "not-that-many-waiting" });
});

test("E5: a net score equal to the difficulty passes", () => {
  expectBoth(start(HOMEBREW, "N6 N7"), 2, { net: 2, word: "Success", margin: 0 });
});

test("E7: only the Storyteller sees bestial until the difficulty is revealed", () => {
  const roll = start(off("Skulls"), "N7 H1");
  expect(storyteller(roll, hidden(3))).toMatchObject({
    bestial: true,
    onlyStorytellerSeesBestial: true,
  });
  const score = player(roll, hidden(3));
  expect(score).toMatchObject({ word: "Net score", bestialIfItFails: false });
  expect(score).not.toHaveProperty("bestial");
  expect(storyteller(roll, visible(3)).onlyStorytellerSeesBestial).toBe(false);
  expectBoth(roll, 3, { net: 1, word: "Bestial failure", margin: -2 });
});

test("E8: a die is rerolled again, and every skull it showed still costs 1", () => {
  const again = play(HOMEBREW, "N7 N1", { reroll: [[1, 1]] }, { reroll: [[1, 8]] });
  expect(again.dice[1]?.faces).toEqual([1, 1, 8]);
  expectBoth(again, null, { net: 0, word: "Failure", skulls: [0, 2] });
});

// ---- Section 12.

const COUNTS = [
  "word",
  "net",
  "successes",
  "fails",
  "skulls",
  "allSkulls",
  "skullRerolled",
  "crits",
  "pairs",
  "crit",
  "waiting",
  "canReroll",
];
/** The comment on PlayerScore, DICE-44 and DICE-45. */
const playerKeys = (rules: ScoringRules, isHidden: boolean) =>
  [
    ...COUNTS,
    "difficulty",
    "bestialIfItFails",
    ...(isHidden ? [] : ["passed", "margin", "damage"]),
    ...(isHidden && !rules.skullsSubtract ? [] : ["bestial"]),
  ].sort();

type Reads = {
  word: Word;
  crit?: "clean" | "messy";
  margin?: number;
  ifItFails?: true;
  onlyYou?: true;
};
type ReaderCase = [
  id: string,
  rules: ScoringRules,
  dice: string,
  difficulty: Difficulty,
  net: number,
  player: Reads,
  storyteller?: Reads,
];

test.each<ReaderCase>([
  ["A1", HOMEBREW, "N6 N7 N8 N9", "table", 4, { word: "Net score" }],
  ["A2", HOMEBREW, "N3", "table", 0, { word: "Failure" }],
  ["A3", HOMEBREW, "N7 H1 H1", "table", -1, { word: "Bestial failure" }],
  ["A4", HOMEBREW, "N10 H10", "table", 4, { word: "Net score", crit: "messy" }],
  ["A5", HOMEBREW, "N7 N8 H1", "table", 1, { word: "Net score" }],
  [
    "A6",
    HOMEBREW,
    "N10 N10 N1 N1 N1 N1 N1",
    "table",
    -1,
    { word: "Bestial failure", crit: "clean" },
  ],
  ["A7", DEFAULT_V5, "N7 H1", "table", 1, { word: "Net score", ifItFails: true }],
  ["A8", DEFAULT_V5, "N7 N1", "table", 1, { word: "Net score" }],
  ["A9", DEFAULT_V5, "N3", "table", 0, { word: "Net score" }],
  ["A10", off("Skulls"), "N3 H1", "table", 0, { word: "Net score", ifItFails: true }],
  [
    "A11",
    HOMEBREW,
    "N7 N8 N1",
    hidden(2),
    1,
    { word: "Net score" },
    { word: "Failure", margin: -1 },
  ],
  ["A12", HOMEBREW, "N3", hidden(2), 0, { word: "Net score" }, { word: "Failure", margin: -2 }],
  [
    "A13",
    HOMEBREW,
    "N1",
    hidden(2),
    -1,
    { word: "Bestial failure" },
    { word: "Bestial failure", margin: -3 },
  ],
  [
    "A14",
    HOMEBREW,
    "N10 N10",
    hidden(5),
    4,
    { word: "Net score", crit: "clean" },
    { word: "Minor success", crit: "clean", margin: -1 },
  ],
  ["A15", HOMEBREW, "N10 N10", visible(5), 4, { word: "Minor success", crit: "clean", margin: -1 }],
  [
    "A16",
    DEFAULT_V5,
    "N7 H1",
    hidden(3),
    1,
    { word: "Net score" },
    { word: "Bestial failure", margin: -2, onlyYou: true },
  ],
  ["A17", DEFAULT_V5, "N7 H1", hidden(1), 1, { word: "Net score" }, { word: "Success", margin: 0 }],
  [
    "A18",
    DEFAULT_V5,
    "N3 H1",
    hidden(1),
    0,
    { word: "Net score" },
    { word: "Bestial failure", margin: -1, onlyYou: true },
  ],
  ["A19", DEFAULT_V5, "N7 H1", visible(3), 1, { word: "Bestial failure", margin: -2 }],
  ["A20", HOMEBREW, "N10 N10 N1 N1 N1 N1", "table", 0, { word: "Failure", crit: "clean" }],
])("%s: what each reader sees", (_id, rules, dice, difficulty, net, seen, all = seen) => {
  const roll = start(rules, dice);
  const isHidden = typeof difficulty === "object" && difficulty?.hidden === true;
  const reads = (r: Reads) => ({
    net,
    word: r.word,
    crit: r.crit ?? "none",
    bestialIfItFails: r.ifItFails ?? false,
  });
  // "table" with a failure under every difficulty: two rules differ on `passed`, so both count.
  const passed =
    difficulty === "table" && PASSED[all.word] === "failed"
      ? expect.toBeOneOf([null, "failed"])
      : PASSED[all.word];

  const everything = storyteller(roll, difficulty);
  expect(everything).toMatchObject({
    ...reads(all),
    difficulty,
    passed,
    margin: all.margin ?? null,
    bestial: all.word === "Bestial failure",
    onlyStorytellerSeesBestial: all.onlyYou ?? false,
    damage: null,
  });

  const shown = player(roll, difficulty);
  expect(Object.keys(shown).sort()).toEqual(playerKeys(rules, isHidden));
  const number = typeof difficulty === "object" && difficulty ? difficulty.value : difficulty;
  expect(shown).toMatchObject({
    ...reads(seen),
    difficulty: isHidden ? "hidden" : number,
    ...(!isHidden && { passed, margin: seen.margin ?? null, damage: null }),
    ...(!(isHidden && !rules.skullsSubtract) && { bestial: seen.word === "Bestial failure" }),
  });
});

test("A16, A17: the player receives the same data for both", () => {
  const roll = start(DEFAULT_V5, "N7 H1");
  expect(player(roll, hidden(3))).toStrictEqual(player(roll, hidden(1)));
});

test("A19: the same dice as A16, before and after the difficulty is shown", () => {
  const roll = start(DEFAULT_V5, "N7 H1");
  expect(player(roll, hidden(3)).word).toBe("Net score");
  expect(player(roll, visible(3)).word).toBe("Bestial failure");
});

// ---- Section 13.

type SwitchedCase = [
  id: string,
  off: Short[],
  ...(ScoreCase extends [string, ...infer R] ? R : never),
];

test.each<SwitchedCase>([
  ["H1", ["Skulls"], "N7 N8 N1", [], null, { net: 2, word: "Success", waiting: [0, 0] }],
  ["H2", ["Skulls"], "N7 H1", [], null, { net: 1, word: "Success", waiting: [0, 0] }],
  ["H3", ["Skulls"], "N3 H1", [], null, { net: 0, word: "Bestial failure", waiting: [0, 0] }],
  ["H4", ["Skulls"], "N2 N1", [], null, { net: 0, word: "Failure", waiting: [0, 0] }],
  [
    "H5",
    ["Skulls"],
    "N7 H1",
    [],
    2,
    { net: 1, word: "Bestial failure", margin: -1, waiting: [0, 0] },
  ],
  ["H6", ["Skulls"], "N10", [{ bonus: "N1" }], null, { net: 1, word: "Success", waiting: [0, 0] }],
  [
    "H7",
    ["Skulls"],
    "H10",
    [{ bonus: "H1" }],
    3,
    { net: 1, word: "Bestial failure", margin: -2, waiting: [0, 0] },
  ],
  [
    "H8",
    ["Skulls"],
    "N7 N1",
    [{ reroll: [[1, 4]] }],
    null,
    { net: 1, word: "Success", waiting: [0, 0], skulls: [0, null] },
  ],
  [
    "H9",
    ["Skulls"],
    "N10 N10 H1",
    [],
    5,
    { net: 4, word: "Bestial failure", crit: "clean", margin: -1, waiting: [2, 0] },
  ],
  ["H10", ["Bonus"], "N10", [], null, { net: 1, word: "Success", waiting: [0, 0] }],
  [
    "H11",
    ["Bonus"],
    "N10 N10 N1",
    [],
    null,
    { net: 3, word: "Clean crit", crit: "clean", waiting: [0, 0] },
  ],
  [
    "H12",
    ["Bonus"],
    "N10 N4",
    [{ reroll: [[1, 10]] }],
    null,
    { net: 4, word: "Clean crit", crit: "clean", waiting: [0, 0] },
  ],
  [
    "H13",
    ["Willpower"],
    "N7 N1",
    [{ reroll: [[1, 8]] }, { refused: [[1, 9]], reason: "no-reroll-left" }],
    null,
    { net: 1, word: "Success", waiting: [0, 0], skulls: [0, 1], canReroll: false },
  ],
  [
    "H14",
    ["Willpower"],
    "N10 N4",
    [{ reroll: [[1, 10]] }, { bonus: "N1" }, { refused: [[2, 9]], reason: "no-reroll-left" }],
    null,
    { net: 3, word: "Clean crit", crit: "clean", waiting: [1, 0], canReroll: false },
  ],
  [
    "H15",
    ["Clean"],
    "N10 N10 H10",
    [],
    null,
    { net: 5, word: "Messy crit", crit: "messy", waiting: [2, 1] },
  ],
  [
    "H16",
    ["Clean"],
    "N10 N10",
    [],
    null,
    { net: 4, word: "Clean crit", crit: "clean", waiting: [2, 0] },
  ],
  [
    "H17",
    ["Clean"],
    "N10 H10",
    [{ bonus: "N10" }],
    null,
    { net: 5, word: "Messy crit", crit: "messy", waiting: [1, 1] },
  ],
  [
    "H18",
    ["Skulls", "Bonus"],
    "N10 H1",
    [],
    2,
    { net: 1, word: "Bestial failure", margin: -1, waiting: [0, 0] },
  ],
  [
    "H19",
    ["Skulls", "Willpower"],
    "N7 N1 H1",
    [{ reroll: [[2, 8]] }, { refused: [[2, 9]], reason: "no-reroll-left" }],
    3,
    { net: 2, word: "Bestial failure", margin: -1, waiting: [0, 0], canReroll: false },
  ],
  [
    "H20",
    ["Skulls", "Clean"],
    "N10 N10 H10 H1",
    [],
    6,
    { net: 5, word: "Bestial failure", crit: "messy", margin: -1, waiting: [2, 1] },
  ],
  [
    "H21",
    ["Bonus", "Willpower"],
    "N10 N4",
    [{ reroll: [[1, 10]] }, { refused: [[1, 9]], reason: "no-reroll-left" }],
    null,
    { net: 4, word: "Clean crit", crit: "clean", waiting: [0, 0], canReroll: false },
  ],
  [
    "H22",
    ["Bonus", "Clean"],
    "N10 N10 H10 H1 H1 H1 H1 H1 H1",
    [],
    null,
    { net: -1, word: "Bestial failure", crit: "messy", waiting: [0, 0] },
  ],
  [
    "H23",
    ["Willpower", "Clean"],
    "N10 N3 H10",
    [{ reroll: [[2, 10]] }],
    null,
    { net: 5, word: "Messy crit", crit: "messy", waiting: [2, 1] },
  ],
  [
    "H24",
    [],
    "N10",
    [{ bonus: "N6" }, { reroll: [[0, 10]] }],
    null,
    { net: 2, word: "Success", waiting: [1, 0] },
  ],
  ["H25", [], "N10", [{ reroll: [[0, 10]] }], null, { net: 1, word: "Success", waiting: [1, 0] }],
  ["H26", [], "N10", [{ reroll: [[0, 4]] }], null, { net: 0, word: "Failure", waiting: [0, 0] }],
  [
    "H27",
    [],
    "N10",
    [{ bonus: "N8" }, { reroll: [[0, 4]] }],
    null,
    { net: 1, word: "Success", waiting: [0, 0] },
  ],
  [
    "H28",
    [],
    "N10 N10",
    [{ bonus: "N7" }, { reroll: [[0, 3]] }],
    null,
    { net: 2, word: "Success", waiting: [1, 0] },
  ],
  [
    "H29",
    [],
    "N10 N10",
    [{ bonus: "N7" }, { reroll: [[1, 3]] }],
    null,
    { net: 2, word: "Success", waiting: [0, 0] },
  ],
])("%s: %j off, %s", (id, names, ...rest) => check(off(...names), [id, ...rest]));

test("H30: a roll keeps its own rules when the chronicle switches them", () => {
  const roll = start(HOMEBREW, "N10 N10 H10");
  // The chronicle's next roll already has the new rules.
  expect(start(DEFAULT_V5, "N10").rules).toEqual(DEFAULT_V5);
  const after = bonus(roll, "H1");
  expect(after.rules).toEqual(HOMEBREW);
  expectBoth(after, null, { net: 4, word: "Clean crit", crit: "clean", waiting: [2, 0] });
});

type SixteenCase = [
  id: string,
  off: Short[],
  net: 3 | 5,
  crit: "clean" | "messy",
  waiting: 0 | 3,
  secondReroll: boolean,
];
test.each<SixteenCase>([
  ["H31", [], 3, "clean", 3, true],
  ["H32", ["Skulls"], 5, "clean", 3, true],
  ["H33", ["Bonus"], 3, "clean", 0, true],
  ["H34", ["Willpower"], 3, "clean", 3, false],
  ["H35", ["Clean"], 3, "messy", 3, true],
  ["H36", ["Skulls", "Bonus"], 5, "clean", 0, true],
  ["H37", ["Skulls", "Willpower"], 5, "clean", 3, false],
  ["H38", ["Skulls", "Clean"], 5, "messy", 3, true],
  ["H39", ["Bonus", "Willpower"], 3, "clean", 0, false],
  ["H40", ["Bonus", "Clean"], 3, "messy", 0, true],
  ["H41", ["Willpower", "Clean"], 3, "messy", 3, false],
  ["H42", ["Skulls", "Bonus", "Willpower"], 5, "clean", 0, false],
  ["H43", ["Skulls", "Bonus", "Clean"], 5, "messy", 0, true],
  ["H44", ["Skulls", "Willpower", "Clean"], 5, "messy", 3, false],
  ["H45", ["Bonus", "Willpower", "Clean"], 3, "messy", 0, false],
  ["H46", ["Skulls", "Bonus", "Willpower", "Clean"], 5, "messy", 0, false],
])("%s: %j off, one roll under every set", (_id, names, net, crit, waiting, second) => {
  const roll = start(off(...names), "N10 N10 H10 N1 H1");
  expectBoth(roll, 6, {
    net,
    // The table: minor success at net 3, bestial at net 5.
    word: net === 3 ? "Minor success" : "Bestial failure",
    crit,
    margin: net - 6,
    waiting: waiting === 3 ? [2, 1] : [0, 0],
    canReroll: true,
  });
  // Places: H10 H1 N10 N10 N1.
  const once = step(roll, { reroll: [[4, 7]] });
  expect(storyteller(once, visible(6)).canReroll).toBe(second);
  step(once, second ? { reroll: [[4, 8]] } : { refused: [[4, 8]], reason: "no-reroll-left" });
});

// ---- Section 14, homebrew. "Names the weapon" is a damage of null: the engine gives no total.

type WeaponCase = [
  id: string,
  dice: string,
  difficulty: Difficulty,
  weapon: number | null,
  damage: number | null,
  word: Word,
];
test.each<WeaponCase>([
  ["K1", "N6 N7 N8 N9", visible(2), 2, 4, "Success"],
  ["K2", "N6 N7", visible(2), 1, 1, "Success"],
  ["K3", "N6 N7", visible(3), 3, null, "Failure"],
  ["K4", "N10 N10", visible(5), 2, null, "Minor success"],
  ["K5", "N6 N7 N8 N9", hidden(2), 2, 4, "Success"],
  ["K6", "N6", hidden(2), 2, null, "Failure"],
  ["K7", "N6 N7 N8", "table", 2, null, "Net score"],
  ["K8", "N6 N7 N8", null, 2, null, "Success"],
  ["K8", "N6 N7 N8", visible(1), 2, 4, "Success"],
  ["K9", "N10 N6", visible(2), 1, 1, "Success"],
  ["K10", "N6 N7 N8", visible(1), null, null, "Success"],
  ["K11", "N6 N7 N8", visible(1), 0, 2, "Success"],
  ["K12", "N10 N10", visible(1), 2, 5, "Clean crit"],
])("%s: %s with difficulty %j and weapon %j", (_id, dice, difficulty, weapon, damage, word) => {
  const roll = start(HOMEBREW, dice);
  expect(storyteller(roll, difficulty, weapon)).toMatchObject({ damage, word });
  const shown = player(roll, difficulty, weapon);
  if (typeof difficulty === "object" && difficulty?.hidden) {
    expect(shown.word).toBe("Net score");
    expect(shown).not.toHaveProperty("damage");
  } else {
    expect(shown).toMatchObject({ damage, word });
  }
});

test("K9: the damage follows bonus dice", () => {
  const roll = play(HOMEBREW, "N10 N6", { bonus: "N7" });
  expect(storyteller(roll, visible(2), 1).damage).toBe(2);
  expect(player(roll, visible(2), 1).damage).toBe(2);
});

// ---- docs/spec/dice.md.

test("DICE-5: the same input gives the same output, without chance or clock", () => {
  const forbidden = () => {
    throw new Error("the engine used chance or the clock");
  };
  const spies = [
    vi.spyOn(Math, "random").mockImplementation(forbidden),
    vi.spyOn(Date, "now").mockImplementation(forbidden),
    vi.spyOn(crypto, "getRandomValues").mockImplementation(forbidden),
  ];
  try {
    const run = () => {
      const roll = play(HOMEBREW, "N10 N1 H10", { bonus: "N10 H2" }, { reroll: [[2, 7]] });
      return [roll, storyteller(roll, hidden(3), 1), player(roll, hidden(3), 1)];
    };
    expect(run()).toStrictEqual(run());
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
});

test("DICE-5: no step changes the roll it was given", () => {
  const roll = start(HOMEBREW, "N10 N1 H10");
  const before = structuredClone(roll);
  bonus(roll, "N10 H2");
  step(roll, { reroll: [[2, 7]] });
  storyteller(roll, visible(2), 1);
  player(roll, hidden(2), 1);
  expect(roll).toEqual(before);
});

test("DICE-6: every die shows the face that was passed in", () => {
  const all = "N1 N2 N3 N4 N5 N6 N7 N8 N9 N10 H1 H2 H3 H4 H5 H6 H7 H8 H9 H10";
  const oneToTen = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((face) => [face]);
  expect(start(HOMEBREW, all).dice.map((die) => die.faces)).toEqual([...oneToTen, ...oneToTen]);
});

test("DICE-7: start, bonus dice, reroll and both scores work on one roll", () => {
  const roll = play(HOMEBREW, "N10 N2 H7", { bonus: "N8" }, { reroll: [[2, 9]] });
  expectBoth(roll, 3, { net: 4, word: "Success", margin: 1, waiting: [0, 0] });
});

test("DICE-8: a roll holds its rules, every die with every face, and the number of rerolls", () => {
  const roll = play(off("Clean"), "N10 N1 H10", { bonus: "H10" }, { reroll: [[2, 7]] });
  expect(roll).toEqual({
    rules: off("Clean"),
    rerolls: 1,
    dice: [
      { kind: "hunger", bonusOf: null, faces: [10], waiting: false },
      { kind: "normal", bonusOf: null, faces: [10], waiting: true },
      { kind: "normal", bonusOf: null, faces: [1, 7], waiting: false },
      { kind: "hunger", bonusOf: 0, faces: [10], waiting: true },
    ],
  });
});

test("DICE-8: bonus dice of both kinds in one step each know the die that offered them", () => {
  const roll = play(HOMEBREW, "N10 N10 H10", { bonus: "N3 N4 H5" });
  const added = roll.dice.slice(3).filter((die) => !die.waiting);
  expect(added).toHaveLength(3);
  expect(added).toEqual(
    expect.arrayContaining([
      { kind: "hunger", bonusOf: 0, faces: [5], waiting: false },
      { kind: "normal", bonusOf: 1, faces: [3], waiting: false },
      { kind: "normal", bonusOf: 2, faces: [4], waiting: false },
    ]),
  );
  expect(roll.dice.slice(0, 3).map((die) => die.waiting)).toEqual([false, false, false]);
});

test("DICE-9: the full result holds everything", () => {
  const roll = play(HOMEBREW, "N10 N10 H10 N1 H1", { reroll: [[4, 5]] });
  expect(storyteller(roll, hidden(6), 2)).toStrictEqual({
    word: "Minor success",
    net: 3,
    successes: 3,
    fails: 1,
    skulls: 1,
    allSkulls: 2,
    skullRerolled: true,
    crits: 3,
    pairs: 1,
    crit: "clean",
    waiting: { normal: 2, hunger: 1 },
    canReroll: true,
    difficulty: { value: 6, hidden: true },
    passed: "minor",
    margin: -3,
    bestial: false,
    bestialIfItFails: false,
    onlyStorytellerSeesBestial: false,
    damage: null,
  } satisfies StorytellerScore);
});

/** A refusal with its reason, or any reason where the interface leaves two that fit. */
const refused = (reason?: Refusal) => ({ ok: false, reason: reason ?? expect.any(String) });

test.each([0, 11, -1, 2.5, Number.NaN])("DICE-10: face %d is refused in every step", (face) => {
  const roll = start(HOMEBREW, "N10 H10");
  const before = structuredClone(roll);
  expect(startRoll(HOMEBREW, [face], [5])).toEqual(refused("bad-face"));
  expect(startRoll(HOMEBREW, [5], [6, face])).toEqual(refused("bad-face"));
  expect(rollBonusDice(roll, [face], [])).toEqual(refused("bad-face"));
  expect(rollBonusDice(roll, [], [face])).toEqual(refused("bad-face"));
  expect(reroll(roll, [1], [face])).toEqual(refused("bad-face"));
  expect(roll).toEqual(before);
});

test("DICE-10: a roll without any die is refused", () => {
  expect(startRoll(HOMEBREW, [], [])).toEqual(refused());
});

test.each<[string, number[], number[], Refusal?]>([
  ["none are asked for", [], []],
  ["more normal ones than wait", [], [5, 5, 5], "not-that-many-waiting"],
  ["more hunger ones than wait", [5, 5], [], "not-that-many-waiting"],
  ["enough of one kind, too many of the other", [5, 5], [5], "not-that-many-waiting"],
])("DICE-10: bonus dice are refused: %s", (_what, hunger, normal, reason) => {
  const roll = start(HOMEBREW, "N10 N10 H10");
  const before = structuredClone(roll);
  expect(rollBonusDice(roll, hunger, normal)).toEqual(refused(reason));
  expect(roll).toEqual(before);
});

test("DICE-10: bonus dice are refused when the rule is off", () => {
  expect(rollBonusDice(start(off("Bonus"), "N10"), [], [5])).toEqual(
    refused("not-that-many-waiting"),
  );
});

// Places: H2 N3 N4 N5 N6.
test.each<[string, number[], number[], Refusal?]>([
  ["no die", [], []],
  ["more than 3 dice", [1, 2, 3, 4], [7, 7, 7, 7]],
  ["a hunger die among normal ones", [1, 0], [7, 7], "hunger-die"],
  ["the same die twice", [1, 1], [7, 7], "bad-choice-of-dice"],
  ["a die after the last one", [5], [7], "bad-choice-of-dice"],
  ["a place below 0", [-1], [7], "bad-choice-of-dice"],
  ["a place that is not whole", [1.5], [7], "bad-choice-of-dice"],
  ["fewer faces than dice", [1, 2], [7], "wrong-number-of-faces"],
  ["more faces than dice", [1], [7, 7], "wrong-number-of-faces"],
])("DICE-10: a reroll is refused: %s", (_what, picked, newFaces, reason) => {
  const roll = start(HOMEBREW, "H2 N3 N4 N5 N6");
  const before = structuredClone(roll);
  expect(reroll(roll, picked, newFaces)).toEqual(refused(reason));
  expect(roll).toEqual(before);
});

test("DICE-10: a reroll that the rules no longer allow is refused", () => {
  play(
    off("Willpower"),
    "N3 N4",
    { reroll: [[0, 7]] },
    { refused: [[1, 7]], reason: "no-reroll-left" },
  );
});

test.each([0, -1, 1.5, Number.NaN])("DICE-10: difficulty %d is refused", (value) => {
  const roll = start(HOMEBREW, "N6");
  for (const difficulty of [visible(value), hidden(value)]) {
    expect(scoreForStoryteller(roll, difficulty)).toEqual(refused("bad-difficulty"));
    expect(scoreForPlayer(roll, difficulty)).toEqual(refused("bad-difficulty"));
  }
});

test("DICE-39: the offer of a rerolled 10 goes when the reroll is made, not before", () => {
  const roll = start(HOMEBREW, "N10 N10 N3 N4");
  const kept = step(roll, {
    refused: [
      [0, 5],
      [1, 5],
      [2, 5],
      [3, 5],
    ],
  });
  expect(storyteller(kept, null).waiting).toEqual({ normal: 2, hunger: 0 });
  const made = step(roll, { reroll: [[0, 5]] });
  expect(made.dice.map((die) => die.waiting)).toEqual([false, true, false, false]);
  expect(storyteller(made, null).waiting).toEqual({ normal: 1, hunger: 0 });
});

const someDice = ["N6 N7", "N3", "N3 H1", "N7 H1", "N1", "N10 N10 H1", "N10 H10", "N10 N10 N1"];
const ruleSets = [HOMEBREW, DEFAULT_V5, off("Skulls"), off("Bonus", "Willpower", "Clean")];
const someRolls = () => ruleSets.flatMap((rules) => someDice.map((dice) => start(rules, dice)));

test("DICE-43: with a hidden difficulty the engine leaves the keys out, not only empty", () => {
  for (const roll of someRolls()) {
    const shown: PlayerScore = player(roll, hidden(2), 1);
    expect(Object.keys(shown).sort()).toEqual(playerKeys(roll.rules, true));
    expect(shown).toMatchObject({ difficulty: "hidden", bestialIfItFails: false });
  }
});

test("DICE-44: a player receives counts, net score and crit flag under every difficulty", () => {
  for (const roll of someRolls()) {
    for (const difficulty of [null, "table", visible(2), hidden(2)] satisfies Difficulty[]) {
      const isHidden = typeof difficulty === "object" && difficulty?.hidden === true;
      const shown = player(roll, difficulty, 1);
      expect(Object.keys(shown).sort()).toEqual(playerKeys(roll.rules, isHidden));
      const { word: _word, ...all } = storyteller(roll, difficulty, 1);
      const counts = COUNTS.filter((key) => key !== "word");
      expect(shown).toMatchObject(
        Object.fromEntries(Object.entries(all).filter(([key]) => counts.includes(key))),
      );
    }
  }
});

test("DICE-45: the number of a hidden difficulty changes nothing that a player receives", () => {
  for (const roll of someRolls()) {
    const first = player(roll, hidden(1), 2);
    for (let value = 2; value <= 20; value++) {
      const other = player(roll, hidden(value), 2);
      expect(other).toStrictEqual(first);
      // Also the order of the keys.
      expect(JSON.stringify(other)).toBe(JSON.stringify(first));
    }
  }
});

test("DICE-81: 3 successes, 1 fail, 1 skull, 1 crit", () => {
  const counts = (rules: ScoringRules) => storyteller(start(rules, "N10 N7 N6 N3 N1"), null);
  expect(counts(HOMEBREW)).toMatchObject({ successes: 3, fails: 1, skulls: 1, crits: 1 });
  // Section 1 of the dice rules: with "Skulls subtract" off, a normal 1 is a fail and no skull.
  expect(counts(DEFAULT_V5)).toMatchObject({ successes: 3, fails: 2, skulls: 0, crits: 1 });
});

test("DICE-91: a roll keeps its rules for all later steps", () => {
  const homebrew = play(HOMEBREW, "N10 N1", { bonus: "N3" }, { reroll: [[1, 2]] });
  expect(homebrew.rules).toEqual(HOMEBREW);
  expectBoth(step(homebrew, { reroll: [[2, 6]] }), null, {
    net: 1,
    word: "Success",
    skulls: [0, 1],
    canReroll: true,
  });
  const v5 = play(
    DEFAULT_V5,
    "N10 N1",
    { reroll: [[1, 10]] },
    { refused: [[1, 2]], reason: "no-reroll-left" },
  );
  expect(v5.rules).toEqual(DEFAULT_V5);
  expectBoth(v5, null, { net: 4, word: "Clean crit", crit: "clean", waiting: [0, 0] });
});
