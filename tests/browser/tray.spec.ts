import type { Locator, Page } from "@playwright/test";
import { expect, openSite, origin, sitePassword, stubRolls, test } from "./open-site";

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: true });
const field = (page: Page, name: string) => page.getByRole("textbox", { name, exact: true });
const result = (page: Page) => page.getByRole("region", { name: "Result" });
const diceList = (page: Page) =>
  result(page).getByRole("list", { name: /^\d+ (die|dice) rolled$/ });

async function set(page: Page, numbers: Record<string, string>) {
  for (const [name, value] of Object.entries(numbers)) await field(page, name).fill(value);
}

/** Presses with the keyboard. That also works on a button that is off, which must do nothing. */
async function press(locator: Locator) {
  await locator.focus();
  await expect(locator).toBeFocused();
  await locator.press("Enter");
}

/** Presses with the mouse and holds for a moment, so that a page that moves would lose the press. */
async function hold(page: Page, locator: Locator) {
  await locator.hover();
  await page.mouse.down();
  await page.waitForTimeout(150);
  await page.mouse.up();
}

const anyNote = /The (most|least) is/;
const most = (limit: string) => `The most is ${limit}, so we changed it to ${limit}.`;
const least = (limit: string) => `The least is ${limit}, so we changed it to ${limit}.`;
const noNote = (page: Page) => expect(page.getByText(anyNote)).toHaveCount(0);
/** The modifier 10 may stand as "10" or "+10", in its field and in its note. */
const asShown = (text: string) =>
  new RegExp(text.replaceAll(".", "\\.").replaceAll(/(?<!−)\b10\b/g, "\\+?10"));

/** The note belongs to its field, and is spoken when the reader is done (ARCH-73). */
async function expectNote(page: Page, name: string, text: string) {
  const note = asShown(text);
  await expect(field(page, name)).toHaveAccessibleDescription(note);
  await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
  const polite = page.locator('[aria-live="polite"]').filter({ hasText: note });
  await expect(polite.filter({ visible: true })).not.toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: anyNote })).toHaveCount(0);
}

async function expectDice(page: Page, names: string[]) {
  const dice = diceList(page).getByRole("img");
  await expect(dice).toHaveCount(names.length);
  for (const [place, name] of names.entries()) {
    await expect(dice.nth(place)).toHaveAccessibleName(name);
  }
}

async function expectResult(page: Page, ...texts: string[]) {
  for (const text of texts) await expect(result(page)).toContainText(text);
}

test.beforeEach(async ({ context, page }) => {
  await openSite(context);
  await page.goto("/dice-tray", { waitUntil: "networkidle" });
});

