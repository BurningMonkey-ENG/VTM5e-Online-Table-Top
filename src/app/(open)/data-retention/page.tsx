import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { POLICY, STORED } from "@/privacy";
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
        <p>
          A job deletes what is over once a day, so things can stay up to one day longer. Rolls in
          the dice tray are never stored.
        </p>
      </Part>
      <Part title="How to have data removed">
        <p>
          Use the <AppLink href="/contact">contact form</AppLink> with the topic “My personal data”.
          You need no account and no reason. Say what we should remove. This also works for a text
          by someone else that names you.
        </p>
        <p>
          We need your email for the answer. If we cannot tell whether a message is yours, we ask
          you to write from the email that you gave in it.
        </p>
        <p>
          You get an answer within one month. It says what we removed, and what we did not remove
          and why.
        </p>
      </Part>
      <Part title="What can stay">
        <ul>
          <li>Backups can hold deleted data for at most 30 days.</li>
          <li>
            A message about sexual content about minors stays as long as the authorities ask for.
          </li>
        </ul>
      </Part>
    </TextPage>
  );
}
