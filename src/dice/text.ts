import type { Die, ScoringRules, StorytellerScore } from "./engine";

// How a roll reads (DICE-80 to DICE-84). As pure as the engine.

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export type Face = "blank" | "skull" | "ankh" | "crit";

/** Section 1 of docs/dice-rules.md. Without "Skulls subtract", a normal 1 has no effect. */
export function faceOf({ kind, faces }: Die, rules: ScoringRules): Face {
  const face = faces.at(-1) ?? 0;
  if (face === 10) return "crit";
  if (face >= 6) return "ankh";
  return face === 1 && (kind === "hunger" || rules.skullsSubtract) ? "skull" : "blank";
}

export const isRerolled = (die: Die) => die.faces.length > 1;

/** DICE-84, such as "Hunger die, ankh crit with fangs, bonus die". */
export function nameOf(die: Die, rules: ScoringRules): string {
  const face = faceOf(die, rules);
  const crit = die.kind === "hunger" ? "ankh crit with fangs" : "ankh crit";
  return [
    `${die.kind === "hunger" ? "Hunger" : "Normal"} die`,
    face === "crit" ? crit : face,
    ...(die.bonusOf === null ? [] : ["bonus die"]),
    ...(isRerolled(die) ? ["rerolled"] : []),
  ].join(", ");
}

/** DICE-82. Null when nothing is added or taken away. */
export function sumOf(score: StorytellerScore, rules: ScoringRules): string | null {
  const { successes, pairs, allSkulls, net } = score;
  const taken = rules.skullsSubtract ? allSkulls : 0;
  if (!pairs && !taken) return null;
  const crits = pairs ? ` + ${2 * pairs} for ${count(pairs, "pair")} of crits` : "";
  const skulls = taken ? ` − ${count(taken, "skull")}` : "";
  return `${count(successes, "success", "successes")}${crits}${skulls} = ${signed(net)}`;
}

/** With the minus sign of the design. */
export const signed = (n: number) => String(n).replace("-", "−");

/** What stands under the result word: flags, then by how much. */
export function moreOf(score: StorytellerScore): string {
  const { word, crit, margin, passed } = score;
  const parts: string[] = [];
  const critName = crit === "messy" ? "Messy crit" : "Clean crit";
  if (word === "Messy crit" || word === "Clean crit") parts.push("Success");
  else if (crit !== "none") parts.push(critName);
  if (margin !== null) {
    if (passed === "minor") parts.push(`${-margin} below the difficulty`);
    else parts.push(margin >= 0 ? `Passed by ${margin}` : `Failed by ${-margin}`);
  }
  if (passed === "minor") parts.push("The Storyteller decides");
  return parts.join(". ");
}