test("DICE-15, DICE-19, DICE-1: the tray starts with homebrew and its numbers, and says that nothing is saved", async ({
  page,
}) => {
  await expect(page.getByRole("radio", { name: "Homebrew dice" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Default V5 dice" })).not.toBeChecked();
  for (const [name, value] of [
    ["Dice", "5"],
    ["Hunger", "2"],
    ["Modifier", "0"],
    ["Difficulty", "None"],
  ] as const) {
    await expect(field(page, name)).toHaveValue(value);
  }
  await expect(button(page, "Roll 5 dice")).toBeVisible();
  await expect(page.getByText("Rolls are not saved.")).toBeVisible();
  await expect(result(page)).toContainText("No roll yet");
  await expect(page.getByRole("link", { name: "Read the homebrew rules" })).toBeVisible();
});

test("DICE-1: a roll leaves nothing in the browser", async ({ context, page }) => {
  await stubRolls(page, [7, 1, 10, 7, 3]);
  await button(page, "Roll 5 dice").click();
  await expectResult(page, "Success");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  expect((await context.cookies()).map((cookie) => cookie.name)).toEqual(["v5-site"]);
  await page.reload();
  await expect(result(page)).toContainText("No roll yet");
});

test("DICE-15, DICE-16, DICE-18, ARCH-78: a stepper stops at its limit, and its button stays reachable", async ({
  page,
}) => {
  for (const [name, low, second, nextToHigh, high] of [
    ["Dice", "1", "2", "29", "30"],
    ["Hunger", "0", "1", "4", "5"],
    ["Modifier", "−10", "−9", "9", "10"],
    ["Difficulty", "None", "1", "19", "20"],
  ] as const) {
    const lower = button(page, `Lower ${name}`);
    const raise = button(page, `Raise ${name}`);
    // The modifier 10 may stand as "10" or "+10".
    const shows = (value: string) =>
      expect(field(page, name)).toHaveValue(new RegExp(`^\\+?${value}$`));

    await field(page, name).fill(second);
    await press(lower);
    await shows(low);
    await expect(lower).toHaveAttribute("aria-disabled", "true");
    await press(lower);
    await shows(low);
    await press(raise);
    await shows(second);

    await field(page, name).fill(nextToHigh);
    await expect(lower).not.toHaveAttribute("aria-disabled", "true");
    await press(raise);
    await shows(high);
    await expect(raise).toHaveAttribute("aria-disabled", "true");
    await press(raise);
    await shows(high);
  }
});

test("DICE-15, DICE-16, DICE-18, ARCH-73, ARCH-78: a text that is not a number is explained, and Roll waits", async ({
  page,
}) => {
  const sent = await stubRolls(page, [7, 7, 7, 7, 7]);
  for (const [name, good, error] of [
    ["Dice", "5", /1 to 30/],
    ["Hunger", "2", /0 to 5/],
    ["Modifier", "0", /−10 to \+?10/],
    ["Difficulty", "None", /1 to 20/],
  ] as const) {
    for (const value of ["abc", "1.2.3", "1e3", "-", "."]) {
      await field(page, name).fill(value);
      await expect(field(page, name)).toHaveAttribute("aria-invalid", "true");
      await expect(field(page, name)).toHaveAccessibleDescription(error);
      await expect(page.getByRole("alert").filter({ hasText: error })).toBeVisible();
      const roll = button(page, /^Roll/);
      await expect(roll).toHaveAttribute("aria-disabled", "true");
      await expect(roll).toHaveAccessibleDescription(/^Correct the /);
      await press(roll);
      await expect(field(page, name)).toHaveValue(value);
    }
    await field(page, name).fill(good);
    await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
  }
  expect(sent).toEqual([]);
  await expect(button(page, "Roll 5 dice")).not.toHaveAttribute("aria-disabled", "true");
});

test("DICE-18, ARCH-73: a number that is too high changes at once, one that is too low once the field is left, with a note", async ({
  page,
}) => {
  for (const [name, good, typed, limit, note] of [
    ["Dice", "5", "31", "30", most("30")],
    ["Dice", "5", "-1", "1", least("1")],
    ["Hunger", "2", "6", "5", most("5")],
    ["Hunger", "2", "−1", "0", least("0")],
    ["Modifier", "0", "11", "10", most("10")],
    ["Modifier", "0", "-11", "−10", least("−10")],
    ["Difficulty", "None", "21", "20", most("20")],
    ["Difficulty", "4", "-1", "None", least("None")],
    ["Difficulty", "4", "−12", "None", least("None")],
    // Decimal numbers that are past the limit once they are rounded down.
    ["Dice", "5", "31.5", "30", most("30")],
    ["Hunger", "2", "-0.5", "0", least("0")],
    ["Modifier", "0", "-10,5", "−10", least("−10")],
    ["Difficulty", "None", "21,5", "20", most("20")],
  ] as const) {
    await field(page, name).fill("");
    // Key by key, 31.5 would already change at 31.
    if (/^[-−]/.test(typed)) await field(page, name).pressSequentially(typed);
    else await field(page, name).fill(typed);
    if (/^[-−]/.test(typed)) {
      await expect(field(page, name)).toHaveValue(typed);
      await noNote(page);
      await expect(button(page, /^Roll/)).not.toHaveAttribute("aria-disabled", "true");
      await page.keyboard.press("Tab");
    } else {
      await expect(field(page, name)).toBeFocused();
    }
    await expect(field(page, name)).toHaveValue(new RegExp(`^\\+?${limit}$`));
    await expectNote(page, name, note);
    await expect(button(page, /^Roll/)).not.toHaveAttribute("aria-disabled", "true");
    await field(page, name).fill(good);
    await noNote(page);
  }
  // Key by key: 3 is right, 31 is not.
  await field(page, "Dice").fill("");
  await field(page, "Dice").pressSequentially("31");
  await expect(field(page, "Dice")).toHaveValue("30");
  await expectNote(page, "Dice", most("30"));
});

test("DICE-18: a typed 0 or 0.5 changes only when the person leaves the field, and counts as the lowest until then", async ({
  page,
}) => {
  // For the difficulty, 0 means the same as "None", so nothing has to be said.
  for (const [name, lowest, typed] of [
    ["Dice", "1", "0"],
    ["Dice", "1", "0.5"],
    ["Difficulty", "None", "0"],
    ["Difficulty", "None", "0,5"],
  ] as const) {
    await field(page, name).fill(typed);
    if (name === "Dice") await expect(button(page, "Roll 1 die")).toBeVisible();
    await page.waitForTimeout(300); // A change that comes late would be wrong too.
    await expect(field(page, name)).toHaveValue(typed);
    await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
    await expect(button(page, /^Roll/)).not.toHaveAttribute("aria-disabled", "true");
    await noNote(page);

    // It became a right one.
    await field(page, name).fill("4");
    await page.keyboard.press("Tab");
    await expect(field(page, name)).toHaveValue("4");
    await noNote(page);

    await field(page, name).fill(typed);
    await page.keyboard.press("Tab");
    await expect(field(page, name)).toHaveValue(lowest);
    if (name === "Dice") await expectNote(page, name, least("1"));
    else await noNote(page);
    await field(page, name).fill("4");
    await noNote(page);
  }
});

// Every die shows 7. With the other fields at 5 dice, Hunger 2, modifier 0 and difficulty 4.
for (const [name, cases] of [
  [
    "Dice",
    [
      ["2.5", "2", 2, 2, "Failed by 2"],
      ["7,9", "7", 7, 2, "Passed by 3"],
      ["30.5", "30", 30, 2, "Passed by 26"],
    ],
  ],
  [
    "Hunger",
    [
      ["4.5", "4", 5, 4, "Passed by 1"],
      ["1,9", "1", 5, 1, "Passed by 1"],
      ["0.5", "0", 5, 0, "Passed by 1"],
      ["5.5", "5", 5, 5, "Passed by 1"],
    ],
  ],
  [
    "Modifier",
    [
      ["2.5", "2", 7, 2, "Passed by 3"],
      ["-2.5", "−3", 2, 2, "Failed by 2"],
      ["−1,5", "−2", 3, 2, "Failed by 1"],
      ["-0.5", "−1", 4, 2, "Passed by 0"],
      ["10.5", "10", 15, 2, "Passed by 11"],
    ],
  ],
  [
    "Difficulty",
    [
      ["2.5", "2", 5, 2, "Passed by 3"],
      ["6,9", "6", 5, 2, "Failed by 1"],
      ["20.5", "20", 5, 2, "Failed by 15"],
    ],
  ],
] as const) {
  test(`DICE-18, DICE-21: a decimal number for ${name} is rounded down and never blocks Roll`, async ({
    page,
  }) => {
    const sent = await stubRolls(page, ...cases.map(([, , count]) => new Array(count).fill(7)));
    for (const [typed, shown, count, hungerDice, margin] of cases) {
      const roll = button(page, `Roll ${count} dice`);
      const shows = new RegExp(`^\\+?${shown}$`);
      await set(page, { Dice: "5", Hunger: "2", Modifier: "0", Difficulty: "4" });
      for (const next of [() => hold(page, roll), () => page.keyboard.press("Tab")]) {
        // Another number first, so that an old one that still counts is noticed.
        await field(page, name).fill("3");
        await field(page, name).fill(typed);
        await expect(roll).toBeVisible();
        await expect(roll).not.toHaveAttribute("aria-disabled", "true");
        await expect(field(page, name)).toHaveValue(typed);
        await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
        await noNote(page);
        await next();
        await expect(field(page, name)).toHaveValue(shows);
        await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
        await noNote(page);
      }
      const dice = diceList(page);
      await expect(dice.getByRole("img")).toHaveCount(count);
      await expect(dice.getByRole("img", { name: /^Hunger die/ })).toHaveCount(hungerDice);
      await expectResult(page, margin);
    }
    expect(sent).toEqual(cases.map(([, , count]) => ({ dice: count })));
  });
}

test("DICE-18: a decimal number typed key by key keeps its point or comma", async ({ page }) => {
  for (const [name, typed, shown] of [
    ["Dice", "2.5", "2"],
    ["Hunger", "0,5", "0"],
    ["Modifier", "-2.5", "−3"],
    ["Difficulty", "2,5", "2"],
  ] as const) {
    await field(page, name).fill("");
    await field(page, name).pressSequentially(typed);
    await expect(field(page, name)).toHaveValue(typed);
    await page.keyboard.press("Tab");
    await expect(field(page, name)).toHaveValue(shown);
    await noNote(page);
  }
});

for (const width of [1280, 320]) {
  test(`DICE-18: right after typing 0, a press with the mouse still counts, ${width} pixels wide`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 720 });
    const sent = await stubRolls(page, [7], [7]);
    await set(page, { Hunger: "0", Dice: "0" });
    await hold(page, button(page, /^Roll/));
    await expectDice(page, ["Normal die, ankh"]);
    await expect(field(page, "Dice")).toHaveValue("1");
    expect(sent).toEqual([{ dice: 1 }]);

    // A difficulty of 0 is "None".
    await set(page, { Difficulty: "0" });
    await hold(page, button(page, /^Roll/));
    await expect.poll(() => sent).toEqual([{ dice: 1 }, { dice: 1 }]);
    await expect(field(page, "Difficulty")).toHaveValue("None");
    await expectResult(page, "Success");
    await expect(result(page)).not.toContainText(/(Passed|Failed) by/);

    for (const [name, from, to] of [
      ["Hunger", "2", "3"],
      ["Modifier", "0", /^\+?1$/],
      ["Difficulty", "4", "5"],
    ] as const) {
      await set(page, { [name]: from, Dice: "0" });
      await hold(page, button(page, `Raise ${name}`));
      await expect(field(page, name)).toHaveValue(to);
      await expect(field(page, "Dice")).toHaveValue("1");
      await expectNote(page, "Dice", least("1"));
    }
  });
}

