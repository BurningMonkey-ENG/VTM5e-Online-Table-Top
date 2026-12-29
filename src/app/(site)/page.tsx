import { AppLink } from "@/components/app-link";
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
          <AppLink className="button primary" href="/dice-tray">
            Dice tray
          </AppLink>
          <AppLink className="button" href="/dice-rules">
            Dice rules
          </AppLink>
        </p>
        <p className="quiet">
          You need no account for the tray. Character sheets and chronicles are not built yet.
        </p>
      </div>
    </div>
  );
}
