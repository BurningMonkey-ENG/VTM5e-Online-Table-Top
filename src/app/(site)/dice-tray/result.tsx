"use client";

import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { DiceRow } from "@/components/dice-row";
import { count } from "@/count";
import type { Outcome, Roll, StorytellerScore, Word } from "@/dice/engine";
import { moreOf, signed, sumOf } from "@/dice/text";

const LOOKS: Record<Word, string> = {
  "Bestial failure": "bestial",
  "Minor success": "minor",
  Failure: "fail",
  "Messy crit": "messy",
  "Clean crit": "crit",
  Success: "win",
  "Net score": "",
};

export function ResultBox({ score, ref }: { score: StorytellerScore; ref: Ref<HTMLDivElement> }) {
  const more = moreOf(score);
  const look = `result dice-result ${LOOKS[score.word]} ${more ? "" : "alone"}`;
  return (
    <div className={look} tabIndex={-1} ref={ref}>
      <p className="result-word">{score.word}</p>
      <p className="result-score">
        <span className="sr-only">Net score </span>
        {signed(score.net)}
      </p>
      {more && <p className="result-more">{more}</p>}
    </div>
  );
}

function Counts({ score }: { score: StorytellerScore }) {
  const { successes, fails, skulls, allSkulls, skullRerolled, crits } = score;
  return (
    <p className="counts">
      <span>
        <b>{successes}</b> {successes === 1 ? "success" : "successes"}
      </span>
      <span>
        <b>{fails}</b> {fails === 1 ? "fail" : "fails"}
      </span>
      <span>
        <b>{skulls}</b>
        {skullRerolled ? ` [${allSkulls}] skulls` : skulls === 1 ? " skull" : " skulls"}
      </span>
      <span>
        <b>{crits}</b> {crits === 1 ? "crit" : "crits"}
      </span>
    </p>
  );
}

export type Step =
  { kind: "bonus"; hunger: number; normal: number } | { kind: "reroll"; places: number[] };

type Rest = {
  roll: Roll;
  score: StorytellerScore;
  isOnline: boolean;
  /** The step that is on its way. */
  isBusy: boolean;
  onStep: (step: Step) => void;
};

/** The counts, the dice, and what the visitor can do next. The result itself stands above. */
export function RestOfResult(props: Rest) {
  const { roll, score, isBusy, onStep } = props;
  const [picked, setPicked] = useState<number[] | null>(null);
  const rerollButton = useRef<HTMLButtonElement>(null);
  const wasPicking = useRef(false);
  useEffect(() => {
    if (wasPicking.current && !picked) rerollButton.current?.focus();
    wasPicking.current = picked !== null;
  }, [picked]);

  const sum = sumOf(score, roll.rules);
  const { skullsSubtract } = roll.rules;
  return (
    <>
      <Counts score={score} />
      {sum && <p className="quiet">{sum}</p>}
      {score.skullRerolled && (
        <p className="quiet small">
          In brackets: every skull this roll has had. A rerolled skull still takes 1 away.
        </p>
      )}
      {picked ? (
        <Picking
          {...props}
          picked={picked}
          onPick={setPicked}
          onConfirm={() => onStep({ kind: "reroll", places: picked.toSorted((a, b) => a - b) })}
        />
      ) : (
        <>
          <DiceRow dice={roll.dice} rules={roll.rules} />
          {score.bestial && !skullsSubtract && (
            <p className="quiet">
              Skulls take nothing away in default V5. A failed roll with a hunger skull is bestial.
            </p>
          )}
          <BonusDice {...props} />
          {roll.dice.some((die) => die.kind === "normal") && (
            <Reroll {...props} button={rerollButton} onPress={() => !isBusy && setPicked([])} />
          )}
        </>
      )}
    </>
  );
}

function BonusDice({ score, isOnline, isBusy, onStep }: Rest) {
  const { normal, hunger } = score.waiting;
  const all = normal + hunger;
  if (all === 0) return null;
  const waiting = `${count(all, "bonus die", "bonus dice")} waiting`;
  if (!isOnline) {
    return (
      <p className="quiet">
        {waiting}. You can roll {all === 1 ? "it" : "them"} once you are back.
      </p>
    );
  }

  const rollButton = (text: string, name: string, step: Step, isMain: boolean) => (
    <button
      className={isMain ? "button primary wide" : "button"}
      type="button"
      aria-label={name}
      aria-disabled={isBusy || undefined}
      onClick={() => !isBusy && onStep(step)}
    >
      {text}
    </button>
  );
  const one = (kind: "normal" | "hunger") =>
    ({ kind: "bonus", normal: 0, hunger: 0, [kind]: 1 }) as Step;
  return (
    <div className="stack tight">
      <h2 className="subheading">{waiting}</h2>
      <p className="quiet">
        {all === 1
          ? "From a crit. You choose if you roll it."
          : "One for each crit. You choose if you roll them."}
      </p>
      {all === 1 ? (
        rollButton(
          `Roll 1 ${normal ? "normal" : "hunger"} bonus die`,
          `Roll 1 ${normal ? "normal" : "hunger"} bonus die`,
          one(normal ? "normal" : "hunger"),
          true,
        )
      ) : (
        <>
          <ul className="list">
            {(["normal", "hunger"] as const).map(
              (kind) =>
                score.waiting[kind] > 0 && (
                  <li className="row" key={kind}>
                    <span>
                      {score.waiting[kind]} {kind}
                    </span>
                    {rollButton("Roll 1", `Roll 1 ${kind} bonus die`, one(kind), false)}
                  </li>
                ),
            )}
          </ul>
          {rollButton(
            `Roll all ${all} bonus dice`,
            `Roll all ${all} bonus dice`,
            { kind: "bonus", normal, hunger },
            true,
          )}
        </>
      )}
    </div>
  );
}