test("DICE-18, ARCH-71: after typing 0, Tab and then Enter or Space roll 1 die", async ({
  page,
}) => {
  const sent = await stubRolls(page, [7], [3]);
  await set(page, { Hunger: "0" });
  for (const [key, die] of [
    ["Enter", "Normal die, ankh"],
    ["Space", "Normal die, blank"],
  ] as const) {
    await field(page, "Dice").fill("0");
    // Past "Raise Dice" and the three buttons and fields of the other numbers.
    for (let stop = 0; stop < 11; stop++) await page.keyboard.press("Tab");
    await expect(button(page, "Roll 1 die")).toBeFocused();
    await page.keyboard.press(key);
    await expectDice(page, [die]);
  }
  expect(sent).toEqual([{ dice: 1 }, { dice: 1 }]);
});

test("DICE-16, DICE-18, ARCH-78: + and − at a limit change nothing and say so", async ({
  page,
}) => {
  for (const [name, second, low, nextToHigh, high] of [
    ["Dice", "2", "1", "29", "30"],
    ["Hunger", "1", "0", "4", "5"],
    ["Modifier", "−9", "−10", "9", "10"],
    ["Difficulty", "1", "None", "19", "20"],
  ] as const) {
    for (const [side, start, limit, note] of [
      ["Lower", second, low, `The least is ${low}.`],
      ["Raise", nextToHigh, high, `The most is ${high}.`],
    ] as const) {
      const step = button(page, `${side} ${name}`);
      const shows = new RegExp(`^\\+?${limit}$`);
      await field(page, name).fill(start);
      // Reaching the limit is no reason for a note, neither with the button nor typed.
      await press(step);
      await expect(field(page, name)).toHaveValue(shows);
      await expect(step).toHaveAttribute("aria-disabled", "true");
      await noNote(page);
      await field(page, name).fill(limit);
      await page.keyboard.press("Tab");
      await noNote(page);

      await press(step);
      await expect(field(page, name)).toHaveValue(shows);
      await expectNote(page, name, note);
      await field(page, name).fill(start);
      await noNote(page);
    }
  }
});

test("DICE-18: a note goes when its number changes or with the next roll, and leaves the others alone", async ({
  page,
}) => {
  const sent = await stubRolls(page, new Array(40).fill(7));
  await set(page, { Dice: "31", Hunger: "6" });
  await expectNote(page, "Dice", most("30"));
  await expectNote(page, "Hunger", most("5"));

  await press(button(page, "Lower Hunger"));
  await expect(field(page, "Hunger")).toHaveValue("4");
  await expect(field(page, "Hunger")).not.toHaveAccessibleDescription(anyNote);
  await expectNote(page, "Dice", most("30"));

  // The short note takes the same place.
  await press(button(page, "Raise Dice"));
  await expectNote(page, "Dice", "The most is 30.");
  await expect(page.getByText(anyNote)).toHaveCount(1);

  // The error takes it too.
  await field(page, "Dice").fill("abc");
  await expect(page.getByRole("alert").filter({ hasText: /1 to 30/ })).toBeVisible();
  await noNote(page);

  await set(page, { Dice: "31", Modifier: "11" });
  await expectNote(page, "Dice", most("30"));
  await expectNote(page, "Modifier", most("10"));
  await button(page, "Roll 40 dice").click();
  await expectResult(page, "40 successes");
  await noNote(page);
  expect(sent).toEqual([{ dice: 40 }]);
});

