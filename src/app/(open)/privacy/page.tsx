import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { LONGER, POLICY, ROLLS, STORED } from "@/privacy";
import { openPublicPage } from "@/server/entry";
import styles from "../text.module.css";
import { Part, TextPage } from "../text-page";

export const metadata: Metadata = { title: "Privacy policy" };

const columns = [
  ["why", "Why"],
  ["who", "Who sees it"],
  ["howLong", "How long"],
  ["risk", "Risk if it leaks"],
] as const;

/** DATA-70 to DATA-74, DATA-78. The roles keep it a table on phones, where each row is a block. */
export default function PrivacyPolicy() {
  openPublicPage("PERM-A1");
  return (
    <TextPage title="Privacy policy" about={POLICY}>
      <Part title="In short">
        <p>
          We store three things: what you write in the contact form, a scrambled code of your
          network address, and one cookie in your browser. There is no advertising, no tracking and
          no analytics, and your browser loads nothing from other companies. We never sell what you
          write, and we never send it to an AI service.
        </p>
        <p>
          {ROLLS} There are no accounts or character sheets yet. We update this policy when they
          come.
        </p>
      </Part>
      <Part title="What we store">
        {/* biome-ignore-start lint/a11y/noRedundantRoles: display: block takes the roles away. */}
        <table className={`table ${styles.table}`} role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col">
                What
              </th>
              {columns.map(([key, name]) => (
                <th role="columnheader" scope="col" key={key}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {STORED.map((row) => (
              <tr role="row" key={row.what}>
                <th role="rowheader" scope="row">
                  {row.what}
                </th>
                {columns.map(([key, name]) => (
                  <td role="cell" data-label={name} key={key}>
                    {row[key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {/* biome-ignore-end lint/a11y/noRedundantRoles: see above. */}
        <p>{LONGER}</p>
        <p>
          That cookie is the only one. The site does not work without it, so we do not ask for your
          permission.
        </p>
      </Part>
      <Part title="Who runs the site">
        <p>
          One private person runs V5 Table, without a company. The{" "}
          <AppLink href="/contact">contact form</AppLink> reaches that person. “We” on this page
          means that person.
        </p>
        <p>
          For technical reasons this person can reach the database. They look into it only to fix a
          problem, to answer a request or to decide about a report.
        </p>
      </Part>
      <Part title="Why the law allows it">
        <ul>
          <li>
            The site password and its cookie: to give you the service that you ask for when you open
            the site.
          </li>
          <li>The network address: our legitimate interest in keeping the app safe.</li>
          <li>
            Your message and your email in the contact form: your consent. You can take it back at
            any time, if you gave an email. Without one, we cannot tell which message is yours.
          </li>
        </ul>
      </Part>
      <Part title="Companies that process data for us">
        <ul>
          <li>
            Vercel runs the app. Our code runs in Frankfurt, Germany, but your request can pass
            through a Vercel location closer to you. Vercel keeps logs of requests for a short time.
            They can hold your network address.
          </li>
          <li>Neon keeps the database, in Frankfurt, Germany.</li>
          <li>
            Brevo, a company in France, sends the messages of the contact form to our mailbox. It
            keeps a list of sent mails without their text for 1 month.
          </li>
          <li>Google (Gmail) keeps that mailbox.</li>
        </ul>
        <p>
          Vercel, Neon and Google are companies in the United States, outside the EU, so your data
          can also be processed there. We give data to nobody else, except where the law asks for
          it, and in reports to the authorities about sexual content about minors.
        </p>
      </Part>
      <Part title="Your rights">
        <p>
          You can ask to see, correct or delete what we have about you, or to get a copy. You can
          object to our use of it. Use the <AppLink href="/contact">contact form</AppLink> with the
          topic “My personal data”. We first check that the data is yours. You get an answer within
          one month.
        </p>
        <p>You can also complain to a data protection authority.</p>
        <p>
          The page <AppLink href="/data-retention">Data retention and removal</AppLink> says how
          long things stay and how to have them removed.
        </p>
      </Part>
      <Part title="Age and decisions">
        <p>The site is for people who are 16 or older.</p>
        <p>
          No machine makes decisions about you, with one exception: after too many wrong passwords,
          rolls or messages, the app makes your network address wait for a while.
        </p>
      </Part>
    </TextPage>
  );
}
