import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { PageTitle } from "@/components/page-title";
import { openPage } from "@/server/entry";

export const metadata: Metadata = { title: "Dice rules" };

const always = [
  [
    "The dice",
    "You roll ten-sided dice. As many as your Hunger are red hunger dice, and the rest are normal.",
  ],
  ["Counting", "6 to 9 is a success. 10 is a crit and counts as a success. 2 to 5 is nothing."],
  ["Pairs", "Every two 10s add 2 more to the net score."],
] as const;

const homebrew = [
  [
    "Skulls subtract",
    "Each 1, on any die, takes 1 off the net score. Below 0 is a bestial failure. A skull that is rerolled still counts.",
  ],
  [
    "10s give bonus dice",
    "Each 10 offers one more die of the same kind, if the player wants it. A 10 on that die offers another.",
  ],
  [
    "Willpower as often as you like",
    "Each point of Willpower rerolls 1 to 3 normal dice, and a roll has no limit.",
  ],
  [
    "Normal 10s keep a crit clean",
    "Two normal 10s make the crit clean, whatever else shows. A crit is messy only if it needs a hunger 10.",
  ],
  ["Full trackers take no dice", "Full Health or Willpower changes no roll."],
] as const;

const Rules = ({ rules }: { rules: typeof always | typeof homebrew }) =>
  rules.map(([name, text]) => (
    <div key={name}>
      <h3>{name}</h3>
      <p>{text}</p>
    </div>
  ));

/** DICE-94: from the tray, all five homebrew rules show as on. */
export default async function DiceRules() {
  await openPage("PERM-A4");
  return (
    <div className="page">
      <div className="page-head">
        <div className="stack tight">
          <PageTitle>Dice rules</PageTitle>
          <p className="quiet">Homebrew dice</p>
        </div>
      </div>
      <section className="stack tight">
        <h2>Always</h2>
        <Rules rules={always} />
      </section>
      <section className="stack tight">
        <h2>Homebrew</h2>
        <Rules rules={homebrew} />
      </section>
      <section className="stack tight">
        <h2>The result</h2>
        <p>Above 0 is a success and 0 is a failure. With a difficulty, you pass by reaching it.</p>
        <p>
          A crit below the difficulty is a minor success. The Storyteller decides what it is worth.
        </p>
        <p>
          Crit, messy crit and bestial only tell you what happened. They change nothing on your
          sheet.
        </p>
      </section>
      <p>
        <AppLink className="button" href="/dice-tray">
          Back to the dice tray
        </AppLink>
      </p>
    </div>
  );
}