test("DICE-18, ARCH-33: after a server error, Try again rolls a number that was changed", async ({
  page,
}) => {
  const sent: unknown[] = [];
  await page.route("**/api/roll", async (route) => {
    sent.push(route.request().postDataJSON());
    if (sent.length % 2 === 0) {
      const { dice } = route.request().postDataJSON();
      return route.fulfill({ json: { faces: new Array(dice).fill(7) } });
    }
    await route.fulfill({
      status: 500,
      json: { code: "unexpected", message: "Something went wrong." },
    });
  });
  for (const [typed, count] of [
    ["31", 30],
    ["0", 1],
    ["", 1],
    ["2.5", 2],
    ["0.5", 1],
  ] as const) {
    await set(page, { Dice: "3" });
    await button(page, "Roll 3 dice").click();
    const again = button(page, "Try again");
    await expect(again).toBeVisible();
    await field(page, "Dice").fill(typed);
    await expect(again).not.toHaveAttribute("aria-disabled", "true");
    await hold(page, again);
    await expect(diceList(page).getByRole("img")).toHaveCount(count);
    await expect(field(page, "Dice")).toHaveValue(String(count));
  }
  expect(sent).toEqual([
    { dice: 3 },
    { dice: 30 },
    { dice: 3 },
    { dice: 1 },
    { dice: 3 },
    { dice: 1 },
    { dice: 3 },
    { dice: 2 },
    { dice: 3 },
    { dice: 1 },
  ]);
});

for (const [name, shown, count, hungerDice] of [
  ["Dice", "1", 1, 1],
  ["Hunger", "0", 5, 0],
  ["Modifier", "0", 5, 2],
  ["Difficulty", "None", 5, 2],
] as const) {
  test(`DICE-16, DICE-18, DICE-21: an empty field for ${name} counts as ${shown} and never blocks Roll`, async ({
    page,
  }) => {
    const faces = new Array(count).fill(7);
    const sent = await stubRolls(page, faces, faces);
    const roll = button(page, count === 1 ? "Roll 1 die" : `Roll ${count} dice`);
    for (const empty of ["", "  "]) {
      await set(page, { Dice: "5", Hunger: "2", Modifier: "0", Difficulty: "4" });
      // Another number first, so that an old one that still counts is noticed.
      await field(page, name).fill("3");
      const leave = [() => page.keyboard.press("Tab"), () => hold(page, roll)];
      for (const next of leave) {
        await field(page, name).fill(empty);
        await expect(roll).toBeVisible();
        await expect(roll).not.toHaveAttribute("aria-disabled", "true");
        await expect(field(page, name)).toHaveValue(empty);
        await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
        await noNote(page);
        await next();
        await expect(field(page, name)).toHaveValue(shown);
        await expect(field(page, name)).not.toHaveAttribute("aria-invalid", "true");
        await noNote(page);
      }
      const dice = diceList(page);
      await expect(dice.getByRole("img")).toHaveCount(count);
      await expect(dice.getByRole("img", { name: /^Hunger die/ })).toHaveCount(hungerDice);
      if (name === "Difficulty") await expect(result(page)).not.toContainText(/(Passed|Failed) by/);
      else await expect(result(page)).toContainText(/(Passed|Failed) by/);
    }
    expect(sent).toEqual([{ dice: count }, { dice: count }]);
  });
}

test("DICE-16, DICE-18: + right after an empty field or a decimal number is not lost", async ({
  page,
}) => {
  for (const [name, typed, next] of [
    ["Dice", "", "2"],
    ["Hunger", "", "1"],
    ["Modifier", "", /^\+?1$/],
    ["Difficulty", "", "1"],
    ["Dice", "2.5", "3"],
    ["Modifier", "-2,5", "−2"],
  ] as const) {
    await field(page, name).fill(typed);
    await hold(page, button(page, `Raise ${name}`));
    await expect(field(page, name)).toHaveValue(next);
    await noNote(page);
  }
});

test("DICE-18: + after a text that is not a number shows no note about the limit", async ({
  page,
}) => {
  await field(page, "Dice").fill("1e3");
  await expect(field(page, "Dice")).toHaveAttribute("aria-invalid", "true");
  await hold(page, button(page, "Raise Dice"));
  await page.waitForTimeout(300); // A note that comes late would be wrong too.
  await noNote(page);
});

test("DICE-18, DICE-20: a modifier adds to the 1 of empty dice", async ({ page }) => {
  await set(page, { Dice: "", Modifier: "3" });
  await expect(button(page, "Roll 4 dice")).toBeVisible();
});

test("DICE-20, DICE-21: the pool is dice plus modifier, and at least 1", async ({ page }) => {
  const sent = await stubRolls(page, [7]);
  const raised = page.getByText("2 dice − 3 is below 1. You always roll at least 1 die.");
  const allHunger = page.getByText("Hunger is higher than the pool, so every die is a hunger die.");

  await set(page, { Dice: "30", Modifier: "10" });
  await expect(button(page, "Roll 40 dice")).toBeVisible();

  // Exactly 1, and as much Hunger as dice: nothing was raised, and Hunger is not higher.
  await set(page, { Dice: "3", Modifier: "-2", Hunger: "1" });
  await expect(button(page, "Roll 1 die")).toBeVisible();
  await expect(page.getByText(/You always roll at least 1 die/)).toHaveCount(0);
  await expect(allHunger).toHaveCount(0);

  await set(page, { Dice: "2", Modifier: "-3", Hunger: "2" });
  await expect(raised).toBeVisible();
  await expect(allHunger).toBeVisible();
  await button(page, "Roll 1 die").click();
  await expectDice(page, ["Hunger die, ankh"]);
  await expectResult(page, "1 success", "0 fails", "0 skulls", "0 crits");
  expect(sent).toEqual([{ dice: 1 }]);
});

