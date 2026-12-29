"use client";

import { useId } from "react";
import { signed } from "@/dice/text";

/**
 * The limits of DICE-15. `empty` is what an empty field counts as (DICE-18). `none` is a step of
 * its own below the lowest number (DICE-16).
 */
export type Limits = {
  name: string;
  from: number;
  to: number;
  empty: number | null;
  none?: true;
};

/** What was typed, rounded down to a whole number, null for "None", or undefined when it is neither. */
function parse({ none, empty }: Limits, typed: string): number | null | undefined {
  const text = typed.trim().replace("−", "-").replace(",", ".");
  if (text === "") return empty;
  if (none && /^none$/i.test(text)) return null;
  if (!/^[+-]?(\d+\.?|\d*\.\d+)$/.test(text)) return undefined;
  const number = Math.floor(Number(text)) + 0; // + 0 turns -0 into 0.
  return none && number === 0 ? null : number;
}

/** The same, with a number past a limit counted as that limit (DICE-18). */
export function read(limits: Limits, typed: string): number | null | undefined {
  const { from, to, none } = limits;
  const number = parse(limits, typed);
  if (number == null) return number;
  return none && number < from ? null : Math.min(to, Math.max(from, number));
}

export function NumberField({
  limits,
  typed,
  onType,
  note,
  isLocked,
  hint,
}: {
  limits: Limits;
  typed: string;
  /** With a note when a limit was passed. */
  onType: (typed: string, note?: string) => void;
  note?: string;
  isLocked: boolean;
  hint?: string | false;
}) {
  const id = useId();
  const { name, from, to, none } = limits;
  const value = read(limits, typed);
  // One step below the lowest number stands for "None". After a wrong number, a step leads back.
  const lowest = none ? from - 1 : from;
  const at = value === undefined ? Number.parseInt(typed.replace("−", "-"), 10) : (value ?? lowest);
  const isLowest = value !== undefined && at <= lowest;
  const isHighest = value !== undefined && at >= to;
  const most = `The most is ${to}`;
  const least = none ? "None" : signed(from);
  const step = (by: number) => {
    if (by > 0 && isHighest) return onType(typed, `${most}.`);
    if (by < 0 && isLowest) return onType(typed, `The least is ${least}.`);
    const next = Math.min(to, Math.max(lowest, (Number.isNaN(at) ? from : at) + by));
    onType(next < from ? "None" : signed(next));
  };
  /** DICE-18: a low number may still grow into a right one, so it waits until the field is left. */
  const correct = (text: string, hasLeft: boolean) => {
    const number = parse(limits, text);
    if (number != null && number > to) {
      onType(signed(to), `${most}, so we changed it to ${signed(to)}.`);
    } else if (number != null && number < from && hasLeft) {
      onType(least, `The least is ${least}, so we changed it to ${least}.`);
    } else if (!hasLeft) onType(text);
    else if (number === null && text !== "None") onType("None");
    else if (number != null && !/^[+−-]?\d+$/.test(text.trim())) onType(signed(number));
  };
  const stepButton = (label: string, sign: string, by: number, isAtLimit: boolean) => {
    return (
      <button
        className="button"
        type="button"
        aria-label={`${label} ${name}`}
        aria-disabled={isLocked || isAtLimit || undefined}
        onClick={() => !isLocked && step(by)}
      >
        {sign}
      </button>
    );
  };
  const error =
    value === undefined &&
    `Enter a number from ${signed(from)} to ${to}${none ? ", or None" : ""}.`;

  return (
    <div className="stack tight">
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as a row everywhere. */}
      <div className="stepper" role="group" aria-label={name}>
        <span className="label">{name}</span>
        <span className="stepper-controls">
          {stepButton("Lower", "−", -1, isLowest)}
          <input
            type="text"
            // The number pad of an iPhone has no minus sign.
            inputMode={from < 0 ? "text" : "numeric"}
            autoComplete="off"
            aria-label={name}
            className={value === null ? "word" : undefined}
            value={typed}
            disabled={isLocked}
            aria-invalid={error ? true : undefined}
            aria-describedby={
              [note && `${id}-note`, (error || hint) && id].filter(Boolean).join(" ") || undefined
            }
            onChange={(event) => correct(event.target.value, false)}
            onBlur={() => correct(typed, true)}
          />
          {stepButton("Raise", "+", 1, isHighest)}
        </span>
      </div>
      {/* Always on the page, so that screen readers notice what changes in it. */}
      <div className="limit-note" aria-live="polite">
        {note && (
          <p className="quiet small" id={`${id}-note`}>
            {note}
          </p>
        )}
      </div>
      {error ? (
        <p className="field-error" id={id} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="quiet small" id={id}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
