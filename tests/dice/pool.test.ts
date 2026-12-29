// Pools, Rouse checks and Remorse rolls: docs/dice-rules.md, sections 3, 4, 8 and 9.
import { describe, expect, test } from "vitest";
import {
  type AttributeName,
  buildPool,
  type Picks,
  type PoolPart,
  type Refusal,
  remorseDice,
  remorseRoll,
  rouseCheck,
  splitPool,
  type Trait,
} from "@/dice/engine";

// The example character. The rules name no Blood Potency for it; 1 adds nothing to a Discipline.
const dexterity = { name: "Dexterity", dots: 3 } as const;
const manipulation = { name: "Manipulation", dots: 2 } as const;
const stealth: Trait = {
  id: "stealth",
  name: "Stealth",
  kind: "skill",
  dots: 2,
  hasSpecialty: true,
};
const brawl: Trait = { id: "brawl", name: "Brawl", kind: "skill", dots: 0, hasSpecialty: false };
const auspex: Trait = { id: "auspex", name: "Auspex", kind: "discipline", dots: 2 };
const haven: Trait = { id: "haven", name: "Haven", kind: "background", dots: 3 };
const meritTrait: Trait = { id: "merit", name: "A merit", kind: "merit", dots: 1 };
const flawTrait: Trait = { id: "flaw", name: "A flaw", kind: "flaw", dots: 1 };
const merit = { id: "merit", name: "A merit", dice: 2 };
const secondMerit = { id: "merit-2", name: "Second merit", dice: 1 };
const flaw = { id: "flaw", name: "A flaw", dice: -1 };
const background = { id: "background", name: "A background", dice: 0 };

const base: Picks = {
  attribute: dexterity,
  traits: [stealth],
  specialtyTicked: false,
  bloodPotency: 1,
  entries: [],
  modifier: 0,
  fullTrackersTakeNoDice: true,
  health: { boxes: 5, superficial: 0, aggravated: 0 },
  willpower: { boxes: 4, superficial: 0, aggravated: 0 },
};

const part = (kind: PoolPart["kind"], dice: number, name: string | null = null): PoolPart => ({
  kind,
  name,
  dice,
});
const DEX = part("attribute", 3, "Dexterity");
const MAN = part("attribute", 2, "Manipulation");
const STEALTH = part("trait", 2, "Stealth");
const MERIT = part("entry", 2, "A merit");

const pool = (picks: Partial<Picks>) => buildPool({ ...base, ...picks });

type PoolCase = [id: string, what: string, picks: Partial<Picks>, dice: number, parts: PoolPart[]];

const poolCases: PoolCase[] = [
  ["P1", "an attribute plus an optional skill", {}, 5, [DEX, STEALTH]],
  ["P2", "a ticked entry adds its dice", { entries: [merit] }, 7, [DEX, STEALTH, MERIT]],
  [
    "P3",
    "dice below 0 are taken away",
    { entries: [merit, flaw] },
    6,
    [DEX, STEALTH, MERIT, part("entry", -1, "A flaw")],
  ],
  [
    "P4",
    "an entry with no dice leaves the pool alone",
    { entries: [background] },
    5,
    [DEX, STEALTH],
  ],
  [
    "P5",
    "the modifier takes dice away",
    { entries: [merit], modifier: -2 },
    5,
    [DEX, STEALTH, MERIT, part("modifier", -2)],
  ],
  [
    "P6",
    "a ticked specialty adds 1 die",
    { specialtyTicked: true },
    6,
    [DEX, STEALTH, part("specialty", 1)],
  ],
  [
    "P7",
    "a skill without a specialty adds nothing for it",
    { traits: [brawl], specialtyTicked: true },
    3,
    [DEX, part("trait", 0, "Brawl")],
  ],
  [
    "P8",
    "a Discipline takes the place of the skill",
    { traits: [auspex], bloodPotency: 1 },
    5,
    [DEX, part("trait", 2, "Auspex")],
  ],
  [
    "P9",
    "Blood Potency adds its Discipline bonus",
    { traits: [auspex], bloodPotency: 2 },
    6,
    [DEX, part("trait", 2, "Auspex"), part("blood-potency", 1)],
  ],
  [
    "P10",
    "a background takes the place of the skill",
    { traits: [haven] },
    6,
    [DEX, part("trait", 3, "Haven")],
  ],
  [
    "P10",
    "a background is rolled alone",
    { attribute: null, traits: [haven] },
    3,
    [part("trait", 3, "Haven")],
  ],
  [
    "P11",
    "a merit rolled for its dots does not add its dice as well",
    { traits: [meritTrait], entries: [merit] },
    4,
    [DEX, part("trait", 1, "A merit")],
  ],
  [
    "P12",
    "the dice of every ticked entry add up",
    { entries: [merit, secondMerit] },
    8,
    [DEX, STEALTH, MERIT, part("entry", 1, "Second merit")],
  ],
  [
    "E6",
    "a sum of 0 becomes one die",
    { modifier: -5 },
    1,
    [DEX, STEALTH, part("modifier", -5), part("smallest-pool", 1)],
  ],
  [
    "E6",
    "a sum below 0 becomes one die",
    { modifier: -10 },
    1,
    [DEX, STEALTH, part("modifier", -10), part("smallest-pool", 6)],
  ],
  ["E6", "a sum of 1 is not raised", { modifier: -4 }, 1, [DEX, STEALTH, part("modifier", -4)]],
];