test("DICE-22, DICE-37, DICE-38, DICE-81, DICE-82, DICE-83, DICE-84: a bonus die is offered, and rolled when asked", async ({
  page,
}) => {
  const sent = await stubRolls(page, [7, 1, 10, 7, 3], [10]);
  await button(page, "Roll 5 dice").click();
  const start = [
    "Hunger die, ankh",
    "Hunger die, skull",
    "Normal die, ankh crit",
    "Normal die, ankh",
    "Normal die, blank",
  ];
  await expectDice(page, start);
  await expectResult(page, "Success", "3 successes", "1 fail", "1 skull", "1 crit");
  await expectResult(page, "3 successes − 1 skull = 2", "1 bonus die waiting");
  expect(sent).toEqual([{ dice: 5 }]);

  await button(page, "Roll 1 normal bonus die").click();
  await expectDice(page, [...start, "Normal die, ankh crit, bonus die"]);
  await expect(diceList(page).getByText("Bonus", { exact: true })).toHaveCount(1);
  await expectResult(page, "Clean crit", "4 successes", "2 crits");
  await expectResult(page, "4 successes + 2 for 1 pair of crits − 1 skull = 5");
  // The new crit offers one more, which nobody has asked for yet.
  await expectResult(page, "1 bonus die waiting");
  expect(sent).toEqual([{ dice: 5 }, { dice: 1 }]);
});

test("DICE-37: one waiting die of a chosen kind", async ({ page }) => {
  const sent = await stubRolls(page, [10, 3, 10, 10, 4], [2]);
  await button(page, "Roll 5 dice").click();
  await expectResult(page, "3 bonus dice waiting", "2 normal", "1 hunger");
  await button(page, "Roll 1 hunger bonus die").click();
  await expectResult(page, "2 bonus dice waiting");
  await expect(diceList(page).getByRole("img").last()).toHaveAccessibleName(
    "Hunger die, blank, bonus die",
  );
  expect(sent).toEqual([{ dice: 5 }, { dice: 1 }]);
});

test("DICE-37: all waiting dice are one step, and a new crit among them only offers", async ({
  page,
}) => {
  const sent = await stubRolls(page, [10, 3, 10, 10, 4], [2, 10, 1]);
  await button(page, "Roll 5 dice").click();
  await button(page, "Roll all 3 bonus dice").click();
  await expectDice(page, [
    "Hunger die, ankh crit with fangs",
    "Hunger die, blank",
    "Normal die, ankh crit",
    "Normal die, ankh crit",
    "Normal die, blank",
    "Hunger die, blank, bonus die",
    "Normal die, ankh crit, bonus die",
    "Normal die, skull, bonus die",
  ]);
  await expectResult(page, "4 successes + 4 for 2 pairs of crits − 1 skull = 7");
  await expectResult(page, "1 bonus die waiting");
  expect(sent).toEqual([{ dice: 5 }, { dice: 3 }]);
});

test("DICE-39, ARCH-78: 1 to 3 normal dice can be picked, and Cancel changes nothing", async ({
  page,
}) => {
  const sent = await stubRolls(page, [7, 2, 10, 7, 3, 1]);
  await set(page, { Dice: "6" });
  await button(page, "Roll 6 dice").click();
  await button(page, "Reroll with Willpower").click();
  const die = (name: string) => button(page, name);
  const pressed = (name: string, on: boolean) =>
    expect(die(name)).toHaveAttribute("aria-pressed", String(on));
  const warning = page.getByText(/bonus die goes/i);

  await expect(die("Hunger die, ankh")).toHaveAttribute("aria-disabled", "true");
  await expect(die("Hunger die, ankh")).toHaveAccessibleDescription(
    "Hunger dice cannot be rerolled.",
  );
  await press(die("Hunger die, ankh"));
  await expect(die("Hunger die, ankh")).not.toHaveAttribute("aria-pressed", "true");

  // This one has a bonus die waiting.
  await expect(warning).toHaveCount(0);
  await press(die("Normal die, ankh crit"));
  await pressed("Normal die, ankh crit", true);
  await expect(warning).toBeVisible();
  await expect(button(page, "Reroll 1 die for 1 Willpower")).toBeVisible();
  await press(die("Normal die, ankh crit"));
  await pressed("Normal die, ankh crit", false);
  await expect(warning).toHaveCount(0);

  for (const name of ["Normal die, ankh", "Normal die, blank", "Normal die, skull"]) {
    await press(die(name));
  }
  await expect(button(page, "Reroll 3 dice for 1 Willpower")).toBeVisible();
  const fourth = die("Normal die, ankh crit");
  await expect(fourth).toHaveAttribute("aria-disabled", "true");
  await expect(fourth).toHaveAccessibleDescription(
    "3 of 3 picked. To pick another, take one off first.",
  );
  await press(fourth);
  await pressed("Normal die, ankh crit", false);

  await button(page, "Cancel").click();
  await expectResult(page, "3 successes − 1 skull = 2", "1 bonus die waiting");
  expect(sent).toEqual([{ dice: 6 }]);
});

test("DICE-22, DICE-39, DICE-82, DICE-83: a reroll puts the new faces in, and ends the offer of a picked die", async ({
  page,
}) => {
  const sent = await stubRolls(page, [7, 1, 10, 7, 3, 1], [4, 8], [9]);
  await set(page, { Dice: "6" });
  await button(page, "Roll 6 dice").click();
  await button(page, "Reroll with Willpower").click();
  // Picked in the other order: the faces still follow the order of the dice.
  await button(page, "Normal die, skull").click();
  await button(page, "Normal die, ankh crit").click();
  await button(page, "Reroll 2 dice for 1 Willpower").click();
  await expectDice(page, [
    "Hunger die, ankh",
    "Hunger die, skull",
    "Normal die, blank, rerolled",
    "Normal die, ankh",
    "Normal die, blank",
    "Normal die, ankh, rerolled",
  ]);
  await expect(diceList(page).getByText("Reroll", { exact: true })).toHaveCount(2);
  await expectResult(page, "3 successes", "2 fails", "1 [2] skulls", "0 crits");
  await expectResult(page, "3 successes − 2 skulls = 1");
  await expect(result(page).getByText(/waiting/)).toHaveCount(0);

  // Homebrew has no limit for each roll.
  await button(page, "Reroll with Willpower").click();
  await button(page, "Normal die, blank").click();
  await button(page, "Reroll 1 die for 1 Willpower").click();
  await expectResult(page, "4 successes − 2 skulls = 2");
  expect(sent).toEqual([{ dice: 6 }, { dice: 2 }, { dice: 1 }]);
});

