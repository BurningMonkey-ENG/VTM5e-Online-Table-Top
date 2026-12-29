import { expect, test } from "vitest";
import { checkContact, TOPICS } from "@/contact";

const good = { topic: "question", text: "Is there a list of rules?", email: "" };
const errorsOf = (typed: Partial<typeof good>) => checkContact({ ...good, ...typed }).errors;
const links = (count: number, start: string) =>
  Array.from({ length: count }, (_, n) => `${start}${n}.example`).join("\n");

test("DATA-82: the five topics", () => {
  expect(Object.entries(TOPICS)).toEqual([
    ["question", "A question"],
    ["broken", "Something does not work"],
    ["report", "Report a person or a text"],
    ["character", "Remove a character I left behind"],
    ["data", "My personal data"],
  ]);
});

test("DATA-82: an email is optional for every topic but one", () => {
  for (const topic of ["question", "broken", "report", "character"]) {
    expect(checkContact({ ...good, topic })).toEqual({
      message: { topic, text: good.text, email: null },
    });
  }
});

test("DATA-77: My personal data needs an email for the answer", () => {
  for (const email of ["", "  ", "\u200b"]) {
    expect(errorsOf({ topic: "data", email })).toEqual({
      email: "Write your email, so that we can answer.",
    });
  }
  expect(checkContact({ ...good, topic: "data", email: "mara@example.com" }).message?.email).toBe(
    "mara@example.com",
  );
});

test("PERM-A2, ARCH-63: topic and message are filled in", () => {
  for (const topic of ["", "Question", "toString", "__proto__"]) {
    expect(errorsOf({ topic }), topic).toEqual({ topic: "Choose what it is about." });
  }
  for (const text of ["", " \n ", "\u200b"]) {
    expect(errorsOf({ text })).toEqual({ text: "Write a message first." });
  }
});

test("ARCH-32: every wrong field gets a sentence at the same time", () => {
  expect(errorsOf({ topic: "", text: "", email: "mara" })).toEqual({
    topic: "Choose what it is about.",
    text: "Write a message first.",
    email: expect.stringMatching(/\w/),
  });
});

test("CHAR-78, DATA-82: 5,000 characters are allowed, more are refused with the number to remove", () => {
  expect(errorsOf({ text: "x" })).toBeUndefined();
  expect(errorsOf({ text: "🦇".repeat(5000) })).toBeUndefined();
  // Counted after cleaning (CHAR-77).
  expect(errorsOf({ text: `  ${"x\u200b".repeat(5000)}  ` })).toBeUndefined();
  expect(errorsOf({ text: "x".repeat(5001) })).toEqual({ text: expect.stringMatching(/\b1\b/) });
  expect(errorsOf({ text: "🦇".repeat(5123) })).toEqual({ text: expect.stringMatching(/\b123\b/) });
});

test.each(["http://a", "https://a", "www.a", "https://www.a"])(
  "DATA-86: 5 links that start with %s are allowed, 6 are refused with the reason",
  (start) => {
    expect(errorsOf({ text: links(5, start) })).toBeUndefined();
    expect(errorsOf({ text: links(6, start) })).toEqual({ text: expect.stringMatching(/\b5\b/) });
  },
);

test("DATA-86: links of different kinds count together", () => {
  const text = `${links(2, "http://a")}\n${links(2, "https://b")}\n${links(2, "www.c")}`;
  expect(errorsOf({ text })).toEqual({ text: expect.stringMatching(/\b5\b/) });
});

test("DATA-82: an email that cannot be one is refused, also where it is optional", () => {
  for (const email of ["mara", "mara@", "@example.com", "mara@example", "ma ra@example.com"]) {
    expect(errorsOf({ email }), email).toEqual({ email: expect.stringMatching(/\w/) });
  }
  const long = (length: number) => `${"a".repeat(length - "@example.com".length)}@example.com`;
  expect(errorsOf({ email: long(254) })).toBeUndefined();
  expect(errorsOf({ email: long(255) })).toEqual({ email: expect.stringMatching(/\w/) });
});

test("CHAR-77, ARCH-61: the message that comes out is cleaned", () => {
  const text = "  𝕸𝖆𝖗𝖆\u202e\nis stuck \u200b";
  expect(checkContact({ ...good, text }).message?.text).toBe("Mara\nis stuck");
});
