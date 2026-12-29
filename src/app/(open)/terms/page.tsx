import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { openPublicPage } from "@/server/entry";
import { Part, TextPage } from "../text-page";

export const metadata: Metadata = { title: "Terms" };

/** DATA-78, DATA-80, DATA-88, DATA-90, and the list of PERM-203. */
export default function Terms() {
  openPublicPage("PERM-A1");
  return (
    <TextPage title="Terms" about="Version 1, 29 December 2026">
      <Part title="What V5 Table is">
        <p>
          V5 Table is a fan project and a student project. It is free: there are no fees, no
          purchases, no donations and no advertising. We do not promise that it is always there.
        </p>
        <p>
          It is not open to everyone. The site password is for the people who got it from the person
          who runs the site. Please do not publish it.
        </p>
        <p>You must be 16 or older to use it.</p>
      </Part>
      <Part title="What you write">
        <p>Use your own words. Do not write any of these, and do not link to them:</p>
        <ul>
          <li>anything illegal</li>
          <li>sexual content about minors</li>
          <li>sexual images</li>
          <li>gore that is real or looks real</li>
          <li>hate or threats</li>
          <li>private facts or photos of real people without their yes</li>
          <li>book text, or works of others without permission</li>
        </ul>
        <p>
          The person who runs the site can see what the{" "}
          <AppLink href="/privacy">privacy policy</AppLink> says they can see.
        </p>
      </Part>
      <Part title="How to report something">
        <p>
          Use the <AppLink href="/contact">contact form</AppLink> with the topic “Report a person or
          a text”. The person who runs the site reads it and decides what happens. Sexual content
          about minors is reported to the authorities.
        </p>
      </Part>
      <Part title="What we are not responsible for">
        <p>
          You are responsible for what you write and link to. The person who runs the site does not
          check texts before others can read them, and does not check other sites. The app comes as
          it is, and texts can be lost.
        </p>
        <p>
          All of this holds only as far as the law allows. We still act on reports when we get them.
        </p>
      </Part>
    </TextPage>
  );
}
