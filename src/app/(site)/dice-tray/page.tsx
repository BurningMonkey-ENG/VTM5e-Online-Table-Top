import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { openPage } from "@/server/entry";
import { Tray } from "./tray";

export const metadata: Metadata = { title: "Dice tray" };

export default async function DiceTray() {
  await openPage("PERM-A3");
  return (
    <div className="page">
      <div className="page-head">
        <PageTitle>Dice tray</PageTitle>
        <p className="quiet">No account needed. Rolls are not saved.</p>
      </div>
      <Tray />
    </div>
  );
}
