"use client";

import { useId } from "react";
import { signed } from "@/dice/text";

/** The limits of DICE-15. `none` is a step of its own below the lowest number (DICE-16). */
export type Limits = { name: string; from: number; to: number; none?: true };

/** What was typed as a number, null for "None", or undefined when it does not work. */
export function read({ from, to, none }: Limits, typed: string): number | null | undefined {
  const text = typed.trim().replace("−", "-");
  if (none && /^(none)?$/i.test(text)) return null;
  if (!/^[+-]?\d{1,3}$/.test(text)) return undefined;
  const number = Number(text);
  return number >= from && number <= to ? number : undefined;
}

export function NumberField({
  limits,
  typed,
  onType,
  isLocked,
  hint,
}: {
  limits: Limits;
  typed: string;
  onType: (typed: string) => void;
  isLocked: boolean;
  hint?: string | false;
}) {
  const noteId = useId();
  const { name, from, to, none } = limits;
  const value = read(limits, typed);
  // One step below the lowest number stands for "None". After a wrong number, a step leads back.
  const lowest = none ? from - 1 : from;
  const at = value === undefined ? Number.parseInt(typed.replace("−", "-"), 10) : (value ?? lowest);
  const step = (by: number) => {
    const next = Math.min(to, Math.max(lowest, (Number.isNaN(at) ? from : at) + by));
    onType(next < from ? "None" : signed(next));
  };
  const stepButton = (label: string, sign: string, by: number, isAtLimit: boolean) => {
    const isOff = isLocked || isAtLimit;
    return (
      <button
        className="button"
        type="button"
        aria-label={`${label} ${name}`}
        aria-disabled={isOff || undefined}
        onClick={() => !isOff && step(by)}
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
          {stepButton("Lower", "−", -1, at <= lowest)}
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
            aria-describedby={error || hint ? noteId : undefined}
            onChange={(event) => onType(event.target.value)}
          />
          {stepButton("Raise", "+", 1, at >= to)}
        </span>
      </div>
      {error ? (
        <p className="field-error" id={noteId} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="quiet small" id={noteId}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}
