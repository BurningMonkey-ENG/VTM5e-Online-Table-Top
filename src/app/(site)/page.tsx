import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { openPage } from "@/server/entry";

export default async function FrontPage() {
  await openPage("PERM-A1");
  return (
    <div className="page">
      <div className="stack">
        <PageTitle>V5 Table</PageTitle>
        <p>Dice for Vampire: The Masquerade, 5th Edition, with the homebrew rules of our table.</p>
        <p className="cluster">
          <Link className="button primary" href="/dice-tray">
            Dice tray
          </Link>
          <Link className="button" href="/dice-rules">
            Dice rules
          </Link>
        </p>
        <p className="quiet">
          You need no account for the tray. Character sheets and chronicles are not built yet.
        </p>
      </div>
    </div>
  );
}
