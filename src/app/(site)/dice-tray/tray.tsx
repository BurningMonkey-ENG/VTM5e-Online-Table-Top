"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { AppLink } from "@/components/app-link";
import { TumblingDice } from "@/components/dice-row";
import { useOnline } from "@/components/online";
import { send } from "@/components/send";
import { SitePasswordForm } from "@/components/site-password-form";
import { count } from "@/count";
import {
  DEFAULT_V5,
  type Difficulty,
  HOMEBREW,
  type Kind,
  type Roll,
  reroll,
  rollBonusDice,
  scoreForStoryteller,
  splitPool,
  startRoll,
} from "@/dice/engine";
import { type Limits, NumberField, read } from "./number-field";
import { accepted, RestOfResult, ResultBox, type Step } from "./result";

// DICE-15
const DICE: Limits = { name: "Dice", from: 1, to: 30, empty: 1 };
const HUNGER: Limits = { name: "Hunger", from: 0, to: 5, empty: 0 };
const MODIFIER: Limits = { name: "Modifier", from: -10, to: 10, empty: 0 };
const DIFFICULTY: Limits = { name: "Difficulty", from: 1, to: 20, empty: null, none: true };

/** What shows. It keeps its rules and difficulty, whatever the fields say now (DICE-23). */
type Shown = { id: number; roll: Roll; difficulty: Difficulty };
type Busy = { what: "roll"; dice: Record<Kind, number> } | { what: "step" };
/** `retry` names what to do again. It uses the fields as they are then (DICE-18). */
type Problem = { text: string; note?: string; retry?: "roll" | Step };

/** The button that is pressed while a field still has the focus. */
const buttonAfterField = (event: MouseEvent) =>
  document.activeElement instanceof HTMLInputElement
    ? (event.target as Element).closest("button")
    : null;

/** The tray has no hidden difficulties, so the visitor sees everything. */
const scoreOf = ({ roll, difficulty }: Shown) => accepted(scoreForStoryteller(roll, difficulty));