// Section 3, part 3.
test("P9: the Discipline bonus at each Blood Potency, and only for a Discipline", () => {
  for (const [bloodPotency, bonus] of [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5].entries()) {
    expect(pool({ traits: [auspex], bloodPotency })).toMatchObject({ value: { pool: 5 + bonus } });
    expect(pool({ bloodPotency })).toMatchObject({ value: { pool: 5 } });
  }
});

const health = (superficial: number, aggravated = 0) => ({ boxes: 5, superficial, aggravated });
const willpower = (superficial: number) => ({ boxes: 4, superficial, aggravated: 0 });
const social = { attribute: manipulation };
const HEALTH_FULL = part("health-full", -2);
const WILLPOWER_FULL = part("willpower-full", -2);

const fullCases: PoolCase[] = [
  ["F1", "Health 5 superficial", { health: health(5) }, 3, [DEX, STEALTH, HEALTH_FULL]],
  [
    "F2",
    "Health 3 superficial and 2 aggravated",
    { health: health(3, 2) },
    3,
    [DEX, STEALTH, HEALTH_FULL],
  ],
  ["F3", "one empty Health box", { health: health(4) }, 5, [DEX, STEALTH]],
  ["F4", "full Health, social roll", { ...social, health: health(5) }, 4, [MAN, STEALTH]],
  [
    "F5",
    "full Willpower, social roll",
    { ...social, willpower: willpower(4) },
    2,
    [MAN, STEALTH, WILLPOWER_FULL],
  ],
  ["F6", "full Willpower, physical roll", { willpower: willpower(4) }, 5, [DEX, STEALTH]],
  [
    "F7",
    "both full, never more than 2 dice",
    { health: health(5), willpower: willpower(4) },
    3,
    [DEX, STEALTH, HEALTH_FULL],
  ],
  [
    "F8",
    "both full, no attribute",
    { attribute: null, traits: [haven], health: health(5), willpower: willpower(4) },
    3,
    [part("trait", 3, "Haven")],
  ],
  [
    "F9",
    "full Health and modifier −4",
    { health: health(5), modifier: -4 },
    1,
    [DEX, STEALTH, HEALTH_FULL, part("modifier", -4), part("smallest-pool", 2)],
  ],
  [
    "F10",
    "full Health, rule on",
    { health: health(5), fullTrackersTakeNoDice: true },
    5,
    [DEX, STEALTH],
  ],
  [
    "F11",
    "both full, rule on",
    { ...social, health: health(5), willpower: willpower(4), fullTrackersTakeNoDice: true },
    4,
    [MAN, STEALTH],
  ],
];

const allPoolCases: PoolCase[] = [
  ...poolCases,
  ...fullCases.map(
    ([id, what, picks, dice, parts]): PoolCase => [
      id,
      what,
      { fullTrackersTakeNoDice: false, ...picks },
      dice,
      parts,
    ],
  ),
];

test.each(allPoolCases)("%s: %s", (_id, _what, picks, dice, parts) => {
  expect(pool(picks)).toEqual({ ok: true, value: { pool: dice, parts } });
});

const physical: AttributeName[] = ["Strength", "Dexterity", "Stamina"];
const others: AttributeName[] = [
  "Charisma",
  "Manipulation",
  "Composure",
  "Intelligence",
  "Wits",
  "Resolve",
];
const fullTracker = (name: AttributeName, tracker: Partial<Picks>) =>
  pool({ attribute: { name, dots: 3 }, fullTrackersTakeNoDice: false, ...tracker });

test.each(physical)("F1, F6: %s loses dice to full Health only", (name) => {
  expect(fullTracker(name, { health: health(5) })).toMatchObject({ value: { pool: 3 } });
  expect(fullTracker(name, { willpower: willpower(4) })).toMatchObject({ value: { pool: 5 } });
});

test.each(others)("F4, F5: %s loses dice to full Willpower only", (name) => {
  expect(fullTracker(name, { health: health(5) })).toMatchObject({ value: { pool: 5 } });
  expect(fullTracker(name, { willpower: willpower(4) })).toMatchObject({ value: { pool: 3 } });
});

