"use client";

import { type FormEvent, useRef, useState } from "react";
import { useOnline } from "./online";
import { send } from "./send";

/** PERM-A20. On its own page, and in a dialog when the password ended meanwhile (ARCH-33). */
export function SitePasswordForm({ onOpen }: { onOpen: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  const [isShown, setIsShown] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [error, setError] = useState("");
  const isOnline = useOnline();
  const isOff = isBusy || !isOnline;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isOff) return;
    setIsBusy(true);
    setError("");
    const answer = await send("/api/site-password", { password: field.current?.value ?? "" }, () =>
      setIsSlow(true),
    );
    setIsBusy(false);
    setIsSlow(false);
    if (answer.kind === "done") return onOpen();
    setError(answer.kind === "lost" ? "No answer came. Try again." : answer.message);
    field.current?.focus();
  }

  return (
    // Before the code of the page is loaded, "dialog" keeps the browser from sending anything.
    <form className="stack" method="dialog" onSubmit={submit}>
      <div className="field">
        <label htmlFor="site-password">Site password</label>
        <div className="input-row">
          <input
            ref={field}
            className="input"
            id="site-password"
            type={isShown ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "site-password-error" : undefined}
          />
          <button className="button" type="button" onClick={() => setIsShown(!isShown)}>
            {isShown ? "Hide" : "Show"}
          </button>
        </div>
        {error && (
          <p className="field-error" id="site-password-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button
        className="button primary"
        type="submit"
        aria-disabled={isOff || undefined}
        aria-busy={isBusy || undefined}
        aria-describedby={isOnline ? undefined : "go-on-note"}
      >
        Go on
      </button>
      {!isOnline && (
        <p className="quiet" id="go-on-note">
          You are offline. The password needs a connection.
        </p>
      )}
      <p role="status">{isSlow && "This takes longer than usual. We are still waiting."}</p>
    </form>
  );
}