test('DICE-83, DICE-84: a bonus die that was rerolled is marked "Reroll" only', async ({
  page,
}) => {
  await stubRolls(page, [10], [3], [7]);
  await set(page, { Dice: "1", Hunger: "0" });
  await button(page, "Roll 1 die").click();
  await button(page, "Roll 1 normal bonus die").click();
  await button(page, "Reroll with Willpower").click();
  await button(page, "Normal die, blank, bonus die").click();
  await button(page, "Reroll 1 die for 1 Willpower").click();
  await expectDice(page, ["Normal die, ankh crit", "Normal die, ankh, bonus die, rerolled"]);
  await expect(diceList(page).getByText("Reroll", { exact: true })).toHaveCount(1);
  await expect(diceList(page).getByText("Bonus", { exact: true })).toHaveCount(0);
});

test("DICE-19, DICE-22, DICE-84, ARCH-78: default V5 offers nothing, takes nothing off, and rerolls once", async ({
  page,
}) => {
  const sent = await stubRolls(page, [7, 1, 10, 7, 1], [2]);
  await page.getByRole("radio", { name: "Default V5 dice" }).check();
  await set(page, { Difficulty: "4" });
  await button(page, "Roll 5 dice").click();
  await expectDice(page, [
    "Hunger die, ankh",
    "Hunger die, skull",
    "Normal die, ankh crit",
    "Normal die, ankh",
    "Normal die, blank",
  ]);
  await expectResult(page, "Bestial failure", "Failed by 1");
  await expectResult(page, "3 successes", "1 fail", "1 skull", "1 crit");
  await expect(result(page).getByText(/waiting/)).toHaveCount(0);

  const again = button(page, "Reroll with Willpower");
  await again.click();
  await button(page, "Normal die, blank").click();
  await button(page, "Reroll 1 die for 1 Willpower").click();
  await expectDice(page, [
    "Hunger die, ankh",
    "Hunger die, skull",
    "Normal die, ankh crit",
    "Normal die, ankh",
    "Normal die, blank, rerolled",
  ]);
  await expect(again).toHaveAttribute("aria-disabled", "true");
  await expect(again).toHaveAccessibleDescription(/once/i);
  await press(again);
  await expect(page.getByRole("button", { name: /for 1 Willpower/ })).toHaveCount(0);
  expect(sent).toHaveLength(2);
});