test("E4: hunger dice are never more than the pool", () => {
  expect(splitPool(3, 4)).toEqual({ hunger: 3, normal: 0 });
  expect(splitPool(4, 4)).toEqual({ hunger: 4, normal: 0 });
  expect(splitPool(5, 2)).toEqual({ hunger: 2, normal: 3 });
  expect(splitPool(5, 0)).toEqual({ hunger: 0, normal: 5 });
});

// Hunger starts at 2.
type RouseCase = [
  id: string,
  what: string,
  forPower: boolean,
  secondDieAllowed: boolean,
  faces: number[],
  hunger: number,
];
test.each<RouseCase>([
  ["R1", "a skull raises Hunger by 1", false, false, [1], 3],
  ["R2", "5 still raises Hunger", false, false, [5], 3],
  ["R3", "6 is a success", false, false, [6], 2],
  ["R4", "a 10 does nothing more", false, false, [10], 2],
  ["R5", "the second face counts", true, true, [3, 7], 2],
  ["R6", "two low faces raise Hunger by only 1", true, true, [3, 4], 3],
  ["R7", "no second die after a success", true, true, [8], 2],
  ["R8", "no second die without such a power", false, true, [3], 3],
])("%s: %s", (_id, _what, forPower, secondDieAllowed, faces, hunger) => {
  expect(rouseCheck({ hunger: 2, forPower, secondDieAllowed, faces })).toEqual({
    ok: true,
    value: { needsSecondFace: false, hunger },
  });
});

test.each([1, 5])("R5, R6: a first %i for such a power asks for a second face", (face) => {
  expect(rouseCheck({ hunger: 2, forPower: true, secondDieAllowed: true, faces: [face] })).toEqual({
    ok: true,
    value: { needsSecondFace: true },
  });
});

test("R7, R8: a second face that no rule allows is refused", () => {
  for (const check of [
    { forPower: true, faces: [8, 7] },
    { forPower: false, faces: [3, 7] },
  ]) {
    expect(rouseCheck({ hunger: 2, secondDieAllowed: true, ...check })).toMatchObject({
      ok: false,
    });
  }
});

test("R9: refused when the Blood Potency allows no second die", () => {
  expect(rouseCheck({ hunger: 2, forPower: true, secondDieAllowed: false, faces: [] })).toEqual({
    ok: false,
    reason: "no-second-die",
  });
});

test.each<[string, string, number, number[], number]>([
  ["M1", "one success is enough", 2, [2, 6], 6],
  ["M2", "5 is not a success", 2, [5, 5], 5],
  ["M3", "there is always one die", 0, [7], 6],
  ["M4", "skulls do not cancel the success", 3, [1, 1, 8], 6],
])("%s: %s", (_id, _what, emptyBoxes, faces, humanity) => {
  expect(remorseDice(emptyBoxes)).toBe(faces.length);
  expect(remorseRoll({ emptyBoxes, humanity: 6, faces })).toEqual({
    ok: true,
    value: { humanity },
  });
});

describe("DICE-10", () => {
  test.each<[string, Partial<Picks>, Refusal]>([
    ["nothing is picked", { attribute: null, traits: [] }, "nothing-to-roll"],
    ["a skill without an attribute", { attribute: null }, "nothing-to-roll"],
    ["a Discipline without an attribute", { attribute: null, traits: [auspex] }, "nothing-to-roll"],
    ["two other traits", { traits: [stealth, haven] }, "two-traits"],
    ["a flaw with an attribute", { traits: [flawTrait] }, "flaw"],
    ["a flaw alone", { attribute: null, traits: [flawTrait] }, "flaw"],
  ])("DICE-10: a pool is refused: %s", (_what, picks, reason) => {
    expect(pool(picks)).toEqual({ ok: false, reason });
  });

  test.each([0, 11, -1, 2.5, Number.NaN])("DICE-10: face %d is refused in checks", (face) => {
    const refused = { ok: false, reason: "bad-face" };
    const check = { hunger: 2, forPower: true, secondDieAllowed: true };
    expect(rouseCheck({ ...check, faces: [face] })).toEqual(refused);
    expect(rouseCheck({ ...check, faces: [3, face] })).toEqual(refused);
    expect(remorseRoll({ emptyBoxes: 2, humanity: 6, faces: [6, face] })).toEqual(refused);
  });

  test("DICE-10: a wrong number of faces is refused in checks", () => {
    const refused = { ok: false, reason: "wrong-number-of-faces" };
    const check = { hunger: 2, forPower: false, secondDieAllowed: false };
    expect(rouseCheck({ ...check, faces: [] })).toEqual(refused);
    expect(remorseRoll({ emptyBoxes: 2, humanity: 6, faces: [6] })).toEqual(refused);
    expect(remorseRoll({ emptyBoxes: 2, humanity: 6, faces: [6, 6, 6] })).toEqual(refused);
    expect(remorseRoll({ emptyBoxes: 0, humanity: 6, faces: [] })).toEqual(refused);
  });
});
