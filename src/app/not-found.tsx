import type { Metadata } from "next";
import { AppLink } from "@/components/app-link";
import { Header } from "@/components/header";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="content" tabIndex={-1}>
        <div className="page">
          <div className="stack">
            <PageTitle>Not found</PageTitle>
            <p>There is no page at this address.</p>
            <p>
              <AppLink className="button" href="/">
                Go to the front page
              </AppLink>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
