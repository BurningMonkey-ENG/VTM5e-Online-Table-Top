import { connection } from "next/server";
import { Header } from "@/components/header";
import { PageTitle } from "@/components/page-title";
import { ThisPagesPassword } from "./this-pages-password";

/** src/proxy.ts shows this page at every address until the site password was entered (PERM-3). */
export default async function SitePasswordPage() {
  await connection(); // Never kept in a cache, because it stands at every address.
  return (
    <>
      <Header closed />
      <main id="content" tabIndex={-1}>
        <div className="page narrow">
          <div className="stack">
            <PageTitle>V5 Table</PageTitle>
            <p>
              This is a course project, so it is not open to everyone. The password comes from the
              person who shared this address with you.
            </p>
            <ThisPagesPassword />
            <p className="quiet">This is not the password of an account.</p>
          </div>
        </div>
      </main>
    </>
  );
}