test("DICE-80: a result reads word, net score, margin, counts, sum, dice", async ({ page }) => {
  await stubRolls(page, [7, 1, 10, 10, 3]);
  await set(page, { Difficulty: "3" });
  await button(page, "Roll 5 dice").click();
  await expectResult(page, "Clean crit");
  const snapshot = await result(page).evaluate((region) => {
    // The text in the order of the page, with the first die in its place.
    const walk = document.createTreeWalker(region, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let text = "";
    while (walk.nextNode()) {
      const node = walk.currentNode;
      text +=
        node instanceof Element ? ` ${node.getAttribute("aria-label") ?? ""}` : node.nodeValue;
    }
    return text.replaceAll(/\s+/g, " ");
  });
  const places = [
    "Clean crit",
    "Net score",
    "Passed by 1",
    "2 crits",
    "3 successes + 2 for 1 pair of crits − 1 skull = 4",
    "Hunger die, ankh",
  ].map((part) => snapshot.indexOf(part));
  expect(places).not.toContain(-1);
  expect(places).toEqual(places.toSorted((a, b) => a - b));
});

test("DICE-23: changed fields leave the result alone, also in its later steps", async ({
  page,
}) => {
  const sent = await stubRolls(page, [10], [1]);
  await set(page, { Dice: "1", Hunger: "0", Difficulty: "1" });
  await button(page, "Roll 1 die").click();
  await expectResult(page, "Passed by 0");
  const before = await result(page).innerText();
  await page.getByRole("radio", { name: "Default V5 dice" }).check();
  await set(page, { Dice: "9", Hunger: "5", Modifier: "3", Difficulty: "7" });
  await expect(button(page, "Roll 12 dice")).toBeVisible();
  expect(await result(page).innerText()).toBe(before);

  // Still a normal bonus die in homebrew against 1: the skull takes 1 off.
  await button(page, "Roll 1 normal bonus die").click();
  await expectDice(page, ["Normal die, ankh crit", "Normal die, skull, bonus die"]);
  await expectResult(page, "1 success − 1 skull = 0", "Failed by 1");
  expect(sent).toEqual([{ dice: 1 }, { dice: 1 }]);
});

test("DICE-24, ARCH-30: a lost roll or step does not count, and is never sent again by itself", async ({
  page,
}) => {
  const lost = page.getByRole("alert").filter({ hasText: /No answer came\..*does not count/ });
  const sent = await stubRolls(
    page,
    [7, 1, 10, 7, 3],
    "no answer",
    "no answer",
    [9],
    [6, 6, 6, 6, 6],
  );
  await button(page, "Roll 5 dice").click();
  await expectResult(page, "3 successes − 1 skull = 2");

  await button(page, "Roll 5 dice").click();
  await expect(lost).toBeVisible();
  await expectResult(page, "3 successes − 1 skull = 2");
  await expect(field(page, "Dice")).toHaveValue("5");
  await expect(field(page, "Hunger")).toHaveValue("2");

  const bonus = button(page, "Roll 1 normal bonus die");
  await bonus.click();
  await expect.poll(() => sent.length).toBe(3);
  await expect(lost).toBeVisible();
  await expectResult(page, "3 successes − 1 skull = 2");
  await bonus.click();
  await expectResult(page, "4 successes − 1 skull = 3");
  await expect(lost).toHaveCount(0);

  await button(page, "Roll 5 dice").click();
  await expectResult(page, "5 successes");
  expect(sent).toEqual([{ dice: 5 }, { dice: 5 }, { dice: 1 }, { dice: 1 }, { dice: 5 }]);
});

test("ARCH-30, DICE-24: after 10 seconds the page says so, and after 30 it gives up", async ({
  page,
}) => {
  let sent = 0;
  await page.route("**/api/roll", () => {
    sent++; // And no answer.
  });
  await page.clock.install();
  await page.reload({ waitUntil: "networkidle" });
  const slow = page.getByText("This takes longer than usual. We are still waiting for your dice.");
  await button(page, "Roll 5 dice").click();
  await expect(button(page, "Rolling")).toHaveAttribute("aria-disabled", "true");
  await expect(field(page, "Dice")).toBeDisabled();
  await page.clock.runFor(8_000);
  await expect(slow).toHaveCount(0);
  await page.clock.runFor(3_000);
  await expect(slow).toBeVisible();
  await page.clock.runFor(20_000);
  await expect(
    page.getByRole("alert").filter({
      hasText: "No answer came. That roll is lost and does not count. Nothing was rolled again.",
    }),
  ).toBeVisible();
  await expect(slow).toHaveCount(0);
  await expect(button(page, "Roll 5 dice")).not.toHaveAttribute("aria-disabled", "true");
  await page.clock.runFor(60_000);
  expect(sent).toBe(1);
});

test("ARCH-32, ARCH-33: a refusal is said in a sentence, keeps the numbers, and can be tried again", async ({
  page,
}) => {
  const answers = [
    { status: 500, json: { code: "unexpected", message: "Something went wrong." } },
    {
      status: 429,
      json: {
        code: "too-many-rolls",
        message: "Too many rolls. Wait 20 seconds.",
        waitSeconds: 20,
      },
    },
    { status: 200, json: { faces: [7, 7, 7] } },
  ];
  await page.route("**/api/roll", (route) => route.fulfill(answers.shift()));
  await set(page, { Dice: "3" });
  await button(page, "Roll 3 dice").click();
  const alert = page.getByRole("alert");
  await expect(
    alert.filter({
      hasText: "The server could not roll. Nothing was rolled. Your numbers are still here.",
    }),
  ).toBeVisible();
  await button(page, "Try again").click();
  await expect(alert.filter({ hasText: "20 seconds" })).toBeVisible();
  await expect(field(page, "Dice")).toHaveValue("3");
  await button(page, "Roll 3 dice").click();
  await expectResult(page, "3 successes");
});

test("DICE-18, ARCH-33: after a server error, Try again rolls the numbers that stand there now", async ({
  page,
}) => {
  const sent: unknown[] = [];
  await page.route("**/api/roll", async (route) => {
    sent.push(route.request().postDataJSON());
    if (sent.length > 1) return route.fulfill({ json: { faces: [7, 7, 7, 7, 7, 7, 7] } });
    await route.fulfill({
      status: 500,
      json: { code: "unexpected", message: "Something went wrong." },
    });
  });
  await set(page, { Dice: "3" });
  await button(page, "Roll 3 dice").click();
  const again = button(page, "Try again");
  await expect(again).toBeVisible();

  for (const wrong of ["1.2.3", "abc"]) {
    await set(page, { Dice: wrong });
    await expect(again).toHaveAttribute("aria-disabled", "true");
    await expect(again).toHaveAccessibleDescription(/\w/);
    await press(again);
  }
  expect(sent).toEqual([{ dice: 3 }]);

  await set(page, { Dice: "6", Modifier: "1" });
  await expect(again).not.toHaveAttribute("aria-disabled", "true");
  await again.click();
  await expectResult(page, "7 successes");
  expect(sent).toEqual([{ dice: 3 }, { dice: 7 }]);
});

test("ARCH-33, ARCH-71: when the site password ended, the tray asks for it in place", async ({
  context,
  page,
}) => {
  await set(page, { Dice: "4", Hunger: "1", Modifier: "2", Difficulty: "3" });
  await context.clearCookies();
  const roll = button(page, "Roll 6 dice");
  const dialog = page.getByRole("dialog");
  await press(roll);
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(roll).toBeFocused();

  await press(roll);
  await dialog.getByLabel("Site password", { exact: true }).fill(sitePassword);
  await dialog.getByRole("button", { name: "Go on" }).click();
  await expect(dialog).toBeHidden();
  for (const [name, value] of [
    ["Dice", "4"],
    ["Hunger", "1"],
    ["Modifier", /^\+?2$/],
    ["Difficulty", "3"],
  ] as const) {
    await expect(field(page, name)).toHaveValue(value);
  }
  // Real dice.
  await roll.click();
  await expect(diceList(page).getByRole("img")).toHaveCount(6);
});

test("ARCH-78: offline, the last result stays and Roll says why it is off", async ({
  context,
  page,
}) => {
  await stubRolls(page, [7, 1, 10, 7, 3]);
  const roll = button(page, "Roll 5 dice");
  await roll.click();
  await expectResult(page, "3 successes − 1 skull = 2");
  await context.setOffline(true);
  await expect(roll).toHaveAttribute("aria-disabled", "true");
  await expect(roll).toHaveAccessibleDescription("You are offline. Rolling needs a connection.");
  await expectResult(page, "3 successes − 1 skull = 2");
  await expectResult(page, "1 bonus die waiting. You can roll it once you are back.");
  await context.setOffline(false);
  await expect(roll).not.toHaveAttribute("aria-disabled", "true");
});

test("ARCH-35, ARCH-78: offline, Try again is off and says that it is because of that", async ({
  context,
  page,
}) => {
  await page.route("**/api/roll", (route) =>
    route.fulfill({
      status: 500,
      json: { code: "unexpected", message: "Something went wrong." },
    }),
  );
  await button(page, "Roll 5 dice").click();
  const again = button(page, "Try again");
  await expect(again).not.toHaveAttribute("aria-disabled", "true");
  await context.setOffline(true);
  // Also with a wrong number, which is the reason of the button Roll.
  for (const dice of ["5", "abc"]) {
    await set(page, { Dice: dice });
    await expect(again).toHaveAttribute("aria-disabled", "true");
    await expect(again).toHaveAccessibleDescription(/offline/i);
  }
});

test("ARCH-35, ARCH-78: offline, no link leads away from the result", async ({ context, page }) => {
  await stubRolls(page, [7, 1, 10, 7, 3]);
  await button(page, "Roll 5 dice").click();
  await expectResult(page, "3 successes − 1 skull = 2");
  const names = await page.getByRole("link").evaluateAll((all) =>
    (all as HTMLAnchorElement[])
      .filter((link) => {
        const { origin, pathname } = new URL(link.href);
        return origin === location.origin && pathname !== location.pathname;
      })
      .map((link) => link.ariaLabel ?? link.textContent.trim()),
  );
  expect(names).toContain("Read the homebrew rules");
  await context.setOffline(true);
  await expect(page.getByText("You are offline").first()).toBeVisible();
  for (const name of names) {
    for (const link of await page.getByRole("link", { name, exact: true }).all()) {
      await expect(link).toHaveAttribute("aria-disabled", "true");
      await press(link);
      await link.click({ force: true });
    }
  }
  await page.waitForTimeout(500); // A page that leaves needs a moment.
  expect(page.url()).toBe(`${origin}/dice-tray`);
  await expectResult(page, "3 successes − 1 skull = 2");

  await context.setOffline(false);
  await page.getByRole("link", { name: "Read the homebrew rules" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Dice rules" })).toBeVisible();
});

test("ARCH-71, ARCH-72, ARCH-73: the keyboard alone rolls, the focus shows and stays, and the result is spoken", async ({
  page,
}) => {
  await stubRolls(page, [7, 1, 10, 7, 3, 2]);
  await field(page, "Dice").focus();
  for (const name of [
    "Raise Dice",
    "Lower Hunger",
    "Hunger",
    "Raise Hunger",
    "Lower Modifier",
    "Modifier",
    "Raise Modifier",
    "Lower Difficulty",
    "Difficulty",
    "Raise Difficulty",
  ]) {
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveAccessibleName(name);
    if (name === "Raise Modifier") await page.keyboard.press("Enter");
  }
  await page.keyboard.press("Tab");
  const roll = button(page, "Roll 6 dice");
  await expect(roll).toBeFocused();
  const mark = await roll.evaluate((element) => {
    const { outlineStyle, boxShadow } = getComputedStyle(element);
    return outlineStyle !== "none" || boxShadow !== "none";
  });
  expect(mark).toBe(true);
  await page.keyboard.press("Enter");
  const spoken = page.getByRole("status").filter({ hasText: "Success" });
  await expect(spoken).toContainText(/Net score\s*2/);
  await expect(roll).toBeFocused();
});

test("ARCH-75: 40 dice fit on 320 pixels", async ({ page }) => {
  await stubRolls(page, new Array(40).fill(10));
  await page.setViewportSize({ width: 320, height: 640 });
  await set(page, { Dice: "30", Modifier: "10" });
  await button(page, "Roll 40 dice").click();
  await expect(diceList(page).getByRole("img")).toHaveCount(40);
  const tooWide = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(tooWide).toBeLessThanOrEqual(0);
});

// These send requests without a page, so one browser is enough.
test.describe("requests", () => {
  test.skip(({ browserName }) => browserName !== "chromium");

  test("PERM-A3, ARCH-3, DICE-12: the server draws 1 to 40 dice", async ({ context }) => {
    for (const dice of [1, 40]) {
      const answer = await context.request.post("/api/roll", {
        headers: { origin },
        data: { dice },
      });
      expect(answer.status()).toBe(200);
      const body = await answer.json();
      expect(Object.keys(body)).toEqual(["faces"]);
      expect(body.faces).toHaveLength(dice);
      for (const face of body.faces) expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).toContain(face);
    }
  });

  test("DICE-13, DICE-14, DICE-15, DICE-18, ARCH-3, ARCH-32: any other request is refused without a face", async ({
    context,
  }) => {
    for (const data of [
      { dice: 0 },
      { dice: -1 },
      { dice: 41 },
      { dice: 2.5 },
      { dice: "5" },
      { dice: null },
      { dice: [5] },
      {},
      [],
      { dice: 1, faces: [10] },
      { dice: 1, score: 4 },
      { dice: 1, flags: ["Clean crit"] },
    ]) {
      const answer = await context.request.post("/api/roll", { headers: { origin }, data });
      expect(answer.status(), JSON.stringify(data)).toBe(400);
      expect(await answer.json()).toEqual({
        code: "bad-request",
        message: expect.stringMatching(/\w/),
      });
    }
  });

  test("ARCH-55: the 31st roll in a minute is refused, with the time to wait", async ({
    context,
  }) => {
    const answers = await Promise.all(
      Array.from({ length: 31 }, () =>
        context.request.post("/api/roll", { headers: { origin }, data: { dice: 1 } }),
      ),
    );
    const refused = answers.filter((answer) => answer.status() !== 200);
    expect(refused.map((answer) => answer.status())).toEqual([429]);
    const body = await refused[0]?.json();
    expect(body).toEqual({
      code: "too-many-rolls",
      message: expect.stringMatching(/\d+ seconds?/),
      waitSeconds: expect.any(Number),
    });
    expect(body.waitSeconds).toBeGreaterThan(0);
    expect(body.waitSeconds).toBeLessThanOrEqual(60);
  });
});
