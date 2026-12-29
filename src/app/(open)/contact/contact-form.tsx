"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { AppLink } from "@/components/app-link";
import { useOnline } from "@/components/online";
import { send } from "@/components/send";
import { checkContact, type Errors, TOPICS, type Typed } from "@/contact";

const FIELDS = ["topic", "text", "email"] as const;
const LOST =
  "No answer came, so we do not know if your message arrived. It is still here. Send it again: it counts only once.";

/** DATA-82, DATA-83 */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  /** The last message and its id. Only the same message goes out with the same id (ARCH-50). */
  const last = useRef({ id: "", content: "" });
  const [isForData, setIsForData] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [state, setState] = useState<"open" | "busy" | "slow" | "sent">("open");
  const isOnline = useOnline();
  const isBusy = state === "busy" || state === "slow";
  const isOff = isBusy || !isOnline;

  // The button that had the focus is gone.
  useEffect(() => {
    if (state === "sent") done.current?.focus();
  }, [state]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isOff || !form.current) return;
    const data = new FormData(form.current);
    const typed: Typed = {
      topic: String(data.get("topic") ?? ""),
      text: String(data.get("text") ?? ""),
      email: String(data.get("email") ?? ""),
    };
    const { errors: found = {} } = checkContact(typed);
    setErrors(found);
    setFailure("");
    const wrong = FIELDS.find((name) => found[name]);
    if (wrong) {
      form.current.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus();
      return;
    }

    const content = JSON.stringify(typed);
    if (last.current.content !== content) last.current = { id: crypto.randomUUID(), content };
    setState("busy");
    const answer = await send("/api/contact", { id: last.current.id, ...typed }, () =>
      setState("slow"),
    );
    if (answer.kind === "done") return setState("sent");
    setState("open");
    if (answer.kind === "lost") return setFailure(LOST);
    // After "other-content", the next try is a new message.
    if (answer.code === "other-content") last.current.content = "";
    setFailure(
      answer.code === "not-sent"
        ? "Your message was not sent. It is still here. Try again."
        : answer.message,
    );
  }

  const describe = (name: keyof Errors, hint?: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby":
      [hint, errors[name] && `contact-${name}-error`].filter(Boolean).join(" ") || undefined,
  });
  const errorOf = (name: keyof Errors) =>
    errors[name] && (
      <p className="field-error" id={`contact-${name}-error`} role="alert">
        {errors[name]}
      </p>
    );

  if (state === "sent") {
    return (
      <div className="stack">
        <div className="banner success" role="status" ref={done} tabIndex={-1}>
          <div className="banner-body">
            <p>Your message was sent. If you left an email, the answer goes there.</p>
          </div>
        </div>
        <p>
          <AppLink className="button" href="/">
            Go to the front page
          </AppLink>
        </p>
      </div>
    );
  }
  return (
    // Before the code of the page is loaded, "dialog" keeps the browser from sending anything.
    <form className="stack" method="dialog" noValidate onSubmit={submit} ref={form}>
      {failure && (
        <div className="banner error" role="alert">
          <div className="banner-body">
            <p>{failure}</p>
          </div>
        </div>
      )}
      <div className="field">
        <label htmlFor="contact-topic">What is it about?</label>
        <select
          className="input"
          id="contact-topic"
          name="topic"
          defaultValue=""
          onChange={(event) => setIsForData(event.target.value === "data")}
          {...describe("topic")}
        >
          <option value="">Choose one</option>
          {Object.entries(TOPICS).map(([topic, name]) => (
            <option value={topic} key={topic}>
              {name}
            </option>
          ))}
        </select>
        {errorOf("topic")}
      </div>
      <div className="field">
        <label htmlFor="contact-text">Message</label>
        <textarea
          className="input"
          id="contact-text"
          name="text"
          dir="auto"
          rows={6}
          {...describe("text", "contact-text-hint")}
        />
        <p className="hint" id="contact-text-hint">
          Do not write a password here.
        </p>
        {errorOf("text")}
      </div>
      <div className="field">
        <label htmlFor="contact-email">
          {isForData ? "Your email" : "Your email, if you want an answer"}
        </label>
        <input
          className="input"
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          aria-required={isForData || undefined}
          {...describe("email", "contact-email-hint")}
        />
        <p className="hint" id="contact-email-hint">
          {isForData
            ? "We need it for this topic, to send you the answer."
            : "Not needed. We use it for this answer only."}
        </p>
        {errorOf("email")}
      </div>
      <p className="quiet">
        We keep your message for 6 months. The <AppLink href="/privacy">privacy policy</AppLink>{" "}
        says more.
      </p>
      <button
        className="button primary"
        type="submit"
        aria-disabled={isOff || undefined}
        aria-busy={isBusy || undefined}
        aria-describedby={isOnline ? undefined : "contact-offline"}
      >
        Send message
      </button>
      {!isOnline && (
        <p className="quiet" id="contact-offline">
          You are offline. Sending needs a connection.
        </p>
      )}
      <p role="status">
        {state === "slow" && "This takes longer than usual. We are still waiting."}
      </p>
    </form>
  );
}