export function Tray() {
  const isOnline = useOnline();
  const [isHomebrew, setIsHomebrew] = useState(true);
  const [dice, setDice] = useState("5");
  const [hunger, setHunger] = useState("2");
  const [modifier, setModifier] = useState("0");
  const [difficulty, setDifficulty] = useState("None");
  /** What each field says about its limit, by its name (DICE-18). */
  const [notes, setNotes] = useState<Record<string, string | undefined>>({});
  const [shown, setShown] = useState<Shown | null>(null);
  const [busy, setBusy] = useState<Busy | null>(null);
  const [isSlow, setIsSlow] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const passwordDialog = useRef<HTMLDialogElement>(null);
  const resultBox = useRef<HTMLDivElement>(null);

  // The new result comes into view. The focus stays, unless its button is gone.
  useEffect(() => {
    if (!shown) return;
    resultBox.current?.scrollIntoView({ block: "nearest" });
    if (document.activeElement === document.body) {
      resultBox.current?.focus({ preventScroll: true });
    }
  }, [shown]);

  const numbers = {
    dice: read(DICE, dice),
    hunger: read(HUNGER, hunger),
    modifier: read(MODIFIER, modifier),
    difficulty: read(DIFFICULTY, difficulty),
  };
  const { dice: diceNumber, hunger: hungerNumber, modifier: modifierNumber } = numbers;
  const wrong =
    (diceNumber == null && "number of dice") ||
    (hungerNumber == null && "Hunger") ||
    (modifierNumber == null && "modifier") ||
    (numbers.difficulty === undefined && "difficulty");
  const sum = (diceNumber ?? 0) + (modifierNumber ?? 0);
  const pool = Math.max(1, sum);

  const field = (limits: Limits, typed: string, setTyped: (typed: string) => void) => ({
    limits,
    typed,
    onType: (next: string, note?: string) => {
      setTyped(next);
      setNotes((all) => ({ ...all, [limits.name]: note }));
    },
    note: notes[limits.name],
    isLocked: !!busy,
  });

  /** Asks the server for faces, once. `use` gets them only if they came. */
  async function draw(
    what: Busy,
    number: number,
    use: (faces: number[]) => void,
    lost: Problem,
    retry: "roll" | Step,
  ) {
    setBusy(what);
    setIsSlow(false);
    setProblem(null);
    const answer = await send("/api/roll", { dice: number }, () => setIsSlow(true));
    setBusy(null);
    setIsSlow(false);
    if (answer.kind === "lost") return setProblem(lost);
    if (answer.kind === "done") {
      const { faces } = answer.body as { faces: number[] };
      return use(faces);
    }
    if (answer.code === "site-password") return passwordDialog.current?.showModal();
    if (answer.code === "too-many-rolls") return setProblem({ text: answer.message });
    setProblem({
      text: "The server could not roll. Nothing was rolled. Your numbers are still here.",
      note: answer.code === "unexpected" ? answer.message : undefined,
      retry,
    });
  }

  function roll() {
    if (busy || wrong || !isOnline || hungerNumber == null) return;
    setNotes({});
    const rules = isHomebrew ? HOMEBREW : DEFAULT_V5;
    const target = numbers.difficulty ?? null;
    const split = splitPool(pool, hungerNumber);
    draw(
      { what: "roll", dice: split },
      pool,
      (faces) =>
        setShown({
          id: (shown?.id ?? 0) + 1,
          roll: accepted(startRoll(rules, faces.slice(0, split.hunger), faces.slice(split.hunger))),
          difficulty: target === null ? null : { value: target, hidden: false },
        }),
      {
        text: "No answer came. That roll is lost and does not count. Nothing was rolled again.",
        note: "Your numbers are still here. Roll when you are ready.",
      },
      "roll",
    );
  }

  function takeStep(step: Step) {
    if (busy || !shown || !isOnline) return;
    const isBonus = step.kind === "bonus";
    draw(
      { what: "step" },
      isBonus ? step.hunger + step.normal : step.places.length,
      (faces) => {
        const next = isBonus
          ? rollBonusDice(shown.roll, faces.slice(0, step.hunger), faces.slice(step.hunger))
          : reroll(shown.roll, step.places, faces);
        setShown({ ...shown, roll: accepted(next) });
      },
      {
        text: `No answer came. ${isBonus ? "That bonus roll" : "That reroll"} is lost and does not count. Nothing was rolled again.`,
        note: "Your dice are as they were. You can press the button again.",
      },
      step,
    );
  }

  // A step needs only the connection. A roll needs right numbers too.
  const isRetryOff = !isOnline || (problem?.retry === "roll" && !!wrong);
  function tryAgain() {
    if (problem?.retry === "roll") roll();
    else if (problem?.retry) takeStep(problem.retry);
  }

  const isRolling = busy?.what === "roll";
  const isRollOff = !!busy || !!wrong || !isOnline;
  const whyOff = wrong
    ? `Correct the ${wrong} first.`
    : !isOnline && "You are offline. Rolling needs a connection.";
  const modifierText = `${sum < (diceNumber ?? 0) ? "−" : "+"} ${Math.abs(modifierNumber ?? 0)}`;
  const isRaised = !wrong && sum < 1;
  const score = shown && scoreOf(shown);

  return (
    // Leaving a field can add a note, which moves the buttons below it. So a press on a button
    // leaves the field only once it is let go. Otherwise the press would miss the button.
    // biome-ignore lint/a11y/noStaticElementInteractions: it only times the focus of the buttons.
    <div
      className="columns"
      onMouseDown={(event) => buttonAfterField(event) && event.preventDefault()}
      onClickCapture={(event) => buttonAfterField(event)?.focus({ focusVisible: false })}
    >
      <section className="panel stack" aria-label="Your dice">
        <fieldset className="plain">
          <legend className="label">Rules</legend>
          {[true, false].map((homebrew) => (
            <label className="check" key={String(homebrew)}>
              <input
                type="radio"
                name="rules"
                checked={isHomebrew === homebrew}
                disabled={!!busy}
                onChange={() => setIsHomebrew(homebrew)}
              />{" "}
              {homebrew ? "Homebrew dice" : "Default V5 dice"}
            </label>
          ))}
          <p>
            <AppLink className="text-link" href="/dice-rules">
              Read the homebrew rules
            </AppLink>
          </p>
        </fieldset>
        <NumberField {...field(DICE, dice, setDice)} />
        <NumberField
          {...field(HUNGER, hunger, setHunger)}
          hint={
            !wrong &&
            (hungerNumber ?? 0) > pool &&
            "Hunger is higher than the pool, so every die is a hunger die."
          }
        />
        <NumberField {...field(MODIFIER, modifier, setModifier)} />
        <NumberField {...field(DIFFICULTY, difficulty, setDifficulty)} />
        <div className="stack tight">
          <button
            className="button primary roll wide"
            type="button"
            aria-disabled={isRollOff || undefined}
            aria-busy={isRolling || undefined}
            aria-describedby={whyOff || isRaised ? "roll-note" : undefined}
            onClick={roll}
          >
            {isRolling ? "Rolling" : wrong ? "Roll" : `Roll ${count(pool, "die", "dice")}`}
          </button>
          {(whyOff || isRaised) && (
            <p className="quiet" id="roll-note">
              {whyOff ||
                `${count(diceNumber ?? 0, "die", "dice")} ${modifierText} is below 1. You always roll at least 1 die.`}
            </p>
          )}
        </div>
      </section>

      <section className="stack" aria-label="Result">
        {problem && (
          <>
            <div className="banner error" role="alert">
              <div className="banner-body">
                <p>
                  {problem.text} {problem.retry && problem.note}
                </p>
                {problem.retry && (
                  <button
                    className="button"
                    type="button"
                    aria-disabled={isRetryOff || undefined}
                    aria-describedby={
                      isOnline ? (isRetryOff ? "roll-note" : undefined) : "offline-bar"
                    }
                    onClick={tryAgain}
                  >
                    Try again
                  </button>
                )}
              </div>
            </div>
            {!problem.retry && problem.note && <p className="quiet">{problem.note}</p>}
          </>
        )}
        {/* Always on the page, so that screen readers notice what changes in it. */}
        <div role="status" className="stack">
          {isSlow && (
            <div className="banner">
              <div className="banner-body">
                <p>This takes longer than usual. We are still waiting for your dice.</p>
              </div>
            </div>
          )}
          {busy && <p className="sr-only">Rolling</p>}
          {score && !isRolling && (
            <ResultBox
              key={`${shown.id}-${shown.roll.dice.length}-${shown.roll.rerolls}`}
              ref={resultBox}
              score={score}
            />
          )}
        </div>
        {isRolling && <TumblingDice {...busy.dice} />}
        {score && !isRolling && (
          <RestOfResult
            key={`${shown.id}-${shown.roll.rerolls}`}
            roll={shown.roll}
            score={score}
            isOnline={isOnline}
            isBusy={!!busy}
            onStep={takeStep}
          />
        )}
        {!shown && !busy && !problem && (
          <div className="empty">
            <h2 className="subheading">No roll yet</h2>
            <p>Set your dice, then roll. The result shows here. Rolls in the tray are not saved.</p>
          </div>
        )}
      </section>

      <dialog className="dialog" ref={passwordDialog} aria-labelledby="password-heading">
        <div className="dialog-body">
          <h2 id="password-heading">Enter the password again</h2>
          <p>
            This browser is no longer let in. Nothing was rolled. Your dice and numbers stay as they
            are, so roll again afterwards.
          </p>
          <SitePasswordForm onOpen={() => passwordDialog.current?.close()} />
          <button className="button" type="button" onClick={() => passwordDialog.current?.close()}>
            Not now
          </button>
        </div>
      </dialog>
    </div>
  );
}
