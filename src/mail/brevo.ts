import type { SendMail } from "./mail";

/** The mail service. ARCH-105: `from` is a mailbox made for this app. */
export function brevo({ apiKey, from, to }: Record<"apiKey" | "from" | "to", string>): SendMail {
  return async ({ subject, text }) => {
    const answer = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json" },
      body: JSON.stringify({
        sender: { name: "V5 Table", email: from },
        to: [{ email: to }],
        subject,
        textContent: text,
      }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {
      throw new Error("The mail service cannot be reached."); // The first error can hold the key.
    });
    // DATA-61: its answer can name addresses.
    if (!answer.ok) throw new Error(`The mail service answered ${answer.status}.`);
  };
}
