/** Letters and digits of a font that Unicode has as characters of their own. Not the wide "!" of Chinese. */
const IMITATED = /[\u{1D400}-\u{1D7FF}０-９Ａ-Ｚａ-ｚⒶ-ⓩ\u{1F130}-\u{1F149}ℂℊ-ℓℕℙ-ℝℤℨℬℭℯ-ℱℳℴℹ]/gu;

/** Scripts in which a joiner changes how the letters look. */
const JOINING =
  "\\p{scx=Arab}\\p{scx=Syrc}\\p{scx=Mong}\\p{scx=Nkoo}\\p{scx=Deva}\\p{scx=Beng}\\p{scx=Guru}\\p{scx=Gujr}\\p{scx=Orya}\\p{scx=Taml}\\p{scx=Telu}\\p{scx=Knda}\\p{scx=Mlym}\\p{scx=Sinh}\\p{scx=Khmr}\\p{scx=Mymr}\\p{scx=Tibt}";
const NEEDED = [
  `(?<=[${JOINING}])[\\u200C\\u200D]`,
  "(?<=[\\p{Extended_Pictographic}\\p{Emoji_Modifier}\\uFE0F])\\u200D(?=\\p{Extended_Pictographic})",
  "(?<=\\p{Extended_Pictographic})[\\uFE0E\\uFE0F]",
  "(?<=[0-9#*])\\uFE0F(?=\\u20E3)",
  "(?<=\\p{Script=Han})[\\uFE00-\\uFE02\\u{E0100}-\\u{E01EF}]",
  "(?<=\\p{Script=Mongolian})[\\u180B-\\u180D\\u180F]",
  "(?<=\\p{Script=Myanmar})\\uFE00",
  "(?<=\\u{1F3F4}[\\u{E0020}-\\u{E007E}]{0,8})[\\u{E0020}-\\u{E007F}]", // The flags of parts of a country.
  "\\u115F(?=[\\u1160-\\u11A7])|(?<=[\\u1100-\\u115F])\\u1160", // Old Korean.
].join("|");
const INVISIBLE = new RegExp(
  `(${NEEDED})|[\\p{Default_Ignorable_Code_Point}\\p{Cs}\\uFFF9-\\uFFFB]|(?![\\n\\t])\\p{Cc}`,
  "gu",
);

const ACCENT =
  /[\u0300-\u036F\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20DC\u20E1\u20E5-\u20F0\uFE20-\uFE2F]/gu;

/** Keeps the first 3 accents of a pile. Marks that belong to a script are no accents. */
function cutAccents(pile: string): string {
  let accents = 0;
  return pile.replace(ACCENT, (accent) => (++accents > 3 ? "" : accent));
}

/** CHAR-77, ARCH-61, ARCH-62: the one function for every text that people type, in page and server. */
export function cleanText(typed: string): string {
  const text = typed
    .replace(/\r\n?/g, "\n")
    .replace(IMITATED, (letter) => letter.normalize("NFKC"))
    .replace(INVISIBLE, (_, needed?: string) => needed ?? "")
    // Sorting thousands of marks on one letter would stop the server for seconds. No script needs 30.
    .replace(/(\p{M}{30})\p{M}+/gu, "$1")
    .normalize("NFD")
    .replace(/\p{M}+/gu, cutAccents)
    .normalize("NFC");
  return /[^\s\u2800]/.test(text) ? text.trim() : ""; // U+2800 is a braille sign without a dot.
}

/** CHAR-78 counts Unicode characters, and an emoji can be two units of a string. */
export const lengthOf = (text: string) => [...text].length;