function Reroll({
  roll,
  score,
  isOnline,
  button,
  onPress,
}: Rest & { button: Ref<HTMLButtonElement>; onPress: () => void }) {
  const isOff = !isOnline || !score.canReroll;
  let text = "Up to 3 normal dice each time. The tray has no sheet, so nothing is marked.";
  if (!roll.rules.unlimitedWillpower) {
    text = "Up to 3 normal dice, once for each roll in default V5.";
  }
  if (!score.canReroll) text = "Default V5 allows this once for each roll, and you have done it.";
  else if (!isOnline) text = "You are offline. Rerolling needs a connection.";
  return (
    <div className="stack tight">
      <button
        className="button wide"
        type="button"
        ref={button}
        aria-disabled={isOff || undefined}
        aria-describedby="reroll-note"
        onClick={() => !isOff && onPress()}
      >
        Reroll with Willpower
      </button>
      <p className="quiet small" id="reroll-note">
        {text}
      </p>
    </div>
  );
}

/** DICE-39: pick 1 to 3 normal dice, see the cost, then confirm or cancel. */
function Picking({
  roll,
  isOnline,
  isBusy,
  picked,
  onPick,
  onConfirm,
}: Rest & { picked: number[]; onPick: (picked: number[] | null) => void; onConfirm: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const isFull = picked.length === 3;
  const losesOffer = picked.some((place) => roll.dice[place]?.waiting);
  const isOff = isBusy || !isOnline || picked.length === 0;
  const dieButton = (place: number, drawing: ReactNode) => {
    const isPicked = picked.includes(place);
    const isHunger = roll.dice[place]?.kind === "hunger";
    const isDieOff = isBusy || isHunger || (isFull && !isPicked);
    const toggle = () =>
      onPick(isPicked ? picked.filter((other) => other !== place) : [...picked, place]);
    return (
      <button
        className="die-pick"
        type="button"
        aria-pressed={isHunger ? undefined : isPicked}
        aria-disabled={isDieOff || undefined}
        aria-describedby={isHunger ? "pick-hunger" : isDieOff ? "pick-count" : undefined}
        onClick={() => !isDieOff && toggle()}
      >
        {drawing}
      </button>
    );
  };

  return (
    <>
      <div className="stack tight">
        <h2 className="subheading" tabIndex={-1} ref={heading}>
          Pick 1 to 3 normal dice
        </h2>
        <p id="pick-count" role="status">
          {`${picked.length} of 3 picked.${isFull ? " To pick another, take one off first." : ""}`}
        </p>
        {roll.dice.some((die) => die.kind === "hunger") && (
          <p className="quiet small" id="pick-hunger">
            Hunger dice cannot be rerolled.
          </p>
        )}
      </div>
      <DiceRow dice={roll.dice} rules={roll.rules} around={dieButton} />
      <div role="status">
        {losesOffer && (
          <p>
            <b>You picked a 10 that offers a bonus die. If you reroll it, that bonus die goes.</b>
          </p>
        )}
      </div>
      <div className="stack tight">
        <h2 className="subheading">Cost: 1 Willpower</h2>
        <p>The tray has no sheet, so nothing is marked.</p>
        <p className="quiet">
          The new faces count, even if they are worse.
          {roll.rules.skullsSubtract && " A rerolled skull still takes 1 away."}
        </p>
      </div>
      <div className="stack tight">
        <button
          className="button primary wide"
          type="button"
          aria-disabled={isOff || undefined}
          aria-busy={isBusy || undefined}
          aria-describedby={isOff && !isBusy ? "confirm-note" : undefined}
          onClick={() => !isOff && onConfirm()}
        >
          {picked.length === 0
            ? "Reroll for 1 Willpower"
            : `Reroll ${count(picked.length, "die", "dice")} for 1 Willpower`}
        </button>
        {isOff && !isBusy && (
          <p className="quiet small" id="confirm-note">
            {isOnline ? "Pick at least 1 die." : "You are offline. Rerolling needs a connection."}
          </p>
        )}
        <button className="button wide" type="button" onClick={() => !isBusy && onPick(null)}>
          Cancel
        </button>
      </div>
    </>
  );
}

/** For steps that the page itself offers, so the engine never refuses them. */
export function accepted<T>(outcome: Outcome<T>): T {
  if (!outcome.ok) throw new Error(outcome.reason);
  return outcome.value;
}
