import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { LONGER, POLICY, ROLLS, STORED } from "@/privacy";
import { openPublicPage } from "@/server/entry";
import { Part, TextPage } from "../text-page";

export const metadata: Metadata = { title: "Data retention and removal" };

/** DATA-76, DATA-77, DATA-78 */
export default function DataRetention() {
  openPublicPage("PERM-A1");
  return (
    <TextPage title="Data retention and removal" about={POLICY}>
      <Part title="How long data stays">
        {STORED.map(({ what, howLong, removal }) => (
          <div className="stack tight" key={what}>
            <h3>{what}</h3>
            <p>How long: {howLong}.</p>
            <p>To remove it earlier: {removal}.</p>
          </div>
        ))}
        <p>{LONGER}</p>
        <p>{ROLLS}</p>
      </Part>
      <Part title="How to have data removed">
        <p>
          Use the <AppLink href="/contact">contact form</AppLink> with the topic “My personal data”.
          You need no account and no reason. Say what we should remove.
        </p>
        <p>
          If a text by someone else names you, ask in the same way. We decide what to remove. We do
          not send you the text, or tell you whether someone wrote to us about you.
        </p>
        <p>
          We need your email for the answer. Before we send, correct or delete a message, we check
          that it is yours: we write to the email that was given in it, and wait for a yes from
          there. We send data only to that email. If it has no email, we cannot check that. Then we
          do not send it to anyone, and it goes when its time is over.
        </p>
        <p>
          You get an answer within one month. It says what we removed, and what we did not remove
          and why.
        </p>
      </Part>
      <Part title="What can stay">
        <ul>
          <li>
            A message without an email stays for its 6 months, because we cannot check whose it is.
          </li>
          <li>
            A message about sexual content about minors stays as long as the authorities ask for.
          </li>
        </ul>
      </Part>
    </TextPage>
  );
}
