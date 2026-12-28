import type { ReactNode } from "react";
import { count } from "@/count";
import type { Die, Kind, ScoringRules } from "@/dice/engine";
import { type Face, faceOf, isRerolled, nameOf } from "@/dice/text";
import drawings from "@/images/dice.svg";

export function DieDrawing({ kind, face, name }: { kind: Kind; face: Face; name?: string }) {
  const drawing = <use href={`${drawings.src}#die-${kind}-${face}`} />;
  return name ? (
    <svg className="die" role="img" aria-label={name}>
      {drawing}
    </svg>
  ) : (
    <svg className="die" aria-hidden="true">
      {drawing}
    </svg>
  );
}

/** The dice of a roll. `around` can put a button around each. */
export function DiceRow({
  dice,
  rules,
  around = (_place, drawing) => drawing,
}: {
  dice: readonly Die[];
  rules: ScoringRules;
  around?: (place: number, drawing: ReactNode) => ReactNode;
}) {
  return (
    <div className="dice">
      <ul className="dice-row" aria-label={`${count(dice.length, "die", "dice")} rolled`}>
        {dice.map((die, place) => {
          const tag = isRerolled(die) ? "Reroll" : die.bonusOf !== null && "Bonus";
          return (
            // A new face is a new part of the page, so only that die lands again.
            // biome-ignore lint/suspicious/noArrayIndexKey: a die never changes its place.
            <li className="landing" key={`${place}-${die.faces.length}`}>
              {around(
                place,
                <DieDrawing kind={die.kind} face={faceOf(die, rules)} name={nameOf(die, rules)} />,
              )}
              {tag && (
                <span className="die-tag" aria-hidden="true">
                  {tag}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TumblingDice({ hunger, normal }: Record<Kind, number>) {
  const kinds: Kind[] = [
    ...new Array<Kind>(hunger).fill("hunger"),
    ...new Array<Kind>(normal).fill("normal"),
  ];
  return (
    <div className="dice">
      <ul className="dice-row" aria-hidden="true">
        {kinds.map((kind, place) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: these dice have nothing but their place.
          <li className="rolling" key={place}>
            <DieDrawing kind={kind} face="blank" />
          </li>
        ))}
      </ul>
    </div>
  );
}
