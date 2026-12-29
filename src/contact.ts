import { count } from "./count";
import { cleanText, lengthOf } from "./text";

/** DATA-82 */
export const TOPICS = {
  question: "A question",
  broken: "Something does not work",
  report: "Report a person or a text",
  character: "Remove a character I left behind",
  data: "My personal data",
} as const;
export type Topic = keyof typeof TOPICS;

/** A message that may be stored. */
export type Message = { topic: Topic; text: string; email: string | null };
export type Typed = { topic: string; text: string; email: string };
export type Errors = Partial<Record<keyof Typed, string>>;

const MOST_CHARACTERS = 5_000;
const MOST_LINKS = 5;

const isTopic = (topic: string): topic is Topic => Object.hasOwn(TOPICS, topic);
const linksIn = (text: string) => text.match(/https?:\/\/(?:www\.)?|www\./gi)?.length ?? 0;

function errorInText(text: string): string | undefined {
  if (!text) return "Write a message first.";
  const tooMany = lengthOf(text) - MOST_CHARACTERS;
  if (tooMany > 0) return `The message is too long. Remove ${count(tooMany, "character")}.`;
  if (linksIn(text) > MOST_LINKS) {
    return `A message can hold at most ${MOST_LINKS} links. Remove some of them.`;
  }
}

function errorInEmail(topic: string, email: string): string | undefined {
  if (!email) {
    return topic === "data" ? "Write your email, so that we can answer." : undefined; // DATA-77
  }
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email) || lengthOf(email) > 254) {
    return "Check the email. It looks like name@example.com.";
  }
}

/** DATA-77, DATA-82, DATA-86: the limits of the contact form, for page and server. */
export function checkContact(
  typed: Typed,
): { message: Message; errors?: undefined } | { message?: undefined; errors: Errors } {
  const { topic } = typed;
  const text = cleanText(typed.text);
  const email = cleanText(typed.email);
  const errors: Errors = {};
  if (!isTopic(topic)) errors.topic = "Choose what it is about.";
  const inText = errorInText(text);
  if (inText) errors.text = inText;
  const inEmail = errorInEmail(topic, email);
  if (inEmail) errors.email = inEmail;
  if (!isTopic(topic) || inText || inEmail) return { errors };
  return { message: { topic, text, email: email || null } };
}
