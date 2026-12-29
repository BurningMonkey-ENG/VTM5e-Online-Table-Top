import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { openPublicPage } from "@/server/entry";
import { Part, TextPage } from "../text-page";

export const metadata: Metadata = { title: "Accessibility" };

/** DATA-81 */
export default function Accessibility() {
  openPublicPage("PERM-A1");
  return (
    <TextPage title="Accessibility" about="Last check: 29 December 2026">
      <Part title="Our goal">
        <p>
          Everyone should be able to use V5 Table. Every page should meet the guidelines WCAG 2.2 at
          level AA. You should be able to do everything with a keyboard alone, with large text and
          without seeing colours.
        </p>
      </Part>
      <Part title="What we checked">
        <p>
          An automatic check runs on every page before each change goes online. It finds only a part
          of all problems. Tests also check the keyboard, text at 200 percent and narrow screens.
        </p>
      </Part>
      <Part title="Known gaps">
        <ul>
          <li>Nobody has used the site with a screen reader yet.</li>
          <li>Nobody has tried it on a real phone yet, only in the simulation of a browser.</li>
        </ul>
      </Part>
      <Part title="Tell us what does not work">
        <p>
          Use the <AppLink href="/contact">contact form</AppLink> with the topic “Something does not
          work”. Say which page it was and what you used, such as your browser or screen reader.
        </p>
      </Part>
    </TextPage>
  );
}
