import { describe, expect, test } from "vitest";
import { cleanText, lengthOf } from "@/text";

const joiner = "\u200d";
const nonJoiner = "\u200c";
const zeroWidthSpace = "\u200b";

describe("CHAR-77", () => {
  test.each([
    ["CHAR-T1", "ليلى", "ليلى"],
    ["CHAR-T2", "𝕸𝖆𝖗𝖆", "Mara"],
    ["CHAR-T3", "Ｍａｒａ", "Mara"],
    ["CHAR-T4", `می${nonJoiner}روم`, `می${nonJoiner}روم`],
    ["CHAR-T5", "Nguyễn", "Nguyễn"],
    ["CHAR-T5", "山田", "山田"],
    ["CHAR-T5", "Ólafur 🦇", "Ólafur 🦇"],
    ["CHAR-T6", `a${"\u0301".repeat(10)}`, `a${"\u0301".repeat(3)}`],
    ["CHAR-T6", `a${"\u030d".repeat(10)}`, `a${"\u030d".repeat(3)}`],
    ["CHAR-T7", "   ", ""],
    ["CHAR-T7", zeroWidthSpace, ""],
    ["CHAR-T8", `Ma${zeroWidthSpace}ra`, "Mara"],
  ])("%s: %j is saved as %j", (_id, typed, saved) => {
    expect(cleanText(typed)).toBe(saved.normalize("NFC"));
  });

  test("CHAR-77: digits that imitate a font become plain", () => {
    expect(cleanText("𝟙𝟚 １２")).toBe("12 12");
  });

  test.each([
    ["Arabic, with four marks on one letter", "ب\u064e\u0651\u0653\u0670"],
    ["Thai", "น้ำที่นี่"],
    ["Burmese", "ကျွန်ုပ် မြန်မာ"],
    ["Hindi, with its joiner", `क्${joiner}ष`],
    ["a family", ["👨", "👩", "👧"].join(joiner)],
    ["a heart in colour", "❤\ufe0f"],
    ["the flag of England", "🏴\u{e0067}\u{e0062}\u{e0065}\u{e006e}\u{e0067}\u{e007f}"],
  ])("CHAR-77: what a script or an emoji needs stays: %s", (_name, typed) => {
    expect(cleanText(typed)).toBe(typed.normalize("NFC"));
  });

  test("CHAR-77: a joiner that nothing needs is removed", () => {
    expect(cleanText(`Ma${joiner}r${nonJoiner}a`)).toBe("Mara");
  });

  test("CHAR-77: something invisible between accents does not save more than 3", () => {
    const three = "\u030d".repeat(3);
    expect(cleanText(`a${three}${zeroWidthSpace}${three}`)).toBe(`a${three}`);
  });

  test("CHAR-77: cleaning a second time changes nothing, because page and server both do it", () => {
    for (const typed of [
      "  𝕸𝖆𝖗𝖆 ",
      `a${"\u0301".repeat(10)}`,
      "น้ำ",
      "e\u0301",
      " \u200b x \u200b ",
    ]) {
      const once = cleanText(typed);
      expect(cleanText(once)).toBe(once);
    }
  });
});

test("PERM-6, ARCH-61: thousands of marks on one letter do not stop the server", () => {
  const n = 25_000;
  for (const typed of [
    `a${"\u0344".repeat(n)}${"\u0334".repeat(n)}`,
    `a${"\u0301\u0323".repeat(n)}`,
    "a\u0301\u0323\u0334\u0344".repeat(n / 2),
    " ".repeat(n * 2),
    "\u{1F3F4}\u{E0067}".repeat(n),
  ]) {
    const start = performance.now();
    cleanText(typed);
    expect(performance.now() - start).toBeLessThan(500);
  }
});

test("ARCH-62: text is stored in the form NFC", () => {
  expect(cleanText("Nguyễn".normalize("NFD"))).toBe("Nguyễn".normalize("NFC"));
});

test("ARCH-62: control characters go, line breaks and tabs stay", () => {
  expect(cleanText("a\u0000b\u0007c\u001bd\u007fe")).toBe("abcde");
  expect(cleanText("one\n\n\ttwo")).toBe("one\n\n\ttwo");
});

test("ARCH-62: characters that force a writing direction go", () => {
  for (const code of [0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069]) {
    expect(cleanText(`Ma${String.fromCodePoint(code)}ra`), code.toString(16)).toBe("Mara");
  }
});

test("ARCH-63, CHAR-77: a text without anything visible is empty", () => {
  for (const typed of [
    "",
    " \n\t ",
    "\u00a0\u3000",
    "\ufeff\u2060\u00ad",
    "\u202e",
    "\u3164",
    "\u2800",
  ]) {
    expect(cleanText(typed), JSON.stringify(typed)).toBe("");
  }
  expect(cleanText(" \n Mara \n ")).toBe("Mara");
});

test("CHAR-78: lengths count Unicode characters", () => {
  expect(lengthOf("")).toBe(0);
  expect(lengthOf("Mara")).toBe(4);
  expect(lengthOf("Ólafur 🦇")).toBe(8);
  expect(lengthOf("山田")).toBe(2);
});
